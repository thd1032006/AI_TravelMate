window.TravelPlannerMap = (() => {
  'use strict';

  const tileUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  const routingUrls = {
    car: 'https://routing.openstreetmap.de/routed-car/route/v1/driving',
    motorbike: 'https://routing.openstreetmap.de/routed-car/route/v1/driving',
    bus: 'https://routing.openstreetmap.de/routed-car/route/v1/driving',
    train: 'https://routing.openstreetmap.de/routed-car/route/v1/driving',
    plane: 'https://routing.openstreetmap.de/routed-car/route/v1/driving',
    bike: 'https://routing.openstreetmap.de/routed-bike/route/v1/cycling',
    foot: 'https://routing.openstreetmap.de/routed-foot/route/v1/foot'
  };
  const routingModeLabels = {
    car: 'Ô tô',
    motorbike: 'Xe máy',
    plane: 'Máy bay',
    train: 'Tàu hỏa',
    bus: 'Xe khách',
    bike: 'Xe đạp',
    foot: 'Đi bộ'
  };
  const durationMultipliers = { car: 1, motorbike: 1.15, bus: 1.25, bike: 1, foot: 1 };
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
    if (stop.ferryRequired || stop.accessUnknown || !stop.point) return null;
    const mode = {foot:'walking',bike:'bicycling',car:'driving',motorbike:'two-wheeler'}[stop.transportMode || stop.mapMode || 'car'];
    return mode ? 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(stop.point.join(',')) + '&travelmode=' + mode : null;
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

  function needsAccess(a) {
    return Boolean(a.accessUnknown || a.ferryRequired || a.ferry_required ||
      ['poi:10:att:8','poi:30:att:0','poi:30:att:1','poi:30:att:12','poi:dongthap:trai-ran-dong-tam','poi:3:att:ext_2'].includes(a.placeId || a.place_id) ||
      /\b(tu san|nho que|ly son|con dao|phu quy|cu lao cham|phu quoc)\b|^(ho |dinh nui |thac |dao |song )/.test(normalizeProvinceKey(a.place || a.title)));
  }

  function isExcludedFromMap(a) {
    if (!a || a.showOnMap === false || a.show_on_map === false || a.unverifiedVenue) return true;
    if (['specialty','dac_san'].includes(a.type) || /^spec:/.test(a.placeId || a.place_id)) return true;
    if (['food','an_uong','ca_phe','dining','restaurant','meal'].includes(a.type)) {
      return !(a.showOnMap === true && a.locationStatus === 'verified' && a.address &&
        /^(venue|gplace):/.test(a.placeId || a.place_id) && a.menuVerified === true);
    }
    return false;
  }

  function mapDays(days, activeDayId) {
    return days.map((day, index) => {
      const visibleActivities = (day.activities || []).filter(activity => !isExcludedFromMap(activity));
      return {
        id: String(day.id ?? day.day ?? index + 1),
        number: day.day || index + 1,
        color: dayColors[index % dayColors.length],
        destinations: Array.isArray(day.destinations) ? day.destinations : [],
        stops: visibleActivities.map((activity, order) => ({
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
          ferryRequired: activity.ferryRequired || activity.ferry_required ||
            /\b(ly son|phu quy|con dao|cu lao cham|nam du|co to|quan lan|bach long vi|phu quoc)\b/.test(normalizeProvinceKey(activity.place || activity.title)),
          address: activity.address || 'Chưa xác minh địa chỉ cụ thể',
          googlePlaceId: activity.googlePlaceId || activity.google_place_id || null,
          googleMapsUrl: activity.googleMapsUrl || activity.google_maps_url || null,
          googleMapsDirectionsUrl: activity.googleMapsDirectionsUrl || activity.google_maps_directions_url || null,
          originalIndex: day.activities.indexOf(activity),
          image: activity.image_url || activity.imageUrl,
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
      if (m && routingUrls[m]) return m;
      if (['transport', 'di_chuyen'].includes(String(stop.type || '').toLowerCase())) {
        return detectModeFromText(`${stop.transport || ''} ${stop.title || ''} ${stop.place || ''}`);
      }
      return null;
    });

    if (isLongIntercity) {
      const mFrom = explicitMode(from);
      const mTo = explicitMode(to);
      if (mTo === 'plane' || mFrom === 'plane') return 'plane';
      if (mTo === 'train' || mFrom === 'train') return 'train';
      if (Array.isArray(legTransports) && legTransports.length) {
        const fromProv = normalizeProvinceKey(from?.intercityFrom || from?.destinationName || day?.destinations?.[0] || '');
        const toProv = normalizeProvinceKey(to?.intercityTo || to?.destinationName || day?.destinations?.[day.destinations.length - 1] || '');
        const matchedLeg = legTransports.find(leg => {
          const lf = normalizeProvinceKey(leg.from);
          const lt = normalizeProvinceKey(leg.to);
          return (fromProv && toProv && lf === fromProv && lt === toProv) ||
            (toProv && lt === toProv && (!fromProv || lf === fromProv)) ||
            (dist >= 150000 && leg.mode === 'plane');
        });
        if (matchedLeg?.mode) {
          const mm = modeAliases[matchedLeg.mode] || matchedLeg.mode;
          if (routingUrls[mm]) return mm;
        }
      }
      if (mTo || mFrom) return mTo || mFrom;
    }

    if (['plane','train'].includes(explicitMode(to))) return explicitMode(to);
    if (defaultMode === 'bus' && dist < 35000) return 'car';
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
        if (to.originalIndex !== from.originalIndex + 1) {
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
        if (from.point && to.point) {
          const distance = distanceBetween(from.point, to.point);
          segment.distance = distance;
          segment.kind = distance === 0 ? 'same' : 'pending';
          segment.requestedMode = resolveSegmentMode(day, from, to, distance, defaultMode, legTransports);
        }
        if (segment.kind !== 'pending') {
          run = null;
          continue;
        }
        const segRunMode = segment.requestedMode || defaultMode || 'car';
        if (!run || run.mode !== segRunMode || run.segments.length === 24) {
          run = { day, color: day.color, mode: segRunMode, segments: [], points: [from.point] };
          runs.push(run);
        }
        run.segments.push(segment);
        run.points.push(to.point);
      }
    }
    return runs;
  }

  async function requestGoogleDirectionsProxy(points, mode, signal) {
    if (typeof window === 'undefined' || !/^https?:$/.test(window.location?.protocol || '')) return null;
    if (!['car', 'motorbike', 'bus', 'bike', 'foot'].includes(mode)) return null;
    const proxyUrl = `${window.location.origin}/api/travel-data/directions`;
    try {
      const response = await fetch(proxyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ points, mode }),
        signal: AbortSignal.any([signal, AbortSignal.timeout(4000)])
      });
      if (!response.ok) return null;
      const body = await response.json();
      const data = body?.data;
      if (!data || data.status !== 'ok' || !Array.isArray(data.path) || data.path.length < 2 || !Array.isArray(data.legs) || data.legs.length !== points.length - 1) {
        return null;
      }
      const path = data.path.map(pair => Array.isArray(pair) ? coordinates(pair[0], pair[1]) : null);
      if (path.some(point => !point) || distanceBetween(path[0],points[0])>100 ||
          distanceBetween(path.at(-1),points.at(-1))>100) return null;
      return { path, legs: data.legs, provider: data.provider || 'google_directions' };
    } catch {
      return null;
    }
  }

  async function requestRoute(base, points, signal, mode = 'car', useBackendProxy = true) {
    const waypoints = points.map(([lat, lng]) => `${lng},${lat}`).join(';');
    const url = `${base.replace(/\/$/, '')}/${waypoints}?steps=false&geometries=geojson&overview=simplified&generate_hints=false`;
    const cacheKey = `${mode}:${url}`;
    if (routeCache.has(cacheKey)) return routeCache.get(cacheKey);
    if (routeCache.has(url)) return routeCache.get(url);

    if (useBackendProxy && !signal.aborted && typeof window !== 'undefined' && /^https?:$/.test(window.location?.protocol || '')) {
      const proxied = await requestGoogleDirectionsProxy(points, mode, signal);
      if (proxied && !signal.aborted) {
        if (routeCache.size >= 200) routeCache.delete(routeCache.keys().next().value);
        routeCache.set(cacheKey, proxied);
        return proxied;
      }
    }

    for (let attempt = 0; attempt < 2; attempt++) {
      while (!signal.aborted && Date.now() < nextRequestAt) {
        await new Promise(resolve => setTimeout(resolve, nextRequestAt - Date.now()));
      }
      if (signal.aborted) return null;
      nextRequestAt = Date.now() + 900;
      try {
        const response = await fetch(url, {
          signal: AbortSignal.any([signal, AbortSignal.timeout(8000)])
        });
        if (!response.ok) {
          if (response.status >= 500 && attempt === 0) continue;
          return null;
        }
        const result = await response.json();
        if (result.waypoints && (result.waypoints.length !== points.length ||
            result.waypoints.some(w => !Number.isFinite(w.distance) || w.distance > (mode === 'foot' ? 50 : 100)))) return null;
        const route = result.code === 'Ok' && result.routes?.[0];
        const validMetric = value => Number.isFinite(value) && value >= 0;
        if (!route || route.legs?.length !== points.length - 1 ||
            !route.legs.every(leg => validMetric(leg.distance) && validMetric(leg.duration)) ||
            route.geometry?.type !== 'LineString' || !Array.isArray(route.geometry.coordinates)) return null;
        const path = route.geometry.coordinates.map(pair => Array.isArray(pair) ? coordinates(pair[1], pair[0]) : null);
        if (path.length < 2 || path.some(point => !point) ||
            distanceBetween(path[0],points[0]) > 100 || distanceBetween(path.at(-1),points.at(-1)) > 100) return null;

        const parsed = { path, legs: route.legs, provider: 'osrm' };
        if (routeCache.size >= 200) routeCache.delete(routeCache.keys().next().value);
        if (!signal.aborted) {
          routeCache.set(cacheKey, parsed);
          routeCache.set(url, parsed);
        }
        return parsed;
      } catch {
        if (signal.aborted || attempt === 1) return null;
      }
    }
    return null;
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
          attribution: '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a> · <a href="https://www.openstreetmap.org/fixthemap">Báo lỗi bản đồ</a> · <a href="https://routing.openstreetmap.de/about.html">Định tuyến OSRM</a>'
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

        if (day.segments.length) {
          const list = node('ol', '', 'planner-map-legs');
          for (const seg of day.segments) {
            const { from, to, kind, distance, duration } = seg;
            const segMode = effectiveSegmentMode(seg);
            const modeLabel = routingModeLabels[segMode] || 'Ô tô';
            const leg = node('li');
            leg.append(node('span', `${from.number}. ${from.title} → ${to.number}. ${to.title}`));
            let detail;
            if (kind === 'routed') detail = `${modeLabel} · ${distanceLabel(distance)} · ${durationLabel(duration)}`;
            else if (kind === 'pending') detail = `Đang tìm tuyến ${modeLabel.toLowerCase()}…`;
            else if (kind === 'reference') detail = `Đường nối tham khảo · ${distanceLabel(distance)} đường chim bay (chưa có dữ liệu chỉ đường thực tế)`;
            else if (kind === 'gap') detail = 'Chưa tính chặng có hoạt động không ghim.';
            else if (kind === 'access') detail = 'Chưa xác minh cổng vào hoặc bến đón. Ghim chỉ để nhận diện.';
            else if (kind === 'estimate') detail = modeLabel + ' · Ước tính theo đường chim bay, chưa có tuyến xác nhận';
            else if (kind === 'ferry') detail = 'Kiểm tra bến và lịch tàu/phà trước khi đi. Chưa có tuyến đường bộ xác nhận.';
            else if (kind === 'same') detail = 'Cùng vị trí';
            else detail = 'Thiếu vị trí của một hoặc cả hai hoạt động';
            const small = node('small', detail);
            if ((kind === 'routed' || kind === 'reference') && Number.isFinite(distance) && distance > FAR_THRESHOLD_METERS) {
              const warnSpan = document.createElement('span');
              warnSpan.innerHTML = ' · <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Xa (&gt; 20 km)';
              small.append(warnSpan);
            }
            leg.append(small);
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
        if (run.path) {
          const opts = run.dashed
            ? { color: run.color, weight: 3.5, dashArray: '8 7', interactive: false }
            : { color: run.color, weight: 4, interactive: false };
          leaflet.polyline(run.path, opts).addTo(lines);
        } else if (run.segments[0]?.kind === 'reference') {
          leaflet.polyline(run.points, { color: run.color, weight: 3, dashArray: '6 6', interactive: false }).addTo(lines);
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
      if (seg?.effectiveMode) return seg.effectiveMode;
      if (seg?.requestedMode) return seg.requestedMode;
      const dist = Number(seg?.distance) || 0;
      if (transportMode === 'plane' && dist < 150000) return 'car';
      if (transportMode === 'train' && dist < 40000) return 'car';
      if (transportMode === 'bus' && dist < 35000) return 'car';
      return transportMode || 'car';
    }

    function emitRoutes(version) {
      if (version !== routeVersion) return;
      const legMap = new Map();
      for (const day of days) {
        for (const seg of day.segments || []) {
          legMap.set(`${seg.from.id}->${seg.to.id}`, {
            kind: seg.kind,
            distanceMeters: seg.distance ?? null,
            durationSeconds: seg.duration ?? null,
            mode: effectiveSegmentMode(seg)
          });
        }
      }
      try { onRoutesUpdated(legMap, transportMode); } catch {}
    }

    async function loadRoutes(signal, version) {
      for (const run of runs) {
        const requestedRunMode = run.mode || transportMode || 'car';
        const runMode = requestedRunMode;
        const base = container.dataset.routingUrl || routingUrls[runMode] || routingUrls.car;
        const mult = durationMultipliers[runMode] || 1;
        if (['plane','train'].includes(runMode)) {
          for (const segment of run.segments) Object.assign(segment, {kind:'estimate',effectiveMode:runMode});
          renderRoutes();
          emitRoutes(version);
          continue;
        }
        const customRoutingUrl = Boolean(container.dataset.routingUrl);
        const result = await requestRoute(base, run.points, signal, runMode, !customRoutingUrl);
        if (signal.aborted || version !== routeVersion) return;
        if (result) {
          run.path = result.path;
          run.dashed = false;
        }
        run.segments.forEach((segment, index) => {
          if (result) {
            const { distance, duration } = result.legs[index];
            Object.assign(segment, { distance, duration: Math.round(duration * mult), kind: 'routed', effectiveMode: runMode });
          }
          else segment.kind = 'reference';
        });
        renderRoutes();
        drawRoutes();
        emitRoutes(version);
      }
      if (!runs.length) emitRoutes(version);
    }

    function update(planDays, activeDayId = 'all', nextMode = transportMode, options = {}) {
      const aliasedMode = modeAliases[nextMode] || nextMode;
      const normalizedMode = routingUrls[aliasedMode] ? aliasedMode : 'car';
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

    return { update, select, focusStop: id => select(id, { zoom: true }), fitAll, invalidateSize: () => refreshMap(true) };
  }

  return { create, blockedPoint, needsAccess, isExcludedFromMap, colorForDay: index => dayColors[index % dayColors.length] };
})();
