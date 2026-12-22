'use strict';
/**
 * backend/services/rbac.service.js
 * Dynamic Role-Based Access Control (RBAC) for Travel Trip Admin Portal.
 * All permission checks read live state from SQLite on every request so revoking
 * a permission takes effect immediately even on already-open sessions.
 */

const PERMISSION_CATALOG = [
  { key: 'dashboard.view', label: 'Xem tổng quan & thống kê', group: 'Hệ thống' },
  { key: 'users.manage', label: 'Quản lý tài khoản người dùng', group: 'Tài khoản' },
  { key: 'roles.manage', label: 'Phân quyền vai trò & cấp/thu hồi quyền quản trị', group: 'Tài khoản' },
  { key: 'destinations.manage', label: 'Quản lý 34 tỉnh/thành & bí danh', group: 'Dữ liệu du lịch' },
  { key: 'places.manage', label: 'Quyền dữ liệu địa điểm (API nội bộ)', group: 'Dữ liệu du lịch' },
  { key: 'community.moderate', label: 'Kiểm duyệt bài viết cộng đồng & đánh giá', group: 'Cộng đồng' },
  { key: 'reports.handle', label: 'Tiếp nhận & xử lý báo cáo vi phạm / khiếu nại', group: 'Cộng đồng' },
  { key: 'support.manage', label: 'Xử lý yêu cầu gọi lại & hỗ trợ người dùng', group: 'Hỗ trợ' },
  { key: 'notifications.manage', label: 'Nhận thông báo vận hành & gửi thông báo hệ thống', group: 'Hỗ trợ' },
  { key: 'settings.manage', label: 'Xem lịch sử chat AI', group: 'Hệ thống' }
];

const ALL_PERMISSIONS = PERMISSION_CATALOG.map(p => p.key);
const VALID_PERMISSION_SET = new Set(ALL_PERMISSIONS);

const ROLE_PRESETS = {
  super_admin: {
    key: 'super_admin',
    label: 'Quản trị viên cấp cao (Super Admin)',
    description: 'Toàn quyền nghiệp vụ trên Travel Trip, bao gồm quản lý vai trò & phân quyền nhân sự quản trị.',
    permissions: [...ALL_PERMISSIONS]
  },
  content_moderator: {
    key: 'content_moderator',
    label: 'Kiểm duyệt nội dung',
    description: 'Kiểm duyệt bài cộng đồng, đánh giá, xử lý báo cáo vi phạm và nhận thông báo báo cáo.',
    permissions: ['dashboard.view', 'community.moderate', 'reports.handle', 'notifications.manage']
  },
  data_editor: {
    key: 'data_editor',
    label: 'Biên tập 34 tỉnh/thành',
    description: 'Cập nhật thông tin 34 tỉnh/thành, bí danh và dữ liệu du lịch.',
    permissions: ['dashboard.view', 'destinations.manage', 'places.manage']
  },
  support_agent: {
    key: 'support_agent',
    label: 'Hỗ trợ người dùng',
    description: 'Tiếp nhận và xử lý yêu cầu gọi lại, hỗ trợ và gửi thông báo người dùng.',
    permissions: ['dashboard.view', 'support.manage', 'notifications.manage']
  },
  custom_admin: {
    key: 'custom_admin',
    label: 'Quản trị phân quyền tùy chỉnh',
    description: 'Chỉ có đúng các quyền được Super Admin tích chọn riêng.',
    permissions: []
  }
};

const VALID_ADMIN_ROLES = new Set(Object.keys(ROLE_PRESETS));

async function getUserAccess(db, userId) {
  if (!userId) {
    return { isAdmin: false, isSuperAdmin: false, adminRole: null, permissions: [] };
  }
  const user = await db.get(`
    SELECT id, role, admin_role, custom_permissions_set, is_active, deleted_at
    FROM users
    WHERE id = ?
  `, userId);

  if (!user || user.role !== 'admin' || user.is_active !== 1 || user.deleted_at) {
    return { isAdmin: false, isSuperAdmin: false, adminRole: null, permissions: [] };
  }

  const adminRole = user.admin_role || 'super_admin';
  if (adminRole === 'super_admin') {
    return {
      isAdmin: true,
      isSuperAdmin: true,
      adminRole: 'super_admin',
      permissions: [...ALL_PERMISSIONS]
    };
  }

  if (user.custom_permissions_set) {
    const rows = await db.all('SELECT permission FROM admin_user_permissions WHERE user_id = ?', userId);
    const perms = rows.map(r => r.permission).filter(p => VALID_PERMISSION_SET.has(p));
    return {
      isAdmin: true,
      isSuperAdmin: false,
      adminRole,
      permissions: perms
    };
  }

  const preset = ROLE_PRESETS[adminRole];
  return {
    isAdmin: true,
    isSuperAdmin: false,
    adminRole,
    permissions: preset ? [...preset.permissions] : []
  };
}

async function hasPermission(db, userId, permission) {
  const access = await getUserAccess(db, userId);
  return access.isAdmin && access.permissions.includes(permission);
}

async function countActiveSuperAdmins(db, excludeUserId = null) {
  const sql = excludeUserId != null
    ? `SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin' AND is_active = 1 AND deleted_at IS NULL AND coalesce(admin_role, 'super_admin') = 'super_admin' AND id != ?`
    : `SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin' AND is_active = 1 AND deleted_at IS NULL AND coalesce(admin_role, 'super_admin') = 'super_admin'`;
  const row = excludeUserId != null ? await db.get(sql, excludeUserId) : await db.get(sql);
  return row.cnt;
}

async function getEligibleAdminIdsForPermission(db, permission) {
  const admins = await db.all(`
    SELECT id, admin_role, custom_permissions_set
    FROM users
    WHERE role = 'admin' AND is_active = 1 AND deleted_at IS NULL
  `);
  const ids = [];
  for (const a of admins) {
    const access = await getUserAccess(db, a.id);
    if (access.permissions.includes(permission)) ids.push(a.id);
  }
  return ids;
}

async function setUserRoleAndPermissions(db, targetUserId, { role, adminRole, permissions, actorId }) {
  const target = await db.get('SELECT id, name, email, role, admin_role, is_active, deleted_at FROM users WHERE id = ?', targetUserId);
  if (!target || target.deleted_at) {
    const err = new Error('Không tìm thấy tài khoản người dùng');
    err.statusCode = 404;
    throw err;
  }

  const nextRole = role === 'user' ? 'user' : 'admin';
  const targetWasSuper = target.role === 'admin' && target.is_active === 1 && (target.admin_role || 'super_admin') === 'super_admin';

  if (nextRole === 'user') {
    if (targetWasSuper && (await countActiveSuperAdmins(db, targetUserId)) === 0) {
      const err = new Error('Hệ thống phải luôn còn ít nhất một Quản trị viên cấp cao (Super Admin) đang hoạt động.');
      err.statusCode = 400;
      throw err;
    }
    await db.transaction(async () => {
      await db.run(`
        UPDATE users
        SET role = 'user', admin_role = NULL, custom_permissions_set = 0, updated_at = datetime('now','localtime')
        WHERE id = ?
      `, targetUserId);
      await db.run('DELETE FROM admin_user_permissions WHERE user_id = ?', targetUserId);
      await db.run("DELETE FROM sessions WHERE user_id = ? AND auth_portal = 'admin'", targetUserId);
    })();
    return await getUserAccess(db, targetUserId);
  }

  const normalizedAdminRole = VALID_ADMIN_ROLES.has(adminRole) ? adminRole : 'custom_admin';
  const nextIsSuper = normalizedAdminRole === 'super_admin';

  if (targetWasSuper && !nextIsSuper && (await countActiveSuperAdmins(db, targetUserId)) === 0) {
    const err = new Error('Không thể hạ cấp hoặc thu hồi quyền của Quản trị viên cấp cao cuối cùng đang hoạt động.');
    err.statusCode = 400;
    throw err;
  }

  const cleanPerms = Array.isArray(permissions)
    ? [...new Set(permissions.filter(p => VALID_PERMISSION_SET.has(p)))]
    : (ROLE_PRESETS[normalizedAdminRole]?.permissions || []);

  // Only super_admin role should carry roles.manage unless explicitly super_admin
  const effectivePerms = nextIsSuper
    ? [...ALL_PERMISSIONS]
    : cleanPerms.filter(p => p !== 'roles.manage');

  await db.transaction(async () => {
    await db.run(`
      UPDATE users
      SET role = 'admin',
          admin_role = ?,
          custom_permissions_set = ?,
          plain_password = NULL,
          updated_at = datetime('now','localtime')
      WHERE id = ?
    `, normalizedAdminRole, nextIsSuper ? 0 : 1, targetUserId);

    await db.run('DELETE FROM admin_user_permissions WHERE user_id = ?', targetUserId);
    if (!nextIsSuper) {
      const ins = `
        INSERT OR IGNORE INTO admin_user_permissions (user_id, permission, granted_by)
        VALUES (?, ?, ?)
      `;
      for (const perm of effectivePerms) {
        await db.run(ins, targetUserId, perm, actorId || null);
      }
    }
  })();

  return await getUserAccess(db, targetUserId);
}

module.exports = {
  PERMISSION_CATALOG,
  ALL_PERMISSIONS,
  ROLE_PRESETS,
  getUserAccess,
  hasPermission,
  countActiveSuperAdmins,
  getEligibleAdminIdsForPermission,
  setUserRoleAndPermissions
};

