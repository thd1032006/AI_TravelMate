'use strict';

/**
 * AI TravelMate - API Route: Places & Candidate Places
 */

const express = require('express');
const router = express.Router();
const { getDb } = require('../../database/db');
const { catalog } = require('../services/travel-data');

function normalizeStr(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .replace(/đ/g, 'd')
    .trim();
}

function candidateRecord(place) {
  let tags;
  try { tags = JSON.parse(place.tags || '[]'); } catch { tags = []; }
  return { ...place, tags: Array.isArray(tags) ? tags : [] };
}

function catalogRecord(place) {
  return {
    place_id: place.id, name: place.name, destination_id: place.destinationId, destination_name: place.destinationName,
    category: place.category || 'tham_quan', address: place.area,
    lat: place.approximate ? null : place.latitude, lng: place.approximate ? null : place.longitude,
    image_url: place.image, description: place.reason, url: place.url, tags: [],
  };
}

// ── GET /api/places/search ─────────────────────────────────────
// Autocomplete search across candidate places
router.get('/search', (req, res) => {
  try {
    const db = getDb();
    const query = normalizeStr(req.query.q).slice(0, 200);
    const tokens = query.split(/\s+/).filter(Boolean);
    const destination = normalizeStr(req.query.destination).slice(0, 200);
    const limit = Math.min(25, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const candidates = db.prepare(`
      SELECT c.* FROM candidate_places c LEFT JOIN destinations d ON d.id = c.destination_id
      WHERE c.is_active = 1 AND (c.destination_id IS NULL OR d.is_active = 1)
    `).all().map(candidateRecord);
    const adminPlaces = catalog(db).places.map(catalogRecord);
    const matching = [...candidates, ...adminPlaces].flatMap(place => {
      if (destination && !(normalizeStr(place.destination_name).includes(destination) || String(place.destination_id) === destination)) return [];
      const name = normalizeStr(place.name);
      const searchable = normalizeStr(`${place.name} ${place.address || ''} ${place.destination_name || ''} ${place.tags.join(' ')}`);
      if (!tokens.every(token => searchable.includes(token))) return [];
      const score = query ? (name === query ? 3 : name.startsWith(query) ? 2 : name.includes(query) ? 1 : 0) : 0;
      return [{ place, name, score }];
    }).sort((a, b) => b.score - a.score || Number(b.place.lat != null) - Number(a.place.lat != null) || (b.place.rating || 0) - (a.place.rating || 0));
    const seen = new Set();
    const result = [];
    for (const { place, name } of matching) {
      const key = place.lat == null || place.lng == null ? place.place_id : `${place.destination_id}:${name}:${place.lat}:${place.lng}`;
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(place);
      if (result.length === limit) break;
    }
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
    const place = db.prepare(`
      SELECT c.* FROM candidate_places c LEFT JOIN destinations d ON d.id = c.destination_id
      WHERE c.place_id = ? AND c.is_active = 1 AND (c.destination_id IS NULL OR d.is_active = 1)
    `).get(req.params.placeId);
    const catalogPlace = place ? null : catalog(db).places.find(entry => entry.id === req.params.placeId);
    if (!place && !catalogPlace) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy địa điểm' });
    }
    return res.json({
      success: true,
      data: place ? candidateRecord(place) : catalogRecord(catalogPlace),
    });
  } catch (err) {
    console.error('Place get error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi máy chủ' });
  }
});

module.exports = router;
