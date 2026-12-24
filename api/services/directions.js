'use strict';
const motorbikeRoute = require('./motorbike-routing').createMotorbikeRouter();
const DIRECTIONS_CACHE = new Map();
const DIRECTIONS_CACHE_TTL_MS = 30 * 60 * 1000;
const DIRECTIONS_CACHE_MAX = 300;
const GOOGLE_DIRECTIONS_MODES = {
  car: 'driving',
  bike: 'bicycling',
  bicycle: 'bicycling',
  foot: 'walking',
  walk: 'walking'
};

function decodeGooglePolyline(encoded) {
  if (typeof encoded !== 'string' || !encoded) return [];
  const points = [];
  let index = 0;
  let lat = 0;
  let lng = 0;
  while (index < encoded.length) {
    let shift = 0;
    let result = 0;
    let byte;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20 && index < encoded.length);
    const dLat = (result & 1) ? ~(result >> 1) : (result >> 1);
    lat += dLat;

    shift = 0;
    result = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20 && index < encoded.length);
    const dLng = (result & 1) ? ~(result >> 1) : (result >> 1);
    lng += dLng;

    points.push([Number((lat / 1e5).toFixed(6)), Number((lng / 1e5).toFixed(6))]);
  }
  return points;
}

async function directions(points, modeRaw, retryAfter = () => {}) {
  if (modeRaw === 'motorbike') {
    return ({ success: true, data: await motorbikeRoute(points) });
  }

  const googleMode = Object.hasOwn(GOOGLE_DIRECTIONS_MODES, modeRaw) && GOOGLE_DIRECTIONS_MODES[modeRaw];
  if (!googleMode) {
    return ({ success: true, data: { status: 'unsupported', provider: 'none', mode: modeRaw } });
  }
  const apiKey = String(process.env.GOOGLE_MAPS_API_KEY || process.env.GOOGLE_PLACES_API_KEY || '').trim();
  if (!apiKey) {
    return ({
      success: true,
      data: { status: 'fallback_osrm', provider: 'none', mode: modeRaw }
    });
  }

  const cacheKey = `${modeRaw}:${JSON.stringify(points)}`;
  const cached = DIRECTIONS_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return ({ success: true, data: { ...cached.payload, cached: true } });
  }

  try {
    const origin = `${points[0][0]},${points[0][1]}`;
    const destination = `${points[points.length - 1][0]},${points[points.length - 1][1]}`;
    const params = new URLSearchParams({
      origin,
      destination,
      mode: googleMode,
      language: 'vi',
      region: 'vn',
      key: apiKey
    });
    if (points.length > 2) {
      const via = points.slice(1, -1).map(([lat, lng]) => `${lat},${lng}`).join('|');
      params.set('waypoints', via);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    let resp;
    try {
      resp = await fetch(`https://maps.googleapis.com/maps/api/directions/json?${params.toString()}`, {
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }

    if (!resp.ok) {
      if (resp.status === 429 || resp.status >= 500) {
        const retry = resp.headers?.get('Retry-After');
        if (retry) retryAfter(retry);
        return ({httpStatus:resp.status === 429 ? 429 : 503,
          success:false,data:{status:'unavailable',provider:'google_directions',mode:modeRaw}
        });
      }
      return ({ success: true, data: { status: 'fallback_osrm', provider: 'google_http_error' } });
    }
    const json = await resp.json();
    if (json?.status === 'OVER_QUERY_LIMIT') {
      retryAfter('60');
      return ({httpStatus:429,success:false,data:{status:'unavailable',provider:'google_directions',mode:modeRaw}});
    }
    const route = json?.status === 'OK' && Array.isArray(json.routes) ? json.routes[0] : null;
    if (!route || !Array.isArray(route.legs) || route.legs.length !== points.length - 1) {
      return ({ success: true, data: { status: 'fallback_osrm', provider: 'google_no_route' } });
    }

    const path = decodeGooglePolyline(route.overview_polyline?.points || '');
    const legs = route.legs.map(leg => ({
      distance: leg.distance?.value,
      duration: leg.duration?.value,
      start: [leg.start_location?.lat, leg.start_location?.lng],
      end: [leg.end_location?.lat, leg.end_location?.lng],
      ferry: leg.steps?.some(step => ['ferry','ferry-train'].includes(step.maneuver)) || false
    }));
    if (path.length < 2 || legs.some(leg => ![leg.distance, leg.duration].every(v => Number.isFinite(v) && v > 0) ||
        !leg.start.every(Number.isFinite) || !leg.end.every(Number.isFinite))) {
      return ({ success: true, data: { status: 'fallback_osrm', provider: 'google_empty_polyline' } });
    }

    const payload = {
      status: 'ok',
      provider: 'google_directions',
      mode: modeRaw,
      path,
      legs
    };
    if (DIRECTIONS_CACHE.size >= DIRECTIONS_CACHE_MAX) {
      DIRECTIONS_CACHE.delete(DIRECTIONS_CACHE.keys().next().value);
    }
    DIRECTIONS_CACHE.set(cacheKey, { payload, expiresAt: Date.now() + DIRECTIONS_CACHE_TTL_MS });
    return ({ success: true, data: payload });
  } catch {
    return ({httpStatus:503,success:false,data:{status:'unavailable',provider:'google_directions',mode:modeRaw}});
  }
}
module.exports = directions;
