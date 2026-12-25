'use strict';
/**
 * database/migrate-upgrade-2026.js
 * Non-destructive, idempotent schema & data migration for Travel Trip 2026 upgrade:
 * - Pre/post-merger former_province_code & entity_type / parent_place_id
 * - Evidence, source tracking, admin field locks, confidence & popularity signals
 * - Place images gallery with attribution & license metadata
 * - Separation of regional_specialties vs dining_venues (many-to-many specialty_venues)
 * - Background enrichment worker jobs, moderation queue, and concurrency lock table
 * - Category audit fixing misclassified landmarks (e.g. Đền Kiếp Bạc, Đảo Cò Chi Lăng Nam)
 */

const { auditAndNormalizeCandidatePlaces } = require('./category-audit');

async function tableColumns(db, table) {
  try {
    return await db.all(`PRAGMA table_info(${table})`);
  } catch {
    return [];
  }
}

async function addColumnIfMissing(db, table, colName, colDef) {
  const cols = await tableColumns(db, table);
  if (!cols.length) return false;
  if (!cols.some(c => c.name === colName)) {
    await db.exec(`ALTER TABLE ${table} ADD COLUMN ${colName} ${colDef}`);
    return true;
  }
  return false;
}

async function migrateUpgrade2026(db) {
  // 1. Extend candidate_places safely (idempotent)
  const extraCandidateCols = [
    ['former_province_code', 'TEXT DEFAULT NULL'],
    ['entity_type', "TEXT NOT NULL DEFAULT 'attraction'"],
    ['parent_place_id', 'TEXT DEFAULT NULL'],
    ['open_status', "TEXT NOT NULL DEFAULT 'unknown'"],
    ['phone', 'TEXT DEFAULT NULL'],
    ['price_range_vnd', 'TEXT DEFAULT NULL'],
    ['price_verified', 'INTEGER NOT NULL DEFAULT 0'],
    ['hours_verified', 'INTEGER NOT NULL DEFAULT 0'],
    ['evidence_url', 'TEXT DEFAULT NULL'],
    ['field_sources_json', "TEXT NOT NULL DEFAULT '{}'"],
    ['locked_fields_json', "TEXT NOT NULL DEFAULT '[]'"],
    ['external_ids_json', "TEXT NOT NULL DEFAULT '{}'"],
    ['image_attribution', 'TEXT DEFAULT NULL'],
    ['image_license', 'TEXT DEFAULT NULL'],
    ['image_source_url', 'TEXT DEFAULT NULL'],
    ['image_verified', 'INTEGER NOT NULL DEFAULT 0'],
    ['popularity_score', 'REAL DEFAULT NULL'],
    ['data_confidence', 'REAL NOT NULL DEFAULT 0.5'],
    ['last_verified_at', 'TEXT DEFAULT NULL'],
    ['last_enriched_at', 'TEXT DEFAULT NULL'],
    ['dietary_tags', "TEXT NOT NULL DEFAULT '[]'"],
    ['meal_slots', "TEXT NOT NULL DEFAULT '[]'"],
    ['food_role', 'TEXT DEFAULT NULL'],
    ['ferry_required', 'INTEGER NOT NULL DEFAULT 0'],
    ['view_count', 'INTEGER NOT NULL DEFAULT 0'],
    ['save_count', 'INTEGER NOT NULL DEFAULT 0'],
    ['google_place_id', 'TEXT DEFAULT NULL'],
    ['specific_address', 'TEXT DEFAULT NULL'],
    ['address_verified', 'INTEGER NOT NULL DEFAULT 0'],
    ['coord_source', 'TEXT DEFAULT NULL'],
    ['in_park_dining', 'INTEGER NOT NULL DEFAULT 0'],
    ['recommended_duration_min', 'INTEGER DEFAULT NULL'],
    ['max_duration_min', 'INTEGER DEFAULT NULL'],
    ['is_large_attraction', 'INTEGER NOT NULL DEFAULT 0'],
    ['moderation_status', "TEXT NOT NULL DEFAULT 'approved'"],
    ['submitted_by', 'INTEGER DEFAULT NULL'],
    ['moderated_by', 'INTEGER DEFAULT NULL'],
    ['moderated_at', 'TEXT DEFAULT NULL']
  ];
  for (const [col, def] of extraCandidateCols) {
    await addColumnIfMissing(db, 'candidate_places', col, def);
  }

  // 1b. Extend sessions with auth_portal ('user' | 'admin'; NULL for legacy pre-separation sessions)
  await addColumnIfMissing(db, 'sessions', 'auth_portal', 'TEXT DEFAULT NULL');

  // 2. Create new tables for images, culinary separation, enrichment worker, and telemetry
  await db.exec(`
    CREATE INDEX IF NOT EXISTS idx_candidate_places_former_code ON candidate_places(destination_id, former_province_code);
    CREATE INDEX IF NOT EXISTS idx_candidate_places_entity_type ON candidate_places(entity_type);
    CREATE INDEX IF NOT EXISTS idx_candidate_places_parent      ON candidate_places(parent_place_id);

    CREATE TABLE IF NOT EXISTS place_images (
      id                   INTEGER PRIMARY KEY AUTOINCREMENT,
      place_id             TEXT DEFAULT NULL REFERENCES candidate_places(place_id) ON DELETE CASCADE,
      destination_id       INTEGER DEFAULT NULL REFERENCES destinations(id) ON DELETE CASCADE,
      former_province_code TEXT DEFAULT NULL,
      url                  TEXT NOT NULL,
      local_path           TEXT DEFAULT NULL,
      caption              TEXT DEFAULT NULL,
      author               TEXT DEFAULT NULL,
      license              TEXT DEFAULT NULL,
      license_url          TEXT DEFAULT NULL,
      attribution          TEXT DEFAULT NULL,
      source_name          TEXT DEFAULT NULL,
      source_url           TEXT DEFAULT NULL,
      is_verified_location INTEGER NOT NULL DEFAULT 0,
      is_illustration      INTEGER NOT NULL DEFAULT 0,
      is_cover             INTEGER NOT NULL DEFAULT 0,
      quality_score        REAL NOT NULL DEFAULT 0.5,
      width                INTEGER DEFAULT NULL,
      height               INTEGER DEFAULT NULL,
      sha256_hash          TEXT DEFAULT NULL,
      status               TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','pending','rejected','broken')),
      checked_at           TEXT DEFAULT (datetime('now','localtime')),
      created_at           TEXT NOT NULL DEFAULT (datetime('now','localtime'))
    );
    CREATE INDEX IF NOT EXISTS idx_place_images_place  ON place_images(place_id, status);
    CREATE INDEX IF NOT EXISTS idx_place_images_dest   ON place_images(destination_id, status);
    CREATE INDEX IF NOT EXISTS idx_place_images_hash   ON place_images(sha256_hash);

    CREATE TABLE IF NOT EXISTS regional_specialties (
      specialty_id         TEXT PRIMARY KEY,
      name                 TEXT NOT NULL,
      destination_id       INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
      former_province      TEXT DEFAULT NULL,
      former_province_code TEXT DEFAULT NULL,
      food_role            TEXT NOT NULL DEFAULT 'main_meal' CHECK(food_role IN ('main_meal','snack','takeaway_gift','drink')),
      meal_slots_json      TEXT NOT NULL DEFAULT '["lunch","dinner"]',
      dietary_tags_json    TEXT NOT NULL DEFAULT '[]',
      origin_story         TEXT DEFAULT NULL,
      typical_price_min    INTEGER DEFAULT NULL,
      typical_price_max    INTEGER DEFAULT NULL,
      price_verified       INTEGER NOT NULL DEFAULT 0,
      source_name          TEXT DEFAULT NULL,
      source_url           TEXT DEFAULT NULL,
      checked_at           TEXT DEFAULT NULL,
      image_url            TEXT DEFAULT NULL,
      is_active            INTEGER NOT NULL DEFAULT 1,
      created_at           TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      updated_at           TEXT NOT NULL DEFAULT (datetime('now','localtime'))
    );
    CREATE INDEX IF NOT EXISTS idx_specialties_dest ON regional_specialties(destination_id, former_province_code);

    CREATE TABLE IF NOT EXISTS dining_venues (
      venue_id                  TEXT PRIMARY KEY,
      name                      TEXT NOT NULL,
      destination_id            INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
      former_province           TEXT DEFAULT NULL,
      former_province_code      TEXT DEFAULT NULL,
      address                   TEXT NOT NULL,
      lat                       REAL DEFAULT NULL,
      lng                       REAL DEFAULT NULL,
      coord_status              TEXT NOT NULL DEFAULT 'missing',
      phone                     TEXT DEFAULT NULL,
      opening_hours             TEXT DEFAULT NULL,
      hours_json                TEXT NOT NULL DEFAULT '[]',
      hours_verified            INTEGER NOT NULL DEFAULT 0,
      serves_late_night         INTEGER NOT NULL DEFAULT 0,
      price_min_vnd             INTEGER DEFAULT NULL,
      price_max_vnd             INTEGER DEFAULT NULL,
      price_verified            INTEGER NOT NULL DEFAULT 0,
      meal_slots_json           TEXT NOT NULL DEFAULT '["lunch","dinner"]',
      dietary_tags_json         TEXT NOT NULL DEFAULT '[]',
      open_status               TEXT NOT NULL DEFAULT 'open' CHECK(open_status IN ('open','temp_closed','closed','unknown')),
      internal_rating           REAL DEFAULT NULL,
      internal_review_count     INTEGER NOT NULL DEFAULT 0,
      google_place_id           TEXT DEFAULT NULL,
      google_rating             REAL DEFAULT NULL,
      google_user_rating_count  INTEGER DEFAULT NULL,
      google_maps_uri           TEXT DEFAULT NULL,
      google_fetched_at         TEXT DEFAULT NULL,
      source_name               TEXT DEFAULT NULL,
      source_url                TEXT DEFAULT NULL,
      checked_at                TEXT DEFAULT NULL,
      is_active                 INTEGER NOT NULL DEFAULT 1,
      created_at                TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      updated_at                TEXT NOT NULL DEFAULT (datetime('now','localtime'))
    );
    CREATE INDEX IF NOT EXISTS idx_dining_venues_dest ON dining_venues(destination_id, former_province_code, is_active);

    CREATE TABLE IF NOT EXISTS specialty_venues (
      specialty_id   TEXT NOT NULL REFERENCES regional_specialties(specialty_id) ON DELETE CASCADE,
      venue_id       TEXT NOT NULL REFERENCES dining_venues(venue_id) ON DELETE CASCADE,
      signature_note TEXT DEFAULT NULL,
      PRIMARY KEY (specialty_id, venue_id)
    );

    CREATE TABLE IF NOT EXISTS enrichment_jobs (
      job_id               TEXT PRIMARY KEY,
      started_at           TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      finished_at          TEXT DEFAULT NULL,
      status               TEXT NOT NULL DEFAULT 'running' CHECK(status IN ('running','completed','failed','dry_run')),
      mode                 TEXT NOT NULL DEFAULT 'run' CHECK(mode IN ('run','dry_run')),
      province_filter      TEXT DEFAULT NULL,
      source_name          TEXT DEFAULT NULL,
      discovered_count     INTEGER NOT NULL DEFAULT 0,
      auto_published_count INTEGER NOT NULL DEFAULT 0,
      queued_count         INTEGER NOT NULL DEFAULT 0,
      skipped_count        INTEGER NOT NULL DEFAULT 0,
      error_count          INTEGER NOT NULL DEFAULT 0,
      request_count        INTEGER NOT NULL DEFAULT 0,
      summary_json         TEXT NOT NULL DEFAULT '{}'
    );

    CREATE TABLE IF NOT EXISTS enrichment_queue (
      id                   INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id               TEXT DEFAULT NULL REFERENCES enrichment_jobs(job_id) ON DELETE SET NULL,
      entity_type          TEXT NOT NULL DEFAULT 'candidate_place',
      target_place_id      TEXT DEFAULT NULL,
      destination_id       INTEGER DEFAULT NULL REFERENCES destinations(id) ON DELETE SET NULL,
      former_province      TEXT DEFAULT NULL,
      former_province_code TEXT DEFAULT NULL,
      change_type          TEXT NOT NULL CHECK(change_type IN ('new_place','update_fields','image_refresh','closure_check','conflict')),
      dedupe_key           TEXT NOT NULL,
      proposed_json        TEXT NOT NULL DEFAULT '{}',
      before_json          TEXT NOT NULL DEFAULT '{}',
      diff_json            TEXT NOT NULL DEFAULT '{}',
      evidence_url         TEXT DEFAULT NULL,
      source_name          TEXT DEFAULT NULL,
      confidence           REAL NOT NULL DEFAULT 0.5,
      reason               TEXT DEFAULT NULL,
      status               TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','reverted')),
      reviewed_by          INTEGER DEFAULT NULL REFERENCES users(id) ON DELETE SET NULL,
      reviewed_at          TEXT DEFAULT NULL,
      review_note          TEXT DEFAULT NULL,
      created_at           TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      updated_at           TEXT NOT NULL DEFAULT (datetime('now','localtime'))
    );
    CREATE INDEX IF NOT EXISTS idx_enrichment_queue_status ON enrichment_queue(status, created_at);
    CREATE INDEX IF NOT EXISTS idx_enrichment_queue_dedupe ON enrichment_queue(dedupe_key, status);

    CREATE TABLE IF NOT EXISTS enrichment_locks (
      lock_name    TEXT PRIMARY KEY,
      owner_pid    TEXT NOT NULL,
      acquired_at  TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      expires_at   TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS place_views (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      place_id       TEXT DEFAULT NULL,
      destination_id INTEGER DEFAULT NULL,
      user_id        INTEGER DEFAULT NULL,
      action_type    TEXT NOT NULL DEFAULT 'view' CHECK(action_type IN ('view','save','add_to_trip')),
      created_at     TEXT NOT NULL DEFAULT (datetime('now','localtime'))
    );
    CREATE INDEX IF NOT EXISTS idx_place_views_place ON place_views(place_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_place_views_dest  ON place_views(destination_id, created_at);
  `);

  // 2b. Extend dining_venues safely for user-contributed images & moderation workflow
  const extraDiningCols = [
    ['image_url', 'TEXT DEFAULT NULL'],
    ['moderation_status', "TEXT NOT NULL DEFAULT 'approved'"],
    ['submitted_by', 'INTEGER DEFAULT NULL'],
    ['moderated_by', 'INTEGER DEFAULT NULL'],
    ['moderated_at', 'TEXT DEFAULT NULL']
  ];
  for (const [col, def] of extraDiningCols) {
    await addColumnIfMissing(db, 'dining_venues', col, def);
  }
  await db.exec(`
    CREATE INDEX IF NOT EXISTS idx_candidate_places_mod ON candidate_places(destination_id, moderation_status, is_active);
    CREATE INDEX IF NOT EXISTS idx_dining_venues_mod ON dining_venues(destination_id, moderation_status, is_active);
  `);

  // 3. Run idempotent category & former_province_code audit on existing candidate_places
  const hasCp = await db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='candidate_places'");
  let auditStats = { totalScanned: 0, fixedCategories: 0, filledCodes: 0 };
  if (hasCp) {
    auditStats = await auditAndNormalizeCandidatePlaces(db);
  }

  // 4. Seed separated regional_specialties & dining_venues catalog idempotently
  try {
    const { seedCulinaryCatalog } = require('../backend/services/culinary.service');
    await seedCulinaryCatalog(db);
  } catch { /* destinations table may not be seeded yet in minimal unit test DBs */ }

  return auditStats;
}

module.exports = { migrateUpgrade2026 };
