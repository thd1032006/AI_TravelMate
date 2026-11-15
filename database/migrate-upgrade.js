'use strict';

/**
 * Migration script for Travel Trip platform upgrade
 * Safe and non-destructive: keeps all existing tables, users, trips, destinations intact.
 */

const { getDb } = require('./db');
const db = getDb();

console.log('🔄 Đang kiểm tra và nâng cấp cấu trúc Database...');

// 1. user_travel_maps
db.exec(`
  CREATE TABLE IF NOT EXISTS user_travel_maps (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    province_code TEXT    NOT NULL,
    status        TEXT    NOT NULL CHECK(status IN ('visited', 'planning')),
    visited_date  TEXT    DEFAULT NULL,
    notes         TEXT    DEFAULT NULL,
    created_at    TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
    updated_at    TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
    UNIQUE(user_id, province_code)
  );
  CREATE INDEX IF NOT EXISTS idx_travel_maps_user ON user_travel_maps(user_id);
`);

// 2. user_map_shares
db.exec(`
  CREATE TABLE IF NOT EXISTS user_map_shares (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    share_token   TEXT    NOT NULL UNIQUE,
    is_active     INTEGER NOT NULL DEFAULT 1,
    include_notes INTEGER NOT NULL DEFAULT 0,
    created_at    TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
  );
  CREATE INDEX IF NOT EXISTS idx_map_shares_token ON user_map_shares(share_token);
`);

// 3. user_world_maps
db.exec(`
  CREATE TABLE IF NOT EXISTS user_world_maps (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    country_code  TEXT    NOT NULL,
    status        TEXT    NOT NULL CHECK(status IN ('visited', 'planning')),
    visited_date  TEXT    DEFAULT NULL,
    notes         TEXT    DEFAULT NULL,
    created_at    TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
    updated_at    TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
    UNIQUE(user_id, country_code)
  );
  CREATE INDEX IF NOT EXISTS idx_world_maps_user ON user_world_maps(user_id);
`);

// 4. user_favorites (saved destinations)
db.exec(`
  CREATE TABLE IF NOT EXISTS user_favorites (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    destination_id INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    created_at     TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
    UNIQUE(user_id, destination_id)
  );
  CREATE INDEX IF NOT EXISTS idx_user_fav_user ON user_favorites(user_id);
`);

// 5. Expand community_trips columns
const tableInfo = db.prepare('PRAGMA table_info(community_trips)').all();
const colNames = tableInfo.map(c => c.name);

if (!colNames.includes('post_type')) {
  db.exec("ALTER TABLE community_trips ADD COLUMN post_type TEXT DEFAULT 'trip'");
  console.log('  + Thêm cột post_type vào community_trips');
}
if (!colNames.includes('content')) {
  db.exec("ALTER TABLE community_trips ADD COLUMN content TEXT DEFAULT NULL");
  console.log('  + Thêm cột content vào community_trips');
}
if (!colNames.includes('category')) {
  db.exec("ALTER TABLE community_trips ADD COLUMN category TEXT DEFAULT 'general'");
  console.log('  + Thêm cột category vào community_trips');
}
if (!colNames.includes('status')) {
  db.exec("ALTER TABLE community_trips ADD COLUMN status TEXT DEFAULT 'published'");
  console.log('  + Thêm cột status vào community_trips');
}

// 6. community_comments
db.exec(`
  CREATE TABLE IF NOT EXISTS community_comments (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id    INTEGER NOT NULL REFERENCES community_trips(id) ON DELETE CASCADE,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content    TEXT    NOT NULL,
    is_answer  INTEGER NOT NULL DEFAULT 0,
    created_at TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
  );
  CREATE INDEX IF NOT EXISTS idx_comm_comments_post ON community_comments(post_id);
`);

// 7. content_reports
db.exec(`
  CREATE TABLE IF NOT EXISTS content_reports (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    reporter_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_type   TEXT    NOT NULL CHECK(item_type IN ('trip', 'post', 'review', 'comment')),
    item_id     INTEGER NOT NULL,
    reason      TEXT    NOT NULL,
    status      TEXT    NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'resolved', 'dismissed')),
    created_at  TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
  );
  CREATE INDEX IF NOT EXISTS idx_content_reports_status ON content_reports(status);
`);

console.log('✅ Migration hoàn tất thành công!');

