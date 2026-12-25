'use strict';
const { reviews:reviewFeed,reviewRows } = require('../../backend/services/review-feed');
const { decorate } = require('../../backend/services/review-media.service');
/**
 * Travel Trip - API Route: Admin Management (SQLite + Dynamic RBAC)
 * Every endpoint enforces requireAdmin + live requirePermission(...) checked against SQLite.
 * NEVER returns plaintext passwords, password hashes, API keys, or server secrets.
 */

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const asyncHandler = require('./async-handler');
const { getDb } = require('../../database/db');
const { invalidateOnCatalogWrite, invalidateSearchIndex } = require('../../backend/services/search-index');
const { normalizeEmail } = require('../../backend/services/email-otp.service');
const {
  requireAdmin,
  requirePermission,
  requireAnyPermission
} = require('../../backend/middleware/auth.middleware');
const {
  PERMISSION_CATALOG,
  ROLE_PRESETS,
  getUserAccess,
  countActiveSuperAdmins,
  setUserRoleAndPermissions
} = require('../../backend/services/rbac.service');
const {
  closeAccount,
  finishReport,
  removePost,
  moderatePost,
  notify,
  notifyAdmins,
  deleteUnusedUploadedImage
} = require('../../backend/services/community.service');
const { disputedPoint } = require('../../backend/services/coordinate-review');
const { TOURISM_TYPE_CODES, normalizeTourismTypesList } = require('../../database/tourism-types-config');
const S = require('../../public/js/manual-schedule');
const { syncDestinationAttractionsToCandidatePlaces } = require('../../scripts/import-admin-2025');
const { ADMIN_UNITS_34, getUnitByDestinationId, resolveAdminUnit, normalizeAdminText } = require('../../database/vietnam-admin-2025');
const {
  lookupPlaceCandidates,
  validateCoordinates,
  isSpecificAddress,
  buildGoogleMapsUrl,
  auditAndBackfillMissingCoords
} = require('../../backend/services/place-location.service');

const { geminiProvider } = require('../../backend/services/gemini.service');

router.use(requireAdmin);
router.use(['/destinations', '/places', '/planner-places', '/enrichment/queue'], invalidateOnCatalogWrite);

// ── 0a. AI MODEL USAGE & COOLDOWN TELEMETRY ────────────────
router.get('/ai-usage', async (req, res) => {
  try {
    const status = await geminiProvider.getAiRuntimeStatus();
    return res.json({ success: true, data: status });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message || 'Không thể tải thống kê AI.' });
  }
});

function parseJsonCol(raw, fallback) {
  try {
    const v = JSON.parse(raw || 'null');
    return v == null ? fallback : v;
  } catch {
    return fallback;
  }
}

async function logAudit(db, adminId, action, targetType, targetId, details = {}) {
  try {
    await db.run('INSERT INTO audit_logs (admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)', adminId, action, targetType, targetId ?? null, JSON.stringify(details));
  } catch {}
}

// ── 0. CURRENT ADMIN PERMISSIONS & RBAC METADATA ───────────
router.get('/me/permissions', asyncHandler(async (req, res) => {
  const db = getDb();
  const access = await getUserAccess(db, req.user.id);
  return res.json({
    success: true,
    data: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      adminRole: access.adminRole,
      isSuperAdmin: access.isSuperAdmin,
      permissions: access.permissions,
      catalog: PERMISSION_CATALOG,
      presets: ROLE_PRESETS
    }
  });
}));

router.get('/roles', requirePermission('roles.manage'), async (req, res) => {
  try {
    const db = getDb();
    const users = await db.all(`
      SELECT id, name, email, role, admin_role, custom_permissions_set, is_active, created_at
      FROM users
      WHERE deleted_at IS NULL
      ORDER BY CASE WHEN role = 'admin' THEN 0 ELSE 1 END ASC, id ASC
    `);
    const data = await Promise.all(users.map(async u => {
      const access = u.role === 'admin' ? await getUserAccess(db, u.id) : { isSuperAdmin: false, adminRole: null, permissions: [] };
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        adminRole: access.adminRole,
        isSuperAdmin: access.isSuperAdmin,
        permissions: access.permissions,
        isActive: u.is_active === 1,
        createdAt: u.created_at
      };
    }));
    return res.json({
      success: true,
      data: {
        users: data,
        catalog: PERMISSION_CATALOG,
        presets: ROLE_PRESETS
      }
    });
  } catch (err) {
    console.error('Admin roles list error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi tải danh sách vai trò và quyền' });
  }
});

router.put('/users/:id/permissions', requirePermission('roles.manage'), async (req, res) => {
  try {
    const db = getDb();
    const targetUserId = parseInt(req.params.id, 10);
    if (!Number.isSafeInteger(targetUserId) || targetUserId <= 0) {
      return res.status(400).json({ success: false, error: 'ID người dùng không hợp lệ' });
    }
    const { role = 'admin', adminRole = 'custom_admin', permissions } = req.body || {};
    const targetBefore = await db.get('SELECT id, name, email, role, admin_role FROM users WHERE id = ? AND deleted_at IS NULL', targetUserId);
    if (!targetBefore) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy tài khoản người dùng' });
    }

    const updatedAccess = await setUserRoleAndPermissions(db, targetUserId, {
      role,
      adminRole,
      permissions,
      actorId: req.user.id
    });

    await logAudit(db, req.user.id, 'update_permissions', 'user', targetUserId, {
      email: targetBefore.email,
      role: updatedAccess.isAdmin ? 'admin' : 'user',
      adminRole: updatedAccess.adminRole,
      permissions: updatedAccess.permissions
    });

    await notifyAdmins(
      db,
      'roles.manage',
      req.user.id,
      'admin_action',
      `${req.user.name} đã cập nhật phân quyền của ${targetBefore.name} (${updatedAccess.isAdmin ? (ROLE_PRESETS[updatedAccess.adminRole]?.label || updatedAccess.adminRole) : 'User'}).`,
      {
        targetType: 'user',
        targetId: targetUserId,
        linkUrl: `/admin-dashboard.html#roles`,
        dedupePrefix: `admin_rbac_change:${targetUserId}:${Date.now()}`,
        excludeActor: true
      }
    );

    return res.json({
      success: true,
      data: {
        userId: targetUserId,
        role: updatedAccess.isAdmin ? 'admin' : 'user',
        adminRole: updatedAccess.adminRole,
        isSuperAdmin: updatedAccess.isSuperAdmin,
        permissions: updatedAccess.permissions
      },
      message: `Đã cập nhật vai trò và quyền cho "${targetBefore.name}" (hiệu lực tức thì).`
    });
  } catch (err) {
    const status = err.statusCode || 500;
    return res.status(status).json({ success: false, error: err.message || 'Lỗi cập nhật phân quyền' });
  }
});

// ── 1. STATS: Thống kê tổng quan thực từ SQLite ────────────
router.get('/stats', requirePermission('dashboard.view'), async (req, res) => {
  try {
    const db = getDb();
    const totalPlaces = (await db.get("SELECT COUNT(*) as cnt FROM candidate_places WHERE is_active = 1 AND place_id NOT LIKE '%:cui:%'")).cnt;
    const verifiedImages = (await db.get("SELECT COUNT(*) as cnt FROM candidate_places WHERE is_active = 1 AND place_id NOT LIKE '%:cui:%' AND image_verified = 1 AND image_url IS NOT NULL AND image_url != ''")).cnt;
    const verifiedCoords = (await db.get("SELECT COUNT(*) as cnt FROM candidate_places WHERE is_active = 1 AND place_id NOT LIKE '%:cui:%' AND coord_status = 'verified' AND lat IS NOT NULL AND lng IS NOT NULL")).cnt;
    const pendingReports = (await db.get("SELECT COUNT(*) as cnt FROM content_reports WHERE status = 'pending' AND coalesce(is_fixture, 0) = 0")).cnt;
    const openSupportRequests = (await db.get("SELECT COUNT(*) as cnt FROM support_requests WHERE status IN ('new', 'in_progress')")).cnt;
    const hiddenOrRemovedPosts = (await db.get("SELECT COUNT(*) as cnt FROM community_trips WHERE status IN ('hidden', 'removed')")).cnt;

    const stats = {
      totalUsers: (await db.get('SELECT COUNT(*) as cnt FROM users WHERE deleted_at IS NULL')).cnt,
      activeUsers: (await db.get('SELECT COUNT(*) as cnt FROM users WHERE is_active = 1 AND deleted_at IS NULL')).cnt,
      totalAdmins: (await db.get("SELECT COUNT(*) as cnt FROM users WHERE role = 'admin' AND is_active = 1 AND deleted_at IS NULL")).cnt,
      totalTrips: (await db.get('SELECT COUNT(*) as cnt FROM trips')).cnt,
      totalDestinations: (await db.get('SELECT COUNT(*) as cnt FROM destinations WHERE is_active = 1')).cnt,
      totalPlaces,
      verifiedImages,
      unverifiedImages: Math.max(0, totalPlaces - verifiedImages),
      verifiedCoords,
      totalReviews: (await db.get(`SELECT count(*) cnt FROM (${reviewRows}) r JOIN users u ON u.id=r.user_id WHERE u.deleted_at IS NULL`)).cnt,
      totalCommunityPosts: (await db.get('SELECT COUNT(*) as cnt FROM published_community')).cnt,
      hiddenOrRemovedPosts,
      pendingReports,
      openSupportRequests,
      totalChatLogs: (await db.get('SELECT COUNT(*) as cnt FROM ai_chat_logs')).cnt,
      recentTrips: await db.all(`
        SELECT t.id, t.title, t.destination, t.status, t.total_budget, t.created_at,
               u.name as user_name, u.email as user_email
        FROM trips t JOIN users u ON t.user_id = u.id
        ORDER BY t.created_at DESC LIMIT 8
      `),
      pendingReportsPreview: await db.all(`
        SELECT cr.id, cr.reason, cr.created_at, coalesce(ct.title, cr.target_snapshot) AS target_title, u.name AS reporter_name
        FROM content_reports cr
        LEFT JOIN users u ON u.id = cr.reporter_id
        LEFT JOIN community_trips ct ON cr.item_id = ct.id AND cr.item_type IN ('trip','post')
        WHERE cr.status = 'pending' AND coalesce(cr.is_fixture, 0) = 0
        ORDER BY cr.created_at DESC LIMIT 5
      `),
      openSupportPreview: await db.all(`
        SELECT id, name, phone, request_type, message, status, created_at
        FROM support_requests
        WHERE status IN ('new', 'in_progress')
        ORDER BY created_at DESC LIMIT 5
      `),
      topDestinations: await db.all(`
        SELECT d.name, COUNT(t.id) as trip_count, d.rating, d.review_count
        FROM destinations d
        LEFT JOIN trips t ON d.id = t.destination_id
        GROUP BY d.id ORDER BY trip_count DESC LIMIT 5
      `)
    };
    return res.json({ success: true, data: stats });
  } catch (err) {
    console.error('Admin stats error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── 2. USERS: Danh sách tài khoản (hỗ trợ admin xem mật khẩu của User) ──
router.get('/users', requireAnyPermission(['users.manage', 'roles.manage']), async (req, res) => {
  try {
    const db = getDb();
    const users = await db.all(`
      SELECT u.id, u.name, u.display_name, u.avatar, u.email, u.plain_password, u.role, u.admin_role, u.is_active, u.created_at,
             COUNT(t.id) as trip_count
      FROM users u
      LEFT JOIN trips t ON u.id = t.user_id
      WHERE u.deleted_at IS NULL
      GROUP BY u.id
      ORDER BY u.id ASC
    `);

    const safeUsers = await Promise.all(users.map(async u => {
      const access = u.role === 'admin' ? await getUserAccess(db, u.id) : { isSuperAdmin: false, adminRole: null, permissions: [] };
      return {
        id: u.id,
        name: u.name,
        displayName: u.display_name || u.name,
        avatar: u.avatar || (u.display_name || u.name)[0].toUpperCase(),
        email: u.email,
        plain_password: u.role === 'user' ? (u.plain_password || null) : null,
        role: u.role,
        admin_role: access.adminRole,
        is_super_admin: access.isSuperAdmin,
        permissions: access.permissions,
        is_active: u.is_active,
        created_at: u.created_at,
        trip_count: u.trip_count
      };
    }));
    return res.json({ success: true, data: safeUsers, total: safeUsers.length });
  } catch (err) {
    console.error('Admin users error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── 3. USERS: Admin tạo tài khoản người dùng ───────────────
router.post('/users', requirePermission('users.manage'), async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, error: 'Mật khẩu phải từ 6 ký tự' });
    }

    const assignedRole = 'user';
    const cleanEmail = normalizeEmail(email);
    const db = getDb();
    const existing = await db.get('SELECT id FROM users WHERE LOWER(TRIM(email)) = ?', cleanEmail);
    if (existing) {
      return res.status(409).json({ success: false, error: 'Email này đã tồn tại trong hệ thống' });
    }

    const hash = bcrypt.hashSync(password, 10);
    const result = await db.run(`
      INSERT INTO users (name, email, password, plain_password, avatar, role, is_active)
      VALUES (@name, @email, @password, @plain_password, @avatar, @role, 1)
    `, {
      name: name.trim(),
      email: cleanEmail,
      password: hash,
      plain_password: password,
      avatar: name.trim()[0].toUpperCase(),
      role: assignedRole
    });

    await logAudit(db, req.user.id, 'create_user', 'user', Number(result.lastInsertRowid), { email: cleanEmail });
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

// ── 4. USERS: Cấp quyền / Đổi vai trò (Super Admin only) ───
router.patch('/users/:id/role', requirePermission('roles.manage'), async (req, res) => {
  try {
    const targetUserId = parseInt(req.params.id, 10);
    const { role, adminRole, permissions } = req.body || {};

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, error: 'Vai trò phải là "user" hoặc "admin"' });
    }

    const db = getDb();
    const targetUser = await db.get('SELECT id, name, email, role, admin_role FROM users WHERE id = ? AND deleted_at IS NULL', targetUserId);
    if (!targetUser) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy người dùng' });
    }

    const access = await setUserRoleAndPermissions(db, targetUserId, {
      role,
      adminRole: role === 'admin' ? (adminRole || 'super_admin') : null,
      permissions,
      actorId: req.user.id
    });

    await logAudit(db, req.user.id, 'update_user_role', 'user', targetUserId, {
      email: targetUser.email,
      role,
      adminRole: access.adminRole
    });

    return res.json({
      success: true,
      data: { role, adminRole: access.adminRole, permissions: access.permissions },
      message: `Đã cập nhật vai trò của ${targetUser.name} thành "${role === 'admin' ? 'Quản trị viên (Admin)' : 'User'}"!`
    });
  } catch (err) {
    const status = err.statusCode || 500;
    return res.status(status).json({ success: false, error: err.message || 'Lỗi server' });
  }
});

// ── 5. USERS: Khóa / Kích hoạt tài khoản ──────────────────
router.patch('/users/:id/status', requirePermission('users.manage'), async (req, res) => {
  try {
    const targetUserId = parseInt(req.params.id, 10);
    const { isActive } = req.body;

    if (targetUserId === req.user.id) {
      return res.status(400).json({ success: false, error: 'Bạn không thể tự khóa tài khoản của chính mình!' });
    }

    const db = getDb();
    const target = await db.get('SELECT id, role, admin_role, is_active FROM users WHERE id = ? AND deleted_at IS NULL', targetUserId);
    if (!target) return res.status(404).json({ success: false, error: 'Tài khoản không còn tồn tại' });

    const targetIsSuper = target.role === 'admin' && (target.admin_role || 'super_admin') === 'super_admin';
    if (targetIsSuper && !req.user.isSuperAdmin) {
      return res.status(403).json({ success: false, error: '⛔ Chỉ Quản trị viên cấp cao mới có thể thay đổi trạng thái tài khoản Super Admin.' });
    }
    if (!isActive && targetIsSuper && await countActiveSuperAdmins(db, targetUserId) === 0) {
      return res.status(400).json({ success: false, error: 'Không thể khóa Quản trị viên cấp cao cuối cùng đang hoạt động.' });
    }

    await db.run("UPDATE users SET is_active = ?, updated_at = datetime('now','localtime') WHERE id = ? AND deleted_at IS NULL", isActive ? 1 : 0, targetUserId);

    if (!isActive) {
      await db.run('DELETE FROM sessions WHERE user_id = ?', targetUserId);
    }

    await logAudit(db, req.user.id, isActive ? 'activate_user' : 'lock_user', 'user', targetUserId, { isActive: Boolean(isActive) });

    return res.json({
      success: true,
      message: isActive ? 'Đã kích hoạt tài khoản' : 'Đã khóa tài khoản thành công'
    });
  } catch (err) {
    console.error('Admin status update error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── 5b. USERS: Xóa người dùng ──────────────────────────────
router.delete('/users/:id', requirePermission('users.manage'), async (req, res) => {
  try {
    const targetUserId = parseInt(req.params.id, 10);
    const { transferToUserId } = req.body || {};
    const db = getDb();

    const targetUser = await db.get('SELECT id, name, email, role, admin_role FROM users WHERE id = ? AND deleted_at IS NULL', targetUserId);
    if (!targetUser) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy người dùng' });
    }

    if (targetUserId !== req.user.id) {
      if (targetUser.role === 'admin') {
        return res.status(403).json({
          success: false,
          error: '⛔ Bạn không thể xóa tài khoản của một Quản trị viên khác!'
        });
      }
    } else {
      const otherSupers = await countActiveSuperAdmins(db, req.user.id);
      if (otherSupers === 0) {
        if (!transferToUserId) {
          return res.status(400).json({
            success: false,
            needsTransfer: true,
            error: 'Bạn là Quản trị viên cấp cao duy nhất. Vui lòng chuyển quyền Super Admin cho một tài khoản khác trước khi xóa!'
          });
        }
        const candidate = await db.get('SELECT id, name, role, is_active FROM users WHERE id = ? AND deleted_at IS NULL', transferToUserId);
        if (!candidate || candidate.is_active !== 1) {
          return res.status(400).json({ success: false, error: 'Người dùng được chọn để chuyển quyền không hợp lệ hoặc đã bị khóa' });
        }
        await db.run("UPDATE users SET role = 'admin', admin_role = 'super_admin', custom_permissions_set = 0, updated_at = datetime('now','localtime') WHERE id = ?", candidate.id);
      }
    }

    await db.transaction(async () => await closeAccount(db, targetUserId, req.user.id))();
    await logAudit(db, req.user.id, 'delete_user', 'user', targetUserId, { email: targetUser.email });

    return res.json({
      success: true,
      message: `Đã xóa tài khoản "${targetUser.name}" (${targetUser.email}) thành công!`
    });
  } catch (err) {
    console.error('Admin delete user error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi xóa người dùng' });
  }
});

// ── 5c. USERS: Đổi mật khẩu (lưu plain_password cho User để admin xem) ──
router.patch('/users/:id/password', requirePermission('users.manage'), async (req, res) => {
  try {
    const authService = require('../../backend/services/auth.service');
    const targetUserId = parseInt(req.params.id, 10);
    const { newPassword, confirmPassword, currentPassword } = req.body || {};

    if (!newPassword) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập mật khẩu mới' });
    }
    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, error: 'Mật khẩu xác nhận không khớp!' });
    }
    const strength = authService.validatePasswordStrength(newPassword);
    if (!strength.valid) {
      return res.status(400).json({ success: false, error: strength.message });
    }

    const db = getDb();
    const targetUser = await db.get('SELECT id, name, email, role, admin_role, password FROM users WHERE id = ? AND deleted_at IS NULL', targetUserId);
    if (!targetUser) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy người dùng' });
    }
    if (targetUser.role === 'admin' && targetUserId !== req.user.id) {
      return res.status(403).json({ success: false, error: '⛔ Bạn không có quyền xem hoặc đổi mật khẩu của Quản trị viên khác.' });
    }
    if (targetUserId === req.user.id && currentPassword !== undefined) {
      if (!currentPassword || !authService.comparePassword(currentPassword, targetUser.password)) {
        return res.status(400).json({ success: false, error: 'Mật khẩu hiện tại không chính xác!' });
      }
    }

    const hash = bcrypt.hashSync(newPassword, 10);
    const plainValue = targetUser.role === 'user' ? newPassword : null;
    await db.run("UPDATE users SET password = ?, plain_password = ?, updated_at = datetime('now','localtime') WHERE id = ?", hash, plainValue, targetUserId);
    await db.run('DELETE FROM sessions WHERE user_id = ?', targetUserId);

    let freshToken = null;
    if (targetUserId === req.user.id) {
      const session = await authService.createSession(req.user.id, req.headers['user-agent'], req.ip, 'admin');
      freshToken = session.token;
      res.cookie('traveltrip_session', session.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000
      });
    }

    await logAudit(db, req.user.id, 'reset_password', 'user', targetUserId, { email: targetUser.email });

    return res.json({
      success: true,
      ...(freshToken ? { token: freshToken } : {}),
      message: `Đã cập nhật mật khẩu cho tài khoản "${targetUser.name}" và thu hồi các phiên đăng nhập cũ.`
    });
  } catch (err) {
    console.error('Admin reset password error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi đổi mật khẩu' });
  }
});

// ── 5d. USERS: Xóa nhiều tài khoản ─────────────────────────
router.post('/users/bulk-delete', requirePermission('users.manage'), async (req, res) => {
  try {
    const db = getDb();
    const { ids, deleteTestUsers } = req.body;
    let targetIds = [];

    if (deleteTestUsers) {
      const testRows = await db.all(`
        SELECT id FROM users
        WHERE deleted_at IS NULL AND (
          email LIKE 'test_security_%'
          OR email LIKE 'lock_test_%'
          OR email LIKE 'user_alpha_%'
          OR email LIKE 'user_beta_%'
          OR email LIKE 'flow_user_%'
          OR email LIKE 'pwd_change_%'
        )
      `);
      targetIds = testRows.map(r => r.id);
    } else if (Array.isArray(ids)) {
      targetIds = ids.map(x => parseInt(x, 10)).filter(Boolean);
    }

    if (targetIds.length === 0) {
      return res.status(400).json({ success: false, error: 'Chưa có tài khoản nào được chọn để xóa' });
    }

    const safeIds = [];
    const skippedAdmins = [];
    for (const uid of targetIds) {
      if (uid === req.user.id) continue;
      const u = await db.get('SELECT id, role, name FROM users WHERE id = ? AND deleted_at IS NULL', uid);
      if (u) {
        if (u.role === 'admin') skippedAdmins.push(u.name);
        else safeIds.push(uid);
      }
    }

    if (safeIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: skippedAdmins.length > 0 ? 'Không thể xóa các tài khoản Quản trị viên!' : 'Không có tài khoản hợp lệ để xóa'
      });
    }

    const deletedCount = await db.transaction(async (idList) => {
      let count = 0;
      for (const id of idList) {
        await closeAccount(db, id, req.user.id);
        count++;
      }
      return count;
    })(safeIds);

    await logAudit(db, req.user.id, 'bulk_delete_users', 'user', null, { deletedCount, safeIds });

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

// ── 5e. USERS: Khóa / Mở khóa hàng loạt ────────────────────
router.post('/users/bulk-status', requirePermission('users.manage'), async (req, res) => {
  try {
    const { ids, isActive } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, error: 'Chưa có tài khoản nào được chọn' });
    }

    const db = getDb();
    const safeIds = [];
    for (const rawId of ids) {
      const id = parseInt(rawId, 10);
      if (!id || id === req.user.id) continue;
      const u = await db.get('SELECT id, role, admin_role FROM users WHERE id = ? AND deleted_at IS NULL', id);
      if (!u) continue;
      const isSuper = u.role === 'admin' && (u.admin_role || 'super_admin') === 'super_admin';
      if (isSuper) continue; // Never bulk-lock Super Admins
      safeIds.push(id);
    }

    const updatedCount = await db.transaction(async (idList, activeVal) => {
      const stmt = "UPDATE users SET is_active = ?, updated_at = datetime('now','localtime') WHERE id = ?";
      const delSession = 'DELETE FROM sessions WHERE user_id = ?';
      let count = 0;
      for (const id of idList) {
        await db.run(stmt, activeVal ? 1 : 0, id);
        if (!activeVal) await db.run(delSession, id);
        count++;
      }
      return count;
    })(safeIds, Boolean(isActive));

    await logAudit(db, req.user.id, isActive ? 'bulk_unlock_users' : 'bulk_lock_users', 'user', null, { updatedCount, safeIds });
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

// ── 6. DESTINATIONS: 34 tỉnh/thành & bí danh ───────────────
router.get('/destinations', requireAnyPermission(['destinations.manage', 'places.manage', 'dashboard.view']), async (req, res) => {
  try {
    const db = getDb();
    const destinations = await db.all('SELECT * FROM destinations ORDER BY id ASC');
    const placeCounts = new Map(
      (await db.all(`
        SELECT destination_id,
               COUNT(*) AS total_places,
               SUM(CASE WHEN image_verified = 1 AND image_url IS NOT NULL AND image_url != '' THEN 1 ELSE 0 END) AS verified_images
        FROM candidate_places
        WHERE is_active = 1 AND place_id NOT LIKE '%:cui:%'
        GROUP BY destination_id
      `)).map(r => [r.destination_id, r])
    );
    const result = destinations.map(d => ({
      ...d,
      former_provinces: parseJsonCol(d.former_provinces, []),
      highlights: parseJsonCol(d.highlights, []),
      cuisine: parseJsonCol(d.cuisine, []),
      sections: parseJsonCol(d.sections, {}),
      place_count: placeCounts.get(d.id)?.total_places || 0,
      verified_image_count: placeCounts.get(d.id)?.verified_images || 0
    }));
    return res.json({ success: true, data: result });
  } catch (err) {
    console.error('Admin get destinations error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi lấy danh sách điểm đến' });
  }
});

router.post('/destinations', requirePermission('destinations.manage'), async (req, res) => {
  try {
    const db = getDb();
    const {
      name, location, category, region, description, overview, highlights, cuisine,
      travel_tips, lat, lng, image_url, banner_url, price_from, is_active
    } = req.body;

    if (!name || !location || !category) {
      return res.status(400).json({ success: false, error: 'Thiếu thông tin bắt buộc: tên, địa điểm, danh mục' });
    }

    const result = await db.run(`
      INSERT INTO destinations (name, location, category, region, description, overview,
        highlights, cuisine, travel_tips, lat, lng, image_url, banner_url, price_from, is_active, created_at, updated_at)
      VALUES (@name, @location, @category, @region, @description, @overview,
        @highlights, @cuisine, @travel_tips, @lat, @lng, @image_url, @banner_url, @price_from, @is_active,
        datetime('now','localtime'), datetime('now','localtime'))
    `, {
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
      price_from: parseInt(price_from, 10) || 0,
      is_active: is_active !== undefined ? parseInt(is_active, 10) : 1
    });

    try { await syncDestinationAttractionsToCandidatePlaces(db, Number(result.lastInsertRowid)); } catch {}
    await logAudit(db, req.user.id, 'create_destination', 'destination', Number(result.lastInsertRowid), { name });
    return res.status(201).json({ success: true, id: result.lastInsertRowid, message: 'Thêm điểm đến thành công' });
  } catch (err) {
    console.error('Admin create destination error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi thêm điểm đến' });
  }
});

router.put('/destinations/:id', requirePermission('destinations.manage'), async (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id, 10);
    const {
      name, location, category, region, description, overview, highlights, cuisine,
      travel_tips, lat, lng, image_url, banner_url, price_from, is_active,
      population, area, license_plate, phone_code, postal_code, attractions, articles, sections
    } = req.body;

    await db.run(`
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
    `, {
      id,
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
      price_from: price_from !== undefined ? parseInt(price_from, 10) : null,
      is_active: is_active !== undefined ? parseInt(is_active, 10) : null,
      population: population || null,
      area: area || null,
      license_plate: license_plate || null,
      phone_code: phone_code || null,
      postal_code: postal_code || null,
      attractions: attractions ? (typeof attractions === 'object' ? JSON.stringify(attractions) : attractions) : null,
      articles: articles ? (typeof articles === 'object' ? JSON.stringify(articles) : articles) : null,
      sections: sections ? (typeof sections === 'object' ? JSON.stringify(sections) : sections) : null
    });

    try { await syncDestinationAttractionsToCandidatePlaces(db, id); } catch {}
    await logAudit(db, req.user.id, 'update_destination', 'destination', id, { name, is_active });
    return res.json({ success: true, message: 'Cập nhật điểm đến thành công' });
  } catch (err) {
    console.error('Admin update destination error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi cập nhật điểm đến' });
  }
});

router.delete('/destinations/:id', requirePermission('destinations.manage'), async (req, res) => {
  try {
    const destId = parseInt(req.params.id, 10);
    const db = getDb();
    await db.run('DELETE FROM destinations WHERE id = ?', destId);
    await db.run("UPDATE candidate_places SET is_active = 0, updated_at = datetime('now','localtime') WHERE destination_id = ?", destId);
    await logAudit(db, req.user.id, 'delete_destination', 'destination', destId);
    return res.json({ success: true, message: 'Đã xóa điểm đến khỏi hệ thống' });
  } catch (err) {
    console.error('Admin delete destination error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── 7. COMMUNITY POSTS & REVIEWS MODERATION ────────────────
router.get('/community-posts', requireAnyPermission(['community.moderate', 'reports.handle']), async (req, res) => {
  try {
    const db = getDb();
    const { parseImageUrls } = require('../../backend/services/community.service');
    const status = String(req.query.status || 'all').trim();
    const search = String(req.query.search || '').trim();
    let sql = `
      SELECT ct.id, ct.user_id, ct.title, ct.content, ct.description, ct.post_type, ct.category,
             ct.cover_image, ct.images_json, ct.likes, ct.views, coalesce(ct.status, 'published') AS status,
             ct.moderated_by, ct.moderated_at, ct.moderation_reason, ct.created_at,
             u.name AS author_name, u.email AS author_email,
             m.name AS moderator_name,
             (SELECT COUNT(*) FROM content_reports cr WHERE cr.item_type IN ('trip','post') AND cr.item_id = ct.id AND cr.status = 'pending' AND coalesce(cr.is_fixture,0)=0) AS pending_reports,
             (SELECT COUNT(*) FROM community_comments cc WHERE cc.post_id = ct.id AND coalesce(cc.is_hidden,0)=0) AS comments_count
      FROM community_trips ct
      JOIN users u ON u.id = ct.user_id
      LEFT JOIN users m ON m.id = ct.moderated_by
      WHERE coalesce(ct.status, 'published') != 'fixture'
        AND coalesce(ct.rating,(SELECT r.rating FROM reviews r WHERE r.id=ct.review_id AND r.user_id=ct.user_id),0) NOT BETWEEN 1 AND 5
    `;
    const params = [];
    if (status && status !== 'all') {
      sql += " AND coalesce(ct.status, 'published') = ?";
      params.push(status);
    }
    if (search) {
      sql += ' AND (ct.title LIKE ? OR ct.description LIKE ? OR u.name LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    sql += ' ORDER BY ct.created_at DESC, ct.id DESC LIMIT 150';
    const rows = await Promise.all((await db.all(sql, ...params)).map(async r => {
      const images = await parseImageUrls(r.images_json || (r.cover_image ? [r.cover_image] : []));
      return {
        ...r,
        cover_image: images[0] || r.cover_image || null,
        images
      };
    }));
    return res.json({ success: true, data: rows, total: rows.length });
  } catch (err) {
    console.error('Admin community posts error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi tải danh sách bài viết cộng đồng' });
  }
});

// ── 7b. PRE-MODERATION APPROVAL & PREVIEW ROUTES ───────────
function serializeModerationPost(row) {
  let destArr = [];
  try { destArr = JSON.parse(row.destinations || '[]'); } catch { destArr = []; }
  const statusNorm = row.status === 'pending' ? 'pending' : (row.status || 'published');
  return {
    ...row,
    status: statusNorm,
    is_approved: statusNorm === 'published' ? 1 : 0,
    destinations: destArr,
    destination_name: destArr.length > 1 ? destArr.join(' · ') : row.dest_name || destArr[0] || row.place_name || 'Việt Nam',
    images: row.images
  };
}

router.get('/community', requireAnyPermission(['community.moderate', 'reports.handle']), async (req, res) => {
  try {
    const db = getDb();
    const filterStatus = String(req.query.status || 'all').toLowerCase();
    let where = "u.deleted_at IS NULL AND coalesce(ct.status, 'published') IN ('pending', 'published', 'hidden', 'removed')";
    const params = [];
    if (filterStatus === 'pending') {
      where = "u.deleted_at IS NULL AND ct.status = 'pending'";
    } else if (filterStatus === 'published') {
      where = "u.deleted_at IS NULL AND coalesce(ct.status, 'published') = 'published'";
    }
    if (['hidden','removed'].includes(filterStatus)) {
      where = 'u.deleted_at IS NULL AND ct.status=?';
      params.push(filterStatus);
    }
    const rows = await db.all(`
      SELECT ct.*, u.name as user_name, u.email as user_email, u.role as user_role,
             d.name as dest_name, r.rating as review_rating,r.images as review_images,
             (SELECT COUNT(*) FROM content_reports cr WHERE cr.item_type IN ('trip','post') AND cr.item_id = ct.id AND cr.status = 'pending' AND coalesce(cr.is_fixture,0) = 0) as pending_report_count
      FROM community_trips ct
      JOIN users u ON u.id = ct.user_id
      LEFT JOIN destinations d ON d.id = ct.destination_id
      LEFT JOIN reviews r ON r.id = ct.review_id
      WHERE ${where}
      ORDER BY CASE coalesce(ct.status, 'published') WHEN 'pending' THEN 0 ELSE 1 END, ct.created_at DESC, ct.id DESC
    `, ...params);
    const data = (await decorate(db,rows.map(row => ({...row,rating:row.rating ?? row.review_rating})))).map(serializeModerationPost);
    return res.json({ success: true, data, total: data.length });
  } catch (err) {
    console.error('Admin community list error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

router.get('/community/:id', requireAnyPermission(['community.moderate', 'reports.handle']), async (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id, 10);
    const row = await db.get(`
      SELECT ct.*, u.name as user_name, u.email as user_email, u.role as user_role,
             d.name as dest_name, r.rating as review_rating,r.images as review_images,
             (SELECT COUNT(*) FROM content_reports cr WHERE cr.item_type IN ('trip','post') AND cr.item_id = ct.id AND cr.status = 'pending' AND coalesce(cr.is_fixture,0) = 0) as pending_report_count
      FROM community_trips ct
      JOIN users u ON u.id = ct.user_id
      LEFT JOIN destinations d ON d.id = ct.destination_id
      LEFT JOIN reviews r ON r.id = ct.review_id
      WHERE ct.id = ? AND coalesce(ct.status, 'published') != 'deleted'
    `, id);
    if (!row) return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });
    return res.json({
      success: true,
      data: serializeModerationPost((await decorate(db,[{...row,rating:row.rating ?? row.review_rating}]))[0])
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

router.patch('/community/:id/approve', requirePermission('community.moderate'), async (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id, 10);
    const approved = req.body?.approved !== undefined ? Boolean(req.body.approved) : true;
    const nextStatus = approved ? 'published' : 'pending';
    const { notify, recomputeDestinationRating } = require('../../backend/services/community.service');

    const post = await db.get('SELECT * FROM community_trips WHERE id = ?', id);
    if (!post || post.status === 'deleted') {
      return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });
    }

    await db.transaction(async () => {
      const current = await db.get('SELECT status FROM community_trips WHERE id=?', id);
      if (!current || current.status === nextStatus || !['pending','published'].includes(current.status || 'published')) return;
      await db.run("UPDATE community_trips SET status = ?, updated_at = datetime('now','localtime') WHERE id = ?", nextStatus, id);

      const linkedReview = post.review_id
        ? await db.get('SELECT id, destination_id FROM reviews WHERE id = ?', post.review_id)
        : await db.get('SELECT id, destination_id FROM reviews WHERE community_post_id = ?', id);

      if (linkedReview) {
        await db.run("UPDATE reviews SET is_approved = ?, updated_at = datetime('now','localtime') WHERE id = ?", approved ? 1 : 0, linkedReview.id);
        if (linkedReview.destination_id || post.destination_id) {
          await recomputeDestinationRating(db, linkedReview.destination_id || post.destination_id);
        }
      }

      if (approved) {
        await notify(
          db,
          post.user_id,
          req.user.id,
          'post_approved',
          `Bài viết “${post.title}” của bạn đã được phê duyệt và hiển thị công khai.`,
          id,
          null,
          null,
          {
            channel: 'user',
            targetType: 'post',
            targetId: id,
            linkUrl: `/community.html?post=${id}`
          }
        );
      }
      await logAudit(db, req.user.id, approved ? 'approve_community_post' : 'pending_community_post', 'community', id, { status: nextStatus });
    })();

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

router.delete('/community/:id', requirePermission('community.moderate'), async (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id, 10);
    const reason = String(req.body?.reason || '').trim();
    if (!reason) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập lý do xóa/gỡ bài viết.' });
    }
    const post = await db.get("SELECT * FROM community_trips WHERE id = ? AND coalesce(status, 'published') != 'deleted'", id);
    if (!post) return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });

    await db.transaction(async () => {
      await removePost(db, post, req.user.id, reason, true);
      await logAudit(db, req.user.id, 'delete_community_post', 'community', id, { reason });
    })();

    return res.json({ success: true, message: 'Đã xóa bài viết và gửi thông báo kèm lý do tới tác giả.' });
  } catch (err) {
    console.error('Admin delete community error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

router.put('/community-posts/:id',requirePermission('community.moderate'),(req,res) =>
  require('./community.db').updatePost(req,res,post =>
    logAudit(getDb(),req.user.id,'edit_community_post','community_post',post.id,{title:req.body.title || post.title})));

router.patch('/community-posts/:id/status', requirePermission('community.moderate'), async (req, res) => {
  try {
    const db = getDb();
    const postId = parseInt(req.params.id, 10);
    const { action, reason = '' } = req.body || {};
    const cleanReason = String(reason || '').trim();
    if (!['hide', 'remove', 'restore'].includes(action)) {
      return res.status(400).json({ success: false, error: 'Thao tác phải là hide, remove hoặc restore' });
    }
    if ((action === 'hide' || action === 'remove') && !cleanReason) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập lý do ẩn hoặc gỡ bài viết.' });
    }

    const post = await db.get('SELECT * FROM community_trips WHERE id = ?', postId);
    if (!post) return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });
    if (action === 'restore' && post.status === 'deleted') {
      return res.status(400).json({ success: false, error: 'Bài viết đã bị tác giả xóa vĩnh viễn nên không thể khôi phục.' });
    }

    await db.transaction(async () => {
      const current = await db.get('SELECT * FROM community_trips WHERE id=?', postId);
      const nextStatus = { hide:'hidden', restore:'published', remove:'removed' }[action];
      if (!current || current.status === 'deleted' || current.status === nextStatus) return;
      await moderatePost(db, current, req.user.id, action, cleanReason);
      await logAudit(db, req.user.id, `community_post_${action}`, 'community_post', postId, { reason: cleanReason, title: post.title });
    })();

    const labels = { hide: 'Đã tạm ẩn bài viết khỏi cộng đồng.', remove: 'Đã gỡ bài viết khỏi cộng đồng.', restore: 'Đã khôi phục hiển thị bài viết.' };
    return res.json({ success: true, message: labels[action] });
  } catch (err) {
    console.error('Admin community post status error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi cập nhật trạng thái bài viết' });
  }
});

router.get('/reviews', requireAnyPermission(['community.moderate', 'reports.handle']), async (req, res) => {
  try {
    const db = getDb();
    const statusFilter = String(req.query.status || 'all').trim();
    const search = String(req.query.search || '').trim().toLowerCase();

    return res.json(await reviewFeed(db,{admin:true,status:statusFilter,search}));
  } catch (err) {
    console.error('Admin reviews error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

router.patch('/reviews/:id/approve', requirePermission('community.moderate'), async (req, res) => {
  try {
    const reviewId = parseInt(req.params.id, 10);
    const approved = Boolean(req.body?.isApproved);
    const db = getDb();
    const { notify, recomputeDestinationRating } = require('../../backend/services/community.service');
    const r = await db.get('SELECT * FROM reviews WHERE id = ?', reviewId);
    if (!r) return res.status(404).json({ success: false, error: 'Không tìm thấy đánh giá' });

    await db.transaction(async () => {
      const current = await db.get('SELECT is_approved FROM reviews WHERE id=?',reviewId);
      if (!current || Boolean(current.is_approved) === approved) return;
      if (r.community_post_id && !await db.get("SELECT id FROM community_trips WHERE id=? AND review_id=? AND status IN ('pending','published')",r.community_post_id,reviewId)) return;
      await db.run("UPDATE reviews SET is_approved = ?, updated_at = datetime('now','localtime') WHERE id = ?", approved ? 1 : 0, reviewId);
      if (r.community_post_id) {
        await db.run("UPDATE community_trips SET status = ?, updated_at = datetime('now','localtime') WHERE id = ?", approved ? 'published' : 'pending', r.community_post_id);
      }
      if (r.destination_id) await recomputeDestinationRating(db, r.destination_id);
      if (approved) {
        await notify(
          db,
          r.user_id,
          req.user.id,
          'post_approved',
          `Bài viết “${r.title || 'Đánh giá trải nghiệm'}” của bạn đã được phê duyệt và hiển thị công khai.`,
          r.community_post_id || null,
          null,
          null,
          {
            channel: 'user',
            targetType: 'post',
            targetId: r.community_post_id || null,
            linkUrl: r.community_post_id ? `/community.html?post=${r.community_post_id}` : '/review.html'
          }
        );
      }
      await logAudit(db, req.user.id, approved ? 'approve_review' : 'hide_review', 'review', reviewId);
    })();
    return res.json({
      success: true,
      message: approved ? 'Đã phê duyệt đánh giá hiển thị công khai' : 'Đã chuyển đánh giá về chờ kiểm duyệt'
    });
  } catch {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

router.delete('/reviews/:id', requirePermission('community.moderate'), async (req, res) => {
  try {
    const reviewId = parseInt(req.params.id, 10);
    const reason = String(req.body?.reason || '').trim();
    if (!reason) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập lý do xóa đánh giá.' });
    }
    const db = getDb();
    const { notify, recomputeDestinationRating } = require('../../backend/services/community.service');
    const r = await db.get('SELECT * FROM reviews WHERE id = ?', reviewId);
    if (!r) return res.status(404).json({ success: false, error: 'Không tìm thấy đánh giá' });

    await db.transaction(async () => {
      const linkedPost = r.community_post_id
        ? await db.get('SELECT * FROM community_trips WHERE id = ?', r.community_post_id)
        : await db.get('SELECT * FROM community_trips WHERE review_id = ?', reviewId);
      if (linkedPost) {
        await removePost(db, linkedPost, req.user.id, reason, true);
      } else {
        await db.run('DELETE FROM reviews WHERE id = ?', reviewId);
        if (r.destination_id) await recomputeDestinationRating(db, r.destination_id);
        await notify(
          db,
          r.user_id,
          req.user.id,
          'post_removed',
          `Bài viết “${r.title || 'Đánh giá'}” của bạn đã bị quản trị viên gỡ/xóa. Lý do: ${reason}`,
          null,
          null,
          null,
          {
            channel: 'user',
            level: 'warning',
            targetType: 'review',
            targetId: reviewId,
            linkUrl: '/community.html',
            dedupeKey: `review_removed:${reviewId}:${r.user_id}:${Date.now()}`,
            allowSelf: true
          }
        );
      }
      await logAudit(db, req.user.id, 'delete_review', 'review', reviewId, { reason });
    })();
    return res.json({ success: true, message: 'Đã xóa đánh giá và gửi thông báo kèm lý do tới người đăng.' });
  } catch {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── 8. REPORTS: Tiếp nhận & xử lý báo cáo vi phạm ──────────
const reportQuery = `
  SELECT cr.*,
         u.name as reporter_name,
         u.email as reporter_email,
         coalesce(ct.title, cr.target_snapshot) as target_title,
         ct.content as target_content,
         ct.description as target_description,
         author.name as post_author_name,
         handler.name as handler_name,
         ct.user_id as post_author_id,
         CASE WHEN ct.id IS NOT NULL THEN coalesce(ct.status,'published') END as target_status
  FROM content_reports cr
  LEFT JOIN users u ON cr.reporter_id = u.id
  LEFT JOIN users handler ON handler.id = cr.handled_by
  LEFT JOIN community_trips ct ON cr.item_id = ct.id AND cr.item_type IN ('trip','post')
  LEFT JOIN users author ON author.id = ct.user_id
  WHERE coalesce(cr.is_fixture, 0) = 0
`;

router.get('/reports/:id', requirePermission('reports.handle'), asyncHandler(async (req, res) => {
  const row = await getDb().get(reportQuery + ' AND cr.id = ?', req.params.id);
  if (!row) return res.status(404).json({ success: false, error: 'Không tìm thấy báo cáo' });
  return res.json({ success: true, data: row });
}));

router.get('/reports', requirePermission('reports.handle'), async (req, res) => {
  try {
    const statusFilter = String(req.query.status || 'all').trim();
    const sql = statusFilter && statusFilter !== 'all'
      ? reportQuery + ' AND cr.status = ? ORDER BY cr.created_at DESC, cr.id DESC'
      : reportQuery + ' ORDER BY CASE WHEN cr.status = \'pending\' THEN 0 ELSE 1 END ASC, cr.created_at DESC, cr.id DESC';
    const reports = statusFilter && statusFilter !== 'all'
      ? await getDb().all(sql, statusFilter)
      : await getDb().all(sql);
    return res.json({ success: true, data: reports, total: reports.length });
  } catch (err) {
    console.error('Admin reports error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi tải báo cáo' });
  }
});

router.patch('/reports/:id/resolve', requirePermission('reports.handle'), async (req, res) => {
  try {
    const reportId = parseInt(req.params.id, 10);
    const { action } = req.body;
    const reason = String(req.body.reason || '').trim();
    if (!['dismiss', 'hide', 'delete'].includes(action) || ((action === 'delete' || action === 'hide') && !reason)) {
      return res.status(400).json({ success: false, error: 'Hãy chọn cách xử lý và nhập lý do ẩn/gỡ bài.' });
    }
    const db = getDb();
    const error = await db.transaction(async () => {
      const report = await db.get('SELECT * FROM content_reports WHERE id = ? AND coalesce(is_fixture,0) = 0', reportId);
      if (!report) return [404, 'Không tìm thấy báo cáo'];
      if (report.status !== 'pending') return report.decision === action ? null : [409, 'Báo cáo đã có quyết định khác'];
      if (!['trip', 'post'].includes(report.item_type)) return [400, 'Báo cáo này không thuộc bài cộng đồng'];
      const post = await db.get('SELECT * FROM published_community WHERE id = ?', report.item_id);
      if (!post) {
        await finishReport(db, { ...report, title: report.target_snapshot || 'Bài #' + report.item_id }, 'removed', req.user.id, 'Bài đã được gỡ trước khi xét');
      } else if (action === 'delete') {
        await removePost(db, post, req.user.id, reason, true);
      } else if (action === 'hide') {
        await moderatePost(db, post, req.user.id, 'hide', reason);
      } else {
        await finishReport(db, { ...report, title: post.title }, action, req.user.id, reason || 'Không phát hiện vi phạm');
      }
      await logAudit(db, req.user.id, 'resolve_report', 'report', reportId, { action, reason });
    })();
    if (error) return res.status(error[0]).json({ success: false, error: error[1] });
    return res.json({ success: true, message: 'Đã xử lý báo cáo vi phạm thành công' });
  } catch (err) {
    console.error('Admin resolve report error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi xử lý báo cáo' });
  }
});

// ── 9. SUPPORT / CALLBACK REQUESTS ─────────────────────────
router.get('/support-requests', requirePermission('support.manage'), async (req, res) => {
  try {
    const db = getDb();
    const status = String(req.query.status || 'all').trim();
    const sql = status && status !== 'all'
      ? `SELECT sr.*, u.name AS handler_name FROM support_requests sr LEFT JOIN users u ON u.id = sr.handled_by WHERE sr.status = ? ORDER BY sr.created_at DESC, sr.id DESC LIMIT 150`
      : `SELECT sr.*, u.name AS handler_name FROM support_requests sr LEFT JOIN users u ON u.id = sr.handled_by ORDER BY CASE WHEN sr.status = 'new' THEN 0 WHEN sr.status = 'in_progress' THEN 1 ELSE 2 END ASC, sr.created_at DESC LIMIT 150`;
    const rows = status && status !== 'all' ? await db.all(sql, status) : await db.all(sql);
    return res.json({ success: true, data: rows, total: rows.length });
  } catch (err) {
    console.error('Admin support requests error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi tải danh sách yêu cầu hỗ trợ' });
  }
});

router.patch('/support-requests/:id', requirePermission('support.manage'), async (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id, 10);
    const { status, adminNote } = req.body || {};
    if (!['new', 'in_progress', 'resolved', 'closed'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Trạng thái không hợp lệ' });
    }
    const existing = await db.get('SELECT id FROM support_requests WHERE id = ?', id);
    if (!existing) return res.status(404).json({ success: false, error: 'Không tìm thấy yêu cầu hỗ trợ' });

    await db.run(`
      UPDATE support_requests
      SET status = ?,
          admin_note = COALESCE(?, admin_note),
          handled_by = ?,
          handled_at = datetime('now','localtime'),
          updated_at = datetime('now','localtime')
      WHERE id = ?
    `, status, adminNote !== undefined ? String(adminNote).trim().slice(0, 1000) : null, req.user.id, id);

    await logAudit(db, req.user.id, 'update_support_request', 'support_request', id, { status });
    return res.json({ success: true, message: 'Đã cập nhật trạng thái yêu cầu hỗ trợ.' });
  } catch (err) {
    console.error('Admin update support error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi cập nhật yêu cầu hỗ trợ' });
  }
});

// ── 10. AI LOGS, AUDIT LOGS & BUSINESS SETTINGS ────────────
router.get('/chat-logs', requirePermission('settings.manage'), async (req, res) => {
  try {
    const db = getDb();
    const logs = await db.all(`
      SELECT l.*, u.name as user_name, u.email as user_email
      FROM ai_chat_logs l
      LEFT JOIN users u ON l.user_id = u.id
      ORDER BY l.created_at DESC
      LIMIT 50
    `);
    return res.json({ success: true, data: logs, total: logs.length });
  } catch {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

router.get('/audit-logs', requirePermission('settings.manage'), async (req, res) => {
  try {
    const db = getDb();
    const logs = await db.all(`
      SELECT a.*, u.name as admin_name, u.email as admin_email
      FROM audit_logs a
      LEFT JOIN users u ON a.admin_id = u.id
      ORDER BY a.created_at DESC LIMIT 80
    `);
    return res.json({ success: true, data: logs });
  } catch {
    return res.status(500).json({ success: false, error: 'Lỗi server khi tải nhật ký' });
  }
});

const ALLOWED_SETTING_KEYS = new Set([
  'support_hotline',
  'support_hours',
  'support_email',
  'community_posting_mode',
  'site_notice'
]);

router.get('/settings', requirePermission('settings.manage'), async (req, res) => {
  try {
    const db = getDb();
    const rows = (await db.all('SELECT key, value, label, updated_at FROM system_settings ORDER BY key ASC'))
      .filter(r => ALLOWED_SETTING_KEYS.has(r.key));
    return res.json({ success: true, data: rows });
  } catch {
    return res.status(500).json({ success: false, error: 'Lỗi tải cấu hình nghiệp vụ' });
  }
});

router.put('/settings', requirePermission('settings.manage'), async (req, res) => {
  try {
    const db = getDb();
    const updates = req.body?.settings && typeof req.body.settings === 'object' ? req.body.settings : (req.body || {});
    const changed = {};
    await db.transaction(async () => {
      const stmt = `
        INSERT INTO system_settings (key, value, updated_by, updated_at)
        VALUES (?, ?, ?, datetime('now','localtime'))
        ON CONFLICT(key) DO UPDATE SET
          value = excluded.value,
          updated_by = excluded.updated_by,
          updated_at = datetime('now','localtime')
      `;
      for (const [k, v] of Object.entries(updates)) {
        if (!ALLOWED_SETTING_KEYS.has(k)) continue;
        const cleanVal = String(v ?? '').trim().slice(0, 500);
        await db.run(stmt, k, cleanVal, req.user.id);
        changed[k] = cleanVal;
      }
      await logAudit(db, req.user.id, 'update_settings', 'system_settings', null, changed);
    })();
    return res.json({ success: true, data: changed, message: 'Đã lưu cấu hình nghiệp vụ.' });
  } catch {
    return res.status(500).json({ success: false, error: 'Lỗi lưu cấu hình nghiệp vụ' });
  }
});

// ── 11. PLACES, IMAGES, COORDS & ENRICHMENT ────────────────
router.get('/places', requirePermission('places.manage'), async (req, res) => {
  try {
    const db = getDb();
    const search = String(req.query.search || '').trim();
    const destinationId = parseInt(req.query.destinationId, 10) || 0;
    const imageStatus = String(req.query.imageStatus || 'all').trim();
    const coordStatus = String(req.query.coordStatus || 'all').trim();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(10, parseInt(req.query.limit, 10) || 30));
    const offset = (page - 1) * limit;

    let where = "WHERE is_active = 1 AND place_id NOT LIKE '%:cui:%'";
    const params = [];
    if (destinationId > 0) {
      where += ' AND destination_id = ?';
      params.push(destinationId);
    }
    if (imageStatus === 'verified') {
      where += " AND image_verified = 1 AND image_url IS NOT NULL AND image_url != ''";
    } else if (imageStatus === 'unverified') {
      where += " AND (coalesce(image_verified, 0) = 0 OR image_url IS NULL OR image_url = '')";
    }
    if (coordStatus === 'verified') {
      where += " AND coord_status = 'verified' AND lat IS NOT NULL AND lng IS NOT NULL";
    } else if (coordStatus === 'missing') {
      where += " AND (coord_status != 'verified' OR lat IS NULL OR lng IS NULL)";
    }
    if (search) {
      where += ' AND (name LIKE ? OR destination_name LIKE ? OR former_province LIKE ? OR aliases LIKE ? OR address LIKE ?)';
      const like = `%${search}%`;
      params.push(like, like, like, like, like);
    }

    const total = (await db.get(`SELECT COUNT(*) AS cnt FROM candidate_places ${where}`, ...params)).cnt;
    const rows = (await db.all(`
      SELECT place_id, name, destination_id, destination_name, former_province, former_province_code,
             category, address, specific_address, lat, lng, coord_status, coord_source,
             image_url, image_verified, image_attribution, image_license, image_source_url,
             description, source_name, source_url, checked_at, last_verified_at, locked_fields_json
      FROM candidate_places
      ${where}
      ORDER BY destination_id ASC, image_verified ASC, name ASC
      LIMIT ? OFFSET ?
    `, ...params, limit, offset)).map(r => ({
      ...r,
      locked_fields: parseJsonCol(r.locked_fields_json, [])
    }));

    return res.json({ success: true, data: rows, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) {
    console.error('Admin list places error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi tải danh sách địa điểm' });
  }
});

router.get('/enrichment/coverage', requirePermission('places.manage'), async (req, res) => {
  try {
    const db = getDb();
    const rows = await db.all(`
      SELECT place_id, destination_id, former_province, former_province_code, category, entity_type,
             coord_status, lat, lng, image_url, image_verified, image_license, opening_hours,
             hours_verified, description, source_url, checked_at, last_verified_at, locked_fields_json
      FROM candidate_places
      WHERE is_active = 1 AND place_id NOT LIKE '%:cui:%'
    `);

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

    const lastJob = await db.get('SELECT * FROM enrichment_jobs ORDER BY started_at DESC LIMIT 1') || null;
    const pendingQueueCount = (await db.get("SELECT COUNT(*) as c FROM enrichment_queue WHERE status = 'pending'")).c;
    const provinces = [...byDest.values()].map(b => ({ ...b, byFormerArea: Object.values(b.byFormerArea) }));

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

router.get('/enrichment/jobs', requirePermission('places.manage'), async (req, res) => {
  try {
    const db = getDb();
    const jobs = (await db.all('SELECT * FROM enrichment_jobs ORDER BY started_at DESC LIMIT 30'))
      .map(j => ({ ...j, summary: parseJsonCol(j.summary_json, {}) }));
    return res.json({ success: true, data: jobs });
  } catch {
    return res.status(500).json({ success: false, error: 'Lỗi tải nhật ký tác vụ nền' });
  }
});

router.get('/enrichment/queue', requirePermission('places.manage'), async (req, res) => {
  try {
    const db = getDb();
    const status = String(req.query.status || 'pending');
    const items = (await db.all(status === 'all'
        ? 'SELECT * FROM enrichment_queue ORDER BY created_at DESC LIMIT 100'
        : 'SELECT * FROM enrichment_queue WHERE status = ? ORDER BY created_at DESC LIMIT 100', ...(status === 'all' ? [] : [status])))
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

router.post('/enrichment/queue/:id/approve', requirePermission('places.manage'), async (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id, 10);
    const note = String(req.body?.note || '').trim().slice(0, 500);
    const item = await db.get('SELECT * FROM enrichment_queue WHERE id = ?', id);
    if (!item) return res.status(404).json({ success: false, error: 'Không tìm thấy mục hàng chờ' });
    if (item.status !== 'pending') return res.status(409).json({ success: false, error: 'Mục này đã được xử lý trước đó' });

    const proposed = parseJsonCol(item.proposed_json, {});
    const targetId = item.target_place_id || proposed.place_id;
    if (!targetId || !proposed.name) return res.status(400).json({ success: false, error: 'Dữ liệu đề xuất thiếu place_id hoặc tên' });

    await db.transaction(async () => {
      const existing = await db.get('SELECT * FROM candidate_places WHERE place_id = ?', targetId);
      const locked = new Set(existing ? parseJsonCol(existing.locked_fields_json, []) : []);
      const snapshotBefore = existing ? {
        name: existing.name, category: existing.category, address: existing.address,
        phone: existing.phone, open_status: existing.open_status, description: existing.description,
        image_url: existing.image_url, lat: existing.lat, lng: existing.lng, is_active: existing.is_active
      } : { _created: true };

      if (existing) {
        await db.run(`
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
        `, {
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
        await db.run(`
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
        `, {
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

      await db.run(`
        UPDATE enrichment_queue
        SET status = 'approved', target_place_id = ?, before_json = ?, reviewed_by = ?,
            reviewed_at = datetime('now','localtime'), review_note = ?, updated_at = datetime('now','localtime')
        WHERE id = ?
      `, targetId, JSON.stringify(snapshotBefore), req.user.id, note || null, id);

      await logAudit(db, req.user.id, 'approve_enrichment', 'enrichment_queue', id, { targetId, note });
    })();

    return res.json({ success: true, message: 'Đã duyệt và công bố thay đổi dữ liệu.' });
  } catch (err) {
    console.error('Approve enrichment error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi khi duyệt đề xuất dữ liệu' });
  }
});

router.post('/enrichment/queue/:id/reject', requirePermission('places.manage'), async (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id, 10);
    const note = String(req.body?.note || '').trim().slice(0, 500);
    const item = await db.get('SELECT id, status FROM enrichment_queue WHERE id = ?', id);
    if (!item) return res.status(404).json({ success: false, error: 'Không tìm thấy mục hàng chờ' });
    if (item.status !== 'pending') return res.status(409).json({ success: false, error: 'Mục này đã được xử lý trước đó' });

    await db.run(`
      UPDATE enrichment_queue
      SET status = 'rejected', reviewed_by = ?, reviewed_at = datetime('now','localtime'),
          review_note = ?, updated_at = datetime('now','localtime')
      WHERE id = ?
    `, req.user.id, note || null, id);
    await logAudit(db, req.user.id, 'reject_enrichment', 'enrichment_queue', id, { note });
    return res.json({ success: true, message: 'Đã từ chối đề xuất dữ liệu.' });
  } catch {
    return res.status(500).json({ success: false, error: 'Lỗi khi từ chối đề xuất dữ liệu' });
  }
});

router.post('/enrichment/queue/:id/revert', requirePermission('places.manage'), async (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id, 10);
    const item = await db.get('SELECT * FROM enrichment_queue WHERE id = ?', id);
    if (!item) return res.status(404).json({ success: false, error: 'Không tìm thấy mục hàng chờ' });
    if (item.status !== 'approved') return res.status(409).json({ success: false, error: 'Chỉ hoàn tác được các mục đã duyệt' });

    const before = parseJsonCol(item.before_json, {});
    const targetId = item.target_place_id;
    await db.transaction(async () => {
      if (before._created && targetId) {
        await db.run("UPDATE candidate_places SET is_active = 0, updated_at = datetime('now','localtime') WHERE place_id = ?", targetId);
      } else if (targetId) {
        await db.run(`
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
        `, {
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
      await db.run("UPDATE enrichment_queue SET status = 'reverted', updated_at = datetime('now','localtime') WHERE id = ?", id);
      await logAudit(db, req.user.id, 'revert_enrichment', 'enrichment_queue', id, { targetId });
    })();
    return res.json({ success: true, message: 'Đã hoàn tác thay đổi dữ liệu về trạng thái trước duyệt.' });
  } catch (err) {
    console.error('Revert enrichment error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi khi hoàn tác thay đổi' });
  }
});

router.patch('/places/:placeId/locks', requirePermission('places.manage'), async (req, res) => {
  try {
    const db = getDb();
    const placeId = String(req.params.placeId || '').trim();
    const allowed = new Set(['name', 'category', 'address', 'phone', 'description', 'coords', 'image_url', 'opening_hours']);
    const fields = Array.isArray(req.body?.lockedFields)
      ? [...new Set(req.body.lockedFields.map(String).filter(f => allowed.has(f)))]
      : null;
    if (!fields) return res.status(400).json({ success: false, error: 'Truyền mảng lockedFields hợp lệ' });

    const existing = await db.get('SELECT place_id FROM candidate_places WHERE place_id = ?', placeId);
    if (!existing) return res.status(404).json({ success: false, error: 'Không tìm thấy địa điểm' });

    await db.run("UPDATE candidate_places SET locked_fields_json = ?, updated_at = datetime('now','localtime') WHERE place_id = ?", JSON.stringify(fields), placeId);
    await logAudit(db, req.user.id, 'lock_place_fields', 'place', null, { placeId, lockedFields: fields });
    return res.json({ success: true, data: { placeId, lockedFields: fields } });
  } catch {
    return res.status(500).json({ success: false, error: 'Lỗi cập nhật khóa trường dữ liệu' });
  }
});

router.post('/places/lookup', requirePermission('places.manage'), async (req, res) => {
  try {
    const db = getDb();
    const { name, address, ward, province, formerProvince, destinationId } = req.body || {};
    const result = await lookupPlaceCandidates(db, { name, address, ward, province, formerProvince, destinationId });
    return res.json({ success: true, data: result });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message || 'Lỗi tra cứu địa điểm' });
  }
});

router.post('/places', requirePermission('places.manage'), async (req, res) => {
  try {
    const db = getDb();
    const {
      placeId, name, destinationId, province, formerProvince, formerProvinceCode,
      category = 'tham_quan', entityType = 'attraction', address = '', specificAddress = '',
      googlePlaceId = null, lat = null, lng = null, coordSource = null,
      imageUrl = null, imageAttribution = null, imageLicense = null, imageSourceUrl = null,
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
    const destRow = await db.get('SELECT lat, lng FROM destinations WHERE id = ?', unit.destinationId);
    const coordCheck = validateCoordinates(lat, lng, {
      provinceLat: destRow?.lat,
      provinceLng: destRow?.lng,
      coordStatus: coordSource === 'admin_manual' ? 'admin_manual' : 'verified'
    });
    const hasCoords = coordCheck.valid;
    const addrVerified = isSpecificAddress(resolvedAddress, unit.name, formerProvince);
    const slug = normalizeAdminText(cleanName).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
    const internalId = String(placeId || `poi:admin:${unit.destinationId}:${slug}:${Date.now().toString(36)}`).trim();
    const cleanImg = imageUrl && !/images\.unsplash\.com/i.test(String(imageUrl)) ? String(imageUrl).trim() : null;
    const locked = cleanImg ? ['image_url'] : [];

    await db.run(`
      INSERT INTO candidate_places (
        place_id, destination_id, destination_name, former_province, former_province_code,
        name, category, entity_type, address, specific_address, address_verified,
        google_place_id, lat, lng, coord_status, coord_source,
        image_url, image_verified, image_attribution, image_license, image_source_url, locked_fields_json,
        opening_hours, avg_cost_vnd, avg_duration_min,
        is_large_attraction, recommended_duration_min, max_duration_min, in_park_dining,
        description, record_origin, is_active, checked_at, updated_at
      ) VALUES (
        @place_id, @destination_id, @destination_name, @former_province, @former_province_code,
        @name, @category, @entity_type, @address, @specific_address, @address_verified,
        @google_place_id, @lat, @lng, @coord_status, @coord_source,
        @image_url, @image_verified, @image_attribution, @image_license, @image_source_url, @locked_fields_json,
        @opening_hours, @avg_cost_vnd, @avg_duration_min,
        @is_large_attraction, @recommended_duration_min, @max_duration_min, @in_park_dining,
        @description, 'admin', 1, datetime('now','localtime'), datetime('now','localtime')
      )
    `, {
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
      image_url: cleanImg,
      image_verified: cleanImg ? 1 : 0,
      image_attribution: imageAttribution || null,
      image_license: imageLicense || null,
      image_source_url: imageSourceUrl || null,
      locked_fields_json: JSON.stringify(locked),
      opening_hours: openingHours || null,
      avg_cost_vnd: Number(avgCostVnd) || 0,
      avg_duration_min: Number(avgDurationMin) || 90,
      is_large_attraction: isLargeAttraction ? 1 : 0,
      recommended_duration_min: recommendedDurationMin != null ? Number(recommendedDurationMin) : null,
      max_duration_min: maxDurationMin != null ? Number(maxDurationMin) : null,
      in_park_dining: inParkDining ? 1 : 0,
      description: String(description || '').trim()
    });

    await logAudit(db, req.user.id, 'create_place', 'place', null, { placeId: internalId, name: cleanName });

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
        image_url: cleanImg,
        google_maps_url: buildGoogleMapsUrl({ name: cleanName, address: addrVerified ? resolvedAddress : '', googlePlaceId })
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message || 'Lỗi tạo địa điểm' });
  }
});

router.put('/places/:placeId', requirePermission('places.manage'), async (req, res) => {
  try {
    const db = getDb();
    const placeId = String(req.params.placeId || '').trim();
    const existing = await db.get('SELECT * FROM candidate_places WHERE place_id = ?', placeId);
    if (!existing) return res.status(404).json({ success: false, error: 'Không tìm thấy địa điểm.' });

    const body = req.body || {};
    const nextAddress = Object.hasOwn(body, 'specificAddress') || Object.hasOwn(body, 'address')
      ? String(body.specificAddress ?? body.address ?? '').trim()
      : (existing.specific_address || existing.address || '');
    const oldAddress = String(existing.specific_address || existing.address || '').trim();
    const addressChanged = normalizeAdminText(nextAddress) !== normalizeAdminText(oldAddress);

    const suppliedCoords = body.lat !== undefined && body.lng !== undefined && body.lat !== null && body.lng !== null && body.lat !== '' && body.lng !== '';
    const destRow = await db.get('SELECT lat, lng, attractions FROM destinations WHERE id = ?', existing.destination_id);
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
      nextLat = null;
      nextLng = null;
      nextCoordStatus = 'pending_verification';
      nextCoordSource = null;
      if (!Object.hasOwn(body, 'googlePlaceId')) nextGooglePlaceId = null;
    }

    const nextName = Object.hasOwn(body, 'name') && String(body.name || '').trim() ? String(body.name).trim() : existing.name;
    const addrVerified = isSpecificAddress(nextAddress, existing.destination_name, existing.former_province);

    // Handle image update & lock protection
    const hasImageField = Object.hasOwn(body, 'imageUrl') || Object.hasOwn(body, 'image_url');
    const rawImg = Object.hasOwn(body, 'imageUrl') ? body.imageUrl : body.image_url;
    let nextImageUrl = existing.image_url;
    let nextImageVerified = existing.image_verified;
    let nextImageAttr = existing.image_attribution;
    let nextImageLicense = existing.image_license;
    let nextImageSource = existing.image_source_url;
    const lockedFields = new Set(parseJsonCol(existing.locked_fields_json, []));

    if (hasImageField) {
      const cleanImg = rawImg ? String(rawImg).trim() : null;
      if (cleanImg && /images\.unsplash\.com/i.test(cleanImg)) {
        return res.status(400).json({ success: false, error: 'Không chấp nhận ảnh stock Unsplash chung. Hãy dùng ảnh thật đã xác minh hoặc tải ảnh lên.' });
      }
      nextImageUrl = cleanImg;
      nextImageVerified = cleanImg ? 1 : 0;
      if (cleanImg) lockedFields.add('image_url');
      else lockedFields.delete('image_url');
    }
    if (Object.hasOwn(body, 'imageAttribution') || Object.hasOwn(body, 'image_attribution')) {
      nextImageAttr = String(body.imageAttribution ?? body.image_attribution ?? '').trim() || null;
    }
    if (Object.hasOwn(body, 'imageLicense') || Object.hasOwn(body, 'image_license')) {
      nextImageLicense = String(body.imageLicense ?? body.image_license ?? '').trim() || null;
    }
    if (Object.hasOwn(body, 'imageSourceUrl') || Object.hasOwn(body, 'image_source_url')) {
      nextImageSource = String(body.imageSourceUrl ?? body.image_source_url ?? '').trim() || null;
    }

    await db.transaction(async () => {
      await db.run(`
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
            image_url = @image_url,
            image_verified = @image_verified,
            image_attribution = @image_attribution,
            image_license = @image_license,
            image_source_url = @image_source_url,
            locked_fields_json = @locked_fields_json,
            opening_hours = COALESCE(@opening_hours, opening_hours),
            description = COALESCE(@description, description),
            last_verified_at = datetime('now','localtime'),
            checked_at = datetime('now','localtime'),
            updated_at = datetime('now','localtime')
        WHERE place_id = @place_id
      `, {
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
        image_url: nextImageUrl,
        image_verified: nextImageVerified,
        image_attribution: nextImageAttr,
        image_license: nextImageLicense,
        image_source_url: nextImageSource,
        locked_fields_json: JSON.stringify([...lockedFields]),
        opening_hours: Object.hasOwn(body, 'openingHours') ? body.openingHours : null,
        description: Object.hasOwn(body, 'description') ? body.description : null
      });

      // Sync verified image into place_images & destinations.attractions
      if (hasImageField && nextImageUrl) {
        try {
          await db.run('DELETE FROM place_images WHERE place_id = ?', placeId);
          await db.run(`
            INSERT INTO place_images (place_id, image_url, caption, source_name, source_url, license, author, is_primary, verified)
            VALUES (?, ?, ?, ?, ?, ?, ?, 1, 1)
          `, placeId, nextImageUrl, `Ảnh thực tế ${nextName}`, 'Admin verified', nextImageSource || null, nextImageLicense || 'Admin upload / verified', nextImageAttr || req.user.name);
        } catch {}

        if (destRow?.attractions) {
          const atts = parseJsonCol(destRow.attractions, []);
          let changedAtt = false;
          const normTarget = normalizeAdminText(nextName);
          const updatedAtts = atts.map(att => {
            if (!att || typeof att !== 'object') return att;
            if (att.placeId === placeId || normalizeAdminText(att.name) === normTarget) {
              changedAtt = true;
              return { ...att, image: nextImageUrl, imageAttribution: nextImageAttr, imageLicense: nextImageLicense, imageSourceUrl: nextImageSource };
            }
            return att;
          });
          if (changedAtt) {
            await db.run("UPDATE destinations SET attractions = ?, updated_at = datetime('now','localtime') WHERE id = ?", JSON.stringify(updatedAtts), existing.destination_id);
          }
        }
      }

      await logAudit(db, req.user.id, 'update_place', 'place', null, {
        placeId,
        name: nextName,
        imageUpdated: hasImageField
      });
    })();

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
        image_url: nextImageUrl,
        image_verified: Boolean(nextImageVerified),
        image_attribution: nextImageAttr,
        image_license: nextImageLicense,
        image_source_url: nextImageSource,
        locked_fields: [...lockedFields],
        invalidatedOldCoords: addressChanged && !suppliedCoords
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message || 'Lỗi cập nhật địa điểm' });
  }
});

router.post('/places/audit-missing', requirePermission('places.manage'), async (req, res) => {
  try {
    const db = getDb();
    const { dryRun = false, limit = 30 } = req.body || {};
    const report = await auditAndBackfillMissingCoords(db, { dryRun: Boolean(dryRun), limit: Math.min(100, Math.max(1, Number(limit) || 30)) });
    return res.json({ success: true, data: report });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message || 'Lỗi rà soát địa điểm thiếu tọa độ' });
  }
});

async function findPlannerPlace(db, rawId) {
  const id = decodeURIComponent(String(rawId || '')).trim();
  if (!id) return null;
  const venue = await db.get('SELECT * FROM dining_venues WHERE venue_id = ?', id);
  if (venue) return { table: 'dining_venues', id, row: venue };
  const place = await db.get('SELECT * FROM candidate_places WHERE place_id = ?', id);
  if (place) return { table: 'candidate_places', id, row: place };
  return null;
}

function cleanPlannerText(val, maxLen, fieldLabel) {
  if (typeof val !== 'string' || !val.trim() || val.length > maxLen || /[<>\u0000-\u001f]/.test(val)) {
    throw Object.assign(new Error(`${fieldLabel} không hợp lệ.`), { status: 400 });
  }
  return val.trim().normalize('NFC');
}

router.put('/planner-places/:id', requireAnyPermission(['destinations.manage', 'places.manage']), async (req, res) => {
  try {
    const db = getDb();
    const found = await findPlannerPlace(db, req.params.id);
    if (!found) return res.status(404).json({ success: false, error: 'Không tìm thấy địa điểm.' });

    const { table, id, row } = found;
    const body = req.body || {};
    const nextName = Object.hasOwn(body, 'name')
      ? cleanPlannerText(body.name, 150, 'Tên địa điểm')
      : row.name;
    const nextAddress = Object.hasOwn(body, 'address')
      ? cleanPlannerText(body.address, 300, 'Địa chỉ')
      : (row.specific_address || row.address || '');

    let nextLat = row.lat;
    let nextLng = row.lng;
    const suppliedCoords = body.lat !== undefined || body.lng !== undefined;
    if (suppliedCoords) {
      const latNum = Number(body.lat);
      const lngNum = Number(body.lng);
      const check = validateCoordinates(latNum, lngNum, { coordStatus: 'admin_manual' });
      if (!S.point({ lat: latNum, lng: lngNum }) || latNum < 8 || latNum > 24 || lngNum < 102 || lngNum > 118 ||
          !check.valid || disputedPoint(row.destination_id, latNum, lngNum, nextName)) {
        return res.status(400).json({ success: false, error: 'Tọa độ không hợp lệ tại Việt Nam.' });
      }
      nextLat = check.lat;
      nextLng = check.lng;
    }

    let nextImage = row.image_url || null;
    const hasImageField = Object.hasOwn(body, 'imageUrl') || Object.hasOwn(body, 'image_url');
    if (hasImageField) {
      const rawImg = Object.hasOwn(body, 'imageUrl') ? body.imageUrl : body.image_url;
      const cleanImg = rawImg ? String(rawImg).trim() : null;
      if (cleanImg && (/images\.unsplash\.com/i.test(cleanImg) || !/^(\/uploads\/|https?:\/\/)/i.test(cleanImg))) {
        return res.status(400).json({ success: false, error: 'URL ảnh không hợp lệ.' });
      }
      nextImage = cleanImg;
    }

    if (table === 'dining_venues') {
      const nextHours = Object.hasOwn(body, 'openingHours') ? (String(body.openingHours || '').trim() || null) : row.opening_hours;
      const rawSlots = Object.hasOwn(body, 'mealSlots')
        ? (Array.isArray(body.mealSlots) ? body.mealSlots.map(s => String(s || '').trim()).filter(Boolean) : parseJsonCol(row.meal_slots_json, []))
        : parseJsonCol(row.meal_slots_json, []);
      const nextPriceMin = Object.hasOwn(body, 'priceMinVnd')
        ? (body.priceMinVnd === '' || body.priceMinVnd == null ? null : Math.max(0, parseInt(body.priceMinVnd, 10) || 0))
        : row.price_min_vnd;
      const nextPriceMax = Object.hasOwn(body, 'priceMaxVnd')
        ? (body.priceMaxVnd === '' || body.priceMaxVnd == null ? null : Math.max(0, parseInt(body.priceMaxVnd, 10) || 0))
        : row.price_max_vnd;
      await db.run(`
        UPDATE dining_venues
        SET name = ?, address = ?, lat = ?, lng = ?, coord_status = 'verified',
            image_url = ?, opening_hours = ?, meal_slots_json = ?,
            price_min_vnd = ?, price_max_vnd = ?,
            updated_at = datetime('now','localtime')
        WHERE venue_id = ?
      `, nextName, nextAddress, nextLat, nextLng, nextImage, nextHours, JSON.stringify(rawSlots), nextPriceMin, nextPriceMax, id);
      if (hasImageField && row.image_url && row.image_url !== nextImage) {
        await deleteUnusedUploadedImage(db, row.image_url);
      }
      await logAudit(db, req.user.id, 'edit_planner_place', 'dining_venue', row.destination_id, { id, name: nextName });
      invalidateSearchIndex(db);
      return res.json({
        success: true,
        data: {
          id,
          table,
          name: nextName,
          address: nextAddress,
          lat: nextLat,
          lng: nextLng,
          imageUrl: nextImage,
          openingHours: nextHours,
          mealSlots: rawSlots,
          priceMinVnd: nextPriceMin,
          priceMaxVnd: nextPriceMax
        }
      });
    }

    const nextDesc = Object.hasOwn(body, 'description') ? String(body.description || '').trim() : (row.description || '');
    let nextTypes = parseJsonCol(row.tourism_types_json, []);
    if (row.entity_type !== 'accommodation' && (Object.hasOwn(body, 'tourismTypes') || Object.hasOwn(body, 'tourismType'))) {
      const rawTypes = Object.hasOwn(body, 'tourismTypes') ? body.tourismTypes : [body.tourismType];
      const normalized = normalizeTourismTypesList(Array.isArray(rawTypes) ? rawTypes : [rawTypes]).filter(c => TOURISM_TYPE_CODES.includes(c));
      if (!normalized.length) {
        return res.status(400).json({ success: false, error: 'Chọn ít nhất 1 loại hình du lịch hợp lệ.' });
      }
      nextTypes = normalized;
    }
    const addrVerified = isSpecificAddress(nextAddress, row.destination_name, row.former_province) ? 1 : 0;
    await db.run(`
      UPDATE candidate_places
      SET name = ?, specific_address = ?, address = ?, address_verified = ?,
          lat = ?, lng = ?, coord_status = 'verified',
          coord_source = coalesce(coord_source, 'admin_manual'),
          tourism_types_json = ?, image_url = ?, image_verified = ?, description = ?,
          updated_at = datetime('now','localtime')
      WHERE place_id = ?
    `, nextName, nextAddress, nextAddress, addrVerified, nextLat, nextLng, JSON.stringify(nextTypes), nextImage, nextImage ? 1 : 0, nextDesc, id);
    if (hasImageField && row.image_url && row.image_url !== nextImage) {
      await deleteUnusedUploadedImage(db, row.image_url);
    }
    await logAudit(db, req.user.id, 'edit_planner_place', 'place', row.destination_id, { id, name: nextName, entityType: row.entity_type });
    invalidateSearchIndex(db);
    return res.json({
      success: true,
      data: {
        id,
        table,
        entityType: row.entity_type,
        name: nextName,
        address: nextAddress,
        lat: nextLat,
        lng: nextLng,
        imageUrl: nextImage,
        tourismTypes: nextTypes,
        description: nextDesc
      }
    });
  } catch (err) {
    return res.status(err.status || 500).json({ success: false, error: err.message || 'Không thể cập nhật địa điểm.' });
  }
});

router.post('/planner-places/:id/approve', requireAnyPermission(['destinations.manage', 'places.manage']), async (req, res) => {
  try {
    const db = getDb();
    const found = await findPlannerPlace(db, req.params.id);
    if (!found) return res.status(404).json({ success: false, error: 'Không tìm thấy địa điểm.' });

    const { table, id, row } = found;
    const wasPending = (row.moderation_status || 'approved') !== 'approved';
    await db.transaction(async () => {
      if (table === 'dining_venues') {
        await db.run(`
          UPDATE dining_venues
          SET moderation_status = 'approved', moderated_by = ?, moderated_at = datetime('now','localtime'),
              open_status = CASE WHEN open_status = 'unknown' THEN 'open' ELSE open_status END,
              updated_at = datetime('now','localtime')
          WHERE venue_id = ?
        `, req.user.id, id);
      } else {
        await db.run(`
          UPDATE candidate_places
          SET moderation_status = 'approved', moderated_by = ?, moderated_at = datetime('now','localtime'),
              updated_at = datetime('now','localtime')
          WHERE place_id = ?
        `, req.user.id, id);
      }
      await db.run("UPDATE notifications SET read_at = coalesce(read_at, datetime('now','localtime')) WHERE channel = 'admin' AND dedupe_key LIKE ?", `planner_place:${id}:%`);
      if (wasPending && row.submitted_by) {
        const isStay = table === 'candidate_places' && row.entity_type === 'accommodation';
        const kindLabel = table === 'dining_venues'
          ? 'Quán ăn / Nhà hàng'
          : isStay ? 'Địa điểm lưu trú' : 'Điểm tham quan';
        const linkUrl = table === 'dining_venues'
          ? `/destination-detail.html?id=${row.destination_id}&food=${encodeURIComponent(id)}#sec-cuisine`
          : isStay
            ? null
            : `/destination-detail.html?id=${row.destination_id}&placeId=${encodeURIComponent(id)}#tab-attractions`;
        const message = isStay
          ? `${kindLabel} “${row.name}” của bạn đã được quản trị viên phê duyệt và lưu trong hệ thống để gợi ý lập lịch.`
          : `${kindLabel} “${row.name}” của bạn đã được quản trị viên phê duyệt và hiển thị công khai trên hệ thống.`;
        await notify(db, row.submitted_by, req.user.id, 'planner_place_approved', message, null, null, null, {
          channel: 'user',
          level: 'info',
          targetType: 'destination',
          targetId: row.destination_id,
          linkUrl,
          dedupeKey: `planner_place_approved:${id}:${row.submitted_by}`,
          allowSelf: true
        });
      }
      await logAudit(db, req.user.id, 'approve_planner_place', table === 'dining_venues' ? 'dining_venue' : 'place', row.destination_id, {
        id,
        name: row.name,
        entityType: row.entity_type || 'venue'
      });
    })();
    invalidateSearchIndex(db);
    return res.json({
      success: true,
      data: {
        id,
        table,
        entityType: row.entity_type || 'venue',
        moderationStatus: 'approved',
        notifiedUserId: wasPending ? (row.submitted_by || null) : null
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message || 'Không thể duyệt địa điểm.' });
  }
});

router.delete('/planner-places/:id', requireAnyPermission(['destinations.manage', 'places.manage']), async (req, res) => {
  try {
    const db = getDb();
    const reason = String(req.body?.reason || '').trim();
    if (!reason || reason.length < 2) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập lý do xóa địa điểm.' });
    }
    const found = await findPlannerPlace(db, req.params.id);
    if (!found) return res.status(404).json({ success: false, error: 'Không tìm thấy địa điểm.' });

    const { table, id, row } = found;
    await db.transaction(async () => {
      if (table === 'dining_venues') {
        await db.run('DELETE FROM dining_venues WHERE venue_id = ?', id);
      } else {
        try { await db.run('DELETE FROM place_images WHERE place_id = ?', id); } catch {}
        await db.run('DELETE FROM candidate_places WHERE place_id = ?', id);
      }
      await db.run("UPDATE notifications SET read_at = coalesce(read_at, datetime('now','localtime')) WHERE channel = 'admin' AND dedupe_key LIKE ?", `planner_place:${id}:%`);
      if (row.submitted_by) {
        const isStay = table === 'candidate_places' && row.entity_type === 'accommodation';
        const kindLabel = table === 'dining_venues'
          ? 'Quán ăn / Nhà hàng'
          : isStay ? 'Địa điểm lưu trú' : 'Điểm tham quan';
        const message = `${kindLabel} “${row.name}” bạn thêm đã bị quản trị viên xóa. Lý do: ${reason}`;
        await notify(db, row.submitted_by, req.user.id, 'planner_place_deleted', message, null, null, null, {
          channel: 'user',
          level: 'warning',
          targetType: 'destination',
          targetId: row.destination_id,
          linkUrl: null,
          dedupeKey: `planner_place_deleted:${id}:${Date.now()}`,
          allowSelf: true
        });
      }
      await logAudit(db, req.user.id, 'delete_planner_place', table === 'dining_venues' ? 'dining_venue' : 'place', row.destination_id, {
        id,
        name: row.name,
        entityType: row.entity_type || 'venue',
        reason
      });
    })();
    if (row.image_url) await deleteUnusedUploadedImage(db, row.image_url);
    invalidateSearchIndex(db);
    return res.json({
      success: true,
      data: {
        id,
        table,
        deleted: true,
        reason,
        notifiedUserId: row.submitted_by || null
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message || 'Không thể xóa địa điểm.' });
  }
});

module.exports = router;
