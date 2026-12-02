'use strict';
/**
 * AI TravelMate - API Route: News & Admin Stats (với SQLite)
 */

const express = require('express');
const router = express.Router();
const { getDb } = require('../../database/db');
const { authMiddleware } = require('./auth.db');

// ── GET /api/news ──────────────────────────────────────────
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const { category, limit } = req.query;
    let sql = 'SELECT * FROM news WHERE is_published = 1';
    const params = [];
    if (category) { sql += ' AND category = ?'; params.push(category); }
    sql += ' ORDER BY published_at DESC';
    sql += ` LIMIT ${parseInt(limit) || 20}`;
    const news = db.prepare(sql).all(...params);
    return res.json({ success: true, data: news, total: news.length });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── GET /api/news/:slug ────────────────────────────────────
router.get('/:slug', (req, res) => {
  try {
    const db = getDb();
    const news = db.prepare('SELECT * FROM news WHERE slug = ? AND is_published = 1').get(req.params.slug);
    if (!news) return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });
    db.prepare('UPDATE news SET view_count = view_count + 1 WHERE id = ?').run(news.id);
    return res.json({ success: true, data: news });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── GET /api/admin/stats (Admin only) ─────────────────────
router.get('/admin/stats', authMiddleware, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Chỉ admin mới có quyền truy cập' });
    }
    const db = getDb();
    const stats = {
      totalUsers: db.prepare('SELECT COUNT(*) as cnt FROM users WHERE is_active = 1').get().cnt,
      totalTrips: db.prepare('SELECT COUNT(*) as cnt FROM trips').get().cnt,
      totalDestinations: db.prepare('SELECT COUNT(*) as cnt FROM destinations WHERE is_active = 1').get().cnt,
      totalReviews: db.prepare('SELECT COUNT(*) as cnt FROM reviews').get().cnt,
      totalCommunityPosts: db.prepare('SELECT COUNT(*) as cnt FROM published_community').get().cnt,
      totalChatLogs: db.prepare('SELECT COUNT(*) as cnt FROM ai_chat_logs').get().cnt,
      recentTrips: db.prepare(`
        SELECT t.id, t.title, t.destination, t.status, t.total_budget, t.created_at,
               u.name as user_name
        FROM trips t JOIN users u ON t.user_id = u.id
        ORDER BY t.created_at DESC LIMIT 10
      `).all(),
      topDestinations: db.prepare(`
        SELECT d.name, COUNT(t.id) as trip_count, d.rating
        FROM destinations d
        LEFT JOIN trips t ON d.id = t.destination_id
        GROUP BY d.id ORDER BY trip_count DESC LIMIT 5
      `).all(),
    };
    return res.json({ success: true, data: stats });
  } catch (err) {
    console.error('Admin stats error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

module.exports = router;
