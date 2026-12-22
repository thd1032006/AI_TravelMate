'use strict';

const fs = require('fs');
const path = require('path');
const { openLocalDatabase } = require('../database/db');
const {
  TOURISM_TYPES,
  TOURISM_TYPE_MAP,
  stripAccents,
  normalizeTourismTypesList
} = require('../database/tourism-types-config');
const { inferFormerProvince } = require('./import-admin-2025');

const DETAILS_PATH = path.join(__dirname, '..', 'database', 'province-details-2026.json');

const FESTIVAL_FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80',
  'https://images.unsplash.com/photo-1548013146-72479768bada?w=700&q=80',
  'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80',
  'https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80',
  'https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80'
];

function normName(s) {
  return stripAccents(s)
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenSet(s) {
  const stop = new Set(['khu', 'du', 'lich', 'quoc', 'gia', 'di', 'tich', 'lich', 'su', 'dac', 'biet', 'va', 'tai', 'cua', 'o', 'tinh', 'thanh', 'pho', 'trung', 'tam', 'vuon', 'ho', 'nui', 'dao', 'chua', 'den', 'lang', 'bao', 'tang']);
  const tokens = normName(s).split(' ').filter((w) => w.length >= 2 && !stop.has(w));
  return new Set(tokens.length ? tokens : normName(s).split(' ').filter(Boolean));
}

function nameMatchScore(a, b) {
  const na = normName(a);
  const nb = normName(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1.0;

  // Check split sub-phrases separated by comma, " và ", " – ", " - "
  const partsA = String(a || '').split(/,|\svà\s|\s–\s|\s-\s/i).map(normName).filter((x) => x.length >= 3);
  const partsB = String(b || '').split(/,|\svà\s|\s–\s|\s-\s/i).map(normName).filter((x) => x.length >= 3);
  for (const pa of partsA) {
    if (pa === nb || partsB.includes(pa)) return 0.92;
  }

  if (na.length >= 6 && nb.includes(na)) return 0.88;
  if (nb.length >= 6 && na.includes(nb)) return 0.88;

  const ta = tokenSet(a);
  const tb = tokenSet(b);
  if (!ta.size || !tb.size) return 0;
  let inter = 0;
  for (const w of ta) {
    if (tb.has(w)) inter++;
  }
  return (2 * inter) / (ta.size + tb.size);
}

/**
 * Check if existing text carries significant info NOT already covered by richer text.
 * Never truncates; appends unique paragraphs/details so nothing is lost.
 */
function mergeProseLossless(existingText, newParagraphs) {
  const existingParas = String(existingText || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const out = [...existingParas];
  const existingNorms = existingParas.map(normName);

  for (const p of newParagraphs) {
    const trimmed = String(p || '').trim();
    if (!trimmed) continue;
    const np = normName(trimmed);
    const alreadyExact = existingNorms.some((en) => en === np || (en.length > 40 && np.includes(en) && np.length < en.length * 1.15));
    if (!alreadyExact) {
      out.push(trimmed);
      existingNorms.push(np);
    }
  }
  return out.join('\n\n');
}

function mergeDescriptionsLossless(existingDesc, richDocDesc) {
  const ex = String(existingDesc || '').trim();
  const doc = String(richDocDesc || '').trim();
  if (!doc) return ex;
  if (!ex) return doc;

  const docNorm = normName(doc);
  const exNorm = normName(ex);
  if (docNorm === exNorm || docNorm.includes(exNorm)) return doc;

  const docWords = new Set(docNorm.split(' ').filter((w) => w.length >= 3));
  const exWords = exNorm.split(' ').filter((w) => w.length >= 3);
  const novelCount = exWords.filter((w) => !docWords.has(w)).length;
  const novelRatio = exWords.length ? novelCount / exWords.length : 0;

  if (novelCount >= 5 && novelRatio >= 0.35) {
    // Check if already combined in prior idempotent run
    if (docNorm.includes(exNorm) || exNorm.includes(docNorm)) {
      return ex.length >= doc.length ? ex : doc;
    }
    return `${doc}\n\n${ex}`;
  }
  return doc;
}

function mergeNamedItemLists(existingItems, docxItems, { defaultImagePool = null } = {}) {
  const exList = Array.isArray(existingItems) ? existingItems : [];
  const docList = Array.isArray(docxItems) ? docxItems : [];
  const usedExIdx = new Set();
  const merged = [];

  for (let i = 0; i < docList.length; i++) {
    const dItem = docList[i];
    let bestIdx = -1;
    let bestScore = 0;
    exList.forEach((ex, idx) => {
      if (usedExIdx.has(idx)) return;
      const sc = nameMatchScore(dItem.name, ex?.name);
      if (sc > bestScore) {
        bestScore = sc;
        bestIdx = idx;
      }
    });

    const match = bestScore >= 0.7 ? exList[bestIdx] : null;
    if (match) usedExIdx.add(bestIdx);

    const outItem = {
      name: dItem.name,
      desc: mergeDescriptionsLossless(match?.desc, dItem.desc)
    };
    if (dItem.group) outItem.group = dItem.group;
    else if (match?.group) outItem.group = match.group;

    if (match?.image) outItem.image = match.image;
    else if (defaultImagePool && defaultImagePool.length) {
      outItem.image = defaultImagePool[i % defaultImagePool.length];
    }
    merged.push(outItem);
  }

  // Keep unique existing items that were NOT replaced
  exList.forEach((ex, idx) => {
    if (usedExIdx.has(idx) || !ex?.name) return;
    const clone = { ...ex };
    if (!clone.image && defaultImagePool && defaultImagePool.length) {
      clone.image = defaultImagePool[idx % defaultImagePool.length];
    }
    merged.push(clone);
  });

  return merged;
}

/**
 * Infer Tourism Type codes from an attraction's name/desc/category/tags when explicit types aren't provided.
 */
function inferTourismTypesForPlace(item, fallbackCodes = []) {
  const existing = normalizeTourismTypesList(item?.tourismTypes || item?.tourism_types);
  if (existing.length) return existing;

  const text = stripAccents([
    item?.name,
    item?.desc || item?.description,
    item?.category,
    Array.isArray(item?.tags) ? item.tags.join(' ') : ''
  ].filter(Boolean).join(' '));

  const matched = [];
  const rules = [
    ['SPI', /\b(chua|den|mieu|phu|thien vien|nha tho|thanh that|thanh dia|phat|tien su|linh tu|hanh huong|tam linh|tin nguong)\b/],
    ['CRA', /\b(lang nghe|lang gom|lang lua|det tho cam|non la|duc dong|tranh dan gian|trai nghiem nghe|thu cong|gom su|cham bac|banh chung|banh dau|nhang tram)\b/],
    ['SEA', /\b(bien|vinh|dao|quan dao|bai tam|hai dao|san ho|ban dao|cua bien|hon|co to|cat ba|ly son|phu quoc|con dao|nha trang|mui ne|quy nhon)\b/],
    ['MOU', /\b(nui|deo|dinh|cao nguyen|ruong bac thang|san may|fansipan|ta xua|moc chau|da lat|sa pa|sapa|ham rong|ba vi|mau son|tam dao|tay thien|pu luong|ba den)\b/],
    ['ECO', /\b(vuon quoc gia|hang|dong|thac|khu bao ton|rung|sinh thai|kham pha|ho ba be|thang hen|suoi|ghenh|trekking|vuon chim|rung tram|rung ngap man|vuon thu)\b/],
    ['RIV', /\b(song|cho noi|miet vuon|kenh|rach|dam pha|tam giang|thuyen|cu lao|vuon cay an trai|ben ninh kieu|ben do|ho thuy dien|thuy tich)\b/],
    ['URB', /\b(pho di bo|cho dem|quang truong|cong vien|vinwonders|sun world|vinpearl|khu vui choi|trung tam thuong mai|ga tau|ca phe|nha hat|cau vang|cau rong|trung tam thanh pho)\b/],
    ['HER', /\b(di tich|bao tang|dinh doc lap|lang bac|hoang thanh|co do|thanh nha ho|pho co|nha co|nha tu|chien truong|dia dao|dia danh|van hoa|di san|tuong dai|buu dien|ben nha rong|van mieu|quoc tu giam|ky dai|cua khau|cot co)\b/]
  ];

  for (const [code, regex] of rules) {
    if (regex.test(text)) matched.push(code);
  }
  if (!matched.length && Array.isArray(fallbackCodes) && fallbackCodes.length) {
    matched.push(fallbackCodes[0]);
  }
  if (!matched.length) matched.push('HER');
  return matched;
}

async function importProvinceDetails2026(db) {
  if (!fs.existsSync(DETAILS_PATH)) {
    throw new Error(`Missing ${DETAILS_PATH}`);
  }
  const detailsByName = JSON.parse(fs.readFileSync(DETAILS_PATH, 'utf8'));

  // Build lookup map of old_code <-> former_name for current destination
  const adminMappings = await db.all('SELECT old_code, former_name, current_destination_id FROM admin_unit_mappings');
  const findFormerCode = (destId, formerName) => {
    if (!formerName) return null;
    const nf = normName(formerName.replace(/^(Tỉnh|Thành phố|TP\.?)\s+/i, ''));
    const row = adminMappings.find((m) =>
      Number(m.current_destination_id) === Number(destId) && normName(m.former_name) === nf
    );
    return row ? row.old_code : null;
  };

  const activeUserNames = new Set(
    (await db.all('SELECT name FROM users WHERE is_active = 1'))
      .map((u) => String(u.name || '').trim().toLowerCase())
      .filter(Boolean)
  );
  const virtualAuthors = new Set(['ban biên tập du lịch', 'travel blogger', 'travel editor']);

  const dests = await db.all('SELECT * FROM destinations WHERE is_active = 1 ORDER BY id');
  const updateDestStmt = `
    UPDATE destinations
    SET sections = ?, cuisine = ?, attractions = ?, articles = ?, category = '', tourism_types = ?, updated_at = datetime('now','localtime')
    WHERE id = ?
  `;
  const deleteDestTypesStmt = 'DELETE FROM destination_tourism_types WHERE destination_id = ?';
  const insertDestTypeStmt = `
    INSERT INTO destination_tourism_types (destination_id, tourism_type_code, priority, notes)
    VALUES (?, ?, ?, ?)
  `;

  const updatePlaceStmt = `
    UPDATE candidate_places
    SET description = COALESCE(?, description),
        tourism_types_json = ?,
        tags = ?,
        aliases = ?,
        updated_at = datetime('now','localtime')
    WHERE place_id = ?
  `;

  const insertNewPlaceStmt = `
    INSERT INTO candidate_places (
      place_id, name, destination_id, destination_name, category,
      lat, lng, address, avg_cost_vnd, avg_duration_min,
      tags, rating, image_url, description, aliases,
      former_province, former_province_code, coord_status,
      source_name, checked_at, record_origin, tourism_url, tourism_types_json, is_active
    ) VALUES (
      @place_id, @name, @destination_id, @destination_name, @category,
      NULL, NULL, @address, 0, 90,
      @tags, 4.6, @image_url, @description, @aliases,
      @former_province, @former_province_code, 'missing',
      'Province Details 2026', date('now','localtime'), 'added_2026', @tourism_url, @tourism_types_json, 1
    )
    ON CONFLICT(place_id) DO UPDATE SET
      description = excluded.description,
      tourism_types_json = excluded.tourism_types_json,
      tags = excluded.tags,
      aliases = excluded.aliases,
      is_active = 1,
      updated_at = datetime('now','localtime')
  `;

  let updatedProvinces = 0;
  let enrichedAttractions = 0;
  let taggedPlaces = 0;
  let addedCandidatePlaces = 0;

  await db.transaction(async () => {
    for (const dest of dests) {
      let sections = {};
      try { sections = JSON.parse(dest.sections || '{}'); } catch { sections = {}; }
      let dbAtts = [];
      try { dbAtts = JSON.parse(dest.attractions || '[]'); } catch { dbAtts = []; }
      let dbCuisine = [];
      try { dbCuisine = JSON.parse(dest.cuisine || '[]'); } catch { dbCuisine = []; }
      let existingDestTypes = [];
      try { existingDestTypes = JSON.parse(dest.tourism_types || '[]'); } catch { existingDestTypes = []; }
      const fallbackTypeCodes = existingDestTypes.map((t) => t.code).filter(Boolean);

      const cpRows = await db.all('SELECT * FROM candidate_places WHERE destination_id = ? AND is_active = 1', dest.id);

      const detail = detailsByName[dest.name] || Object.values(detailsByName).find((d) => Number(d.destinationId) === Number(dest.id));

      if (detail) {
        updatedProvinces++;

        // 1. Merge Sections cleanly without summarizing; replace old short weather prose on updated 23 provinces
        sections.culture = mergeProseLossless(sections.culture, detail.cultureParagraphs);
        sections.craftVillages = mergeNamedItemLists(sections.craftVillages, detail.craftVillages);
        sections.weather = detail.weatherParagraphs.map((p) => String(p || '').trim()).filter(Boolean).join('\n\n');

        if (detail.cuisineIntro) {
          sections.cuisineIntro = detail.cuisineIntro;
        }
        const seedCuisine = Array.isArray(sections.cuisine) && sections.cuisine.length ? sections.cuisine : dbCuisine;
        const mergedCuisine = mergeNamedItemLists(seedCuisine, detail.cuisine).map((c) => ({
          ...c,
          group: c.group || 'Món ăn tiêu biểu'
        }));
        sections.cuisine = mergedCuisine;
        dbCuisine = mergedCuisine;

        sections.festivals = mergeNamedItemLists(sections.festivals, detail.festivals, {
          defaultImagePool: FESTIVAL_FALLBACK_IMAGES
        });

        // 2. Merge Attractions (keeping existing photos, addresses, prices, coordinates, plus adding new)
        const usedDbAttIdx = new Set();
        const mergedAttractions = [];

        for (let i = 0; i < detail.attractions.length; i++) {
          const dAtt = detail.attractions[i];

          // Find best match among dbAtts
          let bestAttIdx = -1;
          let bestAttScore = 0;
          dbAtts.forEach((a, idx) => {
            const sc = nameMatchScore(dAtt.name, a?.name);
            if (sc > bestAttScore) {
              bestAttScore = sc;
              bestAttIdx = idx;
            }
          });
          const matchedAtt = bestAttScore >= 0.7 ? dbAtts[bestAttIdx] : null;
          if (matchedAtt) usedDbAttIdx.add(bestAttIdx);

          // Find matching candidate_places row(s)
          const matchedCps = cpRows.filter((cp) => {
            if (String(cp.place_id).includes(':cui:')) return false;
            return nameMatchScore(dAtt.name, cp.name) >= 0.72;
          });
          const primaryCp = matchedCps[0] || null;

          const attImage = matchedAtt?.image || primaryCp?.image_url || dest.image_url || dest.banner_url;
          const attAddr = matchedAtt?.address || primaryCp?.address || `${dAtt.name}, ${dest.official_name || dest.name}`;
          const attPrice = matchedAtt?.price || 'Tham quan tự do / Vé theo quy định ban quản lý';
          const attFormer = matchedAtt?.formerProvince || primaryCp?.former_province || inferFormerProvince(dest.id, dAtt.name, attAddr, dAtt.desc);

          const outAtt = {
            name: dAtt.name,
            address: attAddr,
            price: attPrice,
            image: attImage,
            desc: mergeDescriptionsLossless(matchedAtt?.desc, dAtt.desc),
            tourismTypes: [...dAtt.tourismTypes]
          };
          if (attFormer) outAtt.formerProvince = attFormer;
          if (matchedAtt?.lat != null && matchedAtt?.lng != null) {
            outAtt.lat = matchedAtt.lat;
            outAtt.lng = matchedAtt.lng;
          } else if (primaryCp?.lat != null && primaryCp?.lng != null) {
            outAtt.lat = primaryCp.lat;
            outAtt.lng = primaryCp.lng;
          }
          if (primaryCp?.place_id) outAtt.placeId = primaryCp.place_id;

          mergedAttractions.push(outAtt);
          enrichedAttractions++;

          // Sync to candidate_places
          if (matchedCps.length > 0) {
            for (const cp of matchedCps) {
              let cpTypes = normalizeTourismTypesList(cp.tourism_types_json);
              const unionTypes = [...new Set([...dAtt.tourismTypes, ...cpTypes])];
              let tags = [];
              try { tags = JSON.parse(cp.tags || '[]'); } catch { tags = []; }
              const typeNames = unionTypes.map((c) => TOURISM_TYPE_MAP.get(c)?.name).filter(Boolean);
              const mergedTags = [...new Set([...tags, ...unionTypes, ...typeNames])];

              let aliases = [];
              try { aliases = JSON.parse(cp.aliases || '[]'); } catch { aliases = []; }
              const mergedAliases = [...new Set([...aliases, cp.name, dAtt.name, normName(dAtt.name)])];

              const newDesc = mergeDescriptionsLossless(cp.description, dAtt.desc);
              await db.run(updatePlaceStmt, newDesc, JSON.stringify(unionTypes), JSON.stringify(mergedTags), JSON.stringify(mergedAliases), cp.place_id);
              cp._tagged2026 = true;
              taggedPlaces++;
            }
          } else {
            const slug = normName(dAtt.name).replace(/\s+/g, '-').slice(0, 48) || `item-${i + 1}`;
            const placeId = `poi:${dest.id}:att26:${slug}`;
            const formerName = attFormer || null;
            const formerCode = findFormerCode(dest.id, formerName);
            const typeNames = dAtt.tourismTypes.map((c) => TOURISM_TYPE_MAP.get(c)?.name).filter(Boolean);
            const tags = [...new Set(['tham quan', dest.name.toLowerCase(), (formerName || '').toLowerCase(), ...dAtt.tourismTypes, ...typeNames].filter(Boolean))];
            const aliases = [...new Set([dAtt.name, normName(dAtt.name), formerName ? `${dAtt.name} (${formerName})` : ''].filter(Boolean))];
            const category = dAtt.tourismTypes.some((c) => ['ECO', 'MOU', 'SEA', 'RIV'].includes(c)) ? 'thien_nhien'
              : (dAtt.tourismTypes.some((c) => ['URB'].includes(c)) ? 'vui_choi' : 'tham_quan');

            await db.run(insertNewPlaceStmt, {
              place_id: placeId,
              name: dAtt.name,
              destination_id: dest.id,
              destination_name: dest.name,
              category,
              address: attAddr,
              tags: JSON.stringify(tags),
              image_url: attImage,
              description: dAtt.desc,
              aliases: JSON.stringify(aliases),
              former_province: formerName,
              former_province_code: formerCode,
              tourism_url: `/destination-detail.html?id=${dest.id}`,
              tourism_types_json: JSON.stringify(dAtt.tourismTypes)
            });
            outAtt.placeId = placeId;
            addedCandidatePlaces++;
          }
        }

        // Preserve any unmatched existing attractions in DB too!
        dbAtts.forEach((a, idx) => {
          if (usedDbAttIdx.has(idx) || !a?.name) return;
          const inferredTypes = inferTourismTypesForPlace(a, fallbackTypeCodes);
          mergedAttractions.push({
            ...a,
            tourismTypes: inferredTypes
          });
        });

        dbAtts = mergedAttractions;
      } else {
        // Remaining 11 provinces: infer exact tourismTypes for every attraction
        dbAtts = dbAtts.map((a) => ({
          ...a,
          tourismTypes: inferTourismTypesForPlace(a, fallbackTypeCodes)
        }));
      }

      // Ensure ALL active non-cuisine candidate_places for this dest have tourism_types_json populated
      const latestCpRows = await db.all('SELECT * FROM candidate_places WHERE destination_id = ? AND is_active = 1', dest.id);
      for (const cp of latestCpRows) {
        if (cp._tagged2026) continue;
        const currentJson = normalizeTourismTypesList(cp.tourism_types_json);
        if (currentJson.length > 0) continue;

        const matchingAtt = dbAtts.find((a) => (a.placeId && a.placeId === cp.place_id) || nameMatchScore(a.name, cp.name) >= 0.72);
        const types = matchingAtt?.tourismTypes?.length
          ? matchingAtt.tourismTypes
          : inferTourismTypesForPlace(cp, fallbackTypeCodes);

        let tags = [];
        try { tags = JSON.parse(cp.tags || '[]'); } catch { tags = []; }
        const typeNames = types.map((c) => TOURISM_TYPE_MAP.get(c)?.name).filter(Boolean);
        const mergedTags = [...new Set([...tags, ...types, ...typeNames])];
        let aliases = [];
        try { aliases = JSON.parse(cp.aliases || '[]'); } catch { aliases = []; }

        await db.run(updatePlaceStmt, null, JSON.stringify(types), JSON.stringify(mergedTags), JSON.stringify(aliases), cp.place_id);
        taggedPlaces++;
      }

      // 3. Rebuild Province-level tourism_types & destination_tourism_types from the union of attraction types + prior notes
      const existingNotes = new Map();
      (await db.all('SELECT tourism_type_code, priority, notes FROM destination_tourism_types WHERE destination_id = ?', dest.id))
        .forEach((r) => existingNotes.set(r.tourism_type_code, r));

      const typeFreq = new Map();
      for (const att of dbAtts) {
        for (const c of (att.tourismTypes || [])) {
          typeFreq.set(c, (typeFreq.get(c) || 0) + 1);
        }
      }
      // Also retain any existing province code so none are silently lost
      for (const oldT of existingDestTypes) {
        if (oldT.code && TOURISM_TYPE_MAP.has(oldT.code) && !typeFreq.has(oldT.code)) {
          typeFreq.set(oldT.code, 1);
        }
      }

      const sortedCodes = [...typeFreq.entries()]
        .sort((a, b) => {
          const priA = existingNotes.get(a[0])?.priority || 9;
          const priB = existingNotes.get(b[0])?.priority || 9;
          if (b[1] !== a[1]) return b[1] - a[1];
          return priA - priB;
        })
        .map(([code]) => code);

      await db.run(deleteDestTypesStmt, dest.id);
      const rebuiltDestTypes = await Promise.all(sortedCodes.map(async (code, idx) => {
        const meta = TOURISM_TYPE_MAP.get(code);
        const old = existingNotes.get(code);
        const priority = (idx < 3 || old?.priority === 1) ? 1 : 2;
        await db.run(insertDestTypeStmt, dest.id, code, priority, old?.notes || null);
        return {
          code: meta.code,
          name: meta.name,
          icon: meta.icon,
          priority
        };
      }));

      // Keep only genuine articles written by real active users on the system
      let dbArticles = [];
      try { dbArticles = JSON.parse(dest.articles || '[]'); } catch { dbArticles = []; }
      const realArticles = dbArticles.filter((art) => {
        if (!art) return false;
        const author = String(art.author || '').trim().toLowerCase();
        if (!author || virtualAuthors.has(author)) return false;
        return activeUserNames.has(author);
      });

      await db.run(updateDestStmt,
        JSON.stringify(sections),
        JSON.stringify(dbCuisine),
        JSON.stringify(dbAtts),
        JSON.stringify(realArticles),
        JSON.stringify(rebuiltDestTypes),
        dest.id
      );
    }
  })();

  return {
    updatedProvinces,
    enrichedAttractions,
    taggedPlaces,
    addedCandidatePlaces
  };
}

module.exports = {
  importProvinceDetails2026,
  inferTourismTypesForPlace
};

async function main() {
  const dbPath = process.env.TRAVEL_TRIP_DB_PATH
    ? path.resolve(process.env.TRAVEL_TRIP_DB_PATH)
    : path.join(__dirname, '..', 'database', 'travelmate.db');
  const db = openLocalDatabase(dbPath);
  await db.pragma('journal_mode = WAL');
  await db.pragma('foreign_keys = ON');
  await require('../database/migrate-tourism-types-2026').migrateTourismTypes2026(db);
  const res = await importProvinceDetails2026(db);
  console.log('✅ Import 2026 completed:', res);
  db.close();
}

if (require.main === module) main().catch(err => { console.error(err); process.exitCode = 1; });
