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
  const markerSize = 32;
  const dayColors = ['#a51b52', '#146349', '#17569e', '#8b3d0f', '#6837a5', '#00616d', '#3c4e9b', '#4c590d'];
  const vietnam = [16.1, 108.1];
  const metric = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
  const routeCache = new Map();
  const inFlight = new WeakMap();
  const cooldowns = new Map();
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

  function entriesFor(a) {
    if (blockedPoint(a)) return [];
    if (!(a.placeId || a.place_id)) {
      // Older Rú Chá drafts had no identifier. Keep the exact name + pin guard.
      if (normalizeProvinceKey(a.place || a.title) !== 'ru cha') return [];
      return window.TravelAccess?.lookup({...a,placeId:'poi:19:att:12'}) || [];
    }
    return window.TravelAccess?.lookup(a) || [];
  }

  function catalogAccess(a) {
    return entriesFor(a)[0]?.point || null;
  }

  function requiresFerry(a) {
    if ([a.ferryRequired,a.ferry_required].some(v => [true,1,'1'].includes(v))) return true;
    // Only match the island itself, never a hotel or restaurant on the island.
    return /^(?:dao |quan dao )?(ly son|phu quy|con dao|cu lao cham|nam du|co to|quan lan|bach long vi|phu quoc)$/.test(normalizeProvinceKey(a.place || a.title));
  }

  function needsAccess(a) {
    if (requiresFerry(a)) return true;
    if (entriesFor(a).length) return true;
    return Boolean([a.accessUnknown,a.access_unknown].some(v => [true,1,'1'].includes(v)) ||
      a.accessPoint || a.access_point || a.accessPointIds?.length ||
      ['poi:10:att:8','poi:30:att:0','poi:30:att:1','poi:30:att:12','poi:dongthap:trai-ran-dong-tam','poi:3:att:ext_2'].includes(a.placeId || a.place_id) ||
      /\b(tu san|nho que)\b|^(ho |dinh nui |thac |song )/.test(normalizeProvinceKey(a.place || a.title)));
  }

  function routingPoint(a) {
    if (blockedPoint(a) || needsAccess(a)) return null;
    const pin = coordinates(a.lat ?? a.latitude, a.lng ?? a.longitude);
    return pin;
  }

  function isExcludedFromMap(a) {
    if (a?.isIntercityTransit) return true;
    if (a?.manualActivity) return !window.ManualSchedule.point(a);
    if (!a || a.showOnMap === false || a.show_on_map === false || a.unverifiedVenue) return true;
    if (['specialty','dac_san'].includes(a.type) || /^spec:/.test(a.placeId || a.place_id) || optionalBreak(a)) return true;
    if (['food','an_uong','ca_phe','dining','restaurant','meal'].includes(a.type)) {
      return !(a.showOnMap === true && a.locationStatus === 'verified' && a.address &&
        /^(venue|gplace):/.test(a.placeId || a.place_id) &&
        (a.menuVerified === true || /^venue:\d+:user:/.test(a.placeId || a.place_id)));
    }
    return false;
  }

  function optionalBreak(a) {
    if (!a || a.isPinned || a.pinned || a.required || a.isRequired || a.mustVisit || a.fixedTime ||
        a.isIntercityTransit || a.ferryRequired || a.ferry_required || a.accessUnknown || a.access_unknown ||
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
      if (a.manualActivity || a.isIntercityTransit || !['transport', 'di_chuyen'].includes(a.type)) continue;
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
      function gapName(order,index) {
        if (!order) return null;
        const stop = activities.slice(visibleActivities[order-1].index+1,index).find(a=>!optionalBreak(a));
        return stop ? stop.title || stop.place || stop.activity || 'Hoạt động chưa đặt tên' : null;
      }
      return {
        id: String(day.id ?? day.day ?? index + 1),
        number: day.day || index + 1,
        color: dayColors[index % dayColors.length],
        destinations: Array.isArray(day.destinations) ? day.destinations : [],
        transfers: transferStops(day),
        stops: visibleActivities.map(({ activity, index }, order) => ({
          gapName: gapName(order,index),
          entries: entriesFor(activity),
          suggestion: !blockedPoint(activity) && window.TravelAccess?.suggest(activity),
          choice: activity.accessChoice || {},
          id: String(activity.id ?? `${day.id ?? day.day ?? index + 1}:${order + 1}`),
          number: activity.manualNumber || order + 1,
          placeId: activity.placeId ?? activity.place_id ?? null,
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
          image: activity.imageUrl ?? activity.image_url,
          accessUnknown: needsAccess(activity),
          point: blockedPoint(activity) ? null : coordinates(activity.lat ?? activity.latitude, activity.lng ?? activity.longitude)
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
      day.routes = [];
      for (const stop of day.stops) stop.mapMode = defaultMode;
      let run = null;
      for (let index = 1; index < day.stops.length; index++) {
        const from = day.stops[index - 1];
        const to = day.stops[index];
        const segment = { from, to, kind: 'missing' };
        day.segments.push(segment);
        segment.skipped = to.originalIndex > from.originalIndex + 1 && !to.gapName;
        if (to.originalIndex !== from.originalIndex + 1 && !segment.skipped) {
          segment.kind = 'gap';
          run = null;
          continue;
        }
        if (from.point && to.point && (from.entries.length || to.entries.length)) {
          run = null;
          if (from.placeId && from.placeId === to.placeId && !distanceBetween(from.point,to.point)) {
            segment.kind = 'same';
            continue;
          }
          const mode = resolveSegmentMode(day,from,to,distanceBetween(from.point,to.point),defaultMode,legTransports);
          segment.requestedMode = mode;
          if (!supportedMode(mode)) { segment.kind = 'unsupported'; continue; }
          segment.options = [choices(from,'out',mode),choices(to,'in',mode)];
          segment.plans = accessPlans(segment,mode);
          if (!segment.plans.length) {
            segment.kind = 'access';
            segment.interruption = 'Chưa xác minh lối tiếp cận đúng chiều cho ' + modeName(mode).toLowerCase() + '.';
            continue;
          }
          segment.kind = 'pending';
          runs.push({day,mode,segments:[segment],access:true});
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
          to.mapMode = segment.requestedMode;
          if (index === 1) from.mapMode = segment.requestedMode;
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

  function choices(stop,direction,mode) {
    return stop.entries.filter(e => e.directions.includes(direction) && e.modes.includes(mode) &&
      (!stop.ferryRequired || e.type === 'pier'));
  }

  // The pin remains the destination. A reviewed approach only reaches a road,
  // whereas a gate requires a separate pedestrian leg to the original pin.
  function accessPlans(seg,mode) {
    const ends = [seg.from,seg.to].map((stop,i) => {
      const direction = i ? 'in' : 'out';
      const options = seg.options[i];
      const chosen = options.find(e=>e.id === stop.choice[direction]);
      const candidates = chosen ? [chosen] : options.slice();
      if (stop.routePoint || (!chosen && !stop.ferryRequired && options.some(e=>e.allowDirect === true))) {
        candidates.unshift(null);
      }
      return candidates.map(entry => {
        if (!entry) return {point:stop.point,links:[]};
        const links = [];
        let endpoint = entry.point;
        const service = entry.services[direction];
        if (entry.type === 'approach') {
          links.push({mode:'gap',reason:entry.gap});
          endpoint = null;
        } else if (entry.type === 'pier') {
          const shape = service?.geometry;
          links.push({mode:'ferry',service,shape,reason:shape ? null : 'Chưa xác minh tuyến tàu'});
          endpoint = service?.terminal.point;
        }
        if (endpoint && distanceBetween(endpoint,stop.point)) {
          links.push({mode:'foot',points:i ? [endpoint,stop.point] : [stop.point,endpoint],entry,direction});
        }
        // Reverse the sequence of operations only. Never reverse stored geometry.
        return {entry,point:entry.point,links:i ? links : links.reverse()};
      });
    });
    const plans = [];
    for (const start of ends[0]) for (const end of ends[1]) {
      const selected = [start.entry,end.entry].filter(Boolean);
      if (start.entry && end.entry && start.entry.id === end.entry.id) continue;
      const road = distanceBetween(start.point,end.point) ?
        [{mode,points:[start.point,end.point],road:true,ends:[start.entry,end.entry]}] : [];
      const pieces = [...start.links,...road,...end.links];
      if (pieces.length) plans.push({selected,pieces,direct:!selected.length});
    }
    return plans;
  }

  const retryable = kind => ['untried','unavailable','invalid','noRoute'].includes(kind);
  const modeName = mode => mode === 'ferry' ? 'Tàu/phà' : routingModeLabels[mode];
  function modesLabel(seg) {
    return seg.parts?.length ? [...new Set(seg.parts.map(p=>modeName(p.mode)))].join(' + ') : null;
  }

  function summarizePlan(plan) {
    const parts = plan.pieces.filter(p=>p.path);
    const missing = plan.pieces.filter(p=>!p.path);
    const kind = missing.length ? (parts.length ? 'partial' : missing.find(p=>p.kind)?.kind || 'access') : 'routed';
    const total = key => kind === 'routed' ? parts.reduce((n,p)=>n+p[key],0) : null;
    let interruption = '';
    if (missing.length) {
      const water = missing.find(p=>p.mode === 'ferry');
      const road = parts.find(p=>p.road);
      if (water && road) interruption = road.ends[1]?.type === 'pier' ? 'Đã có đường đến bến · ' : 'Đã có đường từ bến · ';
      else if (parts.length) interruption = 'Có một phần · ';
      interruption += [...new Set(missing.map(p=>p.reason))].join(' · ');
    }
    return {parts,kind,selected:plan.selected,interruption,canRetry:missing.some(p=>retryable(p.kind)),
      includesFerry:parts.some(p=>p.mode === 'ferry'),distance:total('distance'),duration:total('duration')};
  }

  // Prefer a complete route, then compare actual travel times only between complete alternatives.
  function betterPlan(best,next) {
    if (!best) return next;
    if (next.kind === 'routed') return best.kind !== 'routed' || next.duration < best.duration ? next : best;
    if (best.kind === 'routed') return best;
    return next.parts.length > best.parts.length ? next : best;
  }

  const snapLimit = mode => mode === 'foot' ? 50 : 100;
  const validMetrics = leg => [leg?.distance, leg?.duration].every(v => Number.isFinite(v) && v > 0);

  const geoPoint = pair => Array.isArray(pair) && pair.length === 2 ? coordinates(pair[1], pair[0]) : null;
  const appPoint = pair => Array.isArray(pair) && pair.length === 2 ? coordinates(pair[0], pair[1]) : null;

  // An overview can omit vertices. Check the ordered stops against the line,
  // but never use a projection as an inferred boundary between legs.
  function followsStops(path, stops, limit) {
    let cursor = 0;
    for (const point of stops.slice(1, -1)) {
      const scale = Math.cos(point[0] * Math.PI / 180);
      let found = false;
      for (let i = Math.floor(cursor); i < path.length - 1; i++) {
        const a = path[i], b = path[i + 1];
        const dx = (b[1] - a[1]) * scale, dy = b[0] - a[0];
        const projection = ((point[1] - a[1]) * scale * dx + (point[0] - a[0]) * dy) / (dx * dx + dy * dy || 1);
        const t = Math.max(0, cursor - i, Math.min(1, projection));
        if (distanceBetween(point, [a[0] + t * dy, a[1] + t * (b[1] - a[1])]) <= limit) {
          cursor = i + t;
          found = true;
          break;
        }
      }
      if (!found) return false;
    }
    return true;
  }

  function validateRoute(path, legs, points, mode, provider, waypoints) {
    if (!Array.isArray(path) || path.length < 2 || path.some(point => !point) ||
        !path.some(p => p[0] !== path[0][0] || p[1] !== path[0][1]) ||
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
      if (!Array.isArray(waypoints) || waypoints.length !== points.length ||
          waypoints.some(w => !geoPoint(w?.location) || !Number.isFinite(w.distance) || w.distance < 0)) {
        return { kind: 'invalid' };
      }
      waypoints.forEach((w, i) => {
        if (w.distance > limit) bad.add(i);
        check(geoPoint(w.location), i);
      });
    } else {
      legs.forEach((leg, i) => {
        check(appPoint(leg.start), i);
        check(appPoint(leg.end), i + 1);
      });
    }
    if (bad.size) return { kind: 'offroad', bad };
    if (!followsStops(path, points, limit)) return { kind: 'invalid' };
    return { kind: 'routed', path, legs, provider };
  }

  // A nearby road alone is not evidence of access. Check pedestrian links
  // independently, then re-query any surviving subrange of a partial overview.
  async function resolveAccess(path, legs, points, mode, provider, waypoints, signal, budget) {
    const route = validateRoute(path, legs, points, mode, provider, waypoints);
    if (route.kind !== 'offroad' || !waypoints) return route;
    const snapped = points.slice();
    const offsets = new Map();
    for (const i of route.bad) {
      const w = waypoints[i];
      const point = geoPoint(w.location);
      const offset = distanceBetween(point, points[i]);
      if (offset > 1000 || w.distance > 1000) (route.far ||= new Set()).add(i);
      if (mode === 'foot' || !(offset > 100 && offset <= 1000) || !(w.distance > 100 && w.distance <= 1000) ||
          Math.abs(offset - w.distance) > Math.max(5, offset * .03)) continue;
      snapped[i] = point;
      offsets.set(i, offset);
    }
    if (!offsets.size) return route;
    const checked = validateRoute(path, legs, snapped, mode, provider,
      waypoints.map((w, i) => offsets.has(i) ? { ...w, distance: 0 } : w));
    if (checked.kind === 'invalid') return route;
    const walks = new Map();
    route.badEdges = new Map();
    let walkPaused = false;
    for (const [i,offset] of offsets) {
      if (checked.bad?.has(i)) continue;
      const adjacent = [i-1,i+1].filter(j=>points[j] && !checked.bad?.has(j));
      for (const j of adjacent) {
        const incoming = j < i;
        const edge = Math.min(i,j);
        const pair = incoming ? [snapped[i],points[i]] : [points[i],snapped[i]];
        const walk = walkPaused ? {kind:'untried'} :
          await requestRoute(routingUrls.foot,pair,signal,'foot',false,budget);
        if (signal.aborted) return route;
        const leg = walk.legs?.[0];
        if (walk.kind !== 'routed' || leg.ferry || leg.distance < offset - 60 ||
            leg.distance > Math.min(2000,offset*3) ||
            distanceBetween(walk.path[incoming ? 0 : walk.path.length-1],snapped[i]) > 20) {
          if (['unavailable','untried'].includes(walk.kind)) {
            (route.walkIssues ||= new Map()).set(edge,walk.kind);
            walkPaused = true;
          }
          if (!route.badEdges.has(edge)) route.badEdges.set(edge,new Set());
          route.badEdges.get(edge).add(i);
          continue;
        }
        if (!walks.has(edge)) walks.set(edge,[]);
        walks.get(edge).push({...leg,path:walk.path,provider:walk.provider,long:offset>300});
      }
      if (adjacent.length) route.bad.delete(i);
    }
    if (route.bad.size || route.badEdges.size || checked.kind !== 'routed') return route;
    checked.walks = [...walks.values()].flat().map(w=>w.path);
    checked.legs = legs.map((leg,i)=>{
      const links = walks.get(i) || [];
      if (!links.length) return leg;
      const walking = links.reduce((total, w) => total + w.distance, 0);
      return { ...leg, links, walking, longWalk: links.some(w => w.long),
        distance: leg.distance + walking,
        duration: leg.duration + links.reduce((total, w) => total + w.duration, 0) };
    });
    return checked;
  }

  function segmentNote(seg) {
    const notes = [];
    if (seg.skipped && ['routed','pending','same','partial'].includes(seg.kind)) notes.push('Tuyến giữa hai ghim, chưa tính điểm dừng tự chọn.');
    if (seg.selected?.length) notes.push(seg.selected.map(e=>e.name).join(' · '));
    if (seg.walking) notes.push('Gồm ' + distanceLabel(seg.walking) + ' đi bộ. ' +
      (seg.longWalk ? 'Đoạn đi bộ dài, hãy kiểm tra lối vào và nơi đỗ xe.' : 'Cần kiểm tra điểm đón trả.'));
    if (seg.includesFerry) notes.push('Có tàu/phà, chưa tính thời gian chờ. Hãy kiểm tra giờ chạy và quy định chở xe.');
    return notes.join(' ');
  }

  function cachedRoute(key) {
    const entry = routeCache.get(key);
    if (entry?.expires > Date.now()) return entry;
    if (entry) routeCache.delete(key);
    return null;
  }

  function requestRoute(base, points, signal, mode, useBackendProxy, budget, key = JSON.stringify([base, mode, points]), strict = false) {
    if (signal.aborted) return { kind: 'untried' };
    const cached = cachedRoute(key);
    if (cached) return cached;
    if (!inFlight.has(signal)) inFlight.set(signal, new Map());
    const pending = inFlight.get(signal);
    if (pending.has(key)) return pending.get(key);
    if (budget.remaining <= 0) return { kind: 'untried' };
    budget.remaining--;
    const request = fetchRoute(base, points, signal, mode, useBackendProxy, budget, strict).then(route => {
      if (signal.aborted) return { kind: 'untried' };
      if (route.transient) budget.transient = true;
      if (route.kind === 'routed' && route.legs.some(l=>l.ferry)) {
        return {kind:route.legs.length > 1 ? 'invalid' : 'ferry'};
      }
      if (route.kind === 'routed') {
        if (routeCache.size >= 200) routeCache.delete(routeCache.keys().next().value);
        route.expires = Date.now() + 600000;
        routeCache.set(key, route);
      }
      return route;
    }).finally(() => pending.delete(key));
    pending.set(key, request);
    return request;
  }

  function providerError(response, source) {
    const retry = response.headers?.get?.('Retry-After');
    if (response.status === 429 || retry) {
      const until = retry && !/^\d+$/.test(retry) ? Date.parse(retry) : Date.now() + Number(retry || 60) * 1000;
      cooldowns.set(source, Number.isFinite(until) ? until : Date.now() + 60000);
    }
    return { kind: 'unavailable', transient: !retry && (response.status === 408 || response.status >= 500) };
  }

  async function requestDirectionsProxy(points, mode, signal, budget, strict) {
    if (!/^https?:$/.test(window.location?.protocol || '')) return null;
    const source = '/api/travel-data/directions:' + mode;
    if (cooldowns.get(source) > Date.now()) return { kind: 'untried' };
    const motorbike = mode === 'motorbike';
    try {
      const response = await fetch('/api/travel-data/directions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ points, mode }),
        signal: AbortSignal.any([signal, AbortSignal.timeout(motorbike ? 12500 : 5500)])
      });
      if (signal.aborted) return { kind: 'untried' };
      if (!response.ok) return providerError(response, source);
      const { data } = await response.json();
      if (signal.aborted) return { kind: 'untried' };
      if (data?.status === 'fallback_osrm') {
        return null;
      }
      if (data?.mode !== mode || (!motorbike && data?.status === 'ok' && data.provider && data.provider !== 'google_directions')) return {kind:'invalid'};
      if (data.status !== 'ok') {
        if (data.retryAfter > 0) cooldowns.set(source,Date.now()+data.retryAfter*1000);
        if (data.status === 'unavailable') return {kind:'unavailable',transient:!data.retryAfter};
        return { kind: ['unsupported','noRoute','invalid'].includes(data.status) ? data.status : 'unavailable' };
      }
      if (!Array.isArray(data.path) || (motorbike && data.provider !== 'valhalla')) return { kind: 'invalid' };
      if (motorbike) {
        if (strict) return validateRoute(data.path.map(appPoint),data.legs,points,mode,'valhalla',data.waypoints);
        return await resolveAccess(data.path.map(appPoint), data.legs, points, mode, 'valhalla', data.waypoints, signal, budget);
      }
      return validateRoute(data.path.map(appPoint), data.legs, points, mode, 'google_directions');
    } catch {
      return { kind: 'unavailable', transient:true };
    }
  }

  async function fetchRoute(base, points, signal, mode, useBackendProxy, budget, strict) {
    if (useBackendProxy && budget.fallbackMode !== mode) {
      const proxy = await requestDirectionsProxy(points, mode, signal, budget, strict);
      if (signal.aborted) return { kind: 'untried' };
      if (mode === 'motorbike') return proxy || { kind: 'unavailable' };
      if (proxy?.transient && routingUrls[mode]) budget.failedProxy = mode;
      if (proxy && ['routed','unavailable','untried','unsupported'].includes(proxy.kind)) return proxy;
      if (/^https?:$/.test(window.location?.protocol || '')) {
        if (!budget.remaining) return proxy || {kind:'untried'};
        budget.remaining--;
      }
    }
    if (mode === 'motorbike') return { kind: 'unavailable' };
    const waypoints = points.map(([lat, lng]) => `${lng},${lat}`).join(';');
    const url = `${base.replace(/\/$/, '')}/${waypoints}?steps=true&geometries=geojson&overview=simplified&generate_hints=false`;
    while (!signal.aborted && Date.now() < nextRequestAt) {
      await new Promise(resolve => setTimeout(resolve, nextRequestAt - Date.now()));
    }
    if (signal.aborted || cooldowns.get(base) > Date.now()) return { kind: 'untried' };
    nextRequestAt = Date.now() + 1000;
    try {
      const response = await fetch(url, {
        signal: AbortSignal.any([signal, AbortSignal.timeout(8000)])
      });
      if (signal.aborted) return { kind: 'untried' };
      if (!response.ok && response.status !== 400) return providerError(response, base);
      const result = await response.json();
      if (signal.aborted) return { kind: 'untried' };
      if (['NoRoute', 'NoSegment'].includes(result.code)) return { kind: 'noRoute' };
      const route = result.code === 'Ok' && result.routes?.[0];
      if (!response.ok || route?.geometry?.type !== 'LineString' || !Array.isArray(route.geometry.coordinates) ||
          !Array.isArray(route.legs)) return { kind: 'invalid' };
      const path = route.geometry.coordinates.map(geoPoint);
      const legs = route.legs.map(leg => ({
        distance: leg?.distance, duration: leg?.duration,
        ferry: leg?.steps?.some(step => step.mode === 'ferry') || false
      }));
      if (strict) return validateRoute(path,legs,points,mode,'osrm',result.waypoints);
      return await resolveAccess(path, legs, points, mode, 'osrm', result.waypoints, signal, budget);
    } catch {
      return { kind: 'unavailable', transient:true };
    }
  }

  function routeMessage(kind, label, seg) {
    const names = seg?.checkStops?.map(s => s.title).join(' và ');
    if (seg?.walkIssue && kind === 'unavailable') return `Chưa tải được đoạn đi bộ nối từ đường xe đến ${names}.`;
    if (seg?.interruption) return seg.interruption;
    switch (kind) {
      case 'pending': return `Đang tìm tuyến ${label.toLowerCase()}…`;
      case 'untried': return 'Chưa thử chặng này. Hãy thử lại sau ít phút.';
      case 'invalid': return 'Dữ liệu tuyến không đầy đủ hoặc không khớp với các điểm dừng.';
      case 'tooFar': return `${names} cách đường hơn 1 km. Hãy kiểm tra lại vị trí và lối vào.`;
      case 'offroad': return `${names} cách xa đường phù hợp. Cần kiểm tra cổng vào hoặc bãi đỗ.`;
      case 'access': {
        const stops = [seg.from, seg.to].filter(s => s.accessUnknown).map(s => s.title);
        return `Chưa xác minh cổng vào hoặc bến đón của ${stops.join(' và ')}. Ghim chỉ để nhận diện.`;
      }
      case 'noRoute': return `Chưa tìm được tuyến ${label.toLowerCase()} giữa hai điểm.`;
      case 'unsupported': {
        const hint = { 'Máy bay': 'Cần xác nhận sân bay và chuyến bay.',
          'Tàu hỏa': 'Cần xác nhận ga đi, ga đến và lịch tàu.',
          'Xe khách': 'Cần xác nhận bến và tuyến của nhà xe.' };
        return `${label} · ${hint[label] || 'Chưa có dữ liệu chỉ đường cho phương tiện này.'}`;
      }
      case 'gap': {
        const name = seg?.to?.gapName;
        return name ? 'Chưa nối tuyến vì “'+name+'” chưa có ghim. Hãy kiểm tra vị trí của hoạt động này.'
          : 'Chưa tính chặng có hoạt động không ghim.';
      }
      case 'ferry': return 'Kiểm tra bến và lịch tàu/phà trước khi đi.';
      case 'missing': return 'Thiếu vị trí của một hoặc cả hai hoạt động.';
      case 'same': return 'Cùng vị trí';
      default: return `Chưa tải được tuyến ${label.toLowerCase()}. Vui lòng thử lại.`;
    }
  }

  function create({ container, routes, onSelect = () => {}, onRoutesUpdated = () => {}, onAccessChange, onMatchPlace }) {
    const leaflet = window.L;
    container.classList.add('travel-planner-map');
    routes.classList.add('travel-planner-routes');
    const status = node('p', '', 'planner-map-status');
    status.setAttribute('role', 'status');
    const sections = node('div', '', 'planner-map-route-days');
    const legend = node('div','','planner-map-legend');
    routes.replaceChildren(status, sections, legend);

    let days = [];
    let runs = [];
    let shape;
    let dayFilter;
    let transportMode = 'car';
    let legTransports = [];
    let routeVersion = 0;
    let display;
    let map;
    let tilesUnavailable = false;
    let mapUnavailable = false;
    let fitPending = false;
    let fitting = false;
    let resizeFrame;
    let markers;
    let lines;
    let controller;
    let selectedId;
    let openStopId;
    const markerById = new Map();
    const routeLayers = new Map();
    const accessLayers = new Map();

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
        map = leaflet.map(container, { scrollWheelZoom: false, trackResize: typeof ResizeObserver !== 'function' });
        map.on?.('zoomend', () => { if (!fitting) drawMarkers(); });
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

    function viewButton(label, description, points) {
      const button = node('button', label, 'planner-map-view');
      button.type = 'button';
      button.setAttribute('aria-label', description);
      button.addEventListener('click', () => {
        fitPoints(points());
        container.scrollIntoView?.({ block: 'nearest' });
      });
      return button;
    }

    function evidenceLink(label,href) {
      const link = node('a',label + ' ↗','planner-map-gmaps-link');
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      return link;
    }

    function showParts(leg,seg,day) {
      for (const part of seg.parts || []) {
        const row = node('div','','planner-map-part');
        const label = modeName(part.mode);
        const icon = node('span',part.mode === 'ferry' ? '⚓' : '','planner-map-key ' + part.mode);
        icon.setAttribute('aria-hidden','true');
        row.append(icon,node('span',label + ' · ' + distanceLabel(part.distance) + ' · ' + durationLabel(part.duration)));
        if (seg.parts.length > 1) row.append(viewButton('Xem đoạn','Xem đoạn ' + label + ' · ' +
          seg.from.number + ' → ' + seg.to.number + ' · Ngày ' + day.number,()=>part.path));
        leg.append(row);
        if (part.shape) leg.append(evidenceLink('Hình tuyến · ' + part.shape.license,part.shape.source));
      }
      for (const [i,options] of (seg.options || []).entries()) {
        const stop = i ? seg.to : seg.from;
        const direction = i ? 'in' : 'out';
        const chosen = options.find(e=>seg.selected?.includes(e));
        if (chosen) {
          const service = chosen.services[direction];
          const refs = node('div','','planner-map-links');
          refs.append(evidenceLink(chosen.type === 'pier' ? 'Kiểm tra bến' : 'Xem vị trí',chosen.source));
          if (chosen.reference) refs.append(evidenceLink('Thông tin điểm đến',chosen.reference));
          if (service) {
            refs.append(node('span',service.vehicles.length ? 'Nhận ' + service.vehicles.map(modeName).join(', ') :
              'Chỉ chở khách. Phương tiện đường bộ dừng ở bến.'));
            refs.append(evidenceLink(service.terminal.name,service.terminal.source));
            refs.append(evidenceLink(service.schedule || 'Thông tin tuyến tàu',service.source));
          }
          leg.append(refs);
        }
        if (options.length > 1 && onAccessChange) {
          const label = node('label',i ? 'Chọn lối vào' : 'Chọn lối ra','planner-map-choice');
          const menu = node('select');
          const auto = node('option','Tự động');
          auto.value = '';
          menu.append(auto);
          for (const entry of options) {
            const opt = node('option',entry.name);
            opt.value = entry.id;
            opt.selected = stop.choice[direction] === opt.value;
            menu.append(opt);
          }
          menu.addEventListener('change',()=>onAccessChange(day.id,stop.id,direction,menu.value));
          label.append(menu);
          leg.append(label);
        }
      }
      if (seg.checking && seg.kind !== 'pending') leg.append(node('small','Đang kiểm tra các đoạn…'));
      if (['partial','access','ferry','offroad','tooFar','noRoute'].includes(seg.kind)) {
        for (const stop of seg.checkStops || [seg.to,seg.from]) {
          if (!stop.suggestion || !onMatchPlace) continue;
          const match = node('button','Dùng điểm danh mục · ' + stop.suggestion.legacyName,'planner-map-view');
          match.type = 'button';
          match.addEventListener('click',()=>onMatchPlace(day.id,stop.id));
          leg.append(match);
        }
        const report = node('button','Báo sai vị trí','planner-map-view');
        report.type = 'button';
        report.addEventListener('click',event=>{
          event.stopPropagation();
          const stop = seg.checkStops?.[0] || [seg.to,seg.from].find(s=>s.accessUnknown) || seg.to;
          if (window.openAccessReport) window.openAccessReport(stop.placeId);
          else report.textContent = 'Chưa tải được biểu mẫu hỗ trợ. Thử lại';
        });
        leg.append(report);
      }
    }

    function renderLegend() {
      const keys = new Set();
      for (const day of days) for (const {route,first} of day.routes) {
        if (route.parts) for (const p of route.parts) keys.add(p.mode);
        else keys.add(effectiveSegmentMode(first));
        if (route.walks?.length) keys.add('foot');
      }
      const labels = [];
      for (const [key,label] of [['road','Đường xe theo ngày'],['foot','Đi bộ'],['ferry','Tàu/phà']]) {
        if (key === 'road' ? ![...keys].some(m=>!['foot','ferry'].includes(m)) : !keys.has(key)) continue;
        const item = node('span');
        item.append(node('span',key === 'ferry' ? '⚓' : '','planner-map-key ' + key),node('span',label));
        labels.push(item);
      }
      legend.replaceChildren(...labels);
      legend.hidden = !labels.length;
    }

    function renderRoutes() {
      renderLegend();
      const groups = days.map(day => {
        const group = node('section', '', 'planner-map-route-day');
        const color = node('span', '', 'planner-map-day-color');
        color.style.setProperty('--map-day-color', day.color);
        const heading = node('h3');
        group.style.setProperty('--map-day-color', day.color);
        heading.append(color, node('span', `Ngày ${day.number}`));
        const total = day.segments.length;
        const count = (...kinds) => day.segments.filter(seg => kinds.includes(seg.kind)).length;
        const confirmed = count('routed');
        const partial = count('partial');
        const missing = total - confirmed - partial - count('pending','same');
        if (total) {
          const summary = [confirmed + '/' + total + ' chặng đủ tuyến'];
          if (partial) summary.push(partial + ' có một phần');
          if (missing) summary.push(missing + ' chưa có tuyến');
          heading.append(node('span',summary.join(' · '),'planner-map-count'));
        }
        if (confirmed || partial) heading.append(viewButton('Xem tuyến', 'Xem tuyến Ngày ' + day.number, () => boundsPoints([day])));
        const reasons = [];
        for (const [kinds, reason] of [
          [['offroad','access'],'cần kiểm tra lối vào'], [['tooFar'],'cách đường hơn 1 km'],
          [['ferry'],'cần kiểm tra tàu/phà'], [['unavailable'],'chưa tải được'], [['untried'],'chưa thử'],
          [['invalid'],'có dữ liệu không hợp lệ'], [['noRoute'],'chưa tìm thấy đường'],
          [['missing','gap'],'thiếu điểm dừng'], [['unsupported'],'chưa hỗ trợ chỉ đường'],
          [['same'],'trùng vị trí'], [['pending'],'đang tìm đường']
        ]) {
          const n = count(...kinds);
          if (n) reasons.push(`${n} chặng ${reason}`);
        }
        if (reasons.length) heading.append(node('span', reasons.join(', '), 'planner-map-reasons'));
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

        for (const note of day.manualNotes || []) {
          group.append(node('p',note.text,'planner-muted'));
          if (note.retry) {
            const button = node('button','Thử tính lại tuyến','btn btn-secondary btn-sm');
            button.type = 'button';
            button.setAttribute('aria-label','Thử tính lại tuyến ' + note.label);
            const wait = note.retryAt-Date.now();
            if (wait > 0) {
              button.disabled = true;
              window.setTimeout(()=>{ button.disabled=false; }, wait);
            }
            button.addEventListener('click',note.retry);
            group.append(button);
          }
        }
        if (day.segments.length) {
          const list = node('ol', '', 'planner-map-legs');
          for (const seg of day.segments) {
            const { from, to, kind, distance, duration } = seg;
            const segMode = effectiveSegmentMode(seg);
            const modeLabel = modesLabel(seg) || routingModeLabels[segMode] || 'Ô tô';
            const leg = node('li');
            leg.append(node('span', `${from.number}. ${from.title} → ${to.number}. ${to.title}`));
            const detail = kind === 'routed'
              ? `${modeLabel} · ${distanceLabel(distance)} · ${durationLabel(duration)}`
              : routeMessage(kind, modeLabel, seg);
            const small = node('small', seg.selected?.length ? detail : [detail, segmentNote(seg)].filter(Boolean).join(' · '));
            if (seg.selected?.length) {
              leg.className = 'has-access';
              leg.append(node('strong',segmentNote(seg),'planner-map-access-name'));
            }
            if (kind === 'routed' && distance > FAR_THRESHOLD_METERS) {
              const warnSpan = document.createElement('span');
              warnSpan.innerHTML = ' · <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Xa (&gt; 20 km)';
              small.append(warnSpan);
            }
            leg.append(small);
            showParts(leg,seg,day);
            const chunk = day.routes.find(r => r.first === seg);
            if (chunk && (confirmed < total || day.routes.length > 1 || seg.plans)) {
              const label = kind === 'partial' ? 'Xem đoạn đã có' : `Xem tuyến từ điểm ${seg.from.number} đến ${chunk.last.to.number}`;
              const description = kind === 'partial' ? label + ' · ' + seg.from.number + ' → ' + seg.to.number : label;
              leg.append(viewButton(label, description + ' · Ngày ' + day.number, () => routePoints(chunk.route)));
            }
            if (!seg.checking && (seg.canRetry || retryable(kind))) {
              const retry = node('button', 'Thử lại', 'btn btn-secondary btn-sm');
              retry.type = 'button';
              retry.setAttribute('aria-label', `Thử lại chặng ${from.number} đến ${to.number}`);
              retry.addEventListener('click', () => retrySegment(seg, day));
              leg.append(retry);
            }
            if (['untried','unavailable','invalid','noRoute','unsupported'].includes(kind)) {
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
        } else if (!day.manualNotes?.length) {
          group.append(node('p', day.stops.length ? 'Một hoạt động, chưa có chặng di chuyển.' : 'Chưa có hoạt động.'));
        }
        return group;
      });
      sections.replaceChildren(...groups);
    }

    function accessMarkers(seg) {
      const markers = [];
      for (const [i,choices] of (seg.options || []).entries()) {
        const entry = choices.find(e=>seg.selected?.includes(e)) || (choices.length === 1 && choices[0]);
        if (!entry) continue;
        markers.push(entry);
        const terminal = entry.services[i ? 'in' : 'out']?.terminal;
        if (terminal) markers.push(terminal);
      }
      for (const part of seg.parts || []) if (part.mode === 'ferry') {
        markers.push({id:part.service.line,name:'Tàu/phà',type:'ferry',point:part.path[Math.floor(part.path.length/2)]});
      }
      return markers;
    }

    function drawRoutes() {
      if (!lines) return;
      const wanted = new Map(), pins = new Map();
      for (const day of days) {
        function addPath(path,mode) {
          const style = {color:day.color,weight:4};
          if (mode === 'foot') Object.assign(style,{weight:3,dashArray:'4 6'});
          if (mode === 'ferry') Object.assign(style,{color:'#0077cd',weight:5});
          wanted.set(path,style);
        }
        for (const { route,first } of day.routes) {
          if (route.parts) for (const p of route.parts) addPath(p.path,p.mode);
          else addPath(route.path,effectiveSegmentMode(first));
          for (const path of route.walks || []) addPath(path,'foot');
        }
        for (const seg of day.segments) for (const pin of accessMarkers(seg)) {
          pins.set(JSON.stringify([pin.id,pin.point,pin.name,day.color]),{pin,color:day.color});
        }
      }
      for (const [key,layer] of accessLayers) if (!pins.has(key)) {
        lines.removeLayer(layer);
        accessLayers.delete(key);
      }
      if (leaflet.circleMarker) for (const [key,{pin,color}] of pins) {
        if (accessLayers.has(key)) continue;
        const ship = pin.type === 'ferry';
        const layer = ship ? leaflet.marker(pin.point,{
          title:'Tàu/phà',icon:leaflet.divIcon({html:node('span','⚓'),className:'planner-map-ship',iconSize:[24,24]})
        }) : leaflet.circleMarker(pin.point,{radius:6,weight:3,color,fillColor:'#fff',fillOpacity:1});
        layer.bindTooltip(node('span',pin.name)).addTo(lines);
        accessLayers.set(key,layer);
      }
      for (const [path, entry] of routeLayers) {
        if (wanted.get(path)?.color === entry.color) continue;
        lines.removeLayer(entry.layer);
        routeLayers.delete(path);
      }
      for (const [path, style] of wanted) {
        if (routeLayers.has(path)) continue;
        const layer = leaflet.polyline(path, { ...style, interactive: false }).addTo(lines);
        routeLayers.set(path, { layer, color: style.color });
      }
    }

    function select(id, options = {}) {
      if ((!map || fitPending) && container.clientWidth) refreshMap();
      const previous = markerById.get(selectedId)?.marker;
      selectedId = id == null ? null : String(id);
      let current = markerById.get(selectedId);
      previous?.getElement()?.classList.remove('is-selected');
      previous?.setZIndexOffset?.(0);
      if (!current) {
        map?.closePopup();
        return false;
      }
      if (current.stop?.point) {
        if (options.zoom && typeof map?.setView === 'function') {
          const currentZoom = typeof map.getZoom === 'function' ? Number(map.getZoom()) : 0;
          const targetZoom = Number.isFinite(currentZoom) && currentZoom >= 16 ? currentZoom : 16;
          try { map.setView(current.stop.point, targetZoom, { animate: false }); } catch {}
        } else if (typeof map?.panTo === 'function') {
          try { map.panTo(current.stop.point, { animate: false }); } catch {}
        }
      }
      current = markerById.get(selectedId);
      current.marker.getElement()?.classList.add('is-selected');
      current.marker.setZIndexOffset?.(1000);
      current.open(current.stop);
      return true;
    }

    function drawMarkers(preservePopup = false) {
      if (!markers) return;
      const reopen = preservePopup ? openStopId : null;
      openStopId = null;
      map.closePopup();
      markers.clearLayers();
      markerById.clear();
      const groups = [];
      for (const day of days) {
        for (const stop of day.stops) {
          if (!stop.point) continue;
          const pixel = map.latLngToLayerPoint?.(stop.point);
          // Match the diameter of a normal numbered marker in screen space.
          const neighbor = groups.find(g => pixel ? pixel.distanceTo(g.pixel) < markerSize :
            g.stops[0].point.join(',') === stop.point.join(','));
          const item = { ...stop, day, pixel };
          if (neighbor) neighbor.stops.push(item);
          else groups.push({ pixel, stops: [item] });
        }
      }

      for (const { stops: group } of groups) {
        const nearby = group.some(s => s.point.join(',') !== group[0].point.join(','));
        const anchor = nearby ? group.reduce((top, s) => s.pixel.y < top.pixel.y ? s : top) : group[0];
        const groupLabel = nearby ? 'Hoạt động gần nhau' : 'Hoạt động cùng vị trí';
        if (nearby) {
          for (const stop of group) {
            const dot = node('span', '', 'planner-map-position');
            dot.style.setProperty('--map-day-color', stop.day.color);
            leaflet.marker(stop.point, {
              keyboard: false, interactive: false,
              icon: leaflet.divIcon({ html: dot, className: 'planner-map-dot', iconSize: [6,6] })
            }).addTo(markers);
          }
        }
        const chips = node('span', '', 'planner-map-marker-chips');
        for (const stop of group.slice(0, 3)) {
          const icon = typeof PlannerModel!=='undefined' && PlannerModel.activityIcon?.(stop.type);
          const chip = node('span', icon?'':String(stop.number), 'planner-map-marker-chip');
          if (icon) chip.append(node('i','','fa-solid '+icon));
          chip.style.setProperty('--map-day-color', stop.day.color);
          chips.append(chip);
        }
        if (group.length > 3) chips.append(node('span', `+${group.length - 3}`, 'planner-map-marker-chip'));
        const compact = group.length === 1 && anchor.pixel &&
          groups.some(g => g.pixel !== anchor.pixel && anchor.pixel.distanceTo(g.pixel) < markerSize * 2);
        const width = group.length === 1 ? markerSize : Math.min(group.length, 4) * (nearby ? 22 : 26) + 8;
        const anchorY = nearby ? markerSize + 4 : markerSize / 2;
        const title = group.length === 1 ? `Ngày ${group[0].day.number}, điểm ${group[0].number}: ${group[0].title}` :
          group.length + ' ' + groupLabel.toLowerCase();
        const marker = leaflet.marker(anchor.point, {
          title,
          icon: leaflet.divIcon({ html: chips, className: 'planner-map-marker' + (nearby ? ' is-cluster' : compact ? ' is-compact' : ''),
            iconSize: [width, markerSize], iconAnchor: [width / 2, anchorY] })
        }).addTo(markers);
        marker.getElement()?.setAttribute('aria-label', title);
        let popup;
        let openedFor;

        function open(current, focusChoice = false, passive = false) {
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
            if (current.entries.length) info.append(node('small','Ghim địa danh. Xem các điểm tiếp cận bên dưới bản đồ.'));
            else if (current.ferryRequired) info.append(node('small', routeMessage('ferry')));
            else if (current.accessUnknown) info.append(node('small','Chưa xác minh lối tiếp cận.'));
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
            info.append(node('p', groupLabel));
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
          if (!popup) {
            popup = leaflet.popup({ offset: [0, -anchorY], autoPan: !passive, maxHeight: 250, className: 'travel-planner-map-popup' });
            popup.on?.('remove', () => { openStopId = null; });
          }
          popup.setLatLng(current?.point || anchor.point);
          openedFor = current?.id;
          popup.setContent(info).openOn(map);
          openStopId = current?.id;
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
      const selected = markerById.get(selectedId)?.marker;
      selected?.getElement()?.classList.add('is-selected');
      selected?.setZIndexOffset?.(1000);
      const prior = markerById.get(reopen);
      if (prior) prior.open(prior.stop, false, true);
    }

    function routePoints(route) {
      return route.parts ? route.parts.flatMap(p=>p.path) : route.path.concat(...(route.walks || []));
    }

    function boundsPoints(scope) {
      const all = scope.flatMap(day => [
        ...day.stops.map(stop => stop.point),
        ...day.segments.flatMap(seg => accessMarkers(seg).map(m=>m.point)),
        ...day.routes.flatMap(entry => routePoints(entry.route))
      ]);
      return [...new Map(all.filter(Boolean).map(point => [point.join(','), point])).values()];
    }

    function fitPoints(points) {
      if (!map || !container.clientWidth || !container.clientHeight) return;
      fitting = true;
      try {
        map.closePopup();
        if (!points.length) map.setView(vietnam, 5, { animate: false });
        else if (points.length === 1) map.setView(points[0], 15, { animate: false });
        else map.fitBounds(points, { padding: [48, 44], maxZoom: map.getMaxZoom?.() || 18, animate: false });
      } finally {
        fitting = false;
      }
      drawMarkers();
    }

    function refreshMap() {
      const initialized = Boolean(map);
      ensureMap();
      showStatus();
      if (!map) return;
      if (container.clientWidth && container.clientHeight && (!initialized || fitPending)) {
        if (initialized) map.invalidateSize({ animate: false });
        fitPending = false;
        fitPoints(boundsPoints(days));
      } else if (initialized) drawMarkers();
      drawRoutes();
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
            parts:seg.parts, checking:!!seg.checking, modeLabel:modesLabel(seg),
            message: seg.kind === 'routed' ? null : routeMessage(seg.kind, routingModeLabels[effectiveSegmentMode(seg)], seg),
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

    function sourceFor(mode) {
      return mode === 'motorbike' ? null : container.dataset.routingUrl || null;
    }

    function stopKey(stop) {
      return [stop.id, stop.placeId, stop.point, stop.routePoint, stop.entries, stop.choice, stop.ferryRequired, stop.accessUnknown];
    }

    function groupKey(run, start, end) {
      return JSON.stringify([run.mode, sourceFor(run.mode),
        stopKey(run.segments[start].from),
        run.segments.slice(start, end).map(s => [stopKey(s.to), s.skipped])]);
    }

    function lookup(run, start, end, signal, budget) {
      const custom = sourceFor(run.mode);
      return requestRoute(custom || routingUrls[run.mode], run.points.slice(start, end + 1), signal,
        run.mode, !custom, budget, groupKey(run, start, end));
    }

    // Cache individual provider legs. A change in the ferry record doesn't
    // invalidate an unchanged road to the same pier, and vice versa.
    function accessRequest(seg,part,signal,budget) {
      const {points,mode} = part;
      const custom = !part.road && mode === 'foot' ? null : sourceFor(mode);
      const source = custom || routingUrls[mode];
      const ref = e => e && [e.id,e.type,e.placeId,e.version,e.source,e.checkedAt,e.point,e.modes,e.directions];
      const stops = part.road ? [seg.from,seg.to] : [part.direction === 'in' ? seg.to : seg.from];
      const key = JSON.stringify(['access-v1',mode,source,points,seg.skipped,part.direction,
        stops.map(s=>[s.id,s.placeId,s.point]),part.road ? part.ends.map(ref) : [ref(part.entry),ref(part.entry.services[part.direction]?.terminal)]]);
      if (!signal) return cachedRoute(key);
      return requestRoute(source,points,signal,mode,!custom,budget,key,true);
    }

    function resolvePart(part,result) {
      if (part.mode === 'gap') return part;
      if (part.mode === 'ferry') return part.shape ?
        {...part,...part.shape,provider:part.shape.source} : part;
      if (result?.kind === 'routed' && !result.legs[0].ferry) {
        return {...part,...result.legs[0],path:result.path,provider:result.provider,expires:result.expires};
      }
      const kind = result?.kind === 'routed' ? 'ferry' : result?.kind || 'untried';
      const reason = kind === 'offroad' ? 'Điểm tiếp cận cách đường quá xa.' :
        routeMessage(kind,modeName(part.mode));
      return {...part,kind,reason:modeName(part.mode) + ' · ' + reason};
    }

    function applyPlan(run,best) {
      const first = run.segments[0];
      Object.assign(first,best);
      run.day.routes = run.day.routes.filter(r=>r.first !== first);
      if (best.parts.length) {
        const expires = Math.min(...best.parts.map(p=>p.expires || Infinity));
        run.day.routes.push({first,last:first,route:{parts:best.parts,expires}});
      }
    }

    function restoreAccess(run) {
      const seg = run.segments[0];
      let best, unresolved = false;
      for (const plan of seg.plans) {
        const pieces = plan.pieces.map(p=>resolvePart(p,p.points && accessRequest(seg,p)));
        if (pieces.some(p=>p.kind === 'untried')) unresolved = true;
        best = betterPlan(best,summarizePlan({...plan,pieces}));
        if (plan.direct && best.kind === 'routed') break;
      }
      if (best.parts.length || !unresolved) applyPlan(run,best);
      if (unresolved) {
        seg.checking = true;
        if (seg.parts?.length && seg.kind === 'partial') seg.interruption = 'Đang kiểm tra các đoạn còn lại…';
        seg.canRetry = false;
      }
      run.queue = unresolved ? [[0,1]] : [];
    }

    async function resolvePlan(run,signal,version,budget) {
      const seg = run.segments[0];
      let best;
      const paused = new Set();
      const seen = new Map();
      for (const plan of seg.plans) {
        const pieces = [];
        for (const part of plan.pieces) {
          let result;
          if (part.points) {
            const key = JSON.stringify([part.mode,part.points,part.entry?.id,part.ends?.map(e=>e?.id)]);
            if (seen.has(key)) result = seen.get(key);
            else {
              result = await accessRequest(seg,part,paused.has(part.mode) ? null : signal,budget);
              if (signal.aborted || routeVersion !== version) return;
              seen.set(key,result);
              if (['unavailable','untried'].includes(result?.kind)) paused.add(part.mode);
            }
          }
          pieces.push(resolvePart(part,result));
        }
        best = betterPlan(best,summarizePlan({...plan,pieces}));
        if (plan.direct && best.kind === 'routed') break;
      }
      seg.checking = false;
      applyPlan(run,best);
      refreshRoutes(version);
    }

    function confirmRange(run, start, route) {
      const first = run.segments[start], last = run.segments[start + route.legs.length - 1];
      run.day.routes.push({ first, last, route });
      route.legs.forEach(({ distance, duration, walking, longWalk, ferry }, i) => {
        Object.assign(run.segments[start + i], { kind: 'routed', distance, duration, walking, longWalk, includesFerry: ferry });
      });
    }

    // Only an entire cached overview can be restored. Keep its exact ordered
    // stops together and queue the uncovered ranges on either side.
    function restoreRun(run) {
      if (run.access) return restoreAccess(run);
      const queue = [];
      let first = 0;
      for (let start = 0; start < run.segments.length; start++) {
        for (let end = run.segments.length; end > start; end--) {
          const route = cachedRoute(groupKey(run, start, end));
          if (!route) continue;
          if (first < start) queue.push([first, start]);
          confirmRange(run, start, route);
          first = end;
          start = end - 1;
          break;
        }
      }
      if (first < run.segments.length) queue.push([first, run.segments.length]);
      run.queue = queue;
    }

    // Retry a failed range once, after rendering the rest. Reuse its remaining
    // budget and cancel if the itinerary changed or a user retried a single leg.
    function scheduleRecovery(run, start, end, signal, version, budget) {
      if (!budget.transient || !budget.remaining || run.retry || signal.aborted ||
          version !== routeVersion || window.navigator?.onLine === false) return;
      const affected = run.segments.slice(start,end);
      const token = {};
      for (const seg of affected) seg.recovery = token;
      const timer = window.setTimeout(() => {
        signal.removeEventListener('abort',cancel);
        if (signal.aborted || version !== routeVersion || window.navigator?.onLine === false ||
            affected.some(seg=>seg.recovery !== token || seg.kind === 'routed')) return;
        for (const seg of affected) {
          delete seg.recovery;
          if (run.access) seg.checking = true;
          else seg.kind = 'pending';
        }
        refreshRoutes(version);
        return resolveRun({...run,retry:true,queue:[[start,end]]},signal,version,
          {remaining:budget.remaining,fallbackMode:budget.failedProxy});
      }, 2000);
      const cancel = () => window.clearTimeout(timer);
      signal.addEventListener('abort',cancel,{once:true});
    }

    async function resolveRun(run, signal, version, budget = { remaining: 9 }) {
      const { segments, mode, queue } = run;
      const stale = () => signal.aborted || version !== routeVersion;
      if (stale() || !queue.length) return;
      if (!supportedMode(mode)) {
        for (const seg of segments) seg.kind = 'unsupported';
        refreshRoutes(version);
        return;
      }

      // Ranges are half-open segment indices. Include walking checks in the budget.
      if (run.access) {
        await resolvePlan(run,signal,version,budget);
        if (segments[0].canRetry) scheduleRecovery(run,0,1,signal,version,budget);
        return;
      }
      while (queue.length && budget.remaining > 0) {
        const [start, end] = queue.shift();
        const result = await lookup(run, start, end, signal, budget);
        if (stale()) return;
        if (result.kind === 'routed') {
          confirmRange(run, start, result);
        } else if (result.bad) {
          let first = start;
          for (let i = start; i < end; i++) {
            const affected = [i-start, i-start+1].filter(index => result.bad.has(index) || result.badEdges?.get(i-start)?.has(index));
            if (!affected.length) continue;
            const far = affected.filter(index => result.far?.has(index));
            const walkIssue = result.walkIssues?.get(i-start);
            segments[i].walkIssue = Boolean(walkIssue);
            segments[i].kind = far.length ? 'tooFar' : walkIssue || 'offroad';
            segments[i].checkStops = (far.length ? far : affected).map(index =>
              index === i-start ? segments[i].from : segments[i].to);
            if (first < i) queue.push([first, i]);
            first = i + 1;
          }
          if (first < end) queue.push([first, end]);
        } else if (end - start > 1 && ['noRoute', 'invalid'].includes(result.kind)) {
          const mid = Math.floor((start + end) / 2);
          queue.push([start, mid], [mid, end]);
        } else {
          for (let i = start; i < end; i++) segments[i].kind = result.kind;
          if (result.transient) scheduleRecovery(run,start,end,signal,version,budget);
          if (['unavailable','untried'].includes(result.kind)) break;
        }
        if (queue.length) refreshRoutes(version);
      }
      for (const [start, end] of queue) {
        for (let i = start; i < end; i++) segments[i].kind = 'untried';
      }
      refreshRoutes(version);
    }

    function retrySegment(seg, day) {
      if (!days.includes(day) || seg.checking || !(seg.canRetry || retryable(seg.kind))) return;
      delete seg.recovery;
      if (seg.plans) {
        seg.canRetry = false;
        seg.checking = true;
      } else seg.kind = 'pending';
      delete seg.checkStops;
      delete seg.walkIssue;
      const run = { day, access:!!seg.plans, retry:true, mode: seg.requestedMode, segments: [seg], queue: [[0, 1]],
        points: [seg.from.routePoint, seg.to.routePoint] };
      const { signal } = controller;
      const version = routeVersion;
      refreshRoutes(version);
      return resolveRun(run, signal, version);
    }

    async function loadRoutes(signal, version) {
      for (const run of runs) {
        if (signal.aborted || version !== routeVersion) return;
        await resolveRun(run, signal, version);
      }
    }

    function update(planDays, activeDayId = 'all', nextMode = transportMode, options = {}) {
      const aliasedMode = modeAliases[nextMode] || nextMode;
      const normalizedMode = Object.hasOwn(routingModeLabels, aliasedMode) ? aliasedMode : 'car';
      const nextLegTransports = Array.isArray(options?.legTransports) ? options.legTransports : legTransports;
      if (options.manual) {
        controller?.abort();
        ++routeVersion;
        transportMode=normalizedMode;
        runs=[];
        shape=null;
        const numbered=planDays.map(day=>({...day,activities:day.activities.map((a,index)=>
          ({...a,manualNumber:index+1}))}));
        days=mapDays(numbered,activeDayId);
        for (const day of days) {
          day.segments=[];
          day.routes=[];
          day.manualNotes=[];
          const list=planDays.find(d=>String(d.id)===day.id).activities;
          for (const [i,b] of list.entries()) {
            if (i && window.ManualSchedule.localPair(list[i-1],b)) {
              const a=list[i-1];
              const info=options.manual.inspect(a,b,normalizedMode);
              const from=a.arrivalTerminal?.name || a.title;
              const to=b.departureTerminal?.name || b.title;
              const label = from+' → '+to;
              const failed = info.route && info.route.status !== 'ok';
              const detail = info.scheduled && failed ? info.route.reason || 'Chưa tải được tuyến.'
                : info.scheduled && (!window.ManualSchedule.point(a) || !window.ManualSchedule.point(b))
                  ? 'Chưa thể vẽ tuyến vì thiếu vị trí.' : '';
              day.manualNotes.push({label,text:[label,info.text,detail].filter(Boolean).join(' · '),retryAt:info.route?.retryAt,
                retry:failed && options.manual.retry ? ()=>options.manual.retry(info.key) : null});
              if (info.route?.path?.length) day.routes.push({route:info.route,first:{requestedMode:normalizedMode}});
            } else if (i && !b.isIntercityTransit && !list[i-1].isIntercityTransit) {
              day.manualNotes.push({text:list[i-1].title+' → '+b.title+' · Khác tỉnh, thành phố. Hãy thêm chặng liên tỉnh.'});
            }
            if (b.isIntercityTransit) day.manualNotes.push({text:b.transport+' · '+b.title+' · '+b.time});
          }
        }
        const fingerprint=JSON.stringify(days.map(d=>d.stops.map(s=>s.point)));
        fitPending ||= display!==fingerprint || dayFilter!==activeDayId;
        dayFilter=activeDayId;
        display=fingerprint;
        renderRoutes();
        refreshMap();
        return;
      }
      const visible = mapDays(planDays, activeDayId);
      const nextDisplay = JSON.stringify(visible);
      const nextRuns = prepareSegments(visible, normalizedMode, nextLegTransports);
      const nextShape = JSON.stringify([activeDayId, normalizedMode, container.dataset.routingUrl,
        visible.map(day => [day.id, day.stops.map(stopKey),
          day.segments.map(seg => [seg.kind, seg.requestedMode, seg.skipped])])]);
      legTransports = nextLegTransports;
      if (shape === nextShape && !days.some(day => day.routes.some(r => r.route.expires <= Date.now()))) {
        if (display === nextDisplay) return;
        display = nextDisplay;
        // Preserve references held by pending requests and retry handlers.
        visible.forEach((day, i) => {
          const current = days[i];
          Object.assign(current, { number: day.number, transfers: day.transfers, destinations: day.destinations });
          day.stops.forEach((stop, j) => Object.assign(current.stops[j], stop));
        });
        renderRoutes();
        drawMarkers(true);
        emitRoutes(routeVersion);
        return;
      }
      controller?.abort();
      controller = new AbortController();
      const version = ++routeVersion;
      fitPending ||= dayFilter !== activeDayId ||
        (!days.some(day => day.stops.some(s => s.point)) && visible.some(day => day.stops.some(s => s.point)));
      dayFilter = activeDayId;
      transportMode = normalizedMode;
      shape = nextShape;
      display = nextDisplay;
      days = visible;
      runs = nextRuns;
      for (const run of runs) restoreRun(run);
      renderRoutes();
      refreshMap();
      emitRoutes(version);
      return loadRoutes(controller.signal, version);
    }

    // Haversine only chooses a candidate. Verify every displayed leg in both orders.
    async function compareDay(candidate, fitsSchedule) {
      const version = routeVersion;
      const signal = controller?.signal;
      const original = days.find(d => d.id === String(candidate.id));
      if (!original || !signal || !original.segments.length ||
          original.segments.some(s => s.plans || s.includesFerry || !['same','routed'].includes(s.kind))) return null;
      const [trial] = mapDays([candidate], 'all');
      const groups = prepareSegments([trial], transportMode, legTransports);
      if (groups.length > 8 || trial.segments.length !== original.segments.length ||
          trial.segments.some((s, i) => {
            const before = original.segments[i];
            if (s.skipped !== before.skipped) return true;
            return !['pending','same'].includes(s.kind) || s.requestedMode !== before.requestedMode;
          })) return null;
      const budget = { remaining: 9 };
      for (const group of groups) {
        if (group.access || !supportedMode(group.mode)) return null;
        const result = await lookup(group, 0, group.segments.length, signal, budget);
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
      fitPoints(boundsPoints(days));
    }

    function invalidateSize() {
      if (!container.clientWidth || !container.clientHeight) return;
      if (!map || fitPending) return refreshMap();
      // Leaflet compensates for the change of pixel origin while keeping the center.
      const size = map.getSize?.();
      if (size?.x === container.clientWidth && size?.y === container.clientHeight) return;
      map.invalidateSize({ animate: false, debounceMoveend: true });
    }

    if (typeof ResizeObserver === 'function') {
      const resize = new ResizeObserver(([entry]) => {
        if (!entry.contentRect.width || !entry.contentRect.height || resizeFrame != null) return;
        resizeFrame = requestAnimationFrame(() => {
          resizeFrame = null;
          invalidateSize();
        });
      });
      resize.observe(container);
    }

    return { update, compareDay, select, focusStop: id => select(id, { zoom: true }), fitAll, invalidateSize };
  }

  return { create, blockedPoint, needsAccess, catalogAccess, routingPoint, isExcludedFromMap, colorForDay: index => dayColors[index % dayColors.length] };
})();
