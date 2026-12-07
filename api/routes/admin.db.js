'use strict';
/**
 * AI TravelMate - API Route: Admin Management (với SQLite)
 * Tất cả các endpoints ở đây đều yêu cầu quyền Quản trị viên (Admin)
 */

const { closeAccount } = require('../../backend/services/community.service');
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { getDb } = require('../../database/db');
const { requireAdmin } = require('../../backend/middleware/auth.middleware');
const { syncDestinationAttractionsToCandidatePlaces } = require('../../scripts/import-admin-2025');

// Middleware kiểm tra quyền Admin nghiêm ngặt (yêu cầu role='admin' VÀ phiên đăng nhập qua cổng Admin)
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
      totalCommunityPosts: db.prepare('SELECT COUNT(*) as cnt FROM published_community').get().cnt,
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
      WHERE u.deleted_at IS NULL
      GROUP BY u.id
      ORDER BY u.id ASC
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

    // If demoting from admin to user, revoke admin sessions immediately
    if (role !== 'admin') {
      db.prepare("DELETE FROM sessions WHERE user_id = ? AND auth_portal = 'admin'").run(targetUserId);
    }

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
    const updated=db.prepare('UPDATE users SET is_active = ?, updated_at = datetime(\'now\',\'localtime\') WHERE id = ? AND deleted_at IS NULL')
      .run(isActive ? 1 : 0, targetUserId);
    if (!updated.changes) return res.status(404).json({success:false,error:'Tài khoản không còn tồn tại'});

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
    db.transaction(() => closeAccount(db,targetUserId,req.user.id)).immediate();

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

// ── 8. MODERATION: Kiểm duyệt cộng đồng & đánh giá ─────────
function serializeModerationPost(db, row) {
  const { parseImageUrls } = require('../../backend/services/community.service');
  const images = parseImageUrls(row.images_json || (row.cover_image ? [row.cover_image] : []));
  let destArr = [];
  try { destArr = JSON.parse(row.destinations || '[]'); } catch { destArr = []; }
  const statusNorm = row.status === 'pending' ? 'pending' : (row.status || 'published');
  return {
    ...row,
    status: statusNorm,
    is_approved: statusNorm === 'published' ? 1 : 0,
    destinations: destArr,
    destination_name: row.dest_name || destArr[0] || row.place_name || 'Việt Nam',
    cover_image: images[0] || row.cover_image || null,
    images
  };
}

router.get('/community', (req, res) => {
  try {
    const db = getDb();
    const filterStatus = String(req.query.status || 'all').toLowerCase();
    let where = "u.deleted_at IS NULL AND coalesce(ct.status, 'published') IN ('pending', 'published', 'hidden')";
    const params = [];
    if (filterStatus === 'pending') {
      where = "u.deleted_at IS NULL AND ct.status = 'pending'";
    } else if (filterStatus === 'published') {
      where = "u.deleted_at IS NULL AND coalesce(ct.status, 'published') = 'published'";
    }
    const rows = db.prepare(`
      SELECT ct.*, u.name as user_name, u.email as user_email, u.role as user_role,
             d.name as dest_name, r.rating as review_rating,
             (SELECT COUNT(*) FROM content_reports cr WHERE cr.item_type IN ('trip','post') AND cr.item_id = ct.id AND cr.status = 'pending' AND coalesce(cr.is_fixture,0) = 0) as pending_report_count
      FROM community_trips ct
      JOIN users u ON u.id = ct.user_id
      LEFT JOIN destinations d ON d.id = ct.destination_id
      LEFT JOIN reviews r ON r.id = ct.review_id
      WHERE ${where}
      ORDER BY CASE coalesce(ct.status, 'published') WHEN 'pending' THEN 0 ELSE 1 END, ct.created_at DESC, ct.id DESC
    `).all(...params);
    const data = rows.map(row => serializeModerationPost(db, {
      ...row,
      rating: row.rating != null ? row.rating : (row.review_rating != null ? row.review_rating : null)
    }));
    return res.json({ success: true, data, total: data.length });
  } catch (err) {
    console.error('Admin community list error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

router.get('/community/:id', (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id, 10);
    const row = db.prepare(`
      SELECT ct.*, u.name as user_name, u.email as user_email, u.role as user_role,
             d.name as dest_name, r.rating as review_rating,
             (SELECT COUNT(*) FROM content_reports cr WHERE cr.item_type IN ('trip','post') AND cr.item_id = ct.id AND cr.status = 'pending' AND coalesce(cr.is_fixture,0) = 0) as pending_report_count
      FROM community_trips ct
      JOIN users u ON u.id = ct.user_id
      LEFT JOIN destinations d ON d.id = ct.destination_id
      LEFT JOIN reviews r ON r.id = ct.review_id
      WHERE ct.id = ? AND coalesce(ct.status, 'published') != 'deleted'
    `).get(id);
    if (!row) return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });
    return res.json({
      success: true,
      data: serializeModerationPost(db, {
        ...row,
        rating: row.rating != null ? row.rating : (row.review_rating != null ? row.review_rating : null)
      })
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

router.patch('/community/:id/approve', (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id, 10);
    const approved = req.body?.approved !== undefined ? Boolean(req.body.approved) : true;
    const nextStatus = approved ? 'published' : 'pending';
    const { notify, recomputeDestinationRating } = require('../../backend/services/community.service');

    const post = db.prepare('SELECT * FROM community_trips WHERE id = ?').get(id);
    if (!post || post.status === 'deleted') {
      return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });
    }

    db.transaction(() => {
      db.prepare("UPDATE community_trips SET status = ?, updated_at = datetime('now','localtime') WHERE id = ?")
        .run(nextStatus, id);

      const linkedReview = post.review_id
        ? db.prepare('SELECT id, destination_id FROM reviews WHERE id = ?').get(post.review_id)
        : db.prepare('SELECT id, destination_id FROM reviews WHERE community_post_id = ?').get(id);

      if (linkedReview) {
        db.prepare("UPDATE reviews SET is_approved = ?, updated_at = datetime('now','localtime') WHERE id = ?")
          .run(approved ? 1 : 0, linkedReview.id);
        if (linkedReview.destination_id || post.destination_id) {
          recomputeDestinationRating(db, linkedReview.destination_id || post.destination_id);
        }
      }

      if (approved) {
        notify(
          db,
          post.user_id,
          req.user.id,
          'post_approved',
          `Bài viết “${post.title}” của bạn đã được phê duyệt và hiển thị công khai.`,
          id
        );
      }
      db.prepare('INSERT INTO audit_logs (admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)')
        .run(req.user.id, approved ? 'approve_community_post' : 'pending_community_post', 'community', id, JSON.stringify({ status: nextStatus }));
    }).immediate();

    return res.json({
      success: true,
      status: nextStatus,
      message: approved ? 'Đã kiểm duyệt và hiển thị bài viết công khai.' : 'Đã chuyển bài viết sang trạng thái chờ kiểm duyệt.'
    });
  } catch (err) {
    console.error('Admin approve community error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

router.delete('/community/:id', (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id, 10);
    const reason = String(req.body?.reason || '').trim() || 'Bài viết vi phạm tiêu chuẩn cộng đồng';
    const post = db.prepare("SELECT * FROM community_trips WHERE id = ? AND coalesce(status, 'published') != 'deleted'").get(id);
    if (!post) return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });

    const { removePost } = require('../../backend/services/community.service');
    db.transaction(() => {
      removePost(db, post, req.user.id, reason, true);
      db.prepare('INSERT INTO audit_logs (admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)')
        .run(req.user.id, 'delete_community_post', 'community', id, JSON.stringify({ reason }));
    }).immediate();

    return res.json({ success: true, message: 'Đã xóa bài viết vi phạm và gửi cảnh báo tới tác giả.' });
  } catch (err) {
    console.error('Admin delete community error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

router.get('/reviews', (req, res) => {
  try {
    const db = getDb();
    const reviews = db.prepare(`
      SELECT r.*, u.name as user_name, u.email as user_email, d.name as destination_name
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      LEFT JOIN destinations d ON r.destination_id = d.id
      ORDER BY r.is_approved ASC, r.created_at DESC
    `).all();

    return res.json({ success: true, data: reviews, total: reviews.length });
  } catch (err) {
    console.error('Admin reviews error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

router.patch('/reviews/:id/approve', (req, res) => {
  try {
    const reviewId = parseInt(req.params.id, 10);
    const approved = Boolean(req.body?.isApproved);
    const db = getDb();
    const { notify, recomputeDestinationRating } = require('../../backend/services/community.service');
    const r = db.prepare('SELECT * FROM reviews WHERE id = ?').get(reviewId);
    if (!r) return res.status(404).json({ success: false, error: 'Không tìm thấy đánh giá' });

    db.transaction(() => {
      db.prepare("UPDATE reviews SET is_approved = ?, updated_at = datetime('now','localtime') WHERE id = ?")
        .run(approved ? 1 : 0, reviewId);
      if (r.community_post_id) {
        db.prepare("UPDATE community_trips SET status = ?, updated_at = datetime('now','localtime') WHERE id = ?")
          .run(approved ? 'published' : 'pending', r.community_post_id);
      }
      if (r.destination_id) recomputeDestinationRating(db, r.destination_id);
      if (approved) {
        notify(
          db,
          r.user_id,
          req.user.id,
          'post_approved',
          `Bài viết “${r.title || 'Đánh giá trải nghiệm'}” của bạn đã được phê duyệt và hiển thị công khai.`,
          r.community_post_id || null
        );
      }
    }).immediate();

    return res.json({
      success: true,
      message: approved ? 'Đã phê duyệt đánh giá hiển thị công khai' : 'Đã chuyển đánh giá về chờ kiểm duyệt'
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

router.delete('/reviews/:id', (req, res) => {
  try {
    const reviewId = parseInt(req.params.id, 10);
    const reason = String(req.body?.reason || '').trim() || 'Nội dung vi phạm tiêu chuẩn cộng đồng';
    const db = getDb();
    const { notify, removePost, recomputeDestinationRating } = require('../../backend/services/community.service');
    const r = db.prepare('SELECT * FROM reviews WHERE id = ?').get(reviewId);
    if (!r) return res.status(404).json({ success: false, error: 'Không tìm thấy đánh giá' });

    db.transaction(() => {
      const linkedPost = r.community_post_id
        ? db.prepare('SELECT * FROM community_trips WHERE id = ?').get(r.community_post_id)
        : db.prepare('SELECT * FROM community_trips WHERE review_id = ?').get(reviewId);
      if (linkedPost) {
        removePost(db, linkedPost, req.user.id, reason, true);
      } else {
        db.prepare('DELETE FROM reviews WHERE id = ?').run(reviewId);
        if (r.destination_id) recomputeDestinationRating(db, r.destination_id);
        notify(db, r.user_id, req.user.id, 'post_removed', `Bài “${r.title || 'Đánh giá'}” đã bị xoá. Lý do: ${reason}`, null, null, null, 'warning');
      }
    }).immediate();
    return res.json({ success: true, message: 'Đã xóa đánh giá vi phạm' });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── 9. MODERATION: Quản lý báo cáo vi phạm (Content Reports) ─
const reportQuery = `
      SELECT cr.*, 
             u.name as reporter_name, 
             u.email as reporter_email,
             coalesce(ct.title,cr.target_snapshot) as target_title, handler.name as handler_name,
             ct.user_id as post_author_id,
             CASE WHEN ct.id IS NOT NULL THEN coalesce(ct.status,'published') END as target_status
      FROM content_reports cr
      LEFT JOIN users u ON cr.reporter_id = u.id
      LEFT JOIN users handler ON handler.id=cr.handled_by
      LEFT JOIN community_trips ct ON cr.item_id = ct.id AND cr.item_type IN ('trip','post')
      WHERE coalesce(cr.is_fixture,0)=0
    `;
router.get('/reports/:id', (req,res) => {
  const row=getDb().prepare(reportQuery+' AND cr.id=?').get(req.params.id);
  if (!row) return res.status(404).json({success:false,error:'Không tìm thấy báo cáo'});
  res.json({success:true,data:row});
});
router.get('/reports', (req, res) => {
  try {
    const reports=getDb().prepare(reportQuery+' ORDER BY cr.created_at DESC, cr.id DESC').all();

    return res.json({ success: true, data: reports, total: reports.length });
  } catch (err) {
    console.error('Admin reports error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi tải báo cáo' });
  }
});

router.patch('/reports/:id/resolve', (req, res) => {
  try {
    const reportId = parseInt(req.params.id);
    const { action } = req.body;
    const reason = String(req.body.reason || '').trim();
    if (!['dismiss','delete'].includes(action) || (action === 'delete' && !reason))
      return res.status(400).json({ success:false, error:'Hãy chọn cách xử lý và nhập lý do xoá bài.' });
    const db = getDb();
    const { finishReport, removePost } = require('../../backend/services/community.service');
    const error = db.transaction(() => {
      const report = db.prepare('SELECT * FROM content_reports WHERE id=? AND is_fixture=0').get(reportId);
      if (!report) return [404,'Không tìm thấy báo cáo'];
      if (report.status !== 'pending') return report.decision === action ? null : [409,'Báo cáo đã có quyết định khác'];
      if (!['trip','post'].includes(report.item_type)) return [400,'Báo cáo này không thuộc bài cộng đồng'];
      const post = db.prepare('SELECT * FROM published_community WHERE id=?').get(report.item_id);
      if (!post) {
        finishReport(db,{...report,title:report.target_snapshot || 'Bài #'+report.item_id},'removed',req.user.id,'Bài đã được gỡ trước khi xét');
      } else if (action === 'delete') {
        removePost(db,post,req.user.id,reason,true);
      } else {
        finishReport(db,{...report,title:post.title},action,req.user.id,'Không phát hiện vi phạm');
      }
      db.prepare('INSERT INTO audit_logs(admin_id,action,target_type,target_id,details) VALUES(?,?,?,?,?)')
        .run(req.user.id,'resolve_report','report',reportId,JSON.stringify({action,reason}));
    }).immediate();
    if (error) return res.status(error[0]).json({success:false,error:error[1]});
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

// ── 12. ADMIN PLACES: Tra cứu địa chỉ/Google Maps, thêm/sửa địa điểm, rà soát thiếu tọa độ ──
const {
  lookupPlaceCandidates,
  validateCoordinates,
  isSpecificAddress,
  buildGoogleMapsUrl,
  auditAndBackfillMissingCoords
} = require('../../backend/services/place-location.service');
const { getUnitByDestinationId, resolveAdminUnit, normalizeAdminText } = require('../../database/vietnam-admin-2025');

router.post('/places/lookup', async (req, res) => {
  try {
    const db = getDb();
    const { name, address, ward, province, formerProvince, destinationId } = req.body || {};
    const result = await lookupPlaceCandidates(db, { name, address, ward, province, formerProvince, destinationId });
    return res.json({ success: true, data: result });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message || 'Lỗi tra cứu địa điểm' });
  }
});

router.post('/places', (req, res) => {
  try {
    const db = getDb();
    const {
      placeId, name, destinationId, province, formerProvince, formerProvinceCode,
      category = 'tham_quan', entityType = 'attraction', address = '', specificAddress = '',
      googlePlaceId = null, lat = null, lng = null, coordSource = null,
      openingHours = null, avgCostVnd = 0, avgDurationMin = 90,
      isLargeAttraction = false, recommendedDurationMin = null, maxDurationMin = null,
      inParkDining = false, description = ''
    } = req.body || {};

    const cleanName = String(name || '').trim();
    if (!cleanName) return res.status(400).json({ success: false, error: 'Vui lòng nhập tên địa điểm.' });

    const unit = destinationId
      ? getUnitByDestinationId(Number(destinationId))
      : resolveAdminUnit(province || formerProvince)?.unit || null;
    if (!unit) return res.status(400).json({ success: false, error: 'Vui lòng chọn tỉnh/thành hợp lệ.' });

    const resolvedAddress = String(specificAddress || address || '').trim();
    const destRow = db.prepare('SELECT lat, lng FROM destinations WHERE id = ?').get(unit.destinationId);
    const coordCheck = validateCoordinates(lat, lng, {
      provinceLat: destRow?.lat,
      provinceLng: destRow?.lng,
      coordStatus: coordSource === 'admin_manual' ? 'admin_manual' : 'verified'
    });
    const hasCoords = coordCheck.valid;
    const addrVerified = isSpecificAddress(resolvedAddress, unit.name, formerProvince);
    const slug = normalizeAdminText(cleanName).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
    const internalId = String(placeId || `poi:admin:${unit.destinationId}:${slug}:${Date.now().toString(36)}`).trim();

    db.prepare(`
      INSERT INTO candidate_places (
        place_id, destination_id, destination_name, former_province, former_province_code,
        name, category, entity_type, address, specific_address, address_verified,
        google_place_id, lat, lng, coord_status, coord_source,
        opening_hours, avg_cost_vnd, avg_duration_min,
        is_large_attraction, recommended_duration_min, max_duration_min, in_park_dining,
        description, is_active, checked_at, updated_at
      ) VALUES (
        @place_id, @destination_id, @destination_name, @former_province, @former_province_code,
        @name, @category, @entity_type, @address, @specific_address, @address_verified,
        @google_place_id, @lat, @lng, @coord_status, @coord_source,
        @opening_hours, @avg_cost_vnd, @avg_duration_min,
        @is_large_attraction, @recommended_duration_min, @max_duration_min, @in_park_dining,
        @description, 1, datetime('now','localtime'), datetime('now','localtime')
      )
    `).run({
      place_id: internalId,
      destination_id: unit.destinationId,
      destination_name: unit.name,
      former_province: formerProvince || unit.formerUnits?.[0]?.name || unit.name,
      former_province_code: formerProvinceCode ? String(formerProvinceCode).padStart(2, '0') : (unit.formerUnits?.[0]?.oldCode || unit.adminCode),
      name: cleanName,
      category,
      entity_type: entityType,
      address: resolvedAddress,
      specific_address: addrVerified ? resolvedAddress : null,
      address_verified: addrVerified ? 1 : 0,
      google_place_id: googlePlaceId ? String(googlePlaceId).trim() : null,
      lat: hasCoords ? coordCheck.lat : null,
      lng: hasCoords ? coordCheck.lng : null,
      coord_status: hasCoords ? 'verified' : 'pending_verification',
      coord_source: hasCoords ? (coordSource || (googlePlaceId ? 'google_verified' : 'admin_manual')) : null,
      opening_hours: openingHours || null,
      avg_cost_vnd: Number(avgCostVnd) || 0,
      avg_duration_min: Number(avgDurationMin) || 90,
      is_large_attraction: isLargeAttraction ? 1 : 0,
      recommended_duration_min: recommendedDurationMin != null ? Number(recommendedDurationMin) : null,
      max_duration_min: maxDurationMin != null ? Number(maxDurationMin) : null,
      in_park_dining: inParkDining ? 1 : 0,
      description: String(description || '').trim()
    });

    return res.status(201).json({
      success: true,
      data: {
        place_id: internalId,
        google_place_id: googlePlaceId || null,
        name: cleanName,
        address: resolvedAddress,
        address_verified: addrVerified,
        lat: hasCoords ? coordCheck.lat : null,
        lng: hasCoords ? coordCheck.lng : null,
        coord_status: hasCoords ? 'verified' : 'pending_verification',
        google_maps_url: buildGoogleMapsUrl({ name: cleanName, address: addrVerified ? resolvedAddress : '', googlePlaceId })
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message || 'Lỗi tạo địa điểm' });
  }
});

router.put('/places/:placeId', (req, res) => {
  try {
    const db = getDb();
    const placeId = String(req.params.placeId || '').trim();
    const existing = db.prepare('SELECT * FROM candidate_places WHERE place_id = ?').get(placeId);
    if (!existing) return res.status(404).json({ success: false, error: 'Không tìm thấy địa điểm.' });

    const body = req.body || {};
    const nextAddress = Object.hasOwn(body, 'specificAddress') || Object.hasOwn(body, 'address')
      ? String(body.specificAddress ?? body.address ?? '').trim()
      : (existing.specific_address || existing.address || '');
    const oldAddress = String(existing.specific_address || existing.address || '').trim();
    const addressChanged = normalizeAdminText(nextAddress) !== normalizeAdminText(oldAddress);

    const suppliedCoords = body.lat !== undefined && body.lng !== undefined && body.lat !== null && body.lng !== null && body.lat !== '' && body.lng !== '';
    const destRow = db.prepare('SELECT lat, lng FROM destinations WHERE id = ?').get(existing.destination_id);
    let nextLat = existing.lat;
    let nextLng = existing.lng;
    let nextCoordStatus = existing.coord_status || 'missing';
    let nextCoordSource = existing.coord_source || null;
    let nextGooglePlaceId = Object.hasOwn(body, 'googlePlaceId') ? (body.googlePlaceId ? String(body.googlePlaceId).trim() : null) : existing.google_place_id;

    if (suppliedCoords) {
      const check = validateCoordinates(body.lat, body.lng, {
        provinceLat: destRow?.lat,
        provinceLng: destRow?.lng,
        coordStatus: body.coordSource === 'admin_manual' ? 'admin_manual' : 'verified'
      });
      if (!check.valid) {
        return res.status(400).json({ success: false, error: `Tọa độ không hợp lệ (${check.reason}). Không chấp nhận tọa độ 0,0 hoặc ngoài phạm vi.` });
      }
      nextLat = check.lat;
      nextLng = check.lng;
      nextCoordStatus = 'verified';
      nextCoordSource = body.coordSource || (nextGooglePlaceId ? 'google_verified' : 'admin_manual');
    } else if (addressChanged) {
      // CRITICAL: Changing address without newly verified coordinates invalidates old coordinates!
      nextLat = null;
      nextLng = null;
      nextCoordStatus = 'pending_verification';
      nextCoordSource = null;
      if (!Object.hasOwn(body, 'googlePlaceId')) nextGooglePlaceId = null;
    }

    const nextName = Object.hasOwn(body, 'name') && String(body.name || '').trim() ? String(body.name).trim() : existing.name;
    const addrVerified = isSpecificAddress(nextAddress, existing.destination_name, existing.former_province);

    db.prepare(`
      UPDATE candidate_places
      SET name = @name,
          address = @address,
          specific_address = @specific_address,
          address_verified = @address_verified,
          google_place_id = @google_place_id,
          lat = @lat,
          lng = @lng,
          coord_status = @coord_status,
          coord_source = @coord_source,
          opening_hours = COALESCE(@opening_hours, opening_hours),
          description = COALESCE(@description, description),
          checked_at = datetime('now','localtime'),
          updated_at = datetime('now','localtime')
      WHERE place_id = @place_id
    `).run({
      place_id: placeId,
      name: nextName,
      address: nextAddress,
      specific_address: addrVerified ? nextAddress : null,
      address_verified: addrVerified ? 1 : 0,
      google_place_id: nextGooglePlaceId,
      lat: nextLat,
      lng: nextLng,
      coord_status: nextCoordStatus,
      coord_source: nextCoordSource,
      opening_hours: Object.hasOwn(body, 'openingHours') ? body.openingHours : null,
      description: Object.hasOwn(body, 'description') ? body.description : null
    });

    return res.json({
      success: true,
      data: {
        place_id: placeId,
        google_place_id: nextGooglePlaceId,
        name: nextName,
        address: nextAddress,
        address_verified: addrVerified,
        lat: nextLat,
        lng: nextLng,
        coord_status: nextCoordStatus,
        coord_source: nextCoordSource,
        invalidatedOldCoords: addressChanged && !suppliedCoords
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message || 'Lỗi cập nhật địa điểm' });
  }
});

router.post('/places/audit-missing', async (req, res) => {
  try {
    const db = getDb();
    const { dryRun = false, limit = 30 } = req.body || {};
    const report = await auditAndBackfillMissingCoords(db, { dryRun: Boolean(dryRun), limit: Math.min(100, Math.max(1, Number(limit) || 30)) });
    return res.json({ success: true, data: report });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message || 'Lỗi rà soát địa điểm thiếu tọa độ' });
  }
});

module.exports = router;
