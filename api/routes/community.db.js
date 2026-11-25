'use strict';
/**
 * Travel Trip - API Route: Community (với SQLite)
 * Quản lý Bài viết chia sẻ (Blog), Hỏi đáp du lịch (Q&A), Lịch trình (Trips),
 * Bình luận & Trả lời, Thích, Báo cáo vi phạm và Sao chép lịch trình.
 */

const express = require('express');
const router = express.Router();
const { getDb } = require('../../database/db');
const { authMiddleware } = require('./auth.db');

// ── GET /api/community ─────────────────────────────────────
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const { post_type, category, search, sort } = req.query;

    let sql = `
      SELECT ct.*, 
             u.name as user_name, 
             u.avatar as user_avatar,
             (SELECT COUNT(*) FROM community_comments cc WHERE cc.post_id = ct.id) as comments_count
      FROM community_trips ct
      JOIN users u ON ct.user_id = u.id
      WHERE (ct.status IS NULL OR ct.status = 'published')
    `;
    const params = [];

    if (post_type && post_type !== 'all') {
      sql += ' AND ct.post_type = ?';
      params.push(post_type);
    }

    if (category && category !== 'all') {
      const aliasMap = {
        'SEA': ['SEA', 'beach'],
        'MOU': ['MOU', 'mountain'],
        'HER': ['HER', 'culture'],
        'URB': ['URB', 'food']
      };
      if (aliasMap[category]) {
        const placeholders = aliasMap[category].map(() => '?').join(',');
        sql += ` AND ct.category IN (${placeholders})`;
        params.push(...aliasMap[category]);
      } else {
        sql += ' AND ct.category = ?';
        params.push(category);
      }
    }

    if (search && search.trim()) {
      sql += ' AND (ct.title LIKE ? OR ct.description LIKE ? OR ct.destinations LIKE ?)';
      params.push(`%${search.trim()}%`, `%${search.trim()}%`, `%${search.trim()}%`);
    }

    if (sort === 'likes') sql += ' ORDER BY ct.likes DESC, ct.id DESC';
    else if (sort === 'views') sql += ' ORDER BY ct.views DESC, ct.id DESC';
    else if (sort === 'comments') sql += ' ORDER BY comments_count DESC, ct.id DESC';
    else sql += ' ORDER BY ct.created_at DESC, ct.id DESC';

    const posts = db.prepare(sql).all(...params);

    const result = posts.map(t => ({
      id: t.id,
      userId: t.user_id,
      userName: t.user_name,
      userAvatar: t.user_avatar || (t.user_name ? t.user_name[0].toUpperCase() : 'U'),
      title: t.title,
      content: t.content || t.description || '',
      postType: t.post_type || 'trip',
      category: t.category || 'general',
      destinations: (() => { try { return JSON.parse(t.destinations || '[]'); } catch { return []; } })(),
      coverImage: t.cover_image || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
      duration: t.duration || 1,
      totalBudget: t.total_budget || 0,
      description: t.description || '',
      tags: (() => { try { return JSON.parse(t.tags || '[]'); } catch { return []; } })(),
      likes: t.likes || 0,
      saves: t.saves || 0,
      views: t.views || 0,
      commentsCount: t.comments_count || 0,
      isFeatured: t.is_featured === 1,
      createdAt: t.created_at,
    }));

    return res.json({ success: true, data: result, total: result.length });
  } catch (err) {
    console.error('Community list error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi tải bài viết cộng đồng' });
  }
});

// ── GET /api/community/:id ─────────────────────────────────
router.get('/:id', (req, res) => {
  try {
    const db = getDb();
    const ctId = parseInt(req.params.id);

    // Tăng lượt view
    db.prepare('UPDATE community_trips SET views = views + 1 WHERE id = ?').run(ctId);

    const post = db.prepare(`
      SELECT ct.*, 
             u.name as user_name, 
             u.avatar as user_avatar,
             (SELECT COUNT(*) FROM community_comments cc WHERE cc.post_id = ct.id) as comments_count
      FROM community_trips ct
      JOIN users u ON ct.user_id = u.id
      WHERE ct.id = ?
    `).get(ctId);

    if (!post) return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });

    return res.json({
      success: true,
      data: {
        id: post.id,
        userId: post.user_id,
        userName: post.user_name,
        userAvatar: post.user_avatar || (post.user_name ? post.user_name[0].toUpperCase() : 'U'),
        title: post.title,
        content: post.content || post.description || '',
        postType: post.post_type || 'trip',
        category: post.category || 'general',
        destinations: (() => { try { return JSON.parse(post.destinations || '[]'); } catch { return []; } })(),
        coverImage: post.cover_image,
        duration: post.duration,
        totalBudget: post.total_budget,
        description: post.description,
        tags: (() => { try { return JSON.parse(post.tags || '[]'); } catch { return []; } })(),
        likes: post.likes || 0,
        saves: post.saves || 0,
        views: post.views || 0,
        commentsCount: post.comments_count || 0,
        isFeatured: post.is_featured === 1,
        status: post.status || 'published',
        createdAt: post.created_at,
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
    const { 
      title, 
      content, 
      postType = 'blog', 
      category = 'general', 
      destinations = [], 
      coverImage, 
      duration = 1, 
      totalBudget = 0, 
      description, 
      tags = [], 
      tripId = null 
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, error: 'Tiêu đề bài viết là bắt buộc' });
    }

    if (tripId != null && !db.prepare('SELECT id FROM trips WHERE id = ? AND user_id = ?').get(tripId, req.user.id)) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });
    }

    const cleanDesc = description || (content ? content.slice(0, 180) + '...' : '');

    const result = db.prepare(`
      INSERT INTO community_trips
        (trip_id, user_id, title, content, post_type, category, destinations, cover_image, duration, total_budget, description, tags, status)
      VALUES
        (@trip_id, @user_id, @title, @content, @post_type, @category, @destinations, @cover_image, @duration, @total_budget, @description, @tags, 'published')
    `).run({
      trip_id: tripId,
      user_id: req.user.id,
      title: title.trim(),
      content: content ? content.trim() : '',
      post_type: postType,
      category: category,
      destinations: Array.isArray(destinations) ? JSON.stringify(destinations) : (destinations || '[]'),
      cover_image: coverImage || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
      duration: duration || 1,
      total_budget: totalBudget || 0,
      description: cleanDesc,
      tags: Array.isArray(tags) ? JSON.stringify(tags) : (tags || '[]'),
    });

    return res.status(201).json({ 
      success: true, 
      data: { id: result.lastInsertRowid }, 
      message: 'Đã đăng bài viết lên cộng đồng Travel Trip thành công!' 
    });
  } catch (err) {
    console.error('Community create error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi đăng bài' });
  }
});

// ── PUT /api/community/:id ─────────────────────────────────
router.put('/:id', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const ctId = parseInt(req.params.id);
    const post = db.prepare('SELECT * FROM community_trips WHERE id = ?').get(ctId);

    if (!post) return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });
    if (post.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Bạn không có quyền sửa bài viết này' });
    }

    const { title, content, category, coverImage, description } = req.body;

    db.prepare(`
      UPDATE community_trips
      SET title = COALESCE(?, title),
          content = COALESCE(?, content),
          category = COALESCE(?, category),
          cover_image = COALESCE(?, cover_image),
          description = COALESCE(?, description)
      WHERE id = ?
    `).run(
      title ? title.trim() : null,
      content !== undefined ? content : null,
      category || null,
      coverImage || null,
      description || null,
      ctId
    );

    return res.json({ success: true, message: 'Đã cập nhật bài viết thành công' });
  } catch (err) {
    console.error('Community update error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── DELETE /api/community/:id ──────────────────────────────
router.delete('/:id', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const ctId = parseInt(req.params.id);
    const post = db.prepare('SELECT * FROM community_trips WHERE id = ?').get(ctId);

    if (!post) return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });
    if (post.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Bạn không có quyền xóa bài viết này' });
    }

    db.prepare('DELETE FROM community_comments WHERE post_id = ?').run(ctId);
    db.prepare('DELETE FROM community_likes WHERE community_trip_id = ?').run(ctId);
    db.prepare('DELETE FROM community_saves WHERE community_trip_id = ?').run(ctId);
    db.prepare('DELETE FROM content_reports WHERE item_type = \'trip\' AND item_id = ?').run(ctId);
    db.prepare('DELETE FROM community_trips WHERE id = ?').run(ctId);

    return res.json({ success: true, message: 'Đã xóa bài viết khỏi cộng đồng' });
  } catch (err) {
    console.error('Community delete error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── COMMENTS: GET /api/community/:id/comments ──────────────
router.get('/:id/comments', (req, res) => {
  try {
    const db = getDb();
    const ctId = parseInt(req.params.id);

    const comments = db.prepare(`
      SELECT cc.*, u.name as user_name, u.avatar as user_avatar
      FROM community_comments cc
      JOIN users u ON cc.user_id = u.id
      WHERE cc.post_id = ?
      ORDER BY cc.created_at ASC
    `).all(ctId);

    return res.json({
      success: true,
      data: comments.map(c => ({
        id: c.id,
        postId: c.post_id,
        userId: c.user_id,
        userName: c.user_name,
        userAvatar: c.user_avatar || (c.user_name ? c.user_name[0].toUpperCase() : 'U'),
        content: c.content,
        createdAt: c.created_at
      }))
    });
  } catch (err) {
    console.error('Get comments error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── COMMENTS: POST /api/community/:id/comments ─────────────
router.post('/:id/comments', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const ctId = parseInt(req.params.id);
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, error: 'Nội dung bình luận không được để trống' });
    }

    const post = db.prepare('SELECT id FROM community_trips WHERE id = ?').get(ctId);
    if (!post) return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });

    const result = db.prepare(`
      INSERT INTO community_comments (post_id, user_id, content)
      VALUES (?, ?, ?)
    `).run(ctId, req.user.id, content.trim());

    const newComment = db.prepare(`
      SELECT cc.*, u.name as user_name, u.avatar as user_avatar
      FROM community_comments cc
      JOIN users u ON cc.user_id = u.id
      WHERE cc.id = ?
    `).get(result.lastInsertRowid);

    return res.status(201).json({
      success: true,
      data: {
        id: newComment.id,
        postId: newComment.post_id,
        userId: newComment.user_id,
        userName: newComment.user_name,
        userAvatar: newComment.user_avatar || newComment.user_name[0].toUpperCase(),
        content: newComment.content,
        createdAt: newComment.created_at
      },
      message: 'Đã gửi phản hồi thành công'
    });
  } catch (err) {
    console.error('Post comment error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── COMMENTS: DELETE /api/community/:id/comments/:commentId ─
router.delete('/:id/comments/:commentId', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const commentId = parseInt(req.params.commentId);
    const comment = db.prepare('SELECT * FROM community_comments WHERE id = ?').get(commentId);

    if (!comment) return res.status(404).json({ success: false, error: 'Không tìm thấy bình luận' });
    if (comment.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Bạn không có quyền xóa bình luận này' });
    }

    db.prepare('DELETE FROM community_comments WHERE id = ?').run(commentId);
    return res.json({ success: true, message: 'Đã xóa bình luận' });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── REPORT: POST /api/community/:id/report ─────────────────
router.post('/:id/report', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const ctId = parseInt(req.params.id);
    const { reason } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({ success: false, error: 'Vui lòng cung cấp lý do báo cáo vi phạm' });
    }

    const post = db.prepare('SELECT id FROM community_trips WHERE id = ?').get(ctId);
    if (!post) return res.status(404).json({ success: false, error: 'Bài viết không tồn tại' });

    db.prepare(`
      INSERT INTO content_reports (reporter_id, item_type, item_id, reason, status)
      VALUES (?, 'trip', ?, ?, 'pending')
    `).run(req.user.id, ctId, reason.trim());

    return res.json({ success: true, message: 'Đã gửi báo cáo vi phạm. Ban quản trị sẽ kiểm duyệt bài viết này.' });
  } catch (err) {
    console.error('Report error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi báo cáo' });
  }
});

// ── CLONE TRIP: POST /api/community/:id/clone ──────────────
router.post('/:id/clone', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const ctId = parseInt(req.params.id);
    const post = db.prepare("SELECT * FROM community_trips WHERE id = ? AND (status IS NULL OR status = 'published')").get(ctId);

    if (!post) return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });

    let clonedItinerary = [];
    if (post.trip_id) {
      const sourceTrip = db.prepare('SELECT * FROM trips WHERE id = ? AND (user_id = ? OR (user_id = ? AND is_public = 1))')
        .get(post.trip_id, req.user.id, post.user_id);
      if (!sourceTrip) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });
      if (sourceTrip.days || sourceTrip.itinerary) {
        clonedItinerary = sourceTrip.days || sourceTrip.itinerary;
      }
    }

    const dests = (() => { try { return JSON.parse(post.destinations || '[]'); } catch { return []; } })();
    const primaryDest = dests[0] || 'Việt Nam';

    const insertResult = db.prepare(`
      INSERT INTO trips (user_id, title, destination, start_date, end_date, total_budget, status, days)
      VALUES (?, ?, ?, date('now'), date('now', '+' || ? || ' days'), ?, 'planning', ?)
    `).run(
      req.user.id,
      `[Bản sao] ${post.title}`,
      primaryDest,
      post.duration || 3,
      post.total_budget || 0,
      typeof clonedItinerary === 'string' ? clonedItinerary : JSON.stringify(clonedItinerary)
    );

    return res.json({
      success: true,
      data: { tripId: insertResult.lastInsertRowid },
      message: 'Đã sao chép lịch trình vào danh sách Chuyến đi của bạn!'
    });
  } catch (err) {
    console.error('Clone trip error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi sao chép lịch trình' });
  }
});

// ── LIKE & SAVE TOGGLE ─────────────────────────────────────
router.post('/:id/like', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const ctId = parseInt(req.params.id);
    const ct = db.prepare('SELECT id, likes FROM community_trips WHERE id = ?').get(ctId);
    if (!ct) return res.status(404).json({ success: false, error: 'Không tìm thấy bài đăng' });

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
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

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
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

module.exports = router;
