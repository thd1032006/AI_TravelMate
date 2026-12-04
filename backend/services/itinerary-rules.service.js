'use strict';
/**
 * backend/services/itinerary-rules.service.js
 * Generic, province-agnostic server-side schedule rules & validation/repair engine:
 * 1. Mode-accurate travel time estimation (walk / bicycle / motorbike / car / bus — never bicycle speed for motorbike)
 * 2. Route detour evaluation (`A -> X -> B` vs `A -> B` on the exact same transport mode + stop duration)
 * 3. Main-meal enforcement (lunch 11:30-13:30 default & dinner when day spans meal window; afternoon-only trips skip lunch)
 * 4. Separation of regional specialties (tasting / takeaway_gift) from main-meal dining venues
 * 5. Large-attraction experience duration & interactive "Ở lâu hơn / Rút ngắn" preview with pinned-stop conflict detection
 * 6. Bounded server-side validator & repair loop (detects snack-only meal, tight travel buffer, closed hours, excessive gift detour, overlaps, duplicates)
 */

const { normalizeAdminText } = require('../../database/vietnam-admin-2025');
const { isSpecificAddress, formatSpecificAddress, UNVERIFIED_ADDRESS_LABEL, buildGoogleMapsUrl } = require('./place-location.service');

// Transport profiles: distinct speeds for walk, bicycle, motorbike, car, bus (never bike speed for motorbike!)
const TRANSPORT_PROFILES = Object.freeze({
  walk:      { label: 'Đi bộ',     urbanKmh: 4.5,  intercityKmh: 4.5,  roadFactor: 1.25, parkingMin: 0 },
  bicycle:   { label: 'Xe đạp',    urbanKmh: 14,   intercityKmh: 15,   roadFactor: 1.25, parkingMin: 2 },
  motorbike: { label: 'Xe máy',    urbanKmh: 32,   intercityKmh: 42,   roadFactor: 1.32, parkingMin: 5 },
  car:       { label: 'Ô tô',      urbanKmh: 30,   intercityKmh: 52,   roadFactor: 1.35, parkingMin: 6 },
  bus:       { label: 'Xe khách',  urbanKmh: 24,   intercityKmh: 42,   roadFactor: 1.35, parkingMin: 10 }
});

const SNACK_OR_GIFT_RE = /\b(banh phu the|banh xu xe|banh dau xanh|banh gai|banh com|banh pia|banh it|banh tro|banh chung|banh day|banh bo|banh ngot|me xung|che\b|kem\b|tra sua|ca phe|coffee|cafe|an vat|mua qua|qua tang|qua mang ve|dac san mang ve|mut\b|keo\b|tra\s+sen|banh\s+keo)\b/i;
const MAIN_DISH_ONLY_RE = /\b(nha hang|quan an|com\b|pho\b|bun\b|mi\s+quang|hu tieu|chao\s+ca|lau\b|nuong\b|hai san|banh da cua|nem cua be|com tam|com nieu|com que|com chay|am thuc chay|mon chinh|buffet)\b/i;
const MAIN_MEAL_RE = /\b(an trua|an toi|bua trua|bua toi|nha hang|quan an|com\b|pho\b|bun\b|mi\s+quang|hu tieu|chao\s+ca|lau\b|nuong\b|hai san|banh da cua|nem cua be|com tam|com nieu|com que|com chay|am thuc chay|mon chinh|buffet|thuc don)\b/i;
const LARGE_ATTRACTION_RE = /\b(vuon quoc gia|khu du lich sinh thai|khu sinh thai|cong vien giai tri|sun world|vinwonders|ba na hills|quan the|dai noi|trang an|vinh ha long|vinh lan ha|cat ba|dao co|khu di tich|safari|cong vien nuoc|bao tang lon)\b/i;

function canonicalPlaceKey(rawName) {
  let norm = normalizeAdminText(rawName || '')
    .replace(/\bpac po\b/g, 'pac bo')
    .replace(/\bbuon me thuot\b/g, 'buon ma thuot')
    .replace(/\bdalat\b/g, 'da lat')
    .replace(/\bsapa\b/g, 'sa pa');
  const prefixRe = /^(?:tham quan|kham pha|trai nghiem|du lich|check in|ghe tham|thuong thuc|khu di tich quoc gia dac biet|khu di tich lich su van hoa|khu di tich lich su|khu di tich|di tich lich su|di tich|khu du lich sinh thai|khu du lich|khu danh thang|khu bao ton thien nhien|khu bao ton|quan the di tich|quan the|lang da co|lang da|lang nghe|hang dong|hang)\s+/;
  let prev = '';
  while (norm && norm !== prev) {
    prev = norm;
    const stripped = norm.replace(prefixRe, '').trim();
    if (stripped.length >= 4) norm = stripped;
  }
  return norm;
}

function normalizeTransportMode(raw = '') {
  const t = normalizeAdminText(raw);
  if (!t) return 'car';
  if (/\b(di bo|walk|foot)\b/.test(t)) return 'walk';
  if (/\b(xe dap|bicycle|cycling)\b/.test(t)) return 'bicycle';
  if (/\b(xe may|mo to|motorbike|scooter)\b/.test(t)) return 'motorbike';
  if (/\b(xe khach|xe buyt|bus|coach|limousine)\b/.test(t)) return 'bus';
  return 'car';
}

function toMinutes(hhmm) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '').trim());
  if (!m) return null;
  const h = Number(m[1]), min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

function fromMinutes(totalMin) {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMin)));
  return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`;
}

function parseTimeRange(activity = {}) {
  const raw = String(activity.time || '');
  const parts = raw.split(/\s*[-–]\s*/);
  const start = toMinutes(activity.start_time || activity.startTime || parts[0]);
  let end = toMinutes(activity.end_time || activity.endTime || parts[1]);
  if (start != null && end == null) {
    const dur = Number(activity.durationMinutes || activity.avg_duration_min) || 90;
    end = Math.min(23 * 60 + 55, start + dur);
  }
  return { start, end, duration: start != null && end != null && end > start ? end - start : null };
}

function haversineKmPrecise(a, b) {
  if (!a || !b) return null;
  const lat1 = Number(a.lat ?? a.latitude), lng1 = Number(a.lng ?? a.longitude);
  const lat2 = Number(b.lat ?? b.latitude), lng2 = Number(b.lng ?? b.longitude);
  if (![lat1, lng1, lat2, lng2].every(Number.isFinite)) return null;
  if ((Math.abs(lat1) < 1e-6 && Math.abs(lng1) < 1e-6) || (Math.abs(lat2) < 1e-6 && Math.abs(lng2) < 1e-6)) return null;
  const rad = v => v * Math.PI / 180;
  const dLat = rad(lat2 - lat1), dLng = rad(lng2 - lng1);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
}

/**
 * Estimates road travel time between two coordinates for a given transport mode.
 * Never uses bicycle speed for motorbike; always marks source as 'estimated' with realistic buffer.
 */
function estimateTravelMinutes(from, to, transport = 'car') {
  const airKm = haversineKmPrecise(from, to);
  if (airKm == null) return { minutes: null, distanceKm: null, mode: normalizeTransportMode(transport), source: 'unknown' };
  const mode = normalizeTransportMode(transport);
  const profile = TRANSPORT_PROFILES[mode] || TRANSPORT_PROFILES.car;
  if (airKm < 0.05) {
    return { minutes: 2, distanceKm: 0, mode, modeLabel: profile.label, source: 'estimated' };
  }
  const roadKm = Number((airKm * profile.roadFactor).toFixed(2));
  const speed = roadKm > 15 ? profile.intercityKmh : profile.urbanKmh;
  const rawMin = (roadKm / speed) * 60;
  const minutes = Math.max(3, Math.ceil(rawMin + (roadKm > 0.4 ? profile.parkingMin : 0)));
  return { minutes, distanceKm: roadKm, mode, modeLabel: profile.label, source: 'estimated' };
}

/**
 * Evaluates detour cost for visiting X between A and B:
 * compares `A -> X -> B` vs `A -> B` using the EXACT same transport mode, plus stop duration.
 * Never enforces a minimum distance between two nearby valid attractions.
 */
function evaluateDetour(fromStop, detourStop, nextStop, { transport = 'car', stopDurationMin = 25 } = {}) {
  const mode = normalizeTransportMode(transport);
  if (!detourStop) return { evaluable: false, excessive: false };

  // Two-sided leg A -> X -> B
  if (fromStop && nextStop) {
    const direct = estimateTravelMinutes(fromStop, nextStop, mode);
    const leg1 = estimateTravelMinutes(fromStop, detourStop, mode);
    const leg2 = estimateTravelMinutes(detourStop, nextStop, mode);
    if (direct.minutes == null || leg1.minutes == null || leg2.minutes == null) {
      return { evaluable: false, excessive: false, mode, source: 'unknown' };
    }
    const detourTravelMin = leg1.minutes + leg2.minutes;
    const extraTravelMin = Math.max(0, detourTravelMin - direct.minutes);
    const extraDistanceKm = Number(Math.max(0, (leg1.distanceKm + leg2.distanceKm) - direct.distanceKm).toFixed(1));
    const totalAddedMin = extraTravelMin + Math.max(0, Number(stopDurationMin) || 0);
    // Excessive when detour adds > 25 min travel OR > 12 km extra road distance
    const excessive = extraTravelMin > 25 || extraDistanceKm > 12;
    return {
      evaluable: true,
      mode,
      modeLabel: direct.modeLabel,
      source: 'estimated',
      directMinutes: direct.minutes,
      detourTravelMinutes: detourTravelMin,
      extraTravelMinutes: extraTravelMin,
      extraDistanceKm,
      stopDurationMin,
      totalAddedMinutes: totalAddedMin,
      excessive
    };
  }

  // Single-sided check (start or end of day)
  const anchor = fromStop || nextStop;
  if (!anchor) return { evaluable: false, excessive: false };
  const leg = estimateTravelMinutes(anchor, detourStop, mode);
  if (leg.minutes == null) return { evaluable: false, excessive: false, mode, source: 'unknown' };
  const excessive = leg.minutes > 30 || leg.distanceKm > 14;
  return {
    evaluable: true,
    mode,
    modeLabel: leg.modeLabel,
    source: 'estimated',
    directMinutes: 0,
    detourTravelMinutes: leg.minutes,
    extraTravelMinutes: leg.minutes,
    extraDistanceKm: leg.distanceKm,
    stopDurationMin,
    totalAddedMinutes: leg.minutes + Math.max(0, Number(stopDurationMin) || 0),
    excessive
  };
}

/**
 * Classifies whether an activity is a snack/gift/cafe-only item vs a real main meal.
 */
function classifyFoodActivity(activity = {}) {
  const foodRole = String(activity.foodRole || activity.food_role || '').toLowerCase();
  if (['takeaway_gift', 'snack', 'cafe', 'tasting'].includes(foodRole)) {
    return { isFood: true, isMainMeal: false, isSnackOrGift: true, role: foodRole };
  }
  if (foodRole === 'main_meal') {
    return { isFood: true, isMainMeal: true, isSnackOrGift: false, role: 'main_meal' };
  }

  const placeText = normalizeAdminText(`${activity.place || ''} ${activity.title || ''} ${activity.mainDish || ''}`);
  const fullText = normalizeAdminText(`${placeText} ${activity.description || ''}`);
  const isFoodType = ['food', 'an_uong', 'ca_phe'].includes(String(activity.type || '').toLowerCase());

  // If the place/title itself is a snack/gift/pastry/cafe without an actual main dish, NEVER treat it as a main meal
  // even if the LLM wrote "cho bữa trưa" in the description!
  if (SNACK_OR_GIFT_RE.test(placeText) && !MAIN_DISH_ONLY_RE.test(placeText)) {
    return { isFood: true, isMainMeal: false, isSnackOrGift: true, role: 'takeaway_gift' };
  }

  const looksSnackOrGift = SNACK_OR_GIFT_RE.test(fullText);
  const looksMainDish = MAIN_DISH_ONLY_RE.test(fullText);
  const looksMainMeal = MAIN_MEAL_RE.test(fullText);

  if (looksSnackOrGift && !looksMainDish) {
    return { isFood: true, isMainMeal: false, isSnackOrGift: true, role: 'takeaway_gift' };
  }
  if (looksMainMeal) {
    return { isFood: true, isMainMeal: true, isSnackOrGift: false, role: 'main_meal' };
  }
  if (isFoodType) {
    return { isFood: true, isMainMeal: !looksSnackOrGift, isSnackOrGift: looksSnackOrGift, role: looksSnackOrGift ? 'snack' : 'main_meal' };
  }
  return { isFood: false, isMainMeal: false, isSnackOrGift: false, role: null };
}

/**
 * Parses simple opening hours like "08:00 - 17:00" or "18:00 - 02:00" and checks if `startMin` is open.
 */
function isOpenDuringSlot(openingHours, startMin, endMin) {
  if (!openingHours || startMin == null) return { known: false, open: true };
  const m = /(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/.exec(String(openingHours));
  if (!m) return { known: false, open: true };
  const openM = toMinutes(m[1]);
  const closeM = toMinutes(m[2]);
  if (openM == null || closeM == null) return { known: false, open: true };

  if (closeM < openM) {
    // Overnight hours (e.g. 18:00 - 02:00)
    const ok = startMin >= openM || startMin < closeM;
    return { known: true, open: ok, openMin: openM, closeMin: closeM };
  }
  const okStart = startMin >= openM && startMin < closeM;
  const okEnd = endMin == null || endMin <= closeM + 15;
  return { known: true, open: okStart && okEnd, openMin: openM, closeMin: closeM };
}

/**
 * Checks whether a place is a large attraction (half-day / full-day experience).
 */
function assessLargeAttraction(place = {}) {
  const ent = String(place.entityType || place.entity_type || '').toLowerCase();
  const hay = normalizeAdminText(`${place.name || place.place || ''} ${place.description || ''}`);
  const avgDur = Number(place.recommendedDurationMin || place.recommended_duration_min || place.avg_duration_min) || 90;
  const isLarge = Boolean(
    place.isLargeAttraction ||
    place.is_large_attraction ||
    ent === 'complex' ||
    ent === 'eco' ||
    avgDur >= 180 ||
    LARGE_ATTRACTION_RE.test(hay)
  );
  const recommendedDurationMin = isLarge ? Math.max(180, avgDur) : avgDur;
  const maxDurationMin = Number(place.maxDurationMin || place.max_duration_min) || (isLarge ? Math.max(360, recommendedDurationMin + 180) : Math.max(180, avgDur + 90));
  return { isLargeAttraction: isLarge, recommendedDurationMin, maxDurationMin };
}

/**
 * Finds the best verified main-meal dining venue near adjacent route stops,
 * matching dietary restrictions, budget, opening hours, and minimal detour.
 */
function pickBestMealVenue({ venues = [], specialties = [], prevStop, nextStop, slot = 'lunch', slotStartMin = 720, plan = {} }) {
  const dietaryText = normalizeAdminText([
    ...(plan.interests || []),
    ...(plan.avoid || []),
    plan.notes || ''
  ].join(' '));
  const needsVegetarian = /\b(an chay|chay|vegetarian)\b/.test(dietaryText);
  const avoidSeafood = /\b(kieng hai san|di ung hai san|khong an hai san)\b/.test(dietaryText);
  const transport = normalizeTransportMode(plan.transport);

  const specById = new Map((specialties || []).filter(s => s && s.specialty_id).map(s => [s.specialty_id, s]));

  const eligible = [];
  for (const venue of (venues || [])) {
    if (!venue || venue.open_status === 'closed') continue;
    const mealSlots = Array.isArray(venue.meal_slots) ? venue.meal_slots : (() => { try { return JSON.parse(venue.meal_slots || '[]'); } catch { return []; } })();
    const dietary = Array.isArray(venue.dietary_tags) ? venue.dietary_tags : (() => { try { return JSON.parse(venue.dietary_tags || '[]'); } catch { return []; } })();

    // Reject snack/takeaway-only venues for lunch/dinner
    if (mealSlots.length && !mealSlots.includes(slot)) continue;
    const foodClass = classifyFoodActivity({ ...venue, place: venue.name });
    if (foodClass.isSnackOrGift && !foodClass.isMainMeal) continue;

    if (needsVegetarian && !dietary.some(t => /vegetarian|chay/.test(String(t)))) continue;
    if (avoidSeafood && dietary.some(t => /seafood/.test(String(t)))) continue;

    const hoursCheck = isOpenDuringSlot(venue.opening_hours, slotStartMin, slotStartMin + 60);
    if (hoursCheck.known && !hoursCheck.open) continue;

    const detour = evaluateDetour(prevStop, venue, nextStop, { transport, stopDurationMin: 60 });
    if (detour.evaluable && detour.excessive) continue;

    const hasSpecAddr = isSpecificAddress(venue.address, venue.destination_name, venue.former_province);
    const hasCoords = Number.isFinite(Number(venue.lat)) && Number.isFinite(Number(venue.lng)) && !(Number(venue.lat) === 0 && Number(venue.lng) === 0);

    let score = 50;
    if (hasSpecAddr) score += 20;
    if (hasCoords) score += 15;
    if (venue.hours_verified) score += 8;
    if (venue.price_verified) score += 8;
    if (detour.evaluable) score -= detour.extraTravelMinutes * 1.5;

    // Grounded main dish from linked specialties or venue name
    let mainDish = null;
    if (Array.isArray(venue.specialties) && venue.specialties.length) {
      const firstMain = venue.specialties.map(id => specById.get(id)).find(s => s && s.food_role === 'main_meal');
      if (firstMain) mainDish = firstMain.name;
    }
    if (!mainDish) {
      const matchedSpec = (specialties || []).find(s => s && s.food_role === 'main_meal' && normalizeAdminText(venue.name).includes(normalizeAdminText(s.name.split(' ').slice(0, 3).join(' '))));
      mainDish = matchedSpec?.name || venue.main_dish || venue.name;
    }

    eligible.push({ venue, score, detour, mainDish, hasSpecAddr, hasCoords });
  }

  eligible.sort((a, b) => b.score - a.score);
  return eligible[0] || null;
}

/**
 * Extracts regional takeaway/tasting specialties as OPTIONAL add-on suggestions
 * (never forced as main lunch/dinner) unless explicitly requested in mustVisit.
 */
function extractOptionalSpecialtySuggestions(culinaryByLeg = [], plan = {}, dayStops = []) {
  const mustNorm = (plan.mustVisit || []).map(normalizeAdminText);
  const transport = normalizeTransportMode(plan.transport);
  const suggestions = [];
  const seen = new Set();

  for (const leg of (culinaryByLeg || [])) {
    for (const spec of (leg.specialties || [])) {
      if (!spec || typeof spec !== 'object') continue;
      if (!['takeaway_gift', 'tasting', 'snack'].includes(String(spec.food_role || ''))) continue;
      const key = spec.specialty_id || normalizeAdminText(spec.name);
      if (seen.has(key)) continue;
      seen.add(key);

      // Skip if user explicitly placed it in mustVisit
      if (mustNorm.some(m => m && (normalizeAdminText(spec.name).includes(m) || m.includes(normalizeAdminText(spec.name))))) {
        continue;
      }

      // Check if there is a verified retail venue for this specialty and evaluate its detour
      const linkedVenues = (leg.venues || []).filter(v =>
        Array.isArray(v.specialties) ? v.specialties.includes(spec.specialty_id) : false
      );
      let bestShop = null;
      let detourInfo = null;
      if (linkedVenues.length && dayStops.length) {
        for (const shop of linkedVenues) {
          const det = evaluateDetour(dayStops[0], shop, dayStops[dayStops.length - 1], { transport, stopDurationMin: 20 });
          if (!detourInfo || (det.evaluable && det.extraTravelMinutes < detourInfo.extraTravelMinutes)) {
            bestShop = shop;
            detourInfo = det;
          }
        }
      }

      suggestions.push({
        specialtyId: spec.specialty_id || null,
        name: spec.name,
        destinationName: leg.destinationName,
        foodRole: spec.food_role,
        label: 'Thử hoặc mua làm quà trên đường đi',
        description: spec.origin_story || `Đặc sản ${leg.destinationName} phù hợp ăn thử hoặc mua làm quà mang về.`,
        estimatedCostPerPerson: spec.typical_price_min && spec.typical_price_max
          ? Math.round((spec.typical_price_min + spec.typical_price_max) / 2)
          : null,
        priceVerified: Boolean(spec.price_verified),
        shop: bestShop ? {
          name: bestShop.name,
          address: bestShop.address || UNVERIFIED_ADDRESS_LABEL,
          lat: bestShop.lat ?? null,
          lng: bestShop.lng ?? null,
          googlePlaceId: bestShop.google_place_id || null,
          extraTravelMinutes: detourInfo?.evaluable ? detourInfo.extraTravelMinutes : null,
          excessiveDetour: Boolean(detourInfo?.excessive)
        } : null
      });
    }
  }
  return suggestions;
}

/**
 * Interactive "Ở lâu hơn / Rút ngắn" duration adjustment preview for a single day.
 * - Adjusts target activity's end time by `deltaMinutes` (e.g. +120 for 2h -> 4h, or -30).
 * - Shifts downstream meals, departure times, and stops with realistic travel buffers.
 * - Keeps pinned stops (`isPinned: true`) fixed when feasible; reports structured conflicts for user choice.
 */
function previewDurationAdjustment(day, activityId, deltaMinutes, { transport = 'car', pinnedIds = [] } = {}) {
  const delta = Number(deltaMinutes);
  if (!day || !Array.isArray(day.activities) || !Number.isFinite(delta) || delta === 0) {
    throw new Error('Yêu cầu điều chỉnh thời lượng không hợp lệ.');
  }
  const idx = day.activities.findIndex(a => String(a.id) === String(activityId));
  if (idx < 0) throw new Error('Không tìm thấy hoạt động cần điều chỉnh thời lượng.');

  const pinnedSet = new Set([
    ...pinnedIds.map(String),
    ...day.activities.filter(a => a.isPinned).map(a => String(a.id))
  ]);

  const activities = day.activities.map(a => ({ ...a }));
  const target = activities[idx];
  const parsed = parseTimeRange(target);
  const startMin = parsed.start != null ? parsed.start : 540;
  const oldDur = parsed.duration != null ? parsed.duration : (Number(target.durationMinutes) || 90);
  const newDur = Math.max(30, Math.min(600, oldDur + delta));
  const newEndMin = Math.min(22 * 60 + 30, startMin + newDur);
  const actualDelta = newEndMin - (startMin + oldDur);

  target.start_time = fromMinutes(startMin);
  target.end_time = fromMinutes(newEndMin);
  target.time = `${target.start_time} - ${target.end_time}`;
  target.durationMinutes = newEndMin - startMin;

  const conflicts = [];
  const shiftedSummary = [];
  let cursorEnd = newEndMin;

  for (let i = idx + 1; i < activities.length; i++) {
    const prev = activities[i - 1];
    const curr = activities[i];
    const currRange = parseTimeRange(curr);
    const currDur = currRange.duration || Number(curr.durationMinutes) || 60;
    const travel = estimateTravelMinutes(prev, curr, transport);
    const travelMin = travel.minutes != null ? travel.minutes : 15;
    const earliestStart = cursorEnd + travelMin;
    const isPinned = pinnedSet.has(String(curr.id));

    if (currRange.start != null && currRange.start >= earliestStart) {
      // No overlap! Keep existing start time
      cursorEnd = currRange.end || (currRange.start + currDur);
      continue;
    }

    if (isPinned && currRange.start != null && earliestStart > currRange.start) {
      conflicts.push({
        activityId: curr.id,
        place: curr.place || curr.title,
        type: 'PINNED_CONFLICT',
        pinnedTime: curr.time,
        earliestReachable: fromMinutes(earliestStart),
        overlapMinutes: earliestStart - currRange.start,
        reason: `Điểm đã ghim cố định "${curr.place || curr.title}" lúc ${curr.time} bị chồng ${earliestStart - currRange.start} phút nếu ở lâu hơn.`,
        options: [
          { action: 'shift_pinned', label: `Dời "${curr.place || curr.title}" sang ${fromMinutes(earliestStart)}` },
          { action: 'drop_activity', label: `Bỏ "${curr.place || curr.title}" khỏi ngày ${day.day}` },
          { action: 'keep_original', label: 'Giữ nguyên thời lượng ban đầu' }
        ]
      });
      // Still compute shifted preview so user sees the alternative
    }

    const nextStart = earliestStart;
    const nextEnd = nextStart + currDur;

    // Check closing hours if verified
    const openCheck = isOpenDuringSlot(curr.opening_hours || curr.openingHours, nextStart, nextEnd);
    if (openCheck.known && !openCheck.open) {
      conflicts.push({
        activityId: curr.id,
        place: curr.place || curr.title,
        type: 'CLOSING_TIME_CONFLICT',
        openingHours: curr.opening_hours || curr.openingHours,
        proposedTime: `${fromMinutes(nextStart)} - ${fromMinutes(nextEnd)}`,
        reason: `"${curr.place || curr.title}" có giờ mở cửa ${curr.opening_hours || curr.openingHours}, dời sang ${fromMinutes(nextStart)} có thể đã đóng cửa.`,
        options: [
          { action: 'drop_activity', label: `Bỏ "${curr.place || curr.title}" khỏi ngày ${day.day}` },
          { action: 'move_next_day', label: `Chuyển "${curr.place || curr.title}" sang ngày khác` }
        ]
      });
    }

    if (nextEnd > 22 * 60 + 30) {
      conflicts.push({
        activityId: curr.id,
        place: curr.place || curr.title,
        type: 'LATE_END_CONFLICT',
        proposedTime: `${fromMinutes(nextStart)} - ${fromMinutes(Math.min(23 * 60 + 55, nextEnd))}`,
        reason: `Dời "${curr.place || curr.title}" khiến lịch kết thúc muộn sau 22:30.`,
        options: [
          { action: 'drop_activity', label: `Bỏ "${curr.place || curr.title}" để kết thúc sớm hơn` },
          { action: 'keep_shifted', label: 'Giữ lịch dời giờ' }
        ]
      });
    }

    const oldTime = curr.time;
    curr.start_time = fromMinutes(nextStart);
    curr.end_time = fromMinutes(Math.min(23 * 60 + 55, nextEnd));
    curr.time = `${curr.start_time} - ${curr.end_time}`;
    curr.period = nextStart < 12 * 60 ? 'morning' : nextStart < 18 * 60 ? 'afternoon' : 'evening';
    curr.durationMinutes = Math.min(23 * 60 + 55, nextEnd) - nextStart;
    shiftedSummary.push({
      activityId: curr.id,
      place: curr.place || curr.title,
      before: oldTime,
      after: curr.time,
      travelBufferMin: travelMin,
      travelSource: travel.source
    });
    cursorEnd = Math.min(23 * 60 + 55, nextEnd);
  }

  const firstStart = parseTimeRange(activities[0]).start;
  const lastEnd = parseTimeRange(activities[activities.length - 1]).end;
  const totalDayDurationMin = firstStart != null && lastEnd != null && lastEnd > firstStart ? lastEnd - firstStart : null;

  return {
    day: day.day,
    dayId: day.id,
    targetActivityId: target.id,
    targetPlace: target.place || target.title,
    oldDurationMinutes: oldDur,
    newDurationMinutes: newEndMin - startMin,
    deltaMinutes: actualDelta,
    newDepartureTime: target.end_time,
    newDayEndTime: activities[activities.length - 1]?.end_time || null,
    totalDayDurationMinutes: totalDayDurationMin,
    shiftedActivities: shiftedSummary,
    conflicts,
    hasConflicts: conflicts.length > 0,
    previewDay: { ...day, activities }
  };
}

/**
 * Server-side schedule validator & bounded repair loop (max 2 repair passes):
 * Checks & repairs:
 * 1. Main-meal lunch/dinner enforcement (never snack/gift-only; afternoon-only trips skip lunch)
 * 2. Excessive unrequested gift/specialty detour removal (`A -> X -> B` vs `A -> B`)
 * 3. Duplicate non-meal/non-transit stops
 * 4. Insufficient travel buffer between consecutive located stops
 * 5. Known closing hours violation
 * 6. Time overlap
 */
function validateAndRepairSchedule(days, { plan = {}, culinaryByLeg = [], places = [] } = {}) {
  const transport = normalizeTransportMode(plan.transport);
  const mustVisitNorm = (plan.mustVisit || []).map(normalizeAdminText);
  const allVenues = (culinaryByLeg || []).flatMap(l => (l.venues || []).map(v => ({ ...v, destinationName: l.destinationName })));
  const allSpecialties = (culinaryByLeg || []).flatMap(l => l.specialties || []);
  const placeById = new Map((places || []).map(p => [p.id || p.place_id, p]));

  const warnings = [];
  const repairs = [];
  const userChoices = [];
  const repairedDays = days.map(d => ({ ...d, activities: (d.activities || []).map(a => ({ ...a })) }));

  const MAX_PASSES = 2;
  for (let pass = 0; pass < MAX_PASSES; pass++) {
    let madeChange = false;
    const seenGlobalStops = new Set();

    for (const day of repairedDays) {
      // 1. Annotate specific address status, Google Maps URL & large-attraction duration metadata
      // Match both candidate_places AND verified dining_venues so restaurant/gift shops picked by AI get their verified address & pin!
      for (const act of day.activities) {
        const knownPlace = act.placeId ? placeById.get(act.placeId) : null;
        const knownVenue = allVenues.find(v =>
          (act.placeId && v.venue_id === act.placeId) ||
          (v.name && normalizeAdminText(v.name) === normalizeAdminText(act.place))
        ) || null;
        const known = knownPlace || knownVenue;
        const addrInfo = formatSpecificAddress({
          address: act.specificAddress || knownVenue?.address || knownPlace?.address || act.address || '',
          destinationName: (day.destinations || [plan.destination])[0],
          formerProvince: act.formerProvince || known?.formerProvince || known?.former_province
        });
        act.addressVerified = addrInfo.verified;
        if (!addrInfo.verified) {
          act.address = UNVERIFIED_ADDRESS_LABEL;
        } else {
          act.address = addrInfo.address;
        }
        if (knownVenue && knownVenue.lat != null && knownVenue.lng != null && act.lat == null) {
          act.lat = Number(knownVenue.lat);
          act.lng = Number(knownVenue.lng);
          act.latitude = Number(knownVenue.lat);
          act.longitude = Number(knownVenue.lng);
          act.locationStatus = 'verified';
          if (!act.placeId) act.placeId = knownVenue.venue_id;
        }
        if (known?.googlePlaceId || known?.google_place_id) {
          act.googlePlaceId = known.googlePlaceId || known.google_place_id;
        }
        act.googleMapsUrl = buildGoogleMapsUrl({
          name: act.place || act.title,
          address: addrInfo.verified ? addrInfo.address : '',
          googlePlaceId: act.googlePlaceId,
          destinationName: (day.destinations || [plan.destination])[0],
          formerProvince: act.formerProvince
        });
        const range = parseTimeRange(act);
        if (range.duration != null) act.durationMinutes = range.duration;
        const largeMeta = assessLargeAttraction({
          name: act.place,
          description: act.description,
          entityType: act.entityType || known?.entityType,
          avg_duration_min: known?.avg_duration_min || act.durationMinutes,
          isLargeAttraction: known?.isLargeAttraction || known?.is_large_attraction
        });
        act.isLargeAttraction = largeMeta.isLargeAttraction;
        act.recommendedDurationMin = largeMeta.recommendedDurationMin;
        act.maxDurationMin = largeMeta.maxDurationMin;
      }

      // 2. Remove excessive unrequested gift/specialty detours (compare A -> X -> B vs A -> B on same mode)
      for (let i = day.activities.length - 1; i >= 0; i--) {
        const act = day.activities[i];
        const fClass = classifyFoodActivity(act);
        const isMust = mustVisitNorm.some(m => m && normalizeAdminText(act.place).includes(m));
        if (fClass.isSnackOrGift) {
          const prev = day.activities[i - 1] || null;
          const next = day.activities[i + 1] || null;
          const detour = evaluateDetour(prev, act, next, { transport, stopDurationMin: act.durationMinutes || 25 });
          if (detour.evaluable && detour.excessive) {
            if (isMust) {
              warnings.push(`Điểm mua quà/đặc sản "${act.place}" đi vòng thêm khoảng ${detour.extraTravelMinutes} phút (${detour.extraDistanceKm} km, ước tính bằng ${detour.modeLabel}).`);
              act.detourWarning = `Vòng thêm ~${detour.extraTravelMinutes} phút (${detour.extraDistanceKm} km, ước tính)`;
              userChoices.push({
                type: 'EXCESSIVE_DETOUR_REQUESTED',
                day: day.day,
                place: act.place,
                extraTravelMinutes: detour.extraTravelMinutes,
                extraDistanceKm: detour.extraDistanceKm,
                isEstimated: true,
                options: [
                  { action: 'keep', label: `Giữ "${act.place}" (+~${detour.extraTravelMinutes} phút)` },
                  { action: 'remove', label: `Bỏ "${act.place}" để tối ưu tuyến đường` }
                ]
              });
            } else {
              day.activities.splice(i, 1);
              repairs.push(`Đã loại điểm quà/ăn vặt "${act.place}" khỏi lịch mặc định ngày ${day.day} do đi vòng quá xa (+~${detour.extraTravelMinutes} phút ước tính).`);
              madeChange = true;
            }
          }
        }
      }

      // 3. Deduplicate illogical repeated non-meal / non-transit attractions within the same day
      // and replace cross-day renamed duplicates when unused grounded candidates exist in the same destination
      const seenInDay = new Set();
      for (let i = day.activities.length - 1; i >= 0; i--) {
        const act = day.activities[i];
        const fClass = classifyFoodActivity(act);
        const isTransit = ['transport', 'di_chuyen', 'rest', 'stay', 'accommodation'].includes(String(act.type || '').toLowerCase());
        if (!fClass.isFood && !isTransit) {
          const coreKey = canonicalPlaceKey(act.place || act.title);
          const key = coreKey || act.placeId || normalizeAdminText(act.place);
          if (seenInDay.has(key) || (act.placeId && seenInDay.has(act.placeId))) {
            day.activities.splice(i, 1);
            repairs.push(`Đã loại điểm lặp trong cùng ngày "${act.place}" ở ngày ${day.day}.`);
            madeChange = true;
            continue;
          }
          seenInDay.add(key);
          if (act.placeId) seenInDay.add(act.placeId);
          const isGlobalDup = seenGlobalStops.has(key) || (act.placeId && seenGlobalStops.has(act.placeId));
          if (isGlobalDup) {
            const destNorm = normalizeAdminText((day.destinations || [plan.destination])[0] || '');
            const replacement = (places || []).find(p => {
              if (!p || !p.name || p.kind === 'destination' || p.kind === 'former_province') return false;
              if (['an_uong', 'ca_phe'].includes(String(p.category || '').toLowerCase())) return false;
              if (destNorm && p.destinationName && normalizeAdminText(p.destinationName) !== destNorm) return false;
              const pCore = canonicalPlaceKey(p.name);
              const pId = p.place_id || p.id;
              return pCore && !seenGlobalStops.has(pCore) && (!pId || !seenGlobalStops.has(pId)) && !seenInDay.has(pCore);
            });
            if (replacement) {
              const oldName = act.place;
              const rLat = replacement.lat ?? replacement.latitude;
              const rLng = replacement.lng ?? replacement.longitude;
              const hasVerifiedCoord = !replacement.approximate && Number.isFinite(Number(rLat)) && Number.isFinite(Number(rLng)) && !(Number(rLat) === 0 && Number(rLng) === 0);
              const addrInfo = formatSpecificAddress({
                address: replacement.specific_address || replacement.address || replacement.area || '',
                destinationName: replacement.destinationName || (day.destinations || [plan.destination])[0],
                formerProvince: replacement.formerProvince || replacement.former_province
              });
              act.place = replacement.name;
              act.title = replacement.name;
              act.placeId = replacement.place_id || replacement.id;
              act.place_id = replacement.place_id || replacement.id;
              act.address = addrInfo.address;
              act.addressVerified = addrInfo.verified;
              act.description = replacement.reason || replacement.description || `Tham quan ${replacement.name}.`;
              if (hasVerifiedCoord) {
                act.lat = Number(rLat);
                act.lng = Number(rLng);
                act.latitude = Number(rLat);
                act.longitude = Number(rLng);
                act.locationStatus = 'verified';
              } else {
                delete act.lat; delete act.lng; delete act.latitude; delete act.longitude;
                act.locationStatus = 'unverified';
              }
              const rCore = canonicalPlaceKey(replacement.name);
              seenGlobalStops.add(rCore);
              if (act.placeId) seenGlobalStops.add(act.placeId);
              seenInDay.add(rCore);
              repairs.push(`Ngày ${day.day}: đã thay điểm trùng lặp "${oldName}" bằng "${replacement.name}" để tránh lặp lịch.`);
              madeChange = true;
            } else {
              warnings.push(`Lưu ý: "${act.place}" xuất hiện ở nhiều ngày — bạn có thể đổi sang điểm mới để tránh trùng lặp.`);
            }
          } else {
            seenGlobalStops.add(key);
            if (act.placeId) seenGlobalStops.add(act.placeId);
          }
        }
      }

      // 4. Meal enforcement: Lunch (11:30-13:30 default) & Dinner if day spans those windows
      // Afternoon-only trips (e.g. 14:00 - 18:00) MUST NOT auto-add lunch!
      const ranges = day.activities.map(parseTimeRange).filter(r => r.start != null);
      if (ranges.length) {
        const dayStart = Math.min(...ranges.map(r => r.start));
        const dayEnd = Math.max(...ranges.map(r => r.end ?? r.start + 60));

        const mealWindows = [];
        if (dayStart <= 12 * 60 + 30 && dayEnd >= 13 * 60) {
          mealWindows.push({ slot: 'lunch', label: 'trưa', defaultStart: 12 * 60, winMin: 11 * 60, winMax: 14 * 60 + 30 });
        }
        if (dayStart <= 18 * 60 + 30 && dayEnd >= 20 * 60) {
          mealWindows.push({ slot: 'dinner', label: 'tối', defaultStart: 18 * 60 + 30, winMin: 17 * 60 + 30, winMax: 21 * 60 + 30 });
        }

        for (const mw of mealWindows) {
          const inWindowIndices = day.activities
            .map((a, i) => ({ a, i, r: parseTimeRange(a), fc: classifyFoodActivity(a) }))
            .filter(x => x.r.start != null && x.r.start >= mw.winMin && x.r.start <= mw.winMax);

          const hasMainMeal = inWindowIndices.some(x => x.fc.isMainMeal);
          const snackOnlyInSlot = !hasMainMeal ? inWindowIndices.find(x => x.fc.isSnackOrGift) : null;

          if (!hasMainMeal) {
            const hasExplicitRangesOrLocations = day.activities.some(a => Boolean(a.end_time || a.endTime) || Number.isFinite(Number(a.lat)));
            if (!snackOnlyInSlot && !hasExplicitRangesOrLocations && allVenues.length === 0) {
              warnings.push(`Ngày ${day.day}: chưa có khung ăn ${mw.label} rõ ràng — nên bổ sung bữa ${mw.label} có món chính.`);
              continue;
            }
            // Find adjacent sightseeing stops around meal window
            const prevStop = day.activities.filter(a => (parseTimeRange(a).start ?? 9999) < mw.defaultStart && !classifyFoodActivity(a).isSnackOrGift).at(-1) || day.activities[0];
            const nextStop = day.activities.find(a => (parseTimeRange(a).start ?? 0) > mw.defaultStart && !classifyFoodActivity(a).isSnackOrGift) || null;
            const picked = pickBestMealVenue({
              venues: allVenues,
              specialties: allSpecialties,
              prevStop,
              nextStop,
              slot: mw.slot,
              slotStartMin: snackOnlyInSlot?.r?.start ?? mw.defaultStart,
              plan
            });

            // Determine clean meal time slot (default 12:00 for lunch, 18:30 for dinner; shifts later if prevStop runs late)
            const prevEnd = parseTimeRange(prevStop).end;
            const mealStart = snackOnlyInSlot?.r?.start ?? Math.max(mw.defaultStart, prevEnd != null && prevEnd + 15 > mw.defaultStart ? Math.min(mw.winMax - 60, prevEnd + 15) : mw.defaultStart);
            const mealEnd = mealStart + 60;
            const mealTime = `${fromMinutes(mealStart)} - ${fromMinutes(mealEnd)}`;
            const anchorName = prevStop?.place || (day.destinations || [plan.destination])[0] || 'khu vực tham quan';

            let mealActivity;
            if (picked) {
              const v = picked.venue;
              const estPerPerson = v.price_min_vnd && v.price_max_vnd ? Math.round((v.price_min_vnd + v.price_max_vnd) / 2) : null;
              const groupEst = estPerPerson != null ? estPerPerson * (Number(plan.participants) || 2) : null;
              const addrInfo = formatSpecificAddress({ address: v.address, destinationName: v.destinationName, formerProvince: v.former_province });
              mealActivity = {
                id: `meal-${day.day}-${mw.slot}`,
                time: mealTime,
                start_time: fromMinutes(mealStart),
                end_time: fromMinutes(mealEnd),
                period: mw.slot === 'lunch' ? 'afternoon' : 'evening',
                place: v.name,
                title: `Ăn ${mw.label} tại ${v.name}`,
                placeId: v.venue_id,
                googlePlaceId: v.google_place_id || null,
                address: addrInfo.address,
                addressVerified: addrInfo.verified,
                googleMapsUrl: buildGoogleMapsUrl({ name: v.name, address: addrInfo.verified ? addrInfo.address : '', googlePlaceId: v.google_place_id }),
                description: `Bữa ${mw.label} món chính: ${picked.mainDish}${v.opening_hours ? ` · Giờ mở cửa: ${v.opening_hours}` : ''}.`,
                mainDish: picked.mainDish,
                mealSlot: mw.slot,
                foodRole: 'main_meal',
                type: 'food',
                durationMinutes: 60,
                estimatedCost: groupEst,
                estimated_cost_vnd: groupEst,
                transport: TRANSPORT_PROFILES[transport]?.label || 'Tự chọn',
                locationStatus: picked.hasCoords ? 'verified' : 'unverified',
                ...(picked.hasCoords ? { lat: Number(v.lat), lng: Number(v.lng), latitude: Number(v.lat), longitude: Number(v.lng) } : {})
              };
            } else {
              // Honest fallback — NEVER fabricate a fake restaurant or fake pin!
              mealActivity = {
                id: `meal-fallback-${day.day}-${mw.slot}`,
                time: mealTime,
                start_time: fromMinutes(mealStart),
                end_time: fromMinutes(mealEnd),
                period: mw.slot === 'lunch' ? 'afternoon' : 'evening',
                place: `Ăn ${mw.label} tự chọn gần ${anchorName}`,
                title: `Ăn ${mw.label} tự chọn gần ${anchorName}`,
                address: UNVERIFIED_ADDRESS_LABEL,
                addressVerified: false,
                description: `Khung ăn ${mw.label} món chính tự chọn gần ${anchorName}. Chưa có quán xác minh phù hợp trong danh mục — không tạo ghim giả.`,
                mealSlot: mw.slot,
                foodRole: 'main_meal',
                unverifiedVenue: true,
                type: 'food',
                durationMinutes: 60,
                estimatedCost: null,
                estimated_cost_vnd: null,
                transport: 'Tự chọn',
                locationStatus: 'unverified'
              };
              warnings.push(`Ngày ${day.day}: chưa có quán ăn ${mw.label} đã xác minh phù hợp gần ${anchorName}, hệ thống giữ khung "Ăn ${mw.label} tự chọn" và không tạo ghim giả.`);
            }

            if (snackOnlyInSlot) {
              // Replace snack-only lunch/dinner with grounded main meal!
              const replacedName = snackOnlyInSlot.a.place;
              day.activities.splice(snackOnlyInSlot.i, 1, mealActivity);
              repairs.push(`Ngày ${day.day}: đã thay món ăn vặt/quà "${replacedName}" ở khung bữa ${mw.label} bằng bữa chính "${mealActivity.place}".`);
              madeChange = true;
            } else {
              // Insert meal in chronological order
              const insertAt = day.activities.findIndex(a => (parseTimeRange(a).start ?? 9999) >= mealStart);
              day.activities.splice(insertAt === -1 ? day.activities.length : insertAt, 0, mealActivity);
              repairs.push(`Ngày ${day.day}: đã bổ sung khung ăn ${mw.label} có món chính (${mealActivity.place}).`);
              madeChange = true;
            }
          }
        }
      }

      // 5. Check chronological order, overlaps, travel buffers & opening hours
      day.activities.sort((a, b) => (parseTimeRange(a).start ?? 0) - (parseTimeRange(b).start ?? 0));
      for (let i = 0; i < day.activities.length; i++) {
        const curr = day.activities[i];
        const currRange = parseTimeRange(curr);
        const openCheck = isOpenDuringSlot(curr.opening_hours || curr.openingHours, currRange.start, currRange.end);
        if (openCheck.known && !openCheck.open) {
          warnings.push(`Ngày ${day.day}: "${curr.place}" có giờ mở cửa ${curr.opening_hours || curr.openingHours}, khung giờ ${curr.time} có thể nằm ngoài giờ phục vụ.`);
        }
        if (i > 0) {
          const prev = day.activities[i - 1];
          const prevRange = parseTimeRange(prev);
          const travel = estimateTravelMinutes(prev, curr, transport);
          const neededMin = travel.minutes != null ? travel.minutes : 0;
          if (prevRange.end != null && currRange.start != null) {
            const gap = currRange.start - prevRange.end;
            if (gap < 0 || (neededMin > 0 && gap < neededMin)) {
              // Auto-shift slightly if feasible without exceeding 22:30
              const newStart = prevRange.end + Math.max(10, neededMin);
              const dur = currRange.duration || 60;
              if (newStart + dur <= 22 * 60 + 30) {
                curr.start_time = fromMinutes(newStart);
                curr.end_time = fromMinutes(newStart + dur);
                curr.time = `${curr.start_time} - ${curr.end_time}`;
                curr.period = newStart < 12 * 60 ? 'morning' : newStart < 18 * 60 ? 'afternoon' : 'evening';
                curr.travelNote = travel.minutes != null
                  ? `Di chuyển ước tính ~${travel.minutes} phút (${travel.distanceKm} km, ${travel.modeLabel})`
                  : null;
                madeChange = true;
              } else if (gap < 0 && newStart + 60 <= 23 * 60) {
                // Prevent hard time overlap by adjusting end time within reasonable evening window
                const clampedEnd = Math.min(22 * 60 + 45, newStart + Math.max(60, Math.min(dur, 90)));
                curr.start_time = fromMinutes(newStart);
                curr.end_time = fromMinutes(clampedEnd);
                curr.time = `${curr.start_time} - ${curr.end_time}`;
                curr.period = newStart < 12 * 60 ? 'morning' : newStart < 18 * 60 ? 'afternoon' : 'evening';
                curr.travelNote = travel.minutes != null
                  ? `Di chuyển ước tính ~${travel.minutes} phút (${travel.distanceKm} km, ${travel.modeLabel})`
                  : null;
                madeChange = true;
              } else {
                warnings.push(`Ngày ${day.day}: chặng ${prev.place} → ${curr.place} cần khoảng ~${neededMin} phút (ước tính) nhưng quỹ thời gian hiện bị sát.`);
              }
            } else if (travel.minutes != null) {
              curr.travelNote = `Di chuyển ước tính ~${travel.minutes} phút (${travel.distanceKm} km, ${travel.modeLabel})`;
            }
          }
        }
        curr.order = i + 1;
      }
      day.day_cost_vnd = day.activities.reduce((s, a) => s + (Number(a.estimatedCost) > 0 ? Number(a.estimatedCost) : 0), 0);
    }

    if (!madeChange) break;
  }

  const allDayStops = repairedDays.flatMap(d => d.activities).filter(a => Number.isFinite(Number(a.lat)) && Number.isFinite(Number(a.lng)));
  const optionalSpecialties = extractOptionalSpecialtySuggestions(culinaryByLeg, plan, allDayStops);

  return {
    days: repairedDays,
    optionalSpecialties,
    scheduleWarnings: [...new Set(warnings)],
    scheduleRepairs: [...new Set(repairs)],
    userChoices
  };
}

module.exports = {
  TRANSPORT_PROFILES,
  canonicalPlaceKey,
  normalizeTransportMode,
  toMinutes,
  fromMinutes,
  parseTimeRange,
  haversineKmPrecise,
  estimateTravelMinutes,
  evaluateDetour,
  classifyFoodActivity,
  isOpenDuringSlot,
  assessLargeAttraction,
  pickBestMealVenue,
  extractOptionalSpecialtySuggestions,
  previewDurationAdjustment,
  validateAndRepairSchedule
};
