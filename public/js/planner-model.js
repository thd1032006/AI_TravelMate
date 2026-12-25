'use strict';

const PlannerModel = (() => {
  const dayMs = 86400000;
  const maxDays = 365;
  const FAR_DISTANCE_THRESHOLD_METERS = 20000; // Strictly > 20,000 m unrounded
  const activityTypes = {
    sightseeing: 'Tham quan', food: 'Ăn uống',
    accommodation: 'Lưu trú', other: 'Hoạt động khác'
  };
  const aliases = {
    tham_quan: 'sightseeing', attraction: 'sightseeing', sightseeing: 'sightseeing',
    culture: 'sightseeing', adventure: 'sightseeing', entertainment: 'sightseeing', vui_choi: 'sightseeing',
    an_uong: 'food', ca_phe:'food', restaurant: 'food', dining: 'food', meal: 'food', food: 'food',
    luu_tru: 'accommodation', hotel: 'accommodation', stay: 'accommodation', accommodation: 'accommodation'
  };
  const activityType = type => Object.hasOwn(aliases,type) ? aliases[type] : 'other';
  const activityIcon = type => ({food:'fa-utensils',accommodation:'fa-bed',other:'fa-shapes'})[activityType(type)];
  const modeLabels = {
    car: 'Ô tô',
    motorbike: 'Xe máy',
    plane: 'Máy bay',
    train: 'Tàu hỏa',
    bus: 'Xe khách',
    bike: 'Xe đạp',
    bicycle: 'Xe đạp',
    foot: 'Đi bộ',
    walk: 'Đi bộ'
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

  function timeToMinutes(hhmm) {
    const clean = time(hhmm);
    if (!clean) return null;
    const [h, m] = clean.split(':').map(Number);
    return h * 60 + m;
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
    if (globalThis.window?.TravelPlannerMap?.blockedPoint?.(place)) return null;
    const lat = place?.lat ?? place?.latitude;
    const lng = place?.lng ?? place?.longitude ?? place?.lon;
    if (lat == null || lng == null || !String(lat).trim() || !String(lng).trim()) return null;
    const nLat = Number(lat), nLng = Number(lng);
    if (!Number.isFinite(nLat) || !Number.isFinite(nLng) || Math.abs(nLat) > 90 || Math.abs(nLng) > 180) return null;
    if (Math.abs(nLat) < 1e-6 && Math.abs(nLng) < 1e-6) return null;
    return { lat: nLat, lng: nLng };
  }

  function haversineMeters(a, b) {
    const ptA = Array.isArray(a) ? { lat: a[0], lng: a[1] } : coordinates(a);
    const ptB = Array.isArray(b) ? { lat: b[0], lng: b[1] } : coordinates(b);
    if (!ptA || !ptB) return null;
    const rad = v => v * Math.PI / 180;
    const dLat = Math.sin(rad(ptB.lat - ptA.lat) / 2);
    const dLng = Math.sin(rad(ptB.lng - ptA.lng) / 2);
    const arc = dLat ** 2 + Math.cos(rad(ptA.lat)) * Math.cos(rad(ptB.lat)) * dLng ** 2;
    return 12742000 * Math.asin(Math.sqrt(Math.min(arc, 1)));
  }

  function formatDistance(meters) {
    if (meters == null || !Number.isFinite(meters)) return '';
    const fmt = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
    return meters < 1000 ? `${Math.round(meters)} m` : `${fmt.format(meters / 1000)} km`;
  }

  function formatMinutes(minutes) {
    if (minutes == null || !Number.isFinite(minutes)) return '';
    const rounded = Math.max(1, Math.round(minutes));
    if (rounded < 60) return `${rounded} phút`;
    const h = Math.floor(rounded / 60);
    const m = rounded % 60;
    return m ? `${h} giờ ${m} phút` : `${h} giờ`;
  }

  // Flexible stops still consume time even when we don't know their location.
  function availableTravelMinutes(from, to, breaks = []) {
    const end = timeToMinutes(times(from)[1]);
    const start = timeToMinutes(times(to)[0]);
    if (end == null || start == null) return null;
    let cursor = end;
    let free = 0;
    for (const stop of breaks) {
      const [a, b] = times(stop).map(timeToMinutes);
      if (a == null || b == null || b < a) return null;
      if (a < cursor || b > start) return -1;
      free += a - cursor;
      cursor = b;
    }
    return free + start - cursor;
  }

  /**
   * Evaluates a consecutive pair of activities (from -> to) for:
   * 1. Strict distance warning: unrounded distanceMeters > 20000 (20.0 km does NOT trigger, 20.1 km DOES)
   * 2. Independent travel-time feasibility check when routed duration & timestamps are available
   * 3. Time overlap / ordering conflict
   * 4. Missing coordinates (never infers driving time from straight-line distance)
   */
  function evaluateLeg(fromActivity, toActivity, routeInfo = null) {
    const fromCoord = coordinates(fromActivity);
    const toCoord = coordinates(toActivity);
    const missingCoordinates = !fromCoord || !toCoord;
    const mode = routeInfo?.mode || 'car';
    const modeLabel = routeInfo?.modeLabel || modeLabels[mode] || 'Ô tô';

    let distanceMeters = null;
    let distanceKind = 'missing';
    let durationMinutes = null;

    if (!missingCoordinates && routeInfo?.kind === 'routed' &&
        Number.isFinite(routeInfo.distanceMeters) && routeInfo.distanceMeters > 0) {
      distanceMeters = routeInfo.distanceMeters;
      distanceKind = 'routed';
      if (Number.isFinite(routeInfo.durationSeconds) && routeInfo.durationSeconds > 0) {
        durationMinutes = Math.max(1, Math.round(routeInfo.durationSeconds / 60));
      }
    } else if (!missingCoordinates) {
      const same = fromCoord.lat === toCoord.lat && fromCoord.lng === toCoord.lng;
      distanceKind = routeInfo?.kind === 'routed' ? 'unavailable' : routeInfo?.kind || (same ? 'same' : 'unavailable');
      if (distanceKind === 'same') distanceMeters = 0;
    }

    // Strict unrounded check: > 20,000 meters
    const isFar = distanceMeters != null && distanceMeters > FAR_DISTANCE_THRESHOLD_METERS;

    const [fromStart, fromEnd] = times(fromActivity || {});
    const [toStart] = times(toActivity || {});
    const fromStartMin = timeToMinutes(fromStart);
    const fromEndMin = timeToMinutes(fromEnd);
    const toStartMin = timeToMinutes(toStart);

    const isTimeOrderConflict = Boolean(fromStartMin != null && toStartMin != null && toStartMin < fromStartMin);
    const isTimeOverlap = Boolean(!isTimeOrderConflict && fromEndMin != null && toStartMin != null && toStartMin < fromEndMin);
    const gapMinutes = (!isTimeOrderConflict && !isTimeOverlap && fromEndMin != null && toStartMin != null)
      ? availableTravelMinutes(fromActivity, toActivity, routeInfo?.breaks)
      : null;

    // Independent travel-time check (applies even if distance <= 20 km!)
    const isTravelTimeTight = Boolean(durationMinutes != null && gapMinutes != null && gapMinutes >= 0 &&
      gapMinutes * 60 < routeInfo.durationSeconds);
    const deficitMinutes = isTravelTimeTight ? Math.ceil(routeInfo.durationSeconds / 60) - gapMinutes : 0;

    const warnings = [];
    if (missingCoordinates) {
      warnings.push('Thiếu tọa độ ở ít nhất một hoạt động nên chưa đo được khoảng cách và thời gian di chuyển.');
    }
    if (isFar) {
      const distText = formatDistance(distanceMeters);
      const timeText = durationMinutes != null ? ` (ước tính ${formatMinutes(durationMinutes)} bằng ${modeLabel.toLowerCase()})` : '';
      warnings.push(`Khoảng cách xa (> 20 km): tuyến ${modeLabel.toLowerCase()} dài ${distText}${timeText}. Cân nhắc sắp xếp lại thứ tự hoặc tách sang ngày khác.`);
    }
    if (isTimeOrderConflict) {
      warnings.push(`Xung đột giờ: hoạt động sau bắt đầu lúc ${toStart}, sớm hơn giờ bắt đầu hoạt động trước (${fromStart}).`);
    } else if (isTimeOverlap) {
      warnings.push(`Chồng giờ: hoạt động trước kết thúc lúc ${fromEnd} nhưng hoạt động sau bắt đầu lúc ${toStart}.`);
    } else if (isTravelTimeTight) {
      warnings.push(`Không đủ thời gian di chuyển: tuyến ${modeLabel.toLowerCase()} cần khoảng ${formatMinutes(durationMinutes)} nhưng khoảng trống giữa hai hoạt động chỉ có ${gapMinutes} phút (thiếu ${formatMinutes(deficitMinutes)}).`);
    }

    const durationText = routeInfo?.durationSeconds < 60 ? 'dưới 1 phút' : 'khoảng ' + formatMinutes(durationMinutes);
    const summary = missingCoordinates
      ? 'Chưa đủ tọa độ để tính chặng'
      : distanceKind === 'same'
        ? 'Cùng vị trí'
        : distanceKind === 'routed'
          ? `${modeLabel} · ${formatDistance(distanceMeters)}${durationMinutes != null ? ` · ${durationText}` : ''}`
          : routeInfo?.message || `Chưa có tuyến ${modeLabel.toLowerCase()} xác nhận`;

    return {
      fromId: fromActivity?.id ?? null,
      toId: toActivity?.id ?? null,
      distanceMeters,
      distanceKind,
      durationMinutes,
      gapMinutes,
      mode,
      isFar,
      isTimeOrderConflict,
      isTimeOverlap,
      isTravelTimeTight,
      deficitMinutes,
      missingCoordinates,
      hasWarning: isFar || isTimeOrderConflict || isTimeOverlap || isTravelTimeTight,
      warnings,
      summary
    };
  }

  function evaluateDayLegs(activities = [], routeMap = new Map()) {
    const legs = [];
    for (let i = 1; i < activities.length; i++) {
      const from = activities[i - 1];
      const to = activities[i];
      const key = `${from.id}->${to.id}`;
      legs.push(evaluateLeg(from, to, routeMap?.get?.(key) || null));
    }
    return legs;
  }

  function destinations(plan) {
    const source = plan.destinations ?? plan.settings?.destinations;
    return (Array.isArray(source) && source.length ? source : [{
      name: plan.destination,
      id: plan.destinationId,
      scopeMode: plan.scopeMode ?? plan.settings?.scopeMode,
      formerCodes: plan.formerCodes ?? plan.settings?.formerCodes,
      formerNames: plan.formerNames ?? plan.settings?.formerNames
    }])
      .map(value => typeof value === 'string'
        ? { name: value, id: null, scopeMode: 'all', formerCodes: [], formerNames: [] }
        : {
          name: value?.name,
          id: value?.id ?? value?.destinationId ?? null,
          ...(value?.adminCode ? { adminCode: value.adminCode } : {}),
          ...(Number.isInteger(Number(value?.days ?? value?.allocatedDays)) && Number(value?.days ?? value?.allocatedDays) >= 1
            ? { days: Number(value.days ?? value.allocatedDays) }
            : {}),
          scopeMode: value?.scopeMode === 'subset' && Array.isArray(value?.formerCodes) && value.formerCodes.length ? 'subset' : 'all',
          formerCodes: Array.isArray(value?.formerCodes) ? value.formerCodes.map(c => String(c).padStart(2, '0')) : [],
          formerNames: Array.isArray(value?.formerNames) ? value.formerNames : []
        })
      .filter(value => value.name);
  }

  // AI drafts can use a different province, time and place vocabulary on every row.
  // Keep private suggestions separate from newly contributed public places.
  function manualDays(days, plan, resolve = value=>value) {
    const stops = destinations(plan);
    const route = [plan.startingLocation,...stops.map(d=>d.name)].filter(Boolean).map(resolve);
    const province = value => {
      const name=value && resolve(typeof value==='string' ? value : value?.name || '');
      return route.includes(name) ? name : null;
    };
    let last = province(stops[0]) || plan.startingLocation;
    return days.map(day=>{
      last = province(day.destinations?.[0]) || province(day.destination) || last;
      const activities = day.activities.map((a,index)=>{
        if (a.manualActivity) {
          last = province(a.intercityTo || a.destination_name) || last;
          return a;
        }
        const transit = !!(a.isIntercityTransit || (a.intercityFrom && a.intercityTo));
        const title = a.title || a.place || a.name || a.activity || 'Hoạt động';
        const type = transit ? 'other' : activityType(a.type || (a.placeId ? 'sightseeing' : 'other'));
        last = province(a.intercityTo) || province(a.destination_name) || province(a.destinationName) ||
          province(a.area) || last;
        const [start,end] = times(a);
        const startMin = timeToMinutes(start);
        const nextMin = timeToMinutes(times(day.activities[index+1] || {})[0]);
        const finish = end || (startMin!=null && startMin<1439 ? clockTime(Math.min(1439,
          nextMin>startMin ? nextMin : 1439, startMin+(Number(a.durationMinutes)>0 ? Math.ceil(a.durationMinutes) : 60))) : '');
        const item = {...a,manualActivity:true,aiSuggested:true,type,title,place:a.place || title,
          destination_name:last,start_time:start,end_time:finish,time:[start,finish].join(' – ')};
        const pin = !transit && !a.approximate && !a.unverifiedVenue &&
          ![a.locationStatus,a.coordStatus,a.coord_status].some(s=>s && !['verified','manual','admin_manual','google_verified','user'].includes(s)) &&
          !['specialty','dac_san'].includes(a.type) && coordinates({...a,showOnMap:true,show_on_map:true});
        delete item.latitude;
        delete item.longitude;
        delete item.lon;
        delete item.place_id;
        delete item.accessChoice;
        delete item.transfer;
        if (pin) {
          Object.assign(item,pin,{showOnMap:true,show_on_map:true,locationStatus:'verified',attachLocation:type==='other'});
          item.placeId = a.placeId || a.place_id || null;
        } else {
          Object.assign(item,{lat:null,lng:null,showOnMap:false,placeId:null,attachLocation:false});
          delete item.ferryRequired;
          delete item.accessUnknown;
        }
        if (transit) {
          item.isIntercityTransit=true;
          // AI may supply partial terminal data. It is a label, not a confirmed road endpoint.
          item.intercityFrom ||= a.departureTerminal?.name;
          item.intercityTo ||= a.arrivalTerminal?.name;
          delete item.departureTerminal;
          delete item.arrivalTerminal;
          item.transportMode=Object.hasOwn(modeLabels,a.transportMode) || a.transportMode==='ferry'
            ? ({bicycle:'bike',walk:'foot'})[a.transportMode] || a.transportMode : (a.flightInfo?'plane':'other');
          item.transport=a.transport || modeLabels[item.transportMode] || 'Di chuyển liên tỉnh';
        }
        return item;
      });
      return {...day,activities};
    });
  }

  function clockTime(minute) {
    return String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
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
    const transportMode = data.transportMode ?? data.settings?.transportMode ?? '';
    return {
      ...data,
      ...(data.manualSchedule || data.settings?.manualSchedule ? {
        manualSchedule:true,intraCityTransportMode:data.intraCityTransportMode ?? data.settings?.intraCityTransportMode,
        flexible:!start,formStart:start || data.formStart || '',formEnd:start ? dateOffset(start,count-1) : data.formEnd || '',flexCount:count
      } : {}),
      destinations: stops, days, startDate: start, endDate: start ? dateOffset(start, count - 1) : null,
      duration: count, returnToOrigin, endingLocation, generatedTitle, transportMode,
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
    const generatedTitle = defaultTitle(plan.destination, count, plan.startingLocation);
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

  function defaultTitle(destination, count, startingLocation = '') {
    const length = count + ' ngày ' + (count - 1) + ' đêm';
    const destText = String(destination || '').trim();
    const startText = String(startingLocation || '').trim();
    const clean = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd').replace(/^(?:tinh|thanh pho|tp)\s+/, '').trim();
    const firstDestPart = destText.split('→')[0]?.trim() || '';
    const route = startText && (!firstDestPart || clean(startText) !== clean(firstDestPart))
      ? (destText ? `${startText} → ${destText}` : startText)
      : destText;
    return route.slice(0, 150).trim() + ' · ' + length;
  }

  function isFoodActivity(activity) {
    if (!activity || typeof activity !== 'object') return false;
    return activityType(activity.type)==='food';
  }

  function isMapStop(activity) {
    if (!activity || typeof activity !== 'object') return false;
    if (globalThis.window?.TravelPlannerMap?.isExcludedFromMap) return !globalThis.window?.TravelPlannerMap.isExcludedFromMap(activity);
    if (activity.showOnMap === false) return false;
    if (isFoodActivity(activity)) return false;
    return true;
  }

  function mapStopNumbers(activities = []) {
    const numbers = new Map();
    let seq = 0;
    for (const act of (activities || [])) {
      if (!isMapStop(act)) continue;
      seq += 1;
      numbers.set(String(act.id), seq);
    }
    return numbers;
  }

  /**
   * Pure algorithmic 1-click day route optimizer (Nearest-Neighbor + 2-opt, 0 AI tokens).
   * Reorders movable located sightseeing/specialty stops in a day to minimize total travel distance
   * while keeping meals, transit, stay, and pinned stops fixed in their time slots.
   */
  function optimizeDayActivities(activities = []) {
    const list = Array.isArray(activities) ? activities.map(a => ({ ...a })) : [];
    const excludedTypes = new Set(['transport', 'di_chuyen', 'transfer', 'stay', 'hotel', 'accommodation', 'luu_tru', 'rest', 'nghi_ngoi']);
    const located = list
      .map((a, idx) => ({ a, idx, coord: coordinates(a) }))
      .filter(({ a, coord }) => coord && isMapStop(a) && !excludedTypes.has(String(a.type || '').toLowerCase()));

    if (located.length < 2) {
      return { activities: list, changed: false, savedMeters: 0, beforeMeters: 0, afterMeters: 0 };
    }

    const fixedMask = located.map(({ a }) => Boolean(a.isPinned || a.pinned || a.fixedTime ||
      isFoodActivity(a) || a.type === 'ca_phe' || globalThis.window?.TravelPlannerMap?.needsAccess?.(a)));
    const movablePositions = located.map((_, pos) => pos).filter(pos => !fixedMask[pos]);
    if (movablePositions.length < 2) {
      return { activities: list, changed: false, savedMeters: 0, beforeMeters: 0, afterMeters: 0 };
    }

    const totalMeters = (items) => {
      let sum = 0;
      for (let i = 0; i < items.length - 1; i++) {
        sum += haversineMeters(items[i].coord, items[i + 1].coord) ?? 0;
      }
      return sum;
    };

    const beforeMeters = Math.round(totalMeters(located));
    let bestOrder = located.slice();
    let bestDist = beforeMeters;

    const tryBuildNN = (startPoolIdx) => {
      const order = located.map((item, pos) => (fixedMask[pos] ? item : null));
      const pool = movablePositions.map(pos => located[pos]);
      const used = new Set();
      let anchor = null;

      if (order[0]) {
        anchor = order[0];
      } else if (startPoolIdx >= 0 && startPoolIdx < pool.length) {
        order[0] = pool[startPoolIdx];
        used.add(startPoolIdx);
        anchor = order[0];
      }

      for (let pos = 0; pos < order.length; pos++) {
        if (order[pos]) {
          anchor = order[pos];
          continue;
        }
        let pickIdx = -1;
        let pickDist = Infinity;
        for (let pi = 0; pi < pool.length; pi++) {
          if (used.has(pi)) continue;
          const d = anchor ? (haversineMeters(anchor.coord, pool[pi].coord) ?? 1e9) : 0;
          if (d < pickDist) {
            pickDist = d;
            pickIdx = pi;
          }
        }
        if (pickIdx < 0) return null;
        order[pos] = pool[pickIdx];
        used.add(pickIdx);
        anchor = order[pos];
      }
      return order;
    };

    for (let sp = 0; sp < Math.min(movablePositions.length, 10); sp++) {
      const cand = tryBuildNN(sp);
      if (!cand) continue;
      const d = Math.round(totalMeters(cand));
      if (d < bestDist - 50) {
        bestDist = d;
        bestOrder = cand;
      }
    }

    // 2-opt refinement across movable stops
    let improved = true;
    let guard = 0;
    while (improved && guard < 16) {
      improved = false;
      guard++;
      for (let i = 0; i < bestOrder.length - 1; i++) {
        if (fixedMask[i]) continue;
        for (let j = i + 1; j < bestOrder.length; j++) {
          if (fixedMask[j]) continue;
          const hasFixedInside = fixedMask.slice(i, j + 1).some(Boolean);
          const trial = bestOrder.slice();
          if (!hasFixedInside && j - i >= 2) {
            trial.splice(i, j - i + 1, ...trial.slice(i, j + 1).reverse());
          } else {
            const tmp = trial[i];
            trial[i] = trial[j];
            trial[j] = tmp;
          }
          const d = Math.round(totalMeters(trial));
          if (d < bestDist - 50) {
            bestDist = d;
            bestOrder = trial;
            improved = true;
          }
        }
      }
    }

    const orderChanged = bestOrder.some((item, pos) => String(item.a.id) !== String(located[pos].a.id));
    if (!orderChanged || bestDist >= beforeMeters - 50) {
      return { activities: list, changed: false, savedMeters: 0, beforeMeters, afterMeters: beforeMeters };
    }

    const slotsMeta = located.map(({ a }) => ({
      time: a.time,
      start_time: a.start_time,
      end_time: a.end_time,
      startTime: a.startTime,
      endTime: a.endTime,
      period: a.period
    }));
    for (let pos = 0; pos < located.length; pos++) {
      list[located[pos].idx] = {
        ...bestOrder[pos].a,
        ...slotsMeta[pos]
      };
    }
    return {
      activities: list,
      changed: true,
      savedMeters: Math.max(0, beforeMeters - bestDist),
      beforeMeters,
      afterMeters: bestDist
    };
  }

  return {
    id, dateOffset, duration, maxDays, FAR_DISTANCE_THRESHOLD_METERS,
    destinations, normalize, manualDays, resize, move, amount, costs,
    times, timeToMinutes, conflicts, coordinates, haversineMeters,
    formatDistance, formatMinutes, evaluateLeg, evaluateDayLegs, availableTravelMinutes,
    defaultTitle, activityTypes, activityType, activityIcon,
    isFoodActivity, isMapStop, mapStopNumbers, optimizeDayActivities
  };
})();

if (typeof module !== 'undefined') module.exports = PlannerModel;
