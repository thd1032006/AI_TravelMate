/**
 * scripts/migrate-security.js
 * Adds sessions and audit_logs tables to SQLite
 */
const { getDb } = require('../database/db');
const { migrateTripPlanner } = require('../database/migrate-trip-planner');
const { migrateAdminSchema } = require('../database/migrate-admin-2025');
const db = getDb();

console.log('[Migration] Running security migration...');

db.exec(`
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  user_agent TEXT,
  ip_address TEXT,
  created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_id INTEGER,
  action TEXT NOT NULL,
  target_type TEXT,
  target_id INTEGER,
  details TEXT,
  ip_address TEXT,
  created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_admin ON audit_logs(admin_id);
`);

migrateTripPlanner(db);
const mapStats = migrateAdminSchema(db);
console.log('[Migration] Admin 2025 schema & travel map normalized:', mapStats);

console.log('✅ Migration completed successfully!');

