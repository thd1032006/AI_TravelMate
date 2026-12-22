'use strict';

/**
 * scripts/update-destinations-ban-moi-2026.js
 *
 * Idempotent updater applying revised destination descriptions from
 * `database/province-details-2026.json` (`Bản mới`, 1,409 destinations across 34 provinces)
 * into `database/travelmate.db`:
 *   1. Updates `destinations.attractions[].desc` verbatim while preserving all existing
 *      images, coordinates, addresses, prices, placeId links, tourismTypes, and formerProvince tags.
 *   2. Appends any missing attraction from the revised catalog using its verified
 *      `candidate_places` metadata (image, coordinates, placeId, address, formerProvince).
 *   3. Syncs `candidate_places.description` for unambiguous 1-to-1 matches, strictly
 *      preserving admin-locked descriptions and multi-destination combined summary records.
 *   4. Checkpoints the SQLite WAL cleanly.
 */

const fs = require('fs');
const path = require('path');
const { openLocalDatabase } = require('../database/db');
const { inferTourismTypesForPlace } = require('./import-province-details-2026');
const { normalizeTourismTypesList } = require('../database/tourism-types-config');

const DETAILS_PATH = path.join(__dirname, '..', 'database', 'province-details-2026.json');

function normFull(s) {
  return String(s || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd')
    .replace(/&/g, ' va ')
    .replace(/['’"“”]/g, '')
    .replace(/\bghenh\b/gi, 'ganh')
    .replace(/\bkhe kem\b/gi, 'kem')
    .replace(/\bdambri\b/gi, 'damb ri')
    .replace(/\bkhleang\b/gi, 'kh leang')
    .replace(/\bthap cham po sah inu\b/gi, 'thap po sah inu')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function normNoParen(s) {
  return normFull(String(s || '').replace(/\([^)]*\)/g, ' '));
}

function stripPrefix(norm) {
  return norm.replace(
    /^(?:khu du lich sinh thai cong dong|khu du lich sinh thai quoc gia|khu du lich sinh thai|khu du lich quoc gia|khu du lich tam linh sinh thai|khu du lich tam linh|khu du lich bien|khu du lich van hoa|khu du lich|du lich|khu di tich lich su quoc gia dac biet|khu di tich quoc gia dac biet|khu di tich lich su van hoa|khu di tich lich su|khu di tich khao co|khu di tich danh thang|khu di tich|di tich lich su quoc gia dac biet|di tich quoc gia dac biet|di tich lich su|di tich khao co|di tich|di san van hoa the gioi|quan the di tich va danh thang|quan the di tich|quan the danh thang|quan the|danh thang quoc gia dac biet|danh thang quoc gia|danh thang|khu bao ton thien nhien|khu bao ton|khu du tru sinh quyen the gioi|khu du tru sinh quyen|cong vien dia chat toan cau unesco|vuon quoc gia|khu nghi duong|to hop vui choi giai tri|to hop giai tri|cong vien)\s+/i,
    ''
  ).trim() || norm;
}

function coreTokens(s) {
  const stop = new Set([
    'khu', 'du', 'lich', 'quoc', 'gia', 'di', 'tich', 'su', 'dac', 'biet',
    'va', 'tai', 'cua', 'o', 'tinh', 'thanh', 'pho', 'cong', 'dong', 'sinh',
    'thai', 'van', 'hoa', 'co', 'truyen', 'thong', 'luu', 'niem', 'bao', 'ton',
    'thien', 'nhien', 'danh', 'thang', 'trung', 'tam'
  ]);
  return normFull(s).split(' ').filter((w) => w.length >= 2 && !stop.has(w));
}

function isCombinedCandidatePlace(cpName, detailItems) {
  const splitGroups = [
    String(cpName || '').split(/\s+(?:và|&)\s+|,\s*/i),
    String(cpName || '').split(/\s+[–—-]\s+/)
  ];
  for (const parts of splitGroups) {
    const cleanedParts = parts.map(normNoParen).map(stripPrefix).filter((p) => p.length >= 5);
    if (cleanedParts.length < 2) continue;
    const hitDocIndices = new Set();
    for (const part of cleanedParts) {
      for (let i = 0; i < detailItems.length; i++) {
        const dCore = stripPrefix(normNoParen(detailItems[i].name));
        if (dCore === part || normFull(detailItems[i].name).includes(part)) {
          hitDocIndices.add(i);
        }
      }
    }
    if (hitDocIndices.size >= 2) return true;
  }
  return false;
}

function findUnambiguousDetailMatch(cpName, detailItems) {
  const cpF = normFull(cpName);
  const cpNP = normNoParen(cpName);
  const cpCore = stripPrefix(cpNP);
  const cpToks = new Set(coreTokens(cpName));

  const scored = detailItems.map((d, idx) => {
    const dF = normFull(d.name);
    const dNP = normNoParen(d.name);
    const dCore = stripPrefix(dNP);
    const dToks = new Set(coreTokens(d.name));

    let sc = 0;
    if (cpF === dF || cpNP === dNP) sc = 1.0;
    else if (cpCore.length >= 4 && cpCore === dCore) sc = 0.96;
    else if (cpF.length >= 6 && dF === cpF) sc = 0.98;
    else {
      let inter = 0;
      for (const w of cpToks) if (dToks.has(w)) inter++;
      const dice = (cpToks.size && dToks.size) ? (2 * inter) / (cpToks.size + dToks.size) : 0;
      const cpInD = cpCore.length >= 6 && dF.includes(cpCore);
      const cpSub = cpToks.size >= 2 && [...cpToks].every((w) => dToks.has(w));
      if (cpInD && dice >= 0.65) sc = 0.92;
      else if (cpSub && dice >= 0.6) sc = 0.88;
      else if (cpInD) sc = 0.82;
      else sc = dice;
    }
    return { idx, item: d, sc };
  }).sort((a, b) => b.sc - a.sc);

  const best = scored[0];
  const second = scored[1];
  if (!best) return null;
  if (best.sc >= 0.95) return best.item;
  if (isCombinedCandidatePlace(cpName, detailItems)) return null;
  if (best.sc >= 0.78 && (!second || best.sc - second.sc >= 0.08 || second.sc < 0.72)) {
    return best.item;
  }
  return null;
}

async function updateDestinationsBanMoi2026(db, { detailsPath = DETAILS_PATH } = {}) {
  if (!fs.existsSync(detailsPath)) {
    throw new Error(`Missing ${detailsPath}`);
  }
  const detailsByName = JSON.parse(fs.readFileSync(detailsPath, 'utf8'));
  const dests = await db.all('SELECT * FROM destinations WHERE is_active = 1 ORDER BY id');

  const updateDestStmt = `
    UPDATE destinations
    SET attractions = ?, updated_at = datetime('now','localtime')
    WHERE id = ?
  `;
  const updateCpStmt = `
    UPDATE candidate_places
    SET description = ?, updated_at = datetime('now','localtime')
    WHERE place_id = ?
  `;

  const stats = {
    provincesProcessed: 0,
    attractionsUpdated: 0,
    attractionsAdded: 0,
    candidatePlacesUpdated: 0,
    candidatePlacesLockedSkipped: 0,
    candidatePlacesSkippedOther: 0
  };

  await db.transaction(async () => {
    for (const dest of dests) {
      const detail = detailsByName[dest.name]
        || Object.values(detailsByName).find((d) => Number(d.destinationId) === Number(dest.id));
      if (!detail || !Array.isArray(detail.attractions)) {
        throw new Error(`Missing province details for [${dest.id}] ${dest.name}`);
      }
      stats.provincesProcessed++;

      let dbAtts = [];
      try { dbAtts = JSON.parse(dest.attractions || '[]'); } catch { dbAtts = []; }
      let destTypes = [];
      try { destTypes = JSON.parse(dest.tourism_types || '[]'); } catch { destTypes = []; }
      const fallbackCodes = destTypes.map((t) => t.code).filter(Boolean);

      const cpRows = await db.all(`
        SELECT * FROM candidate_places
        WHERE destination_id = ? AND is_active = 1 AND place_id NOT LIKE '%:cui:%'
      `, dest.id);

      const detailByNoParen = new Map();
      const detailByFull = new Map();
      for (const item of detail.attractions) {
        detailByFull.set(normFull(item.name), item);
        const np = normNoParen(item.name);
        if (!detailByNoParen.has(np)) detailByNoParen.set(np, item);
      }

      const usedDetailNames = new Set();
      const nextAtts = [];

      for (const att of dbAtts) {
        const hit = detailByFull.get(normFull(att.name)) || detailByNoParen.get(normNoParen(att.name));
        if (!hit) {
          throw new Error(`Unmatched attraction in DB [${dest.id}] ${dest.name}: ${att.name}`);
        }
        usedDetailNames.add(normFull(hit.name));
        const nextAtt = {
          ...att,
          desc: hit.desc
        };
        if (att.desc !== hit.desc) stats.attractionsUpdated++;
        nextAtts.push(nextAtt);
      }

      // Append any remaining items from province-details (e.g. the 6 candidate_places promoted into attractions)
      for (const dItem of detail.attractions) {
        if (usedDetailNames.has(normFull(dItem.name))) continue;
        const cp = cpRows.find((c) => normFull(c.name) === normFull(dItem.name) || normNoParen(c.name) === normNoParen(dItem.name));
        const types = normalizeTourismTypesList(dItem.tourismTypes);
        const newAtt = {
          name: dItem.name,
          address: cp?.address || `${dItem.name}, ${dest.official_name || dest.name}`,
          price: 'Tham quan tự do / Vé theo quy định ban quản lý',
          image: cp?.image_url || '',
          desc: dItem.desc,
          tourismTypes: types.length ? types : inferTourismTypesForPlace({ name: dItem.name, desc: dItem.desc, category: cp?.category }, fallbackCodes)
        };
        if (cp?.former_province) newAtt.formerProvince = cp.former_province;
        if (cp?.lat != null && cp?.lng != null) {
          newAtt.lat = cp.lat;
          newAtt.lng = cp.lng;
        }
        if (cp?.place_id) newAtt.placeId = cp.place_id;
        if (cp?.image_attribution) newAtt.imageAttribution = cp.image_attribution;
        if (cp?.image_license) newAtt.imageLicense = cp.image_license;
        if (cp?.image_source_url) newAtt.imageSourceUrl = cp.image_source_url;
        nextAtts.push(newAtt);
        stats.attractionsAdded++;
      }

      await db.run(updateDestStmt, JSON.stringify(nextAtts), dest.id);

      // Update candidate_places.description for unambiguous 1-to-1 matches
      for (const cp of cpRows) {
        let locked = [];
        try { locked = JSON.parse(cp.locked_fields_json || '[]'); } catch { locked = []; }
        if (Array.isArray(locked) && locked.includes('description')) {
          stats.candidatePlacesLockedSkipped++;
          continue;
        }
        const match = findUnambiguousDetailMatch(cp.name, detail.attractions);
        if (!match) {
          stats.candidatePlacesSkippedOther++;
          continue;
        }
        if (cp.description !== match.desc) {
          await db.run(updateCpStmt, match.desc, cp.place_id);
          stats.candidatePlacesUpdated++;
        }
      }
    }
  })();

  await db.pragma('wal_checkpoint(TRUNCATE)');
  return stats;
}

module.exports = {
  updateDestinationsBanMoi2026
};

async function main() {
  const dbPath = process.env.TRAVEL_TRIP_DB_PATH
    ? path.resolve(process.env.TRAVEL_TRIP_DB_PATH)
    : path.join(__dirname, '..', 'database', 'travelmate.db');
  const db = openLocalDatabase(dbPath);
  try {
    await db.pragma('journal_mode = WAL');
    await db.pragma('foreign_keys = ON');
    const res = await updateDestinationsBanMoi2026(db);
    console.log('✅ Updated destinations from Ban moi 2026:', res);
  } finally { db.close(); }
}

if (require.main === module) main().catch(err => { console.error(err); process.exitCode = 1; });
