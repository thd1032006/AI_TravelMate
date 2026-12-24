'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { openLocalDatabase } = require('../database/db');
const { migrateCatalog } = require('../database/migrate-catalog-20261223');
const { publicPoint } = require('../backend/services/coordinate-review');

test('Catalog import is atomic, preserves existing albums and locks, and runs once', async t => {
  const db = openLocalDatabase(':memory:');
  t.after(() => db.close());
  await db.exec(readFileSync(path.join(__dirname,'../database/schema.sql'),'utf8'));
  await require('../database/migrate-upgrade-2026').migrateUpgrade2026(db);
  await require('../database/migrate-tourism-types-2026').migrateTourismTypes2026(db);
  await db.exec(`CREATE TABLE IF NOT EXISTS uploaded_images(filename TEXT);
    WITH RECURSIVE ids(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM ids WHERE n<34)
    INSERT INTO destinations(id,name,location,category) SELECT n,'place'||n,'VN','travel' FROM ids;`);
  const entries = require('../scripts/travel-media-geo/changes.json');
  const [photo, protectedPhoto] = entries.filter(e => e.kind === 'photo');
  const [point, locked] = entries.filter(e => e.kind === 'point');
  for (const p of [photo, protectedPhoto, point, locked]) {
    await db.run(`INSERT INTO candidate_places(place_id,name,address,destination_id,destination_name,
      former_province_code,category,locked_fields_json) VALUES (?,?,?,?,'VN',?,'tham_quan',?)`,
      p.id,p.name,p.address,p.did,p.former,p===locked?'["lat"]':'[]');
  }
  await db.run("INSERT INTO place_images(place_id,url) VALUES (?,'admin.jpg')", protectedPhoto.id);
  await db.exec("CREATE TRIGGER deny_album BEFORE INSERT ON place_images BEGIN SELECT RAISE(ABORT,'album conflict'); END;");
  await assert.rejects(migrateCatalog(db), /album conflict/);
  assert.equal((await db.get('SELECT count(*) n FROM dining_venues')).n,0);
  await db.exec('DROP TRIGGER deny_album');
  await migrateCatalog(db);
  const place = id => db.get('SELECT * FROM candidate_places WHERE place_id=?',id);
  assert.equal((await place(photo.id)).image_url,photo.url);
  assert.equal((await place(protectedPhoto.id)).image_url,null);
  assert.equal((await place(point.id)).lat,point.lat);
  assert.equal((await place(locked.id)).lat,null);
  assert.equal((await db.get('SELECT count(*) n FROM specialty_venues')).n,7);
  await db.run('UPDATE candidate_places SET image_url=NULL WHERE place_id=?',photo.id);
  await migrateCatalog(db);
  assert.equal((await place(photo.id)).image_url,null);
  assert.equal((await db.get('SELECT count(*) n FROM place_images')).n,2);
  assert.deepEqual(await db.pragma('foreign_key_check'),[]);
});

test('Hanoi split does not direct Bảo Sơn visitors to Lotte Center', () => {
  const row = {place_id:'poi:1:att26:to-hop-vui-choi-giai-tri-hien-dai', destination_id:1,
    name:'Khu vui chơi giải trí Thiên đường Bảo Sơn',address:'54 Liễu Giai',lat:21.0319,lng:105.8124};
  assert.equal(publicPoint(row).lat, null);
  assert.match(publicPoint(row).address,/An Khánh/);
  assert.equal(publicPoint({...row, name:'Lotte Center'}).lat, row.lat);
});

test('libSQL batches send only exact named parameters', async t => {
  const db = openLocalDatabase(':memory:');
  t.after(() => db.close());
  db.rawClient.batch = async statements => assert.deepEqual(statements[0].args, {hours_json:'[]'});
  await db.batchWrites(write => write('SELECT @hours_json', {hours_json:'[]', hours:[]}));
});
