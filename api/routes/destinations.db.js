'use strict';
/**
 * Travel Trip - API Route: Destinations (34 tỉnh/thành sau sắp xếp 2025)
 */

const express = require('express');
const router = express.Router();
const { getDb } = require('../../database/db');
const { authMiddleware } = require('./auth.db');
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
router.get('/tourism-types', (req, res) => {
  try {
    const db = getDb();
    const types = db.prepare('SELECT * FROM tourism_types ORDER BY id ASC').all();
    return res.json({ success: true, data: types });
  } catch (err) {
    console.error('Tourism types error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── GET /api/destinations ──────────────────────────────────
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const { category, region, search, sort, include_inactive, all } = req.query;

    let sql = 'SELECT * FROM destinations WHERE 1=1';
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

    let result = db.prepare(sql).all(...params).map(hydrateDestination);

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
      const cpRows = db.prepare(`
        SELECT place_id, name, destination_id, former_province, aliases, address
        FROM candidate_places
        WHERE is_active = 1 AND destination_id IS NOT NULL AND place_id NOT LIKE '%:cui:%'
      `).all();

      for (const cp of cpRows) {
        const hay = normalizeAdminText(`${cp.name} ${cp.aliases || ''} ${cp.former_province || ''} ${cp.address || ''}`);
        if (tokens.every(t => hay.includes(t))) {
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

    return res.json({ success: true, data: result, total: result.length, scope: searchScope });
  } catch (err) {
    console.error('Destinations list error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── GET /api/destinations/:id ──────────────────────────────
router.get('/:id', (req, res) => {
  try {
    const db = getDb();
    const dest = db.prepare('SELECT * FROM destinations WHERE id = ?').get(parseInt(req.params.id, 10));
    if (!dest) return res.status(404).json({ success: false, error: 'Không tìm thấy điểm đến' });

    const reviews = db.prepare(`
      SELECT r.*, u.name as user_name, u.avatar as user_avatar
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.destination_id = ? AND r.is_approved = 1
      ORDER BY r.created_at DESC
      LIMIT 10
    `).all(dest.id);

    const candidatePlaces = db.prepare(`
      SELECT place_id, name, category, lat, lng, address, former_province, coord_status, source_name, source_url,
             description, image_url, image_verified, image_attribution, image_license, image_source_url, record_origin
      FROM candidate_places
      WHERE destination_id = ? AND is_active = 1 AND place_id NOT LIKE '%:cui:%'
      ORDER BY CASE WHEN image_verified = 1 THEN 0 ELSE 1 END ASC, CASE WHEN coord_status = 'verified' THEN 0 ELSE 1 END ASC, rating DESC, name ASC
    `).all(dest.id);

    const activeUserRows = db.prepare('SELECT id, name FROM users WHERE is_active = 1').all();
    const activeUserNames = new Set(activeUserRows.map(u => String(u.name || '').trim().toLowerCase()).filter(Boolean));
    const activeUserIds = new Set(activeUserRows.map(u => Number(u.id)));

    const hydrated = hydrateDestination(dest);
    const realArticles = (hydrated.articles || []).filter(art => {
      if (!art) return false;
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
        candidatePlaces,
        reviews: reviews.map(r => ({
          ...r,
          images: parseJsonSafe(r.images, [])
        }))
      }
    });
  } catch (err) {
    console.error('Destination detail error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/destinations (Admin only) ──────────────────
router.post('/', authMiddleware, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Chỉ admin mới có thể thêm điểm đến' });
    }
    const db = getDb();
    const { name, location, category, region, description, overview, highlights, cuisine,
            attractions, travel_tips, lat, lng, image_url, banner_url, price_from, rating, review_count } = req.body;

    const result = db.prepare(`
      INSERT INTO destinations
        (name, location, category, region, description, overview, highlights, cuisine, attractions,
         travel_tips, lat, lng, image_url, banner_url, price_from, rating, review_count, is_active)
      VALUES
        (@name, @location, @category, @region, @description, @overview, @highlights, @cuisine, @attractions,
         @travel_tips, @lat, @lng, @image_url, @banner_url, @price_from, @rating, @review_count, 1)
    `).run({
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

    try { syncDestinationAttractionsToCandidatePlaces(db, Number(result.lastInsertRowid)); } catch {}
    return res.status(201).json({ success: true, id: result.lastInsertRowid, message: 'Thêm điểm đến thành công' });
  } catch (err) {
    console.error('Destination create error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── PUT /api/destinations/:id (Admin only) ─────────────────
router.put('/:id', authMiddleware, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Chỉ admin mới có thể sửa điểm đến' });
    }
    const db = getDb();
    const { name, location, category, region, description, overview, highlights, cuisine,
            attractions, travel_tips, lat, lng, image_url, banner_url, price_from, is_active } = req.body;
    const destId = parseInt(req.params.id, 10);

    db.prepare(`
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
    `).run({
      id: destId,
      name, location, category,
      region: region ? region.replace(/^Miền\s+/i, '').trim() : undefined,
      description, overview,
      highlights: highlights ? (Array.isArray(highlights) ? JSON.stringify(highlights) : highlights) : undefined,
      cuisine: cuisine ? (Array.isArray(cuisine) ? JSON.stringify(cuisine) : cuisine) : undefined,
      attractions: attractions ? (Array.isArray(attractions) ? JSON.stringify(attractions) : attractions) : undefined,
      travel_tips, lat, lng, image_url, banner_url, price_from, is_active
    });

    try { syncDestinationAttractionsToCandidatePlaces(db, destId); } catch {}
    return res.json({ success: true, message: 'Cập nhật điểm đến thành công' });
  } catch (err) {
    console.error('Destination update error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── DELETE /api/destinations/:id (Admin only) ──────────────
router.delete('/:id', authMiddleware, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Chỉ admin mới có thể xóa điểm đến' });
    }
    const destId = parseInt(req.params.id, 10);
    const db = getDb();
    db.prepare('DELETE FROM destinations WHERE id = ?').run(destId);
    db.prepare("UPDATE candidate_places SET is_active = 0, updated_at = datetime('now','localtime') WHERE destination_id = ?").run(destId);
    return res.json({ success: true, message: 'Đã xóa điểm đến khỏi hệ thống' });
  } catch (err) {
    console.error('Destination delete error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

module.exports = router;
