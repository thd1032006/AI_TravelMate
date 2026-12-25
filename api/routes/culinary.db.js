'use strict';
/**
 * api/routes/culinary.db.js
 * API routes for separated Regional Specialties vs Real Dining Venues + Meal Recommendations.
 */
const express = require('express');
const router = express.Router();
const { listVenues, listSpecialties, recommendMeals } = require('../../backend/services/culinary.service');
const { resolveAdminUnit } = require('../../database/vietnam-admin-2025');
const { optionalAuth } = require('../../backend/middleware/auth.middleware');

function resolveDestId(query) {
  if (query.destinationId && /^\d+$/.test(String(query.destinationId))) return Number(query.destinationId);
  if (query.destination) {
    const hit = resolveAdminUnit(String(query.destination));
    if (hit?.unit?.destinationId) return hit.unit.destinationId;
  }
  return null;
}

function formerFilter(query, destinationId) {
  if (query.formerCodes || query.former_codes) return query.formerCodes || query.former_codes;
  const match = query.destination && resolveAdminUnit(String(query.destination));
  return match?.isFormerOnly && match.unit.destinationId === destinationId ? [match.formerUnit.oldCode] : null;
}

router.get('/venues', optionalAuth, async (req, res) => {
  const id = resolveDestId(req.query);
  if (!id) return res.status(400).json({ success: false, error: 'Chọn tỉnh thành.' });
  try {
    const isAdminViewer = Boolean(req.user?.role === 'admin' && req.authPortal === 'admin');
    const codes = formerFilter(req.query, id);
    const filter = codes && String(codes).split(',');
    const data = (await listVenues(id, undefined, { includePending: isAdminViewer }))
      .filter(v => !filter || filter.includes(v.formerProvinceCode));
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data });
  } catch (err) {
    console.error('Culinary venue query failed', err.code || err.name);
    res.status(500).json({ success: false, error: 'Chưa tải được danh sách quán.' });
  }
});

router.get('/specialties', async (req, res) => {
  try {
    const destinationId = resolveDestId(req.query);
    const data = await listSpecialties({
      destinationId,
      formerCodes: formerFilter(req.query, destinationId),
      foodRole: req.query.foodRole || req.query.food_role || null
    });
    return res.json({ success: true, total: data.length, data });
  } catch (err) {
    console.error('Culinary specialties error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi tải danh mục đặc sản vùng' });
  }
});

router.get('/recommend', async (req, res) => {
  try {
    const destinationId = resolveDestId(req.query);
    const data = await recommendMeals({
      destinationId,
      formerCodes: formerFilter(req.query, destinationId),
      mealSlot: req.query.mealSlot || req.query.meal_slot || 'lunch',
      timeHHMM: req.query.time || null,
      participants: req.query.participants ? Number(req.query.participants) : 2,
      groupBudgetVnd: req.query.budget ? Number(req.query.budget) : null,
      dietary: req.query.dietary || null,
      nearLat: req.query.lat != null ? Number(req.query.lat) : null,
      nearLng: req.query.lng != null ? Number(req.query.lng) : null,
      enrichWithPlaces: req.query.enrichPlaces === 'true'
    });
    return res.json({ success: true, data });
  } catch (err) {
    console.error('Culinary recommend error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi gợi ý quán ăn theo bữa' });
  }
});

module.exports = router;

