'use strict';

/**
 * Non-destructive, idempotent schema & user-data migration for the 2025 Vietnam
 * 34-province administrative structure (NQ 202/2025/QH15 & QĐ 19/2025/QĐ-TTg).
 *
 * Guarantees:
 * - Preserves all existing trips, trip_activities, reviews, favorites, notes, photos,
 *   community posts, users, sessions, audit_logs, and admin edits.
 * - Makes candidate_places.lat and candidate_places.lng nullable so places without
 *   verified coordinates are never forced to store fake/jittered coordinates.
 * - Normalizes user_travel_maps legacy province names/codes (e.g. 'Hà Giang', 'Đà Nẵng',
 *   'VN-03') to canonical 34-province map codes while merging notes & visited_date safely.
 */

const {
  ADMIN_REFORM_META,
  ADMIN_UNITS_34,
  getAllFormerMappings,
  resolveMapCode
} = require('./vietnam-admin-2025');

async function tableColumns(db, table) {
  return await db.all(`PRAGMA table_info(${table})`);
}

async function addColumnIfMissing(db, table, colName, colDef) {
  const cols = await tableColumns(db, table);
  if (!cols.some(c => c.name === colName)) {
    await db.exec(`ALTER TABLE ${table} ADD COLUMN ${colName} ${colDef}`);
    return true;
  }
  return false;
}

async function ensureAdminTables(db) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS admin_units_2025 (
      admin_code         TEXT PRIMARY KEY,
      destination_id     INTEGER UNIQUE REFERENCES destinations(id) ON DELETE SET NULL,
      map_code           TEXT NOT NULL UNIQUE,
      name               TEXT NOT NULL,
      official_name      TEXT NOT NULL,
      unit_type          TEXT NOT NULL CHECK(unit_type IN ('city','province')),
      region             TEXT NOT NULL,
      is_merged          INTEGER NOT NULL DEFAULT 0,
      former_names_json  TEXT NOT NULL DEFAULT '[]',
      aliases_json       TEXT NOT NULL DEFAULT '[]',
      effective_date     TEXT NOT NULL DEFAULT '2025-07-01',
      source_resolution  TEXT NOT NULL,
      source_decision    TEXT NOT NULL,
      source_urls_json   TEXT NOT NULL DEFAULT '[]',
      checked_at         TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_unit_mappings (
      old_code               TEXT PRIMARY KEY,
      legacy_map_code        TEXT,
      former_name            TEXT NOT NULL,
      former_official_name   TEXT NOT NULL,
      change_type            TEXT NOT NULL,
      current_admin_code     TEXT NOT NULL REFERENCES admin_units_2025(admin_code) ON DELETE CASCADE,
      current_map_code       TEXT NOT NULL,
      current_destination_id INTEGER NOT NULL,
      current_name           TEXT NOT NULL,
      effective_date         TEXT NOT NULL DEFAULT '2025-07-01',
      source_resolution      TEXT NOT NULL,
      source_decision        TEXT NOT NULL,
      checked_at             TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_admin_mappings_current ON admin_unit_mappings(current_admin_code);
    CREATE INDEX IF NOT EXISTS idx_admin_mappings_dest    ON admin_unit_mappings(current_destination_id);
  `);
}

async function seedAdminReferenceTables(db) {
  const upsertUnit = `
    INSERT INTO admin_units_2025 (
      admin_code, destination_id, map_code, name, official_name, unit_type, region,
      is_merged, former_names_json, aliases_json, effective_date,
      source_resolution, source_decision, source_urls_json, checked_at
    ) VALUES (
      @admin_code, @destination_id, @map_code, @name, @official_name, @unit_type, @region,
      @is_merged, @former_names_json, @aliases_json, @effective_date,
      @source_resolution, @source_decision, @source_urls_json, @checked_at
    )
    ON CONFLICT(admin_code) DO UPDATE SET
      destination_id = excluded.destination_id,
      map_code = excluded.map_code,
      name = excluded.name,
      official_name = excluded.official_name,
      unit_type = excluded.unit_type,
      region = excluded.region,
      is_merged = excluded.is_merged,
      former_names_json = excluded.former_names_json,
      aliases_json = excluded.aliases_json,
      effective_date = excluded.effective_date,
      source_resolution = excluded.source_resolution,
      source_decision = excluded.source_decision,
      source_urls_json = excluded.source_urls_json,
      checked_at = excluded.checked_at
  `;

  const upsertMapping = `
    INSERT INTO admin_unit_mappings (
      old_code, legacy_map_code, former_name, former_official_name, change_type,
      current_admin_code, current_map_code, current_destination_id, current_name,
      effective_date, source_resolution, source_decision, checked_at
    ) VALUES (
      @old_code, @legacy_map_code, @former_name, @former_official_name, @change_type,
      @current_admin_code, @current_map_code, @current_destination_id, @current_name,
      @effective_date, @source_resolution, @source_decision, @checked_at
    )
    ON CONFLICT(old_code) DO UPDATE SET
      legacy_map_code = excluded.legacy_map_code,
      former_name = excluded.former_name,
      former_official_name = excluded.former_official_name,
      change_type = excluded.change_type,
      current_admin_code = excluded.current_admin_code,
      current_map_code = excluded.current_map_code,
      current_destination_id = excluded.current_destination_id,
      current_name = excluded.current_name,
      effective_date = excluded.effective_date,
      source_resolution = excluded.source_resolution,
      source_decision = excluded.source_decision,
      checked_at = excluded.checked_at
  `;

  const destExists = new Set(
    (await db.all('SELECT id FROM destinations')).map(r => Number(r.id))
  );

  await db.batchWrites(write => {
    for (const unit of ADMIN_UNITS_34) {
      write(upsertUnit, {
        admin_code: unit.adminCode,
        destination_id: destExists.has(unit.destinationId) ? unit.destinationId : null,
        map_code: unit.mapCode,
        name: unit.name,
        official_name: unit.officialName,
        unit_type: unit.type,
        region: unit.region,
        is_merged: unit.merged ? 1 : 0,
        former_names_json: JSON.stringify(unit.formerUnits.map(f => f.name)),
        aliases_json: JSON.stringify(unit.aliases),
        effective_date: ADMIN_REFORM_META.effectiveDate,
        source_resolution: ADMIN_REFORM_META.resolution,
        source_decision: ADMIN_REFORM_META.decision,
        source_urls_json: JSON.stringify(ADMIN_REFORM_META.sources),
        checked_at: ADMIN_REFORM_META.checkedAt
      });
    }

    for (const m of getAllFormerMappings()) {
      write(upsertMapping, {
        old_code: m.oldCode,
        legacy_map_code: m.legacyMapCode,
        former_name: m.formerName,
        former_official_name: m.formerOfficialName,
        change_type: m.status,
        current_admin_code: m.currentAdminCode,
        current_map_code: m.currentMapCode,
        current_destination_id: m.currentDestinationId,
        current_name: m.currentName,
        effective_date: ADMIN_REFORM_META.effectiveDate,
        source_resolution: ADMIN_REFORM_META.resolution,
        source_decision: ADMIN_REFORM_META.decision,
        checked_at: ADMIN_REFORM_META.checkedAt
      });
    }
  });
}

async function upgradeCandidatePlacesSchema(db) {
  const cols = await tableColumns(db, 'candidate_places');
  if (!cols.length) {
    await db.exec(`
      CREATE TABLE IF NOT EXISTS candidate_places (
        place_id         TEXT PRIMARY KEY,
        name             TEXT NOT NULL,
        destination_id   INTEGER REFERENCES destinations(id) ON DELETE SET NULL,
        destination_name TEXT NOT NULL,
        category         TEXT NOT NULL,
        lat              REAL DEFAULT NULL,
        lng              REAL DEFAULT NULL,
        address          TEXT,
        avg_cost_vnd     INTEGER NOT NULL DEFAULT 0,
        avg_duration_min INTEGER NOT NULL DEFAULT 90,
        opening_hours    TEXT DEFAULT '07:00 - 22:00',
        best_time        TEXT DEFAULT 'Cả ngày',
        tags             TEXT DEFAULT '[]',
        rating           REAL NOT NULL DEFAULT 4.5,
        image_url        TEXT,
        description      TEXT,
        aliases          TEXT DEFAULT '[]',
        former_province  TEXT DEFAULT NULL,
        coord_status     TEXT NOT NULL DEFAULT 'missing',
        source_name      TEXT DEFAULT NULL,
        source_url       TEXT DEFAULT NULL,
        checked_at       TEXT DEFAULT NULL,
        record_origin    TEXT NOT NULL DEFAULT 'existing',
        tourism_url      TEXT DEFAULT NULL,
        is_active        INTEGER NOT NULL DEFAULT 1,
        created_at       TEXT NOT NULL DEFAULT (datetime('now','localtime')),
        updated_at       TEXT NOT NULL DEFAULT (datetime('now','localtime'))
      );
    `);
  } else {
    const latCol = cols.find(c => c.name === 'lat');
    const lngCol = cols.find(c => c.name === 'lng');
    const needsRebuild = Boolean((latCol && latCol.notnull === 1) || (lngCol && lngCol.notnull === 1));
    const existingNames = new Set(cols.map(c => c.name));

    if (needsRebuild) {
      const sel = (name, fallbackSql) => existingNames.has(name) ? name : `${fallbackSql} AS ${name}`;
      const fkPrev = await db.pragma('foreign_keys', { simple: true });
      if (fkPrev) await db.pragma('foreign_keys = OFF');
      try {
        await db.transaction(async () => {
          await db.exec('DROP TABLE IF EXISTS candidate_places_v2');
          await db.exec(`
            CREATE TABLE candidate_places_v2 (
              place_id         TEXT PRIMARY KEY,
              name             TEXT NOT NULL,
              destination_id   INTEGER REFERENCES destinations(id) ON DELETE SET NULL,
              destination_name TEXT NOT NULL,
              category         TEXT NOT NULL,
              lat              REAL DEFAULT NULL,
              lng              REAL DEFAULT NULL,
              address          TEXT,
              avg_cost_vnd     INTEGER NOT NULL DEFAULT 0,
              avg_duration_min INTEGER NOT NULL DEFAULT 90,
              opening_hours    TEXT DEFAULT '07:00 - 22:00',
              best_time        TEXT DEFAULT 'Cả ngày',
              tags             TEXT DEFAULT '[]',
              rating           REAL NOT NULL DEFAULT 4.5,
              image_url        TEXT,
              description      TEXT,
              aliases          TEXT DEFAULT '[]',
              former_province  TEXT DEFAULT NULL,
              coord_status     TEXT NOT NULL DEFAULT 'unverified',
              source_name      TEXT DEFAULT NULL,
              source_url       TEXT DEFAULT NULL,
              checked_at       TEXT DEFAULT NULL,
              record_origin    TEXT NOT NULL DEFAULT 'existing',
              tourism_url      TEXT DEFAULT NULL,
              is_active        INTEGER NOT NULL DEFAULT 1,
              created_at       TEXT NOT NULL DEFAULT (datetime('now','localtime')),
              updated_at       TEXT NOT NULL DEFAULT (datetime('now','localtime'))
            );
          `);

          await db.exec(`
            INSERT INTO candidate_places_v2 (
              place_id, name, destination_id, destination_name, category,
              lat, lng, address, avg_cost_vnd, avg_duration_min,
              opening_hours, best_time, tags, rating, image_url, description,
              aliases, former_province, coord_status, source_name, source_url,
              checked_at, record_origin, tourism_url, is_active, created_at, updated_at
            )
            SELECT
              place_id, name, destination_id, destination_name, category,
              lat, lng, address, avg_cost_vnd, avg_duration_min,
              opening_hours, best_time, tags, rating, image_url, description,
              ${sel('aliases', "'[]'")},
              ${sel('former_province', 'NULL')},
              ${sel('coord_status', "'unverified'")},
              ${sel('source_name', 'NULL')},
              ${sel('source_url', 'NULL')},
              ${sel('checked_at', 'NULL')},
              ${sel('record_origin', "'existing'")},
              ${sel('tourism_url', 'NULL')},
              is_active, created_at, updated_at
            FROM candidate_places;
          `);

          await db.exec('DROP TABLE candidate_places;');
          await db.exec('ALTER TABLE candidate_places_v2 RENAME TO candidate_places;');
        })();
      } finally {
        if (fkPrev) await db.pragma('foreign_keys = ON');
      }
    } else {
      await addColumnIfMissing(db, 'candidate_places', 'aliases', "TEXT DEFAULT '[]'");
      await addColumnIfMissing(db, 'candidate_places', 'former_province', 'TEXT DEFAULT NULL');
      await addColumnIfMissing(db, 'candidate_places', 'coord_status', "TEXT NOT NULL DEFAULT 'unverified'");
      await addColumnIfMissing(db, 'candidate_places', 'source_name', 'TEXT DEFAULT NULL');
      await addColumnIfMissing(db, 'candidate_places', 'source_url', 'TEXT DEFAULT NULL');
      await addColumnIfMissing(db, 'candidate_places', 'checked_at', 'TEXT DEFAULT NULL');
      await addColumnIfMissing(db, 'candidate_places', 'record_origin', "TEXT NOT NULL DEFAULT 'existing'");
      await addColumnIfMissing(db, 'candidate_places', 'tourism_url', 'TEXT DEFAULT NULL');
    }
  }

  await db.exec(`
    CREATE INDEX IF NOT EXISTS idx_candidate_places_dest   ON candidate_places(destination_id);
    CREATE INDEX IF NOT EXISTS idx_candidate_places_cat    ON candidate_places(category);
    CREATE INDEX IF NOT EXISTS idx_candidate_places_name   ON candidate_places(name);
    CREATE INDEX IF NOT EXISTS idx_candidate_places_former ON candidate_places(former_province);
    CREATE INDEX IF NOT EXISTS idx_candidate_places_coord  ON candidate_places(coord_status);
  `);
}

async function normalizeUserTravelMaps(db) {
  const hasTable = await db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='user_travel_maps'");
  if (!hasTable) return { updated: 0, merged: 0, unresolved: 0 };

  const rows = await db.all('SELECT * FROM user_travel_maps ORDER BY id ASC');
  let updated = 0;
  let merged = 0;
  let unresolved = 0;

  await db.transaction(async () => {
    for (const row of rows) {
      const resolved = resolveMapCode(row.province_code);
      if (!resolved) {
        unresolved++;
        continue;
      }
      const canonical = resolved.mapCode;
      if (row.province_code === canonical) continue;

      const existing = await db.get('SELECT * FROM user_travel_maps WHERE user_id = ? AND province_code = ? AND id != ?', row.user_id, canonical, row.id);

      if (existing) {
        const mergedStatus = (existing.status === 'visited' || row.status === 'visited') ? 'visited' : 'planning';
        const mergedDate = existing.visited_date || row.visited_date || null;
        const noteParts = [existing.notes, row.notes]
          .map(s => String(s || '').trim())
          .filter(Boolean);
        const uniqueNotes = [...new Set(noteParts)].join(' | ') || null;

        await db.run(`
          UPDATE user_travel_maps
          SET status = ?, visited_date = ?, notes = ?, updated_at = datetime('now','localtime')
          WHERE id = ?
        `, mergedStatus, mergedDate, uniqueNotes, existing.id);

        await db.run('DELETE FROM user_travel_maps WHERE id = ?', row.id);
        merged++;
      } else {
        await db.run(`
          UPDATE user_travel_maps
          SET province_code = ?, updated_at = datetime('now','localtime')
          WHERE id = ?
        `, canonical, row.id);
        updated++;
      }
    }
  })();

  return { updated, merged, unresolved };
}

async function populateDestinationAdminMetadata(db) {
  const hasDest = await db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='destinations'");
  if (!hasDest) return;

  await addColumnIfMissing(db, 'destinations', 'admin_code', 'TEXT DEFAULT NULL');
  await addColumnIfMissing(db, 'destinations', 'map_code', 'TEXT DEFAULT NULL');
  await addColumnIfMissing(db, 'destinations', 'official_name', 'TEXT DEFAULT NULL');
  await addColumnIfMissing(db, 'destinations', 'former_provinces', 'TEXT DEFAULT NULL');
  await addColumnIfMissing(db, 'destinations', 'admin_source', 'TEXT DEFAULT NULL');

  await db.exec(`
    CREATE INDEX IF NOT EXISTS idx_destinations_admin_code ON destinations(admin_code);
    CREATE INDEX IF NOT EXISTS idx_destinations_map_code   ON destinations(map_code);
  `);

  const updateStmt = `
    UPDATE destinations
    SET admin_code = COALESCE(admin_code, @admin_code),
        map_code = COALESCE(map_code, @map_code),
        official_name = COALESCE(official_name, @official_name),
        former_provinces = COALESCE(former_provinces, @former_provinces),
        admin_source = COALESCE(admin_source, @admin_source)
    WHERE id = @id
  `;

  const sourceJson = JSON.stringify(ADMIN_REFORM_META);
  await db.batchWrites(write => {
    for (const unit of ADMIN_UNITS_34) {
      write(updateStmt, {
        id: unit.destinationId,
        admin_code: unit.adminCode,
        map_code: unit.mapCode,
        official_name: unit.officialName,
        former_provinces: JSON.stringify(unit.formerUnits.map(f => f.name)),
        admin_source: sourceJson
      });
    }
  });
}

async function migrateAdminSchema(db) {
  await ensureAdminTables(db);
  await populateDestinationAdminMetadata(db);
  await seedAdminReferenceTables(db);
  await upgradeCandidatePlacesSchema(db);
  const mapStats = await normalizeUserTravelMaps(db);
  return mapStats;
}

module.exports = {
  migrateAdminSchema,
  normalizeUserTravelMaps,
  seedAdminReferenceTables
};

