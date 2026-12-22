'use strict';
// A new loopback-only preview with the local public catalogue and no imported accounts.
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const folder = path.resolve(__dirname,'../reports/travel-trip-2027');
fs.mkdirSync(folder,{recursive:true});
const file = path.join(fs.mkdtempSync(path.join(folder,'preview-')), 'local.db');
Object.assign(process.env, {
  TRAVEL_TRIP_DB_PATH:file, TRAVEL_TRIP_HOST:'127.0.0.1', PORT:'3277',
  TURSO_DATABASE_URL:'', TURSO_AUTH_TOKEN:'', NODE_ENV:'production',
  TRAVEL_TRIP_TEST_MOCK:'', JWT_SECRET:randomBytes(40).toString('hex'), OTP_SECRET:randomBytes(40).toString('hex'),
  MAIL_TRANSPORT:'memory', AUTH_REQUIRE_EMAIL_OTP:'false', BREVO_API_KEY:'',
  GEMINI_API_KEY:'', GOOGLE_PLACES_API_KEY:'', GOOGLE_MAPS_API_KEY:''
});
const db = require('../database/db');
async function preview() {
  const source = db.openLocalDatabase(path.resolve(__dirname,'../database/travelmate.db'),{readonly:true,fileMustExist:true});
  try {
    await db.initSchema();
    const dest = db.getDb();
    for (const table of ['destinations','destination_tourism_types','candidate_places','news']) {
      const sourceKeys = new Set((await source.all('PRAGMA table_info('+table+')')).map(c=>c.name));
      const keys = (await dest.all('PRAGMA table_info('+table+')')).map(c=>c.name)
        .filter(k=>sourceKeys.has(k) && /^[a-z_0-9]+$/i.test(k) && k!=='articles');
      const columns = keys.join(',');
      const filter = table==='news' ? ' WHERE is_published=1' : '';
      const rows = await source.all('SELECT '+columns+' FROM '+table+filter);
      const sql = 'INSERT INTO '+table+'('+columns+') VALUES ('+keys.map(()=>'?').join(',')+')';
      for (let i=0;i<rows.length;i+=100) {
        await dest.batchWrites(write=>{
          for (const row of rows.slice(i,i+100)) write(sql,...keys.map(k=>row[k]));
        });
      }
      console.log(table,rows.length);
    }
  } finally { source.close(); await db.close(); }
  require('../server');
}
preview().catch(err=>{ console.error(err.message);process.exitCode=1; });
