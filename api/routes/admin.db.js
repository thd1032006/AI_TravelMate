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
const { syncDestinationAttractionsToCandidatePlaces } = require('../../scripts/import-admin-2025');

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
      SELECT u.id, u.name, u.email, u.role, u.is_active, u.created_at, u.plain_password, u.password,
             COUNT(t.id) as trip_count
      FROM users u
      LEFT JOIN trips t ON u.id = t.user_id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `).all();

    const visibleUsers = users.map(({ password, plain_password, ...user }) => {
      let passwordAvailable = false;
      if (typeof plain_password === 'string' && plain_password.length) {
        try { passwordAvailable = bcrypt.compareSync(plain_password, password); }
        catch { /* Bản lưu cũ không thể xác thực. */ }
      }
      return {
        ...user,
        plain_password: typeof plain_password === 'string' && plain_password.length ? plain_password : null,
        password_matches_login: passwordAvailable,
      };
    });
    return res.json({ success: true, data: visibleUsers, total: users.length });
  } catch (err) {
    console.error('Admin users error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── 3. USERS: Admin tạo tài khoản người dùng ───────────────
router.post('/users', (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, error: 'Mật khẩu phải từ 6 ký tự' });
    }

    const assignedRole = 'user';

    const db = getDb();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase().trim());
    if (existing) {
      return res.status(409).json({ success: false, error: 'Email này đã tồn tại trong hệ thống' });
    }

    const hash = bcrypt.hashSync(password, 10);
    const result = db.prepare(`
      INSERT INTO users (name, email, password, plain_password, avatar, role, is_active)
      VALUES (@name, @email, @password, @plain_password, @avatar, @role, 1)
    `).run({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hash,
      plain_password: password,
      avatar: name.trim()[0].toUpperCase(),
      role: assignedRole,
    });

    return res.status(201).json({
      success: true,
      data: { id: result.lastInsertRowid, role: assignedRole },
      message: 'Đã tạo tài khoản người dùng thành công!'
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

    // If deactivating user, revoke all their active sessions immediately
    if (!isActive) {
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(targetUserId);
    }

    // Log admin action to audit_logs
    try {
      db.prepare('INSERT INTO audit_logs (admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)')
        .run(req.user.id, isActive ? 'activate_user' : 'lock_user', 'user', targetUserId, JSON.stringify({ isActive }));
    } catch {}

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

// ── 5c. USERS: Đặt lại mật khẩu tài khoản (Admin) ─────────
router.patch('/users/:id/password', (req, res) => {
  try {
    const targetUserId = parseInt(req.params.id);
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, error: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
    }

    const db = getDb();
    const targetUser = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy người dùng' });
    }

    const hash = bcrypt.hashSync(newPassword, 10);
    db.prepare('UPDATE users SET password = ?, plain_password = ?, updated_at = datetime(\'now\',\'localtime\') WHERE id = ?')
      .run(hash, newPassword, targetUserId);

    // Revoke target user sessions so they log in with new password
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(targetUserId);

    // Audit log
    try {
      db.prepare('INSERT INTO audit_logs (admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)')
        .run(req.user.id, 'reset_password', 'user', targetUserId, JSON.stringify({ email: targetUser.email }));
    } catch {}

    return res.json({
      success: true,
      plain_password: newPassword,
      message: `Đã đổi mật khẩu cho tài khoản "${targetUser.name}" thành: ${newPassword}`
    });
  } catch (err) {
    console.error('Admin reset password error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi đổi mật khẩu' });
  }
});

// ── 5d. USERS: Xóa nhiều tài khoản (Bulk Delete) ───────────
router.post('/users/bulk-delete', (req, res) => {
  try {
    const db = getDb();
    const { ids, deleteTestUsers } = req.body;

    let targetIds = [];

    if (deleteTestUsers) {
      // Find all test/temporary users created by automated tests
      const testRows = db.prepare(`
        SELECT id, role, email FROM users
        WHERE email LIKE 'test_security_%'
           OR email LIKE 'lock_test_%'
           OR email LIKE 'user_alpha_%'
           OR email LIKE 'user_beta_%'
           OR email LIKE 'flow_user_%'
           OR email LIKE 'pwd_change_%'
      `).all();
      targetIds = testRows.map(r => r.id);
    } else if (Array.isArray(ids)) {
      targetIds = ids.map(x => parseInt(x)).filter(Boolean);
    }

    if (targetIds.length === 0) {
      return res.status(400).json({ success: false, error: 'Chưa có tài khoản nào được chọn để xóa' });
    }

    // Never delete current admin and never delete other admins via bulk
    const safeIds = [];
    const skippedAdmins = [];

    for (const uid of targetIds) {
      if (uid === req.user.id) {
        continue;
      }
      const u = db.prepare('SELECT id, role, name, email FROM users WHERE id = ?').get(uid);
      if (u) {
        if (u.role === 'admin') {
          skippedAdmins.push(u.name);
        } else {
          safeIds.push(uid);
        }
      }
    }

    if (safeIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: skippedAdmins.length > 0 ? 'Không thể xóa các tài khoản Quản trị viên!' : 'Không có tài khoản hợp lệ để xóa'
      });
    }

    // Execute bulk delete in transaction
    const deleteMany = db.transaction((idList) => {
      const stmt = db.prepare('DELETE FROM users WHERE id = ?');
      let count = 0;
      for (const id of idList) {
        stmt.run(id);
        count++;
      }
      return count;
    });

    const deletedCount = deleteMany(safeIds);

    // Audit log
    try {
      db.prepare('INSERT INTO audit_logs (admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)')
        .run(req.user.id, 'bulk_delete_users', 'user', null, JSON.stringify({ deletedCount, safeIds }));
    } catch {}

    let msg = `Đã xóa thành công ${deletedCount} tài khoản người dùng!`;
    if (skippedAdmins.length > 0) {
      msg += ` (Đã bỏ qua ${skippedAdmins.length} tài khoản Admin để bảo đảm an toàn)`;
    }

    return res.json({ success: true, count: deletedCount, message: msg });
  } catch (err) {
    console.error('Admin bulk delete error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi xóa hàng loạt' });
  }
});

// ── 5e. USERS: Khóa / Mở khóa hàng loạt (Bulk Status) ──────
router.post('/users/bulk-status', (req, res) => {
  try {
    const { ids, isActive } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, error: 'Chưa có tài khoản nào được chọn' });
    }

    const db = getDb();
    const safeIds = ids.map(x => parseInt(x)).filter(id => id && id !== req.user.id);

    const updateStatus = db.transaction((idList, activeVal) => {
      const stmt = db.prepare('UPDATE users SET is_active = ?, updated_at = datetime(\'now\',\'localtime\') WHERE id = ?');
      const delSession = db.prepare('DELETE FROM sessions WHERE user_id = ?');
      let count = 0;
      for (const id of idList) {
        stmt.run(activeVal ? 1 : 0, id);
        if (!activeVal) delSession.run(id);
        count++;
      }
      return count;
    });

    const updatedCount = updateStatus(safeIds, Boolean(isActive));

    return res.json({
      success: true,
      count: updatedCount,
      message: `Đã ${isActive ? 'mở khóa' : 'khóa'} ${updatedCount} tài khoản thành công!`
    });
  } catch (err) {
    console.error('Admin bulk status error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi đổi trạng thái hàng loạt' });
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

    try { syncDestinationAttractionsToCandidatePlaces(db, Number(result.lastInsertRowid)); } catch {}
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

    try { syncDestinationAttractionsToCandidatePlaces(db, parseInt(req.params.id)); } catch {}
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
    db.prepare("UPDATE candidate_places SET is_active = 0, updated_at = datetime('now','localtime') WHERE destination_id = ?").run(destId);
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

// ── 9. MODERATION: Quản lý báo cáo vi phạm (Content Reports) ─
router.get('/reports', (req, res) => {
  try {
    const db = getDb();
    const reports = db.prepare(`
      SELECT cr.*, 
             u.name as reporter_name, 
             u.email as reporter_email,
             ct.title as target_title,
             ct.user_id as post_author_id,
             ct.status as target_status
      FROM content_reports cr
      LEFT JOIN users u ON cr.reporter_id = u.id
      LEFT JOIN community_trips ct ON cr.item_id = ct.id
      ORDER BY cr.created_at DESC
    `).all();

    return res.json({ success: true, data: reports, total: reports.length });
  } catch (err) {
    console.error('Admin reports error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi tải báo cáo' });
  }
});

router.patch('/reports/:id/resolve', (req, res) => {
  try {
    const reportId = parseInt(req.params.id);
    const { action } = req.body; // 'hide', 'delete', 'dismiss'
    const db = getDb();

    const report = db.prepare('SELECT * FROM content_reports WHERE id = ?').get(reportId);
    if (!report) return res.status(404).json({ success: false, error: 'Không tìm thấy báo cáo' });

    if (action === 'hide') {
      db.prepare('UPDATE community_trips SET status = \'hidden\' WHERE id = ?').run(report.item_id);
    } else if (action === 'delete') {
      db.prepare('DELETE FROM community_comments WHERE post_id = ?').run(report.item_id);
      db.prepare('DELETE FROM community_trips WHERE id = ?').run(report.item_id);
    }

    db.prepare('UPDATE content_reports SET status = \'resolved\' WHERE id = ?').run(reportId);

    // Audit log
    try {
      db.prepare('INSERT INTO audit_logs (admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)')
        .run(req.user.id, 'resolve_report', 'report', reportId, JSON.stringify({ action: action || 'resolved' }));
    } catch {}

    return res.json({ success: true, message: 'Đã xử lý báo cáo vi phạm thành công' });
  } catch (err) {
    console.error('Admin resolve report error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi xử lý báo cáo' });
  }
});

// ── 10. AUDIT LOGS: Nhật ký thao tác quản trị ──────────────
router.get('/audit-logs', (req, res) => {
  try {
    const db = getDb();
    const logs = db.prepare(`
      SELECT a.*, u.name as admin_name, u.email as admin_email
      FROM audit_logs a
      LEFT JOIN users u ON a.admin_id = u.id
      ORDER BY a.created_at DESC LIMIT 50
    `).all();
    return res.json({ success: true, data: logs });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server khi tải nhật ký' });
  }
});

// ── 11. ENRICHMENT COVERAGE, WORKER LOGS, MODERATION QUEUE & FIELD LOCKS ──
const { ADMIN_UNITS_34 } = require('../../database/vietnam-admin-2025');

function parseJsonCol(raw, fallback) {
  try {
    const v = JSON.parse(raw || 'null');
    return v == null ? fallback : v;
  } catch {
    return fallback;
  }
}

router.get('/enrichment/coverage', (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare(`
      SELECT place_id, destination_id, former_province, former_province_code, category, entity_type,
             coord_status, lat, lng, image_url, image_verified, image_license, opening_hours,
             hours_verified, description, source_url, checked_at, last_verified_at, locked_fields_json
      FROM candidate_places
      WHERE is_active = 1 AND place_id NOT LIKE '%:cui:%'
    `).all();

    const ninetyDaysAgo = Date.now() - 90 * 86400000;
    const byDest = new Map();
    for (const u of ADMIN_UNITS_34) {
      byDest.set(u.destinationId, {
        destinationId: u.destinationId,
        adminCode: u.adminCode,
        name: u.name,
        officialName: u.officialName,
        merged: u.merged,
        totalPlaces: 0,
        verifiedCoords: 0,
        verifiedLicensedImages: 0,
        overdueSources: 0,
        missingDescription: 0,
        missingHours: 0,
        lockedPlaces: 0,
        byFormerArea: Object.fromEntries(u.formerUnits.map(f => [f.oldCode, {
          oldCode: f.oldCode,
          name: f.name,
          totalPlaces: 0,
          verifiedCoords: 0,
          verifiedLicensedImages: 0,
          overdueSources: 0,
          missingCoords: 0
        }]))
      });
    }

    for (const r of rows) {
      const bucket = byDest.get(Number(r.destination_id));
      if (!bucket) continue;
      const hasCoord = r.coord_status === 'verified' && r.lat != null && r.lng != null;
      const hasLicensedImg = Boolean(r.image_verified && r.image_license);
      const verifiedTs = Date.parse(r.last_verified_at || r.checked_at || '');
      const isOverdue = !Number.isFinite(verifiedTs) || verifiedTs < ninetyDaysAgo;
      const locked = parseJsonCol(r.locked_fields_json, []);

      bucket.totalPlaces++;
      if (hasCoord) bucket.verifiedCoords++;
      if (hasLicensedImg) bucket.verifiedLicensedImages++;
      if (isOverdue) bucket.overdueSources++;
      if (!r.description || r.description.trim().length < 20) bucket.missingDescription++;
      if (!r.opening_hours) bucket.missingHours++;
      if (Array.isArray(locked) && locked.length) bucket.lockedPlaces++;

      const fArea = r.former_province_code ? bucket.byFormerArea[r.former_province_code] : null;
      if (fArea) {
        fArea.totalPlaces++;
        if (hasCoord) fArea.verifiedCoords++;
        else fArea.missingCoords++;
        if (hasLicensedImg) fArea.verifiedLicensedImages++;
        if (isOverdue) fArea.overdueSources++;
      }
    }

    const lastJob = db.prepare('SELECT * FROM enrichment_jobs ORDER BY started_at DESC LIMIT 1').get() || null;
    const pendingQueueCount = db.prepare("SELECT COUNT(*) as c FROM enrichment_queue WHERE status = 'pending'").get().c;

    const provinces = [...byDest.values()].map(b => ({
      ...b,
      byFormerArea: Object.values(b.byFormerArea)
    }));

    return res.json({
      success: true,
      data: {
        summary: {
          totalProvinces: provinces.length,
          totalActivePlaces: rows.length,
          verifiedCoords: provinces.reduce((s, p) => s + p.verifiedCoords, 0),
          verifiedLicensedImages: provinces.reduce((s, p) => s + p.verifiedLicensedImages, 0),
          overdueSources: provinces.reduce((s, p) => s + p.overdueSources, 0),
          pendingQueueCount
        },
        lastJob,
        provinces
      }
    });
  } catch (err) {
    console.error('Admin enrichment coverage error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi tải báo cáo độ phủ dữ liệu' });
  }
});

router.get('/enrichment/jobs', (req, res) => {
  try {
    const db = getDb();
    const jobs = db.prepare('SELECT * FROM enrichment_jobs ORDER BY started_at DESC LIMIT 30').all()
      .map(j => ({ ...j, summary: parseJsonCol(j.summary_json, {}) }));
    return res.json({ success: true, data: jobs });
  } catch {
    return res.status(500).json({ success: false, error: 'Lỗi tải nhật ký tác vụ nền' });
  }
});

router.get('/enrichment/queue', (req, res) => {
  try {
    const db = getDb();
    const status = String(req.query.status || 'pending');
    const items = db.prepare(
      status === 'all'
        ? 'SELECT * FROM enrichment_queue ORDER BY created_at DESC LIMIT 100'
        : 'SELECT * FROM enrichment_queue WHERE status = ? ORDER BY created_at DESC LIMIT 100'
    ).all(...(status === 'all' ? [] : [status]))
      .map(row => ({
        ...row,
        proposed: parseJsonCol(row.proposed_json, {}),
        before: parseJsonCol(row.before_json, {}),
        diff: parseJsonCol(row.diff_json, {})
      }));
    return res.json({ success: true, total: items.length, data: items });
  } catch {
    return res.status(500).json({ success: false, error: 'Lỗi tải hàng chờ duyệt dữ liệu' });
  }
});

router.post('/enrichment/queue/:id/approve', (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id, 10);
    const note = String(req.body?.note || '').trim().slice(0, 500);
    const item = db.prepare('SELECT * FROM enrichment_queue WHERE id = ?').get(id);
    if (!item) return res.status(404).json({ success: false, error: 'Không tìm thấy mục hàng chờ' });
    if (item.status !== 'pending') return res.status(409).json({ success: false, error: 'Mục này đã được xử lý trước đó' });

    const proposed = parseJsonCol(item.proposed_json, {});
    const targetId = item.target_place_id || proposed.place_id;
    if (!targetId || !proposed.name) return res.status(400).json({ success: false, error: 'Dữ liệu đề xuất thiếu place_id hoặc tên' });

    db.transaction(() => {
      const existing = db.prepare('SELECT * FROM candidate_places WHERE place_id = ?').get(targetId);
      const locked = new Set(existing ? parseJsonCol(existing.locked_fields_json, []) : []);
      const snapshotBefore = existing ? {
        name: existing.name, category: existing.category, address: existing.address,
        phone: existing.phone, open_status: existing.open_status, description: existing.description,
        image_url: existing.image_url, lat: existing.lat, lng: existing.lng, is_active: existing.is_active
      } : { _created: true };

      if (existing) {
        db.prepare(`
          UPDATE candidate_places
          SET name = @name, category = @category, address = @address, phone = @phone,
              open_status = @open_status, description = @description, image_url = @image_url,
              lat = COALESCE(@lat, lat), lng = COALESCE(@lng, lng),
              coord_status = CASE WHEN @lat IS NOT NULL AND @lng IS NOT NULL THEN 'verified' ELSE coord_status END,
              evidence_url = COALESCE(@evidence_url, evidence_url),
              source_name = COALESCE(@source_name, source_name),
              last_verified_at = datetime('now','localtime'),
              updated_at = datetime('now','localtime')
          WHERE place_id = @place_id
        `).run({
          place_id: targetId,
          name: locked.has('name') ? existing.name : (proposed.name || existing.name),
          category: locked.has('category') ? existing.category : (proposed.category || existing.category),
          address: locked.has('address') ? existing.address : (proposed.address ?? existing.address),
          phone: locked.has('phone') ? existing.phone : (proposed.phone ?? existing.phone),
          open_status: proposed.open_status || existing.open_status,
          description: locked.has('description') ? existing.description : (proposed.description ?? existing.description),
          image_url: locked.has('image_url') ? existing.image_url : (proposed.image_url ?? existing.image_url),
          lat: locked.has('coords') ? null : (proposed.lat ?? null),
          lng: locked.has('coords') ? null : (proposed.lng ?? null),
          evidence_url: proposed.evidence_url || item.evidence_url || null,
          source_name: proposed.source_name || item.source_name || null
        });
      } else {
        db.prepare(`
          INSERT INTO candidate_places (
            place_id, name, destination_id, destination_name, category, entity_type,
            lat, lng, address, phone, open_status, description, image_url,
            former_province, former_province_code, coord_status, evidence_url, source_name,
            tags, record_origin, tourism_url, is_active, last_verified_at
          ) VALUES (
            @place_id, @name, @destination_id, @destination_name, @category, @entity_type,
            @lat, @lng, @address, @phone, @open_status, @description, @image_url,
            @former_province, @former_province_code, @coord_status, @evidence_url, @source_name,
            @tags, 'admin_approved_enrichment', @tourism_url, 1, datetime('now','localtime')
          )
        `).run({
          place_id: targetId,
          name: proposed.name,
          destination_id: proposed.destination_id || item.destination_id,
          destination_name: proposed.destination_name || '',
          category: proposed.category || 'tham_quan',
          entity_type: proposed.entity_type || 'attraction',
          lat: proposed.lat ?? null,
          lng: proposed.lng ?? null,
          address: proposed.address || '',
          phone: proposed.phone || null,
          open_status: proposed.open_status || 'open',
          description: proposed.description || '',
          image_url: proposed.image_url || null,
          former_province: proposed.former_province || item.former_province || null,
          former_province_code: proposed.former_province_code || item.former_province_code || null,
          coord_status: proposed.lat != null && proposed.lng != null ? 'verified' : 'missing',
          evidence_url: proposed.evidence_url || item.evidence_url || null,
          source_name: proposed.source_name || item.source_name || null,
          tags: JSON.stringify(Array.isArray(proposed.tags) ? proposed.tags : []),
          tourism_url: proposed.destination_id ? `/destination-detail.html?id=${proposed.destination_id}` : null
        });
      }

      db.prepare(`
        UPDATE enrichment_queue
        SET status = 'approved', target_place_id = ?, before_json = ?, reviewed_by = ?,
            reviewed_at = datetime('now','localtime'), review_note = ?, updated_at = datetime('now','localtime')
        WHERE id = ?
      `).run(targetId, JSON.stringify(snapshotBefore), req.user.id, note || null, id);

      db.prepare('INSERT INTO audit_logs (admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)')
        .run(req.user.id, 'approve_enrichment', 'enrichment_queue', id, JSON.stringify({ targetId, note }));
    })();

    return res.json({ success: true, message: 'Đã duyệt và công bố thay đổi dữ liệu.' });
  } catch (err) {
    console.error('Approve enrichment error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi khi duyệt đề xuất dữ liệu' });
  }
});

router.post('/enrichment/queue/:id/reject', (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id, 10);
    const note = String(req.body?.note || '').trim().slice(0, 500);
    const item = db.prepare('SELECT id, status FROM enrichment_queue WHERE id = ?').get(id);
    if (!item) return res.status(404).json({ success: false, error: 'Không tìm thấy mục hàng chờ' });
    if (item.status !== 'pending') return res.status(409).json({ success: false, error: 'Mục này đã được xử lý trước đó' });

    db.prepare(`
      UPDATE enrichment_queue
      SET status = 'rejected', reviewed_by = ?, reviewed_at = datetime('now','localtime'),
          review_note = ?, updated_at = datetime('now','localtime')
      WHERE id = ?
    `).run(req.user.id, note || null, id);
    db.prepare('INSERT INTO audit_logs (admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)')
      .run(req.user.id, 'reject_enrichment', 'enrichment_queue', id, JSON.stringify({ note }));
    return res.json({ success: true, message: 'Đã từ chối đề xuất dữ liệu.' });
  } catch {
    return res.status(500).json({ success: false, error: 'Lỗi khi từ chối đề xuất dữ liệu' });
  }
});

router.post('/enrichment/queue/:id/revert', (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id, 10);
    const item = db.prepare('SELECT * FROM enrichment_queue WHERE id = ?').get(id);
    if (!item) return res.status(404).json({ success: false, error: 'Không tìm thấy mục hàng chờ' });
    if (item.status !== 'approved') return res.status(409).json({ success: false, error: 'Chỉ hoàn tác được các mục đã duyệt' });

    const before = parseJsonCol(item.before_json, {});
    const targetId = item.target_place_id;
    db.transaction(() => {
      if (before._created && targetId) {
        db.prepare("UPDATE candidate_places SET is_active = 0, updated_at = datetime('now','localtime') WHERE place_id = ?").run(targetId);
      } else if (targetId) {
        db.prepare(`
          UPDATE candidate_places
          SET name = COALESCE(@name, name),
              category = COALESCE(@category, category),
              address = @address,
              phone = @phone,
              open_status = COALESCE(@open_status, open_status),
              description = @description,
              image_url = @image_url,
              lat = @lat,
              lng = @lng,
              updated_at = datetime('now','localtime')
          WHERE place_id = @place_id
        `).run({
          place_id: targetId,
          name: before.name ?? null,
          category: before.category ?? null,
          address: before.address ?? null,
          phone: before.phone ?? null,
          open_status: before.open_status ?? null,
          description: before.description ?? null,
          image_url: before.image_url ?? null,
          lat: before.lat ?? null,
          lng: before.lng ?? null
        });
      }
      db.prepare("UPDATE enrichment_queue SET status = 'reverted', updated_at = datetime('now','localtime') WHERE id = ?").run(id);
      db.prepare('INSERT INTO audit_logs (admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)')
        .run(req.user.id, 'revert_enrichment', 'enrichment_queue', id, JSON.stringify({ targetId }));
    })();
    return res.json({ success: true, message: 'Đã hoàn tác thay đổi dữ liệu về trạng thái trước duyệt.' });
  } catch (err) {
    console.error('Revert enrichment error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi khi hoàn tác thay đổi' });
  }
});

router.patch('/places/:placeId/locks', (req, res) => {
  try {
    const db = getDb();
    const placeId = String(req.params.placeId || '').trim();
    const allowed = new Set(['name', 'category', 'address', 'phone', 'description', 'coords', 'image_url', 'opening_hours']);
    const fields = Array.isArray(req.body?.lockedFields)
      ? [...new Set(req.body.lockedFields.map(String).filter(f => allowed.has(f)))]
      : null;
    if (!fields) return res.status(400).json({ success: false, error: 'Truyền mảng lockedFields hợp lệ' });

    const existing = db.prepare('SELECT place_id FROM candidate_places WHERE place_id = ?').get(placeId);
    if (!existing) return res.status(404).json({ success: false, error: 'Không tìm thấy địa điểm' });

    db.prepare("UPDATE candidate_places SET locked_fields_json = ?, updated_at = datetime('now','localtime') WHERE place_id = ?")
      .run(JSON.stringify(fields), placeId);
    db.prepare('INSERT INTO audit_logs (admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)')
      .run(req.user.id, 'lock_place_fields', 'place', null, JSON.stringify({ placeId, lockedFields: fields }));
    return res.json({ success: true, data: { placeId, lockedFields: fields } });
  } catch {
    return res.status(500).json({ success: false, error: 'Lỗi cập nhật khóa trường dữ liệu' });
  }
});

module.exports = router;
