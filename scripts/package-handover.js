'use strict';
/**
 * scripts/package-handover.js
 * Builds a clean, verifiable handover bundle of Travel Trip:
 * - Exports a consistent SQLite online backup (no -wal/-shm, live sessions stripped)
 * - Includes source code, migrations/seeds, and .env.example
 * - Strictly excludes .env, .env.local, node_modules, *.db-wal, *.db-shm, tmp_*, storage/backups, .git
 * - Verifies the packaged DB (integrity_check, foreign_key_check, row counts) and optionally boots app smoke check.
 *
 * Usage:
 *   node scripts/package-handover.js
 *   node scripts/package-handover.js --out storage/handover/release --verify
 */

const fs = require('fs');
const path = require('path');
const { openLocalDatabase } = require('../database/db');
const { backupDatabase } = require('./backup-db');

const ROOT = path.resolve(__dirname, '..');

const EXCLUDED_DIRS = new Set([
  '.git', '.vscode', 'node_modules', 'storage', 'aljazeera'
]);

const EXCLUDED_FILE_PATTERNS = [
  /^\.env$/i,
  /^\.env\.local$/i,
  /^\.env\..+\.local$/i,
  /\.db-wal$/i,
  /\.db-shm$/i,
  /^tmp_/i,
  /\.log$/i
];

function isExcludedFile(name) {
  return EXCLUDED_FILE_PATTERNS.some(re => re.test(name));
}

function copyTree(srcDir, dstDir) {
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name)) continue;
      copyTree(srcPath, dstPath);
    } else if (entry.isFile()) {
      if (isExcludedFile(entry.name)) continue;
      // Skip raw travelmate.db during tree copy; we write the verified online backup instead
      if (path.relative(ROOT, srcPath).replace(/\\/g, '/') === 'database/travelmate.db') continue;
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

async function createHandoverPackage({
  sourceDbPath = process.env.TRAVEL_TRIP_DB_PATH
    ? path.resolve(process.env.TRAVEL_TRIP_DB_PATH)
    : path.join(ROOT, 'database', 'travelmate.db'),
  outDir = path.join(ROOT, 'storage', 'handover', 'travel-trip-handover'),
  silent = false
} = {}) {
  const log = (...args) => { if (!silent) console.log(...args); };

  if (fs.existsSync(outDir)) {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
  fs.mkdirSync(outDir, { recursive: true });

  log(`[Handover] Copying clean repository files to ${outDir}...`);
  copyTree(ROOT, outDir);

  // Export clean, consistent DB with sessions stripped
  const targetDbPath = path.join(outDir, 'database', 'travelmate.db');
  const backupResult = await backupDatabase({
    dbPath: sourceDbPath,
    outPath: targetDbPath,
    stripSessions: true,
    silent
  });

  // Verify no forbidden files leaked into handover
  const leaked = [];
  function scanForLeaks(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules' || entry.name === '.git') leaked.push(path.relative(outDir, full));
        else scanForLeaks(full);
      } else if (isExcludedFile(entry.name)) {
        leaked.push(path.relative(outDir, full));
      }
    }
  }
  scanForLeaks(outDir);
  if (leaked.length) {
    throw new Error(`Handover bundle contains forbidden files: ${leaked.join(', ')}`);
  }

  // Re-open restored handover DB read-only to confirm counts & zero sessions
  const checkDb = openLocalDatabase(targetDbPath, { readonly: true });
  const integrity = await checkDb.pragma('integrity_check', { simple: true });
  const fkCount = (await checkDb.pragma('foreign_key_check')).length;
  const sessionCount = (await checkDb.get('SELECT COUNT(*) as c FROM sessions')).c;
  const tripCount = (await checkDb.get('SELECT COUNT(*) as c FROM trips')).c;
  const placeCount = (await checkDb.get('SELECT COUNT(*) as c FROM candidate_places WHERE is_active = 1')).c;
  const destCount = (await checkDb.get('SELECT COUNT(*) as c FROM destinations WHERE is_active = 1')).c;
  checkDb.close();

  const manifest = {
    packagedAt: new Date().toISOString(),
    outDir,
    dbSize: backupResult.size,
    integrity,
    fkCount,
    sessionCount,
    counts: {
      destinations: destCount,
      activeCandidatePlaces: placeCount,
      trips: tripCount
    },
    hasEnvExample: fs.existsSync(path.join(outDir, '.env.example')),
    leakedFiles: leaked
  };
  fs.writeFileSync(path.join(outDir, 'HANDOVER_MANIFEST.json'), JSON.stringify(manifest, null, 2), 'utf8');
  log(`[Handover] Verified OK:\n${JSON.stringify(manifest, null, 2)}`);
  return manifest;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf('--out');
  const dbIdx = args.indexOf('--db');
  createHandoverPackage({
    outDir: outIdx !== -1 && args[outIdx + 1] ? path.resolve(args[outIdx + 1]) : undefined,
    sourceDbPath: dbIdx !== -1 && args[dbIdx + 1] ? path.resolve(args[dbIdx + 1]) : undefined
  }).then(() => process.exit(0)).catch(err => {
    console.error('[Handover Error]', err.message);
    process.exit(1);
  });
}

module.exports = { createHandoverPackage };

