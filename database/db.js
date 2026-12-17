'use strict';
/**
 * AI TravelMate - Database Connection & Manager
 * Sử dụng better-sqlite3 (synchronous, hiệu năng cao)
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const { migrateTripPlanner } = require('./migrate-trip-planner');
const { migrateAdminSchema } = require('./migrate-admin-2025');
const { migrateUpgrade2026 } = require('./migrate-upgrade-2026');

// Đường dẫn database file (đọc động theo biến môi trường nếu thiết lập trước connect())
function resolveDbPath() {
  return process.env.TRAVEL_TRIP_DB_PATH
    ? path.resolve(process.env.TRAVEL_TRIP_DB_PATH)
    : path.join(__dirname, 'travelmate.db');
}
const DB_PATH = resolveDbPath();
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

let db = null;

/**
 * Khởi tạo kết nối database
 */
function connect() {
  if (db) return db;

  const activeDbPath = resolveDbPath();
  db = new Database(activeDbPath, {
    verbose: process.env.NODE_ENV === 'development' ? null : null,
  });

  // Bật WAL mode và foreign keys
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  console.log(`✅ Database đã kết nối: ${activeDbPath}`);
  return db;
}

function ensureAiModelCooldownsTable(dbInstance) {
  dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS ai_model_cooldowns (
      model            TEXT    PRIMARY KEY,
      scope            TEXT    NOT NULL,
      reason_tag       TEXT    DEFAULT NULL,
      quota_id         TEXT    DEFAULT NULL,
      strikes          INTEGER NOT NULL DEFAULT 1,
      blocked_until_ms INTEGER NOT NULL,
      last_error       TEXT    DEFAULT NULL,
      updated_at       TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_ai_model_cooldowns_until ON ai_model_cooldowns(blocked_until_ms);

    CREATE TABLE IF NOT EXISTS ai_model_usage (
      model            TEXT    NOT NULL,
      usage_date_pt    TEXT    NOT NULL,
      request_count    INTEGER NOT NULL DEFAULT 0,
      success_count    INTEGER NOT NULL DEFAULT 0,
      error_count      INTEGER NOT NULL DEFAULT 0,
      quota_429_count  INTEGER NOT NULL DEFAULT 0,
      prompt_tokens    INTEGER NOT NULL DEFAULT 0,
      output_tokens    INTEGER NOT NULL DEFAULT 0,
      thought_tokens   INTEGER NOT NULL DEFAULT 0,
      last_used_at     TEXT    NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (model, usage_date_pt)
    );
    CREATE INDEX IF NOT EXISTS idx_ai_model_usage_date ON ai_model_usage(usage_date_pt);
  `);

  // Idempotent migration: widen trip_activities.type CHECK to allow 'specialty' and 'dac_san'
  try {
    const tbl = dbInstance.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='trip_activities'").get();
    if (tbl?.sql && !tbl.sql.includes("'specialty'")) {
      dbInstance.pragma('foreign_keys = OFF');
      const migrateTx = dbInstance.transaction(() => {
        dbInstance.exec(`
          CREATE TABLE trip_activities_new (
            id             INTEGER PRIMARY KEY AUTOINCREMENT,
            trip_id        INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
            day_number     INTEGER NOT NULL DEFAULT 1,
            day_date       TEXT    DEFAULT NULL,
            time_slot      TEXT    DEFAULT NULL,
            place          TEXT    NOT NULL,
            description    TEXT    DEFAULT NULL,
            type           TEXT    DEFAULT 'sightseeing'
                           CHECK(type IN ('transport','accommodation','food','sightseeing',
                                          'adventure','culture','shopping','leisure','specialty','dac_san','other')),
            estimated_cost INTEGER NOT NULL DEFAULT 0,
            transport      TEXT    DEFAULT NULL,
            lat            REAL    DEFAULT NULL,
            lng            REAL    DEFAULT NULL,
            created_at     TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
          );
          INSERT INTO trip_activities_new SELECT * FROM trip_activities;
          DROP TABLE trip_activities;
          ALTER TABLE trip_activities_new RENAME TO trip_activities;
        `);
      });
      migrateTx();
      dbInstance.pragma('foreign_keys = ON');
    }
  } catch (err) {
    try { dbInstance.pragma('foreign_keys = ON'); } catch {}
    console.warn('[DB] trip_activities specialty CHECK migration skipped:', err.message);
  }
  // Idempotent migration: email_otps table & users.email_verified column
  dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS email_otps (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      email         TEXT    NOT NULL,
      purpose       TEXT    NOT NULL CHECK(purpose IN ('register', 'reset_password')),
      code_hash     TEXT    NOT NULL,
      attempts      INTEGER NOT NULL DEFAULT 0,
      max_attempts  INTEGER NOT NULL DEFAULT 5,
      ip_address    TEXT    DEFAULT NULL,
      expires_at    TEXT    NOT NULL,
      used_at       TEXT    DEFAULT NULL,
      created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_email_otps_lookup ON email_otps(email, purpose, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_email_otps_expires ON email_otps(expires_at);
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL,
      email      TEXT    NOT NULL,
      otp_id     INTEGER DEFAULT NULL,
      token_hash TEXT    NOT NULL UNIQUE,
      expires_at TEXT    NOT NULL,
      used_at    TEXT    DEFAULT NULL,
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_pwd_reset_tokens_lookup ON password_reset_tokens(email, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_pwd_reset_tokens_expires ON password_reset_tokens(expires_at);
  `);
  try {
    const userCols = dbInstance.prepare('PRAGMA table_info(users)').all().map(c => c.name);
    if (!userCols.includes('email_verified')) {
      dbInstance.exec('ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0;');
    }
  } catch (err) {
    console.warn('[DB] users.email_verified migration skipped:', err.message);
  }

  // Idempotent migration: normalize existing users.email (strip hidden/zero-width spaces, trim, lowercase)
  try {
    const rows = dbInstance.prepare('SELECT id, email FROM users').all();
    const updateStmt = dbInstance.prepare('UPDATE users SET email = ? WHERE id = ?');
    for (const row of rows) {
      const normalized = String(row.email || '')
        .replace(/[\u200B-\u200D\uFEFF\u00A0]/g, '')
        .trim()
        .toLowerCase();
      if (normalized && normalized !== row.email) {
        try {
          updateStmt.run(normalized, row.id);
        } catch {
          // Safely skip if another row already owns the normalized email (UNIQUE constraint)
        }
      }
    }
  } catch (err) {
    console.warn('[DB] users.email normalization skipped:', err.message);
  }
}

/**
 * Khởi tạo schema (tạo bảng nếu chưa có)
 */
function initSchema() {
  const dbInstance = connect();
  
  if (!fs.existsSync(SCHEMA_PATH)) {
    console.error('❌ Không tìm thấy file schema.sql');
    return;
  }

  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  dbInstance.exec(schema);
  migrateTripPlanner(dbInstance);
  migrateAdminSchema(dbInstance);
  migrateUpgrade2026(dbInstance);
  require('./migrate-tourism-types-2026').migrateTourismTypes2026(dbInstance);
  require('./migrate-community').migrateCommunity(dbInstance);
  require('./migrate-rbac-notifications-2026').migrateRbacNotifications2026(dbInstance);
  ensureAiModelCooldownsTable(dbInstance);
  console.log('✅ Schema database đã được khởi tạo');
}

/**
 * Lấy instance database (singleton)
 */
function getDb() {
  if (!db) connect();
  return db;
}

/**
 * Đóng kết nối database
 */
function close() {
  if (db) {
    db.close();
    db = null;
    console.log('Database đã đóng kết nối.');
  }
}

module.exports = { connect, initSchema, ensureAiModelCooldownsTable, getDb, close };
