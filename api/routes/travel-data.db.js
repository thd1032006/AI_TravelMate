'use strict';

const express = require('express');
const { lookupLocation, getForecast, getRecommendations } = require('../services/travel-data');
const { localDate, isDate, addDays } = require('../services/travel-weather');

const router = express.Router();
const directions = require('../services/directions');
const { routePair } = require('../services/manual-routing');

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

  const {httpStatus,...body} = await directions(points, modeRaw, value=>res.set('Retry-After',value));
  if (httpStatus) res.status(httpStatus);
  return res.json(body);
}));

router.post('/transfer', requestHandler(async (req,res) => {
  const {from,to,mode} = req.body || {};
  return res.json({success:true,data:await routePair(from,to,mode)});
}));

module.exports = router;
