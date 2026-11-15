'use strict';
/**
 * AI TravelMate - API Route: Admin Management (với SQLite)
 * Tất cả các endpoints ở đây đều yêu cầu quyền Quản trị viên (Admin)
 */

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { getDb } = require('../../database/db');
const { authMiddleware } = require('./auth.db');

// Middleware kiểm tra quyền Admin nghiêm ngặt
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'Quyền truy cập bị từ chối: Chức năng này chỉ dành cho Quản trị viên (Admin)'
    });
  }
  next();
}

router.use(authMiddleware);
router.use(requireAdmin);

// ── 1. STATS: Thống kê tổng quan hệ thống ──────────────────
router.get('/stats', (req, res) => {
  try {
    const db = getDb();
    const stats = {
      totalUsers: db.prepare('SELECT COUNT(*) as cnt FROM users').get().cnt,
      activeUsers: db.prepare('SELECT COUNT(*) as cnt FROM users WHERE is_active = 1').get().cnt,
      totalTrips: db.prepare('SELECT COUNT(*) as cnt FROM trips').get().cnt,
      totalDestinations: db.prepare('SELECT COUNT(*) as cnt FROM destinations WHERE is_active = 1').get().cnt,
      totalReviews: db.prepare('SELECT COUNT(*) as cnt FROM reviews').get().cnt,
      totalCommunityPosts: db.prepare('SELECT COUNT(*) as cnt FROM community_trips').get().cnt,
      totalChatLogs: db.prepare('SELECT COUNT(*) as cnt FROM ai_chat_logs').get().cnt,
      recentTrips: db.prepare(`
        SELECT t.id, t.title, t.destination, t.status, t.total_budget, t.created_at,
               u.name as user_name, u.email as user_email
        FROM trips t JOIN users u ON t.user_id = u.id
        ORDER BY t.created_at DESC LIMIT 10
      `).all(),
      topDestinations: db.prepare(`
        SELECT d.name, COUNT(t.id) as trip_count, d.rating, d.review_count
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

// ── 2. USERS: Danh sách người dùng ─────────────────────────
router.get('/users', (req, res) => {
  try {
    const db = getDb();
    const users = db.prepare(`
      SELECT u.id, u.name, u.email, u.role, u.is_active, u.created_at,
             COUNT(t.id) as trip_count
      FROM users u
      LEFT JOIN trips t ON u.id = t.user_id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `).all();

    return res.json({ success: true, data: users, total: users.length });
  } catch (err) {
    console.error('Admin users error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── 3. USERS: Admin tạo tài khoản mới (User hoặc Admin) ────
router.post('/users', (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, error: 'Mật khẩu phải từ 6 ký tự' });
    }

    const assignedRole = role === 'admin' ? 'admin' : 'user';

    const db = getDb();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase().trim());
    if (existing) {
      return res.status(409).json({ success: false, error: 'Email này đã tồn tại trong hệ thống' });
    }

    const hash = bcrypt.hashSync(password, 10);
    const result = db.prepare(`
      INSERT INTO users (name, email, password, avatar, role, is_active)
      VALUES (@name, @email, @password, @avatar, @role, 1)
    `).run({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hash,
      avatar: name.trim()[0].toUpperCase(),
      role: assignedRole,
    });

    return res.status(201).json({
      success: true,
      data: { id: result.lastInsertRowid, role: assignedRole },
      message: `Đã tạo tài khoản ${assignedRole === 'admin' ? 'Quản trị viên (Admin)' : 'Người dùng (User)'} thành công!`
    });
  } catch (err) {
    console.error('Admin create user error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── 4. USERS: Cấp quyền / Đổi vai trò (User <-> Admin) ─────
router.patch('/users/:id/role', (req, res) => {
  try {
    const targetUserId = parseInt(req.params.id);
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, error: 'Vai trò phải là "user" hoặc "admin"' });
    }

    const db = getDb();
    const targetUser = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy người dùng' });
    }

    // Tránh việc tự giáng cấp tài khoản Admin của chính mình nếu không còn Admin nào khác
    if (targetUserId === req.user.id && role !== 'admin') {
      const adminCount = db.prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'admin' AND is_active = 1").get().cnt;
      if (adminCount <= 1) {
        return res.status(400).json({ success: false, error: 'Hệ thống cần ít nhất một Quản trị viên, bạn không thể tự giáng cấp chính mình!' });
      }
    }

    db.prepare('UPDATE users SET role = ?, updated_at = datetime(\'now\',\'localtime\') WHERE id = ?')
      .run(role, targetUserId);

    return res.json({
      success: true,
      message: `Đã cập nhật vai trò của ${targetUser.name} thành "${role === 'admin' ? 'Quản trị viên (Admin)' : 'Người dùng (User)'}"!`
    });
  } catch (err) {
    console.error('Admin role update error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── 5. USERS: Khóa / Kích hoạt tài khoản ──────────────────
router.patch('/users/:id/status', (req, res) => {
  try {
    const targetUserId = parseInt(req.params.id);
    const { isActive } = req.body;

    if (targetUserId === req.user.id) {
      return res.status(400).json({ success: false, error: 'Bạn không thể tự khóa tài khoản của chính mình!' });
    }

    const db = getDb();
    db.prepare('UPDATE users SET is_active = ?, updated_at = datetime(\'now\',\'localtime\') WHERE id = ?')
      .run(isActive ? 1 : 0, targetUserId);

    return res.json({
      success: true,
      message: isActive ? 'Đã kích hoạt tài khoản' : 'Đã khóa tài khoản thành công'
    });
  } catch (err) {
    console.error('Admin status update error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── 5b. USERS: Xóa người dùng (Admin chỉ được xóa User, cấm xóa Admin khác) ──
router.delete('/users/:id', (req, res) => {
  try {
    const targetUserId = parseInt(req.params.id);
    const { transferToUserId } = req.body || {};
    const db = getDb();

    const targetUser = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy người dùng' });
    }

    // Nếu xóa tài khoản của người khác
    if (targetUserId !== req.user.id) {
      if (targetUser.role === 'admin') {
        return res.status(403).json({
          success: false,
          error: '⛔ Bạn không thể xóa tài khoản của một Quản trị viên khác!'
        });
      }
    } else {
      // Admin tự xóa tài khoản của chính mình
      const otherAdmins = db.prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'admin' AND is_active = 1 AND id != ?")
        .get(req.user.id).cnt;

      if (otherAdmins === 0) {
        // Là admin duy nhất -> Bắt buộc phải chuyển quyền cho 1 user
        if (!transferToUserId) {
          return res.status(400).json({
            success: false,
            needsTransfer: true,
            error: 'Bạn là Quản trị viên duy nhất. Vui lòng chuyển quyền Quản trị viên cho một Người dùng trước khi xóa tài khoản!'
          });
        }
        const candidate = db.prepare('SELECT id, name, role, is_active FROM users WHERE id = ?').get(transferToUserId);
        if (!candidate || candidate.is_active !== 1) {
          return res.status(400).json({ success: false, error: 'Người dùng được chọn để chuyển quyền không hợp lệ hoặc đã bị khóa' });
        }
        db.prepare("UPDATE users SET role = 'admin', updated_at = datetime('now','localtime') WHERE id = ?")
          .run(candidate.id);
      }
    }

    // Xóa user
    db.prepare('DELETE FROM users WHERE id = ?').run(targetUserId);

    return res.json({
      success: true,
      message: `Đã xóa tài khoản "${targetUser.name}" (${targetUser.email}) thành công!`
    });
  } catch (err) {
    console.error('Admin delete user error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi xóa người dùng' });
  }
});

// ── 5b. DESTINATIONS: Danh sách tất cả điểm đến (Admin - gồm cả tỉnh đang ẩn) ──
router.get('/destinations', (req, res) => {
  try {
    const db = getDb();
    const destinations = db.prepare('SELECT * FROM destinations ORDER BY id ASC').all();
    const result = destinations.map(d => ({
      ...d,
      highlights: (() => { try { return JSON.parse(d.highlights || '[]'); } catch { return []; } })(),
      cuisine: (() => { try { return JSON.parse(d.cuisine || '[]'); } catch { return []; } })(),
      sections: (() => { try { return JSON.parse(d.sections || '{}'); } catch { return {}; } })()
    }));
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error('Admin get destinations error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi lấy danh sách điểm đến' });
  }
});

// ── 6. DESTINATIONS: Thêm mới điểm đến (Admin) ──────────────
router.post('/destinations', (req, res) => {
  try {
    const db = getDb();
    const { name, location, category, region, description, overview, highlights, cuisine,
            travel_tips, lat, lng, image_url, banner_url, price_from, is_active } = req.body;

    if (!name || !location || !category) {
      return res.status(400).json({ success: false, error: 'Thiếu thông tin bắt buộc: tên, địa điểm, danh mục' });
    }

    const result = db.prepare(`
      INSERT INTO destinations (name, location, category, region, description, overview,
        highlights, cuisine, travel_tips, lat, lng, image_url, banner_url, price_from, is_active, created_at, updated_at)
      VALUES (@name, @location, @category, @region, @description, @overview,
        @highlights, @cuisine, @travel_tips, @lat, @lng, @image_url, @banner_url, @price_from, @is_active,
        datetime('now','localtime'), datetime('now','localtime'))
    `).run({
      name, location, category,
      region: region ? region.replace(/^Miền\s+/i, '').trim() : 'Bắc',
      description: description || null,
      overview: overview || null,
      highlights: highlights ? (Array.isArray(highlights) ? JSON.stringify(highlights) : highlights) : null,
      cuisine: cuisine ? (Array.isArray(cuisine) ? JSON.stringify(cuisine) : cuisine) : null,
      travel_tips: travel_tips || null,
      lat: lat || null,
      lng: lng || null,
      image_url: image_url || null,
      banner_url: banner_url || null,
      price_from: parseInt(price_from) || 0,
      is_active: is_active !== undefined ? parseInt(is_active) : 1,
    });

    return res.status(201).json({ success: true, id: result.lastInsertRowid, message: 'Thêm điểm đến thành công' });
  } catch (err) {
    console.error('Admin create destination error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi thêm điểm đến' });
  }
});

// ── 6b. DESTINATIONS: Cập nhật điểm đến (Admin) ──────────────
router.put('/destinations/:id', (req, res) => {
  try {
    const db = getDb();
    const { name, location, category, region, description, overview, highlights, cuisine,
            travel_tips, lat, lng, image_url, banner_url, price_from, is_active,
            population, area, license_plate, phone_code, postal_code, attractions, articles, sections } = req.body;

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
        population = COALESCE(@population, population),
        area = COALESCE(@area, area),
        license_plate = COALESCE(@license_plate, license_plate),
        phone_code = COALESCE(@phone_code, phone_code),
        postal_code = COALESCE(@postal_code, postal_code),
        attractions = COALESCE(@attractions, attractions),
        articles = COALESCE(@articles, articles),
        sections = COALESCE(@sections, sections),
        updated_at = datetime('now','localtime')
      WHERE id = @id
    `).run({
      id: parseInt(req.params.id),
      name: name || null,
      location: location || null,
      category: category || null,
      region: region ? region.replace(/^Miền\s+/i, '').trim() : null,
      description: description || null,
      overview: overview || null,
      highlights: highlights ? (Array.isArray(highlights) ? JSON.stringify(highlights) : highlights) : null,
      cuisine: cuisine ? (Array.isArray(cuisine) ? JSON.stringify(cuisine) : cuisine) : null,
      travel_tips: travel_tips || null,
      lat: lat || null,
      lng: lng || null,
      image_url: image_url || null,
      banner_url: banner_url || null,
      price_from: price_from !== undefined ? parseInt(price_from) : null,
      is_active: is_active !== undefined ? parseInt(is_active) : null,
      population: population || null,
      area: area || null,
      license_plate: license_plate || null,
      phone_code: phone_code || null,
      postal_code: postal_code || null,
      attractions: attractions ? (typeof attractions === 'object' ? JSON.stringify(attractions) : attractions) : null,
      articles: articles ? (typeof articles === 'object' ? JSON.stringify(articles) : articles) : null,
      sections: sections ? (typeof sections === 'object' ? JSON.stringify(sections) : sections) : null,
    });

    return res.json({ success: true, message: 'Cập nhật điểm đến thành công' });
  } catch (err) {
    console.error('Admin update destination error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi cập nhật điểm đến' });
  }
});

// ── 6c. DESTINATIONS: Xóa điểm đến ──────────────────────────
router.delete('/destinations/:id', (req, res) => {
  try {
    const destId = parseInt(req.params.id);
    const db = getDb();
    db.prepare('DELETE FROM destinations WHERE id = ?').run(destId);
    return res.json({ success: true, message: 'Đã xóa điểm đến khỏi hệ thống' });
  } catch (err) {
    console.error('Admin delete destination error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── 7. AI MONITORING: Lịch sử log chat AI ──────────────────
router.get('/chat-logs', (req, res) => {
  try {
    const db = getDb();
    const logs = db.prepare(`
      SELECT l.*, u.name as user_name, u.email as user_email
      FROM ai_chat_logs l
      LEFT JOIN users u ON l.user_id = u.id
      ORDER BY l.created_at DESC
      LIMIT 50
    `).all();

    return res.json({ success: true, data: logs, total: logs.length });
  } catch (err) {
    console.error('Admin chat logs error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── 8. MODERATION: Quản lý reviews ─────────────────────────
router.get('/reviews', (req, res) => {
  try {
    const db = getDb();
    const reviews = db.prepare(`
      SELECT r.*, u.name as user_name, u.email as user_email, d.name as destination_name
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      LEFT JOIN destinations d ON r.destination_id = d.id
      ORDER BY r.created_at DESC
    `).all();

    return res.json({ success: true, data: reviews, total: reviews.length });
  } catch (err) {
    console.error('Admin reviews error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

router.patch('/reviews/:id/approve', (req, res) => {
  try {
    const reviewId = parseInt(req.params.id);
    const { isApproved } = req.body;
    const db = getDb();
    db.prepare('UPDATE reviews SET is_approved = ?, updated_at = datetime(\'now\',\'localtime\') WHERE id = ?')
      .run(isApproved ? 1 : 0, reviewId);

    return res.json({
      success: true,
      message: isApproved ? 'Đã phê duyệt đánh giá hiển thị công khai' : 'Đã ẩn đánh giá khỏi cộng đồng'
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

router.delete('/reviews/:id', (req, res) => {
  try {
    const reviewId = parseInt(req.params.id);
    const db = getDb();
    db.prepare('DELETE FROM reviews WHERE id = ?').run(reviewId);
    return res.json({ success: true, message: 'Đã xóa đánh giá vi phạm' });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

module.exports = router;
