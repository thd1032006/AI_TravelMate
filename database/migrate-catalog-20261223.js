'use strict';

// One reviewed release, shared by SQLite and Turso. No downloads, no changes
// to user data. Guard updates inside the write batch, including on cold starts.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const catalog = require('./catalog-20261223.json');
const media = require('../scripts/travel-media-geo/changes.json');

function insertMissing(write, table, rows, condition) {
  // Only the checked-in release supplies column names.
  const columns = Object.keys(rows[0]);
  const select = columns.map(k => "json_extract(j.value,'$." + k + "')").join(',');
  write(`INSERT INTO ${table} (${columns.join(',')})
    SELECT ${select} FROM json_each(?) j WHERE ${condition}
    ON CONFLICT DO NOTHING`, JSON.stringify(rows));
}

function culinary(write) {
  for (const table of ['regional_specialties', 'dining_venues']) {
    const address = table === 'dining_venues' ? " AND x.address=json_extract(j.value,'$.address')" : '';
    insertMissing(write, table, catalog[table], `
      EXISTS (SELECT 1 FROM destinations WHERE id=json_extract(j.value,'$.destination_id') AND is_active=1)
      AND NOT EXISTS (SELECT 1 FROM ${table} x
        WHERE x.destination_id=json_extract(j.value,'$.destination_id')
        AND trim(x.name)=trim(json_extract(j.value,'$.name')) COLLATE NOCASE ${address})`);
  }
  for (const { specialty_id, venue_id } of catalog.specialty_venues) {
    const dish = catalog.regional_specialties.find(x => x.specialty_id === specialty_id);
    const venue = catalog.dining_venues.find(x => x.venue_id === venue_id);
    write(`INSERT INTO specialty_venues(specialty_id,venue_id)
      SELECT s.specialty_id,v.venue_id FROM regional_specialties s JOIN dining_venues v
        ON s.destination_id=v.destination_id AND s.former_province_code=v.former_province_code
      WHERE s.specialty_id=? AND s.name=? AND s.is_active=1 AND v.venue_id=? AND v.name=?
        AND v.address=? AND v.is_active=1 AND v.destination_id=?
      ON CONFLICT DO NOTHING`, specialty_id,dish.name,venue_id,venue.name,venue.address,venue.destination_id);
  }
}

// The public Hanoi catalog split six compound entries. Keep stable IDs, original
// uploads and verified street addresses. Leave more recent admin edits alone.
function hanoi(write) {
  insertMissing(write, 'candidate_places', catalog.extra, `
    EXISTS (SELECT 1 FROM destinations WHERE id=1 AND is_active=1)
    AND NOT EXISTS (SELECT 1 FROM candidate_places WHERE destination_id=1
      AND is_active=1 AND name=json_extract(j.value,'$.name'))`);
  for (const {place_id, before, after} of catalog.split) {
    write(`UPDATE candidate_places SET name=?, address=?, description=?, aliases=?, tags=?, tourism_types_json=?
      WHERE place_id=? AND name=? AND destination_id=1 AND is_active=1
      AND locked_fields_json='[]' AND field_sources_json='{}'`,
      after.name, after.address, after.description, after.aliases, after.tags, after.tourism_types_json,
      place_id, before);
  }
  write(`UPDATE candidate_places SET image_url='/uploads/hanoi_lang-gom-bat-trang.jpg', image_verified=1
    WHERE place_id='poi:admin:1:lang-gom-bat-trang' AND name='Làng gốm Bát Tràng'
    AND is_active=1 AND locked_fields_json='[]' AND coalesce(image_url,'')=''
    AND EXISTS (SELECT 1 FROM place_images WHERE place_id=candidate_places.place_id
      AND is_cover=1 AND is_verified_location=1 AND status='active' AND url='/uploads/hanoi_lang-gom-bat-trang.jpg')
    AND EXISTS (SELECT 1 FROM uploaded_images WHERE filename='hanoi_lang-gom-bat-trang.jpg')`);
}

function updatePoint(write, {place_id, before, after}) {
  const set = Object.keys(after).map(k => k + '=?').join(',');
  const guard = Object.keys(before).map(k => k + ' IS ?').join(' AND ');
  write(`UPDATE candidate_places SET ${set} WHERE place_id=? AND is_active=1
    AND record_origin IN ('existing','added_2026','added_verified','merged_former')
    AND locked_fields_json IN ('[]','["image_url"]') AND ${guard}`,
    ...Object.values(after), place_id, ...Object.values(before));
}

function photo(write, p) {
  const bytes = fs.readFileSync(path.join(__dirname, '../public', p.url));
  if (createHash('sha256').update(bytes).digest('hex') !== p.sha256) throw Error('Invalid image ' + p.id);
  const credit = p.author + ' · ' + p.license + ' · Wikimedia Commons · JPEG tối ưu';
  write(`INSERT INTO place_images(place_id,destination_id,former_province_code,url,caption,author,
      license,license_url,attribution,source_name,source_url,is_verified_location,is_illustration,
      is_cover,width,height,sha256_hash,checked_at)
    SELECT place_id,destination_id,former_province_code,?,?,?,?,?,?,'Wikimedia Commons',?,1,0,1,?,?,?,?
    FROM candidate_places
    WHERE place_id=? AND destination_id=? AND former_province_code=? AND name=? AND address=?
      AND is_active=1 AND locked_fields_json='[]' AND coalesce(image_url,'')=''
      AND image_verified=0 AND coalesce(image_license,'')='' AND coalesce(image_attribution,'')=''
      AND coalesce(image_source_url,'')=''
      AND NOT EXISTS (SELECT 1 FROM place_images WHERE place_id=? OR url=? OR sha256_hash=? OR source_url=?)
      AND NOT EXISTS (SELECT 1 FROM destinations d, json_each(CASE WHEN json_valid(d.attractions)
        THEN d.attractions ELSE '[]' END) a WHERE d.id=? AND a.type='object'
        AND instr(json_extract(a.value,'$.name'),?)>0
        AND (coalesce(json_extract(a.value,'$.image'),'')<>'' OR coalesce(json_extract(a.value,'$.image_url'),'')<>''))`,
    p.url,p.alt,p.author,p.license,p.license_url,credit,p.source,p.width,p.height,p.sha256,p.checked,
    p.id,p.did,p.former,p.name,p.address,p.id,p.url,p.sha256,p.source,p.did,p.name);
  write(`UPDATE candidate_places SET image_url=?,image_verified=1,image_source_url=?,image_attribution=?,image_license=?
    WHERE place_id=? AND changes()=1 AND EXISTS (SELECT 1 FROM place_images WHERE place_id=? AND sha256_hash=?)`,
    p.url,p.source,credit,p.license,p.id,p.id,p.sha256);
}

async function migrateCatalog(db) {
  await db.run('CREATE TABLE IF NOT EXISTS catalog_releases (version TEXT PRIMARY KEY, applied_at TEXT DEFAULT CURRENT_TIMESTAMP)');
  const version = '2026-12-23';
  if (await db.get('SELECT 1 FROM catalog_releases WHERE version=?', version)) return;
  if ((await db.get('SELECT count(*) n FROM destinations WHERE id BETWEEN 1 AND 34')).n !== 34) return;
  await db.batchWrites(write => {
    culinary(write);
    hanoi(write);
    for (const entry of catalog.candidate_places) updatePoint(write,entry);
    for (const p of media) {
      if (p.kind === 'photo') photo(write,p);
      else updatePoint(write, {
        place_id:p.id,
        before:{...p.before,name:p.name,destination_id:p.did,former_province_code:p.former,
          address:p.address,coord_source:null,field_sources_json:'{}'},
        after:{lat:p.lat,lng:p.lng,coord_status:'verified',coord_source:p.source,
          field_sources_json:JSON.stringify({lat:p.source,lng:p.source})}
      });
    }
    write('INSERT INTO catalog_releases(version) VALUES (?) ON CONFLICT DO NOTHING',version);
  });
}

module.exports = { migrateCatalog };
