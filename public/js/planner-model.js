'use strict';

const PlannerModel = (() => {
  const dayMs = 86400000;
  const maxDays = 365;
  const activityTypes = {
    sightseeing: 'Tham quan', food: 'Ăn uống', transport: 'Di chuyển',
    accommodation: 'Lưu trú', other: 'Hoạt động khác'
  };
  const aliases = {
    tham_quan: 'sightseeing', attraction: 'sightseeing', sightseeing: 'sightseeing',
    an_uong: 'food', restaurant: 'food', dining: 'food', food: 'food',
    di_chuyen: 'transport', transfer: 'transport', transport: 'transport',
    luu_tru: 'accommodation', hotel: 'accommodation', accommodation: 'accommodation'
  };

  function id() {
    return globalThis.crypto.randomUUID?.() ??
      Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
  }

  function dateOffset(date, offset) {
    const time = Date.parse(date + 'T00:00:00Z');
    return Number.isFinite(time) ? new Date(time + offset * dayMs).toISOString().slice(0, 10) : null;
  }

  function duration(start, end) {
    if (!start || !end || dateOffset(start, 0) !== start || dateOffset(end, 0) !== end) return 0;
    return (Date.parse(end) - Date.parse(start)) / dayMs + 1;
  }

  function amount(activity) {
    if (activity.costUnknown === true) return null;
    const value = activity.estimatedCost ?? activity.estimated_cost_vnd;
    return value != null && value !== '' && Number.isSafeInteger(Number(value)) && Number(value) >= 0 ? Number(value) : null;
  }

  function costs(days) {
    let total = 0;
    let unknown = 0;
    let known = 0;
    for (const day of days) {
      for (const activity of day.activities) {
        const value = amount(activity);
        if (value === null) unknown++;
        else { total += value; known++; }
      }
    }
    return { total, unknown, known };
  }

  function time(value) {
    const match = /^(\d{1,2}):(\d{2})$/.exec(value ?? '');
    if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) return '';
    return match[1].padStart(2, '0') + ':' + match[2];
  }

  function times(activity) {
    const [start, end] = (activity.time || '').split(/\s*[-–—]\s*/);
    return [time(activity.start_time ?? activity.startTime ?? start), time(activity.end_time ?? activity.endTime ?? end)];
  }

  function conflicts(activities) {
    const warnings = new Map();
    let latestStart = '';
    let latestEnd = '';
    for (const activity of activities) {
      const [start, end] = times(activity);
      if (start && start < latestStart) warnings.set(activity.id, 'Thứ tự mâu thuẫn với giờ bắt đầu.');
      else if (start && start < latestEnd) warnings.set(activity.id, 'Chồng giờ với hoạt động trước.');
      if (start > latestStart) latestStart = start;
      if (end > latestEnd) latestEnd = end;
    }
    return warnings;
  }

  function coordinates(place) {
    const lat = place?.lat ?? place?.latitude;
    const lng = place?.lng ?? place?.longitude ?? place?.lon;
    if (lat == null || lng == null || lat === '' || lng === '') return null;
    if (!Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng)) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
    return { lat: Number(lat), lng: Number(lng) };
  }

  function destinations(plan) {
    const source = plan.destinations ?? plan.settings?.destinations;
    return (Array.isArray(source) && source.length ? source : [{ name: plan.destination, id: plan.destinationId }])
      .map(value => typeof value === 'string' ? { name: value, id: null } : { name: value?.name, id: value?.id ?? null })
      .filter(value => value.name);
  }

  function normalize(plan, fallback = {}) {
    const data = { ...fallback, ...plan };
    const stops = destinations(data);
    const start = data.startDate || null;
    const original = Array.isArray(data.days) ? data.days : [];
    const count = original.length || Math.max(1, Math.min(maxDays, Number(data.duration) || duration(start, data.endDate) || 1));
    const seenDays = new Set();
    const seenActivities = new Set();
    function stableId(value, seen) {
      const key = value == null || value === '' || seen.has(String(value)) ? id() : value;
      seen.add(String(key));
      return key;
    }
    const days = Array.from({ length: count }, (_, index) => {
      const day = original[index] || {};
      return {
        ...day, id: stableId(day.id, seenDays), day: index + 1,
        date: start ? dateOffset(start, index) : null,
        activities: (Array.isArray(day.activities) ? day.activities : []).map(activity => ({
          ...activity, id: stableId(activity.id, seenActivities)
        }))
      };
    });
    const returnToOrigin = data.returnToOrigin ?? data.settings?.returnToOrigin ?? false;
    const endingLocation = returnToOrigin ? data.startingLocation :
      (data.endingLocation ?? data.settings?.endingLocation) || stops.at(-1)?.name;
    const generatedTitle = data.generatedTitle ?? data.settings?.generatedTitle;
    return {
      ...data, destinations: stops, days, startDate: start, endDate: start ? dateOffset(start, count - 1) : null,
      duration: count, returnToOrigin, endingLocation, generatedTitle,
      coverImage: data.coverImage === undefined ? (data.dest_image || '') : data.coverImage,
      status: data.status || 'planning'
    };
  }

  function resize(plan, start, count, affectedAction) {
    const days = plan.days.slice(0, count);
    if (affectedAction === 'move') {
      const moved = plan.days.slice(count).flatMap(day => day.activities);
      const last = days.at(-1);
      days[days.length - 1] = { ...last, activities: [...last.activities, ...moved] };
    }
    while (days.length < count) days.push({ activities: [] });
    const generatedTitle = defaultTitle(plan.destination, count);
    const title = plan.title === plan.generatedTitle ? generatedTitle : plan.title;
    return normalize({ ...plan, days, startDate: start, title, generatedTitle });
  }

  function move(days, dayId, activityId, toDayId, toIndex) {
    const source = days.find(day => String(day.id) === String(dayId));
    const target = days.find(day => String(day.id) === String(toDayId));
    const activity = source?.activities.find(item => String(item.id) === String(activityId));
    if (!target || !activity) return days;
    return days.map(day => {
      if (day !== source && day !== target) return day;
      const activities = day.activities.filter(item => item !== activity);
      if (day === target) activities.splice(toIndex, 0, activity);
      return { ...day, activities };
    });
  }

  function defaultTitle(destination, count) {
    const length = count + ' ngày ' + (count - 1) + ' đêm';
    return destination.slice(0, 150).trim() + ' · ' + length;
  }

  return { id, dateOffset, duration, maxDays, destinations, normalize, resize, move, amount, costs,
    times, conflicts, coordinates, defaultTitle, activityTypes, activityType: type => aliases[type] || 'other' };
})();

if (typeof module !== 'undefined') module.exports = PlannerModel;
