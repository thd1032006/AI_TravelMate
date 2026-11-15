'use strict';

/**
 * AI TravelMate / Travel Trip - API Route: Favorites (User Saved Destinations)
 */

const express = require('express');
const router = express.Router();
const { getDb } = require('../../database/db');
const { authMiddleware } = require('./auth.db');

// ── GET /api/favorites (User's saved destinations) ──────────
router.get('/', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare(`
      SELECT d.*, uf.created_at as favorited_at
      FROM user_favorites uf
      JOIN destinations d ON uf.destination_id = d.id
      WHERE uf.user_id = ? AND d.is_active = 1
      ORDER BY uf.created_at DESC
    `).all(req.user.id);

    const data = rows.map(d => ({
      ...d,
      highlights: (() => { try { return JSON.parse(d.highlights || '[]'); } catch { return []; } })(),
      cuisine: (() => { try { return JSON.parse(d.cuisine || '[]'); } catch { return []; } })(),
      priceFrom: d.price_from,
      imageUrl: d.image_url,
      reviewCount: d.review_count,
      favoritedAt: d.favorited_at
    }));

    return res.json({ success: true, data, total: data.length });
  } catch (err) {
    console.error('Favorites list error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi tải danh sách yêu thích' });
  }
});

// ── POST /api/favorites/:id & /toggle/:id (Toggle favorite) ──
router.post(['/:id', '/toggle/:id'], authMiddleware, (req, res) => {
  try {
    const destinationId = parseInt(req.params.id, 10);
    const db = getDb();

    // Check if destination exists
    const dest = db.prepare('SELECT id, name FROM destinations WHERE id = ?').get(destinationId);
    if (!dest) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy điểm đến' });
    }

    const existing = db.prepare('SELECT id FROM user_favorites WHERE user_id = ? AND destination_id = ?')
      .get(req.user.id, destinationId);

    let favorited = false;
    if (existing) {
      db.prepare('DELETE FROM user_favorites WHERE id = ?').run(existing.id);
      favorited = false;
    } else {
      db.prepare('INSERT INTO user_favorites (user_id, destination_id) VALUES (?, ?)')
        .run(req.user.id, destinationId);
      favorited = true;
    }

    return res.json({
      success: true,
      favorited,
      isFavorite: favorited,
      message: favorited ? `Đã thêm ${dest.name} vào danh sách yêu thích` : `Đã bỏ lưu ${dest.name}`
    });
  } catch (err) {
    console.error('Favorites toggle error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi lưu yêu thích' });
  }
});

// ── GET /api/favorites/check/:id ───────────────────────────
router.get('/check/:id', authMiddleware, (req, res) => {
  try {
    const destinationId = parseInt(req.params.id, 10);
    const db = getDb();
    const existing = db.prepare('SELECT id FROM user_favorites WHERE user_id = ? AND destination_id = ?')
      .get(req.user.id, destinationId);

    return res.json({ success: true, favorited: !!existing, isFavorite: !!existing });
  } catch (err) {
    console.error('Favorites check error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

module.exports = router;
