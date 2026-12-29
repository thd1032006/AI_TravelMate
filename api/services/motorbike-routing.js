'use strict';

// Valhalla's motor_scooter follows two-wheeler access rules, unlike auto.
const PUBLIC_URL = 'https://valhalla1.openstreetmap.de/route';
const CLIENT_ID = 'ai-travelmate-pl1o.onrender.com';

function createMotorbikeRouter({ fetchRoute = (...args) => fetch(...args), delay = 1100 } = {}) {
  const pending = new Map();
  const cache = new Map();
  let nextSlot = 0;
  let cooldown = 0;
  const failure = (status = 'unavailable') => ({
    status, provider: 'valhalla', mode: 'motorbike',
    ...(status === 'unavailable' && cooldown > Date.now()
      ? { retryAfter: Math.ceil((cooldown - Date.now()) / 1000) } : {})
  });

  async function request(points, wait) {
    if (wait > 0) await new Promise(resolve => setTimeout(resolve, wait));
    if (Date.now() < cooldown) return failure();
    try {
      const response = await fetchRoute(process.env.VALHALLA_ROUTE_URL || PUBLIC_URL, {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
        headers: { 'Content-Type': 'application/json', 'X-Client-Id': CLIENT_ID },
        body: JSON.stringify({
          locations: points.map(([lat, lon]) => ({ lat, lon, type: 'break' })),
          costing: 'motor_scooter', costing_options: { motor_scooter: { use_ferry: 0, top_speed: 50 } },
          format: 'osrm', shape_format: 'geojson', units: 'kilometers', directions_type: 'instructions'
        })
      });
      if (response.status === 429 || response.status >= 500) {
        const retry = response.headers?.get?.('Retry-After');
        const until = /^\d+$/.test(retry) ? Date.now() + Number(retry) * 1000 : Date.parse(retry);
        if (response.status === 429) cooldown = Math.max(cooldown, Date.now() + 60000);
        if (Number.isFinite(until)) cooldown = Math.max(cooldown, until);
        return failure();
      }
      const json = await response.json();
      if (['NoRoute', 'NoSegment'].includes(json.code) || [171, 442, 443].includes(json.error_code)) return failure('noRoute');
      if (!response.ok) return failure();
      const route = json.routes?.[0];
      const validPair = p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) &&
        Math.abs(p[0]) <= 180 && Math.abs(p[1]) <= 90 && (p[0] || p[1]);
      const geometry = route?.geometry;
      if (route?.weight_name !== 'motor_scooter' || geometry?.type !== 'LineString' ||
          !Array.isArray(geometry.coordinates) || geometry.coordinates.length < 2 ||
          !geometry.coordinates.every(validPair) ||
          !Array.isArray(json.waypoints) || json.waypoints.length !== points.length ||
          !json.waypoints.every(w => validPair(w?.location) && Number.isFinite(w.distance) && w.distance >= 0) ||
          !Array.isArray(route.legs) || route.legs.length !== points.length - 1 ||
          !route.legs.every(l => [l?.distance, l?.duration].every(n => Number.isFinite(n) && n > 0))) return failure('invalid');
      return {
        status: 'ok', mode: 'motorbike', provider: 'valhalla',
        path: geometry.coordinates.map(([lng, lat]) => [lat, lng]),
        waypoints: json.waypoints.map(({ location, distance }) => ({ location, distance })),
        legs: route.legs.map(({ distance, duration, steps }) => ({
          distance, duration, ferry: steps?.some(s => s.mode === 'ferry') || false
        }))
      };
    } catch {
      return failure();
    }
  }

  return function route(points) {
    const key = JSON.stringify(points);
    const cached = cache.get(key);
    const now = Date.now();
    if (cached?.expires > now) return Promise.resolve(cached.value);
    if (pending.has(key)) return pending.get(key);
    const wait = Math.max(0, nextSlot - now);
    if (now < cooldown || wait > 3300 || pending.size >= 8) return Promise.resolve(failure());
    nextSlot = now + wait + delay;
    const promise = request(points, wait).then(value => {
      if (value.status === 'ok') {
        if (cache.size >= 100) cache.delete(cache.keys().next().value);
        cache.set(key, { value, expires: Date.now() + 600000 });
      }
      return value;
    }).finally(() => pending.delete(key));
    pending.set(key, promise);
    return promise;
  };
}

module.exports = { createMotorbikeRouter };
