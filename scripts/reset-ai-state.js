'use strict';
/**
 * scripts/reset-ai-state.js
 * Cleanly resets legacy AI state ("Reset & Train mới" v2.0) while strictly preserving
 * core platform data (users, 34 destinations, verified sightseeing landmarks, community_trips, reviews, system_settings):
 * 1. Clears ai_chat_logs + resets sqlite_sequence for cleaned tables
 * 2. Clears legacy template / broken AI trips (trips, trip_planner_settings, trip_save_requests, trip_activities, trip_expenses)
 *    - Default / --all-trips: removes all legacy/AI/template trips
 *    - --keep-manual: keeps user-created manual trips (non-AI, non-template, valid active owner)
 * 3. Removes fake dish-as-venue rows (place_id LIKE '%:cui:%') from candidate_places
 *    and fixes misclassified sightseeing :att26: rows & cross-province merged junk rows
 * 4. Clears enrichment_jobs, enrichment_queue, enrichment_locks, stray tmp_*.db* files, and RAM caches
 * 5. Re-seeds clean culinary catalog (regional_specialties + dining_venues), checkpoints WAL, and verifies PRAGMA integrity_check
 */

const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

const ROOT_DIR = path.resolve(__dirname, '..');

function resolveTargetDbPath(argv = process.argv.slice(2)) {
  const dbIdx = argv.indexOf('--db');
  if (dbIdx !== -1 && argv[dbIdx + 1]) {
    return path.resolve(argv[dbIdx + 1]);
  }
  if (process.env.TRAVEL_TRIP_DB_PATH) {
    return path.resolve(process.env.TRAVEL_TRIP_DB_PATH);
  }
  return path.join(ROOT_DIR, 'database', 'travelmate.db');
}

function tableExists(db, name) {
  return Boolean(
    db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(name)
  );
}

function cleanTempDbFiles(rootDir = ROOT_DIR) {
  const removed = [];
  try {
    for (const entry of fs.readdirSync(rootDir)) {
      if (/^tmp_(?:check|head)\.db(?:-wal|-shm|-journal)?$/i.test(entry)) {
        const full = path.join(rootDir, entry);
        fs.rmSync(full, { force: true });
        removed.push(entry);
      }
    }
  } catch {
    // ignore fs scan errors
  }
  return removed;
}

function clearRuntimeCaches() {
  try {
    const { geminiProvider } = require('../backend/services/gemini.service');
    geminiProvider?.clearPlannerCooldowns?.();
  } catch { /* ignore */ }
  try {
    const { googlePlacesAdapter } = require('../backend/services/google-places.adapter');
    googlePlacesAdapter?.clearCache?.();
  } catch { /* ignore */ }
}

function resetAiState({ dbPath, keepManual = false, silent = false } = {}) {
  const resolvedDbPath = dbPath || resolveTargetDbPath();
  if (!fs.existsSync(resolvedDbPath)) {
    throw new Error(`Không tìm thấy file database tại: ${resolvedDbPath}`);
  }

  const log = (...args) => { if (!silent) console.log('[AI Reset]', ...args); };
  const db = new Database(resolvedDbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  try {
    const beforeCore = {
      users: tableExists(db, 'users') ? db.prepare('SELECT COUNT(*) AS c FROM users').get().c : 0,
      destinations: tableExists(db, 'destinations') ? db.prepare('SELECT COUNT(*) AS c FROM destinations').get().c : 0,
      community_trips: tableExists(db, 'community_trips') ? db.prepare('SELECT COUNT(*) AS c FROM community_trips').get().c : 0,
      reviews: tableExists(db, 'reviews') ? db.prepare('SELECT COUNT(*) AS c FROM reviews').get().c : 0,
      system_settings: tableExists(db, 'system_settings') ? db.prepare('SELECT COUNT(*) AS c FROM system_settings').get().c : 0
    };

    const stats = {
      deletedChatLogs: 0,
      deletedTrips: 0,
      deletedTripSettings: 0,
      deletedTripSaveRequests: 0,
      deletedTripActivities: 0,
      deletedTripExpenses: 0,
      deletedFakeCuiPlaces: 0,
      fixedMisclassifiedAtt26: 0,
      deactivatedMergedCrossArea: 0,
      deletedEnrichmentRows: 0,
      removedTempFiles: []
    };

    const tx = db.transaction(() => {
      // 1. Delete all legacy AI chat logs
      if (tableExists(db, 'ai_chat_logs')) {
        stats.deletedChatLogs = db.prepare('DELETE FROM ai_chat_logs').run().changes;
      }

      // 2. Clean legacy template & broken AI trips
      if (tableExists(db, 'trips')) {
        if (keepManual) {
          // Delete orphan trips, legacy seed templates, and AI-generated trips
          const hasSettings = tableExists(db, 'trip_planner_settings');
          const aiOrTemplateIds = db.prepare(`
            SELECT t.id FROM trips t
            LEFT JOIN users u ON u.id = t.user_id
            ${hasSettings ? 'LEFT JOIN trip_planner_settings s ON s.trip_id = t.id' : ''}
            WHERE u.id IS NULL
               OR t.title LIKE 'Khám phá Đà Lạt 4N3Đ%'
               OR t.title LIKE 'Kỳ nghỉ thư thái phố cổ Hội An%'
               OR t.title LIKE 'Khám phá thiên đường đảo ngọc Phú Quốc%'
               OR t.title LIKE '[Copy] Khám phá%'
               OR t.title LIKE '%→%'
               ${hasSettings ? "OR s.settings_json LIKE '%\"isAiGenerated\":true%'" : ''}
          `).all().map(r => r.id);

          if (aiOrTemplateIds.length) {
            const placeholders = aiOrTemplateIds.map(() => '?').join(',');
            if (tableExists(db, 'trip_activities')) {
              stats.deletedTripActivities = db.prepare(`DELETE FROM trip_activities WHERE trip_id IN (${placeholders})`).run(...aiOrTemplateIds).changes;
            }
            if (tableExists(db, 'trip_expenses')) {
              stats.deletedTripExpenses = db.prepare(`DELETE FROM trip_expenses WHERE trip_id IN (${placeholders})`).run(...aiOrTemplateIds).changes;
            }
            if (hasSettings) {
              stats.deletedTripSettings = db.prepare(`DELETE FROM trip_planner_settings WHERE trip_id IN (${placeholders})`).run(...aiOrTemplateIds).changes;
            }
            if (tableExists(db, 'trip_save_requests')) {
              stats.deletedTripSaveRequests = db.prepare(`DELETE FROM trip_save_requests WHERE trip_id IN (${placeholders}) OR trip_id IS NULL`).run(...aiOrTemplateIds).changes;
            }
            stats.deletedTrips = db.prepare(`DELETE FROM trips WHERE id IN (${placeholders})`).run(...aiOrTemplateIds).changes;
          }
        } else {
          if (tableExists(db, 'trip_activities')) {
            stats.deletedTripActivities = db.prepare('DELETE FROM trip_activities').run().changes;
          }
          if (tableExists(db, 'trip_expenses')) {
            stats.deletedTripExpenses = db.prepare('DELETE FROM trip_expenses').run().changes;
          }
          if (tableExists(db, 'trip_planner_settings')) {
            stats.deletedTripSettings = db.prepare('DELETE FROM trip_planner_settings').run().changes;
          }
          if (tableExists(db, 'trip_save_requests')) {
            stats.deletedTripSaveRequests = db.prepare('DELETE FROM trip_save_requests').run().changes;
          }
          stats.deletedTrips = db.prepare('DELETE FROM trips').run().changes;
        }
      }

      // 3. Remove all fake dish-as-venue records (:cui:) from candidate_places
      if (tableExists(db, 'candidate_places')) {
        if (tableExists(db, 'place_images')) {
          db.prepare("DELETE FROM place_images WHERE place_id LIKE '%:cui:%'").run();
        }
        if (tableExists(db, 'place_views')) {
          db.prepare("DELETE FROM place_views WHERE place_id LIKE '%:cui:%'").run();
        }
        stats.deletedFakeCuiPlaces = db.prepare("DELETE FROM candidate_places WHERE place_id LIKE '%:cui:%'").run().changes;

        // Fix synthetic :att26: sightseeing items that were mislabeled as an_uong / ca_phe
        stats.fixedMisclassifiedAtt26 = db.prepare(`
          UPDATE candidate_places
          SET category = 'tham_quan'
          WHERE place_id LIKE '%:att26:%'
            AND category IN ('an_uong', 'ca_phe')
        `).run().changes;

        // Deactivate bogus multi-province / multi-city merged single items (e.g. "Phố cổ Hoa Lư và Tổ hợp giải trí Sun World Ha Nam")
        const crossMergedIds = [
          'poi:14:att26:pho-co-hoa-lu-va-to-hop-giai-tri-sun-world-ha-na',
          'poi:31:att26:do-thi-cay-xanh-tra-vinh-va-trung-tam-thanh-pho-',
          'poi:22:att26:pho-co-chua-ong-thu-xa-va-rung-thong-dak-to-khu-'
        ];
        const ph = crossMergedIds.map(() => '?').join(',');
        stats.deactivatedMergedCrossArea = db.prepare(`
          UPDATE candidate_places
          SET is_active = 0
          WHERE place_id IN (${ph}) AND is_active = 1
        `).run(...crossMergedIds).changes;
      }

      // 4. Clean enrichment queue/jobs/locks
      for (const tbl of ['enrichment_locks', 'enrichment_queue', 'enrichment_jobs']) {
        if (tableExists(db, tbl)) {
          stats.deletedEnrichmentRows += db.prepare(`DELETE FROM ${tbl}`).run().changes;
        }
      }

      // 5. Reset sqlite_sequence for cleaned tables
      if (tableExists(db, 'sqlite_sequence')) {
        const seqTables = ['ai_chat_logs', 'enrichment_jobs', 'enrichment_queue'];
        if (!keepManual) seqTables.push('trips', 'trip_activities', 'trip_expenses');
        const seqPh = seqTables.map(() => '?').join(',');
        db.prepare(`DELETE FROM sqlite_sequence WHERE name IN (${seqPh})`).run(...seqTables);
      }
    });

    tx();

    // 6. Re-seed clean culinary catalog (regional_specialties + dining_venues)
    try {
      const { seedCulinaryCatalog } = require('../backend/services/culinary.service');
      seedCulinaryCatalog(db);
    } catch (err) {
      log('Warning seeding culinary catalog:', err.message);
    }

    // 7. Remove temp DB files & clear RAM caches
    stats.removedTempFiles = cleanTempDbFiles(ROOT_DIR);
    clearRuntimeCaches();

    // 8. Checkpoint WAL & verify integrity + core data preservation
    const wal = db.pragma('wal_checkpoint(TRUNCATE)');
    const integrity = db.pragma('integrity_check');
    const integrityOk = Array.isArray(integrity) && integrity[0]?.integrity_check === 'ok';
    if (!integrityOk) {
      throw new Error(`PRAGMA integrity_check failed: ${JSON.stringify(integrity)}`);
    }

    const afterCore = {
      users: tableExists(db, 'users') ? db.prepare('SELECT COUNT(*) AS c FROM users').get().c : 0,
      destinations: tableExists(db, 'destinations') ? db.prepare('SELECT COUNT(*) AS c FROM destinations').get().c : 0,
      community_trips: tableExists(db, 'community_trips') ? db.prepare('SELECT COUNT(*) AS c FROM community_trips').get().c : 0,
      reviews: tableExists(db, 'reviews') ? db.prepare('SELECT COUNT(*) AS c FROM reviews').get().c : 0,
      system_settings: tableExists(db, 'system_settings') ? db.prepare('SELECT COUNT(*) AS c FROM system_settings').get().c : 0,
      candidate_places_active: tableExists(db, 'candidate_places') ? db.prepare('SELECT COUNT(*) AS c FROM candidate_places WHERE is_active = 1').get().c : 0,
      cui_remaining: tableExists(db, 'candidate_places') ? db.prepare("SELECT COUNT(*) AS c FROM candidate_places WHERE place_id LIKE '%:cui:%'").get().c : 0,
      dining_venues_active: tableExists(db, 'dining_venues') ? db.prepare('SELECT COUNT(*) AS c FROM dining_venues WHERE is_active = 1').get().c : 0,
      ai_chat_logs: tableExists(db, 'ai_chat_logs') ? db.prepare('SELECT COUNT(*) AS c FROM ai_chat_logs').get().c : 0,
      trips: tableExists(db, 'trips') ? db.prepare('SELECT COUNT(*) AS c FROM trips').get().c : 0
    };

    for (const key of ['users', 'destinations', 'community_trips', 'reviews', 'system_settings']) {
      if (afterCore[key] !== beforeCore[key]) {
        throw new Error(`Core table ${key} count changed unexpectedly (${beforeCore[key]} -> ${afterCore[key]})`);
      }
    }

    log('Completed cleanly:', JSON.stringify({ stats, wal, integrity: 'ok', afterCore }));
    return { stats, wal, integrity: 'ok', afterCore };
  } finally {
    db.close();
  }
}

if (require.main === module) {
  const argv = process.argv.slice(2);
  const keepManual = argv.includes('--keep-manual') && !argv.includes('--all-trips');
  const dbPath = resolveTargetDbPath(argv);
  resetAiState({ dbPath, keepManual, silent: false });
}

module.exports = { resetAiState, cleanTempDbFiles, clearRuntimeCaches };

