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
const { openLocalDatabase } = require('../database/db');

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

async function tableExists(db, name) {
  return Boolean(
    await db.get("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?", name)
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

async function clearRuntimeCaches() {
  try {
    const { geminiProvider } = require('../backend/services/gemini.service');
    await geminiProvider?.clearPlannerCooldowns?.();
  } catch { /* ignore */ }
  try {
    const { googlePlacesAdapter } = require('../backend/services/google-places.adapter');
    googlePlacesAdapter?.clearCache?.();
  } catch { /* ignore */ }
}

async function resetAiState({ dbPath, keepManual = false, silent = false } = {}) {
  const resolvedDbPath = dbPath || resolveTargetDbPath();
  if (!fs.existsSync(resolvedDbPath)) {
    throw new Error(`Không tìm thấy file database tại: ${resolvedDbPath}`);
  }

  const log = (...args) => { if (!silent) console.log('[AI Reset]', ...args); };
  const db = openLocalDatabase(resolvedDbPath);
  await db.pragma('journal_mode = WAL');
  await db.pragma('foreign_keys = ON');

  try {
    const beforeCore = {
      users: await tableExists(db, 'users') ? (await db.get('SELECT COUNT(*) AS c FROM users')).c : 0,
      destinations: await tableExists(db, 'destinations') ? (await db.get('SELECT COUNT(*) AS c FROM destinations')).c : 0,
      community_trips: await tableExists(db, 'community_trips') ? (await db.get('SELECT COUNT(*) AS c FROM community_trips')).c : 0,
      reviews: await tableExists(db, 'reviews') ? (await db.get('SELECT COUNT(*) AS c FROM reviews')).c : 0,
      system_settings: await tableExists(db, 'system_settings') ? (await db.get('SELECT COUNT(*) AS c FROM system_settings')).c : 0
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

    const tx = db.transaction(async () => {
      // 1. Delete all legacy AI chat logs
      if (await tableExists(db, 'ai_chat_logs')) {
        stats.deletedChatLogs = (await db.run('DELETE FROM ai_chat_logs')).changes;
      }

      // 2. Clean legacy template & broken AI trips
      if (await tableExists(db, 'trips')) {
        if (keepManual) {
          // Delete orphan trips, legacy seed templates, and AI-generated trips
          const hasSettings = await tableExists(db, 'trip_planner_settings');
          const aiOrTemplateIds = (await db.all(`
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
          `)).map(r => r.id);

          if (aiOrTemplateIds.length) {
            const placeholders = aiOrTemplateIds.map(() => '?').join(',');
            if (await tableExists(db, 'trip_activities')) {
              stats.deletedTripActivities = (await db.run(`DELETE FROM trip_activities WHERE trip_id IN (${placeholders})`, ...aiOrTemplateIds)).changes;
            }
            if (await tableExists(db, 'trip_expenses')) {
              stats.deletedTripExpenses = (await db.run(`DELETE FROM trip_expenses WHERE trip_id IN (${placeholders})`, ...aiOrTemplateIds)).changes;
            }
            if (hasSettings) {
              stats.deletedTripSettings = (await db.run(`DELETE FROM trip_planner_settings WHERE trip_id IN (${placeholders})`, ...aiOrTemplateIds)).changes;
            }
            if (await tableExists(db, 'trip_save_requests')) {
              stats.deletedTripSaveRequests = (await db.run(`DELETE FROM trip_save_requests WHERE trip_id IN (${placeholders}) OR trip_id IS NULL`, ...aiOrTemplateIds)).changes;
            }
            stats.deletedTrips = (await db.run(`DELETE FROM trips WHERE id IN (${placeholders})`, ...aiOrTemplateIds)).changes;
          }
        } else {
          if (await tableExists(db, 'trip_activities')) {
            stats.deletedTripActivities = (await db.run('DELETE FROM trip_activities')).changes;
          }
          if (await tableExists(db, 'trip_expenses')) {
            stats.deletedTripExpenses = (await db.run('DELETE FROM trip_expenses')).changes;
          }
          if (await tableExists(db, 'trip_planner_settings')) {
            stats.deletedTripSettings = (await db.run('DELETE FROM trip_planner_settings')).changes;
          }
          if (await tableExists(db, 'trip_save_requests')) {
            stats.deletedTripSaveRequests = (await db.run('DELETE FROM trip_save_requests')).changes;
          }
          stats.deletedTrips = (await db.run('DELETE FROM trips')).changes;
        }
      }

      // 3. Remove all fake dish-as-venue records (:cui:) from candidate_places
      if (await tableExists(db, 'candidate_places')) {
        if (await tableExists(db, 'place_images')) {
          await db.run("DELETE FROM place_images WHERE place_id LIKE '%:cui:%'");
        }
        if (await tableExists(db, 'place_views')) {
          await db.run("DELETE FROM place_views WHERE place_id LIKE '%:cui:%'");
        }
        stats.deletedFakeCuiPlaces = (await db.run("DELETE FROM candidate_places WHERE place_id LIKE '%:cui:%'")).changes;

        // Fix synthetic :att26: sightseeing items that were mislabeled as an_uong / ca_phe
        stats.fixedMisclassifiedAtt26 = (await db.run(`
          UPDATE candidate_places
          SET category = 'tham_quan'
          WHERE place_id LIKE '%:att26:%'
            AND category IN ('an_uong', 'ca_phe')
        `)).changes;

        // Deactivate bogus multi-province / multi-city merged single items (e.g. "Phố cổ Hoa Lư và Tổ hợp giải trí Sun World Ha Nam")
        const crossMergedIds = [
          'poi:14:att26:pho-co-hoa-lu-va-to-hop-giai-tri-sun-world-ha-na',
          'poi:31:att26:do-thi-cay-xanh-tra-vinh-va-trung-tam-thanh-pho-',
          'poi:22:att26:pho-co-chua-ong-thu-xa-va-rung-thong-dak-to-khu-'
        ];
        const ph = crossMergedIds.map(() => '?').join(',');
        stats.deactivatedMergedCrossArea = (await db.run(`
          UPDATE candidate_places
          SET is_active = 0
          WHERE place_id IN (${ph}) AND is_active = 1
        `, ...crossMergedIds)).changes;
      }

      // 4. Clean enrichment queue/jobs/locks
      for (const tbl of ['enrichment_locks', 'enrichment_queue', 'enrichment_jobs']) {
        if (await tableExists(db, tbl)) {
          stats.deletedEnrichmentRows += (await db.run(`DELETE FROM ${tbl}`)).changes;
        }
      }

      // 5. Reset sqlite_sequence for cleaned tables
      if (await tableExists(db, 'sqlite_sequence')) {
        const seqTables = ['ai_chat_logs', 'enrichment_jobs', 'enrichment_queue'];
        if (!keepManual) seqTables.push('trips', 'trip_activities', 'trip_expenses');
        const seqPh = seqTables.map(() => '?').join(',');
        await db.run(`DELETE FROM sqlite_sequence WHERE name IN (${seqPh})`, ...seqTables);
      }
    });

    await tx();

    // 6. Re-seed clean culinary catalog (regional_specialties + dining_venues)
    try {
      const { seedCulinaryCatalog } = require('../backend/services/culinary.service');
      await seedCulinaryCatalog(db);
    } catch (err) {
      log('Warning seeding culinary catalog:', err.message);
    }

    // 7. Remove temp DB files & clear RAM caches
    stats.removedTempFiles = cleanTempDbFiles(ROOT_DIR);
    await clearRuntimeCaches();

    // 8. Checkpoint WAL & verify integrity + core data preservation
    const wal = await db.pragma('wal_checkpoint(TRUNCATE)');
    const integrity = await db.pragma('integrity_check');
    const integrityOk = Array.isArray(integrity) && integrity[0]?.integrity_check === 'ok';
    if (!integrityOk) {
      throw new Error(`PRAGMA integrity_check failed: ${JSON.stringify(integrity)}`);
    }

    const afterCore = {
      users: await tableExists(db, 'users') ? (await db.get('SELECT COUNT(*) AS c FROM users')).c : 0,
      destinations: await tableExists(db, 'destinations') ? (await db.get('SELECT COUNT(*) AS c FROM destinations')).c : 0,
      community_trips: await tableExists(db, 'community_trips') ? (await db.get('SELECT COUNT(*) AS c FROM community_trips')).c : 0,
      reviews: await tableExists(db, 'reviews') ? (await db.get('SELECT COUNT(*) AS c FROM reviews')).c : 0,
      system_settings: await tableExists(db, 'system_settings') ? (await db.get('SELECT COUNT(*) AS c FROM system_settings')).c : 0,
      candidate_places_active: await tableExists(db, 'candidate_places') ? (await db.get('SELECT COUNT(*) AS c FROM candidate_places WHERE is_active = 1')).c : 0,
      cui_remaining: await tableExists(db, 'candidate_places') ? (await db.get("SELECT COUNT(*) AS c FROM candidate_places WHERE place_id LIKE '%:cui:%'")).c : 0,
      dining_venues_active: await tableExists(db, 'dining_venues') ? (await db.get('SELECT COUNT(*) AS c FROM dining_venues WHERE is_active = 1')).c : 0,
      ai_chat_logs: await tableExists(db, 'ai_chat_logs') ? (await db.get('SELECT COUNT(*) AS c FROM ai_chat_logs')).c : 0,
      trips: await tableExists(db, 'trips') ? (await db.get('SELECT COUNT(*) AS c FROM trips')).c : 0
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

async function main() {
  const argv = process.argv.slice(2);
  const keepManual = argv.includes('--keep-manual') && !argv.includes('--all-trips');
  const dbPath = resolveTargetDbPath(argv);
  await resetAiState({ dbPath, keepManual, silent: false });
}

if (require.main === module) main().catch(err => { console.error(err); process.exitCode = 1; });

module.exports = { resetAiState, cleanTempDbFiles, clearRuntimeCaches };

