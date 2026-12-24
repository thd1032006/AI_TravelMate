'use strict';
/**
 * AI TravelMate - API Route: News & Admin Stats (với SQLite)
 */

const express = require('express');
const router = express.Router();
const { getDb } = require('../../database/db');
const { authMiddleware } = require('./auth.db');

// ── GET /api/news ──────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const db = getDb();
    const { category, limit } = req.query;
    let sql = 'SELECT * FROM news WHERE is_published = 1';
    const params = [];
    if (category) { sql += ' AND category = ?'; params.push(category); }
    sql += ' ORDER BY published_at DESC';
    sql += ` LIMIT ${parseInt(limit) || 20}`;
    const news = await db.all(sql, ...params);
    return res.json({ success: true, data: news, total: news.length });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── GET /api/news/:slug ────────────────────────────────────
router.get('/:slug', async (req, res) => {
  try {
    const db = getDb();
    const news = await db.get('SELECT * FROM news WHERE slug = ? AND is_published = 1', req.params.slug);
    if (!news) return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });
    await db.run('UPDATE news SET view_count = view_count + 1 WHERE id = ?', news.id);
    return res.json({ success: true, data: news });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── GET /api/admin/stats (Admin only) ─────────────────────
router.get('/admin/stats', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Chỉ admin mới có quyền truy cập' });
    }
    const db = getDb();
    const stats = {
      totalUsers: (await db.get('SELECT COUNT(*) as cnt FROM users WHERE is_active = 1')).cnt,
      totalTrips: (await db.get('SELECT COUNT(*) as cnt FROM trips')).cnt,
      totalDestinations: (await db.get('SELECT COUNT(*) as cnt FROM destinations WHERE is_active = 1')).cnt,
      totalReviews: (await db.get(`SELECT COUNT(*) as cnt FROM (${require('../../backend/services/review-feed').reviewRows}) r JOIN users u ON u.id=r.user_id WHERE u.deleted_at IS NULL AND r.status='published'`)).cnt,
      totalCommunityPosts: (await db.get('SELECT COUNT(*) as cnt FROM published_community')).cnt,
      totalChatLogs: (await db.get('SELECT COUNT(*) as cnt FROM ai_chat_logs')).cnt,
      recentTrips: await db.all(`
        SELECT t.id, t.title, t.destination, t.status, t.total_budget, t.created_at,
               u.name as user_name
        FROM trips t JOIN users u ON t.user_id = u.id
        ORDER BY t.created_at DESC LIMIT 10
      `),
      topDestinations: await db.all(`
        SELECT d.name, COUNT(t.id) as trip_count, d.rating
        FROM destinations d
        LEFT JOIN trips t ON d.id = t.destination_id
        GROUP BY d.id ORDER BY trip_count DESC LIMIT 5
      `),
    };
    return res.json({ success: true, data: stats });
  } catch (err) {
    console.error('Admin stats error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

module.exports = router;
