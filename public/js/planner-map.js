window.TravelPlannerMap = (() => {
  'use strict';

  const tileUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  const routingUrls = {
    car: 'https://routing.openstreetmap.de/routed-car/route/v1/driving',
    bike: 'https://routing.openstreetmap.de/routed-bike/route/v1/cycling',
    foot: 'https://routing.openstreetmap.de/routed-foot/route/v1/foot'
  };
  const supportedMode = mode => mode === 'motorbike' || Object.hasOwn(routingUrls, mode);
  const routingModeLabels = {
    car: 'Ô tô',
    motorbike: 'Xe máy',
    plane: 'Máy bay',
    train: 'Tàu hỏa',
    bus: 'Xe khách',
    bike: 'Xe đạp',
    foot: 'Đi bộ'
  };
  const modeAliases = { walk: 'foot', bicycle: 'bike' };
  const FAR_THRESHOLD_METERS = 20000;
  const dayColors = ['#a51b52', '#146349', '#17569e', '#8b3d0f', '#6837a5', '#00616d', '#3c4e9b', '#4c590d'];
  const vietnam = [16.1, 108.1];
  const metric = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
  const routeCache = new Map();
  let nextRequestAt = 0;

  function node(tag, text, className) {
    const result = document.createElement(tag);
    if (text) result.textContent = text;
    if (className) result.className = className;
    return result;
  }

  function coordinates(lat, lng) {
    const valid = value => (typeof value === 'number' || typeof value === 'string' && value.trim()) && Number.isFinite(Number(value));
    if (!valid(lat) || !valid(lng)) return null;
    const nLat = Number(lat), nLng = Number(lng);
    if (Math.abs(nLat) > 90 || Math.abs(nLng) > 180) return null;
    if (Math.abs(nLat) < 1e-6 && Math.abs(nLng) < 1e-6) return null; // Reject 0,0
    return [nLat, nLng];
  }

  function buildGoogleMapsHref(stop) {
    if (stop.googleMapsUrl && /^https:\/\/www\.google\.com\/maps\//.test(stop.googleMapsUrl)) {
      return stop.googleMapsUrl;
    }
    const name = String(stop.place || stop.title || '').trim();
    const addr = String(stop.address || '').trim();
    const isUnverified = !addr || /^chưa xác minh/i.test(addr);
    if (stop.googlePlaceId) {
      const q = [name, isUnverified ? '' : addr].filter(Boolean).join(', ') || name;
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}&query_place_id=${encodeURIComponent(stop.googlePlaceId)}`;
    }
    if (Array.isArray(stop.point) && stop.point.length === 2) {
      return `https://www.google.com/maps/search/?api=1&query=${stop.point[0]},${stop.point[1]}`;
    }
    if (name && !isUnverified) {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${addr}`)}`;
    }
    return null;
  }

  function buildGoogleMapsDirectionsHref(stop) {
    if (stop.ferryRequired || stop.accessUnknown || !stop.point || !stop.routePoint) return null;
    const mode = {foot:'walking',bike:'bicycling',car:'driving',motorbike:'two-wheeler'}[stop.mapMode || stop.transportMode || 'car'];
    return mode ? 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(stop.routePoint.join(',')) + '&travelmode=' + mode : null;
  }

  function blockedPoint(a) {
    if (!a || a.showOnMap === false || a.show_on_map === false || a.approximate || a.unverifiedVenue) return true;
    const id = a.placeId || a.place_id || '';
    if (/^(spec|dest):/.test(id) || ['specialty','dac_san'].includes(a.type)) return true;
    if ([a.coord_status,a.coordStatus,a.locationStatus].some(s => s && !['verified','manual','admin_manual','google_verified','user'].includes(s))) return true;
    const lat = Number(a.lat ?? a.latitude), lng = Number(a.lng ?? a.longitude);
    if (lat === 21.0319 && lng === 105.8124 && /thien duong bao son/.test(normalizeProvinceKey(a.place || a.title))) return true;
    if (lat === 15.38091 && lng === 109.117459 && /dao be.*ly son/.test(normalizeProvinceKey(a.place || a.title))) return true;
    return (lat === 21.90088 && lng === 106.4649) || (lat === 21.3298 && lng === 105.11764);
  }

  // Intersection of OSM ways 238748731 and 834086585, not a parking claim.
  // https://www.openstreetmap.org/node/7786219653
  function catalogAccess(a) {
    if (blockedPoint(a) || a.accessPoint || a.access_point ||
        [a.coordStatus, a.coord_status, a.locationStatus].some(s => ['manual','user','admin_manual'].includes(s))) return null;
    const id = a.placeId || a.place_id;
    if (Number(a.lat ?? a.latitude) === 16.5658 && Number(a.lng ?? a.longitude) === 107.6194 &&
        (id === 'poi:19:att:12' || (!id && normalizeProvinceKey(a.place || a.title) === 'ru cha'))) {
      return [16.5563471, 107.6102013];
    }
    return null;
  }

  function verifiedAccess(a) {
    const entry = a.accessPoint || a.access_point;
    if (!entry) return catalogAccess(a);
    if (entry?.verified !== true || blockedPoint(entry) || blockedPoint(a)) return null;
    return coordinates(entry.lat, entry.lng);
  }

  function requiresFerry(a) {
    if (a.ferryRequired || a.ferry_required) return true;
    // Only match the island itself, never a hotel or restaurant on the island.
    return /^(?:dao |quan dao )?(ly son|phu quy|con dao|cu lao cham|nam du|co to|quan lan|bach long vi|phu quoc)$/.test(normalizeProvinceKey(a.place || a.title));
  }

  function needsAccess(a) {
    if (requiresFerry(a)) return true;
    if (verifiedAccess(a)) return false;
    return Boolean(a.accessUnknown || a.access_unknown ||
      ['poi:10:att:8','poi:30:att:0','poi:30:att:1','poi:30:att:12','poi:dongthap:trai-ran-dong-tam','poi:3:att:ext_2'].includes(a.placeId || a.place_id) ||
      /\b(tu san|nho que)\b|^(ho |dinh nui |thac |song )/.test(normalizeProvinceKey(a.place || a.title)));
  }

  function routingPoint(a) {
    if (blockedPoint(a) || needsAccess(a)) return null;
    return verifiedAccess(a) || coordinates(a.lat ?? a.latitude, a.lng ?? a.longitude);
  }

  function isExcludedFromMap(a) {
    if (!a || a.showOnMap === false || a.show_on_map === false || a.unverifiedVenue) return true;
    if (['specialty','dac_san'].includes(a.type) || /^spec:/.test(a.placeId || a.place_id) || optionalBreak(a)) return true;
    if (['food','an_uong','ca_phe','dining','restaurant','meal'].includes(a.type)) {
      return !(a.showOnMap === true && a.locationStatus === 'verified' && a.address &&
        /^(venue|gplace):/.test(a.placeId || a.place_id) && a.menuVerified === true);
    }
    return false;
  }

  function optionalBreak(a) {
    if (!a || a.isPinned || a.pinned || a.required || a.isRequired || a.mustVisit || a.fixedTime ||
        a.isIntercityTransit || a.ferryRequired || a.ferry_required || a.accessUnknown ||
        coordinates(a.lat ?? a.latitude, a.lng ?? a.longitude) || a.googlePlaceId || a.google_place_id ||
        /^(venue|gplace|poi):/.test(a.placeId || a.place_id || '')) return false;
    const name = normalizeProvinceKey(a.place || a.title);
    const flexible = a.optional === true || a.isOptional === true || /\b(tu chon|tu tuc|tu do|linh hoat)\b/.test(name);
    if (['food','an_uong','ca_phe','dining','restaurant','meal'].includes(a.type)) {
      return flexible || (a.unverifiedVenue === true && !a.isFamousVenue);
    }
    return ['rest','nghi_ngoi','break'].includes(a.type) && (flexible || !a.place);
  }

  // Timetabled services have their own terminals. Never label a road route as rail/air/ferry.
  function transferStops(day) {
    const terminals = [];
    for (const a of day.activities || []) {
      if (!a.isIntercityTransit && !['transport', 'di_chuyen'].includes(a.type)) continue;
      const mode = a.transportMode || detectModeFromText(a.transport);
      if (mode === 'plane' && a.flightInfo && !a.flightInfo.sameAirport) {
        const pair = [a.flightInfo.departure?.airport, a.flightInfo.arrival?.airport];
        if (pair.every(p => p?.name && /^[A-Z]{3}$/.test(p.iata) && coordinates(p.lat, p.lng))) {
          terminals.push({ label: 'Sân bay dự kiến', pair: pair.map(p => ({
            title: p.name + ' (' + p.iata + ')', point: coordinates(p.lat, p.lng)
          })) });
        }
      } else {
        const label = a.ferryRequired || a.ferry_required ? 'Bến tàu/phà' :
          { train: 'Ga tàu', bus: 'Bến xe' }[mode];
        const pair = [a.departureTerminal, a.arrivalTerminal];
        if (label && pair.every(p => p?.verified === true && p.name && !blockedPoint(p) && coordinates(p.lat, p.lng))) {
          terminals.push({ label, pair: pair.map(p => ({ title: p.name, point: coordinates(p.lat, p.lng) })) });
        }
      }
    }
    return terminals;
  }

  function mapDays(days, activeDayId) {
    return days.map((day, index) => {
      const activities = day.activities || [];
      const visibleActivities = activities.map((activity, index) => ({ activity, index }))
        .filter(({ activity }) => !isExcludedFromMap(activity));
      return {
        id: String(day.id ?? day.day ?? index + 1),
        number: day.day || index + 1,
        color: dayColors[index % dayColors.length],
        destinations: Array.isArray(day.destinations) ? day.destinations : [],
        transfers: transferStops(day),
        stops: visibleActivities.map(({ activity, index }, order) => ({
          optionalGap: order > 0 && activities.slice(visibleActivities[order - 1].index + 1, index).every(optionalBreak),
          accessLabel: catalogAccess(activity) ? 'Lối vào Rú Chá' : verifiedAccess(activity) ? 'Điểm tiếp cận đã xác minh' : '',
          id: String(activity.id ?? `${day.id ?? day.day ?? index + 1}:${order + 1}`),
          number: order + 1,
          type: activity.type || null,
          transport: activity.transport || null,
          transportMode: activity.transportMode || null,
          intercityFrom: activity.intercityFrom || null,
          intercityTo: activity.intercityTo || null,
          destinationName: activity.destination_name || activity.destinationName || null,
          title: activity.title || activity.activity || activity.place || 'Hoạt động',
          place: activity.place,
          ferryRequired: requiresFerry(activity),
          routePoint: routingPoint(activity),
          address: activity.address || 'Chưa xác minh địa chỉ cụ thể',
          googlePlaceId: activity.googlePlaceId || activity.google_place_id || null,
          googleMapsUrl: activity.googleMapsUrl || activity.google_maps_url || null,
          googleMapsDirectionsUrl: activity.googleMapsDirectionsUrl || activity.google_maps_directions_url || null,
          originalIndex: index,
          image: activity.image_url || activity.imageUrl,
          accessUnknown: needsAccess(activity),
          point: blockedPoint(activity) ? null : catalogAccess(activity) || coordinates(activity.lat ?? activity.latitude, activity.lng ?? activity.longitude)
        }))
      };
    }).filter(day => activeDayId === 'all' || day.id === String(activeDayId));
  }

  function normalizeProvinceKey(raw) {
    return String(raw || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd')
      .toLowerCase().replace(/^(?:tinh|thanh pho|tp\.?)\s+/, '').replace(/\s+/g, ' ').trim();
  }

  function detectModeFromText(raw) {
    const s = normalizeProvinceKey(raw);
    if (!s) return null;
    if (/\b(may bay|hang khong|flight|plane|san bay)\b/.test(s)) return 'plane';
    if (/\b(tau hoa|duong sat|train|ga tau)\b/.test(s)) return 'train';
    if (/\b(xe khach|limousine|bus)\b/.test(s)) return 'bus';
    if (/\b(xe may|motorbike)\b/.test(s)) return 'motorbike';
    if (/\b(xe dap|bike|bicycle)\b/.test(s)) return 'bike';
    if (/\b(di bo|walk|foot)\b/.test(s)) return 'foot';
    if (/\b(o to|taxi|grab|car)\b/.test(s)) return 'car';
    return null;
  }

  function resolveSegmentMode(day, from, to, distanceMeters, defaultMode, legTransports = []) {
    const dist = Number(distanceMeters) || 0;
    const isLongIntercity = dist >= 40000;
    const explicitMode = (stop => {
      if (!stop) return null;
      const m = modeAliases[stop.transportMode] || stop.transportMode;
      if (Object.hasOwn(routingModeLabels, m)) return m;
      if (['transport', 'di_chuyen'].includes(String(stop.type || '').toLowerCase())) {
        return detectModeFromText(`${stop.transport || ''} ${stop.title || ''} ${stop.place || ''}`);
      }
      return null;
    });

    if (isLongIntercity) {
      const mFrom = explicitMode(from);
      const mTo = explicitMode(to);
      if (['transport','di_chuyen'].includes(to.type) && ['plane','train'].includes(mTo)) return mTo;
      if (['transport','di_chuyen'].includes(from.type) && ['plane','train'].includes(mFrom)) return mFrom;
      if (Array.isArray(legTransports) && legTransports.length) {
        const fromProv = normalizeProvinceKey(from?.intercityFrom || from?.destinationName || day?.destinations?.[0] || '');
        const toProv = normalizeProvinceKey(to?.intercityTo || to?.destinationName || day?.destinations?.[day.destinations.length - 1] || '');
        const matchedLeg = legTransports.find(leg => {
          const lf = normalizeProvinceKey(leg.from);
          const lt = normalizeProvinceKey(leg.to);
          return (fromProv && toProv && lf === fromProv && lt === toProv) ||
            (toProv && lt === toProv && !fromProv);
        });
        if (matchedLeg?.mode) {
          const mm = modeAliases[matchedLeg.mode] || matchedLeg.mode;
          if (Object.hasOwn(routingModeLabels, mm)) return mm;
        }
      }
      if (['transport', 'di_chuyen'].includes(from.type) && mFrom) return mFrom;
    }

    if (['transport', 'di_chuyen'].includes(to.type) && explicitMode(to)) return explicitMode(to);
    return defaultMode || 'car';
  }

  function distanceBetween(a, b) {
    const radians = value => value * Math.PI / 180;
    const lat = Math.sin(radians(b[0] - a[0]) / 2);
    const lng = Math.sin(radians(b[1] - a[1]) / 2);
    const arc = lat ** 2 + Math.cos(radians(a[0])) * Math.cos(radians(b[0])) * lng ** 2;
    return 12742000 * Math.asin(Math.sqrt(Math.min(arc, 1)));
  }

  function distanceLabel(meters) {
    return meters < 1000 ? `${metric.format(Math.round(meters))} m` : `${metric.format(meters / 1000)} km`;
  }

  function durationLabel(seconds) {
    if (seconds < 60) return 'dưới 1 phút';
    const minutes = Math.round(seconds / 60);
    return ['khoảng', minutes >= 60 ? `${Math.floor(minutes / 60)} giờ` : '', minutes % 60 ? `${minutes % 60} phút` : '']
      .filter(Boolean).join(' ');
  }

  function prepareSegments(days, defaultMode = 'car', legTransports = []) {
    const runs = [];
    for (const day of days) {
      day.segments = [];
      for (const stop of day.stops) stop.mapMode = defaultMode;
      let run = null;
      for (let index = 1; index < day.stops.length; index++) {
        const from = day.stops[index - 1];
        const to = day.stops[index];
        const segment = { from, to, kind: 'missing' };
        day.segments.push(segment);
        segment.skipped = to.originalIndex > from.originalIndex + 1 && to.optionalGap;
        if (to.originalIndex !== from.originalIndex + 1 && !segment.skipped) {
          segment.kind = 'gap';
          run = null;
          continue;
        }
        if (from.ferryRequired || to.ferryRequired) {
          segment.kind = 'ferry';
          run = null;
          continue;
        }
        if (from.accessUnknown || to.accessUnknown) {
          segment.kind = 'access';
          run = null;
          continue;
        }
        if (from.routePoint && to.routePoint) {
          const distance = distanceBetween(from.routePoint, to.routePoint);
          if (distance === 0) segment.distance = 0;
          segment.kind = distance === 0 ? 'same' : 'pending';
          segment.requestedMode = resolveSegmentMode(day, from, to, distance, defaultMode, legTransports);
        }
        if (segment.kind !== 'pending') {
          run = null;
          continue;
        }
        const segRunMode = segment.requestedMode || defaultMode || 'car';
        if (!run || run.mode !== segRunMode || run.segments.length === 24) {
          run = { day, color: day.color, mode: segRunMode, segments: [], points: [from.routePoint] };
          runs.push(run);
        }
        run.segments.push(segment);
        run.points.push(to.routePoint);
      }
    }
    return runs;
  }

  const snapLimit = mode => mode === 'foot' ? 50 : 100;
  const validMetrics = leg => [leg?.distance, leg?.duration].every(v => Number.isFinite(v) && v > 0);

  function validateRoute(path, legs, points, mode, provider, waypoints) {
    if (!Array.isArray(path) || path.length < 2 || path.some(point => !point) ||
        !Array.isArray(legs) || legs.length !== points.length - 1 || !legs.every(validMetrics)) {
      return { kind: 'invalid' };
    }
    const limit = snapLimit(mode);
    const bad = new Set();
    function check(point, i) {
      if (!point || distanceBetween(point, points[i]) > limit) bad.add(i);
    }
    check(path[0], 0);
    check(path.at(-1), points.length - 1);
    if (provider === 'osrm' || provider === 'valhalla') {
      if (!Array.isArray(waypoints) || waypoints.length !== points.length) return { kind: 'invalid' };
      waypoints.forEach((w, i) => {
        if (!Number.isFinite(w?.distance) || w.distance < 0 || w.distance > limit) bad.add(i);
        check(coordinates(w?.location?.[1], w?.location?.[0]), i);
      });
    } else {
      legs.forEach((leg, i) => {
        check(coordinates(leg.start?.[0], leg.start?.[1]), i);
        check(coordinates(leg.end?.[0], leg.end?.[1]), i + 1);
      });
    }
    return bad.size ? { kind: 'offroad', bad } : { kind: 'routed', path, legs, provider };
  }

  // A nearby road alone is not evidence of access. Validate both the snapped
  // vehicle route and a separate pedestrian route to the original point.
  async function resolveAccess(path, legs, points, mode, provider, waypoints, signal) {
    const route = validateRoute(path, legs, points, mode, provider, waypoints);
    if (route.kind !== 'offroad' || mode === 'foot' || !waypoints || route.bad.size > 4) return route;
    const snapped = points.slice();
    const offsets = new Map();
    for (const i of route.bad) {
      const w = waypoints[i];
      const point = coordinates(w?.location?.[1], w?.location?.[0]);
      const offset = point && distanceBetween(point, points[i]);
      if (offset > 1000 || w?.distance > 1000) (route.far ||= new Set()).add(i);
      if (!(offset > 100 && offset <= 1000) || !(w.distance > 100 && w.distance <= 1000) ||
          Math.abs(offset - w.distance) > Math.max(5, offset * .03)) continue;
      snapped[i] = point;
      offsets.set(i, offset);
    }
    if (!offsets.size) return route;
    const checked = validateRoute(path, legs, snapped, mode, provider,
      waypoints.map((w, i) => offsets.has(i) ? { ...w, distance: 0 } : w));
    if (checked.kind !== 'routed') return route;
    const walks = new Map();
    for (const [i, offset] of offsets) {
      if (signal.aborted) return route;
      const walk = await requestRoute(routingUrls.foot, [snapped[i], points[i]], signal, 'foot', false);
      const leg = walk.legs?.[0];
      if (walk.kind !== 'routed' || leg.ferry || leg.distance < offset - 60 ||
          leg.distance > Math.min(2000, offset * 3) || distanceBetween(walk.path[0], snapped[i]) > 20) continue;
      walks.set(i, { ...leg, path: walk.path, long: offset > 300 });
      route.bad.delete(i);
    }
    if (route.bad.size) return route;
    checked.walks = [...walks.values()].map(w => w.path);
    checked.legs = legs.map((leg, i) => {
      const links = [walks.get(i), walks.get(i + 1)].filter(Boolean);
      if (!links.length) return leg;
      const walking = links.reduce((total, w) => total + w.distance, 0);
      return { ...leg, walking, longWalk: links.some(w => w.long),
        distance: leg.distance + walking,
        duration: leg.duration + links.reduce((total, w) => total + w.duration, 0) };
    });
    return checked;
  }

  function segmentNote(seg) {
    const notes = [];
    if (seg.skipped && ['routed','pending','same'].includes(seg.kind)) notes.push('Tuyến giữa hai ghim, chưa tính điểm dừng tự chọn.');
    if (seg.to.accessLabel || seg.from.accessLabel) notes.push(seg.to.accessLabel || seg.from.accessLabel);
    if (seg.walking) notes.push('Gồm ' + distanceLabel(seg.walking) + ' đi bộ. ' +
      (seg.longWalk ? 'Đoạn đi bộ dài, hãy kiểm tra lối vào và nơi đỗ xe.' : 'Cần kiểm tra điểm đón trả.'));
    if (seg.includesFerry) notes.push('Có chặng phà, cần kiểm tra giờ chạy và thời gian chờ.');
    return notes.join(' ');
  }

  async function requestDirectionsProxy(points, mode, signal) {
    if (!/^https?:$/.test(window.location?.protocol || '')) return null;
    const motorbike = mode === 'motorbike';
    try {
      const response = await fetch('/api/travel-data/directions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ points, mode }),
        signal: AbortSignal.any([signal, AbortSignal.timeout(motorbike ? 12500 : 5500)])
      });
      if (!response.ok) return null;
      const { data } = await response.json();
      if (data?.mode !== mode) return null;
      if (data.status !== 'ok') {
        return { kind: ['unsupported','noRoute','invalid'].includes(data.status) ? data.status : 'unavailable' };
      }
      if (!Array.isArray(data.path) || (motorbike && data.provider !== 'valhalla')) return null;
      const path = data.path.map(pair => coordinates(pair?.[0], pair?.[1]));
      return resolveAccess(path, data.legs, points, mode, motorbike ? 'valhalla' : 'google_directions', data.waypoints, signal);
    } catch {
      return null;
    }
  }

  async function requestRoute(base, points, signal, mode, useBackendProxy) {
    const waypoints = points.map(([lat, lng]) => `${lng},${lat}`).join(';');
    const url = mode === 'motorbike' ? '/api/travel-data/directions:' + waypoints :
      `${base.replace(/\/$/, '')}/${waypoints}?steps=true&geometries=geojson&overview=simplified&generate_hints=false`;
    const cacheKey = `${mode}:${useBackendProxy}:${url}`;
    const cached = routeCache.get(cacheKey);
    if (cached && cached.expires > Date.now()) return cached.route;
    function remember(route) {
      if (!signal.aborted && route.kind === 'routed') {
        if (routeCache.size >= 200) routeCache.delete(routeCache.keys().next().value);
        routeCache.set(cacheKey, { route, expires: Date.now() + 600000 });
      }
      return route;
    }

    const proxy = useBackendProxy && !signal.aborted && await requestDirectionsProxy(points, mode, signal);
    if (proxy?.kind === 'routed') return remember(proxy);
    if (mode === 'motorbike') return proxy || { kind: 'unavailable' };
    while (!signal.aborted && Date.now() < nextRequestAt) {
      await new Promise(resolve => setTimeout(resolve, nextRequestAt - Date.now()));
    }
    if (signal.aborted) return { kind: 'unavailable' };
    nextRequestAt = Date.now() + 1000;
    try {
      const response = await fetch(url, {
        signal: AbortSignal.any([signal, AbortSignal.timeout(8000)])
      });
      if (!response.ok && response.status !== 400) return { kind: 'unavailable' };
      const result = await response.json();
      if (['NoRoute', 'NoSegment'].includes(result.code)) return { kind: 'noRoute' };
      const route = result.code === 'Ok' && result.routes?.[0];
      if (!response.ok || route?.geometry?.type !== 'LineString' || !Array.isArray(route.geometry.coordinates)) {
        return { kind: 'invalid' };
      }
      const path = route.geometry.coordinates.map(pair => coordinates(pair?.[1], pair?.[0]));
      const legs = route.legs?.map(leg => ({
        distance: leg.distance, duration: leg.duration,
        ferry: leg.steps?.some(step => step.mode === 'ferry') || false
      }));
      return remember(await resolveAccess(path, legs, points, mode, 'osrm', result.waypoints, signal));
    } catch {
      return { kind: 'unavailable' };
    }
  }

  function routeMessage(kind, label) {
    switch (kind) {
      case 'pending': return `Đang tìm tuyến ${label.toLowerCase()}…`;
      case 'tooFar': return 'Điểm cách đường hơn 1 km. Hãy kiểm tra lại vị trí và lối vào.';
      case 'offroad': return 'Ghim cách xa đường phù hợp. Cần kiểm tra cổng vào hoặc bãi đỗ.';
      case 'access': return 'Chưa xác minh cổng vào hoặc bến đón. Ghim chỉ để nhận diện.';
      case 'noRoute': return `Chưa tìm được tuyến ${label.toLowerCase()} giữa hai điểm.`;
      case 'unsupported': {
        const hint = { 'Máy bay': 'Cần xác nhận sân bay và chuyến bay.',
          'Tàu hỏa': 'Cần xác nhận ga đi, ga đến và lịch tàu.',
          'Xe khách': 'Cần xác nhận bến và tuyến của nhà xe.' };
        return `${label} · ${hint[label] || 'Chưa có dữ liệu chỉ đường cho phương tiện này.'}`;
      }
      case 'gap': return 'Chưa tính chặng có hoạt động không ghim.';
      case 'ferry': return 'Kiểm tra bến và lịch tàu/phà trước khi đi.';
      case 'missing': return 'Thiếu vị trí của một hoặc cả hai hoạt động.';
      case 'same': return 'Cùng vị trí';
      default: return `Chưa tải được tuyến ${label.toLowerCase()}. Vui lòng thử lại.`;
    }
  }

  function create({ container, routes, onSelect = () => {}, onRoutesUpdated = () => {} }) {
    const leaflet = window.L;
    container.classList.add('travel-planner-map');
    routes.classList.add('travel-planner-routes');
    const status = node('p', '', 'planner-map-status');
    status.setAttribute('role', 'status');
    const sections = node('div', '', 'planner-map-route-days');
    routes.replaceChildren(status, sections);

    let days = [];
    let runs = [];
    let shape;
    let dayFilter;
    let transportMode = 'car';
    let legTransports = [];
    let routeVersion = 0;
    let viewport;
    let map;
    let tilesUnavailable = false;
    let mapUnavailable = false;
    let refreshOnShow = false;
    let markers;
    let lines;
    let controller;
    let selectedId;
    const markerById = new Map();

    function showStatus() {
      const messages = [];
      const stops = days.flatMap(day => day.stops);
      if (mapUnavailable) messages.push('Không tải được bản đồ. Bạn vẫn có thể xem và chỉnh sửa lịch trình.');
      else if (tilesUnavailable) messages.push('Không tải được bản đồ nền. Các điểm đã định vị vẫn hiển thị.');
      if (stops.every(stop => !stop.point)) messages.push('Chưa có điểm dừng đã định vị.');
      const message = messages.join(' ');
      if (status.textContent !== message) status.textContent = message;
      status.hidden = !message;
    }

    function ensureMap() {
      if (map || mapUnavailable || !container.clientWidth || !container.clientHeight) return;
      if (!leaflet) {
        mapUnavailable = true;
        return;
      }
      try {
        map = leaflet.map(container, { scrollWheelZoom: false });
        const tiles = leaflet.tileLayer(container.dataset.tileUrl || tileUrl, {
          maxZoom: 19,
          attribution: '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a> · <a href="https://www.openstreetmap.org/fixthemap">Báo lỗi bản đồ</a> · <a href="https://routing.openstreetmap.de/about.html">Định tuyến OSRM</a> · <a href="https://valhalla.github.io/valhalla/">Valhalla</a>'
        });
        let loaded = false;
        let failed = false;
        tiles.on('loading', () => { loaded = false; failed = false; });
        tiles.on('tileload', () => { loaded = true; });
        tiles.on('tileerror', () => { failed = true; });
        tiles.on('load', () => {
          tilesUnavailable = failed && !loaded;
          showStatus();
        });
        tiles.addTo(map);
        lines = leaflet.layerGroup().addTo(map);
        markers = leaflet.layerGroup().addTo(map);
      } catch {
        map?.remove();
        map = null;
        mapUnavailable = true;
      }
    }

    function renderRoutes() {
      const groups = days.map(day => {
        const group = node('section', '', 'planner-map-route-day');
        const color = node('span', '', 'planner-map-day-color');
        color.style.setProperty('--map-day-color', day.color);
        const heading = node('h3');
        heading.append(color, document.createTextNode(`Ngày ${day.number}`));
        group.append(heading);
        for (const transfer of day.transfers) {
          const note = node('p', transfer.label + ' · ');
          transfer.pair.forEach((stop, i) => {
            if (i) note.append(document.createTextNode(' → '));
            const link = node('a', stop.title, 'planner-map-gmaps-link');
            link.href = buildGoogleMapsHref(stop);
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            note.append(link);
          });
          group.append(note);
        }

        if (day.segments.length) {
          const list = node('ol', '', 'planner-map-legs');
          for (const seg of day.segments) {
            const { from, to, kind, distance, duration } = seg;
            const segMode = effectiveSegmentMode(seg);
            const modeLabel = routingModeLabels[segMode] || 'Ô tô';
            const leg = node('li');
            leg.append(node('span', `${from.number}. ${from.title} → ${to.number}. ${to.title}`));
            const detail = kind === 'routed'
              ? `${modeLabel} · ${distanceLabel(distance)} · ${durationLabel(duration)}`
              : routeMessage(kind, modeLabel);
            const small = node('small', [detail, segmentNote(seg)].filter(Boolean).join(' · '));
            if (kind === 'routed' && distance > FAR_THRESHOLD_METERS) {
              const warnSpan = document.createElement('span');
              warnSpan.innerHTML = ' · <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Xa (&gt; 20 km)';
              small.append(warnSpan);
            }
            leg.append(small);
            if (['unavailable','invalid','noRoute'].includes(kind)) {
              const retry = node('button', 'Thử lại', 'btn btn-secondary btn-sm');
              retry.type = 'button';
              retry.setAttribute('aria-label', `Thử lại chặng ${from.number} đến ${to.number}`);
              retry.addEventListener('click', () => retrySegment(seg, day));
              leg.append(retry);
            }
            if (['unavailable','invalid','noRoute','unsupported'].includes(kind)) {
              const href = buildGoogleMapsDirectionsHref({ ...to, mapMode: segMode });
              if (href && from.routePoint) {
                const link = node('a', 'Xem trên Google Maps ↗', 'planner-map-gmaps-link');
                link.href = href + '&origin=' + encodeURIComponent(from.routePoint.join(','));
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                leg.append(link);
              }
            }
            list.append(leg);
          }
          group.append(list);
        } else {
          group.append(node('p', day.stops.length ? 'Một hoạt động, chưa có chặng di chuyển.' : 'Chưa có hoạt động.'));
        }
        return group;
      });
      sections.replaceChildren(...groups);
    }

    function drawRoutes() {
      if (!lines) return;
      lines.clearLayers();
      for (const run of runs) {
        for (const path of run.walks || []) {
          leaflet.polyline(path, { color: '#166b52', weight: 3, dashArray: '3 5', interactive: false }).addTo(lines);
        }
        for (const path of run.paths || []) {
          leaflet.polyline(path, { color: run.color, weight: 4, interactive: false }).addTo(lines);
        }
      }
    }

    function select(id, options = {}) {
      const previous = markerById.get(selectedId)?.marker;
      selectedId = id == null ? null : String(id);
      const current = markerById.get(selectedId);
      previous?.getElement()?.classList.remove('is-selected');
      previous?.setZIndexOffset?.(0);
      if (!current) {
        map?.closePopup();
        return false;
      }
      current.marker.getElement()?.classList.add('is-selected');
      current.marker.setZIndexOffset?.(1000);
      if (current.stop?.point) {
        if (options.zoom && typeof map?.setView === 'function') {
          const currentZoom = typeof map.getZoom === 'function' ? Number(map.getZoom()) : 0;
          const targetZoom = Number.isFinite(currentZoom) && currentZoom >= 16 ? currentZoom : 16;
          try { map.setView(current.stop.point, targetZoom, { animate: false }); } catch {}
        } else if (typeof map?.panTo === 'function') {
          try { map.panTo(current.stop.point, { animate: false }); } catch {}
        }
      }
      current.open(current.stop);
      return true;
    }

    function drawMarkers() {
      if (!markers) return;
      map.closePopup();
      markers.clearLayers();
      markerById.clear();
      const groups = new Map();
      for (const day of days) {
        for (const stop of day.stops) {
          if (!stop.point) continue;
          const key = stop.point.join(',');
          if (!groups.has(key)) groups.set(key, []);
          groups.get(key).push({ ...stop, day });
        }
      }

      for (const group of groups.values()) {
        const chips = node('span', '', 'planner-map-marker-chips');
        for (const stop of group.slice(0, 3)) {
          const chip = node('span', String(stop.number), 'planner-map-marker-chip');
          chip.style.setProperty('--map-day-color', stop.day.color);
          chips.append(chip);
        }
        if (group.length > 3) chips.append(node('span', `+${group.length - 3}`, 'planner-map-marker-chip'));
        const width = group.length === 1 ? 32 : Math.min(group.length, 4) * 26 + 8;
        const title = group.length === 1 ? `Ngày ${group[0].day.number}, điểm ${group[0].number}: ${group[0].title}` : `${group.length} hoạt động cùng vị trí`;
        const marker = leaflet.marker(group[0].point, {
          title,
          icon: leaflet.divIcon({ html: chips, className: 'planner-map-marker', iconSize: [width, 32], iconAnchor: [width / 2, 16] })
        }).addTo(markers);
        marker.getElement()?.setAttribute('aria-label', title);
        let popup;
        let openedFor;

        function open(current, focusChoice = false) {
          if (popup && map.hasLayer(popup) && openedFor === current?.id) {
            if (focusChoice) popup.getElement().querySelector('button')?.focus();
            return;
          }
          const info = node('div', '', 'planner-map-popup');
          if (current) {
            info.append(node('strong', current.title));
            if (/^\/(?:images|uploads)\/[a-z0-9_./%-]+$/i.test(current.image || '')) {
              const img = node('img');
              img.src = current.image;
              img.alt = current.place || current.title;
              img.style.maxWidth = '100%';
              info.append(img);
            }
            if (current.accessLabel) info.append(node('small', current.accessLabel));
            if (current.accessUnknown) info.append(node('small','Chưa xác minh lối tiếp cận.'));
            if (current.day) info.append(node('small', `Ngày ${current.day.number} · Điểm dừng ${current.number}`, 'planner-map-popup-meta'));
            if (current.place && current.place !== current.title) info.append(node('div', current.place));
            info.append(node('div', current.address || 'Chưa xác minh địa chỉ cụ thể'));
            if (Array.isArray(current.point) && current.point.length === 2) {
              info.append(node('small', `Ghim tham khảo (${current.point[0].toFixed(5)}, ${current.point[1].toFixed(5)})`, 'planner-map-popup-coord'));
            }
            const dirHref = buildGoogleMapsDirectionsHref(current);
            if (dirHref) {
              const dirLink = node('a', 'Chỉ đường Google Maps ↗', 'planner-map-gmaps-link');
              dirLink.href = dirHref;
              dirLink.target = '_blank';
              dirLink.rel = 'noopener noreferrer';
              info.append(dirLink);
            }
            const gHref = buildGoogleMapsHref(current);
            if (gHref) {
              const gLink = node('a', 'Xem trên Google Maps ↗', 'planner-map-gmaps-link');
              gLink.href = gHref;
              gLink.target = '_blank';
              gLink.rel = 'noopener noreferrer';
              info.append(gLink);
            }
          }
          if (group.length > 1) {
            info.append(node('p', 'Hoạt động cùng vị trí'));
            for (const stop of group) {
              const choice = node('button', `Ngày ${stop.day.number} · ${stop.number}. ${stop.title}`, 'planner-map-popup-choice');
              choice.type = 'button';
              choice.setAttribute('aria-pressed', String(stop.id === current?.id));
              choice.addEventListener('click', () => {
                activate(stop);
                popup.getElement()?.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
              });
              info.append(choice);
            }
          }
          popup ??= leaflet.popup({ offset: [0, -16], maxHeight: 250, className: 'travel-planner-map-popup' }).setLatLng(group[0].point);
          openedFor = current?.id;
          popup.setContent(info).openOn(map);
          if (focusChoice) info.querySelector('button')?.focus();
        }

        function activate(stop) {
          select(stop.id);
          onSelect(stop.id, stop.day.id);
        }

        function activateMarker(focusChoice = false) {
          if (group.length === 1) activate(group[0]);
          else open(group.find(stop => stop.id === selectedId), focusChoice);
        }

        marker.on('click', () => activateMarker());
        marker.on('keypress', event => {
          if (event.originalEvent.key === 'Enter' || event.originalEvent.key === ' ') {
            event.originalEvent.preventDefault();
            activateMarker(true);
          }
        });
        for (const stop of group) markerById.set(stop.id, { marker, stop, open });
      }
    }

    function fitPoints(points) {
      if (!points.length) map.setView(vietnam, 5, { animate: false });
      else if (points.length === 1) map.setView(points[0], 15, { animate: false });
      else map.fitBounds(points, { padding: [25, 25], maxZoom: 15, animate: false });
    }

    function refreshMap(forceFit = false) {
      const initialized = Boolean(map);
      ensureMap();
      showStatus();
      if (!container.clientWidth || !container.clientHeight) {
        refreshOnShow = true;
        return;
      }
      refreshOnShow = false;
      if (!map) return;
      const points = [...new Map(days.flatMap(day => day.stops)
        .filter(stop => stop.point).map(stop => [stop.point.join(','), stop.point])).values()];
      const extent = JSON.stringify(points);
      if (initialized) map.invalidateSize({ pan: false });
      if (!initialized || extent !== viewport || forceFit) fitPoints(points);
      viewport = extent;
      drawMarkers();
      drawRoutes();
      if (selectedId != null) select(selectedId);
    }

    function effectiveSegmentMode(seg) {
      return seg.requestedMode || transportMode;
    }

    function emitRoutes(version) {
      if (version !== routeVersion) return;
      const legMap = new Map();
      for (const day of days) {
        for (const seg of day.segments || []) {
          legMap.set(`${seg.from.id}->${seg.to.id}`, {
            kind: seg.kind, note: segmentNote(seg), skipped: seg.skipped,
            message: seg.kind === 'routed' ? null : routeMessage(seg.kind, routingModeLabels[effectiveSegmentMode(seg)]),
            distanceMeters: seg.distance ?? null,
            durationSeconds: seg.duration ?? null,
            mode: effectiveSegmentMode(seg)
          });
        }
      }
      try { onRoutesUpdated(legMap, transportMode); } catch {}
    }

    function refreshRoutes(version) {
      if (version !== routeVersion) return;
      renderRoutes();
      drawRoutes();
      emitRoutes(version);
    }

    function lookup(points, mode, signal) {
      const custom = mode !== 'motorbike' && container.dataset.routingUrl;
      return requestRoute(custom || routingUrls[mode], points, signal, mode, !custom);
    }

    async function resolveRun(run, signal, version) {
      const { segments, points, mode } = run;
      const stale = () => signal.aborted || version !== routeVersion;
      if (stale()) return;
      if (!supportedMode(mode)) {
        for (const seg of segments) seg.kind = 'unsupported';
        refreshRoutes(version);
        return;
      }

      // Ranges are half-open segment indices. Each range needs one extra endpoint.
      const queue = [[0, segments.length]];
      let remaining = 9;
      run.paths = [];
      while (queue.length && remaining-- > 0) {
        const [start, end] = queue.shift();
        const result = await lookup(points.slice(start, end + 1), mode, signal);
        if (stale()) return;
        if (result.kind === 'routed') {
          run.paths.push(result.path);
          if (result.walks) (run.walks ||= []).push(...result.walks);
          result.legs.forEach(({ distance, duration, walking, longWalk, ferry }, i) => {
            Object.assign(segments[start + i], { kind: 'routed', distance, duration, walking, longWalk, includesFerry: ferry });
          });
        } else if (result.bad) {
          // A bad waypoint only invalidates edges touching it, never bridge the gap.
          let first = start;
          for (let i = start; i < end; i++) {
            if (!result.bad.has(i - start) && !result.bad.has(i - start + 1)) continue;
            segments[i].kind = result.far?.has(i - start) || result.far?.has(i - start + 1) ? 'tooFar' : 'offroad';
            if (first < i) queue.push([first, i]);
            first = i + 1;
          }
          if (first < end) queue.push([first, end]);
        } else if (end - start > 1 && ['noRoute', 'invalid'].includes(result.kind)) {
          const mid = Math.floor((start + end) / 2);
          queue.push([start, mid], [mid, end]);
        } else {
          for (let i = start; i < end; i++) segments[i].kind = result.kind;
          if (result.kind === 'unavailable') break;
        }
        if (queue.length) refreshRoutes(version);
      }
      for (const seg of segments) if (seg.kind === 'pending') seg.kind = 'unavailable';
      refreshRoutes(version);
    }

    function retrySegment(seg, day) {
      if (!days.includes(day) || seg.kind === 'pending') return;
      seg.kind = 'pending';
      const run = { color: day.color, mode: seg.requestedMode, segments: [seg],
        points: [seg.from.routePoint, seg.to.routePoint] };
      runs.push(run);
      refreshRoutes(routeVersion);
      return resolveRun(run, controller.signal, routeVersion).finally(() => {
        if (!run.paths?.length) runs = runs.filter(item => item !== run);
      });
    }

    async function loadRoutes(signal, version) {
      for (const run of runs.slice()) {
        if (signal.aborted) return;
        await resolveRun(run, signal, version);
      }
    }

    function update(planDays, activeDayId = 'all', nextMode = transportMode, options = {}) {
      const aliasedMode = modeAliases[nextMode] || nextMode;
      const normalizedMode = Object.hasOwn(routingModeLabels, aliasedMode) ? aliasedMode : 'car';
      const nextLegTransports = Array.isArray(options?.legTransports) ? options.legTransports : legTransports;
      const visible = mapDays(planDays, activeDayId);
      const nextShape = JSON.stringify([activeDayId, normalizedMode, nextLegTransports, visible]);
      if (shape === nextShape) return;
      controller?.abort();
      controller = new AbortController();
      const version = ++routeVersion;
      const filterChanged = dayFilter !== activeDayId;
      dayFilter = activeDayId;
      transportMode = normalizedMode;
      legTransports = nextLegTransports;
      shape = nextShape;
      days = visible;
      runs = prepareSegments(days, transportMode, legTransports);
      renderRoutes();
      refreshMap(filterChanged);
      emitRoutes(version);
      return loadRoutes(controller.signal, version);
    }

    // Haversine only chooses a candidate. Verify every displayed leg in both orders.
    async function compareDay(candidate, fitsSchedule) {
      const version = routeVersion;
      const signal = controller?.signal;
      const original = days.find(d => d.id === String(candidate.id));
      if (!original || !signal || !original.segments.length ||
          original.segments.some(s => s.includesFerry || !['same','routed'].includes(s.kind))) return null;
      const [trial] = mapDays([candidate], 'all');
      const groups = prepareSegments([trial], transportMode, legTransports);
      if (groups.length > 8 || trial.segments.length !== original.segments.length ||
          trial.segments.some((s, i) => {
            const before = original.segments[i];
            if (s.skipped !== before.skipped) return true;
            return !['pending','same'].includes(s.kind) || s.requestedMode !== before.requestedMode;
          })) return null;
      for (const group of groups) {
        if (!supportedMode(group.mode)) return null;
        const result = await lookup(group.points, group.mode, signal);
        if (signal.aborted || version !== routeVersion || result.kind !== 'routed' || result.legs.some(l => l.ferry)) return null;
        result.legs.forEach(({ distance, duration }, i) => {
          Object.assign(group.segments[i], { kind: 'routed', distance, duration });
        });
      }
      let savedMeters = 0;
      for (let i = 0; i < trial.segments.length; i++) {
        const segment = trial.segments[i];
        const j = segment.from.originalIndex, k = segment.to.originalIndex;
        if (!fitsSchedule(candidate.activities[j], candidate.activities[k], segment.duration || 0,
            candidate.activities.slice(j + 1, k))) return null;
        savedMeters += original.segments[i].distance - segment.distance;
      }
      return { savedMeters };
    }

    function fitAll() {
      if (!map) return;
      const points = [...new Map(days.flatMap(day => day.stops)
        .filter(stop => stop.point).map(stop => [stop.point.join(','), stop.point])).values()];
      fitPoints(points);
    }

    if (typeof ResizeObserver === 'function') {
      const resize = new ResizeObserver(([entry]) => {
        if (!entry.contentRect.width || !entry.contentRect.height) refreshOnShow = true;
        else if (refreshOnShow) refreshMap(true);
      });
      resize.observe(container);
    }

    return { update, compareDay, select, focusStop: id => select(id, { zoom: true }), fitAll, invalidateSize: () => refreshMap(true) };
  }

  return { create, blockedPoint, needsAccess, catalogAccess, routingPoint, isExcludedFromMap, colorForDay: index => dayColors[index % dayColors.length] };
})();
