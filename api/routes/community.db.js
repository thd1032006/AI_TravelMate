'use strict';
/**
 * AI TravelMate - API Route: Community (với SQLite)
 */

const express = require('express');
const router = express.Router();
const { getDb } = require('../../database/db');
const { authMiddleware } = require('./auth.db');

// ── GET /api/community ─────────────────────────────────────
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const { sort, search } = req.query;

    let sql = `
      SELECT ct.*, u.name as user_name, u.avatar as user_avatar
      FROM community_trips ct
      JOIN users u ON ct.user_id = u.id
    `;
    const params = [];

    if (search) {
      sql += ' WHERE ct.title LIKE ? OR ct.destinations LIKE ?';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (sort === 'likes') sql += ' ORDER BY ct.likes DESC';
    else if (sort === 'views') sql += ' ORDER BY ct.views DESC';
    else if (sort === 'newest') sql += ' ORDER BY ct.created_at DESC';
    else sql += ' ORDER BY ct.likes DESC';

    const trips = db.prepare(sql).all(...params);

    const result = trips.map(t => ({
      id: t.id,
      userId: t.user_id,
      userName: t.user_name,
      userAvatar: t.user_avatar || t.user_name[0].toUpperCase(),
      title: t.title,
      destinations: (() => { try { return JSON.parse(t.destinations || '[]'); } catch { return []; } })(),
      coverImage: t.cover_image,
      duration: t.duration,
      totalBudget: t.total_budget,
      description: t.description,
      tags: (() => { try { return JSON.parse(t.tags || '[]'); } catch { return []; } })(),
      likes: t.likes,
      saves: t.saves,
      views: t.views,
      isFeatured: t.is_featured === 1,
      createdAt: t.created_at,
    }));

    return res.json({ success: true, data: result, total: result.length });
  } catch (err) {
    console.error('Community list error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── GET /api/community/:id ─────────────────────────────────
router.get('/:id', (req, res) => {
  try {
    const db = getDb();
    // Tăng lượt view
    db.prepare('UPDATE community_trips SET views = views + 1 WHERE id = ?').run(parseInt(req.params.id));

    const trip = db.prepare(`
      SELECT ct.*, u.name as user_name, u.avatar as user_avatar
      FROM community_trips ct
      JOIN users u ON ct.user_id = u.id
      WHERE ct.id = ?
    `).get(parseInt(req.params.id));

    if (!trip) return res.status(404).json({ success: false, error: 'Không tìm thấy bài đăng' });

    return res.json({
      success: true,
      data: {
        id: trip.id,
        userId: trip.user_id,
        userName: trip.user_name,
        userAvatar: trip.user_avatar || trip.user_name[0].toUpperCase(),
        title: trip.title,
        destinations: (() => { try { return JSON.parse(trip.destinations || '[]'); } catch { return []; } })(),
        coverImage: trip.cover_image,
        duration: trip.duration,
        totalBudget: trip.total_budget,
        description: trip.description,
        tags: (() => { try { return JSON.parse(trip.tags || '[]'); } catch { return []; } })(),
        likes: trip.likes,
        saves: trip.saves,
        views: trip.views,
        isFeatured: trip.is_featured === 1,
        createdAt: trip.created_at,
      }
    });
  } catch (err) {
    console.error('Community detail error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/community ────────────────────────────────────
router.post('/', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const { tripId, title, destinations, coverImage, duration, totalBudget, description, tags } = req.body;
    if (!title) return res.status(400).json({ success: false, error: 'Tiêu đề là bắt buộc' });

    const result = db.prepare(`
      INSERT INTO community_trips
        (trip_id, user_id, title, destinations, cover_image, duration, total_budget, description, tags)
      VALUES
        (@trip_id, @user_id, @title, @destinations, @cover_image, @duration, @total_budget, @description, @tags)
    `).run({
      trip_id: tripId || null,
      user_id: req.user.id,
      title,
      destinations: Array.isArray(destinations) ? JSON.stringify(destinations) : (destinations || '[]'),
      cover_image: coverImage || null,
      duration: duration || 1,
      total_budget: totalBudget || 0,
      description: description || null,
      tags: Array.isArray(tags) ? JSON.stringify(tags) : (tags || '[]'),
    });

    return res.status(201).json({ success: true, data: { id: result.lastInsertRowid }, message: 'Đã chia sẻ lịch trình lên cộng đồng' });
  } catch (err) {
    console.error('Community create error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/community/:id/like ───────────────────────────
router.post('/:id/like', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const ctId = parseInt(req.params.id);
    const ct = db.prepare('SELECT id, likes FROM community_trips WHERE id = ?').get(ctId);
    if (!ct) return res.status(404).json({ success: false, error: 'Không tìm thấy bài đăng' });

    // Toggle like
    const liked = db.prepare('SELECT id FROM community_likes WHERE community_trip_id = ? AND user_id = ?').get(ctId, req.user.id);
    if (liked) {
      db.prepare('DELETE FROM community_likes WHERE community_trip_id = ? AND user_id = ?').run(ctId, req.user.id);
      db.prepare('UPDATE community_trips SET likes = MAX(0, likes - 1) WHERE id = ?').run(ctId);
    } else {
      db.prepare('INSERT OR IGNORE INTO community_likes (community_trip_id, user_id) VALUES (?, ?)').run(ctId, req.user.id);
      db.prepare('UPDATE community_trips SET likes = likes + 1 WHERE id = ?').run(ctId);
    }

    const updated = db.prepare('SELECT likes FROM community_trips WHERE id = ?').get(ctId);
    return res.json({ success: true, liked: !liked, likes: updated.likes });
  } catch (err) {
    console.error('Community like error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/community/:id/save ───────────────────────────
router.post('/:id/save', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const ctId = parseInt(req.params.id);
    const ct = db.prepare('SELECT id FROM community_trips WHERE id = ?').get(ctId);
    if (!ct) return res.status(404).json({ success: false, error: 'Không tìm thấy bài đăng' });

    const saved = db.prepare('SELECT id FROM community_saves WHERE community_trip_id = ? AND user_id = ?').get(ctId, req.user.id);
    if (saved) {
      db.prepare('DELETE FROM community_saves WHERE community_trip_id = ? AND user_id = ?').run(ctId, req.user.id);
      db.prepare('UPDATE community_trips SET saves = MAX(0, saves - 1) WHERE id = ?').run(ctId);
    } else {
      db.prepare('INSERT OR IGNORE INTO community_saves (community_trip_id, user_id) VALUES (?, ?)').run(ctId, req.user.id);
      db.prepare('UPDATE community_trips SET saves = saves + 1 WHERE id = ?').run(ctId);
    }

    const updated = db.prepare('SELECT saves FROM community_trips WHERE id = ?').get(ctId);
    return res.json({ success: true, saved: !saved, saves: updated.saves });
  } catch (err) {
    console.error('Community save error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

module.exports = router;
