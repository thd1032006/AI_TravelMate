'use strict';
/**
 * AI TravelMate - API Route: Destinations (với SQLite)
 */

const express = require('express');
const router = express.Router();
const { getDb } = require('../../database/db');
const { authMiddleware } = require('./auth.db');

// ── GET /api/destinations/tourism-types ─────────────────────
router.get('/tourism-types', (req, res) => {
  try {
    const db = getDb();
    const types = db.prepare('SELECT * FROM tourism_types ORDER BY id ASC').all();
    return res.json({ success: true, data: types });
  } catch (err) {
    console.error('Tourism types error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── GET /api/destinations ──────────────────────────────────
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const { category, region, search, sort, include_inactive, all } = req.query;

    let sql = 'SELECT * FROM destinations WHERE 1=1';
    if (!include_inactive && !all) {
      sql += ' AND is_active = 1';
    }
    const params = [];

    if (category && category !== 'all') {
      const upperCat = category.toUpperCase();
      if (['SEA', 'MOU', 'ECO', 'HER', 'RIV', 'URB'].includes(upperCat)) {
        sql += ' AND id IN (SELECT destination_id FROM destination_tourism_types WHERE tourism_type_code = ?)';
        params.push(upperCat);
      } else {
        sql += ' AND (category LIKE ? OR name LIKE ? OR location LIKE ?)';
        params.push(`%${category}%`, `%${category}%`, `%${category}%`);
      }
    }
    if (region && region !== 'all') {
      const cleanRegion = region.replace(/^Miền\s+/i, '').trim();
      sql += ' AND (region = ? OR region = ?)';
      params.push(cleanRegion, `Miền ${cleanRegion}`);
    }
    if (search) {
      sql += ' AND (name LIKE ? OR location LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (sort === 'price-asc' || sort === 'price') sql += ' ORDER BY price_from ASC';
    else if (sort === 'price-desc') sql += ' ORDER BY price_from DESC';
    else if (sort === 'name-asc' || sort === 'name') sql += ' ORDER BY name ASC';
    else if (sort === 'name-desc') sql += ' ORDER BY name DESC';
    else sql += ' ORDER BY id ASC';

    const destinations = db.prepare(sql).all(...params);

    // Parse JSON fields
    const result = destinations.map(d => ({
      ...d,
      highlights: (() => { try { return JSON.parse(d.highlights || '[]'); } catch { return []; } })(),
      cuisine: (() => { try { return JSON.parse(d.cuisine || '[]'); } catch { return []; } })(),
      attractions: (() => { try { return JSON.parse(d.attractions || '[]'); } catch { return []; } })(),
      articles: (() => { try { return JSON.parse(d.articles || '[]'); } catch { return []; } })(),
      tourism_types: (() => { try { return JSON.parse(d.tourism_types || '[]'); } catch { return []; } })(),
      priceFrom: d.price_from,
      imageUrl: d.image_url,
      travelTips: d.travel_tips,
      reviewCount: d.review_count,
    }));

    return res.json({ success: true, data: result, total: result.length });
  } catch (err) {
    console.error('Destinations list error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── GET /api/destinations/:id ──────────────────────────────
router.get('/:id', (req, res) => {
  try {
    const db = getDb();
    const dest = db.prepare('SELECT * FROM destinations WHERE id = ?').get(parseInt(req.params.id));
    if (!dest) return res.status(404).json({ success: false, error: 'Không tìm thấy điểm đến' });

    // Lấy reviews cho điểm đến này
    const reviews = db.prepare(`
      SELECT r.*, u.name as user_name, u.avatar as user_avatar
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.destination_id = ? AND r.is_approved = 1
      ORDER BY r.created_at DESC
      LIMIT 10
    `).all(dest.id);

    return res.json({
      success: true,
      data: {
        ...dest,
        highlights: (() => { try { return JSON.parse(dest.highlights || '[]'); } catch { return []; } })(),
        cuisine: (() => { try { return JSON.parse(dest.cuisine || '[]'); } catch { return []; } })(),
        attractions: (() => { try { return JSON.parse(dest.attractions || '[]'); } catch { return []; } })(),
        articles: (() => { try { return JSON.parse(dest.articles || '[]'); } catch { return []; } })(),
        sections: (() => { try { return JSON.parse(dest.sections || '{}'); } catch { return {}; } })(),
        tourism_types: (() => { try { return JSON.parse(dest.tourism_types || '[]'); } catch { return []; } })(),
        priceFrom: dest.price_from,
        imageUrl: dest.image_url,
        travelTips: dest.travel_tips,
        reviewCount: dest.review_count,
        reviews: reviews.map(r => ({
          ...r,
          images: (() => { try { return JSON.parse(r.images || '[]'); } catch { return []; } })(),
        })),
      }
    });
  } catch (err) {
    console.error('Destination detail error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/destinations (Admin only) ──────────────────
router.post('/', authMiddleware, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Chỉ admin mới có thể thêm điểm đến' });
    }
    const db = getDb();
    const { name, location, category, region, description, overview, highlights, cuisine,
            travel_tips, lat, lng, image_url, banner_url, price_from, rating, review_count } = req.body;

    const result = db.prepare(`
      INSERT INTO destinations
        (name, location, category, region, description, overview, highlights, cuisine,
         travel_tips, lat, lng, image_url, banner_url, price_from, rating, review_count, is_active)
      VALUES
        (@name, @location, @category, @region, @description, @overview, @highlights, @cuisine,
         @travel_tips, @lat, @lng, @image_url, @banner_url, @price_from, @rating, @review_count, 1)
    `).run({
      name, location, category, region: region ? region.replace(/^Miền\s+/i, '').trim() : 'Bắc',
      description, overview,
      highlights: highlights ? (Array.isArray(highlights) ? JSON.stringify(highlights) : highlights) : JSON.stringify([]),
      cuisine: cuisine ? (Array.isArray(cuisine) ? JSON.stringify(cuisine) : cuisine) : JSON.stringify([]),
      travel_tips, lat: lat || null, lng: lng || null, image_url, banner_url: banner_url || image_url,
      price_from: price_from || 0,
      rating: rating || 4.8,
      review_count: review_count || 500
    });

    return res.status(201).json({ success: true, id: result.lastInsertRowid, message: 'Thêm điểm đến thành công' });
  } catch (err) {
    console.error('Destination create error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── PUT /api/destinations/:id (Admin only) ─────────────────
router.put('/:id', authMiddleware, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Chỉ admin mới có thể sửa điểm đến' });
    }
    const db = getDb();
    const { name, location, category, region, description, overview, highlights, cuisine,
            travel_tips, lat, lng, image_url, banner_url, price_from, is_active } = req.body;

    db.prepare(`
      UPDATE destinations SET
        name = COALESCE(@name, name),
        location = COALESCE(@location, location),
        category = COALESCE(@category, category),
        region = COALESCE(@region, region),
        description = COALESCE(@description, description),
        overview = COALESCE(@overview, overview),
        highlights = COALESCE(@highlights, highlights),
        cuisine = COALESCE(@cuisine, cuisine),
        travel_tips = COALESCE(@travel_tips, travel_tips),
        lat = COALESCE(@lat, lat),
        lng = COALESCE(@lng, lng),
        image_url = COALESCE(@image_url, image_url),
        banner_url = COALESCE(@banner_url, banner_url),
        price_from = COALESCE(@price_from, price_from),
        is_active = COALESCE(@is_active, is_active),
        updated_at = datetime('now','localtime')
      WHERE id = @id
    `).run({
      id: parseInt(req.params.id),
      name, location, category,
      region: region ? region.replace(/^Miền\s+/i, '').trim() : undefined,
      description, overview,
      highlights: highlights ? (Array.isArray(highlights) ? JSON.stringify(highlights) : highlights) : undefined,
      cuisine: cuisine ? (Array.isArray(cuisine) ? JSON.stringify(cuisine) : cuisine) : undefined,
      travel_tips, lat, lng, image_url, banner_url, price_from, is_active,
    });

    return res.json({ success: true, message: 'Cập nhật điểm đến thành công' });
  } catch (err) {
    console.error('Destination update error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── DELETE /api/destinations/:id (Admin only) ──────────────
router.delete('/:id', authMiddleware, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Chỉ admin mới có thể xóa điểm đến' });
    }
    const destId = parseInt(req.params.id);
    const db = getDb();
    db.prepare('DELETE FROM destinations WHERE id = ?').run(destId);
    return res.json({ success: true, message: 'Đã xóa điểm đến khỏi hệ thống' });
  } catch (err) {
    console.error('Destination delete error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

module.exports = router;
