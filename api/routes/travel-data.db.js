'use strict';

const express = require('express');
const { lookupLocation, getForecast, getRecommendations } = require('../services/travel-data');
const { localDate, isDate, addDays } = require('../services/travel-weather');

const router = express.Router();
const motorbikeRoute = require('../services/motorbike-routing').createMotorbikeRouter();

const requestHandler = handler => (req, res, next) => Promise.resolve(handler(req, res)).catch(next);
const stringQuery = (value, length = 120) => typeof value === 'string' ? value.trim().slice(0, length) : '';

router.get('/locations', requestHandler(async (req, res) => {
  const q = stringQuery(req.query.q);
  const placeId = stringQuery(req.query.placeId, 60);
  const data = await lookupLocation(q, { placeId, suggest: true });
  return res.json({ success: true, data });
}));

router.get('/weather', requestHandler(async (req, res) => {
  const q = stringQuery(req.query.q);
  const placeId = stringQuery(req.query.placeId, 60);
  const start = stringQuery(req.query.startDate, 12);
  const end = stringQuery(req.query.endDate, 12);
  const requestedDays = stringQuery(req.query.days, 4);
  const days = Number(requestedDays || 1);
  if ((!q && !placeId) || !Number.isInteger(days) || days < 1 || days > 99 ||
      (start && !isDate(start)) || (end && !isDate(end)) || (start && end && end < start)) {
    return res.status(400).json({ success: false, error: 'Kiểm tra địa điểm, ngày bắt đầu và số ngày dự báo.' });
  }

  const location = await lookupLocation(q, { placeId, suggest: true });
  if (location.status !== 'resolved') return res.json({ success: true, data: location });
  const startDate = start || localDate(new Date(), location.place.timezone);
  if (end && end < startDate) return res.status(400).json({ success: false, error: 'Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.' });
  let endDate;
  try {
    endDate = end || addDays(startDate, days - 1);
  } catch {
    return res.status(400).json({ success: false, error: 'Khoảng ngày dự báo không hợp lệ.' });
  }
  return res.json({ success: true, data: await getForecast(location.place, { startDate, endDate }) });
}));

router.get('/recommendations', requestHandler(async (req, res) => {
  const q = stringQuery(req.query.q);
  const placeId = stringQuery(req.query.placeId, 60);
  const interests = stringQuery(req.query.interests, 180);
  const limit = stringQuery(req.query.limit, 3);
  let place;
  if (q || placeId) {
    const location = await lookupLocation(q, { placeId, suggest: true });
    if (location.status !== 'resolved') return res.json({ success: true, data: location });
    place = location.place;
  }
  const data = await getRecommendations({ place, interests, limit });
  return res.json({ success: true, data: { status: 'ok', place, ...data } });
}));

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

router.post('/directions', requestHandler(async (req, res) => {
  const rawPoints = Array.isArray(req.body?.points) ? req.body.points : [];
  const modeRaw = String(req.body?.mode || 'car').trim().toLowerCase();
  const points = rawPoints.map(p => Array.isArray(p) && p.length === 2 &&
    p.every(v => (typeof v === 'number' || typeof v === 'string' && v.trim()) && Number.isFinite(Number(v)))
    ? p.map(Number) : null);
  if (points.length < 2 || points.length > 25 ||
      points.some(p => !p || Math.abs(p[0]) > 90 || Math.abs(p[1]) > 180 || (!p[0] && !p[1]))) {
    return res.status(400).json({ success: false, error: 'Cần từ 2 đến 25 tọa độ hợp lệ để chỉ đường.' });
  }

  if (modeRaw === 'motorbike') {
    return res.json({ success: true, data: await motorbikeRoute(points) });
  }

  const googleMode = Object.hasOwn(GOOGLE_DIRECTIONS_MODES, modeRaw) && GOOGLE_DIRECTIONS_MODES[modeRaw];
  if (!googleMode) {
    return res.json({ success: true, data: { status: 'unsupported', provider: 'none', mode: modeRaw } });
  }
  const apiKey = String(process.env.GOOGLE_MAPS_API_KEY || process.env.GOOGLE_PLACES_API_KEY || '').trim();
  if (!apiKey) {
    return res.json({
      success: true,
      data: { status: 'fallback_osrm', provider: 'none', mode: modeRaw }
    });
  }

  const cacheKey = `${modeRaw}:${JSON.stringify(points)}`;
  const cached = DIRECTIONS_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return res.json({ success: true, data: { ...cached.payload, cached: true } });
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
        if (retry) res.set('Retry-After',retry);
        return res.status(resp.status === 429 ? 429 : 503).json({
          success:false,data:{status:'unavailable',provider:'google_directions',mode:modeRaw}
        });
      }
      return res.json({ success: true, data: { status: 'fallback_osrm', provider: 'google_http_error' } });
    }
    const json = await resp.json();
    if (json?.status === 'OVER_QUERY_LIMIT') {
      res.set('Retry-After','60');
      return res.status(429).json({success:false,data:{status:'unavailable',provider:'google_directions',mode:modeRaw}});
    }
    const route = json?.status === 'OK' && Array.isArray(json.routes) ? json.routes[0] : null;
    if (!route || !Array.isArray(route.legs) || route.legs.length !== points.length - 1) {
      return res.json({ success: true, data: { status: 'fallback_osrm', provider: 'google_no_route' } });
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
      return res.json({ success: true, data: { status: 'fallback_osrm', provider: 'google_empty_polyline' } });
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
    return res.json({ success: true, data: payload });
  } catch {
    return res.status(503).json({success:false,data:{status:'unavailable',provider:'google_directions',mode:modeRaw}});
  }
}));

module.exports = router;
