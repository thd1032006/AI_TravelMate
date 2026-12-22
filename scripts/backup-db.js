'use strict';
/**
 * scripts/backup-db.js
 * Safely checkpoints SQLite WAL, creates an online backup in storage/backups/ (or --out),
 * and verifies integrity_check + foreign_key_check + key row counts on the backup file.
 *
 * Usage:
 *   node scripts/backup-db.js
 *   node scripts/backup-db.js --db path/to/source.db --out path/to/backup.db
 */
const fs = require('fs');
const path = require('path');
const { openLocalDatabase } = require('../database/db');

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--db' && argv[i + 1]) opts.dbPath = path.resolve(argv[++i]);
    else if (argv[i] === '--out' && argv[i + 1]) opts.outPath = path.resolve(argv[++i]);
    else if (argv[i] === '--strip-sessions') opts.stripSessions = true;
  }
  return opts;
}

async function backupDatabase({
  dbPath = process.env.TRAVEL_TRIP_DB_PATH
    ? path.resolve(process.env.TRAVEL_TRIP_DB_PATH)
    : path.resolve(__dirname, '../database/travelmate.db'),
  outPath = null,
  stripSessions = false,
  silent = false
} = {}) {
  const log = (...args) => { if (!silent) console.log(...args); };
  const backupDir = outPath ? path.dirname(outPath) : path.resolve(__dirname, '../storage/backups');
  fs.mkdirSync(backupDir, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = outPath || path.join(backupDir, `travelmate_backup_${timestamp}.db`);

  // Clean any stale target sidecars before writing a fresh backup
  for (const ext of ['', '-wal', '-shm']) {
    try { fs.unlinkSync(backupPath + ext); } catch { }
  }

  log(`[Backup] Opening database from: ${dbPath}`);
  const db = openLocalDatabase(dbPath, { fileMustExist: true });

  try {
    try {
      await db.pragma('wal_checkpoint(PASSIVE)');
    } catch { /* read-only or non-WAL source still supports online backup */ }

    log(`[Backup] Running online backup to: ${backupPath}...`);
    await db.backup(backupPath);
    db.close();

    // Verify the restored backup copy independently
    const verifyDb = openLocalDatabase(backupPath);
    if (stripSessions) {
      const hasSessions = await verifyDb.get("SELECT name FROM sqlite_master WHERE type='table' AND name='sessions'");
      if (hasSessions) await verifyDb.run('DELETE FROM sessions');
      await verifyDb.pragma('journal_mode = DELETE');
      await verifyDb.exec('VACUUM');
    } else {
      await verifyDb.pragma('journal_mode = DELETE');
    }

    const integrity = await verifyDb.pragma('integrity_check', { simple: true });
    const fkErrors = await verifyDb.pragma('foreign_key_check');
    const counts = {};
    for (const table of ['destinations', 'candidate_places', 'trips', 'users', 'admin_units_2025', 'admin_unit_mappings']) {
      const exists = await verifyDb.get("SELECT name FROM sqlite_master WHERE type='table' AND name=?", table);
      if (exists) {
        counts[table] = (await verifyDb.get(`SELECT COUNT(*) as c FROM "${table}"`)).c;
      }
    }
    verifyDb.close();

    // Remove any sidecars left by verification open
    for (const ext of ['-wal', '-shm']) {
      try { fs.unlinkSync(backupPath + ext); } catch { }
    }

    if (integrity !== 'ok' || fkErrors.length > 0) {
      throw new Error(`Backup verification failed: integrity=${integrity}, fkErrors=${fkErrors.length}`);
    }

    const stats = fs.statSync(backupPath);
    log(`[Backup] Verified OK! Size: ${stats.size} bytes, counts: ${JSON.stringify(counts)}`);
    return { backupPath, size: stats.size, integrity, fkErrors: fkErrors.length, counts };
  } catch (err) {
    try { db.close(); } catch { }
    throw err;
  }
}

if (require.main === module) {
  const opts = parseArgs(process.argv.slice(2));
  backupDatabase(opts)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Backup Error]', err.message);
      process.exit(1);
    });
}

module.exports = { backupDatabase };
