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
  `);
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
