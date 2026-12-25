'use strict';
/**
 * Travel Trip - API Route: Destinations (34 tỉnh/thành sau sắp xếp 2025)
 */

const express = require('express');
const router = express.Router();
const { publicPoint } = require('../../backend/services/coordinate-review');
const { getDb } = require('../../database/db');
const { culinaryIndex, getSearchIndex, invalidateOnCatalogWrite } = require('../../backend/services/search-index');
router.use(invalidateOnCatalogWrite);
const { authMiddleware } = require('./auth.db');
const { optionalAuth } = require('../../backend/middleware/auth.middleware');
const { approvedSql, tableHasColumn } = require('../../backend/services/moderation-columns');
const {
  ADMIN_REFORM_META,
  ADMIN_UNITS_34,
  normalizeAdminText,
  resolveAdminUnit,
  getUnitByDestinationId,
  formatFormerAreaNote
} = require('../../database/vietnam-admin-2025');
const { syncDestinationAttractionsToCandidatePlaces } = require('../../scripts/import-admin-2025');
const { TOURISM_TYPE_CODES, TOURISM_TYPE_MAP, normalizeTourismTypeCode } = require('../../database/tourism-types-config');

const VIRTUAL_ARTICLE_AUTHORS = new Set(['ban biên tập du lịch', 'travel blogger', 'travel editor']);

function parseJsonSafe(raw, fallback) {
  try {
    const parsed = JSON.parse(raw);
    return parsed == null ? fallback : parsed;
  } catch {
    return fallback;
  }
}

function hydrateDestination(d) {
  const unit = getUnitByDestinationId(d.id);
  const formerProvinces = parseJsonSafe(d.former_provinces, unit ? unit.formerUnits.map(f => f.name) : []);
  const adminSource = parseJsonSafe(d.admin_source, ADMIN_REFORM_META);
  return {
    ...d,
    admin_code: d.admin_code || unit?.adminCode || null,
    map_code: d.map_code || unit?.mapCode || null,
    official_name: d.official_name || unit?.officialName || d.name,
    former_provinces: formerProvinces,
    formerProvinces,
    admin_source: adminSource,
    is_merged: unit ? unit.merged : formerProvinces.length > 1,
    highlights: parseJsonSafe(d.highlights, []),
    cuisine: parseJsonSafe(d.cuisine, []),
    attractions: parseJsonSafe(d.attractions, []),
    articles: parseJsonSafe(d.articles, []),
    tourism_types: parseJsonSafe(d.tourism_types, []).map(t => {
      const code = normalizeTourismTypeCode(t) || t.code;
      const canonical = code ? TOURISM_TYPE_MAP.get(code) : null;
      return canonical ? { ...t, code: canonical.code, name: canonical.name, icon: canonical.icon } : t;
    }),
    priceFrom: d.price_from,
    imageUrl: d.image_url,
    travelTips: d.travel_tips,
    reviewCount: d.review_count
  };
}

// ── GET /api/destinations/admin-units ────────────────────────
router.get('/admin-units', (req, res) => {
  return res.json({
    success: true,
    meta: ADMIN_REFORM_META,
    total: ADMIN_UNITS_34.length,
    data: ADMIN_UNITS_34
  });
});

// ── GET /api/destinations/tourism-types ─────────────────────
router.get('/tourism-types', async (req, res) => {
  try {
    const db = getDb();
    const types = await db.all('SELECT * FROM tourism_types ORDER BY id ASC');
    return res.json({ success: true, data: types });
  } catch (err) {
    console.error('Tourism types error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── GET /api/destinations/hero-slides ───────────────────────
const LOCAL_HERO_SLIDES = [
  {
    image: '/images/hero/ha-long.jpg',
    title: 'Vịnh Hạ Long',
    location: 'Quảng Ninh · Di sản Thiên nhiên Thế giới',
    province: 'Quảng Ninh',
    alt: 'Khung cảnh Vịnh Hạ Long hùng vĩ với những đảo đá vôi trên mặt nước xanh ngọc',
    attribution: 'Travel Trip Curated'
  },
  {
    image: '/images/hero/hoi-an.jpg',
    title: 'Phố Cổ Hội An',
    location: 'Đà Nẵng (Quảng Nam cũ) · Di sản Văn hóa lung linh',
    province: 'Đà Nẵng',
    alt: 'Phố cổ Hội An rực rỡ sắc đèn lồng bên dòng sông Hoài về đêm',
    attribution: 'Travel Trip Curated'
  },
  {
    image: '/images/hero/da-lat.jpg',
    title: 'Đà Lạt Mộng Mơ',
    location: 'Lâm Đồng · Thành phố ngàn hoa trong sương',
    province: 'Lâm Đồng',
    alt: 'Thành phố Đà Lạt mờ sương sớm giữa rừng thông xanh mát',
    attribution: 'Travel Trip Curated'
  },
  {
    image: '/images/hero/phu-quoc.jpg',
    title: 'Đảo Ngọc Phú Quốc',
    location: 'An Giang (Kiên Giang cũ) · Thiên đường biển xanh',
    province: 'An Giang',
    alt: 'Bãi biển trong xanh cát trắng mịn tại đảo Phú Quốc',
    attribution: 'Travel Trip Curated'
  },
  {
    image: '/images/hero/bac-ninh.jpg',
    title: 'Vùng Đất Kinh Bắc',
    location: 'Bắc Ninh · Di sản Quan họ và Chùa cổ trăm năm',
    province: 'Bắc Ninh',
    alt: 'Kiến trúc chùa cổ truyền thống thanh bình vùng Kinh Bắc Bắc Ninh',
    attribution: 'Travel Trip Curated'
  }
];

function isValidHeroImageUrl(raw) {
  const url = String(raw || '').trim();
  if (!url) return false;
  if (/placeholder|no-image|default-cover|unsplash\.com|pexels\.com|data:image\/svg/i.test(url)) return false;
  return url.startsWith('/') || /^https?:\/\//i.test(url);
}

function normalizeHeroImageKey(url) {
  return String(url || '').trim().replace(/[?#].*$/, '').toLowerCase();
}

function shuffleWithProvinceSpacing(list) {
  const arr = list.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  // Light pass to avoid two consecutive slides from the same province
  for (let i = 1; i < arr.length; i++) {
    if (arr[i].province && arr[i].province === arr[i - 1].province) {
      let swapIdx = -1;
      for (let k = i + 1; k < arr.length; k++) {
        if (arr[k].province !== arr[i - 1].province && arr[k].province !== arr[i].province) {
          swapIdx = k;
          break;
        }
      }
      if (swapIdx !== -1) {
        const tmp = arr[i];
        arr[i] = arr[swapIdx];
        arr[swapIdx] = tmp;
      }
    }
  }
  return arr;
}

router.get('/hero-slides', async (req, res) => {
  try {
    const db = getDb();
    const seen = new Set();
    const slides = [];

    const pushSlide = (item) => {
      if (!item || !isValidHeroImageUrl(item.image)) return;
      const key = normalizeHeroImageKey(item.image);
      if (seen.has(key)) return;
      seen.add(key);
      slides.push({
        image: String(item.image).trim(),
        title: String(item.title || 'Việt Nam').trim(),
        location: String(item.location || item.province || 'Việt Nam').trim(),
        province: String(item.province || '').trim(),
        alt: String(item.alt || `Khung cảnh ${item.title || 'du lịch Việt Nam'}`).trim(),
        attribution: String(item.attribution || '').trim()
      });
    };

    // 1. 5 local high-res curated hero photos
    LOCAL_HERO_SLIDES.forEach(pushSlide);

    // 2. All 34 provinces' banner_url / image_url
    const destinations = await db.all(`
      SELECT id, name, region, banner_url, image_url
      FROM destinations
      WHERE COALESCE(is_active, 1) = 1
      ORDER BY id ASC
    `);

    for (const d of destinations) {
      const imgUrl = isValidHeroImageUrl(d.banner_url) ? d.banner_url : d.image_url;
      if (!isValidHeroImageUrl(imgUrl)) continue;
      pushSlide({
        image: imgUrl,
        title: d.name,
        location: d.region ? `${d.name} · ${d.region}` : d.name,
        province: d.name,
        alt: `Phong cảnh du lịch ${d.name}, Việt Nam`,
        attribution: 'Wikimedia Commons / Travel Trip'
      });
    }

    // 3. Verified place_images (prioritize is_cover = 1 & quality_score)
    const placeImages = await db.all(`
      SELECT
        COALESCE(NULLIF(TRIM(pi.local_path), ''), TRIM(pi.url)) AS img_url,
        pi.caption,
        pi.author,
        pi.attribution,
        pi.source_name,
        pi.is_cover,
        pi.quality_score,
        cp.name AS place_name,
        COALESCE(d.name, cp.destination_name) AS dest_name
      FROM place_images pi
      LEFT JOIN candidate_places cp ON cp.place_id = pi.place_id
      LEFT JOIN destinations d ON d.id = COALESCE(cp.destination_id, pi.destination_id)
      WHERE pi.status = 'active'
        AND pi.is_verified_location = 1
        AND COALESCE(pi.is_illustration, 0) = 0
      ORDER BY pi.is_cover DESC, COALESCE(pi.quality_score, 0) DESC, pi.id ASC
    `);

    for (const row of placeImages) {
      if (!isValidHeroImageUrl(row.img_url)) continue;
      const title = row.place_name || row.dest_name || 'Việt Nam';
      const province = row.dest_name || '';
      const location = province && title !== province
        ? `${province} · ${title}`
        : (province || 'Việt Nam');
      const attribution = row.attribution || row.author || row.source_name || '';
      pushSlide({
        image: row.img_url,
        title,
        location,
        province,
        alt: row.caption || `Khung cảnh ${title}${province ? ` (${province})` : ''}`,
        attribution
      });
    }

    const shuffled = shuffleWithProvinceSpacing(slides);
    const limitParam = parseInt(req.query.limit, 10);
    const data = Number.isInteger(limitParam) && limitParam > 0
      ? shuffled.slice(0, limitParam)
      : shuffled;

    return res.json({
      success: true,
      total: data.length,
      pool_total: slides.length,
      data
    });
  } catch (err) {
    console.error('Hero slides error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi tải danh sách ảnh Hero' });
  }
});

// ── GET /api/destinations ──────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const db = getDb();
    const { category, region, search, sort, include_inactive, all } = req.query;


    // Only these fixed projections are selectable. Search still sees the full attraction index.
    if (req.query.view === 'nearby' && !search) {
      const data = await db.all('SELECT id, name, lat, lng, image_url FROM destinations WHERE is_active = 1 ORDER BY id');
      return res.json({ success: true, data, total: data.length });
    }
    const names = req.query.view === 'names';
    const cards = req.query.view === 'cards';
    const fields = 'id, name, is_active, official_name, region, former_provinces, image_url, tourism_types, highlights, price_from';
    const columns = cards && search
      ? fields + ', location, category, admin_code, map_code, attractions'
      : search ? '*' : names ? 'id, name, is_active' : cards ? fields : '*';
    let sql = 'SELECT ' + columns + ' FROM destinations WHERE 1=1';
    if (!include_inactive && !all) {
      sql += ' AND is_active = 1';
    }
    const params = [];

    if (category && category !== 'all') {
      const upperCat = normalizeTourismTypeCode(category) || category.toUpperCase();
      if (TOURISM_TYPE_CODES.includes(upperCat)) {
        sql += ' AND id IN (SELECT destination_id FROM destination_tourism_types WHERE tourism_type_code = ?)';
        params.push(upperCat);
      } else {
        sql += ' AND (category LIKE ? OR name LIKE ? OR location LIKE ?)';
        params.push(`%${category}%`, `%${category}%`, `%${category}%`);
      }
    }
    if (region && region !== 'all') {
      const cleanRegion = region.replace(/^Miền\s+/i, '').trim();
      sql += ' AND (region = ? OR region = ?)';
      params.push(cleanRegion, `Miền ${cleanRegion}`);
    }

    if (sort === 'price-asc' || sort === 'price') sql += ' ORDER BY price_from ASC';
    else if (sort === 'price-desc') sql += ' ORDER BY price_from DESC';
    else if (sort === 'name-asc' || sort === 'name') sql += ' ORDER BY name ASC';
    else if (sort === 'name-desc') sql += ' ORDER BY name DESC';
    else sql += ' ORDER BY id ASC';

    // Only share the unfiltered public projection. Region/category filters and
    // administrative views must still run their own parameterized queries.
    let result;
    if (cards && search && !include_inactive && !all && !params.length && !sort) {
      result = await getSearchIndex(db, 'publicCards', async () => (await db.all(sql)).map(hydrateDestination));
    } else {
      result = await db.all(sql, ...params);
      if (!names || search) result = result.map(hydrateDestination);
    }

    // Full-dataset diacritic-insensitive + former-province + attraction search before pagination
    let searchScope = null;
    if (search && String(search).trim()) {
      const rawSearch = String(search).trim();
      const normSearch = normalizeAdminText(rawSearch);
      const tokens = normSearch.split(/\s+/).filter(Boolean);
      const adminMatch = resolveAdminUnit(rawSearch);

      if (adminMatch) {
        searchScope = {
          query: rawSearch,
          destinationId: adminMatch.unit.destinationId,
          currentName: adminMatch.unit.name,
          currentOfficialName: adminMatch.unit.officialName,
          adminCode: adminMatch.unit.adminCode,
          formerProvince: adminMatch.formerUnit?.name || null,
          isFormerOnly: adminMatch.isFormerOnly,
          note: adminMatch.isFormerOnly
            ? formatFormerAreaNote(adminMatch.formerUnit.name, adminMatch.unit.officialName)
            : (adminMatch.unit.merged
              ? `${adminMatch.unit.officialName} gồm địa bàn ${adminMatch.unit.formerUnits.map(f => f.name).join(', ')} trước đây.`
              : '')
        };
      }

      // Also inspect active candidate_places for spot-level matches so searching "Côn Sơn" or "con son" finds Hải Phòng!
      const placeHitsByDest = new Map();
      const cpRows = await getSearchIndex(db, 'destinationSpots', async () => {
        const cpMod = await approvedSql(db, 'candidate_places');
        const rows = await db.all(`
          SELECT place_id, name, destination_id, former_province, aliases, address
          FROM candidate_places
          WHERE is_active = 1${cpMod}
            AND coalesce(entity_type,'attraction') != 'accommodation'
            AND category NOT IN ('hotel','homestay','accommodation','stay','luu_tru','lodging')
            AND open_status NOT IN ('closed','temp_closed')
            AND destination_id IS NOT NULL AND place_id NOT LIKE '%:cui:%'
        `);
        return [...rows, ...await culinaryIndex(db)].map(cp => ({
          ...cp,
          searchable: normalizeAdminText(`${cp.name} ${cp.aliases || ''} ${cp.former_province || ''} ${cp.address || ''}`)
        }));
      });

      for (const cp of cpRows) {
        if (tokens.every(t => cp.searchable.includes(t))) {
          if (!placeHitsByDest.has(cp.destination_id)) placeHitsByDest.set(cp.destination_id, []);
          placeHitsByDest.get(cp.destination_id).push({
            placeId: cp.place_id,
            name: cp.name,
            formerProvince: cp.former_province || null
          });
        }
      }

      const scored = [];
      for (const d of result) {
        const unit = getUnitByDestinationId(d.id);
        const nameNorm = normalizeAdminText(d.name);
        const officialNorm = normalizeAdminText(d.official_name);
        const formerList = d.former_provinces || [];
        const formerNorms = formerList.map(normalizeAdminText);
        const unitAliases = unit ? unit.aliases.map(normalizeAdminText) : [];
        const matchedSpots = placeHitsByDest.get(d.id) || [];

        const searchable = normalizeAdminText([
          d.name, d.official_name, d.location, d.category, d.admin_code, d.map_code,
          formerList.join(' '), unitAliases.join(' '),
          (d.attractions || []).map(a => typeof a === 'string' ? a : a?.name).join(' '),
          (d.highlights || []).join(' ')
        ].join(' '));

        const matchesAdmin = Boolean(adminMatch && adminMatch.unit.destinationId === d.id);
        const matchesText = tokens.every(t => searchable.includes(t));
        const matchesSpot = matchedSpots.length > 0;

        if (!matchesAdmin && !matchesText && !matchesSpot) continue;

        let score = 0;
        let matchNote = '';
        if (matchesAdmin) {
          score += 200;
          if (adminMatch.isFormerOnly) {
            matchNote = formatFormerAreaNote(adminMatch.formerUnit.name, adminMatch.unit.officialName);
          }
        }
        if (nameNorm === normSearch || officialNorm === normSearch) score += 150;
        else if (formerNorms.includes(normSearch)) {
          score += 140;
          const fHit = formerList.find(f => normalizeAdminText(f) === normSearch);
          if (fHit) matchNote = formatFormerAreaNote(fHit, d.official_name);
        } else if (nameNorm.includes(normSearch)) score += 90;
        else if (formerNorms.some(f => f.includes(normSearch))) score += 80;
        if (matchesSpot) {
          const exactSpot = matchedSpots.some(s => normalizeAdminText(s.name).includes(normSearch));
          score += exactSpot ? 70 : 40;
          if (!matchNote && matchedSpots[0]) {
            const firstSpot = matchedSpots[0];
            const formerCtx = firstSpot.formerProvince && normalizeAdminText(firstSpot.formerProvince) !== nameNorm
              ? ` (${firstSpot.formerProvince} trước đây)`
              : '';
            matchNote = `Có địa điểm: ${firstSpot.name}${formerCtx}`;
          }
        }

        scored.push({
          ...d,
          matchNote,
          matchedPlaces: matchedSpots.slice(0, 5),
          _score: score
        });
      }

      scored.sort((a, b) => b._score - a._score || a.id - b.id);
      result = scored.map(({ _score, ...rest }) => rest);
    }

    if (names) result = result.map(({ id, name, is_active }) => ({ id, name, is_active }));
    if (cards) {
      const keys = [...fields.split(', '), 'matchNote', 'matchedPlaces'];
      result = result.map(d => Object.fromEntries(keys.map(key => [key, d[key]])));
    }
    return res.json({ success: true, data: result, total: result.length, scope: searchScope });
  } catch (err) {
    console.error('Destinations list error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── GET /api/destinations/:id ──────────────────────────────
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const db = getDb();
    res.set('Cache-Control', 'no-store');
    const isAdminViewer = Boolean(req.user && req.user.role === 'admin' && req.authPortal === 'admin');
    const dest = await db.get('SELECT * FROM destinations WHERE id = ?', parseInt(req.params.id, 10));
    if (!dest) return res.status(404).json({ success: false, error: 'Không tìm thấy điểm đến' });

    const {data:reviews} = await require('../../backend/services/review-feed').reviews(db,{destinationId:dest.id,limit:10});

    const [hasMod, hasSub] = await Promise.all([
      tableHasColumn(db, 'candidate_places', 'moderation_status'),
      tableHasColumn(db, 'candidate_places', 'submitted_by')
    ]);
    const modCols = `${hasMod ? ', moderation_status' : ''}${hasSub ? ', submitted_by' : ''}`;
    const publicWhere = isAdminViewer
      ? ''
      : `${hasMod ? " AND coalesce(moderation_status,'approved')='approved'" : ''} AND coalesce(entity_type,'attraction') != 'accommodation' AND category NOT IN ('hotel','homestay','accommodation','stay','luu_tru','lodging')`;

    const candidatePlaces = await db.all(`
      SELECT place_id, name, destination_id, category, lat, lng,
             CASE WHEN address_verified=1 THEN coalesce(nullif(specific_address,''),address) ELSE address END AS address,
             former_province, former_province_code, coord_status, coord_source, source_name, source_url,
             description, image_url, image_verified, image_attribution, image_license, image_source_url, record_origin,
             entity_type, tourism_types_json${modCols}
      FROM candidate_places
      WHERE destination_id = ? AND is_active = 1 AND open_status NOT IN ('closed','temp_closed') AND place_id NOT LIKE '%:cui:%'${publicWhere}
      ORDER BY CASE WHEN image_verified = 1 THEN 0 ELSE 1 END ASC, CASE WHEN coord_status = 'verified' THEN 0 ELSE 1 END ASC, rating DESC, name ASC
    `, dest.id);

    const activeUserRows = await db.all('SELECT id, name FROM users WHERE is_active = 1');
    const activeUserNames = new Set(activeUserRows.map(u => String(u.name || '').trim().toLowerCase()).filter(Boolean));
    const activeUserIds = new Set(activeUserRows.map(u => Number(u.id)));

    const hydrated = hydrateDestination(dest);
    const realArticles = (hydrated.articles || []).filter(art => {
      if (!art || art.community_post_id || art.communityPostId || art.review_id || art.reviewId ||
          (art.status && art.status !== 'published') || art.is_hidden || art.is_approved === 0) return false;
      if (art.user_id != null) return activeUserIds.has(Number(art.user_id));
      const author = String(art.author || '').trim().toLowerCase();
      if (!author || VIRTUAL_ARTICLE_AUTHORS.has(author)) return false;
      return activeUserNames.has(author);
    });

    return res.json({
      success: true,
      data: {
        ...hydrated,
        articles: realArticles,
        sections: parseJsonSafe(dest.sections, {}),
        candidatePlaces: candidatePlaces.map(row=>({...publicPoint(row),tourismTypes:parseJsonSafe(row.tourism_types_json,[])})),
        reviews
      }
    });
  } catch (err) {
    console.error('Destination detail error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/destinations (Admin only) ──────────────────
router.post('/', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Chỉ admin mới có thể thêm điểm đến' });
    }
    const db = getDb();
    const { name, location, category, region, description, overview, highlights, cuisine,
            attractions, travel_tips, lat, lng, image_url, banner_url, price_from, rating, review_count } = req.body;

    const result = await db.run(`
      INSERT INTO destinations
        (name, location, category, region, description, overview, highlights, cuisine, attractions,
         travel_tips, lat, lng, image_url, banner_url, price_from, rating, review_count, is_active)
      VALUES
        (@name, @location, @category, @region, @description, @overview, @highlights, @cuisine, @attractions,
         @travel_tips, @lat, @lng, @image_url, @banner_url, @price_from, @rating, @review_count, 1)
    `, {
      name, location, category, region: region ? region.replace(/^Miền\s+/i, '').trim() : 'Bắc',
      description, overview,
      highlights: highlights ? (Array.isArray(highlights) ? JSON.stringify(highlights) : highlights) : JSON.stringify([]),
      cuisine: cuisine ? (Array.isArray(cuisine) ? JSON.stringify(cuisine) : cuisine) : JSON.stringify([]),
      attractions: attractions ? (Array.isArray(attractions) ? JSON.stringify(attractions) : attractions) : JSON.stringify([]),
      travel_tips, lat: lat || null, lng: lng || null, image_url, banner_url: banner_url || image_url,
      price_from: price_from || 0,
      rating: rating || 4.8,
      review_count: review_count || 500
    });

    try { await syncDestinationAttractionsToCandidatePlaces(db, Number(result.lastInsertRowid)); } catch {}
    return res.status(201).json({ success: true, id: result.lastInsertRowid, message: 'Thêm điểm đến thành công' });
  } catch (err) {
    console.error('Destination create error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── PUT /api/destinations/:id (Admin only) ─────────────────
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Chỉ admin mới có thể sửa điểm đến' });
    }
    const db = getDb();
    const { name, location, category, region, description, overview, highlights, cuisine,
            attractions, travel_tips, lat, lng, image_url, banner_url, price_from, is_active } = req.body;
    const destId = parseInt(req.params.id, 10);

    await db.run(`
      UPDATE destinations SET
        name = COALESCE(@name, name),
        location = COALESCE(@location, location),
        category = COALESCE(@category, category),
        region = COALESCE(@region, region),
        description = COALESCE(@description, description),
        overview = COALESCE(@overview, overview),
        highlights = COALESCE(@highlights, highlights),
        cuisine = COALESCE(@cuisine, cuisine),
        attractions = COALESCE(@attractions, attractions),
        travel_tips = COALESCE(@travel_tips, travel_tips),
        lat = COALESCE(@lat, lat),
        lng = COALESCE(@lng, lng),
        image_url = COALESCE(@image_url, image_url),
        banner_url = COALESCE(@banner_url, banner_url),
        price_from = COALESCE(@price_from, price_from),
        is_active = COALESCE(@is_active, is_active),
        updated_at = datetime('now','localtime')
      WHERE id = @id
    `, {
      id: destId,
      name, location, category,
      region: region ? region.replace(/^Miền\s+/i, '').trim() : undefined,
      description, overview,
      highlights: highlights ? (Array.isArray(highlights) ? JSON.stringify(highlights) : highlights) : undefined,
      cuisine: cuisine ? (Array.isArray(cuisine) ? JSON.stringify(cuisine) : cuisine) : undefined,
      attractions: attractions ? (Array.isArray(attractions) ? JSON.stringify(attractions) : attractions) : undefined,
      travel_tips, lat, lng, image_url, banner_url, price_from, is_active
    });

    try { await syncDestinationAttractionsToCandidatePlaces(db, destId); } catch {}
    return res.json({ success: true, message: 'Cập nhật điểm đến thành công' });
  } catch (err) {
    console.error('Destination update error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── DELETE /api/destinations/:id (Admin only) ──────────────
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Chỉ admin mới có thể xóa điểm đến' });
    }
    const destId = parseInt(req.params.id, 10);
    const db = getDb();
    await db.run('DELETE FROM destinations WHERE id = ?', destId);
    await db.run("UPDATE candidate_places SET is_active = 0, updated_at = datetime('now','localtime') WHERE destination_id = ?", destId);
    return res.json({ success: true, message: 'Đã xóa điểm đến khỏi hệ thống' });
  } catch (err) {
    console.error('Destination delete error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

module.exports = router;
