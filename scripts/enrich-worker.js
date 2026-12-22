'use strict';
/**
 * scripts/enrich-worker.js
 * Standalone background data enrichment worker for Travel Trip.
 * Runs independently of the HTTP Express server (never triggered by page visits).
 *
 * Usage:
 *   node scripts/enrich-worker.js --once --province "Hải Phòng"
 *   node scripts/enrich-worker.js --dry-run --province 12
 *   node scripts/enrich-worker.js --once --max-requests 20
 *   node scripts/enrich-worker.js --schedule   (long-running interval worker using ENRICH_INTERVAL_MINUTES)
 */

require('dotenv').config({ path: '.env.local' });
require('dotenv').config();

const path = require('path');
const fs = require('fs');
const { initSchema, getDb, close } = require('../database/db');
const { runEnrichmentBatch, createWikimediaAdapter } = require('../backend/services/enrichment-worker.service');

function parseArgs(argv) {
  const opts = {
    once: true,
    dryRun: false,
    schedule: false,
    province: null,
    maxRequests: parseInt(process.env.ENRICH_MAX_REQUESTS || '40', 10) || 40,
    delayMs: parseInt(process.env.ENRICH_REQUEST_DELAY_MS || '300', 10) || 300,
    fixturePath: null
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--once') { opts.once = true; opts.schedule = false; }
    else if (a === '--schedule') { opts.schedule = true; opts.once = false; }
    else if (a === '--province' && argv[i + 1]) opts.province = argv[++i];
    else if (a === '--max-requests' && argv[i + 1]) opts.maxRequests = Math.max(1, parseInt(argv[++i], 10) || 40);
    else if (a === '--delay-ms' && argv[i + 1]) opts.delayMs = Math.max(0, parseInt(argv[++i], 10) || 0);
    else if (a === '--fixture' && argv[i + 1]) opts.fixturePath = path.resolve(argv[++i]);
    else if (a === '--db' && argv[i + 1]) process.env.TRAVEL_TRIP_DB_PATH = path.resolve(argv[++i]);
  }
  return opts;
}

async function executeOneRun(opts) {
  await initSchema();
  const db = getDb();
  const records = opts.fixturePath ? JSON.parse(fs.readFileSync(opts.fixturePath, 'utf8')) : null;
  const adapter = records ? null : createWikimediaAdapter({ delayMs: opts.delayMs });
  const result = await runEnrichmentBatch(db, {
    adapter,
    records,
    provinceFilter: opts.province,
    dryRun: opts.dryRun,
    maxRequests: opts.maxRequests,
    skipImageNetworkCheck: Boolean(records)
  });
  console.log(JSON.stringify(result, null, 2));
  return result;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.schedule) {
    if (process.env.ENRICH_ENABLED === 'false') {
      console.log('[EnrichWorker] ENRICH_ENABLED=false — worker đang tắt theo cấu hình.');
      process.exit(0);
    }
    const intervalMin = Math.max(15, parseInt(process.env.ENRICH_INTERVAL_MINUTES || '360', 10) || 360);
    console.log(`[EnrichWorker] Bắt đầu chế độ lịch chạy định kỳ mỗi ${intervalMin} phút.`);
    await executeOneRun(opts).catch(err => console.error('[EnrichWorker Error]', err.message));
    setInterval(() => {
      executeOneRun(opts).catch(err => console.error('[EnrichWorker Error]', err.message));
    }, intervalMin * 60_000);
  } else {
    try {
      await executeOneRun(opts);
      close();
      process.exit(0);
    } catch (err) {
      console.error('[EnrichWorker Error]', err.message);
      close();
      process.exit(1);
    }
  }
}

if (require.main === module) {
  main();
}

module.exports = { parseArgs, executeOneRun };

