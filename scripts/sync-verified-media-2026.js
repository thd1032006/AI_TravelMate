'use strict';
/**
 * scripts/sync-verified-media-2026.js
 * Idempotent synchronizer for:
 * 1. Curated famous landmarks across Vietnam's 34 provinces & 63 former areas
 * 2. Verified Wikimedia Commons / local place images & verified coordinates
 * 3. Removal of all unverified generic Unsplash stock URLs across candidate_places,
 *    destinations.attractions, and news — strictly preserving admin edits & locked fields!
 *
 * Safe to run repeatedly: 0 duplicates, 0 loss of reviews/likes/trips/posts/admin overrides.
 */

const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const { CURATED_LANDMARKS_2026 } = require('../database/curated-landmarks-2026');
const {
  ADMIN_UNITS_34,
  normalizeAdminText,
  getUnitByDestinationId
} = require('../database/vietnam-admin-2025');

const MEDIA_PATH = path.join(__dirname, '..', 'database', 'verified-media-2026.json');

function parseJsonSafe(raw, fallback) {
  try {
    const v = JSON.parse(raw || 'null');
    return v == null ? fallback : v;
  } catch {
    return fallback;
  }
}

function isGenericUnsplash(url) {
  return typeof url === 'string' && /images\.unsplash\.com/i.test(url);
}

function isProtectedAdminImage(row) {
  if (!row) return false;
  const locked = parseJsonSafe(row.locked_fields_json, []);
  if (Array.isArray(locked) && locked.includes('image_url')) return true;
  if (typeof row.image_url === 'string' && row.image_url.startsWith('/uploads/')) return true;
  if (row.record_origin === 'admin' && row.image_url && !isGenericUnsplash(row.image_url)) return true;
  return false;
}

function isProtectedAdminCoords(row) {
  if (!row) return false;
  const locked = parseJsonSafe(row.locked_fields_json, []);
  if (Array.isArray(locked) && locked.includes('coords')) return true;
  if (row.coord_source === 'admin_manual' || row.coord_source === 'google_verified') return true;
  return false;
}

function corePlaceKey(name) {
  return normalizeAdminText(name)
    .replace(/^(?:khu du lich sinh thai|khu du lich quoc gia|khu du lich|khu di tich lich su quoc gia dac biet|khu di tich quoc gia dac biet|khu di tich lich su|khu di tich danh thang|khu di tich|di tich quoc gia dac biet|di tich lich su|quan the danh thang|quan the di tich|du lich)\s+/, '')
    .trim();
}

function runVerifiedMediaSync(db, { quiet = false } = {}) {
  const log = (...args) => { if (!quiet) console.log(...args); };
  const media = fs.existsSync(MEDIA_PATH)
    ? JSON.parse(fs.readFileSync(MEDIA_PATH, 'utf8'))
    : { verifiedAt: '2026-12-04', destinationCoverOverrides: {}, records: {} };
  const verifiedAt = media.verifiedAt || '2026-12-04';
  const records = media.records || {};

  const summary = {
    addedLandmarks: 0,
    skippedExistingLandmarks: 0,
    imagesVerifiedUpdated: 0,
    unsplashRemovedFromPlaces: 0,
    unsplashRemovedFromAttractions: 0,
    coordsUpdated: 0,
    placeImagesInserted: 0,
    duplicatesMerged: 0,
    adminProtectedSkipped: 0,
    byProvince: {}
  };

  for (const u of ADMIN_UNITS_34) {
    summary.byProvince[u.destinationId] = {
      destinationId: u.destinationId,
      adminCode: u.adminCode,
      name: u.name,
      beforePlaces: 0,
      addedNew: 0,
      imagesFixed: 0,
      afterPlaces: 0,
      verifiedImagesAfter: 0,
      missingImagesAfter: 0,
      verifiedCoordsAfter: 0
    };
  }

  // Snapshot before counts (active non-cuisine places)
  for (const row of db.prepare(`
    SELECT destination_id, COUNT(*) as cnt
    FROM candidate_places
    WHERE is_active = 1 AND place_id NOT LIKE '%:cui:%'
    GROUP BY destination_id
  `).all()) {
    if (summary.byProvince[row.destination_id]) {
      summary.byProvince[row.destination_id].beforePlaces = row.cnt;
    }
  }

  db.transaction(() => {
    // 1. Fix 2 mis-tagged former_province entries in Bắc Ninh (Bắc Giang cũ)
    db.prepare(`
      UPDATE candidate_places
      SET former_province = 'Bắc Giang', former_province_code = '24', updated_at = datetime('now','localtime')
      WHERE destination_id = 10
        AND name IN ('Thành cổ Xương Giang', 'Khu sinh thái Khe Rỗ')
        AND (former_province IS NULL OR former_province = 'Bắc Ninh' OR former_province_code != '24')
    `).run();

    // 2. Upsert CURATED_LANDMARKS_2026 idempotently with deduplication
    const insertPlace = db.prepare(`
      INSERT INTO candidate_places (
        place_id, name, destination_id, destination_name, category, entity_type,
        lat, lng, address, avg_cost_vnd, avg_duration_min,
        tags, rating, image_url, image_verified, image_attribution, image_license, image_source_url,
        description, aliases, former_province, former_province_code,
        coord_status, coord_source, source_name, source_url, evidence_url,
        checked_at, last_verified_at, record_origin, tourism_url, is_active
      ) VALUES (
        @place_id, @name, @destination_id, @destination_name, @category, 'attraction',
        @lat, @lng, @address, 0, 90,
        @tags, 4.7, @image_url, @image_verified, @image_attribution, @image_license, @image_source_url,
        @description, @aliases, @former_province, @former_province_code,
        @coord_status, @coord_source, @source_name, @source_url, @evidence_url,
        @checked_at, @last_verified_at, 'added_verified', @tourism_url, 1
      )
    `);

    const activeByDest = new Map();
    for (const r of db.prepare("SELECT place_id, name, destination_id, former_province_code, aliases FROM candidate_places WHERE is_active = 1 AND place_id NOT LIKE '%:cui:%'").all()) {
      if (!activeByDest.has(r.destination_id)) activeByDest.set(r.destination_id, []);
      activeByDest.get(r.destination_id).push(r);
    }

    for (const item of CURATED_LANDMARKS_2026) {
      const unit = getUnitByDestinationId(item.destId);
      if (!unit) continue;

      const byId = db.prepare('SELECT place_id FROM candidate_places WHERE place_id = ?').get(item.place_id);
      if (byId) {
        summary.skippedExistingLandmarks++;
        continue;
      }

      // Deduplicate by normalized name / core name / aliases within the same destination
      const destRows = activeByDest.get(item.destId) || [];
      const itemNorm = normalizeAdminText(item.name);
      const itemCore = corePlaceKey(item.name);
      const dup = destRows.find(r => {
        const rn = normalizeAdminText(r.name);
        const rc = corePlaceKey(r.name);
        if (rn === itemNorm || (itemCore.length >= 6 && rc === itemCore)) return true;
        const rAliases = parseJsonSafe(r.aliases, []).map(normalizeAdminText);
        return rAliases.includes(itemNorm);
      });
      if (dup) {
        summary.skippedExistingLandmarks++;
        continue;
      }

      const med = records[item.place_id] || null;
      const hasCoord = med && Number.isFinite(med.lat) && Number.isFinite(med.lng);
      const img = med?.image || null;
      const aliases = [...new Set([
        item.name,
        normalizeAdminText(item.name),
        ...(item.aliases || []),
        `${normalizeAdminText(item.name)} ${normalizeAdminText(item.formerProvince || unit.name)}`
      ])];

      insertPlace.run({
        place_id: item.place_id,
        name: item.name,
        destination_id: item.destId,
        destination_name: unit.name,
        category: item.category || 'tham_quan',
        lat: hasCoord ? med.lat : null,
        lng: hasCoord ? med.lng : null,
        address: item.address || `${item.name}, ${unit.officialName}`,
        tags: JSON.stringify(['tham quan', normalizeAdminText(unit.name), normalizeAdminText(item.formerProvince || '')].filter(Boolean)),
        image_url: img ? img.url : null,
        image_verified: img ? 1 : 0,
        image_attribution: img ? img.attribution : null,
        image_license: img ? img.license : null,
        image_source_url: img ? img.sourceUrl : null,
        description: item.description || '',
        aliases: JSON.stringify(aliases),
        former_province: item.formerProvince || unit.name,
        former_province_code: item.formerCode || unit.adminCode,
        coord_status: hasCoord ? 'verified' : 'missing',
        coord_source: hasCoord ? (med.coordSource || 'Wikipedia / Wikidata (verified)') : null,
        source_name: item.sourceName || 'Cục Du lịch Quốc gia Việt Nam',
        source_url: med?.wikiUrl || item.sourceUrl || 'https://vietnamtourism.gov.vn/',
        evidence_url: med?.wikiUrl || item.sourceUrl || null,
        checked_at: verifiedAt,
        last_verified_at: verifiedAt,
        tourism_url: `/destination-detail.html?id=${item.destId}`
      });

      destRows.push({ place_id: item.place_id, name: item.name, destination_id: item.destId, former_province_code: item.formerCode, aliases: JSON.stringify(aliases) });
      activeByDest.set(item.destId, destRows);
      summary.addedLandmarks++;
      if (summary.byProvince[item.destId]) summary.byProvince[item.destId].addedNew++;
    }

    // 3. Apply verified images & coords from verified-media-2026.json to existing candidate_places
    //    NEVER overwrite admin-locked fields or admin-uploaded (/uploads/...) images!
    const updateMediaStmt = db.prepare(`
      UPDATE candidate_places
      SET image_url = @image_url,
          image_verified = 1,
          image_attribution = @image_attribution,
          image_license = @image_license,
          image_source_url = @image_source_url,
          last_verified_at = @verified_at,
          checked_at = @verified_at,
          updated_at = datetime('now','localtime')
      WHERE place_id = @place_id
    `);
    const updateCoordStmt = db.prepare(`
      UPDATE candidate_places
      SET lat = @lat,
          lng = @lng,
          coord_status = 'verified',
          coord_source = COALESCE(@coord_source, coord_source),
          source_url = COALESCE(source_url, @source_url),
          last_verified_at = @verified_at,
          updated_at = datetime('now','localtime')
      WHERE place_id = @place_id
    `);

    for (const [placeId, med] of Object.entries(records)) {
      const existing = db.prepare('SELECT * FROM candidate_places WHERE place_id = ?').get(placeId);
      if (!existing) continue;

      if (med.image?.url) {
        if (isProtectedAdminImage(existing)) {
          summary.adminProtectedSkipped++;
        } else if (existing.image_url !== med.image.url || !existing.image_verified) {
          updateMediaStmt.run({
            place_id: placeId,
            image_url: med.image.url,
            image_attribution: med.image.attribution || null,
            image_license: med.image.license || null,
            image_source_url: med.image.sourceUrl || null,
            verified_at: med.image.verifiedAt || verifiedAt
          });
          summary.imagesVerifiedUpdated++;
          if (summary.byProvince[existing.destination_id]) {
            summary.byProvince[existing.destination_id].imagesFixed++;
          }
        }
      }

      if (Number.isFinite(med.lat) && Number.isFinite(med.lng) && existing.coord_status !== 'verified') {
        if (!isProtectedAdminCoords(existing)) {
          updateCoordStmt.run({
            place_id: placeId,
            lat: med.lat,
            lng: med.lng,
            coord_source: med.coordSource || 'Wikipedia / Wikidata (verified)',
            source_url: med.wikiUrl || null,
            verified_at: med.verifiedAt || verifiedAt
          });
          summary.coordsUpdated++;
        }
      }
    }

    // 4. Deduplicate canonical Hồ Hoàn Kiếm & Đền Ngọc Sơn (merge poi:1:att:0 into poi:hanoi:ho-hoan-kiem)
    const hkCanonical = db.prepare("SELECT * FROM candidate_places WHERE place_id = 'poi:hanoi:ho-hoan-kiem' AND is_active = 1").get();
    const hkDup = db.prepare("SELECT * FROM candidate_places WHERE place_id = 'poi:1:att:0' AND is_active = 1").get();
    if (hkCanonical && hkDup) {
      const mergedAliases = [...new Set([
        ...parseJsonSafe(hkCanonical.aliases, []),
        ...parseJsonSafe(hkDup.aliases, []),
        'Hồ Hoàn Kiếm', 'ho hoan kiem', 'Hồ Gươm', 'ho guom', 'Đền Ngọc Sơn', 'den ngoc son', 'Tháp Rùa', 'Cầu Thê Húc'
      ])];
      db.prepare("UPDATE candidate_places SET aliases = ?, updated_at = datetime('now','localtime') WHERE place_id = 'poi:hanoi:ho-hoan-kiem'")
        .run(JSON.stringify(mergedAliases));
      db.prepare("UPDATE candidate_places SET is_active = 0, updated_at = datetime('now','localtime') WHERE place_id = 'poi:1:att:0'").run();
      summary.duplicatesMerged++;
    }

    // 5. Strip ALL remaining unverified generic Unsplash stock URLs from candidate_places
    //    (Never replace with another location's photo — set NULL so neutral "Chưa có ảnh xác minh" renders!)
    const unsplashRows = db.prepare(`
      SELECT place_id, destination_id, image_url, locked_fields_json, record_origin
      FROM candidate_places
      WHERE image_url LIKE '%images.unsplash.com%'
    `).all();
    const clearUnsplashStmt = db.prepare(`
      UPDATE candidate_places
      SET image_url = NULL, image_verified = 0, image_attribution = NULL, image_license = NULL, image_source_url = NULL,
          updated_at = datetime('now','localtime')
      WHERE place_id = ?
    `);
    for (const r of unsplashRows) {
      if (isProtectedAdminImage(r)) continue;
      clearUnsplashStmt.run(r.place_id);
      summary.unsplashRemovedFromPlaces++;
      if (r.destination_id && summary.byProvince[r.destination_id] && !r.place_id.includes(':cui:')) {
        summary.byProvince[r.destination_id].imagesFixed++;
      }
    }

    // 6. Populate place_images table idempotently for ALL active verified candidate_places
    const hasPlaceImages = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='place_images'").get();
    if (hasPlaceImages) {
      const findImg = db.prepare('SELECT id FROM place_images WHERE place_id = ? AND url = ?');
      const insertImg = db.prepare(`
        INSERT INTO place_images (
          place_id, destination_id, former_province_code, url, local_path, caption,
          author, license, license_url, attribution, source_name, source_url,
          is_verified_location, is_illustration, is_cover, quality_score, status, checked_at
        ) VALUES (
          @place_id, @destination_id, @former_province_code, @url, @local_path, @caption,
          @author, @license, @license_url, @attribution, @source_name, @source_url,
          1, 0, 1, 0.95, 'active', @checked_at
        )
      `);
      const verifiedRows = db.prepare(`
        SELECT place_id, name, destination_id, destination_name, former_province_code,
               image_url, image_attribution, image_license, image_source_url, last_verified_at, checked_at
        FROM candidate_places
        WHERE is_active = 1 AND image_verified = 1 AND image_url IS NOT NULL AND image_url NOT LIKE '%images.unsplash.com%'
      `).all();

      for (const r of verifiedRows) {
        if (findImg.get(r.place_id, r.image_url)) continue;
        const medImg = records[r.place_id]?.image || null;
        const author = medImg?.author || (r.image_attribution ? String(r.image_attribution).split('·')[0].trim() : null);
        insertImg.run({
          place_id: r.place_id,
          destination_id: r.destination_id,
          former_province_code: r.former_province_code || null,
          url: r.image_url,
          local_path: r.image_url.startsWith('/images/') ? r.image_url : null,
          caption: medImg?.caption || `${r.name}${r.destination_name ? `, ${r.destination_name}` : ''}`,
          author,
          license: medImg?.license || r.image_license || null,
          license_url: medImg?.licenseUrl || null,
          attribution: medImg?.attribution || r.image_attribution || null,
          source_name: medImg?.sourceName || (r.image_source_url?.includes('wikimedia') ? 'Wikimedia Commons' : (r.image_source_url?.includes('flickr') ? 'Flickr (Openverse)' : 'Verified Source')),
          source_url: medImg?.sourceUrl || r.image_source_url || null,
          checked_at: medImg?.verifiedAt || r.last_verified_at || r.checked_at || verifiedAt
        });
        summary.placeImagesInserted++;
      }
    }

    // 7. Apply verified destination cover overrides (e.g. #15 Thanh Hóa -> Thành Nhà Hồ instead of Mắm chua!)
    for (const [destIdStr, ov] of Object.entries(media.destinationCoverOverrides || {})) {
      const destId = Number(destIdStr);
      const dest = db.prepare('SELECT id, image_url, banner_url FROM destinations WHERE id = ?').get(destId);
      if (!dest) continue;
      // Do not overwrite admin custom uploads
      if (dest.image_url && dest.image_url.startsWith('/uploads/')) continue;
      if (dest.image_url !== ov.image_url && (dest.image_url?.includes('M%E1%BA%AFm_chua') || isGenericUnsplash(dest.image_url) || !dest.image_url)) {
        db.prepare("UPDATE destinations SET image_url = ?, banner_url = ?, updated_at = datetime('now','localtime') WHERE id = ?")
          .run(ov.image_url, ov.banner_url || ov.image_url, destId);
        if (summary.byProvince[destId]) summary.byProvince[destId].imagesFixed++;
      }
    }

    // 8. Sync verified images into destinations.attractions & clean Unsplash URLs in attractions/festivals/articles
    const destRows = db.prepare('SELECT id, name, attractions, articles, sections FROM destinations ORDER BY id').all();
    const updateDestJson = db.prepare("UPDATE destinations SET attractions = ?, articles = ?, sections = ?, updated_at = datetime('now','localtime') WHERE id = ?");

    for (const d of destRows) {
      const cps = db.prepare(`
        SELECT place_id, name, aliases, image_url, image_verified, image_attribution, image_license, image_source_url
        FROM candidate_places
        WHERE destination_id = ? AND is_active = 1 AND place_id NOT LIKE '%:cui:%'
      `).all(d.id);

      const cpLookup = new Map();
      for (const cp of cps) {
        cpLookup.set(normalizeAdminText(cp.name), cp);
        cpLookup.set(corePlaceKey(cp.name), cp);
        for (const al of parseJsonSafe(cp.aliases, [])) {
          const normAl = normalizeAdminText(al);
          if (normAl && !cpLookup.has(normAl)) cpLookup.set(normAl, cp);
        }
      }

      let changed = false;
      const atts = parseJsonSafe(d.attractions, []);
      if (Array.isArray(atts) && atts.length) {
        for (const att of atts) {
          if (!att || typeof att !== 'object') continue;
          const cp = cpLookup.get(normalizeAdminText(att.name)) || cpLookup.get(corePlaceKey(att.name));
          if (cp && cp.image_verified && cp.image_url && !isGenericUnsplash(cp.image_url)) {
            if (!att.image || isGenericUnsplash(att.image) || (att.image !== cp.image_url && !att.image.startsWith('/uploads/'))) {
              att.image = cp.image_url;
              att.placeId = cp.place_id;
              if (cp.image_attribution) att.imageAttribution = cp.image_attribution;
              if (cp.image_license) att.imageLicense = cp.image_license;
              if (cp.image_source_url) att.imageSourceUrl = cp.image_source_url;
              changed = true;
            }
          } else if (isGenericUnsplash(att.image)) {
            att.image = null;
            summary.unsplashRemovedFromAttractions++;
            changed = true;
          }
        }
      }

      const articles = parseJsonSafe(d.articles, []);
      if (Array.isArray(articles)) {
        for (const art of articles) {
          if (art && isGenericUnsplash(art.image)) {
            art.image = null;
            changed = true;
          }
        }
      }

      const sections = parseJsonSafe(d.sections, null);
      if (sections && Array.isArray(sections.festivals)) {
        for (const f of sections.festivals) {
          if (f && isGenericUnsplash(f.image)) {
            f.image = null;
            changed = true;
          }
        }
      }

      if (changed) {
        updateDestJson.run(
          JSON.stringify(atts),
          JSON.stringify(articles),
          sections ? JSON.stringify(sections) : d.sections,
          d.id
        );
      }
    }

    // 9. Clean generic Unsplash URLs in news table -> use verified local Vietnam landmark images
    const newsFallbackById = {
      1: '/images/hero/ha-long.jpg',
      2: '/images/hero/hoi-an.jpg',
      3: '/images/hero/da-lat.jpg',
      4: '/images/places/rung-dua-bay-mau.jpg'
    };
    for (const n of db.prepare('SELECT id, image_url FROM news').all()) {
      if (isGenericUnsplash(n.image_url)) {
        db.prepare('UPDATE news SET image_url = ? WHERE id = ?').run(newsFallbackById[n.id] || null, n.id);
      }
    }
  })();

  // Compute post-sync coverage stats per province
  for (const row of db.prepare(`
    SELECT destination_id,
           COUNT(*) as total,
           SUM(CASE WHEN image_verified = 1 AND image_url IS NOT NULL THEN 1 ELSE 0 END) as img_ver,
           SUM(CASE WHEN coord_status = 'verified' AND lat IS NOT NULL AND lng IS NOT NULL THEN 1 ELSE 0 END) as coord_ver
    FROM candidate_places
    WHERE is_active = 1 AND place_id NOT LIKE '%:cui:%'
    GROUP BY destination_id
  `).all()) {
    const p = summary.byProvince[row.destination_id];
    if (p) {
      p.afterPlaces = row.total;
      p.verifiedImagesAfter = row.img_ver;
      p.missingImagesAfter = row.total - row.img_ver;
      p.verifiedCoordsAfter = row.coord_ver;
    }
  }

  log(`✅ Sync verified media 2026 complete: +${summary.addedLandmarks} landmarks, ${summary.imagesVerifiedUpdated} images verified, ${summary.unsplashRemovedFromPlaces} unsplash URLs removed from places, ${summary.unsplashRemovedFromAttractions} from attractions, ${summary.coordsUpdated} coords verified, ${summary.placeImagesInserted} place_images inserted.`);
  return summary;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const dbFlagIdx = args.indexOf('--db');
  const dbPath = dbFlagIdx !== -1 && args[dbFlagIdx + 1]
    ? path.resolve(args[dbFlagIdx + 1])
    : (process.env.TRAVEL_TRIP_DB_PATH
      ? path.resolve(process.env.TRAVEL_TRIP_DB_PATH)
      : path.join(__dirname, '..', 'database', 'travelmate.db'));

  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  const result = runVerifiedMediaSync(db);
  if (args.includes('--stats')) {
    console.log(JSON.stringify(result, null, 2));
  }
  db.close();
}

module.exports = { runVerifiedMediaSync };

