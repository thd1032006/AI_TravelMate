'use strict';

/**
 * AI TravelMate - API Route: Places & Candidate Places
 */

const express = require('express');
const router = express.Router();
const { getDb } = require('../../database/db');

function normalizeStr(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .replace(/đ/g, 'd')
    .trim();
}

// ── GET /api/places/search ─────────────────────────────────────
// Autocomplete search across candidate places
router.get('/search', (req, res) => {
  try {
    const db = getDb();
    const query = req.query.q ? req.query.q.trim() : '';
    const destination = req.query.destination ? req.query.destination.trim() : '';
    const limit = Math.min(25, Math.max(1, parseInt(req.query.limit, 10) || 10));

    let sql = 'SELECT * FROM candidate_places WHERE is_active = 1';
    const params = [];

    if (destination) {
      sql += ' AND (destination_name LIKE ? OR destination_id = ?)';
      params.push(`%${destination}%`, parseInt(destination, 10) || -1);
    }

    if (query) {
      sql += ' AND (name LIKE ? OR address LIKE ? OR tags LIKE ?)';
      params.push(`%${query}%`, `%${query}%`, `%${query}%`);
    }

    sql += ' ORDER BY rating DESC, avg_duration_min ASC LIMIT ?';
    params.push(limit);

    const places = db.prepare(sql).all(...params);

    const result = places.map(p => ({
      place_id: p.place_id,
      name: p.name,
      destination_id: p.destination_id,
      destination_name: p.destination_name,
      category: p.category,
      lat: p.lat,
      lng: p.lng,
      address: p.address,
      avg_cost_vnd: p.avg_cost_vnd,
      avg_duration_min: p.avg_duration_min,
      opening_hours: p.opening_hours,
      best_time: p.best_time,
      tags: (() => { try { return JSON.parse(p.tags || '[]'); } catch { return []; } })(),
      rating: p.rating,
      image_url: p.image_url,
      description: p.description
    }));

    return res.json({ success: true, data: result, total: result.length });
  } catch (err) {
    console.error('Places search error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi tìm kiếm địa điểm' });
  }
});

// ── GET /api/places/candidates ─────────────────────────────────
// Get candidates for itinerary generation for a specific destination
router.get('/candidates', (req, res) => {
  try {
    const db = getDb();
    const destination = req.query.destination ? req.query.destination.trim() : '';
    const category = req.query.category ? req.query.category.trim() : '';
    const limit = Math.min(60, Math.max(1, parseInt(req.query.limit, 10) || 30));

    if (!destination) {
      return res.status(400).json({ success: false, error: 'Vui lòng cung cấp destination' });
    }

    let sql = 'SELECT * FROM candidate_places WHERE is_active = 1 AND destination_name LIKE ?';
    const params = [`%${destination}%`];

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }

    sql += ' ORDER BY rating DESC LIMIT ?';
    params.push(limit);

    const places = db.prepare(sql).all(...params);

    const result = places.map(p => ({
      place_id: p.place_id,
      name: p.name,
      destination_id: p.destination_id,
      destination_name: p.destination_name,
      category: p.category,
      lat: p.lat,
      lng: p.lng,
      address: p.address,
      avg_cost_vnd: p.avg_cost_vnd,
      avg_duration_min: p.avg_duration_min,
      opening_hours: p.opening_hours,
      best_time: p.best_time,
      tags: (() => { try { return JSON.parse(p.tags || '[]'); } catch { return []; } })(),
      rating: p.rating,
      image_url: p.image_url,
      description: p.description
    }));

    return res.json({ success: true, data: result, total: result.length });
  } catch (err) {
    console.error('Candidate places error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi lấy danh sách địa điểm ứng viên' });
  }
});

// ── GET /api/places/:placeId ───────────────────────────────────
router.get('/:placeId', (req, res) => {
  try {
    const db = getDb();
    const place = db.prepare('SELECT * FROM candidate_places WHERE place_id = ?').get(req.params.placeId);
    if (!place) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy địa điểm' });
    }
    return res.json({
      success: true,
      data: {
        ...place,
        tags: (() => { try { return JSON.parse(place.tags || '[]'); } catch { return []; } })()
      }
    });
  } catch (err) {
    console.error('Place get error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi máy chủ' });
  }
});

module.exports = router;
