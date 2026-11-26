'use strict';

/**
 * Travel Trip - Unified Published Places Search & Candidate Places API
 * Supports:
 * - Diacritic / non-diacritic and đ/d matching across the ENTIRE active catalog before ranking & pagination
 * - Old & new 2025 province names (Nghị quyết 202/2025/QH15 & QĐ 19/2025/QĐ-TTg)
 * - Former-area prioritization (e.g. "Hải Dương" prioritizes former Hải Dương within TP. Hải Phòng;
 *   "Hải Phòng" returns both former Hải Phòng & former Hải Dương; "Hà Giang" prioritizes former Hà Giang within Tuyên Quang)
 * - Disambiguation metadata (former_province, official_name, former_area_note, address, coord_status)
 * - Day-scoped vs nationwide (`scope=day` | `scope=all`) search for the Planner activity form
 */

const express = require('express');
const router = express.Router();
const { getDb } = require('../../database/db');
const { catalog } = require('../services/travel-data');
const {
  normalizeAdminText,
  stripAdminPrefix,
  resolveAdminUnit,
  getUnitByDestinationId,
  formatFormerAreaNote
} = require('../../database/vietnam-admin-2025');

function parseList(raw) {
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function hydratePlace(row) {
  const unit = getUnitByDestinationId(row.destination_id);
  const officialName = unit?.officialName || row.destination_name || '';
  const formerProvince = row.former_province || null;
  const formerAreaNote = formatFormerAreaNote(formerProvince, officialName);
  const hasVerifiedCoords = row.lat != null && row.lng != null &&
    Number.isFinite(Number(row.lat)) && Number.isFinite(Number(row.lng)) &&
    (row.coord_status ? row.coord_status === 'verified' : true);

  return {
    place_id: row.place_id,
    name: row.name,
    destination_id: row.destination_id,
    destination_name: unit?.name || row.destination_name || '',
    official_name: officialName,
    admin_code: unit?.adminCode || null,
    map_code: unit?.mapCode || null,
    former_province: formerProvince,
    former_area_note: formerAreaNote,
    category: row.category || 'tham_quan',
    lat: hasVerifiedCoords ? Number(row.lat) : null,
    lng: hasVerifiedCoords ? Number(row.lng) : null,
    coord_status: hasVerifiedCoords ? 'verified' : (row.coord_status || 'missing'),
    address: row.address || '',
    avg_cost_vnd: Number(row.avg_cost_vnd) || 0,
    avg_duration_min: Number(row.avg_duration_min) || 90,
    opening_hours: row.opening_hours || null,
    best_time: row.best_time || null,
    tags: parseList(row.tags),
    aliases: parseList(row.aliases),
    rating: Number(row.rating) || 4.5,
    image_url: row.image_url || null,
    description: row.description || '',
    source_name: row.source_name || null,
    source_url: row.source_url || null,
    checked_at: row.checked_at || null,
    url: row.tourism_url || (row.destination_id ? `/destination-detail.html?id=${row.destination_id}` : null)
  };
}

function catalogRecord(place) {
  const unit = getUnitByDestinationId(place.destinationId);
  const officialName = unit?.officialName || place.destinationName || '';
  const formerProvince = place.formerProvince || null;
  const hasCoords = !place.approximate && place.latitude != null && place.longitude != null;
  return {
    place_id: place.id,
    name: place.name,
    destination_id: place.destinationId,
    destination_name: unit?.name || place.destinationName || '',
    official_name: officialName,
    admin_code: unit?.adminCode || null,
    map_code: unit?.mapCode || null,
    former_province: formerProvince,
    former_area_note: formatFormerAreaNote(formerProvince, officialName),
    category: place.category || 'tham_quan',
    address: place.area || '',
    lat: hasCoords ? Number(place.latitude) : null,
    lng: hasCoords ? Number(place.longitude) : null,
    coord_status: hasCoords ? 'verified' : 'missing',
    image_url: place.image || null,
    description: place.reason || '',
    url: place.url || null,
    tags: [],
    aliases: Array.isArray(place.aliases) ? place.aliases : []
  };
}

function loadPublishedPlaces(db, { includeCuisine = false } = {}) {
  const cpSql = `
    SELECT c.* FROM candidate_places c
    LEFT JOIN destinations d ON d.id = c.destination_id
    WHERE c.is_active = 1
      AND (c.destination_id IS NULL OR d.is_active = 1)
      ${includeCuisine ? '' : "AND c.place_id NOT LIKE '%:cui:%'"}
  `;
  const candidates = db.prepare(cpSql).all().map(hydratePlace);
  const adminPlaces = catalog(db).attractions.map(catalogRecord);

  // Merge without duplicating identical places in the same destination + former area
  const byKey = new Map();
  for (const p of candidates) {
    const key = `${p.destination_id || 0}:${normalizeAdminText(p.name)}`;
    if (!byKey.has(key)) byKey.set(key, p);
  }
  for (const p of adminPlaces) {
    const key = `${p.destination_id || 0}:${normalizeAdminText(p.name)}`;
    if (!byKey.has(key)) byKey.set(key, p);
  }
  return [...byKey.values()];
}

function matchesDestinationFilter(place, destFilter, adminFilterMatch, rawDest = '') {
  if (!destFilter) return true;
  if (/^\d+$/.test(rawDest)) {
    return String(place.destination_id) === rawDest;
  }
  if (adminFilterMatch) {
    if (Number(place.destination_id) !== adminFilterMatch.unit.destinationId) return false;
    return true;
  }
  const destNorm = normalizeAdminText(place.destination_name);
  const formerNorm = normalizeAdminText(place.former_province);
  return destNorm.includes(destFilter) || formerNorm.includes(destFilter) || String(place.destination_id) === destFilter;
}

function matchesTokensWordAware(searchable, tokens) {
  if (!tokens.length) return true;
  const words = searchable.split(/\s+/).filter(Boolean);
  return tokens.every((tok, idx) => {
    const isLast = idx === tokens.length - 1;
    if (!isLast || tok.length <= 3) return words.some(w => w === tok);
    return words.some(w => w === tok || w.startsWith(tok));
  });
}

function searchPublishedPlaces(db, options = {}) {
  const rawQuery = String(options.q || '').trim().slice(0, 200);
  const query = normalizeAdminText(rawQuery);
  const tokens = query.split(/\s+/).filter(Boolean);
  const rawDest = String(options.destination || '').trim().slice(0, 200);
  const destFilter = normalizeAdminText(rawDest);
  const scopeMode = String(options.scope || (rawDest ? 'day' : 'all')).toLowerCase(); // 'day' | 'all'
  const category = String(options.category || '').trim();
  const includeCuisine = Boolean(options.includeCuisine);
  const page = Math.max(1, parseInt(options.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(options.limit, 10) || 12));

  const queryAdminMatch = rawQuery && !/^\d+$/.test(rawQuery) ? resolveAdminUnit(rawQuery) : null;
  const destAdminMatch = rawDest && !/^\d+$/.test(rawDest) ? resolveAdminUnit(rawDest) : null;

  let scopeMeta = null;
  if (queryAdminMatch) {
    scopeMeta = {
      query: rawQuery,
      destinationId: queryAdminMatch.unit.destinationId,
      currentName: queryAdminMatch.unit.name,
      currentOfficialName: queryAdminMatch.unit.officialName,
      adminCode: queryAdminMatch.unit.adminCode,
      formerProvince: queryAdminMatch.formerUnit?.name || null,
      isFormerOnly: queryAdminMatch.isFormerOnly,
      note: queryAdminMatch.isFormerOnly
        ? formatFormerAreaNote(queryAdminMatch.formerUnit.name, queryAdminMatch.unit.officialName)
        : (queryAdminMatch.unit.merged
          ? `${queryAdminMatch.unit.officialName} gồm địa bàn ${queryAdminMatch.unit.formerUnits.map(f => f.name).join(', ')} trước đây.`
          : '')
    };
  }

  const allPlaces = loadPublishedPlaces(db, { includeCuisine });

  const scored = [];
  for (const place of allPlaces) {
    if (category && place.category !== category) continue;

    // When scopeMode === 'day' and a destination filter is active, strictly scope to that province
    if (scopeMode === 'day' && rawDest && !matchesDestinationFilter(place, destFilter, destAdminMatch, rawDest)) {
      continue;
    }

    const nameNorm = normalizeAdminText(place.name);
    const aliasNorms = (place.aliases || []).map(normalizeAdminText).filter(Boolean);
    const formerNorm = normalizeAdminText(place.former_province);
    const destNorm = normalizeAdminText(place.destination_name);
    const officialNorm = normalizeAdminText(place.official_name);
    const addressNorm = normalizeAdminText(place.address);
    const tagNorm = normalizeAdminText((place.tags || []).join(' '));
    const searchable = `${nameNorm} ${aliasNorms.join(' ')} ${formerNorm} ${destNorm} ${officialNorm} ${addressNorm} ${tagNorm}`;

    const matchesQueryAdmin = Boolean(queryAdminMatch && Number(place.destination_id) === queryAdminMatch.unit.destinationId);
    const matchesPhrase = query ? (` ${searchable} `).includes(` ${query} `) : true;
    const matchesTokens = !tokens.length || matchesTokensWordAware(searchable, tokens);

    // When querying an explicit former province (e.g. "Hải Dương", "Hà Giang"), only accept spots in that
    // current province's former area OR spots whose name/aliases literally contain the phrase (never false substring matches like "Vương... đường... Nhai")
    if (queryAdminMatch?.isFormerOnly) {
      const targetFormer = stripAdminPrefix(queryAdminMatch.formerUnit?.name);
      const placeFormer = stripAdminPrefix(place.former_province);
      const inTargetFormer = Number(place.destination_id) === queryAdminMatch.unit.destinationId && placeFormer === targetFormer;
      if (!inTargetFormer) continue;
    } else if (query && !matchesTokens && !matchesQueryAdmin) {
      continue;
    }

    let score = 0;

    // 1. Direct name / alias relevance
    if (query) {
      if (nameNorm === query) score += 280;
      else if (nameNorm.startsWith(query)) score += 220;
      else if ((` ${nameNorm} `).includes(` ${query} `)) score += 195;
      else if (nameNorm.includes(query)) score += 170;
      else if (aliasNorms.some(a => a === query)) score += 175;
      else if (aliasNorms.some(a => (` ${a} `).includes(` ${query} `))) score += 150;
      else if (aliasNorms.some(a => a.includes(query))) score += 130;
      else if (matchesPhrase) score += 120;
      else if (matchesTokensWordAware(nameNorm, tokens)) score += 110;
    }

    // 2. Administrative & former-province scoping priority
    if (queryAdminMatch && Number(place.destination_id) === queryAdminMatch.unit.destinationId) {
      if (queryAdminMatch.isFormerOnly && queryAdminMatch.formerUnit) {
        score += 220;
      } else {
        // User queried current merged province (e.g. "Hải Phòng") -> include BOTH former Hải Phòng and former Hải Dương!
        score += 120;
      }
    }

    // 3. Active day destination boost (for Planner activity picker)
    if (rawDest && matchesDestinationFilter(place, destFilter, destAdminMatch, rawDest)) {
      score += 45;
      if (destAdminMatch?.isFormerOnly && destAdminMatch.formerUnit) {
        const targetFormer = stripAdminPrefix(destAdminMatch.formerUnit.name);
        if (stripAdminPrefix(place.former_province) === targetFormer) score += 60;
      }
    }

    // 4. Quality tie-breakers (verified coords first, then rating)
    if (place.coord_status === 'verified' && place.lat != null && place.lng != null) score += 15;
    score += Math.min(5, Number(place.rating) || 0);

    scored.push({ place, score });
  }

  // Fallback for pure former-province query if a province has fewer tagged spots
  if (queryAdminMatch?.isFormerOnly && scored.length === 0) {
    for (const place of allPlaces) {
      if (Number(place.destination_id) === queryAdminMatch.unit.destinationId) {
        scored.push({ place, score: 50 + (place.coord_status === 'verified' ? 15 : 0) });
      }
    }
  }

  // Sort across FULL dataset BEFORE paginating
  scored.sort((a, b) =>
    b.score - a.score ||
    Number(b.place.coord_status === 'verified') - Number(a.place.coord_status === 'verified') ||
    (b.place.rating || 0) - (a.place.rating || 0) ||
    a.place.name.localeCompare(b.place.name, 'vi')
  );

  // Deduplicate cleanly by place_id + (destination_id, normalized name)
  const seen = new Set();
  const deduped = [];
  for (const { place } of scored) {
    const key = `${place.destination_id || 0}:${normalizeAdminText(place.name)}:${normalizeAdminText(place.former_province)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(place);
  }

  const total = deduped.length;
  const start = (page - 1) * limit;
  const sliced = deduped.slice(start, start + limit);

  return {
    data: sliced,
    total,
    page,
    limit,
    hasMore: start + sliced.length < total,
    scope: scopeMeta
  };
}

// ── GET /api/places/search ─────────────────────────────────────
router.get('/search', (req, res) => {
  try {
    const db = getDb();
    const result = searchPublishedPlaces(db, {
      q: req.query.q,
      destination: req.query.destination,
      scope: req.query.scope,
      category: req.query.category,
      includeCuisine: req.query.include_cuisine === 'true' || req.query.includeCuisine === 'true',
      page: req.query.page,
      limit: req.query.limit
    });
    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('Places search error:', err);
    return res.status(500).json({ success: false, error: 'Dịch vụ tìm kiếm địa điểm đang gặp sự cố. Vui lòng thử lại.' });
  }
});

// ── GET /api/places/candidates ─────────────────────────────────
router.get('/candidates', (req, res) => {
  try {
    const db = getDb();
    const destination = req.query.destination ? String(req.query.destination).trim() : '';
    const category = req.query.category ? String(req.query.category).trim() : '';
    const limit = Math.min(80, Math.max(1, parseInt(req.query.limit, 10) || 30));

    if (!destination) {
      return res.status(400).json({ success: false, error: 'Vui lòng cung cấp destination' });
    }

    const result = searchPublishedPlaces(db, {
      q: destination,
      destination,
      scope: 'day',
      category,
      includeCuisine: true,
      limit
    });

    return res.json({ success: true, data: result.data, total: result.total, scope: result.scope });
  } catch (err) {
    console.error('Candidate places error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi lấy danh sách địa điểm ứng viên' });
  }
});

// ── GET /api/places/:placeId ───────────────────────────────────
router.get('/:placeId', (req, res) => {
  try {
    const db = getDb();
    const place = db.prepare(`
      SELECT c.* FROM candidate_places c
      LEFT JOIN destinations d ON d.id = c.destination_id
      WHERE c.place_id = ? AND c.is_active = 1 AND (c.destination_id IS NULL OR d.is_active = 1)
    `).get(req.params.placeId);
    const catalogPlace = place ? null : catalog(db).places.find(entry => entry.id === req.params.placeId);
    if (!place && !catalogPlace) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy địa điểm' });
    }
    return res.json({
      success: true,
      data: place ? hydratePlace(place) : catalogRecord(catalogPlace)
    });
  } catch (err) {
    console.error('Place get error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi máy chủ' });
  }
});

router.searchPublishedPlaces = searchPublishedPlaces;
module.exports = router;
