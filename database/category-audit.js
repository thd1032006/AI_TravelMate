'use strict';
/**
 * database/category-audit.js
 * Deterministic place category & entity-type classifier + former_province_code resolver.
 * Prevents misclassifications such as Đền Kiếp Bạc, Đảo Cò Chi Lăng Nam, Bảo tàng,
 * Chùa, Bãi biển, Vườn quốc gia being labelled 'nghi_ngoi'.
 */

const { ADMIN_UNITS_34, normalizeAdminText, stripAdminPrefix } = require('./vietnam-admin-2025');

const GENUINE_STAY_RE = /\b(resort|khach san|hotel|homestay|villa|nghi duong|khu nghi duong|suoi khoang nong|suoi khoang|mineral spring|hot spring|lodge|farmstay|glamping)\b/i;
const FOOD_RE = /\b(thuong thuc|quan an|nha hang|cho dem|am thuc|banh da cua|banh dau xanh|banh gai|pho |bun |mi quang|com tam|hai san|lau |nuong |dac san)\b/i;
const CAFE_RE = /\b(ca phe|coffee|cafe|sky lounge|rooftop|tra dao|tiem tra)\b/i;
const AMUSEMENT_RE = /\b(sun world|vinwonders|vinpearl|cap treo|cong vien giai tri|ba na hills|thac datanla|dai nam|suoi tien|dam sen|cong vien nuoc)\b/i;
const ECO_RE = /\b(vuon quoc gia|khu bao ton|sinh thai|dao co|rung ngap man|rung tram|lung ngoc hoang|trang chim|tram chim|bu gia map|pu luong|cuc phuong|cat tien|ba be|nui chua|u minh|xuan thuy|can gio|thac |hang |dong |ho |suoi |deo |dinh |nui |vinh |dao |quan dao|bai bien|bai tam|bai sao|bien )\b/i;
const SIGHTSEEING_RE = /\b(den |chua |dinh |mieu |thien vien|nha tho|bao tang|khu di tich|di tich|lang |thanh |pho co|cau |ben tau|nha tu|so chi huy|cot co|cot moc|nha hat|ga |thap |cho |quan the|danh thang|ban |lang nghe|lang gom|khu du lich|bai bien|bai sao|dao |quan dao|vinh |vuon quoc gia|ho |nui |deo |thac |hang |dong |suoi )\b/i;
const COMPLEX_RE = /\b(quan the|khu danh thang|khu di tich quoc gia dac biet|khu du lich quoc gia)\b/i;
const TRANSIT_RE = /\b(san bay|ben pha|ben tau cao toc|cang hang khong|ga tau|ben xe)\b/i;

/**
 * Resolve exact 2-digit old province code (string with leading zero preserved, e.g. '01', '30', '31')
 * from (destinationId, formerProvinceName).
 * Never guesses when formerProvinceName is missing on a merged province!
 */
function resolveFormerProvinceCode(destinationId, formerProvince) {
  const unit = ADMIN_UNITS_34.find(u => u.destinationId === Number(destinationId));
  if (!unit) return null;
  if (!unit.merged || unit.formerUnits.length === 1) {
    return unit.formerUnits[0]?.oldCode || unit.adminCode;
  }
  if (!formerProvince) return null;
  const target = stripAdminPrefix(formerProvince);
  if (!target) return null;
  const match = unit.formerUnits.find(f =>
    stripAdminPrefix(f.name) === target ||
    stripAdminPrefix(f.officialName) === target ||
    f.oldCode === String(formerProvince).trim().padStart(2, '0')
  );
  return match ? match.oldCode : null;
}

/**
 * Classify a candidate_place cleanly and deterministically.
 * Returns { category, entityType, isEco, extraTags }.
 */
function classifyPlace(place = {}) {
  const placeId = String(place.place_id || place.id || '');
  const name = String(place.name || '').trim();
  const desc = String(place.description || '').trim();
  const rawCat = String(place.category || 'tham_quan').trim();
  const normName = normalizeAdminText(name);
  const normFull = normalizeAdminText(`${name} ${desc}`);

  if (placeId.includes(':cui:') || /^thuong thuc\s+/i.test(normName)) {
    return {
      category: 'an_uong',
      entityType: 'specialty',
      isEco: false,
      extraTags: ['đặc sản', 'ẩm thực']
    };
  }

  const isEco = ECO_RE.test(` ${normName} `) || /\b(khu bao ton|vuon quoc gia|du lich sinh thai|dao co|he sinh thai)\b/.test(normFull);
  const isGenuineStay = GENUINE_STAY_RE.test(` ${normName} `);
  const isCafe = CAFE_RE.test(` ${normName} `);
  const isAmusement = AMUSEMENT_RE.test(` ${normName} `);
  const isTransit = TRANSIT_RE.test(` ${normName} `);
  const isComplex = COMPLEX_RE.test(` ${normName} `);
  const isSightseeing = SIGHTSEEING_RE.test(` ${normName} `);

  let category = rawCat || 'tham_quan';
  if (rawCat === 'nghi_ngoi') {
    if (isGenuineStay) {
      category = 'nghi_ngoi';
    } else if (isAmusement) {
      category = 'vui_choi';
    } else if (isCafe) {
      category = 'ca_phe';
    } else if (isSightseeing || isEco) {
      category = 'tham_quan';
    } else {
      category = 'tham_quan';
    }
  } else if (!['tham_quan', 'an_uong', 'ca_phe', 'vui_choi', 'nghi_ngoi', 'mua_sam', 'thu_gian', 'khac'].includes(rawCat)) {
    category = isCafe ? 'ca_phe' : (FOOD_RE.test(` ${normName} `) ? 'an_uong' : 'tham_quan');
  }

  let entityType = 'attraction';
  if (category === 'an_uong' || category === 'ca_phe') {
    entityType = 'venue';
  } else if (isTransit && !/ga hai phong/.test(normName)) {
    entityType = 'transit_hub';
  } else if (isComplex) {
    entityType = 'complex';
  } else if (isEco) {
    entityType = 'eco';
  }

  const extraTags = [];
  if (isEco) extraTags.push('sinh thái', 'thiên nhiên');
  if (/\b(den |chua |dinh |mieu |thien vien|nha tho|di tich|bao tang|pho co|lang gom|lang nghe)\b/.test(` ${normName} `)) {
    extraTags.push('văn hóa', 'di sản');
  }
  if (/\b(bao tang|nha hat|nha tho|chua |den |lang gom|cho |thu vien|trien lam)\b/.test(` ${normName} `)) {
    extraTags.push('trong nhà');
  }

  return { category, entityType, isEco, extraTags };
}

/**
 * Known parent-complex to sub-attraction relationships to prevent double-counting visit duration.
 */
const COMPLEX_RELATIONS = [
  {
    destinationId: 12,
    parentNameNorm: 'quan the con son kiep bac',
    childNamesNorm: ['khu di tich con son', 'den kiep bac', 'chua con son']
  },
  {
    destinationId: 12,
    parentNameNorm: 'quan dao cat ba',
    childNamesNorm: ['dao cat ba', 'vuon quoc gia cat ba', 'vinh lan ha', 'lang chai cai beo', 'dao khi']
  },
  {
    destinationId: 14,
    parentNameNorm: 'quan the danh thang trang an',
    childNamesNorm: ['trang an', 'tam coc bich dong', 'co do hoa lu', 'chua bai dinh']
  },
  {
    destinationId: 19,
    parentNameNorm: 'quan the di tich co do hue',
    childNamesNorm: ['dai noi hue', 'lang tu duc', 'lang khai dinh', 'lang minh mang', 'chua thien mu']
  }
];

function auditAndNormalizeCandidatePlaces(db) {
  const rows = db.prepare('SELECT place_id, name, destination_id, category, former_province, former_province_code, description, tags, entity_type, parent_place_id, locked_fields_json FROM candidate_places').all();
  const updateStmt = db.prepare(`
    UPDATE candidate_places
    SET category = @category,
        entity_type = @entity_type,
        former_province_code = COALESCE(@former_province_code, former_province_code),
        tags = @tags,
        updated_at = datetime('now','localtime')
    WHERE place_id = @place_id
  `);

  let fixedCategories = 0;
  let filledCodes = 0;

  db.transaction(() => {
    for (const row of rows) {
      let locked = [];
      try { locked = JSON.parse(row.locked_fields_json || '[]'); } catch {}
      const lockedSet = new Set(Array.isArray(locked) ? locked : []);

      const classified = classifyPlace(row);
      const nextCategory = lockedSet.has('category') ? row.category : classified.category;
      if (nextCategory !== row.category) fixedCategories++;

      const code = row.former_province_code || resolveFormerProvinceCode(row.destination_id, row.former_province);
      if (code && code !== row.former_province_code) filledCodes++;

      let tags = [];
      try { tags = JSON.parse(row.tags || '[]'); } catch {}
      if (!Array.isArray(tags)) tags = [];
      const mergedTags = [...new Set([...tags, ...classified.extraTags])];

      updateStmt.run({
        place_id: row.place_id,
        category: nextCategory,
        entity_type: row.entity_type && row.entity_type !== 'attraction' ? row.entity_type : classified.entityType,
        former_province_code: code,
        tags: JSON.stringify(mergedTags)
      });
    }

    // Link known complex -> sub_attraction relationships
    const byDestNorm = new Map();
    for (const row of rows) {
      byDestNorm.set(`${row.destination_id}:${normalizeAdminText(row.name)}`, row.place_id);
    }
    const setParent = db.prepare("UPDATE candidate_places SET parent_place_id = ?, entity_type = 'sub_attraction' WHERE place_id = ? AND (parent_place_id IS NULL OR parent_place_id = '')");
    const setComplex = db.prepare("UPDATE candidate_places SET entity_type = 'complex' WHERE place_id = ?");
    for (const rel of COMPLEX_RELATIONS) {
      const parentId = byDestNorm.get(`${rel.destinationId}:${rel.parentNameNorm}`);
      if (!parentId) continue;
      setComplex.run(parentId);
      for (const childNorm of rel.childNamesNorm) {
        const childId = byDestNorm.get(`${rel.destinationId}:${childNorm}`);
        if (childId && childId !== parentId) {
          setParent.run(parentId, childId);
        }
      }
    }
  })();

  return { totalScanned: rows.length, fixedCategories, filledCodes };
}

module.exports = {
  resolveFormerProvinceCode,
  classifyPlace,
  auditAndNormalizeCandidatePlaces,
  COMPLEX_RELATIONS
};

