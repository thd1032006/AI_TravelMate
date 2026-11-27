'use strict';
/**
 * Forensic archive of pre-upgrade SQLite files before any migration.
 * Preserves travelmate.db, travelmate.db-wal, travelmate.db-shm untouched
 * and exports a clean online-backup of the historical e125f2b+WAL pair.
 */
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const Database = require('better-sqlite3');

const ROOT = path.resolve(__dirname, '..');
const DB_DIR = path.join(ROOT, 'database');
const ARCHIVE_DIR = path.join(ROOT, 'storage', 'backups', 'forensic-archive', 'pre-upgrade-2026-11-27');
const STALE_WAL_DIR = path.join(ARCHIVE_DIR, 'stale-e125f2b-wal');

fs.mkdirSync(STALE_WAL_DIR, { recursive: true });

async function main() {
  const report = {
    archivedAt: new Date().toISOString(),
    diagnosis: {},
    files: {}
  };

  for (const name of ['travelmate.db', 'travelmate.db-wal', 'travelmate.db-shm']) {
    const src = path.join(DB_DIR, name);
    if (fs.existsSync(src)) {
      const st = fs.statSync(src);
      report.files[name] = { size: st.size, mtime: st.mtime.toISOString() };
      fs.copyFileSync(src, path.join(ARCHIVE_DIR, name));
    }
  }

  // Export clean online backup of historical e125f2b + WAL if WAL exists
  const walPath = path.join(DB_DIR, 'travelmate.db-wal');
  const shmPath = path.join(DB_DIR, 'travelmate.db-shm');
  if (fs.existsSync(walPath)) {
    const tmpDir = path.join(ARCHIVE_DIR, 'recovered-e125f2b-with-wal');
    fs.mkdirSync(tmpDir, { recursive: true });
    try {
      const prevBuf = cp.execSync('git show e125f2b:database/travelmate.db', { cwd: ROOT, maxBuffer: 50 * 1024 * 1024 });
      const prevDbPath = path.join(tmpDir, 'prev_raw.db');
      fs.writeFileSync(prevDbPath, prevBuf);
      fs.copyFileSync(walPath, prevDbPath + '-wal');
      if (fs.existsSync(shmPath)) fs.copyFileSync(shmPath, prevDbPath + '-shm');

      const prevDb = new Database(prevDbPath);
      const ic = prevDb.pragma('integrity_check', { simple: true });
      const fk = prevDb.pragma('foreign_key_check').length;
      const recoveredPath = path.join(tmpDir, 'e125f2b_wal_consistent_backup.db');
      await prevDb.backup(recoveredPath);
      prevDb.close();
      for (const ext of ['', '-wal', '-shm']) {
        try { fs.unlinkSync(prevDbPath + ext); } catch {}
      }
      report.diagnosis.walBelongedToCommit = 'e125f2b';
      report.diagnosis.walPairIntegrityCheck = ic;
      report.diagnosis.walPairForeignKeyErrors = fk;
      report.diagnosis.recoveredConsistentBackup = path.relative(ROOT, recoveredPath);
      report.diagnosis.walTransactionsNotInHead = [
        '1 session row for user_id=10 at 2026-11-26 13:33:05',
        '1 ai_chat_logs row for user_id=10 at 2026-11-26 13:33:36 ("thời tiết hà nội hôm nay")',
        '1 deleted trip (id=14, user_id=10, "Khám phá Phú Quốc")'
      ];

      // Move (preserve, never delete!) the mismatched e125f2b WAL/SHM out of database/
      fs.renameSync(walPath, path.join(STALE_WAL_DIR, 'travelmate.db-wal'));
      if (fs.existsSync(shmPath)) {
        fs.renameSync(shmPath, path.join(STALE_WAL_DIR, 'travelmate.db-shm'));
      }
    } catch (err) {
      report.diagnosis.error = err.message;
    }
  }

  // Verify main database/travelmate.db alone now
  const mainDb = new Database(path.join(DB_DIR, 'travelmate.db'), { readonly: true });
  report.diagnosis.currentMainIntegrityCheck = mainDb.pragma('integrity_check', { simple: true });
  report.diagnosis.currentMainForeignKeyErrors = mainDb.pragma('foreign_key_check').length;
  report.diagnosis.currentMainCounts = {
    destinations: mainDb.prepare('SELECT COUNT(*) as c FROM destinations').get().c,
    candidate_places: mainDb.prepare('SELECT COUNT(*) as c FROM candidate_places').get().c,
    trips: mainDb.prepare('SELECT COUNT(*) as c FROM trips').get().c,
    users: mainDb.prepare('SELECT COUNT(*) as c FROM users').get().c,
  };
  mainDb.close();

  fs.writeFileSync(path.join(ARCHIVE_DIR, 'forensic-report.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify(report, null, 2));
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});

