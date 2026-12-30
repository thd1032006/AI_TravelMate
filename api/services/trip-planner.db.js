'use strict';

const { createHash } = require('node:crypto');
const access = require('../../public/js/planner-access');
const { getDb } = require('../../database/db');
const { TravelAiError } = require('../../backend/services/gemini.service');
const { cleanedText, toList } = require('../../backend/services/itinerary.service');
const { parseTimeRange, isOpenDuringSlot } = require('../../backend/services/itinerary-rules.service');
const { approvedSql } = require('../../backend/services/moderation-columns');
const { normalizeDestinationScope } = require('../../database/vietnam-admin-2025');

const MAX_DAYS = 365;
const DAY_MS = 86400000;
const STATUSES = ['planning', 'upcoming', 'ongoing', 'completed', 'cancelled'];
const TEXT_FIELDS = {
  title: ['title', 500], destination: ['destination', 500], startingLocation: ['starting_location', 200],
  coverImage: ['cover_image', 3000], travelStyle: ['travel_style', 120], travelPace: ['travel_pace', 120], notes: ['notes', 5000],
};

function readJson(text, fallback) {
  try { return JSON.parse(text) ?? fallback; } catch { return fallback; }
}

function snapshot(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function invalid(field, message) {
  const error = new TravelAiError('TRIP_VALIDATION', 400, message);
  error.field = field;
  throw error;
}

function record(value) {
  return value != null && typeof value === 'object' && !Array.isArray(value);
}

function textValue(value, limit, field) {
  if (value == null || value === '') return null;
  if (typeof value !== 'string' || value.length > limit) invalid(field, 'Nội dung không hợp lệ hoặc quá dài.');
  return value.trim() || null;
}

function integer(value, min, max, field) {
  const numeric = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;
  if (!Number.isSafeInteger(numeric) || numeric < min || numeric > max) invalid(field, 'Giá trị số nằm ngoài phạm vi cho phép.');
  return numeric;
}

function validDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = Date.parse(`${date}T00:00:00Z`);
  return Number.isFinite(parsed) && new Date(parsed).toISOString().slice(0, 10) === date;
}

function addDays(date, amount) {
  return new Date(Date.parse(date) + amount * DAY_MS).toISOString().slice(0, 10);
}

function dayCount(start, end) {
  return (Date.parse(end) - Date.parse(start)) / DAY_MS + 1;
}

function readDays(value) {
  const days = Array.isArray(value) ? value : readJson(value, []);
  return Array.isArray(days) ? days : [];
}

function existingCalendar(trip) {
  if (!trip) return { start_date: null, end_date: null, duration: 1 };
  const start = validDate(trip.start_date) ? trip.start_date : null;
  const end = validDate(trip.end_date) ? trip.end_date : null;
  const dateCount = start && end ? dayCount(start, end) : 0;
  const storedCount = Number.isSafeInteger(trip.duration) ? trip.duration : 0;
  const duration = Math.max(1, readDays(trip.days).length, Math.min(MAX_DAYS, dateCount), Math.min(MAX_DAYS, storedCount));
  return { start_date: start, end_date: end, duration };
}

function readDate(value, field) {
  if (value == null || value === '') return null;
  if (!validDate(value)) invalid(field, 'Ngày không hợp lệ.');
  return value;
}

function calendarEdit(input, existing, submittedDays) {
  const prior = existingCalendar(existing);
  let start = Object.hasOwn(input, 'startDate') ? readDate(input.startDate, 'startDate') : prior.start_date;
  let end = Object.hasOwn(input, 'endDate') ? readDate(input.endDate, 'endDate') : prior.end_date;
  const hasDuration = Object.hasOwn(input, 'duration') && input.duration != null;
  let duration = hasDuration ? integer(input.duration, 1, MAX_DAYS, 'duration') : prior.duration;
  if (!existing && !hasDuration) duration = submittedDays?.length || 1;

  if (Object.hasOwn(input, 'startDate') && !Object.hasOwn(input, 'endDate')) end = null;
  if (Object.hasOwn(input, 'endDate') && !end && !Object.hasOwn(input, 'startDate')) start = null;
  if (hasDuration && !Object.hasOwn(input, 'endDate') && start) end = null;

  if (start && end) {
    const count = dayCount(start, end);
    if (count < 1 || count > MAX_DAYS) invalid('endDate', `Ngày về cần cách ngày đi dưới ${MAX_DAYS} ngày và cùng ngày hoặc sau ngày đi.`);
    if (hasDuration && duration !== count) invalid('duration', 'Số ngày cần khớp với ngày đi và ngày về.');
    duration = count;
  } else if (start) {
    end = addDays(start, duration - 1);
    if (!validDate(end)) invalid('endDate', 'Ngày về nằm ngoài phạm vi cho phép.');
  } else if (end) {
    start = addDays(end, 1 - duration);
    if (!validDate(start)) invalid('startDate', 'Ngày đi nằm ngoài phạm vi cho phép.');
  }
  return { start_date: start, end_date: end, duration };
}

function validId(id) {
  return (typeof id === 'string' && id.trim().length > 0 && id.length <= 120) || Number.isSafeInteger(id);
}

function stableIds(items, used, reserved, prefix, map) {
  return items.map((item, index) => {
    let id = item.id;
    if (!validId(id) || used.has(String(id))) {
      const base = `${prefix}-${index + 1}`;
      id = base;
      for (let suffix = 2; reserved.has(id) || used.has(id); suffix += 1) id = `${base}-${suffix}`;
    }
    used.add(String(id));
    return map(item, id, index);
  });
}

function tripActivity(activity, id) {
  const next = {...activity,id};
  // Refresh references on both save and reopen. Never promote client-supplied evidence.
  const entries = access.lookup(activity);
  if (entries.length || 'accessPointIds' in next) next.accessPointIds = entries.map(e=>e.id);
  if ('accessChoice' in next) {
    next.accessChoice = Object.fromEntries(['in','out'].flatMap(direction => {
      const choice = activity.accessChoice?.[direction];
      return entries.some(e=>e.id === choice && e.directions.includes(direction)) ? [[direction,choice]] : [];
    }));
  }
  for (const [camel,snake] of [['ferryRequired','ferry_required'],['accessUnknown','access_unknown']]) {
    if (camel in next && snake in next) {
      next[camel] = next[snake] = [next[camel],next[snake]].some(v=>[true,1,'1'].includes(v));
    }
  }
  return next;
}

function normalDays(days, { start_date: start, duration }) {
  const count = Math.max(days.length, duration);
  const validDays = Array.from({ length: count }, (_, i) => record(days[i]) ? days[i] : {});
  const activities = day => Array.isArray(day.activities) ? day.activities.filter(record) : [];
  const takenDays = new Set(validDays.filter(day => validId(day.id)).map(day => String(day.id)));
  const takenActivities = new Set(validDays.flatMap(activities).filter(activity => validId(activity.id)).map(activity => String(activity.id)));
  const usedActivities = new Set();
  return stableIds(validDays, new Set(), takenDays, 'day', (day, id, index) => ({
    ...day,
    id,
    day: index + 1,
    date: start ? addDays(start, index) : null,
    activities: stableIds(activities(day), usedActivities, takenActivities, `activity-${index + 1}`, tripActivity),
  }));
}

function tripDays(trip) {
  return normalDays(readDays(trip.days), existingCalendar(trip));
}

// Older saved meals sometimes retained only the venue ID, name and coordinates.
// Restore map evidence on the detail response only, never override an explicit decision.
async function restoreSavedMealPins(db, trip) {
  if (trip.manualSchedule) return;
  const meals = trip.days.flatMap(day => day.activities).filter(a =>
    ['food', 'an_uong', 'ca_phe'].includes(a.type) && !a.manualActivity &&
    /^venue:/.test(a.placeId || a.place_id) && a.lat != null && a.lng != null &&
    a.showOnMap == null && a.show_on_map == null && a.menuVerified == null &&
    !a.unverifiedVenue && !a.approximate && a.addressVerified !== false &&
    [a.locationStatus, a.coordStatus, a.coord_status].every(s => s == null || s === 'verified'));
  if (!meals.length) return;

  const ids = [...new Set(meals.map(a => a.placeId || a.place_id))];
  const approved = await approvedSql(db, 'dining_venues', 'v');
  const rows = await db.all(`
    SELECT v.venue_id, v.destination_id, v.name, v.lat, v.lng, v.address, v.opening_hours, v.meal_slots_json
    FROM dining_venues v
    WHERE v.venue_id IN (SELECT value FROM json_each(?))
      AND v.is_active = 1 AND v.open_status NOT IN ('closed','temp_closed')${approved}
      AND v.coord_status = 'verified' AND trim(v.address) <> ''
      AND EXISTS (
        SELECT 1 FROM specialty_venues l JOIN regional_specialties s USING (specialty_id)
        WHERE l.venue_id = v.venue_id AND s.destination_id = v.destination_id
          AND s.is_active = 1 AND s.food_role = 'main_meal' AND trim(s.name) <> ''
      )`, JSON.stringify(ids));
  const venues = new Map(rows.map(v => [v.venue_id, v]));
  for (const a of meals) {
    const v = venues.get(a.placeId || a.place_id);
    const destinationId = a.destinationId ?? a.destination_id ?? trip.destinationId;
    if (!v || (destinationId != null && Number(destinationId) !== v.destination_id) ||
        a.place !== v.name || (a.address && a.address !== v.address) ||
        Number(a.lat) !== v.lat || Number(a.lng) !== v.lng) continue;
    const { start, end } = parseTimeRange(a);
    const hours = isOpenDuringSlot(v.opening_hours, start, end);
    const slot = a.mealSlot || (start < 630 ? 'breakfast' : start >= 990 ? 'dinner' : 'lunch');
    const slots = readJson(v.meal_slots_json, []);
    if (!hours.known || !hours.open || !Array.isArray(slots) || !slots.includes(slot)) continue;
    Object.assign(a, { address: v.address, addressVerified: true, locationStatus: 'verified',
      menuVerified: true, showOnMap: true });
  }
}

const VALID_ACTIVITY_TYPES = new Set([
  'sightseeing', 'food', 'transport', 'accommodation', 'other',
  'culture', 'adventure', 'leisure', 'shopping', 'stay', 'specialty', 'dac_san',
  'tham_quan', 'an_uong', 'ca_phe', 'vui_choi', 'nghi_ngoi', 'mua_sam', 'thu_gian', 've', 'khac', 'di_chuyen', 'luu_tru'
]);

function validateDays(value) {
  const days = typeof value === 'string' ? readJson(value, null) : value;
  if (days == null && value == null) return [];
  if (!Array.isArray(days) || days.length > MAX_DAYS) invalid('days', 'Danh sách ngày không hợp lệ.');
  for (const [index, day] of days.entries()) {
    if (!record(day) || !Array.isArray(day.activities) || day.activities.length > 200) invalid('days', `Ngày ${index + 1} có danh sách hoạt động không hợp lệ.`);
    for (const activity of day.activities) {
      if (!record(activity) || !textValue(activity.title || activity.place || activity.name, 300, 'activities')) {
        invalid('activities', `Hãy nhập tên cho hoạt động ở ngày ${index + 1}.`);
      }
      if (activity.type != null && activity.type !== '' && !VALID_ACTIVITY_TYPES.has(String(activity.type))) {
        invalid('activities', `Loại hoạt động ở ngày ${index + 1} không hợp lệ.`);
      }
      for (const field of ['start_time', 'end_time', 'startTime', 'endTime']) {
        if (activity[field] != null && activity[field] !== '' && (typeof activity[field] !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(activity[field]))) {
          invalid('activities', `Giờ của hoạt động ở ngày ${index + 1} không hợp lệ.`);
        }
      }
      const startTime = activity.start_time ?? activity.startTime ?? '';
      const endTime = activity.end_time ?? activity.endTime ?? '';
      if (endTime) {
        if (!startTime) invalid('activities', `Hoạt động ở ngày ${index + 1} có giờ kết thúc nhưng thiếu giờ bắt đầu.`);
        if (endTime <= startTime) invalid('activities', `Giờ kết thúc phải sau giờ bắt đầu ở ngày ${index + 1}.`);
      }
      const cost = activity.estimatedCost ?? activity.estimated_cost_vnd;
      if (cost != null && cost !== '') integer(cost, 0, Number.MAX_SAFE_INTEGER, 'estimatedCost');
    }
  }
  return days;
}

function tripFields(input, existing) {
  if (!record(input)) invalid('trip', 'Nội dung chuyến đi không hợp lệ.');
  const fields = {};
  for (const [key, [column, size]] of Object.entries(TEXT_FIELDS)) {
    if (!existing || Object.hasOwn(input, key)) fields[column] = textValue(input[key], size, key);
  }
  for (const key of ['title', 'destination']) {
    if (Object.hasOwn(fields, key) && !fields[key]) invalid(key, key === 'title' ? 'Hãy nhập tên chuyến đi.' : 'Hãy nhập điểm đến.');
  }
  if (!existing || Object.hasOwn(input, 'destinationId')) fields.destination_id = input.destinationId == null || input.destinationId === ''
    ? null : integer(input.destinationId, 1, Number.MAX_SAFE_INTEGER, 'destinationId');
  if (!existing || Object.hasOwn(input, 'totalBudget')) fields.total_budget = integer(input.totalBudget ?? 0, 0, Number.MAX_SAFE_INTEGER, 'totalBudget');
  if (!existing || Object.hasOwn(input, 'participants')) fields.participants = integer(input.participants ?? 1, 1, 10000, 'participants');
  if (!existing || Object.hasOwn(input, 'status')) {
    const status = input.status ?? 'planning';
    if (!STATUSES.includes(status)) invalid('status', 'Trạng thái chuyến đi không hợp lệ.');
    fields.status = status;
  }
  if (!existing || Object.hasOwn(input, 'isPublic')) {
    if (input.isPublic != null && ![true, false, 0, 1].includes(input.isPublic)) invalid('isPublic', 'Lựa chọn chia sẻ không hợp lệ.');
    fields.is_public = input.isPublic ? 1 : 0;
  }
  if (!existing || Object.hasOwn(input, 'interests')) {
    const interests = typeof input.interests === 'string' ? readJson(input.interests, [input.interests]) : input.interests;
    fields.interests = JSON.stringify(toList(interests));
  }

  const changedCalendar = !existing || ['startDate', 'endDate', 'duration'].some(key => Object.hasOwn(input, key));
  const hasDays = Object.hasOwn(input, 'days');
  if (changedCalendar || hasDays) {
    const currentDays = existing ? tripDays(existing) : [];
    const submittedDays = hasDays ? validateDays(input.days) : undefined;
    const calendar = changedCalendar ? calendarEdit(input, existing, submittedDays) : existingCalendar(existing);
    if (submittedDays?.length > calendar.duration) invalid('days', 'Số ngày trong lịch vượt quá thời lượng chuyến đi.');
    const removed = currentDays.slice(calendar.duration);
    if (!hasDays && removed.some(day => day.activities.length)) {
      const days = removed.filter(day => day.activities.length).map(day => `Ngày ${day.day} (${day.activities.length} hoạt động)`);
      invalid('duration', `Hãy chuyển hoặc xác nhận xóa hoạt động ở ${days.join(', ')} trước khi rút ngắn chuyến đi.`);
    }
    if (changedCalendar) Object.assign(fields, calendar);
    fields.days = JSON.stringify(normalDays(submittedDays ?? currentDays.slice(0, calendar.duration), calendar));
  }
  return fields;
}

function plannerSettings(input) {
  const source = { ...input.settings, ...input };
  const settings = {};
  if (Object.hasOwn(source, 'budget')) settings.budget = source.budget == null || source.budget === ''
    ? null : integer(source.budget, 0, Number.MAX_SAFE_INTEGER, 'budget');
  if (Object.hasOwn(source, 'budgetUnit')) {
    if (source.budgetUnit != null && !['total', 'per_person'].includes(source.budgetUnit)) invalid('budgetUnit', 'Đơn vị ngân sách không hợp lệ.');
    settings.budgetUnit = source.budgetUnit;
  }
  if (Object.hasOwn(source, 'budgetTier')) {
    if (source.budgetTier != null && source.budgetTier !== '' && !['Tiết kiệm', 'Vừa phải', 'Cao cấp'].includes(source.budgetTier)) {
      invalid('budgetTier', 'Mức ngân sách không hợp lệ.');
    }
    settings.budgetTier = source.budgetTier || null;
  }
  for (const key of ['mustVisit', 'avoid', 'assumptions', 'budgetSuggestions', 'travelStyles']) {
    if (Object.hasOwn(source, key)) settings[key] = toList(source[key]);
  }
  for (const [key, limit] of [['transport', 120], ['transportMode', 40], ['intraCityTransportMode', 40], ['arrivalWindow', 20], ['departureWindow', 20], ['placeId', 100], ['endingLocation', 200], ['generatedTitle', 500], ['summary', 5000]]) {
    if (Object.hasOwn(source, key)) settings[key] = source[key] == null ? null : cleanedText(source[key], limit);
  }
  if (Object.hasOwn(source, 'legTransports')) {
    if (Array.isArray(source.legTransports)) {
      settings.legTransports = source.legTransports
        .filter(item => item && typeof item === 'object' && item.from && item.to)
        .slice(0, 30)
        .map(item => ({
          from: cleanedText(item.from, 160),
          to: cleanedText(item.to, 160),
          mode: cleanedText(item.mode || item.transportMode || 'car', 40) || 'car',
          label: cleanedText(item.label || item.transport || '', 80) || null,
          ...(Number.isFinite(Number(item.distanceKm)) ? { distanceKm: Number(item.distanceKm) } : {})
        }))
        .filter(item => item.from && item.to);
    } else if (source.legTransports == null) {
      settings.legTransports = [];
    }
  }
  if (Object.hasOwn(source, 'returnToOrigin')) {
    if (typeof source.returnToOrigin !== 'boolean') invalid('returnToOrigin', 'Lựa chọn điểm kết thúc không hợp lệ.');
    settings.returnToOrigin = source.returnToOrigin;
  }
  if (Object.hasOwn(source, 'destinations')) {
    if (!Array.isArray(source.destinations) || !source.destinations.length || source.destinations.length > (source.manualSchedule ? 34 : 30)) invalid('destinations', 'Danh sách điểm đến không hợp lệ.');
    settings.destinations = source.destinations.map(destination => {
      const name = textValue(record(destination) ? destination.name : destination, 200, 'destinations');
      if (!name) invalid('destinations', 'Hãy nhập tên cho từng điểm đến.');
      const id = record(destination) ? destination.id ?? destination.destinationId : null;
      const numericId = id == null || id === '' ? null : integer(id, 1, Number.MAX_SAFE_INTEGER, 'destinations');
      const scoped = normalizeDestinationScope(record(destination) ? { ...destination, name, id: numericId } : { name, id: numericId });
      const rawDays = record(destination) ? Number(destination.days ?? destination.allocatedDays) : NaN;
      const allocDays = Number.isInteger(rawDays) && rawDays >= 1 && rawDays <= MAX_DAYS ? rawDays : null;
      return {
        name,
        id: numericId ?? scoped.id ?? null,
        ...(scoped.adminCode ? { adminCode: scoped.adminCode } : {}),
        ...(allocDays != null ? { days: allocDays } : {}),
        scopeMode: scoped.scopeMode,
        formerCodes: scoped.formerCodes,
        formerNames: scoped.formerNames
      };
    });
  }
  if (Object.hasOwn(source, 'formerCodes') && Array.isArray(source.formerCodes)) {
    settings.formerCodes = source.formerCodes.map(c => String(c).trim()).filter(c => /^\d{1,2}$/.test(c)).map(c => c.padStart(2, '0'));
  }
  if (Object.hasOwn(source, 'scopeMode') && ['all', 'subset'].includes(source.scopeMode)) {
    settings.scopeMode = source.scopeMode;
  }
  if (source.manualSchedule === true) {
    settings.manualSchedule = true;
    if (typeof source.flexible === 'boolean') settings.flexible = source.flexible;
  }
  if (typeof source.isAiGenerated === 'boolean') {
    settings.isAiGenerated = source.isAiGenerated;
  }
  if (Object.hasOwn(source, 'tripLocalSpecialties') && Array.isArray(source.tripLocalSpecialties)) {
    settings.tripLocalSpecialties = source.tripLocalSpecialties
      .filter(entry => entry && typeof entry === 'object' && Array.isArray(entry.dishes) && entry.dishes.length)
      .slice(0, 34)
      .map(entry => ({
        province: cleanedText(entry.province || '', 120) || '',
        ...(entry.destinationId != null && Number.isSafeInteger(Number(entry.destinationId)) ? { destinationId: Number(entry.destinationId) } : {}),
        dishes: entry.dishes.map(d => cleanedText(d, 120)).filter(Boolean).slice(0, 12)
      }))
      .filter(entry => entry.dishes.length > 0);
  }
  if (Object.hasOwn(source, 'optionalSpecialties') && Array.isArray(source.optionalSpecialties)) {
    settings.optionalSpecialties = source.optionalSpecialties
      .filter(item => item && typeof item === 'object' && item.name)
      .slice(0, 20)
      .map(item => ({
        name: cleanedText(item.name, 140),
        ...(item.province ? { province: cleanedText(item.province, 120) } : {}),
        ...(item.label ? { label: cleanedText(item.label, 200) } : {}),
        ...(item.note ? { note: cleanedText(item.note, 300) } : {}),
        ...(item.venue ? { venue: cleanedText(item.venue, 160) } : {})
      }));
  }
  if (Object.hasOwn(source, 'intercityTravelEstimates') && Array.isArray(source.intercityTravelEstimates)) {
    settings.intercityTravelEstimates = source.intercityTravelEstimates
      .filter(item => item && typeof item === 'object' && item.from && item.to)
      .slice(0, 30)
      .map(item => ({
        from: cleanedText(item.from, 160),
        to: cleanedText(item.to, 160),
        ...(item.mode ? { mode: cleanedText(item.mode, 40) } : {}),
        ...(item.modeLabel ? { modeLabel: cleanedText(item.modeLabel, 80) } : {}),
        ...(Number.isFinite(Number(item.distanceKm)) ? { distanceKm: Number(item.distanceKm) } : {}),
        ...(Number.isFinite(Number(item.minutes)) ? { minutes: Number(item.minutes) } : {}),
        ...(item.flightInfo && typeof item.flightInfo === 'object' ? { flightInfo: item.flightInfo } : {}),
        ...(item.note ? { note: cleanedText(item.note, 300) } : {})
      }));
  }
  return settings;
}

async function getStoredSettings(tripId, db = getDb()) {
  const row = await db.get('SELECT settings FROM trip_planner_settings WHERE trip_id = ?', tripId);
  return readJson(row?.settings, {});
}

async function saveSettings(tripId, patch, db = getDb()) {
  if (!Object.keys(patch).length) return;
  const settings = { ...await getStoredSettings(tripId, db), ...patch };
  await db.run(`
    INSERT INTO trip_planner_settings (trip_id, settings) VALUES (?, ?)
    ON CONFLICT(trip_id) DO UPDATE SET settings = excluded.settings
  `, tripId, JSON.stringify(settings));
}

async function getOwnedTrip(tripId, user) {
  if (tripId == null || tripId === '') return null;
  const id = Number(tripId);
  if (!Number.isSafeInteger(id) || id < 1) throw new TravelAiError('TRIP_ID', 400, 'Mã chuyến đi không hợp lệ.');
  if (!user) throw new TravelAiError('SIGN_IN_REQUIRED', 401, 'Vui lòng đăng nhập để mở chuyến đi này.');
  const db = getDb();
  const trip = await db.get('SELECT * FROM trips WHERE id = ? AND user_id = ?', id, user.id);
  if (!trip) throw new TravelAiError('TRIP_NOT_FOUND', 404, 'Không tìm thấy chuyến đi.');
  const days = tripDays(trip);
  return {
    ...await getStoredSettings(trip.id, db),
    id: trip.id,
    title: trip.title,
    destination: trip.destination,
    destinationId: trip.destination_id,
    startingLocation: trip.starting_location,
    startDate: trip.start_date,
    endDate: trip.end_date,
    duration: days.length,
    totalBudget: trip.total_budget,
    participants: trip.participants,
    travelStyle: trip.travel_style,
    travelPace: trip.travel_pace,
    interests: readJson(trip.interests, []),
    notes: trip.notes,
    coverImage: trip.cover_image,
    status: trip.status,
    days,
    daysVersion: snapshot(days),
    version: trip.version,
  };
}

module.exports = { getOwnedTrip, plannerSettings, getStoredSettings, saveSettings, readJson, snapshot, tripFields, tripDays, restoreSavedMealPins, invalid };
