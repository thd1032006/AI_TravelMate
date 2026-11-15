'use strict';
/**
 * AI TravelMate - API Route: Reviews (với SQLite)
 */

const express = require('express');
const router = express.Router();
const { getDb } = require('../../database/db');
const { authMiddleware } = require('./auth.db');

// ── GET /api/reviews ───────────────────────────────────────
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const { destination_id, sort, limit } = req.query;

    let sql = `
      SELECT r.*, u.name as user_name, u.avatar as user_avatar,
             d.name as destination_name, d.image_url as destination_image
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      LEFT JOIN destinations d ON r.destination_id = d.id
      WHERE r.is_approved = 1
    `;
    const params = [];

    if (destination_id) {
      sql += ' AND r.destination_id = ?';
      params.push(parseInt(destination_id));
    }

    if (sort === 'rating') sql += ' ORDER BY r.rating DESC';
    else if (sort === 'helpful') sql += ' ORDER BY r.helpful_count DESC';
    else sql += ' ORDER BY r.created_at DESC';

    sql += ` LIMIT ${parseInt(limit) || 20}`;

    const reviews = db.prepare(sql).all(...params);
    return res.json({
      success: true,
      data: reviews.map(r => ({
        ...r,
        images: (() => { try { return JSON.parse(r.images || '[]'); } catch { return []; } })(),
      })),
      total: reviews.length
    });
  } catch (err) {
    console.error('Reviews list error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/reviews ──────────────────────────────────────
router.post('/', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    let { destinationId, tripId, rating, title, content, images, destination } = req.body;

    if (!rating || !content) {
      return res.status(400).json({ success: false, error: 'Đánh giá sao và nội dung là bắt buộc' });
    }
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, error: 'Đánh giá phải từ 1 đến 5 sao' });
    }

    if (!destinationId && destination && typeof destination === 'string') {
      const trimmed = destination.trim();
      const found = db.prepare('SELECT id FROM destinations WHERE name LIKE ? OR province LIKE ? LIMIT 1').get(`%${trimmed}%`, `%${trimmed}%`);
      if (found) {
        destinationId = found.id;
      }
    }

    const result = db.prepare(`
      INSERT INTO reviews (user_id, destination_id, trip_id, rating, title, content, images)
      VALUES (@user_id, @destination_id, @trip_id, @rating, @title, @content, @images)
    `).run({
      user_id: req.user.id,
      destination_id: destinationId || null,
      trip_id: tripId || null,
      rating: parseFloat(rating),
      title: title || null,
      content,
      images: Array.isArray(images) ? JSON.stringify(images) : null,
    });

    // Cập nhật rating trung bình của điểm đến
    if (destinationId) {
      const stats = db.prepare(`
        SELECT AVG(rating) as avg_rating, COUNT(*) as cnt
        FROM reviews WHERE destination_id = ? AND is_approved = 1
      `).get(parseInt(destinationId));

      db.prepare('UPDATE destinations SET rating = ?, review_count = ?, updated_at = datetime(\'now\',\'localtime\') WHERE id = ?')
        .run(Math.round(stats.avg_rating * 10) / 10, stats.cnt, parseInt(destinationId));
    }

    return res.status(201).json({
      success: true,
      data: { id: result.lastInsertRowid },
      message: 'Đánh giá của bạn đã được gửi thành công!'
    });
  } catch (err) {
    console.error('Review create error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/reviews/:id/helpful ─────────────────────────
router.post('/:id/helpful', (req, res) => {
  try {
    const db = getDb();
    db.prepare('UPDATE reviews SET helpful_count = helpful_count + 1 WHERE id = ?').run(parseInt(req.params.id));
    const r = db.prepare('SELECT helpful_count FROM reviews WHERE id = ?').get(parseInt(req.params.id));
    return res.json({ success: true, helpful_count: r?.helpful_count || 0 });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

module.exports = router;
