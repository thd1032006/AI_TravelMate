/**
 * scripts/backup-db.js
 * Safely checkpoints SQLite WAL and creates a timestamped backup in storage/backups/
 */
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = path.resolve(__dirname, '../database/travelmate.db');
const BACKUP_DIR = path.resolve(__dirname, '../storage/backups');

if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupPath = path.join(BACKUP_DIR, `travelmate_backup_${timestamp}.db`);

console.log(`[Backup] Opening database from: ${DB_PATH}`);
const db = new Database(DB_PATH);

try {
  // Checkpoint WAL to flush all transactions into main file
  console.log('[Backup] Running WAL checkpoint (PRAGMA wal_checkpoint(TRUNCATE))...');
  db.pragma('wal_checkpoint(TRUNCATE)');
  
  // Use better-sqlite3 backup API to create online backup
  console.log(`[Backup] Backing up to: ${backupPath}...`);
  db.backup(backupPath)
    .then(() => {
      const stats = fs.statSync(backupPath);
      console.log(`[Backup] Backup completed successfully! File size: ${stats.size} bytes`);
      db.close();
      process.exit(0);
    })
    .catch((err) => {
      console.error('[Backup Error]', err);
      db.close();
      process.exit(1);
    });
} catch (err) {
  console.error('[Backup Error]', err);
  db.close();
  process.exit(1);
}

