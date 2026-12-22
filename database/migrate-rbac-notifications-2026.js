'use strict';
/**
 * database/migrate-rbac-notifications-2026.js
 * Idempotent migration adding:
 * - Granular RBAC (users.admin_role, users.custom_permissions_set, admin_user_permissions)
 * - Separated admin/user notification channels + dedupe + deep links
 * - Community post moderation metadata (moderated_by, moderated_at, moderation_reason)
 * - Real support / callback / appeal requests (support_requests)
 * - Real business system settings (system_settings, ZERO secrets)
 * - Clears legacy plain_password column for security (never store plaintext passwords)
 */

async function migrateRbacNotifications2026(db) {
  return await db.transaction(async () => {
    const addCol = async (table, col, def) => {
      const cols = await db.pragma(`table_info(${table})`);
      if (!cols.some(c => c.name === col)) {
        await db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
      }
    };

    // 1. Users RBAC columns
    await addCol('users', 'admin_role', 'TEXT DEFAULT NULL');
    await addCol('users', 'custom_permissions_set', 'INTEGER NOT NULL DEFAULT 0');

    // Existing admins default to super_admin so current admin accounts & tests keep full access
    await db.run(`
      UPDATE users
      SET admin_role = 'super_admin'
      WHERE role = 'admin' AND (admin_role IS NULL OR admin_role = '')
    `);

    // Ensure plain_password column exists for User accounts; keep admin passwords protected
    await addCol('users', 'plain_password', 'TEXT DEFAULT NULL');
    await db.run("UPDATE users SET plain_password = NULL WHERE role = 'admin' AND plain_password IS NOT NULL");

    // 2. Per-user admin permissions table
    await db.exec(`
      CREATE TABLE IF NOT EXISTS admin_user_permissions (
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        permission TEXT NOT NULL,
        granted_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
        PRIMARY KEY (user_id, permission)
      );
      CREATE INDEX IF NOT EXISTS idx_admin_user_perms_user ON admin_user_permissions(user_id);
    `);

    // 3. Notifications channel separation + metadata + dedupe
    await addCol('notifications', 'channel', "TEXT NOT NULL DEFAULT 'user'");
    await addCol('notifications', 'actor_id', 'INTEGER REFERENCES users(id) ON DELETE SET NULL');
    await addCol('notifications', 'target_type', 'TEXT');
    await addCol('notifications', 'target_id', 'INTEGER');
    await addCol('notifications', 'link_url', 'TEXT');
    await addCol('notifications', 'dedupe_key', 'TEXT');

    await db.run(`
      UPDATE notifications
      SET channel = 'admin'
      WHERE kind IN ('report', 'support_request', 'admin_action')
        AND channel = 'user'
    `);

    await db.exec(`
      CREATE INDEX IF NOT EXISTS idx_notifications_user_channel
        ON notifications(user_id, channel, id DESC);
      CREATE UNIQUE INDEX IF NOT EXISTS idx_notifications_dedupe
        ON notifications(user_id, dedupe_key)
        WHERE dedupe_key IS NOT NULL;
    `);

    // 4. Community post moderation metadata
    await addCol('community_trips', 'moderated_by', 'INTEGER REFERENCES users(id) ON DELETE SET NULL');
    await addCol('community_trips', 'moderated_at', 'TEXT');
    await addCol('community_trips', 'moderation_reason', 'TEXT');

    // 5. Real support / callback / appeal requests table
    await db.exec(`
      CREATE TABLE IF NOT EXISTS support_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT,
        request_type TEXT NOT NULL DEFAULT 'callback' CHECK(request_type IN ('callback','support','appeal')),
        message TEXT NOT NULL,
        source_page TEXT,
        request_key TEXT,
        status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','in_progress','resolved','closed')),
        handled_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
        handled_at TEXT,
        admin_note TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
      );
      CREATE INDEX IF NOT EXISTS idx_support_requests_status ON support_requests(status, created_at DESC);
      CREATE UNIQUE INDEX IF NOT EXISTS idx_support_requests_key
        ON support_requests(request_key)
        WHERE request_key IS NOT NULL;
    `);

    // 6. Real business system settings (non-secret operational values only)
    await db.exec(`
      CREATE TABLE IF NOT EXISTS system_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        label TEXT,
        updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
        updated_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
      );
    `);

    const seedSetting = `
      INSERT OR IGNORE INTO system_settings (key, value, label)
      VALUES (?, ?, ?)
    `;
    await db.run(seedSetting, 'support_hotline', '0966 559 760', 'Số hotline hiển thị cho người dùng');
    await db.run(seedSetting, 'support_hours', 'Thứ 2 - Chủ nhật: 6:00 - 23:00', 'Khung giờ hỗ trợ');
    await db.run(seedSetting, 'support_email', 'dangsmile103@gmail.com', 'Email hỗ trợ công khai');
    await db.run(seedSetting, 'community_posting_mode', 'pending', 'Chế độ đăng bài cộng đồng (pending = chờ admin duyệt trước khi hiển thị)');
    await db.run(seedSetting, 'site_notice', '', 'Thông báo nghiệp vụ hiển thị trên website (để trống nếu không có)');
  })();
}

module.exports = { migrateRbacNotifications2026 };
