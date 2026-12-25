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

const { randomUUID } = require('node:crypto');
const { ADMIN_UNITS_34, normalizeAdminText, stripAdminPrefix } = require('../../database/vietnam-admin-2025');
const {
  isSpecificAddress,
  formatSpecificAddress,
  UNVERIFIED_ADDRESS_LABEL,
  buildGoogleMapsUrl,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsNearbyFoodSearchUrl
} = require('./place-location.service');
const {
  isFamousDiningVenue,
  isBreakfastAppropriateDish,
  buildTripLocalSpecialties,
  getRegionalRecommendedDishes,
  getMealRecommendedDishes,
  getVerifiedLocalSpecialties
} = require('./culinary.service');
const { planFlightLeg } = require('./airports.service');

const PROVINCE_CENTERS_34 = Object.freeze([
  { name: 'Hà Nội', lat: 21.0285, lng: 105.8542 },
  { name: 'Cao Bằng', lat: 22.6666, lng: 106.2625 },
  { name: 'Tuyên Quang', lat: 21.8236, lng: 105.218 },
  { name: 'Điện Biên', lat: 21.386, lng: 103.0233 },
  { name: 'Lai Châu', lat: 22.3964, lng: 103.4684 },
  { name: 'Sơn La', lat: 21.3276, lng: 103.9148 },
  { name: 'Lào Cai', lat: 22.4856, lng: 103.9707 },
  { name: 'Thái Nguyên', lat: 21.5942, lng: 105.8482 },
  { name: 'Phú Thọ', lat: 21.3995, lng: 105.228 },
  { name: 'Bắc Ninh', lat: 21.1861, lng: 106.0763 },
  { name: 'Quảng Ninh', lat: 20.9505, lng: 107.0734 },
  { name: 'Hải Phòng', lat: 20.8449, lng: 106.6881 },
  { name: 'Hưng Yên', lat: 20.6565, lng: 106.0514 },
  { name: 'Ninh Bình', lat: 20.2506, lng: 105.9745 },
  { name: 'Thanh Hóa', lat: 19.8078, lng: 105.7766 },
  { name: 'Nghệ An', lat: 18.6796, lng: 105.6813 },
  { name: 'Hà Tĩnh', lat: 18.3559, lng: 105.9059 },
  { name: 'Quảng Trị', lat: 16.75, lng: 107.1855 },
  { name: 'Huế', lat: 16.4637, lng: 107.5909 },
  { name: 'Đà Nẵng', lat: 16.0544, lng: 108.2022 },
  { name: 'Lạng Sơn', lat: 21.8537, lng: 106.7615 },
  { name: 'Quảng Ngãi', lat: 15.1205, lng: 108.7923 },
  { name: 'Gia Lai', lat: 13.9833, lng: 108.0 },
  { name: 'Khánh Hòa', lat: 12.2388, lng: 109.1967 },
  { name: 'Đắk Lắk', lat: 12.6667, lng: 108.05 },
  { name: 'Lâm Đồng', lat: 11.9404, lng: 108.4583 },
  { name: 'Đồng Nai', lat: 10.9574, lng: 106.8427 },
  { name: 'Hồ Chí Minh', lat: 10.8231, lng: 106.6297 },
  { name: 'Tây Ninh', lat: 11.3103, lng: 106.0984 },
  { name: 'Đồng Tháp', lat: 10.4578, lng: 105.6322 },
  { name: 'Vĩnh Long', lat: 10.2537, lng: 105.9722 },
  { name: 'An Giang', lat: 10.5216, lng: 105.1259 },
  { name: 'Cần Thơ', lat: 10.0452, lng: 105.7469 },
  { name: 'Cà Mau', lat: 9.1769, lng: 105.15 }
]);

// Transport profiles: distinct speeds for walk, bicycle, motorbike, car, bus, train, plane
const TRANSPORT_PROFILES = Object.freeze({
  walk:      { label: 'Đi bộ',     urbanKmh: 4.5,  intercityKmh: 4.5,  roadFactor: 1.22, parkingMin: 0 },
  bicycle:   { label: 'Xe đạp',    urbanKmh: 14,   intercityKmh: 15,   roadFactor: 1.25, parkingMin: 2 },
  motorbike: { label: 'Xe máy',    urbanKmh: 32,   intercityKmh: 45,   roadFactor: 1.26, parkingMin: 4 },
  car:       { label: 'Ô tô',      urbanKmh: 32,   intercityKmh: 58,   roadFactor: 1.24, parkingMin: 5 },
  bus:       { label: 'Xe khách',  urbanKmh: 24,   intercityKmh: 48,   roadFactor: 1.28, parkingMin: 10 },
  train:     { label: 'Tàu hỏa',   urbanKmh: 36,   intercityKmh: 55,   roadFactor: 1.22, parkingMin: 20 },
  plane:     { label: 'Máy bay',   urbanKmh: 32,   intercityKmh: 650,  roadFactor: 1.05, parkingMin: 95 }
});

const SNACK_OR_GIFT_RE = /\b(banh phu the|banh xu xe|banh dau xanh|banh gai|banh com|banh pia|banh it|banh tro|banh chung|banh day|banh bo|banh ngot|me xung|quan che|an che|che hat sen|che khuc bach|che cung dinh|mon che|kem\b|tra sua|ca phe|coffee|cafe|an vat|mua qua|qua tang|qua mang ve|dac san mang ve|mut\b|keo\b|tra\s+sen|banh\s+keo)\b/i;
const MAIN_DISH_ONLY_RE = /\b(nha hang|quan an|com\b|pho\b|bun\b|mi\s+quang|hu tieu|chao\s+ca|lau\b|nuong\b|hai san|banh da cua|nem cua be|com tam|com nieu|com que|com chay|am thuc chay|mon chinh|buffet)\b/i;
const MAIN_MEAL_RE = /\b(an trua|an toi|bua trua|bua toi|nha hang|quan an|com\b|pho\b|bun\b|mi\s+quang|hu tieu|chao\s+ca|lau\b|nuong\b|hai san|banh da cua|nem cua be|com tam|com nieu|com que|com chay|am thuc chay|mon chinh|buffet|thuc don)\b/i;
const LARGE_ATTRACTION_RE = /\b(vuon quoc gia|khu du lich sinh thai|khu sinh thai|cong vien giai tri|sun world|vinwonders|ba na hills|quan the|dai noi|trang an|vinh ha long|vinh lan ha|cat ba|dao co|khu di tich|safari|cong vien nuoc|bao tang lon)\b/i;
const DAYTIME_ONLY_ATTRACTION_RE = /\b(ban dao son tra|nui son tra|chua linh ung|ngu hanh son|ba na hills|cong troi dong giang|vuon quoc gia|dia dao cu chi|bao tang|dinh doc lap|van mieu|hoang thanh|dai noi|lang tu duc|lang khai dinh|lang minh mang|chua thien mu|co do hoa lu|trang an|tam coc|hang mua|chua bai dinh|chua dau|den do|den hung|rung dua bay mau|lang rau tra que|cu lao cham)\b/i;
const EVENING_OPEN_ATTRACTION_RE = /\b(cho dem|pho di bo|cau rong|song han|du thuyen|pho co hoi an|pho co ha noi|pho am thuc|quang truong|nha hat|show|ky uc hoi an|ao dai show|mua roi nuoc)\b/i;
const GENERIC_FAKE_MEAL_RE = /^(?:nha hang\s+(?:dia phuong|trung tam|hai san|dac san|tai\s+.+|o\s+.+|gan\s+.+)|quan an\s+(?:dia phuong|trung tam|gan\s+.+|tai\s+.+)|khu am thuc(?:\s+.+)?|thuong thuc\s+.+|an\s+(?:sang|trua|toi|khuya)(?:\s+(?:tai|o|tu chon|dac san|dia phuong))?(?:\s+.+)?|bua\s+(?:sang|trua|toi|khuya)(?:\s+.+)?)$/i;

function resolveIntraCityTransportMode(tripMode = 'car') {
  const norm = normalizeTransportMode(tripMode);
  if (['plane', 'train', 'bus'].includes(norm)) return 'car';
  return norm;
}

function intraCityTransportLabel(tripMode = 'car') {
  const norm = normalizeTransportMode(tripMode);
  if (['plane', 'train', 'bus'].includes(norm)) return 'Ô tô / Taxi';
  return TRANSPORT_PROFILES[norm]?.label || 'Ô tô';
}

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
  if (/\b(may bay|plane|flight|hang khong)\b/.test(t)) return 'plane';
  if (/\b(tau hoa|xe lua|train|rail)\b/.test(t)) return 'train';
  if (/\b(di bo|walk|foot)\b/.test(t)) return 'walk';
  if (/\b(xe dap|bicycle|cycling|bike)\b/.test(t)) return 'bicycle';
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
  if (mode === 'plane' && airKm < 150) {
    const localCar = TRANSPORT_PROFILES.car;
    const roadKm = Number((airKm * localCar.roadFactor).toFixed(2));
    const speed = roadKm > 15 ? localCar.intercityKmh : localCar.urbanKmh;
    const minutes = Math.max(3, Math.ceil((roadKm / speed) * 60 + (roadKm > 0.4 ? localCar.parkingMin : 0)));
    return { minutes, distanceKm: roadKm, mode, modeLabel: profile.label, source: 'estimated' };
  }
  const roadFactor = (airKm > 700 && ['car', 'bus', 'motorbike'].includes(mode)) ? 1.42 : profile.roadFactor;
  const roadKm = Number((airKm * roadFactor).toFixed(2));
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
  const typeLower = String(activity.type || '').toLowerCase();
  // PHẦN 5: Regional specialty stops (takeaway gifts / tasting shops) are explicitly type='specialty' (shown on map, never meals!)
  if (typeLower === 'specialty' || typeLower === 'dac_san') {
    return { isFood: false, isMainMeal: false, isSnackOrGift: false, isSpecialtyStop: true, role: 'specialty' };
  }
  const foodRole = String(activity.foodRole || activity.food_role || '').toLowerCase();
  if (['takeaway_gift', 'snack', 'cafe', 'tasting'].includes(foodRole)) {
    return { isFood: true, isMainMeal: false, isSnackOrGift: true, role: foodRole };
  }
  if (foodRole === 'main_meal') {
    return { isFood: true, isMainMeal: true, isSnackOrGift: false, role: 'main_meal' };
  }

  const placeText = normalizeAdminText(`${activity.place || ''} ${activity.title || ''} ${activity.mainDish || ''}`);
  // Traditional markets (Chợ Đông Ba, Chợ Hàn, Chợ Bến Thành...) with type='shopping' are sightseeing/market stops, NOT meals!
  if (typeLower === 'shopping' && /\bcho\s+\S+/.test(placeText)) {
    return { isFood: false, isMainMeal: false, isSnackOrGift: false, role: null };
  }
  const nonFoodExplicitType = ['sightseeing', 'culture', 'adventure', 'tham_quan', 'transport', 'di_chuyen', 'stay', 'accommodation', 'luu_tru'].includes(typeLower);
  if (nonFoodExplicitType && !/^(an\s+(sang|trua|toi|khuya|vat)|bua\s+(sang|trua|toi)|quan\s+|nha hang|cafe|ca phe|tiem\s+)/.test(placeText)) {
    return { isFood: false, isMainMeal: false, isSnackOrGift: false, role: null };
  }
  const fullText = normalizeAdminText(`${placeText} ${activity.description || ''}`);
  const isFoodType = ['food', 'an_uong', 'ca_phe'].includes(typeLower);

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
 * Parses single or multi-span opening hours (e.g. "08:00 - 17:00", "18:00 - 02:00",
 * or "06:00 - 10:00 & 18:00 - 20:30") and checks if `[startMin, endMin]` fits within ANY open span.
 */
function isOpenDuringSlot(openingHours, startMin, endMin) {
  if (!openingHours || startMin == null) return { known: false, open: true };
  const rawStr = String(openingHours);
  if (/\b24\s*\/\s*7|24\s*gio|ca\s*ngay\b/i.test(normalizeAdminText(rawStr))) {
    return { known: true, open: true, openMin: 0, closeMin: 1440, spans: [{ openMin: 0, closeMin: 1440 }] };
  }
  const spanMatches = [...rawStr.matchAll(/(\d{1,2}:\d{2})\s*[-–—]\s*(\d{1,2}:\d{2})/g)];
  if (!spanMatches.length) return { known: false, open: true };

  const spans = [];
  for (const m of spanMatches) {
    const openM = toMinutes(m[1]);
    const closeM = toMinutes(m[2]);
    if (openM != null && closeM != null) {
      spans.push({ openMin: openM, closeMin: closeM });
    }
  }
  if (!spans.length) return { known: false, open: true };

  for (const sp of spans) {
    if (sp.closeMin < sp.openMin) {
      // Overnight hours (e.g. 18:00 - 02:00)
      const inEveningPart = startMin >= sp.openMin && (endMin == null || endMin >= sp.openMin || endMin <= sp.closeMin + 15);
      const inEarlyMorningPart = startMin < sp.closeMin && (endMin == null || endMin <= sp.closeMin + 15);
      if (inEveningPart || inEarlyMorningPart) {
        return { known: true, open: true, openMin: sp.openMin, closeMin: sp.closeMin, spans };
      }
    } else {
      const okStart = startMin >= sp.openMin && startMin < sp.closeMin;
      const okEnd = endMin == null || endMin <= sp.closeMin + 15;
      if (okStart && okEnd) {
        return { known: true, open: true, openMin: sp.openMin, closeMin: sp.closeMin, spans };
      }
    }
  }
  return {
    known: true,
    open: false,
    openMin: spans[0].openMin,
    closeMin: spans[spans.length - 1].closeMin,
    spans
  };
}

function inferEffectiveOpeningHours(activity = {}, knownPlace = null) {
  const explicit = activity.opening_hours || activity.openingHours || knownPlace?.opening_hours || knownPlace?.openingHours || null;
  if (explicit) return explicit;
  const fClass = classifyFoodActivity(activity);
  const typeLower = String(activity.type || '').toLowerCase();
  if (fClass.isFood || ['transport', 'di_chuyen', 'stay', 'accommodation', 'luu_tru', 'rest', 'shopping'].includes(typeLower)) {
    return null;
  }
  const hay = normalizeAdminText(`${activity.place || ''} ${activity.title || ''}`);
  if (EVENING_OPEN_ATTRACTION_RE.test(hay)) return null;
  if (DAYTIME_ONLY_ATTRACTION_RE.test(hay)) return '06:00 - 18:00';
  return null;
}

const FULL_DAY_AMUSEMENT_RE = /\b(ba na hills|sun world|vinwonders|vinpearl safari|vinpearl land|the amazing bay|son tien|fansipan legend|hon thom|dai nam|suoi tien|dam sen|asian park|asia park)\b/;
const FULL_DAY_ECO_HERITAGE_RE = /\b(vuon quoc gia cat tien|vqg cat tien|phong nha ke bang|vuon quoc gia cuc phuong|vqg cuc phuong|vuon quoc gia bu gia map|vuon quoc gia ba be|trang an bai dinh|du thuyen vinh ha long|du thuyen vinh lan ha|cu lao cham|tour 4 dao)\b/;

/**
 * Checks whether a place is a large attraction (half-day / full-day experience) and assigns a clear UI tag
 * so users immediately understand why 1 full-day complex fills the day.
 */
function assessLargeAttraction(place = {}) {
  const ent = String(place.entityType || place.entity_type || '').toLowerCase();
  const hay = normalizeAdminText(`${place.name || place.place || ''} ${place.description || ''}`);
  const avgDur = Number(place.recommendedDurationMin || place.recommended_duration_min || place.avg_duration_min) || 90;
  const isFullDayAmusement = FULL_DAY_AMUSEMENT_RE.test(hay);
  const isFullDayEco = FULL_DAY_ECO_HERITAGE_RE.test(hay);
  const isFullDayAttraction = Boolean(place.isFullDayAttraction || isFullDayAmusement || isFullDayEco || avgDur >= 300);
  const isLarge = Boolean(
    isFullDayAttraction ||
    place.isLargeAttraction ||
    place.is_large_attraction ||
    ent === 'complex' ||
    ent === 'eco' ||
    avgDur >= 180 ||
    LARGE_ATTRACTION_RE.test(hay)
  );
  let largeAttractionTag = place.largeAttractionTag || null;
  if (!largeAttractionTag) {
    if (isFullDayAmusement) {
      largeAttractionTag = 'Khu vui chơi giải trí · Trải nghiệm trọn ngày';
    } else if (isFullDayEco) {
      largeAttractionTag = 'Khu du lịch sinh thái quy mô lớn · Nên dành cả ngày';
    } else if (isFullDayAttraction) {
      largeAttractionTag = 'Tổ hợp tham quan quy mô lớn · Trải nghiệm trọn ngày';
    } else if (isLarge) {
      largeAttractionTag = 'Điểm tham quan quy mô lớn · Nên dành nửa ngày';
    }
  }
  const recommendedDurationMin = isFullDayAttraction ? Math.max(360, avgDur) : (isLarge ? Math.max(180, avgDur) : avgDur);
  const maxDurationMin = Number(place.maxDurationMin || place.max_duration_min) || (isFullDayAttraction ? Math.max(480, recommendedDurationMin + 120) : (isLarge ? Math.max(360, recommendedDurationMin + 180) : Math.max(180, avgDur + 90)));
  return {
    isLargeAttraction: isLarge,
    isFullDayAttraction,
    largeAttractionTag,
    recommendedDurationMin,
    maxDurationMin
  };
}

/**
 * Finds the best verified main-meal dining venue near adjacent route stops,
 * matching dietary restrictions, budget, opening hours, and minimal detour.
 */
function pickBestMealVenue({
  venues = [],
  specialties = [],
  prevStop,
  nextStop,
  slot = 'lunch',
  slotStartMin = 720,
  plan = {},
  excludeVenueIds = new Set(),
  excludeVenueNames = new Set()
}) {
  const dietaryText = normalizeAdminText([
    ...(plan.interests || []),
    ...(plan.avoid || []),
    plan.notes || ''
  ].join(' '));
  const needsVegetarian = /\b(an chay|chay|vegetarian)\b/.test(dietaryText);
  const avoidSeafood = /\b(kieng hai san|di ung hai san|khong an hai san)\b/.test(dietaryText);
  const transport = resolveIntraCityTransportMode(plan.transportMode || plan.transport);
  const mustNorms = (plan.mustVisit || []).map(normalizeAdminText).filter(Boolean);

  const specById = new Map((specialties || []).filter(s => s && s.specialty_id).map(s => [s.specialty_id, s]));

  const eligible = [];
  for (const venue of (venues || [])) {
    if (!venue || ['closed','temp_closed'].includes(venue.open_status)) continue;
    const venueNameNorm = normalizeAdminText(venue.name);
    const isMustVenue = mustNorms.some(m => venueNameNorm && (venueNameNorm.includes(m) || m.includes(venueNameNorm)));

    // STRICT NON-REPETITION: Never pick an already-used restaurant again in the same trip unless explicitly in mustVisit!
    if (!isMustVenue && (
      (venue.venue_id && excludeVenueIds.has(venue.venue_id)) ||
      (venueNameNorm && excludeVenueNames.has(venueNameNorm))
    )) {
      continue;
    }

    const rawSlots = venue.meal_slots ?? venue.meal_slots_json;
    const rawDiet = venue.dietary_tags ?? venue.dietary_tags_json;
    const mealSlots = Array.isArray(rawSlots) ? rawSlots : (() => { try { return JSON.parse(rawSlots || '[]'); } catch { return []; } })();
    const dietary = Array.isArray(rawDiet) ? rawDiet : (() => { try { return JSON.parse(rawDiet || '[]'); } catch { return []; } })();

    // Reject snack/takeaway-only venues for lunch/dinner, and reject heavy lunch/dinner venues for breakfast when meal_slots is empty
    if (mealSlots.length && !mealSlots.includes(slot)) continue;
    if (slot === 'breakfast' && !mealSlots.length && /\b(lau|goi ca|nuong|hai san|com que|com ga|com nieu|com phan|be thui|de nui|vit nuong|cha ca|ca lang)\b/.test(venueNameNorm)) {
      continue;
    }
    const foodClass = classifyFoodActivity({ ...venue, place: venue.name });
    if (foodClass.isSnackOrGift && !foodClass.isMainMeal) continue;

    if (needsVegetarian && !dietary.some(t => /vegetarian|chay/.test(String(t)))) continue;
    if (avoidSeafood && dietary.some(t => /seafood/.test(String(t)))) continue;

    const hoursCheck = isOpenDuringSlot(venue.opening_hours, slotStartMin, slotStartMin + 60);
    if (hoursCheck.known && !hoursCheck.open) continue;

    const detour = evaluateDetour(prevStop, venue, nextStop, { transport, stopDurationMin: 60 });
    // Relax detour rejection slightly when a venue is in the same destination province (> 50 min / > 25 km) so we prefer a real local restaurant over a generic placeholder
    if (detour.evaluable && (detour.extraTravelMinutes > 50 || detour.extraDistanceKm > 25)) continue;

    const hasSpecAddr = isSpecificAddress(venue.address, venue.destination_name || venue.destinationName, venue.former_province);
    const hasCoords = Number.isFinite(Number(venue.lat)) && Number.isFinite(Number(venue.lng)) && !(Number(venue.lat) === 0 && Number(venue.lng) === 0);

    let score = 50;
    if (isFamousDiningVenue(venue)) score += 30;
    if (venue.source === 'google_places') score += 14;
    if (hasSpecAddr) score += 20;
    if (hasCoords) score += 15;
    if (venue.hours_verified) score += 8;
    if (venue.price_verified) score += 8;
    if (detour.evaluable) score -= detour.extraTravelMinutes * 1.4;

    // Grounded main dish from linked specialties or venue name
    let mainDish = null;
    if (Array.isArray(venue.specialties) && venue.specialties.length) {
      const firstMain = venue.specialties.map(id => (typeof id === 'object' ? id : specById.get(id))).find(s => s && (s.food_role === 'main_meal' || s.foodRole === 'main_meal'));
      if (firstMain) mainDish = firstMain.name;
    }
    if (!mainDish && !Array.isArray(venue.specialties)) {
      const matchedSpec = (specialties || []).find(s => s && s.food_role === 'main_meal' && normalizeAdminText(venue.name).includes(normalizeAdminText(s.name.split(' ').slice(0, 3).join(' '))));
      mainDish = matchedSpec?.name || venue.main_dish || venue.mainDish || venue.name;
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
function resolveLegTransportMode(fromName, toName, legTransports = [], fallbackMode = 'car') {
  const fromNorm = stripAdminPrefix(fromName);
  const toNorm = stripAdminPrefix(toName);
  if (Array.isArray(legTransports) && legTransports.length && fromNorm && toNorm) {
    const exact = legTransports.find(leg =>
      stripAdminPrefix(leg?.from || '') === fromNorm &&
      stripAdminPrefix(leg?.to || '') === toNorm
    );
    if (exact?.mode || exact?.transportMode || exact?.label) {
      return normalizeTransportMode(exact.mode || exact.transportMode || exact.label);
    }
  }
  return normalizeTransportMode(fallbackMode || 'car');
}

function validateAndRepairSchedule(days, { plan = {}, culinaryByLeg = [], places = [], provinceStops = [] } = {}) {
  const transport = normalizeTransportMode(plan.transportMode || plan.transport);
  const intraTransport = resolveIntraCityTransportMode(plan.intraCityTransportMode || transport);
  const intraLabel = intraCityTransportLabel(plan.intraCityTransportMode || transport);
  const legTransports = Array.isArray(plan.legTransports) ? plan.legTransports : [];
  const mustVisitNorm = (plan.mustVisit || []).map(normalizeAdminText);
  const styleTextNorm = normalizeAdminText([].concat(plan.travelStyles || [], plan.travelStyle || []).filter(Boolean).join(' '));
  const isRelaxedStyle = /\b(nghi duong|bien dao|thu thai|thu gian)\b/.test(styleTextNorm) && !/\b(kham pha chuyen sau|kham pha & danh thang|kham pha danh thang|tham quan)\b/.test(styleTextNorm);
  const isFamilyGentleStyle = /\b(gia dinh|nhe nhang)\b/.test(styleTextNorm);
  const allVenues = (culinaryByLeg || []).flatMap(l => (l.venues || []).map(v => ({
    ...v,
    destinationId: v.destination_id ?? l.destinationId ?? null,
    destinationName: v.destinationName || l.destinationName
  })));
  const allSpecialties = (culinaryByLeg || []).flatMap(l => (l.specialties || []).map(s => ({
    ...s,
    destinationId: s.destination_id ?? s.destinationId ?? l.destinationId ?? null,
    destinationName: s.destinationName || s.destination_name || l.destinationName || ''
  })));
  const placeById = new Map((places || []).map(p => [p.id || p.place_id, p]));

  function getProvinceScopedSpecialties(provinceName = '', provinceDestId = null) {
    const pNorm = stripAdminPrefix(provinceName);
    const pId = provinceDestId != null ? Number(provinceDestId) : null;
    if (!pNorm && !pId) return [];
    return allSpecialties.filter(s => {
      if (pId && s.destinationId != null) return Number(s.destinationId) === pId;
      const sNorm = stripAdminPrefix(s.destinationName || '');
      return Boolean(pNorm && sNorm && sNorm === pNorm);
    });
  }

  function inferProvinceFromAddress(address = '') {
    const raw = normalizeAdminText(address);
    if (!raw) return '';
    // Match from longest province name to shortest so "Thừa Thiên Huế" / "Hồ Chí Minh" match accurately
    const unitsSorted = [...ADMIN_UNITS_34].sort((a, b) => b.name.length - a.name.length);
    for (const u of unitsSorted) {
      const k = stripAdminPrefix(u.name);
      if (k && (` ${raw} `).includes(` ${k} `)) return u.name;
    }
    return '';
  }

  function resolveMealProvince(act, day, actIdx, dayIdx, allDays, fallbackDestLabel = '') {
    // 1. If act already matched a known venue in our DB, trust the venue's province
    const matchedVenue = allVenues.find(v =>
      (act.placeId && v.venue_id === act.placeId) ||
      (v.name && normalizeAdminText(v.name) === normalizeAdminText(act.place))
    );
    if (matchedVenue?.destinationName) return matchedVenue.destinationName;
    // 2. If act.address explicitly contains a province name belonging to this trip/day, use it!
    const addrProv = inferProvinceFromAddress(act.address || '');
    if (addrProv) {
      const dayDests = (day.destinations || [plan.destination]).map(stripAdminPrefix).filter(Boolean);
      if (!dayDests.length || dayDests.includes(stripAdminPrefix(addrProv))) {
        return addrProv;
      }
    }
    // 3. Otherwise use the exact segment province of this day/index (strictly post-transit on travel days)
    return getActiveProvinceForIndex(day, actIdx, dayIdx, allDays) || fallbackDestLabel || day.destinations?.[0] || plan.destination || '';
  }

  const provinceNames = new Set(
    [
      ...ADMIN_UNITS_34.map(u => stripAdminPrefix(u.name)),
      ...ADMIN_UNITS_34.map(u => stripAdminPrefix(u.officialName)),
      ...(plan.destinations || []).map(d => stripAdminPrefix(d?.name || d)),
      stripAdminPrefix(plan.startingLocation),
      stripAdminPrefix(plan.destination)
    ].filter(Boolean)
  );
  const provinceCoordByNorm = new Map();
  for (const ps of (provinceStops || [])) {
    const pName = typeof ps === 'string' ? ps : ps?.name;
    if (!pName) continue;
    const lat = Number(ps?.lat ?? ps?.latitude);
    const lng = Number(ps?.lng ?? ps?.longitude);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      provinceCoordByNorm.set(stripAdminPrefix(pName), { lat, lng, name: pName });
    } else {
      const unit = ADMIN_UNITS_34.find(u => stripAdminPrefix(u.name) === stripAdminPrefix(pName) || stripAdminPrefix(u.officialName) === stripAdminPrefix(pName));
      if (unit?.lat != null && unit?.lng != null) {
        provinceCoordByNorm.set(stripAdminPrefix(pName), { lat: Number(unit.lat), lng: Number(unit.lng), name: unit.name });
      }
    }
  }
  for (const pc of PROVINCE_CENTERS_34) {
    const k = stripAdminPrefix(pc.name);
    if (!provinceCoordByNorm.has(k)) {
      provinceCoordByNorm.set(k, { lat: pc.lat, lng: pc.lng, name: pc.name });
    }
  }
  for (const u of ADMIN_UNITS_34) {
    const k = stripAdminPrefix(u.name);
    if (!provinceCoordByNorm.has(k) && u.lat != null && u.lng != null) {
      provinceCoordByNorm.set(k, { lat: Number(u.lat), lng: Number(u.lng), name: u.name });
    }
  }
  for (const p of (places || [])) {
    if (p?.kind === 'destination' && p.name && Number.isFinite(Number(p.latitude)) && Number.isFinite(Number(p.longitude))) {
      const k = stripAdminPrefix(p.name);
      if (!provinceCoordByNorm.has(k)) {
        provinceCoordByNorm.set(k, { lat: Number(p.latitude), lng: Number(p.longitude), name: p.name });
      }
    }
  }

  // Allowed adjacent intercity pairs along the actual planned route
  const orderedRouteNorms = [
    ...(plan.startingLocation ? [stripAdminPrefix(plan.startingLocation)] : []),
    ...(plan.destinations || []).map(d => stripAdminPrefix(d?.name || d)),
    ...(plan.endingLocation ? [stripAdminPrefix(plan.endingLocation)] : [])
  ].filter((n, idx, arr) => n && (idx === 0 || n !== arr[idx - 1]));

  function isAdjacentRoutePair(normA, normB) {
    if (!normA || !normB || normA === normB) return false;
    for (let i = 0; i < orderedRouteNorms.length - 1; i++) {
      if (orderedRouteNorms[i] === normA && orderedRouteNorms[i + 1] === normB) return true;
    }
    return false;
  }

  function detectIntercityTransitLeg(act, day, dayIdx, allDays) {
    const typeLower = String(act?.type || '').toLowerCase();
    if (!['transport', 'di_chuyen'].includes(typeLower)) return null;
    if (act.isIntercityTransit && act.intercityFrom && act.intercityTo) {
      const fNorm = stripAdminPrefix(act.intercityFrom);
      const tNorm = stripAdminPrefix(act.intercityTo);
      if (fNorm && tNorm && fNorm !== tNorm) {
        const fCoord = provinceCoordByNorm.get(fNorm) || { name: act.intercityFrom };
        const tCoord = provinceCoordByNorm.get(tNorm) || { name: act.intercityTo };
        return { from: { norm: fNorm, coord: fCoord }, to: { norm: tNorm, coord: tCoord } };
      }
    }
    const rawText = normalizeAdminText(`${act.place || ''} ${act.title || ''} ${act.description || ''}`);
    const hasDirectionalCue = /\b(?:tu|bay tu|khoi hanh|roi|di chuyen tu)\b/.test(rawText) || /→|->/.test(`${act.place || ''} ${act.description || ''}`);
    if (!hasDirectionalCue) return null;

    const hits = [];
    for (const [k, coord] of provinceCoordByNorm.entries()) {
      if (!k || k.length < 3) continue;
      const idx = (` ${rawText} `).indexOf(` ${k} `);
      if (idx >= 0) hits.push({ idx, norm: k, coord });
    }
    hits.sort((a, b) => a.idx - b.idx);
    const distinct = [];
    for (const h of hits) {
      if (!distinct.some(d => d.norm === h.norm)) distinct.push(h);
    }
    if (distinct.length < 2) return null;
    const from = distinct[0];
    const to = distinct[1];
    if (!isAdjacentRoutePair(from.norm, to.norm)) return null;

    // Verify this transition actually belongs on this day (Day 1 from origin, multi-dest transition day, or moving from prev day's province)
    const dayDestNorms = (day.destinations || [plan.destination]).map(stripAdminPrefix).filter(Boolean);
    const prevDayLastNorm = dayIdx > 0
      ? stripAdminPrefix((allDays[dayIdx - 1]?.destinations || []).at(-1) || '')
      : stripAdminPrefix(plan.startingLocation || '');
    const belongsToThisDay =
      (dayDestNorms.includes(from.norm) && dayDestNorms.includes(to.norm)) ||
      (prevDayLastNorm === from.norm && dayDestNorms.includes(to.norm));
    if (!belongsToThisDay) return null;
    return { from, to };
  }

  function getActiveProvinceForIndex(day, idx, dayIdx, allDays) {
    const dests = (day.destinations && day.destinations.length ? day.destinations : [plan.destination]).filter(Boolean);
    const handoffIdx = day.activities.findIndex(a => Boolean(detectIntercityTransitLeg(a, day, dayIdx, allDays)));
    if (handoffIdx >= 0) {
      const leg = detectIntercityTransitLeg(day.activities[handoffIdx], day, dayIdx, allDays);
      if (leg?.to?.coord?.name && idx > handoffIdx) {
        return leg.to.coord.name;
      }
      if (leg?.from?.coord?.name && idx < handoffIdx) {
        return leg.from.coord.name;
      }
    }
    if (dests.length <= 1) return dests[0] || plan.destination || '';
    if (handoffIdx >= 0) {
      return idx <= handoffIdx ? dests[0] : (dests[1] || dests[0]);
    }
    const r = parseTimeRange(day.activities[idx]);
    return (r.start != null && r.start >= 13 * 60) ? (dests[1] || dests[0]) : dests[0];
  }

  /**
   * Detects if a day is a long-distance arrival day into a destination and returns arrival time in minutes.
   * Distinguishes inbound arrival transit (origin -> dest1 or destA -> destB) from outbound return transit at end of trip.
   */
  function detectDayArrivalInfo(day, dayIdx, allDays) {
    const dayDestsNorm = (day.destinations || [plan.destination]).map(stripAdminPrefix).filter(Boolean);
    const originNorm = stripAdminPrefix(plan.startingLocation || '');
    for (let i = 0; i < (day.activities || []).length; i++) {
      const act = day.activities[i];
      const leg = detectIntercityTransitLeg(act, day, dayIdx, allDays);
      if (!leg) continue;
      // Skip outbound return-to-origin leg on the last day
      const isReturnLeg = Boolean(
        dayIdx === allDays.length - 1 &&
        plan.returnToOrigin &&
        originNorm &&
        leg.to.norm === originNorm &&
        dayDestsNorm.includes(leg.from.norm)
      );
      if (isReturnLeg) continue;
      const r = parseTimeRange(act);
      if (r.end != null && r.start != null && r.start < 17 * 60) {
        return {
          isTravelArrivalDay: true,
          arrivalMin: r.end,
          arrivedProvince: leg.to.coord.name,
          transitIndex: i
        };
      }
    }
    // Check explicit Day 1 arrivalWindow setting from form when user arrives midday/afternoon
    if (dayIdx === 0 && plan.arrivalWindow === 'noon') {
      return { isTravelArrivalDay: true, arrivalMin: 12 * 60, arrivedProvince: day.destinations?.[0] || plan.destination, transitIndex: -1 };
    }
    if (dayIdx === 0 && plan.arrivalWindow === 'afternoon') {
      return { isTravelArrivalDay: true, arrivalMin: 14 * 60 + 30, arrivedProvince: day.destinations?.[0] || plan.destination, transitIndex: -1 };
    }
    return { isTravelArrivalDay: false, arrivalMin: null, arrivedProvince: day.destinations?.[0] || plan.destination, transitIndex: -1 };
  }

  const warnings = [];
  const repairs = [];
  const userChoices = [];
  const repairedDays = days.map(d => ({ ...d, activities: (d.activities || []).map(a => ({ ...a })) }));

  function isBareProvincePlace(act) {
    const raw = String(act?.place || act?.title || '').trim();
    if (!raw) return true;
    if (provinceNames.has(stripAdminPrefix(raw))) return true;
    const p = act.placeId ? placeById.get(act.placeId) : null;
    if (p && p.kind !== 'destination' && p.kind !== 'former_province') return false;
    return false;
  }

  function findUnusedReplacement(day, usedKeys, avoidKey = '', targetDestLabel = '', nearAnchor = null) {
    const targetNorm = stripAdminPrefix(targetDestLabel);
    const dayDests = targetNorm
      ? [targetNorm]
      : (day.destinations || [plan.destination]).map(stripAdminPrefix).filter(Boolean);
    const dayUsedNames = new Set(
      (day.activities || [])
        .map(a => normalizeAdminText(a?.place || a?.title))
        .filter(Boolean)
    );
    const candidates = (places || []).filter(p => {
      if (!p || !p.name || p.kind === 'destination' || p.kind === 'former_province') return false;
      if (['an_uong', 'ca_phe', 'accommodation'].includes(String(p.category || '').toLowerCase())) return false;
      const pKey = p.id || p.place_id || normalizeAdminText(p.name);
      const nameKey = normalizeAdminText(p.name);
      const coreKey = canonicalPlaceKey(p.name);
      if (usedKeys.has(pKey) || usedKeys.has(nameKey) || (coreKey && usedKeys.has(coreKey)) || dayUsedNames.has(nameKey)) return false;
      if (avoidKey && (pKey === avoidKey || nameKey === avoidKey || coreKey === avoidKey)) return false;
      if (!dayDests.length) return true;
      const pDest = stripAdminPrefix(p.destinationName || p.destination_name || '');
      return Boolean(pDest && dayDests.includes(pDest));
    });
    candidates.sort((a, b) => {
      const aHasCoord = Boolean(!a.approximate && a.latitude != null && a.longitude != null);
      const bHasCoord = Boolean(!b.approximate && b.latitude != null && b.longitude != null);
      if (nearAnchor && aHasCoord && bHasCoord) {
        const da = haversineKmPrecise(nearAnchor, a) ?? 999;
        const db = haversineKmPrecise(nearAnchor, b) ?? 999;
        if (Math.abs(da - db) > 2) return da - db;
      }
      return Number(bHasCoord) - Number(aHasCoord);
    });
    return candidates[0] || null;
  }

  function applyPickedVenueToActivity(act, picked, slot, slotLabel, segDestLabel, preserveExistingCost = false) {
    const v = picked.venue;
    const addrInfo = formatSpecificAddress({
      address: v.address,
      destinationName: v.destinationName || segDestLabel,
      formerProvince: v.former_province
    });
    const estPerPerson = v.price_min_vnd && v.price_max_vnd ? Math.round((v.price_min_vnd + v.price_max_vnd) / 2) : null;
    const groupEst = estPerPerson != null ? estPerPerson * (Number(plan.participants) || 2) : null;
    act.place = v.name;
    act.title = `Ăn ${slotLabel} tại ${v.name}`;
    act.placeId = v.venue_id;
    act.googlePlaceId = v.google_place_id || v.googlePlaceId || null;
    act.address = addrInfo.address;
    act.addressVerified = addrInfo.verified;
    act.opening_hours = v.opening_hours || act.opening_hours || null;
    act.mainDish = picked.mainDish;
    const exactDestName = v.destinationName || segDestLabel;
    const exactDestId = v.destinationId ?? null;
    const scopedSpecs = getProvinceScopedSpecialties(exactDestName, exactDestId);
    act.destinationName = exactDestName;
    act.mealSlot = slot;
    act.foodRole = 'main_meal';
    act.type = 'food';
    act.showOnMap = false;
    act.isFamousVenue = isFamousDiningVenue(v);
    act.recommendedDishes = getMealRecommendedDishes({
      destinationId: exactDestId,
      destinationName: exactDestName,
      mealSlot: slot,
      venueMainDish: picked.mainDish,
      specialties: scopedSpecs,
      limit: 3
    });
    // Local specialties are shown ONCE cleanly in Trip Overview (`tripLocalSpecialties`), not repeated on every meal card.
    delete act.localSpecialties;
    delete act.unverifiedVenue;
    act.description = `Bữa ${slotLabel} tại ${v.name}${picked.mainDish ? ` · Món chính: ${picked.mainDish}` : ''}${v.opening_hours ? ` · Giờ mở cửa: ${v.opening_hours}` : ''}.`;
    if (!preserveExistingCost || act.estimatedCost == null) {
      act.estimatedCost = groupEst;
      act.estimated_cost_vnd = groupEst;
    }
    if (v.google_rating != null || v.googleRating != null) {
      act.googleRating = v.google_rating ?? v.googleRating;
      act.googleUserRatingCount = v.google_user_rating_count ?? v.googleUserRatingCount ?? null;
    }
    if (picked.hasCoords) {
      act.lat = Number(v.lat); act.lng = Number(v.lng);
      act.latitude = Number(v.lat); act.longitude = Number(v.lng);
      act.locationStatus = 'verified';
    } else {
      delete act.lat; delete act.lng; delete act.latitude; delete act.longitude;
      act.locationStatus = 'unverified';
    }
    act.googleMapsUrl = v.google_maps_uri || v.googleMapsUrl || buildGoogleMapsUrl({
      name: v.name,
      address: addrInfo.verified ? addrInfo.address : '',
      googlePlaceId: act.googlePlaceId,
      destinationName: v.destinationName || segDestLabel,
      formerProvince: v.former_province
    });
    act.googleMapsDirectionsUrl = buildGoogleMapsDirectionsUrl({
      destinationName: v.name,
      destinationAddress: addrInfo.verified ? addrInfo.address : '',
      destinationPlaceId: act.googlePlaceId,
      destLat: picked.hasCoords ? Number(v.lat) : null,
      destLng: picked.hasCoords ? Number(v.lng) : null,
      provinceName: v.destinationName || segDestLabel,
      formerProvince: v.former_province
    });
  }

  const MAX_SAME_DAY_AIR_KM = 15.5; // ~19.4 km road (<= 20 km threshold)

  function isSightseeingStop(act) {
    if (!act) return false;
    if (classifyFoodActivity(act).isFood) return false;
    const t = String(act.type || '').toLowerCase();
    return !['transport', 'di_chuyen', 'stay', 'accommodation', 'luu_tru', 'rest', 'nghi_ngoi', 'leisure'].includes(t);
  }

  function isLocatedSightseeingStop(act) {
    return isSightseeingStop(act) && Number.isFinite(Number(act.lat)) && Number.isFinite(Number(act.lng));
  }

  function canPlaceSightseeingAtSlot(activityObj, slotActivity) {
    const r = parseTimeRange(slotActivity);
    if (r.start == null || r.end == null) return true;
    const hours = inferEffectiveOpeningHours(activityObj);
    if (!isOpenDuringSlot(hours, r.start, r.end).open) return false;
    const nm = normalizeAdminText(activityObj.place || activityObj.title || '');
    const isNightOnly = /\b(cho dem|pho di bo|pho tay|bar|pub|du thuyen dem|ngam den long)\b/.test(nm);
    if (isNightOnly && r.start < 16 * 60) return false;
    if (!isNightOnly && r.start >= 19 * 60 && /\b(bao tang|di tich|lang sen|kim lien|hoang tru|vuon quoc gia|chua|den|thac|dao|bien|dong|hang)\b/.test(nm)) {
      return false;
    }
    return true;
  }

  function computeDayRouteScore(day) {
    const stops = (day.activities || []).filter(isLocatedSightseeingStop);
    if (stops.length < 2) return { totalKm: 0, maxLegKm: 0, over20Count: 0 };
    let totalKm = 0;
    let maxLegKm = 0;
    let over20Count = 0;
    for (let k = 0; k < stops.length - 1; k++) {
      const d = haversineKmPrecise(stops[k], stops[k + 1]) ?? 0;
      totalKm += d;
      if (d > maxLegKm) maxLegKm = d;
      if (d > MAX_SAME_DAY_AIR_KM) over20Count++;
    }
    return { totalKm, maxLegKm, over20Count };
  }

  function findDayClusterAnchor(day) {
    const stops = (day.activities || []).filter(isLocatedSightseeingStop);
    if (!stops.length) return null;
    if (stops.length === 1) return { lat: Number(stops[0].lat), lng: Number(stops[0].lng) };
    // Pick the medoid stop with most neighbors within MAX_SAME_DAY_AIR_KM (robust against a single far outlier!)
    let bestStop = stops[0];
    let bestScore = -Infinity;
    for (let i = 0; i < stops.length; i++) {
      let neighbors = 0;
      let distSum = 0;
      for (let j = 0; j < stops.length; j++) {
        if (i === j) continue;
        const d = haversineKmPrecise(stops[i], stops[j]) ?? 999;
        if (d <= MAX_SAME_DAY_AIR_KM) neighbors++;
        distSum += Math.min(d, 80);
      }
      const score = neighbors * 100 - distSum;
      if (score > bestScore) {
        bestScore = score;
        bestStop = stops[i];
      }
    }
    const coreCluster = stops.filter(s => (haversineKmPrecise(bestStop, s) ?? 999) <= MAX_SAME_DAY_AIR_KM);
    const n = coreCluster.length || 1;
    return {
      lat: coreCluster.reduce((s, p) => s + Number(p.lat), 0) / n,
      lng: coreCluster.reduce((s, p) => s + Number(p.lng), 0) / n
    };
  }

  const initialExplicitByDay = repairedDays.map(d =>
    d.activities.some(a => Boolean(a.end_time || a.endTime || (a.time && /[-–—]/.test(a.time))) || Number.isFinite(Number(a.lat)))
  );
  const MAX_PASSES = 2;
  for (let pass = 0; pass < MAX_PASSES; pass++) {
    let madeChange = false;
    const seenGlobalStops = new Set();
    const usedVenueIds = new Set();
    const usedVenueNames = new Set();
    const usedDishesAcrossTrip = new Set();

    // Cross-day proximity optimization (pass 0): swap movable sightseeing stops between same-province days
    // so geographically close stops land on the SAME day (eliminating > 20 km intra-day jumps before per-day routing!)
    if (pass === 0 && repairedDays.length >= 2) {
      let crossImproved = true;
      let crossGuard = 0;
      while (crossImproved && crossGuard < 16) {
        crossImproved = false;
        crossGuard++;
        for (let dA = 0; dA < repairedDays.length - 1; dA++) {
          const dayA = repairedDays[dA];
          if ((dayA.destinations || []).length > 1) continue;
          const provA = stripAdminPrefix((dayA.destinations || [plan.destination])[0] || '');
          if (!provA) continue;
          for (let dB = dA + 1; dB < repairedDays.length; dB++) {
            const dayB = repairedDays[dB];
            if ((dayB.destinations || []).length > 1) continue;
            const provB = stripAdminPrefix((dayB.destinations || [plan.destination])[0] || '');
            if (!provB || provA !== provB) continue;

            const stopsA = dayA.activities.map((a, idx) => ({ a, idx })).filter(({ a }) => isLocatedSightseeingStop(a) && !a.isPinned);
            const stopsB = dayB.activities.map((a, idx) => ({ a, idx })).filter(({ a }) => isLocatedSightseeingStop(a) && !a.isPinned);
            if (!stopsA.length || !stopsB.length) continue;

            const baseA = computeDayRouteScore(dayA);
            const baseB = computeDayRouteScore(dayB);
            const baseCost = (baseA.over20Count + baseB.over20Count) * 60 + baseA.totalKm + baseB.totalKm;

            let bestSwap = null;
            let bestGain = 4.0;
            for (const itemA of stopsA) {
              const isMustA = mustVisitNorm.some(m => m && normalizeAdminText(itemA.a.place).includes(m));
              if (isMustA) continue;
              for (const itemB of stopsB) {
                const isMustB = mustVisitNorm.some(m => m && normalizeAdminText(itemB.a.place).includes(m));
                if (isMustB) continue;
                if (!canPlaceSightseeingAtSlot(itemA.a, itemB.a) || !canPlaceSightseeingAtSlot(itemB.a, itemA.a)) continue;

                const metaA = { time: itemA.a.time, start_time: itemA.a.start_time, end_time: itemA.a.end_time, period: itemA.a.period };
                const metaB = { time: itemB.a.time, start_time: itemB.a.start_time, end_time: itemB.a.end_time, period: itemB.a.period };
                const origA = dayA.activities[itemA.idx];
                const origB = dayB.activities[itemB.idx];
                dayA.activities[itemA.idx] = { ...origB, ...metaA };
                dayB.activities[itemB.idx] = { ...origA, ...metaB };
                const trialA = computeDayRouteScore(dayA);
                const trialB = computeDayRouteScore(dayB);
                const trialCost = (trialA.over20Count + trialB.over20Count) * 60 + trialA.totalKm + trialB.totalKm;
                // Restore before continuing search
                dayA.activities[itemA.idx] = origA;
                dayB.activities[itemB.idx] = origB;

                const gain = baseCost - trialCost;
                if (gain > bestGain) {
                  bestGain = gain;
                  bestSwap = { itemA, itemB, metaA, metaB };
                }
              }
            }
            if (bestSwap) {
              const { itemA, itemB, metaA, metaB } = bestSwap;
              const origA = dayA.activities[itemA.idx];
              const origB = dayB.activities[itemB.idx];
              dayA.activities[itemA.idx] = { ...origB, ...metaA };
              dayB.activities[itemB.idx] = { ...origA, ...metaB };
              repairs.push(`Tối ưu gom cụm liên ngày: hoán đổi "${origA.place}" (Ngày ${dayA.day}) và "${origB.place}" (Ngày ${dayB.day}) để các điểm gần nhau nằm cùng ngày.`);
              crossImproved = true;
              madeChange = true;
            }
          }
        }
      }
    }

    for (let dayIdx = 0; dayIdx < repairedDays.length; dayIdx++) {
      const day = repairedDays[dayIdx];
      const hasInitialExplicitDay = initialExplicitByDay[dayIdx];
      const dayDestLabel = (day.destinations || [plan.destination])[0] || plan.destination || '';

      // 1. Annotate specific address status, transport mode separation (intercity vs intra-city), & cross-province guard
      for (let actIdx = 0; actIdx < day.activities.length; actIdx++) {
        const act = day.activities[actIdx];
        const segDestLabel = getActiveProvinceForIndex(day, actIdx, dayIdx, repairedDays) || dayDestLabel;
        const segDestNorm = stripAdminPrefix(segDestLabel);
        const intercityLeg = detectIntercityTransitLeg(act, day, dayIdx, repairedDays);

        // Separate intercity transport (per-leg mode!) from intra-city road transport (intraLabel)
        if (!intercityLeg) {
          const actMode = normalizeTransportMode(act.transport || '');
          if (['plane', 'train'].includes(actMode) || !act.transport) {
            act.transport = intraLabel;
            act.transportMode = intraTransport;
            madeChange = true;
          }
        } else {
          act.isIntercityTransit = true;
          const exactLegMode = resolveLegTransportMode(intercityLeg.from.coord.name, intercityLeg.to.coord.name, legTransports, transport);
          act.transportMode = exactLegMode;
          act.transport = TRANSPORT_PROFILES[exactLegMode]?.label || act.transport || intraLabel;
          act.intercityFrom = intercityLeg.from.coord.name;
          act.intercityTo = intercityLeg.to.coord.name;
        }

        let knownPlace = act.placeId ? placeById.get(act.placeId) : null;
        let knownVenue = allVenues.find(v =>
          (act.placeId && v.venue_id === act.placeId) ||
          (v.name && normalizeAdminText(v.name) === normalizeAdminText(act.place))
        ) || null;

        // HARD CROSS-PROVINCE LEAK REPAIR: Never allow a restaurant or attraction from another province on this segment!
        if (!intercityLeg && segDestNorm && provinceCoordByNorm.has(segDestNorm)) {
          if (knownVenue && knownVenue.destinationName && stripAdminPrefix(knownVenue.destinationName) !== segDestNorm) {
            knownVenue = null;
            act._wrongProvinceFood = true;
          }
          if (knownPlace && knownPlace.destinationName && stripAdminPrefix(knownPlace.destinationName) !== segDestNorm &&
              knownPlace.kind !== 'destination') {
            const replacement = findUnusedReplacement(day, seenGlobalStops, '', segDestLabel);
            if (replacement) {
              repairs.push(`Ngày ${day.day}: đã thay "${act.place}" bằng "${replacement.name}" để khớp đúng địa phận ${segDestLabel}.`);
              act.place = replacement.name;
              act.title = replacement.name;
              act.placeId = replacement.id || replacement.place_id;
              act.place_id = replacement.id || replacement.place_id;
              knownPlace = replacement;
              madeChange = true;
            }
          }
        }

        const known = knownPlace || knownVenue;
        const addrInfo = formatSpecificAddress({
          address: act.specificAddress || knownVenue?.address || knownPlace?.address || act.address || '',
          destinationName: segDestLabel,
          formerProvince: act.formerProvince || known?.formerProvince || known?.former_province
        });
        act.addressVerified = addrInfo.verified;
        act.address = addrInfo.verified ? addrInfo.address : UNVERIFIED_ADDRESS_LABEL;

        if (knownVenue && knownVenue.lat != null && knownVenue.lng != null && (act.lat == null || act._wrongProvinceFood === undefined)) {
          act.lat = Number(knownVenue.lat);
          act.lng = Number(knownVenue.lng);
          act.latitude = Number(knownVenue.lat);
          act.longitude = Number(knownVenue.lng);
          act.locationStatus = 'verified';
          if (!act.placeId) act.placeId = knownVenue.venue_id;
        }
        if (known?.opening_hours && !act.opening_hours) {
          act.opening_hours = known.opening_hours;
        }
        if (known?.googlePlaceId || known?.google_place_id) {
          act.googlePlaceId = known.googlePlaceId || known.google_place_id;
        }
        act.googleMapsUrl = buildGoogleMapsUrl({
          name: act.place || act.title,
          address: addrInfo.verified ? addrInfo.address : '',
          googlePlaceId: act.googlePlaceId,
          destinationName: segDestLabel,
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
        act.isFullDayAttraction = largeMeta.isFullDayAttraction;
        if (largeMeta.largeAttractionTag) act.largeAttractionTag = largeMeta.largeAttractionTag;
        act.recommendedDurationMin = largeMeta.recommendedDurationMin;
        act.maxDurationMin = largeMeta.maxDurationMin;
      }

      // 1b. Sanitize bare province-only activity names WITHOUT falsely renaming intra-city transit into inter-province transit!
      for (let i = day.activities.length - 1; i >= 0; i--) {
        const act = day.activities[i];
        if (!isBareProvincePlace(act)) continue;
        const segDestLabel = getActiveProvinceForIndex(day, i, dayIdx, repairedDays) || dayDestLabel;
        const fClass = classifyFoodActivity(act);
        const typeLower = String(act.type || '').toLowerCase();
        const isTransit = ['transport', 'di_chuyen'].includes(typeLower);
        const isStay = ['stay', 'accommodation', 'luu_tru'].includes(typeLower);
        if (isTransit) {
          const prevLabel = act.place || segDestLabel;
          const intercity = detectIntercityTransitLeg(act, day, dayIdx, repairedDays);
          if (intercity) {
            act.place = `Di chuyển từ ${intercity.from.coord.name} đi ${intercity.to.coord.name}`;
            act.isIntercityTransit = true;
          } else {
            // Check if description names an intra-province target (e.g. "Di chuyển đến Bà Nà Hills")
            const targetMatch = /(?:di chuyển|khởi hành|đi)\s+(?:đến|tới|lên|ra|về)\s+([^.,;()]{3,60})/iu.exec(String(act.description || ''));
            const cleanTarget = targetMatch ? targetMatch[1].trim() : '';
            if (cleanTarget && !provinceNames.has(stripAdminPrefix(cleanTarget))) {
              act.place = `Di chuyển đến ${cleanTarget}`;
            } else {
              act.place = `Di chuyển nội thành tại ${prevLabel}`;
            }
          }
          act.title = act.place;
          madeChange = true;
        } else if (isStay) {
          act.place = `Lưu trú tại trung tâm ${act.place || segDestLabel}`;
          act.title = act.place;
        } else if (fClass.isFood) {
          act._needsRealVenue = true;
        } else {
          const replacement = findUnusedReplacement(day, seenGlobalStops, '', segDestLabel);
          if (replacement) {
            const addrInfo = formatSpecificAddress({ address: replacement.address || replacement.area, destinationName: segDestLabel });
            act.place = replacement.name;
            act.title = replacement.name;
            act.placeId = replacement.id || replacement.place_id;
            act.address = addrInfo.address;
            act.addressVerified = addrInfo.verified;
            if (!replacement.approximate && replacement.latitude != null && replacement.longitude != null) {
              act.lat = replacement.latitude; act.lng = replacement.longitude;
              act.latitude = replacement.latitude; act.longitude = replacement.longitude;
              act.locationStatus = 'verified';
            } else {
              delete act.lat; delete act.lng; delete act.latitude; delete act.longitude;
              act.locationStatus = 'unverified';
            }
            if (replacement.reason) act.description = replacement.reason.slice(0, 260);
            if (replacement.id || replacement.place_id) seenGlobalStops.add(replacement.id || replacement.place_id);
            seenGlobalStops.add(normalizeAdminText(replacement.name));
            madeChange = true;
          } else {
            day.activities.splice(i, 1);
            madeChange = true;
          }
        }
      }

      // 1c. Upgrade generic fake meal placeholders, wrong-province food, closed meal venues, AND repeated restaurants across trip!
      for (let i = 0; i < day.activities.length; i++) {
        const act = day.activities[i];
        const fClass = classifyFoodActivity(act);
        if (!fClass.isFood || fClass.isSnackOrGift) continue;

        const segDestLabel = getActiveProvinceForIndex(day, i, dayIdx, repairedDays) || dayDestLabel;
        const segDestNorm = stripAdminPrefix(segDestLabel);
        const legVenues = allVenues.filter(v => segDestNorm && stripAdminPrefix(v.destinationName || '') === segDestNorm);
        const r = parseTimeRange(act);
        const slot = r.start != null && r.start >= 16 * 60 + 30 ? 'dinner' : (r.start != null && r.start < 10 * 60 + 30 ? 'breakfast' : 'lunch');
        const slotLabel = slot === 'dinner' ? 'tối' : (slot === 'breakfast' ? 'sáng' : 'trưa');

        const actNameNorm = normalizeAdminText(act.place || '');
        const matchedVenue = legVenues.find(v =>
          (act.placeId && v.venue_id === act.placeId) ||
          (v.name && normalizeAdminText(v.name) === actNameNorm)
        ) || null;
        const isMustMeal = mustVisitNorm.some(m => m && actNameNorm.includes(m));
        const isDuplicateVenue = !isMustMeal && (
          (matchedVenue?.venue_id && usedVenueIds.has(matchedVenue.venue_id)) ||
          (actNameNorm && usedVenueNames.has(actNameNorm))
        );
        const hoursStr = matchedVenue?.opening_hours || act.opening_hours || null;
        const openCheck = isOpenDuringSlot(hoursStr, r.start ?? 720, r.end ?? ((r.start ?? 720) + 60));
        const isClosedForSlot = openCheck.known && !openCheck.open;
        const isGenericPlaceholder = act._needsRealVenue || act._wrongProvinceFood || isBareProvincePlace(act) || GENERIC_FAKE_MEAL_RE.test(actNameNorm);

        if (matchedVenue && !isDuplicateVenue && !isClosedForSlot && !act._wrongProvinceFood) {
          usedVenueIds.add(matchedVenue.venue_id);
          usedVenueNames.add(normalizeAdminText(matchedVenue.name));
          // Ensure full venue details (address, mainDish, opening_hours, coords) are attached
          const pickedSelf = pickBestMealVenue({
            venues: [matchedVenue],
            specialties: allSpecialties,
            prevStop: day.activities[i - 1] || null,
            nextStop: day.activities[i + 1] || null,
            slot,
            slotStartMin: r.start ?? 720,
            plan,
            excludeVenueIds: new Set(),
            excludeVenueNames: new Set()
          });
          if (pickedSelf) {
            applyPickedVenueToActivity(act, pickedSelf, slot, slotLabel, segDestLabel, true);
          }
          continue;
        }

        if ((isGenericPlaceholder || isDuplicateVenue || isClosedForSlot) && (legVenues.length > 0 || act._needsRealVenue || act._wrongProvinceFood || isClosedForSlot || isDuplicateVenue)) {
          const prevStop = day.activities.slice(0, i).reverse().find(a => !classifyFoodActivity(a).isFood && !isBareProvincePlace(a)) || null;
          const nextStop = day.activities.slice(i + 1).find(a => !classifyFoodActivity(a).isFood && !isBareProvincePlace(a)) || null;
          const picked = pickBestMealVenue({
            venues: legVenues,
            specialties: allSpecialties,
            prevStop,
            nextStop,
            slot,
            slotStartMin: r.start ?? (slot === 'dinner' ? 1110 : slot === 'breakfast' ? 450 : 720),
            plan,
            excludeVenueIds: usedVenueIds,
            excludeVenueNames: usedVenueNames
          });
          const oldPlace = act.place;
          const needsReplacement = act._needsRealVenue || act._wrongProvinceFood;
          delete act._needsRealVenue;
          delete act._wrongProvinceFood;
          if (picked) {
            applyPickedVenueToActivity(act, picked, slot, slotLabel, segDestLabel, true);
            usedVenueIds.add(picked.venue.venue_id);
            usedVenueNames.add(normalizeAdminText(picked.venue.name));
            if (isClosedForSlot) {
              repairs.push(`Ngày ${day.day}: đã đổi "${oldPlace}" (đóng cửa khung ${act.time}) sang quán mở cửa "${act.place}".`);
            } else if (isDuplicateVenue) {
              repairs.push(`Ngày ${day.day}: đã đổi quán trùng "${oldPlace}" sang "${act.place}" để đa dạng trải nghiệm ẩm thực.`);
            }
            madeChange = true;
          } else if (needsReplacement || isClosedForSlot || isDuplicateVenue || isBareProvincePlace(act)) {
            const anchor = prevStop?.place || segDestLabel;
            act.place = `Ăn ${slotLabel} tự chọn gần ${anchor}`;
            act.title = act.place;
            delete act.placeId;
            delete act.googlePlaceId;
            delete act.lat; delete act.lng; delete act.latitude; delete act.longitude;
            act.address = UNVERIFIED_ADDRESS_LABEL;
            act.addressVerified = false;
            act.locationStatus = 'unverified';
            act.unverifiedVenue = true;
            act.foodRole = 'main_meal';
            act.googleMapsUrl = buildGoogleMapsNearbyFoodSearchUrl({
              anchorName: anchor,
              destinationName: segDestLabel,
              lat: prevStop?.lat,
              lng: prevStop?.lng,
              mealLabel: `Quán ăn ${slotLabel}`
            });
            madeChange = true;
          }
        }
      }

      // 2. Remove excessive unrequested gift/specialty detours (compare A -> X -> B vs A -> B on intra-city mode)
      for (let i = day.activities.length - 1; i >= 0; i--) {
        const act = day.activities[i];
        const fClass = classifyFoodActivity(act);
        const isMust = mustVisitNorm.some(m => m && normalizeAdminText(act.place).includes(m));
        if (fClass.isSnackOrGift) {
          const prev = day.activities[i - 1] || null;
          const next = day.activities[i + 1] || null;
          const detour = evaluateDetour(prev, act, next, { transport: intraTransport, stopDurationMin: act.durationMinutes || 25 });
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

      // 3. Deduplicate repeated non-meal / non-transit attractions within the same day & across days
      const seenInDay = new Set();
      const nonFoodNamesInDay = new Set(
        day.activities
          .filter(a => !classifyFoodActivity(a).isFood && !['transport', 'di_chuyen'].includes(String(a.type || '').toLowerCase()))
          .map(a => normalizeAdminText(a.place))
          .filter(Boolean)
      );
      for (let i = 0; i < day.activities.length; i++) {
        const act = day.activities[i];
        const segDestLabel = getActiveProvinceForIndex(day, i, dayIdx, repairedDays) || dayDestLabel;
        const fClass = classifyFoodActivity(act);
        const typeLower = String(act.type || '').toLowerCase();
        const isTransit = ['transport', 'di_chuyen', 'rest'].includes(typeLower);
        const isStay = ['stay', 'accommodation', 'luu_tru'].includes(typeLower);

        if (fClass.isFood) {
          const actNorm = normalizeAdminText(act.place);
          const isKnownVenue = allVenues.some(v => v.venue_id === act.placeId || normalizeAdminText(v.name) === actNorm);
          if (!isKnownVenue && nonFoodNamesInDay.has(actNorm)) {
            const r = parseTimeRange(act);
            const slotLabel = r.start != null && r.start >= 16 * 60 + 30 ? 'tối' : (r.start != null && r.start < 10 * 60 + 30 ? 'sáng' : 'trưa');
            const basePlace = act.place;
            act.place = `Ăn ${slotLabel} tự chọn gần ${basePlace}`;
            act.title = act.place;
            delete act.placeId;
            act.unverifiedVenue = true;
            delete act.lat; delete act.lng; delete act.latitude; delete act.longitude;
            act.locationStatus = 'unverified';
            act.googleMapsUrl = buildGoogleMapsNearbyFoodSearchUrl({ anchorName: basePlace, destinationName: segDestLabel, mealLabel: `Quán ăn ${slotLabel}` });
            madeChange = true;
          }
          continue;
        }
        if (isTransit || isStay) continue;

        const coreKey = canonicalPlaceKey(act.place || act.title);
        const nameNorm = normalizeAdminText(act.place);
        const key = coreKey || act.placeId || nameNorm;
        const isMust = mustVisitNorm.some(m => m && (nameNorm.includes(m) || (coreKey && coreKey.includes(m))));
        const dupInDay = seenInDay.has(key) || seenInDay.has(nameNorm) || (act.placeId && seenInDay.has(act.placeId));
        const dupAcrossDays = seenGlobalStops.has(key) || seenGlobalStops.has(nameNorm) || (act.placeId && seenGlobalStops.has(act.placeId));

        if (dupInDay || dupAcrossDays) {
          const usedKeys = new Set([...seenInDay, ...seenGlobalStops]);
          const prevAnchor = day.activities.slice(0, i).reverse().find(a => Number.isFinite(Number(a.lat)) && Number.isFinite(Number(a.lng))) || null;
          const replacement = places.length ? findUnusedReplacement(day, usedKeys, key, segDestLabel, prevAnchor) : null;
          if (replacement) {
            const oldName = act.place;
            const rLat = replacement.lat ?? replacement.latitude;
            const rLng = replacement.lng ?? replacement.longitude;
            const hasVerifiedCoord = !replacement.approximate && Number.isFinite(Number(rLat)) && Number.isFinite(Number(rLng)) && !(Number(rLat) === 0 && Number(rLng) === 0);
            const addrInfo = formatSpecificAddress({
              address: replacement.specific_address || replacement.address || replacement.area || '',
              destinationName: replacement.destinationName || segDestLabel,
              formerProvince: replacement.formerProvince || replacement.former_province
            });
            act.place = replacement.name;
            act.title = replacement.name;
            act.placeId = replacement.id || replacement.place_id;
            act.place_id = replacement.id || replacement.place_id;
            act.address = addrInfo.address;
            act.addressVerified = addrInfo.verified;
            if (replacement.opening_hours) act.opening_hours = replacement.opening_hours;
            if (hasVerifiedCoord) {
              act.lat = Number(rLat); act.lng = Number(rLng);
              act.latitude = Number(rLat); act.longitude = Number(rLng);
              act.locationStatus = 'verified';
            } else {
              delete act.lat; delete act.lng; delete act.latitude; delete act.longitude;
              act.locationStatus = 'unverified';
            }
            if (replacement.reason || replacement.description) act.description = String(replacement.reason || replacement.description).slice(0, 260);
            const rCore = canonicalPlaceKey(act.place);
            const repKey = rCore || act.placeId || normalizeAdminText(act.place);
            seenInDay.add(repKey);
            seenInDay.add(normalizeAdminText(act.place));
            if (act.placeId) seenInDay.add(act.placeId);
            seenGlobalStops.add(repKey);
            seenGlobalStops.add(normalizeAdminText(act.place));
            if (act.placeId) seenGlobalStops.add(act.placeId);
            repairs.push(`Ngày ${day.day}: đã thay điểm trùng "${oldName}" bằng "${act.place}" để tránh lặp lịch.`);
            madeChange = true;
          } else if (dupInDay && !isMust) {
            day.activities.splice(i, 1);
            i--;
            repairs.push(`Đã loại điểm lặp "${act.place}" trong cùng ngày ${day.day}.`);
            madeChange = true;
          } else if (dupAcrossDays) {
            warnings.push(`Lưu ý: "${act.place}" xuất hiện ở nhiều ngày — bạn có thể đổi sang điểm mới để tránh trùng lặp.`);
          }
          continue;
        }
        seenInDay.add(key);
        if (nameNorm) seenInDay.add(nameNorm);
        if (act.placeId) seenInDay.add(act.placeId);
        seenGlobalStops.add(key);
        if (nameNorm) seenGlobalStops.add(nameNorm);
        if (act.placeId) seenGlobalStops.add(act.placeId);
      }

      // 3c. Full-Day Geo-Route Optimizer (Nearest-Neighbor + 2-opt) & Consecutive <= 20 km Proximity Guard
      //     Operates ONLY on sightseeing + specialty stops with verified coordinates (ignoring meals/rest in between).
      //     Eliminates back-and-forth loops AND consecutive > 20 km road (~15.5 km air) jumps within the same day.
      if (pass === 0 && (day.destinations || []).length <= 1) {
        const collectLocatedStops = () => day.activities
          .map((a, idx) => ({ a, idx }))
          .filter(({ a }) => isLocatedSightseeingStop(a));

        const routeTotalKm = (stops) => {
          let sum = 0;
          for (let k = 0; k < stops.length - 1; k++) {
            sum += haversineKmPrecise(stops[k].a, stops[k + 1].a) ?? 0;
          }
          return sum;
        };

        const canPlaceAtSlot = canPlaceSightseeingAtSlot;

        const runNearestNeighborAnd2Opt = (minGainKm = 2.0) => {
          let stops = collectLocatedStops();
          if (stops.length < 2) return false;
          const fixedMask = stops.map(({ a }) => Boolean(a.isPinned));
          const movableIndices = stops.map((_, pos) => pos).filter(pos => !fixedMask[pos]);
          if (movableIndices.length < 2) return false;

          const origDist = routeTotalKm(stops);
          const slotsMeta = stops.map(({ a }) => ({
            time: a.time,
            start_time: a.start_time,
            end_time: a.end_time,
            period: a.period
          }));

          const tryBuildNN = (startPos) => {
            const order = stops.map((item, pos) => (fixedMask[pos] ? item.a : null));
            const pool = movableIndices.map(pos => stops[pos].a);
            const used = new Set();
            let currentAnchor = null;
            if (order[0]) {
              currentAnchor = order[0];
            } else if (startPos >= 0 && startPos < pool.length && canPlaceAtSlot(pool[startPos], stops[0].a)) {
              order[0] = pool[startPos];
              used.add(startPos);
              currentAnchor = order[0];
            }
            for (let pos = 0; pos < order.length; pos++) {
              if (order[pos]) {
                currentAnchor = order[pos];
                continue;
              }
              let bestIdx = -1;
              let bestD = Infinity;
              for (let pi = 0; pi < pool.length; pi++) {
                if (used.has(pi)) continue;
                if (!canPlaceAtSlot(pool[pi], stops[pos].a)) continue;
                const d = currentAnchor ? (haversineKmPrecise(currentAnchor, pool[pi]) ?? 50) : 0;
                if (d < bestD) {
                  bestD = d;
                  bestIdx = pi;
                }
              }
              if (bestIdx === -1) return null;
              order[pos] = pool[bestIdx];
              used.add(bestIdx);
              currentAnchor = order[pos];
            }
            return order;
          };

          let bestOrder = stops.map(s => s.a);
          let bestDist = origDist;
          for (let sp = 0; sp < Math.min(movableIndices.length, 6); sp++) {
            const cand = tryBuildNN(sp);
            if (!cand) continue;
            const d = routeTotalKm(cand.map(a => ({ a })));
            if (d < bestDist - minGainKm) {
              bestDist = d;
              bestOrder = cand;
            }
          }

          let improved = true;
          let guard = 0;
          while (improved && guard < 12) {
            improved = false;
            guard++;
            for (let i = 0; i < bestOrder.length - 1; i++) {
              if (fixedMask[i]) continue;
              for (let j = i + 1; j < bestOrder.length; j++) {
                if (fixedMask[j]) continue;
                const hasFixedInside = fixedMask.slice(i, j + 1).some(Boolean);
                const trial = bestOrder.slice();
                if (!hasFixedInside && j - i >= 2) {
                  const rev = trial.slice(i, j + 1).reverse();
                  trial.splice(i, j - i + 1, ...rev);
                } else {
                  const tmp = trial[i];
                  trial[i] = trial[j];
                  trial[j] = tmp;
                }
                let valid = true;
                for (let k = i; k <= j; k++) {
                  if (!canPlaceAtSlot(trial[k], stops[k].a)) {
                    valid = false;
                    break;
                  }
                }
                if (!valid) continue;
                const trialDist = routeTotalKm(trial.map(a => ({ a })));
                if (trialDist < bestDist - minGainKm) {
                  bestDist = trialDist;
                  bestOrder = trial;
                  improved = true;
                }
              }
            }
          }

          if (origDist - bestDist >= minGainKm && bestDist <= origDist * 0.9) {
            for (let pos = 0; pos < stops.length; pos++) {
              const origActIdx = stops[pos].idx;
              day.activities[origActIdx] = {
                ...bestOrder[pos],
                ...slotsMeta[pos]
              };
            }
            repairs.push(`Ngày ${day.day}: đã tự động sắp xếp lại thứ tự tham quan tối ưu tuyến (giảm ~${Math.round(origDist - bestDist)} km đi vòng).`);
            madeChange = true;
            return true;
          }
          return false;
        };

        let locatedSightseeing = collectLocatedStops();
        if (locatedSightseeing.length >= 2) {
          // Step 0: Consecutive > 20 km road (~15.5 km air) proximity guard & distant outlier replacement
          const clusterAnchor = findDayClusterAnchor(day) || locatedSightseeing[0].a;
          for (let k = 0; k < locatedSightseeing.length; k++) {
            const currS = locatedSightseeing[k].a;
            const prevS = k > 0 ? locatedSightseeing[k - 1].a : null;
            const nextS = k < locatedSightseeing.length - 1 ? locatedSightseeing[k + 1].a : null;
            const isMust = currS.isPinned || mustVisitNorm.some(m => m && normalizeAdminText(currS.place).includes(m));
            if (isMust) continue;

            const distToCluster = haversineKmPrecise(clusterAnchor, currS) ?? 0;
            const dPrev = prevS ? (haversineKmPrecise(prevS, currS) ?? 0) : 0;
            const dNext = nextS ? (haversineKmPrecise(currS, nextS) ?? 0) : 0;
            const dDirect = (prevS && nextS) ? (haversineKmPrecise(prevS, nextS) ?? 0) : 0;
            const detourKm = (prevS && nextS) ? (dPrev + dNext - dDirect) : Math.max(dPrev, dNext);

            const violatesMaxLeg = (dPrev > MAX_SAME_DAY_AIR_KM && distToCluster > MAX_SAME_DAY_AIR_KM)
              || (dNext > MAX_SAME_DAY_AIR_KM && distToCluster > MAX_SAME_DAY_AIR_KM)
              || (prevS && nextS && dPrev > 30 && dNext > 30 && detourKm > 40)
              || (k > 0 && !nextS && dPrev > MAX_SAME_DAY_AIR_KM);

            if (violatesMaxLeg && places.length) {
              const usedKeys = new Set([...seenInDay, ...seenGlobalStops]);
              const refAnchor = prevS && (haversineKmPrecise(clusterAnchor, prevS) ?? 999) <= MAX_SAME_DAY_AIR_KM
                ? prevS
                : clusterAnchor;
              const nearRep = findUnusedReplacement(day, usedKeys, canonicalPlaceKey(currS.place), dayDestLabel, refAnchor);
              const nearLat = nearRep?.lat ?? nearRep?.latitude;
              const nearLng = nearRep?.lng ?? nearRep?.longitude;
              const hasCoord = nearRep && !nearRep.approximate && Number.isFinite(Number(nearLat)) && Number.isFinite(Number(nearLng));
              const distFromAnchor = hasCoord ? (haversineKmPrecise(refAnchor, { lat: Number(nearLat), lng: Number(nearLng) }) ?? 999) : 999;
              const distFromPrev = (hasCoord && prevS) ? (haversineKmPrecise(prevS, { lat: Number(nearLat), lng: Number(nearLng) }) ?? 999) : distFromAnchor;
              if (hasCoord && distFromAnchor <= MAX_SAME_DAY_AIR_KM && distFromPrev <= MAX_SAME_DAY_AIR_KM && canPlaceAtSlot({ ...nearRep, place: nearRep.name }, currS)) {
                const movedCopy = { ...currS };
                const oldOutlier = currS.place;
                const oldOutlierKeys = [canonicalPlaceKey(oldOutlier), normalizeAdminText(oldOutlier), currS.placeId].filter(Boolean);
                for (const ok of oldOutlierKeys) {
                  seenGlobalStops.delete(ok);
                  seenInDay.delete(ok);
                }
                // Before discarding a famous landmark from Day d, try relocating it to another same-province day
                // that either has fewer located stops or is geographically closer to `movedCopy`!
                const curProvNorm = stripAdminPrefix(dayDestLabel);
                const targetDayForRelocate = repairedDays.find((otherDay, oIdx) => {
                  if (oIdx === dayIdx) return false;
                  if ((otherDay.destinations || []).length > 1) return false;
                  const oProv = stripAdminPrefix((otherDay.destinations || [plan.destination])[0] || '');
                  if (!oProv || oProv !== curProvNorm) return false;
                  const oLocated = (otherDay.activities || []).filter(isLocatedSightseeingStop);
                  if (oLocated.length >= 4) return false;
                  if (oLocated.length === 0) return true;
                  const oAnchor = findDayClusterAnchor(otherDay);
                  return oAnchor ? (haversineKmPrecise(oAnchor, movedCopy) ?? 999) <= MAX_SAME_DAY_AIR_KM : false;
                });
                if (targetDayForRelocate) {
                  const alreadyOnTarget = (targetDayForRelocate.activities || []).some(a => normalizeAdminText(a.place) === normalizeAdminText(movedCopy.place));
                  if (!alreadyOnTarget) {
                    const targetOccupied = (targetDayForRelocate.activities || []).map(parseTimeRange).filter(r => r.start != null && r.end != null);
                    const prefersAfternoon = targetOccupied.some(r => r.start < 12 * 60 && r.end > 9 * 60);
                    const relStart = prefersAfternoon ? 14 * 60 : 9 * 60;
                    const relEnd = relStart + 90;
                    targetDayForRelocate.activities.push({
                      ...movedCopy,
                      id: movedCopy.id || `reloc-${targetDayForRelocate.day}-${normalizeAdminText(movedCopy.place)}`,
                      time: `${fromMinutes(relStart)} - ${fromMinutes(relEnd)}`,
                      start_time: fromMinutes(relStart),
                      end_time: fromMinutes(relEnd),
                      period: relStart < 12 * 60 ? 'morning' : 'afternoon',
                      durationMinutes: 90
                    });
                    targetDayForRelocate.activities.sort((a, b) => (parseTimeRange(a).start ?? 0) - (parseTimeRange(b).start ?? 0));
                  }
                }
                const addrInfo = formatSpecificAddress({ address: nearRep.specific_address || nearRep.address || nearRep.area || '', destinationName: dayDestLabel });
                currS.place = nearRep.name;
                currS.title = nearRep.name;
                currS.placeId = nearRep.id || nearRep.place_id;
                currS.place_id = nearRep.id || nearRep.place_id;
                currS.address = addrInfo.address;
                currS.addressVerified = addrInfo.verified;
                currS.lat = Number(nearLat); currS.lng = Number(nearLng);
                currS.latitude = Number(nearLat); currS.longitude = Number(nearLng);
                currS.locationStatus = 'verified';
                if (nearRep.opening_hours) currS.opening_hours = nearRep.opening_hours;
                if (nearRep.reason || nearRep.description) currS.description = String(nearRep.reason || nearRep.description).slice(0, 260);
                const newKey = canonicalPlaceKey(currS.place) || currS.placeId || normalizeAdminText(currS.place);
                seenInDay.add(newKey);
                seenGlobalStops.add(newKey);
                seenGlobalStops.add(normalizeAdminText(currS.place));
                if (currS.placeId) seenGlobalStops.add(currS.placeId);
                repairs.push(targetDayForRelocate
                  ? `Ngày ${day.day}: đã chuyển điểm xa "${oldOutlier}" sang Ngày ${targetDayForRelocate.day} và thay bằng "${currS.place}" cùng cụm gần nhau (≤ 20 km).`
                  : `Ngày ${day.day}: đã đổi điểm xa "${oldOutlier}" sang "${currS.place}" cùng cụm gần nhau (≤ 20 km) để tránh di chuyển xa.`);
                madeChange = true;
              }
            }
          }

          // Step A: Nearest-Neighbor + 2-opt across movable stops (works for 2-8 stops!)
          runNearestNeighborAnd2Opt(2.0);
          locatedSightseeing = collectLocatedStops();

          // Step B: Remaining back-and-forth loop guard (if no nearby replacement existed during Step 0)
          for (let k = 1; k < locatedSightseeing.length - 1; k++) {
            const prevS = locatedSightseeing[k - 1].a;
            const currS = locatedSightseeing[k].a;
            const nextS = locatedSightseeing[k + 1].a;
            const isMust = currS.isPinned || mustVisitNorm.some(m => m && normalizeAdminText(currS.place).includes(m));
            if (isMust) continue;
            const d1 = haversineKmPrecise(prevS, currS) ?? 0;
            const d2 = haversineKmPrecise(currS, nextS) ?? 0;
            const dDirect = haversineKmPrecise(prevS, nextS) ?? 0;
            const detourKm = d1 + d2 - dDirect;
            const isSevereLoop = (d1 >= 14 && d2 >= 14 && dDirect <= Math.max(8, Math.min(d1, d2) * 0.6) && detourKm >= 18) ||
              (d1 > 30 && d2 > 30 && detourKm > 40);
            if (isSevereLoop) {
              const usedKeys = new Set([...seenInDay, ...seenGlobalStops]);
              const nearRep = findUnusedReplacement(day, usedKeys, canonicalPlaceKey(currS.place), dayDestLabel, prevS);
              const nearDist = nearRep && !nearRep.approximate && nearRep.latitude != null
                ? (haversineKmPrecise(prevS, nearRep) ?? 999)
                : 999;
              if (nearRep && nearDist <= MAX_SAME_DAY_AIR_KM) {
                const oldOutlier = currS.place;
                const addrInfo = formatSpecificAddress({ address: nearRep.specific_address || nearRep.address || nearRep.area || '', destinationName: dayDestLabel });
                currS.place = nearRep.name;
                currS.title = nearRep.name;
                currS.placeId = nearRep.id || nearRep.place_id;
                currS.place_id = nearRep.id || nearRep.place_id;
                currS.address = addrInfo.address;
                currS.addressVerified = addrInfo.verified;
                currS.lat = Number(nearRep.latitude); currS.lng = Number(nearRep.longitude);
                currS.latitude = Number(nearRep.latitude); currS.longitude = Number(nearRep.longitude);
                currS.locationStatus = 'verified';
                if (nearRep.opening_hours) currS.opening_hours = nearRep.opening_hours;
                if (nearRep.reason) currS.description = String(nearRep.reason).slice(0, 260);
                seenGlobalStops.add(canonicalPlaceKey(currS.place) || normalizeAdminText(currS.place));
                repairs.push(`Ngày ${day.day}: đã đổi điểm đi vòng ngược tuyến "${oldOutlier}" sang "${currS.place}" cùng cụm địa lý (giảm ~${Math.round(detourKm)} km quay đầu).`);
                madeChange = true;
              } else {
                warnings.push(`Ngày ${day.day}: lộ trình từ "${prevS.place}" → "${currS.place}" → "${nextS.place}" có vòng quay đầu (~${Math.round(detourKm)} km). Bạn có thể đổi "${currS.place}" sang điểm cùng khu vực để đỡ tốn thời gian di chuyển.`);
              }
            }
          }
        }
      }

      // 4. Calibrate genuine inter-province transport durations FIRST using each leg's exact transport mode!
      for (let i = 0; i < day.activities.length; i++) {
        const act = day.activities[i];
        const intercity = detectIntercityTransitLeg(act, day, dayIdx, repairedDays);
        if (!intercity) continue;
        const r = parseTimeRange(act);
        if (r.start == null) continue;
        const legMode = resolveLegTransportMode(intercity.from.coord.name, intercity.to.coord.name, legTransports, transport);
        act.transportMode = legMode;
        act.transport = TRANSPORT_PROFILES[legMode]?.label || act.transport;
        const est = estimateTravelMinutes(intercity.from.coord, intercity.to.coord, legMode);
        if (legMode === 'plane') {
          const flightPlan = planFlightLeg(intercity.from.coord.name, intercity.to.coord.name, intercity.from.coord, intercity.to.coord);
          if (flightPlan && !flightPlan.sameAirport) {
            act.flightInfo = flightPlan;
            const calibratedDur = Math.max(90, Math.min(480, flightPlan.totalMinutes));
            const minReasonableFlightDur = Math.max(75, flightPlan.flightMinutes || 60);
            if (r.duration == null || r.duration < minReasonableFlightDur) {
              const newEnd = Math.min(22 * 60 + 30, r.start + calibratedDur);
              act.start_time = fromMinutes(r.start);
              act.end_time = fromMinutes(newEnd);
              act.time = `${act.start_time} - ${act.end_time}`;
              act.durationMinutes = newEnd - r.start;
              madeChange = true;
            }
            if (/^di chuyển từ/i.test(String(act.place || ''))) {
              act.place = flightPlan.summary;
              act.title = flightPlan.summary;
            }
            act.travelNote = flightPlan.note;
            continue;
          }
        }
        if (est.minutes == null) continue;

        if (est.minutes >= 540 && ['car', 'bus', 'motorbike'].includes(legMode)) {
          // Ultra-long overland haul (>= 9 hours, e.g. Hà Nội -> Đà Nẵng ~13-15h or Hà Nội -> TP.HCM ~28h by car):
          // Never schedule 1-2 hours! Dedicate daytime travel block (06:30 - 18:30) and clear impossible morning/afternoon sightseeing overlap.
          const longStart = Math.min(r.start, 7 * 60);
          const longEnd = 18 * 60 + 30;
          if (r.duration == null || r.duration < 480) {
            act.start_time = fromMinutes(longStart);
            act.end_time = fromMinutes(longEnd);
            act.time = `${act.start_time} - ${act.end_time}`;
            act.durationMinutes = longEnd - longStart;
            const hrs = Math.round(est.minutes / 60);
            act.travelNote = `Chặng đường dài ~${est.distanceKm} km bằng ${est.modeLabel} (tổng thời gian lăn bánh thực tế ~${hrs} giờ — khuyến nghị chia chặng nghỉ đêm hoặc đổi sang Máy bay / Tàu hỏa)`;
            warnings.push(`Ngày ${day.day}: chặng ${intercity.from.coord.name} → ${intercity.to.coord.name} bằng ${est.modeLabel} dài khoảng ~${est.distanceKm} km (~${hrs} giờ). Đã dành trọn khung di chuyển đường dài trong ngày; bạn nên cân nhắc đổi sang Máy bay hoặc tăng số ngày.`);
            // Remove non-must daytime sightseeing stops that collide inside [longStart, longEnd]
            for (let k = day.activities.length - 1; k >= 0; k--) {
              if (k === i) continue;
              const other = day.activities[k];
              const or = parseTimeRange(other);
              const isMustOther = mustVisitNorm.some(m => m && normalizeAdminText(other.place).includes(m));
              if (!isMustOther && or.start != null && or.start < longEnd - 30) {
                day.activities.splice(k, 1);
                if (k < i) i--;
              }
            }
            madeChange = true;
          }
        } else if (r.duration == null || Math.abs(r.duration - est.minutes) > 35) {
          const calibratedDur = Math.max(25, Math.min(510, est.minutes));
          const newEnd = Math.min(22 * 60 + 30, r.start + calibratedDur);
          act.start_time = fromMinutes(r.start);
          act.end_time = fromMinutes(newEnd);
          act.time = `${act.start_time} - ${act.end_time}`;
          act.durationMinutes = newEnd - r.start;
          act.travelNote = `Di chuyển liên tỉnh ước tính ~${est.minutes} phút (${est.distanceKm} km, ${est.modeLabel})`;
          madeChange = true;
        }
      }

      // 4a. Arrival-Aware Meal Timeline Enforcement (Sáng – Trưa – Tối):
      //     - Travel arrival day:
      //         * Arriving < 09:00 -> Breakfast + Lunch + Dinner
      //         * Arriving 09:00–13:30 (e.g. 10:00–13:30) -> SKIP breakfast at destination, schedule Lunch + Dinner
      //         * Arriving >= 14:00 -> SKIP breakfast & lunch at destination, schedule Dinner only (if <= 20:30)
      //     - Full staying day (already at destination, dayStart < 13:00):
      //         * MANDATORY full 3-meal timeline: Breakfast (07:00–08:30) + Lunch (11:30–13:00) + Dinner (18:30–20:00)
      //     - Afternoon-only short days (e.g. 14:00–18:00) or full-day overland transit MUST NOT auto-add colliding meals!
      day.activities.sort((a, b) => (parseTimeRange(a).start ?? 0) - (parseTimeRange(b).start ?? 0));
      const arrivalInfo = detectDayArrivalInfo(day, dayIdx, repairedDays);

      // If arriving midday/afternoon (>= 09:00), remove any impossible destination breakfast mistakenly scheduled before arrival!
      if (arrivalInfo.isTravelArrivalDay && arrivalInfo.arrivalMin >= 9 * 60) {
        for (let k = day.activities.length - 1; k >= 0; k--) {
          const act = day.activities[k];
          const r = parseTimeRange(act);
          const fc = classifyFoodActivity(act);
          if (fc.isFood && (act.mealSlot === 'breakfast' || (r.start != null && r.start < 10 * 60))) {
            const actProv = inferProvinceFromAddress(act.address || '');
            const arrivedNorm = stripAdminPrefix(arrivalInfo.arrivedProvince || '');
            if ((r.start != null && r.start < arrivalInfo.arrivalMin) || (arrivedNorm && stripAdminPrefix(actProv) === arrivedNorm)) {
              day.activities.splice(k, 1);
              repairs.push(`Ngày ${day.day}: bỏ bữa sáng không hợp lý tại điểm đến vì giờ đến là ${fromMinutes(arrivalInfo.arrivalMin)}.`);
              madeChange = true;
            }
          }
        }
      }

      const ranges = day.activities.map(parseTimeRange).filter(r => r.start != null);
      if (ranges.length) {
        const dayStart = Math.min(...ranges.map(r => r.start));
        const dayEnd = Math.max(...ranges.map(r => r.end ?? r.start + 60));
        const isFinalDayMorningOrNoonExit = Boolean(
          dayIdx === repairedDays.length - 1 &&
          (['morning', 'noon'].includes(plan.departureWindow) ||
            day.activities.some(a => a.isIntercityTransit && (parseTimeRange(a).start ?? 9999) < 17 * 60 + 30 && dayIdx > 0))
        );

        const mealWindows = [];
        if (arrivalInfo.isTravelArrivalDay) {
          const arr = arrivalInfo.arrivalMin;
          if (arr < 9 * 60) {
            mealWindows.push({
              slot: 'breakfast', label: 'sáng',
              defaultStart: Math.max(7 * 60 + 15, arr + 15),
              winMin: 6 * 60, winMax: 9 * 60 + 45, durationMin: 45
            });
          }
          if (arr <= 13 * 60 + 30 && dayEnd >= 12 * 60 + 30) {
            mealWindows.push({
              slot: 'lunch', label: 'trưa',
              defaultStart: Math.max(11 * 60 + 45, arr + 15),
              winMin: 11 * 60, winMax: 14 * 60 + 30, durationMin: 60
            });
          }
          if (arr <= 20 * 60 + 30 && !isFinalDayMorningOrNoonExit && (dayEnd >= 16 * 60 || arr >= 14 * 60)) {
            mealWindows.push({
              slot: 'dinner', label: 'tối',
              defaultStart: Math.max(18 * 60 + 30, arr + 30),
              winMin: 17 * 60 + 30, winMax: 21 * 60 + 30, durationMin: 60
            });
          }
        } else {
          // Already staying at destination!
          // Full day (starts before 13:00): fixed 07:00 morning start (Item 2) + mandatory Sáng + Trưa + Tối
          const isFullStayDay = dayStart < 13 * 60;
          if (isFullStayDay) {
            const defaultBreakfastStart = 7 * 60; // Fixed 07:00 start
            mealWindows.push({
              slot: 'breakfast', label: 'sáng',
              defaultStart: defaultBreakfastStart,
              winMin: 6 * 60, winMax: 9 * 60 + 30, durationMin: 45
            });
          }
          if (dayStart <= 12 * 60 + 30 && dayEnd >= 13 * 60) {
            mealWindows.push({ slot: 'lunch', label: 'trưa', defaultStart: 12 * 60, winMin: 11 * 60, winMax: 14 * 60 + 30, durationMin: 60 });
          }
          if (!isFinalDayMorningOrNoonExit && ((dayStart <= 18 * 60 + 30 && dayEnd >= 20 * 60) || (isFullStayDay && dayEnd >= 16 * 60))) {
            mealWindows.push({ slot: 'dinner', label: 'tối', defaultStart: 18 * 60 + 30, winMin: 17 * 60 + 30, winMax: 21 * 60 + 30, durationMin: 60 });
          }
        }

        // Detect full-day attraction spanning across the lunch window (e.g. Bà Nà Hills 08:30 - 16:30):
        // Lunch happens inside the complex — NEVER create a separate lunch pushed to 16:40!
        const fullDayCoveringLunch = day.activities.find(a => {
          if (!isSightseeingStop(a)) return false;
          const ar = parseTimeRange(a);
          if (ar.start == null || ar.end == null) return false;
          const dur = ar.end - ar.start;
          return (a.isFullDayAttraction || dur >= 300) && ar.start <= 11 * 60 + 30 && ar.end >= 14 * 60;
        }) || null;
        if (fullDayCoveringLunch) {
          fullDayCoveringLunch.inParkDining = true;
          const lunchNote = 'Ăn trưa & nghỉ ngơi tự túc ngay bên trong khu du lịch.';
          if (!String(fullDayCoveringLunch.description || '').includes('Ăn trưa')) {
            fullDayCoveringLunch.description = [fullDayCoveringLunch.description, lunchNote].filter(Boolean).join(' ');
          }
          // Drop any separate lunch activity mistakenly pushed after 14:30 (e.g., 16:40 after Bà Nà Hills)
          for (let k = day.activities.length - 1; k >= 0; k--) {
            const act = day.activities[k];
            const fc = classifyFoodActivity(act);
            const ar = parseTimeRange(act);
            const isLunchLabeled = act.mealSlot === 'lunch' || /\b(an trua|bua trua|lunch)\b/i.test(normalizeAdminText(`${act.title || ''} ${act.place || ''}`));
            if (fc.isFood && isLunchLabeled && (ar.start == null || ar.start >= 14 * 60 + 30)) {
              day.activities.splice(k, 1);
              repairs.push(`Ngày ${day.day}: bỏ bữa trưa bị đẩy muộn (${act.time || 'sau 14:30'}) vì ăn trưa tự túc ngay trong ${fullDayCoveringLunch.place}.`);
              madeChange = true;
            }
          }
        }
        // Global hard guard: NEVER keep any activity explicitly named "Ăn trưa" starting at >= 14:30
        for (let k = day.activities.length - 1; k >= 0; k--) {
          const act = day.activities[k];
          const fc = classifyFoodActivity(act);
          const ar = parseTimeRange(act);
          const isLunchLabeled = act.mealSlot === 'lunch' || /\b(an trua|bua trua|lunch)\b/i.test(normalizeAdminText(`${act.title || ''} ${act.place || ''}`));
          if (fc.isFood && isLunchLabeled && ar.start != null && ar.start >= 14 * 60 + 30) {
            day.activities.splice(k, 1);
            repairs.push(`Ngày ${day.day}: loại bỏ khung Ăn trưa bị đẩy quá muộn (${fromMinutes(ar.start)}).`);
            madeChange = true;
          }
        }

        for (const mw of mealWindows) {
          if (mw.slot === 'lunch' && fullDayCoveringLunch) {
            // Skip auto-inserting an external lunch that would be pushed after the full-day complex!
            continue;
          }
          // Skip auto-inserting meal if a long intercity transit spans across this meal window
          const blockedByLongTransit = day.activities.some(a => {
            if (!a.isIntercityTransit) return false;
            const tr = parseTimeRange(a);
            return tr.start != null && tr.end != null && tr.start <= mw.winMin && tr.end >= mw.winMax;
          });
          if (blockedByLongTransit) continue;

          const inWindowIndices = day.activities
            .map((a, i) => ({ a, i, r: parseTimeRange(a), fc: classifyFoodActivity(a) }))
            .filter(x => x.r.start != null && x.r.start >= mw.winMin && x.r.start <= mw.winMax);

          const hasMainMeal = inWindowIndices.some(x => x.fc.isMainMeal);
          // Only replace a snack/takeaway_gift mistakenly placed inside a lunch/dinner main-meal slot
          // (never overwrite a morning market/shopping stop like Chợ Đông Ba with breakfast!)
          const snackOnlyInSlot = (!hasMainMeal && mw.slot !== 'breakfast')
            ? inWindowIndices.find(x => x.fc.isSnackOrGift && !/\bcho\s+/i.test(normalizeAdminText(x.a.place || '')))
            : null;

          if (!hasMainMeal) {
            const hasExplicitRangesOrLocations = hasInitialExplicitDay || day.activities.some(a => Number.isFinite(Number(a.lat)));
            if (!snackOnlyInSlot && !hasExplicitRangesOrLocations && allVenues.length === 0) {
              warnings.push(`Ngày ${day.day}: chưa có khung ăn ${mw.label} rõ ràng — nên bổ sung bữa ${mw.label} có món chính.`);
              continue;
            }
            const prevStopIdx = day.activities.findLastIndex(a => (parseTimeRange(a).start ?? 9999) < mw.defaultStart && !classifyFoodActivity(a).isSnackOrGift);
            const nextStopIdx = day.activities.findIndex(a => (parseTimeRange(a).start ?? 0) >= mw.defaultStart && !classifyFoodActivity(a).isSnackOrGift);
            const prevStop = prevStopIdx >= 0 ? day.activities[prevStopIdx] : (nextStopIdx >= 0 ? day.activities[nextStopIdx] : day.activities[0]);
            const nextStop = nextStopIdx >= 0 ? day.activities[nextStopIdx] : null;
            const anchorIdx = prevStopIdx >= 0 ? prevStopIdx : (nextStopIdx >= 0 ? nextStopIdx : 0);
            const segDestLabel = (arrivalInfo.isTravelArrivalDay && arrivalInfo.arrivedProvince)
              ? arrivalInfo.arrivedProvince
              : (getActiveProvinceForIndex(day, anchorIdx, dayIdx, repairedDays) || dayDestLabel);
            const segDestNorm = stripAdminPrefix(segDestLabel);
            // STRICT PROVINCE ISOLATION: NEVER fall back to venues or specialties from other provinces!
            const legVenues = allVenues.filter(v => !segDestNorm || stripAdminPrefix(v.destinationName || '') === segDestNorm);
            const legSpecialties = getProvinceScopedSpecialties(segDestLabel);
            const picked = pickBestMealVenue({
              venues: legVenues,
              specialties: legSpecialties,
              prevStop,
              nextStop,
              slot: mw.slot,
              slotStartMin: snackOnlyInSlot?.r?.start ?? mw.defaultStart,
              plan,
              excludeVenueIds: usedVenueIds,
              excludeVenueNames: usedVenueNames
            });

            const mealDur = mw.durationMin || 60;
            const prevEnd = prevStopIdx >= 0 ? parseTimeRange(prevStop).end : null;
            const nextStart = nextStop ? parseTimeRange(nextStop).start : null;
            let mealStart = snackOnlyInSlot?.r?.start ?? mw.defaultStart;
            if (prevEnd != null && prevEnd + 10 > mealStart) {
              mealStart = Math.min(mw.winMax - mealDur, prevEnd + 15);
            }
            // For breakfast placed before first morning sightseeing, ensure it ends cleanly before first sightseeing starts
            // (for relaxed style, keep breakfast at >= 08:30 rather than pushing early!)
            if (mw.slot === 'breakfast' && nextStart != null && mealStart + mealDur + 10 > nextStart) {
              mealStart = Math.max(7 * 60, nextStart - mealDur - 15);
            }
            const mealEnd = mealStart + mealDur;
            const mealTime = `${fromMinutes(mealStart)} - ${fromMinutes(mealEnd)}`;
            const anchorName = (!isBareProvincePlace(prevStop) ? prevStop?.place : '') || segDestLabel || 'khu vực tham quan';

            let mealActivity;
            if (picked) {
              const v = picked.venue;
              usedVenueIds.add(v.venue_id);
              usedVenueNames.add(normalizeAdminText(v.name));
              mealActivity = {
                id: `meal-${day.day}-${mw.slot}`,
                time: mealTime,
                start_time: fromMinutes(mealStart),
                end_time: fromMinutes(mealEnd),
                period: mw.slot === 'breakfast' ? 'morning' : (mw.slot === 'lunch' ? 'afternoon' : 'evening'),
                durationMinutes: mealDur,
                transport: intraLabel
              };
              applyPickedVenueToActivity(mealActivity, picked, mw.slot, mw.label, segDestLabel, false);
            } else {
              const dishes = getMealRecommendedDishes({
                destinationName: segDestLabel,
                mealSlot: mw.slot,
                specialties: legSpecialties,
                excludeDishes: usedDishesAcrossTrip,
                limit: 3
              });
              for (const d of dishes) usedDishesAcrossTrip.add(d);
              const fallbackUrl = buildGoogleMapsNearbyFoodSearchUrl({
                anchorName,
                destinationName: segDestLabel,
                lat: prevStop?.lat,
                lng: prevStop?.lng,
                mealLabel: `Quán ăn ${mw.label}`
              });
              const mealPlaceLabel = mw.slot === 'breakfast'
                ? 'Ăn sáng & nạp năng lượng'
                : (mw.slot === 'lunch'
                  ? `Ăn trưa tự chọn gần ${anchorName}`
                  : 'Ăn tối & thư giãn');
              const mealDesc = mw.slot === 'breakfast'
                ? `Khung ăn sáng & nạp năng lượng (${mealDur} phút) trước khi khởi hành tham quan.`
                : (mw.slot === 'lunch'
                  ? `Khung ăn trưa & nghỉ ngơi (${mealDur} phút) gần ${anchorName}.`
                  : `Khung ăn tối & thư giãn (${mealDur} phút) tại ${segDestLabel || 'trung tâm'}.`);
              mealActivity = {
                id: `meal-fallback-${day.day}-${mw.slot}`,
                time: mealTime,
                start_time: fromMinutes(mealStart),
                end_time: fromMinutes(mealEnd),
                period: mw.slot === 'breakfast' ? 'morning' : (mw.slot === 'lunch' ? 'afternoon' : 'evening'),
                destinationName: segDestLabel,
                place: mealPlaceLabel,
                title: mealPlaceLabel,
                address: `Khu vực gần ${anchorName}, ${segDestLabel}`.replace(/,\s*$/, ''),
                addressVerified: false,
                googleMapsUrl: fallbackUrl,
                recommendedDishes: dishes,
                description: mealDesc,
                mealSlot: mw.slot,
                foodRole: 'main_meal',
                unverifiedVenue: true,
                isFamousVenue: false,
                showOnMap: false,
                type: 'food',
                durationMinutes: mealDur,
                estimatedCost: null,
                estimated_cost_vnd: null,
                transport: intraLabel,
                locationStatus: 'unverified'
              };
            }

            if (snackOnlyInSlot) {
              const replaced = snackOnlyInSlot.a;
              const replacedName = replaced.place;
              // PHẦN 5: If a regional specialty (e.g. Bánh gai, Bánh phu thê, Mè xửng) was put in a meal slot,
              // keep it as a short 30-min `specialty` stop right after the meal if it has verified coords, and put the real main meal in the meal slot!
              const hasVerifiedSpecialtyCoord = Number.isFinite(Number(replaced.lat)) && Number.isFinite(Number(replaced.lng));
              if (hasVerifiedSpecialtyCoord) {
                const specStart = mealEnd + 10;
                const specEnd = specStart + 30;
                const specialtyStop = {
                  ...replaced,
                  id: replaced.id || `specialty-${day.day}-${mw.slot}`,
                  type: 'specialty',
                  showOnMap: true,
                  foodRole: 'specialty',
                  start_time: fromMinutes(specStart),
                  end_time: fromMinutes(specEnd),
                  time: `${fromMinutes(specStart)} - ${fromMinutes(specEnd)}`,
                  durationMinutes: 30,
                  description: replaced.description || `Ghé thử và mua đặc sản địa phương (${replacedName}) làm quà.`
                };
                day.activities.splice(snackOnlyInSlot.i, 1, mealActivity, specialtyStop);
                repairs.push(`Ngày ${day.day}: đã tách đặc sản "${replacedName}" thành điểm ghé thử (30 phút, hiện trên bản đồ) và bổ sung bữa ${mw.label} chính "${mealActivity.place}".`);
              } else {
                day.activities.splice(snackOnlyInSlot.i, 1, mealActivity);
                repairs.push(`Ngày ${day.day}: đã thay món ăn vặt/quà "${replacedName}" ở khung bữa ${mw.label} bằng bữa chính "${mealActivity.place}".`);
              }
              madeChange = true;
            } else {
              const insertAt = day.activities.findIndex(a => (parseTimeRange(a).start ?? 9999) >= mealStart);
              day.activities.splice(insertAt === -1 ? day.activities.length : insertAt, 0, mealActivity);
              repairs.push(`Ngày ${day.day}: đã bổ sung khung ăn ${mw.label} có món chính (${mealActivity.place}).`);
              madeChange = true;
            }
          }
        }
      }

      // 4b. Meal deduplication & cross-trip diverse dish recommendations
      day.activities.sort((a, b) => (parseTimeRange(a).start ?? 0) - (parseTimeRange(b).start ?? 0));
      const seenFoodNamesToday = new Set();
      for (let i = 0; i < day.activities.length; i++) {
        const act = day.activities[i];
        const fc = classifyFoodActivity(act);
        if (!fc.isFood) {
          // Ensure non-food activities (sightseeing, specialty, etc.) stay visible on map
          if (act.showOnMap !== false) act.showOnMap = true;
          continue;
        }
        // STRICT PROVINCE-LOCKED FOOD NORMALIZATION & CROSS-TRIP DISH DIVERSITY:
        act.showOnMap = false;
        const r = parseTimeRange(act);
        const inferredSlot = act.mealSlot
          || (r.start != null && r.start < 10 * 60 ? 'breakfast'
            : (r.start != null && r.start >= 17 * 60 ? 'dinner' : 'lunch'));
        act.mealSlot = inferredSlot;
        const exactFoodProvince = resolveMealProvince(act, day, i, dayIdx, repairedDays, dayDestLabel);
        act.destinationName = exactFoodProvince;
        const segSpecs = getProvinceScopedSpecialties(exactFoodProvince);
        const alreadyHaveDishes = Array.isArray(act.recommendedDishes) && act.recommendedDishes.length >= 2;
        if (!alreadyHaveDishes || pass === 0) {
          act.recommendedDishes = getMealRecommendedDishes({
            destinationName: exactFoodProvince,
            mealSlot: inferredSlot,
            venueMainDish: act.mainDish || '',
            specialties: segSpecs,
            excludeDishes: usedDishesAcrossTrip,
            limit: 3
          });
          const source = allVenues.find(v => v.venue_id && v.venue_id === act.placeId);
          if (source && Array.isArray(source.specialties)) {
            act.recommendedDishes = source.specialties.filter(s => s.food_role === 'main_meal').map(s => s.name);
            act.mainDish = act.recommendedDishes[0] || null;
          }
          for (const d of (act.recommendedDishes || [])) usedDishesAcrossTrip.add(d);
        }
        delete act.localSpecialties;
        if (act.isFamousVenue == null) {
          act.isFamousVenue = isFamousDiningVenue(act);
        }
        // Keep regular non-famous meal cards clean and concise (45-60 min)
        if (!act.isFamousVenue && act.unverifiedVenue) {
          if (inferredSlot === 'breakfast' && /^ăn sáng tự chọn/i.test(String(act.place || ''))) {
            act.place = 'Ăn sáng & nạp năng lượng';
            act.title = 'Ăn sáng & nạp năng lượng';
          } else if (inferredSlot === 'dinner' && /^ăn tối (?:tự chọn|& nghỉ ngơi)/i.test(String(act.place || ''))) {
            act.place = 'Ăn tối & thư giãn';
            act.title = 'Ăn tối & thư giãn';
          }
        }
        if (act.isFamousVenue && !act.googleMapsDirectionsUrl && (act.addressVerified || Number.isFinite(Number(act.lat)))) {
          act.googleMapsDirectionsUrl = buildGoogleMapsDirectionsUrl({
            destinationName: act.place || act.title,
            destinationAddress: act.addressVerified ? act.address : '',
            destinationPlaceId: act.googlePlaceId || null,
            destLat: Number.isFinite(Number(act.lat)) ? Number(act.lat) : null,
            destLng: Number.isFinite(Number(act.lng)) ? Number(act.lng) : null,
            provinceName: exactFoodProvince
          });
        }
        if (r.start != null && r.end != null) {
          const maxMealDur = fc.isSnackOrGift ? 45 : (act.isFamousVenue ? 75 : (inferredSlot === 'breakfast' ? 50 : 60));
          if (r.end - r.start > maxMealDur) {
            const cappedEnd = r.start + maxMealDur;
            act.start_time = fromMinutes(r.start);
            act.end_time = fromMinutes(cappedEnd);
            act.time = `${act.start_time} - ${act.end_time}`;
            act.durationMinutes = maxMealDur;
            madeChange = true;
          }
        }
        const fNorm = normalizeAdminText(act.place);
        const isMustFood = mustVisitNorm.some(m => m && fNorm.includes(m));
        if (fNorm && seenFoodNamesToday.has(fNorm) && !isMustFood) {
          day.activities.splice(i, 1);
          i--;
          repairs.push(`Ngày ${day.day}: đã loại bữa ăn trùng lặp "${act.place}" trong cùng ngày.`);
          madeChange = true;
          continue;
        }
        if (fNorm) seenFoodNamesToday.add(fNorm);
      }
      for (let i = day.activities.length - 1; i > 0; i--) {
        const prev = day.activities[i - 1];
        const curr = day.activities[i];
        const pFood = classifyFoodActivity(prev);
        const cFood = classifyFoodActivity(curr);
        if (pFood.isFood && cFood.isFood) {
          const pr = parseTimeRange(prev);
          const cr = parseTimeRange(curr);
          const gap = cr.start != null && (pr.end ?? pr.start) != null ? cr.start - (pr.end ?? pr.start + 60) : 0;
          if (gap < 120) {
            const pMust = mustVisitNorm.some(m => m && normalizeAdminText(prev.place).includes(m));
            const cMust = mustVisitNorm.some(m => m && normalizeAdminText(curr.place).includes(m));
            if (pFood.isSnackOrGift && !cFood.isSnackOrGift && !pMust) {
              day.activities.splice(i - 1, 1);
              repairs.push(`Ngày ${day.day}: gộp/loại điểm ăn vặt "${prev.place}" ngay trước bữa chính để tránh trùng lặp ăn uống.`);
              madeChange = true;
            } else if (!cMust) {
              day.activities.splice(i, 1);
              repairs.push(`Ngày ${day.day}: loại hoạt động ăn uống quá sát giờ "${curr.place}".`);
              madeChange = true;
            }
          }
        }
      }

      // 4c. Travel style pacing enforcement (keep fixed 07:00 morning start — DO NOT push relaxed start to 08:30!)
      if (pass === 0 && isRelaxedStyle) {
        const sightseeingIdx = day.activities
          .map((a, idx) => ({ a, idx }))
          .filter(({ a }) => !classifyFoodActivity(a).isFood && !['transport', 'di_chuyen', 'stay', 'accommodation', 'luu_tru', 'rest', 'leisure'].includes(String(a.type || '').toLowerCase()));
        if (sightseeingIdx.length > 3) {
          for (let k = sightseeingIdx.length - 1; k >= 0 && sightseeingIdx.length > 3; k--) {
            const { a, idx } = sightseeingIdx[k];
            const isMust = mustVisitNorm.some(m => m && normalizeAdminText(a.place).includes(m));
            if (isMust) continue;
            day.activities.splice(idx, 1);
            sightseeingIdx.splice(k, 1);
            repairs.push(`Ngày ${day.day}: giảm bớt điểm "${a.place}" theo phong cách Nghỉ dưỡng thư thái.`);
            madeChange = true;
          }
        }
      }

      // 5. Strict chronological order, Anchor-to-Anchor travel buffers, closing-hours nighttime guard & Google Maps Directions
      const maxDayEnd = isFamilyGentleStyle ? (20 * 60 + 45) : (22 * 60 + 30);
      day.activities.sort((a, b) => (parseTimeRange(a).start ?? 0) - (parseTimeRange(b).start ?? 0));
      for (let i = 0; i < day.activities.length; i++) {
        const curr = day.activities[i];
        const knownCurrPlace = curr.placeId ? placeById.get(curr.placeId) : null;
        let currRange = parseTimeRange(curr);
        if (currRange.start != null && !curr.end_time && !curr.endTime) {
          const defaultDur = classifyFoodActivity(curr).isFood ? 60 : (['transport', 'di_chuyen'].includes(String(curr.type || '').toLowerCase()) ? 60 : 90);
          const inferredEnd = Math.min(maxDayEnd, currRange.start + defaultDur);
          if (inferredEnd > currRange.start) {
            curr.start_time = fromMinutes(currRange.start);
            curr.end_time = fromMinutes(inferredEnd);
            curr.time = `${curr.start_time} - ${curr.end_time}`;
            curr.durationMinutes = inferredEnd - currRange.start;
            currRange = parseTimeRange(curr);
          }
        }

        if (i > 0) {
          const prev = day.activities[i - 1];
          const prevRange = parseTimeRange(prev);
          const legMode = curr.isIntercityTransit
            ? (curr.transportMode || resolveLegTransportMode(curr.intercityFrom, curr.intercityTo, legTransports, transport))
            : intraTransport;
          let travel = estimateTravelMinutes(prev, curr, legMode);

          // Anchor-to-Anchor check: if `prev` lacks coordinates (unverified meal/rest), verify travel from last located anchor
          let anchorGapShortfall = 0;
          if (travel.minutes == null && Number.isFinite(Number(curr.lat)) && Number.isFinite(Number(curr.lng))) {
            for (let back = i - 2; back >= Math.max(0, i - 3); back--) {
              const anc = day.activities[back];
              if (Number.isFinite(Number(anc.lat)) && Number.isFinite(Number(anc.lng))) {
                const ancRange = parseTimeRange(anc);
                const ancTravel = estimateTravelMinutes(anc, curr, intraTransport);
                if (ancTravel.minutes != null && ancRange.end != null && currRange.start != null) {
                  const intermediateDur = day.activities.slice(back + 1, i).reduce((s, m) => s + (parseTimeRange(m).duration || 45), 0);
                  const minReachable = ancRange.end + intermediateDur + ancTravel.minutes;
                  if (minReachable > currRange.start) {
                    anchorGapShortfall = minReachable - currRange.start;
                  }
                }
                break;
              }
            }
          }

          const sameSpot = normalizeAdminText(prev.place) === normalizeAdminText(curr.place) || travel.distanceKm === 0;
          const neededMin = travel.minutes != null ? travel.minutes : (sameSpot ? 5 : 10);
          if (prevRange.end != null && currRange.start != null) {
            const gap = currRange.start - prevRange.end;
            if (gap < 0 || gap < neededMin || anchorGapShortfall > 0) {
              const newStart = Math.max(prevRange.end + Math.max(5, neededMin), currRange.start + anchorGapShortfall);
              const dur = currRange.duration || 60;

              // Check if pushing `curr` to `newStart` violates its closing hours (e.g. pushing Bán đảo Sơn Trà past 18:00 into 21:05!)
              const effHoursForShift = inferEffectiveOpeningHours(curr, knownCurrPlace);
              const shiftOpenCheck = isOpenDuringSlot(effHoursForShift, newStart, Math.min(maxDayEnd, newStart + Math.min(dur, 60)));
              const isMustCurr = curr.isPinned || mustVisitNorm.some(m => m && normalizeAdminText(curr.place).includes(m));
              // NEVER push lunch past 14:30 (e.g., 16:40 after a full-day park like Bà Nà Hills!)
              if (classifyFoodActivity(curr).isMainMeal && curr.mealSlot === 'lunch' && newStart > 14 * 60 + 30 && !isMustCurr) {
                day.activities.splice(i, 1);
                i--;
                if (prev && (prev.isFullDayAttraction || (prevRange.duration ?? 0) >= 300)) {
                  prev.inParkDining = true;
                  if (!String(prev.description || '').includes('Ăn trưa')) {
                    prev.description = [prev.description, 'Ăn trưa & nghỉ ngơi tự túc ngay bên trong khu du lịch.'].filter(Boolean).join(' ');
                  }
                }
                repairs.push(`Ngày ${day.day}: gộp ăn trưa ngay trong khung tham quan "${prev?.place || 'khu du lịch'}" để không đẩy bữa trưa sang ${fromMinutes(newStart)}.`);
                madeChange = true;
                continue;
              }
              if (shiftOpenCheck.known && !shiftOpenCheck.open && !isMustCurr && !classifyFoodActivity(curr).isMainMeal) {
                day.activities.splice(i, 1);
                i--;
                repairs.push(`Ngày ${day.day}: đã lược bỏ "${curr.place}" để không đẩy điểm tham quan sang khung giờ đã đóng cửa (${effHoursForShift}).`);
                madeChange = true;
                continue;
              }

              if (newStart + dur <= maxDayEnd) {
                curr.start_time = fromMinutes(newStart);
                curr.end_time = fromMinutes(newStart + dur);
                curr.time = `${curr.start_time} - ${curr.end_time}`;
                curr.durationMinutes = dur;
                curr.period = newStart < 12 * 60 ? 'morning' : newStart < 18 * 60 ? 'afternoon' : 'evening';
                curr.travelNote = travel.minutes != null
                  ? `Di chuyển ước tính ~${travel.minutes} phút (${travel.distanceKm} km, ${travel.modeLabel})`
                  : null;
                madeChange = true;
              } else if (newStart <= maxDayEnd - 35 && (maxDayEnd - newStart) >= 35) {
                curr.start_time = fromMinutes(newStart);
                curr.end_time = fromMinutes(maxDayEnd);
                curr.time = `${curr.start_time} - ${curr.end_time}`;
                curr.durationMinutes = maxDayEnd - newStart;
                curr.period = newStart < 12 * 60 ? 'morning' : newStart < 18 * 60 ? 'afternoon' : 'evening';
                madeChange = true;
              } else if (gap < 0 && !isFamilyGentleStyle && newStart + 45 <= 22 * 60 + 45 && (!shiftOpenCheck.known || shiftOpenCheck.open)) {
                const clampedEnd = Math.min(22 * 60 + 45, newStart + Math.max(45, Math.min(dur, 80)));
                curr.start_time = fromMinutes(newStart);
                curr.end_time = fromMinutes(clampedEnd);
                curr.time = `${curr.start_time} - ${curr.end_time}`;
                curr.durationMinutes = clampedEnd - newStart;
                curr.period = newStart < 12 * 60 ? 'morning' : newStart < 18 * 60 ? 'afternoon' : 'evening';
                curr.travelNote = travel.minutes != null
                  ? `Di chuyển ước tính ~${travel.minutes} phút (${travel.distanceKm} km, ${travel.modeLabel})`
                  : null;
                madeChange = true;
              } else {
                if (!isMustCurr && !classifyFoodActivity(curr).isMainMeal) {
                  day.activities.splice(i, 1);
                  i--;
                  repairs.push(`Ngày ${day.day}: đã lược bỏ hoạt động muộn "${curr.place}" để tránh chồng giờ cuối ngày.`);
                  madeChange = true;
                  continue;
                } else if (prevRange.start != null && prevRange.end - prevRange.start > 60) {
                  const trimmedPrevEnd = Math.max(prevRange.start + 45, maxDayEnd - dur - Math.max(5, neededMin));
                  if (trimmedPrevEnd > prevRange.start) {
                    prev.start_time = fromMinutes(prevRange.start);
                    prev.end_time = fromMinutes(trimmedPrevEnd);
                    prev.time = `${prev.start_time} - ${prev.end_time}`;
                    prev.durationMinutes = trimmedPrevEnd - prevRange.start;
                    const adjStart = trimmedPrevEnd + Math.max(5, neededMin);
                    curr.start_time = fromMinutes(adjStart);
                    curr.end_time = fromMinutes(Math.min(maxDayEnd, adjStart + dur));
                    curr.time = `${curr.start_time} - ${curr.end_time}`;
                    curr.durationMinutes = Math.min(maxDayEnd, adjStart + dur) - adjStart;
                    curr.period = adjStart < 12 * 60 ? 'morning' : adjStart < 18 * 60 ? 'afternoon' : 'evening';
                    madeChange = true;
                  }
                } else {
                  warnings.push(`Ngày ${day.day}: chặng ${prev.place} → ${curr.place} cần khoảng ~${neededMin} phút (ước tính) nhưng quỹ thời gian hiện bị sát.`);
                }
              }
            } else if (travel.minutes != null) {
              curr.travelNote = `Di chuyển ước tính ~${travel.minutes} phút (${travel.distanceKm} km, ${travel.modeLabel})`;
            }
          }
        }

        // Final opening-hours check on settled slot (even if not shifted in `i > 0`): drop non-must daytime sites scheduled at night!
        currRange = parseTimeRange(curr);
        const finalEffHours = inferEffectiveOpeningHours(curr, knownCurrPlace);
        const finalOpenCheck = isOpenDuringSlot(finalEffHours, currRange.start, currRange.end);
        if (finalOpenCheck.known && !finalOpenCheck.open) {
          const isMustCurr = curr.isPinned || mustVisitNorm.some(m => m && normalizeAdminText(curr.place).includes(m));
          if (!isMustCurr && !classifyFoodActivity(curr).isMainMeal && currRange.start != null && currRange.start >= 18 * 60) {
            day.activities.splice(i, 1);
            i--;
            repairs.push(`Ngày ${day.day}: đã lược bỏ "${curr.place}" khỏi buổi tối do đã qua giờ mở cửa (${finalEffHours}).`);
            madeChange = true;
            continue;
          }
          warnings.push(`Ngày ${day.day}: "${curr.place}" có giờ mở cửa ${finalEffHours}, khung giờ ${curr.time} có thể nằm ngoài giờ phục vụ.`);
        }
        curr.order = i + 1;
      }

      // 5b. Post-Repair Automatic Sightseeing Backfill (Item 2: guarantee 3-4 stops on normal full days,
      //     but SKIP forcing backfill when the day already has a full-day complex/park!)
      if (places.length > 0 && (day.destinations || []).length <= 1) {
        const hasFullDayOverlandTransit = day.activities.some(a => a.isIntercityTransit && (parseTimeRange(a).duration ?? 0) >= 420);
        const hasFullDayAttraction = day.activities.some(a =>
          isSightseeingStop(a) && (a.isFullDayAttraction || (parseTimeRange(a).duration ?? 0) >= 300)
        );
        const dayRangesNow = day.activities.map(parseTimeRange).filter(r => r.start != null);
        const dayFirstStart = dayRangesNow.length ? Math.min(...dayRangesNow.map(r => r.start)) : null;
        const isHalfDayFixture = !arrivalInfo.isTravelArrivalDay && dayFirstStart != null && dayFirstStart >= 13 * 60 + 30;
        const isLateArrivalDay = arrivalInfo.isTravelArrivalDay && arrivalInfo.arrivalMin >= 14 * 60;
        const isMiddayArrivalDay = arrivalInfo.isTravelArrivalDay && arrivalInfo.arrivalMin >= 10 * 60 + 30 && arrivalInfo.arrivalMin < 14 * 60;
        const isMorningDepartureDay = dayIdx === repairedDays.length - 1 && plan.departureWindow === 'morning';
        const isNoonDepartureDay = dayIdx === repairedDays.length - 1 && plan.departureWindow === 'noon';
        const minSightseeingTarget = (hasFullDayOverlandTransit || hasFullDayAttraction || isHalfDayFixture || isLateArrivalDay)
          ? 0
          : ((isMiddayArrivalDay || isMorningDepartureDay || isNoonDepartureDay) ? 2 : 3);

        let currentSightseeing = day.activities.filter(isSightseeingStop);
        let backfillGuard = 0;
        const dayEarliestStart = 7 * 60 + 45;
        const dayLatestSightEnd = isFamilyGentleStyle ? 20 * 60 : 21 * 60;

        while (minSightseeingTarget > 0 && currentSightseeing.length < minSightseeingTarget && backfillGuard < 4) {
          backfillGuard++;
          const anchor = findDayClusterAnchor(day);
          if (!anchor) {
            warnings.push('Ngày ' + day.day + ' chưa có điểm tham quan định vị được để tìm điểm lân cận.');
            break;
          }
          const usedKeysNow = new Set([
            ...seenGlobalStops,
            ...day.activities.flatMap(a => [a.placeId, normalizeAdminText(a.place), canonicalPlaceKey(a.place)].filter(Boolean))
          ]);
          const dayDestNorm = stripAdminPrefix(dayDestLabel);
          const pool = (places || [])
            .filter(p => {
              if (!p || !p.name || p.kind === 'destination' || p.kind === 'former_province') return false;
              if (['an_uong', 'ca_phe', 'accommodation'].includes(String(p.category || '').toLowerCase())) return false;
              const pLat = p.lat ?? p.latitude;
              const pLng = p.lng ?? p.longitude;
              if (p.approximate || !Number.isFinite(Number(pLat)) || !Number.isFinite(Number(pLng))) return false;
              const pKey = p.id || p.place_id || normalizeAdminText(p.name);
              const pNorm = normalizeAdminText(p.name);
              const pCore = canonicalPlaceKey(p.name);
              if (currentSightseeing.some(a => {
                const other = normalizeAdminText(a.place);
                return Math.min(other.length,pNorm.length) >= 9 &&
                  (pNorm.includes(other) || other.includes(pNorm));
              })) return false;
              if (usedKeysNow.has(pKey) || usedKeysNow.has(pNorm) || (pCore && usedKeysNow.has(pCore))) return false;
              if (dayDestNorm) {
                const pDest = stripAdminPrefix(p.destinationName || p.destination_name || '');
                if (!pDest || pDest !== dayDestNorm) return false;
              }
              return true;
            })
            .map(p => ({
              p,
              distKm: anchor ? (haversineKmPrecise(anchor, { lat: Number(p.lat ?? p.latitude), lng: Number(p.lng ?? p.longitude) }) ?? 999) : 0
            }))
            .filter(x => x.distKm <= 22)
            .sort((a, b) => a.distKm - b.distKm);

          // Prefer candidates strictly within MAX_SAME_DAY_AIR_KM (<= 20 km road) first
          const tightPool = pool.filter(x => x.distKm <= MAX_SAME_DAY_AIR_KM);
          const orderedPool = tightPool.length ? tightPool : pool;
          if (!orderedPool.length) break;

          // Find an open non-overlapping time slot in the day (morning / afternoon / early evening)
          day.activities.sort((a, b) => (parseTimeRange(a).start ?? 0) - (parseTimeRange(b).start ?? 0));
          const occupied = day.activities
            .map(a => parseTimeRange(a))
            .filter(r => r.start != null && r.end != null)
            .sort((a, b) => a.start - b.start);

          const candidateSlots = [];
          const searchStart = Math.max(dayEarliestStart, arrivalInfo.isTravelArrivalDay && arrivalInfo.arrivalMin ? arrivalInfo.arrivalMin + 20 : dayEarliestStart);
          const searchEnd = isNoonDepartureDay ? 12 * 60 + 30 : (isMorningDepartureDay ? 11 * 60 + 30 : dayLatestSightEnd);
          let cursorMin = searchStart;
          for (const occ of occupied) {
            if (occ.start - cursorMin >= 85) {
              const slotStart = cursorMin + 15;
              const slotEnd = Math.min(occ.start - 15, slotStart + 90);
              if (slotEnd - slotStart >= 55) candidateSlots.push({ start: slotStart, end: slotEnd });
            }
            cursorMin = Math.max(cursorMin, occ.end);
          }
          if (searchEnd - cursorMin >= 80) {
            const slotStart = cursorMin + 15;
            const slotEnd = Math.min(searchEnd, slotStart + 90);
            if (slotEnd - slotStart >= 55) candidateSlots.push({ start: slotStart, end: slotEnd });
          }
          if (!candidateSlots.length) break;

          let inserted = false;
          for (const slot of candidateSlots) {
            for (const { p } of orderedPool) {
              const effHours = inferEffectiveOpeningHours({ place: p.name, opening_hours: p.opening_hours }, p);
              if (!isOpenDuringSlot(effHours, slot.start, slot.end).open) continue;
              if (!canPlaceSightseeingAtSlot({ place: p.name, opening_hours: effHours }, { start_time: fromMinutes(slot.start), end_time: fromMinutes(slot.end) })) continue;

              const pLat = Number(p.lat ?? p.latitude);
              const pLng = Number(p.lng ?? p.longitude);
              const addrInfo = formatSpecificAddress({
                address: p.specific_address || p.address || p.area || '',
                destinationName: p.destinationName || dayDestLabel,
                formerProvince: p.formerProvince || p.former_province
              });
              const newStop = {
                id: randomUUID(),
                time: `${fromMinutes(slot.start)} - ${fromMinutes(slot.end)}`,
                start_time: fromMinutes(slot.start),
                end_time: fromMinutes(slot.end),
                period: slot.start < 12 * 60 ? 'morning' : (slot.start < 18 * 60 ? 'afternoon' : 'evening'),
                place: p.name,
                title: p.name,
                placeId: p.id || p.place_id,
                place_id: p.id || p.place_id,
                destinationName: p.destinationName || dayDestLabel,
                type: 'sightseeing',
                showOnMap: true,
                address: addrInfo.verified ? addrInfo.address : UNVERIFIED_ADDRESS_LABEL,
                addressVerified: addrInfo.verified,
                lat: pLat,
                lng: pLng,
                latitude: pLat,
                longitude: pLng,
                locationStatus: 'verified',
                opening_hours: p.opening_hours || null,
                durationMinutes: slot.end - slot.start,
                transport: intraLabel,
                transportMode: intraTransport,
                estimatedCost: p.avg_cost_vnd != null ? Number(p.avg_cost_vnd) : null,
                estimated_cost_vnd: p.avg_cost_vnd != null ? Number(p.avg_cost_vnd) : null,
                description: p.reason || p.description ? String(p.reason || p.description).slice(0, 260) : `Tham quan ${p.name} cùng cụm gần các điểm trong ngày.`
              };
              day.activities.push(newStop);
              day.activities.sort((a, b) => (parseTimeRange(a).start ?? 0) - (parseTimeRange(b).start ?? 0));
              const newKey = canonicalPlaceKey(newStop.place) || newStop.placeId || normalizeAdminText(newStop.place);
              seenGlobalStops.add(newKey);
              seenGlobalStops.add(normalizeAdminText(newStop.place));
              if (newStop.placeId) seenGlobalStops.add(newStop.placeId);
              repairs.push(`Ngày ${day.day}: đã bổ sung thêm điểm tham quan gần cụm "${newStop.place}" để đảm bảo đủ ${minSightseeingTarget} điểm/ngày.`);
              madeChange = true;
              inserted = true;
              break;
            }
            if (inserted) break;
          }
          if (!inserted) break;
          currentSightseeing = day.activities.filter(isSightseeingStop);
        }

        // Re-order and refresh activity order indices if backfill added stops
        if (backfillGuard > 0) {
          day.activities.sort((a, b) => (parseTimeRange(a).start ?? 0) - (parseTimeRange(b).start ?? 0));
          day.activities.forEach((a, idx) => { a.order = idx + 1; });
        }
      }

      // 6. Attach 1-click Google Maps Directions URL (`googleMapsDirectionsUrl`) from preceding stop to every activity
      for (let i = 0; i < day.activities.length; i++) {
        const curr = day.activities[i];
        const segDestLabel = getActiveProvinceForIndex(day, i, dayIdx, repairedDays) || dayDestLabel;
        const prevLocated = day.activities.slice(0, i).reverse().find(a =>
          Number.isFinite(Number(a.lat)) && Number.isFinite(Number(a.lng))
        ) || null;
        if (!curr.googleMapsUrl) {
          curr.googleMapsUrl = buildGoogleMapsUrl({
            name: curr.place || curr.title,
            address: curr.addressVerified ? curr.address : '',
            googlePlaceId: curr.googlePlaceId,
            destinationName: segDestLabel,
            formerProvince: curr.formerProvince
          });
        }
        if (!curr.unverifiedVenue) {
          curr.googleMapsDirectionsUrl = buildGoogleMapsDirectionsUrl({
            destinationName: curr.place || curr.title,
            destinationAddress: curr.addressVerified ? curr.address : '',
            destinationPlaceId: curr.googlePlaceId,
            destLat: curr.lat,
            destLng: curr.lng,
            provinceName: segDestLabel,
            formerProvince: curr.formerProvince,
            originLat: prevLocated?.lat,
            originLng: prevLocated?.lng,
            originName: prevLocated?.place,
            originAddress: prevLocated?.addressVerified ? prevLocated?.address : '',
            travelMode: curr.isIntercityTransit
              ? (curr.transportMode || resolveLegTransportMode(curr.intercityFrom, curr.intercityTo, legTransports, transport))
              : intraTransport
          });
        }
      }

      day.day_cost_vnd = day.activities.reduce((s, a) => s + (Number(a.estimatedCost) > 0 ? Number(a.estimatedCost) : 0), 0);
    }

    if (!madeChange) break;
  }

  const allDayStops = repairedDays.flatMap(d => d.activities).filter(a => Number.isFinite(Number(a.lat)) && Number.isFinite(Number(a.lng)));
  const optionalSpecialties = extractOptionalSpecialtySuggestions(culinaryByLeg, plan, allDayStops);
  const tripLocalSpecialties = buildTripLocalSpecialties(culinaryByLeg, 4);

  return {
    days: repairedDays,
    optionalSpecialties,
    tripLocalSpecialties,
    scheduleWarnings: [...new Set(warnings)],
    scheduleRepairs: [...new Set(repairs)],
    userChoices
  };
}

module.exports = {
  TRANSPORT_PROFILES,
  canonicalPlaceKey,
  normalizeTransportMode,
  resolveIntraCityTransportMode,
  intraCityTransportLabel,
  resolveLegTransportMode,
  toMinutes,
  fromMinutes,
  parseTimeRange,
  haversineKmPrecise,
  estimateTravelMinutes,
  evaluateDetour,
  classifyFoodActivity,
  isOpenDuringSlot,
  inferEffectiveOpeningHours,
  assessLargeAttraction,
  pickBestMealVenue,
  extractOptionalSpecialtySuggestions,
  previewDurationAdjustment,
  validateAndRepairSchedule
};
