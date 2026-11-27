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
  formatSpecificAddress,
  validateCoordinates,
  buildGoogleMapsUrl
} = require('../../backend/services/place-location.service');
const {
  normalizeAdminText,
  stripAdminPrefix,
  resolveAdminUnit,
  getUnitByDestinationId,
  formatFormerAreaNote,
  resolvePlaceFormerCode,
  parseFormerCodes,
  matchesRegionScope,
  formatScopeLabel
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
  const formerProvinceCode = resolvePlaceFormerCode(row);
  const formerAreaNote = formatFormerAreaNote(formerProvince, officialName);
  const coordCheck = validateCoordinates(row.lat, row.lng, {
    coordStatus: row.coord_status || 'verified'
  });
  const hasVerifiedCoords = coordCheck.valid;
  const rawSpecific = row.specific_address || row.address || '';
  const addrInfo = formatSpecificAddress({
    address: rawSpecific,
    destination_name: unit?.name || row.destination_name || '',
    former_province: formerProvince
  });
  const googlePlaceId = row.google_place_id || null;
  const googleMapsUrl = buildGoogleMapsUrl({
    name: row.name,
    address: addrInfo.verified ? addrInfo.address : '',
    googlePlaceId,
    destinationName: unit?.name || row.destination_name || '',
    formerProvince
  });

  return {
    place_id: row.place_id,
    google_place_id: googlePlaceId,
    name: row.name,
    destination_id: row.destination_id,
    destination_name: unit?.name || row.destination_name || '',
    official_name: officialName,
    admin_code: unit?.adminCode || null,
    map_code: unit?.mapCode || null,
    former_province: formerProvince,
    former_province_code: formerProvinceCode,
    former_area_note: formerAreaNote,
    category: row.category || 'tham_quan',
    entity_type: row.entity_type || 'attraction',
    parent_place_id: row.parent_place_id || null,
    open_status: row.open_status || 'unknown',
    phone: row.phone || null,
    price_range_vnd: row.price_range_vnd || null,
    price_verified: Boolean(row.price_verified),
    hours_verified: Boolean(row.hours_verified),
    ferry_required: Boolean(row.ferry_required),
    food_role: row.food_role || null,
    meal_slots: parseList(row.meal_slots),
    dietary_tags: parseList(row.dietary_tags),
    lat: hasVerifiedCoords ? coordCheck.lat : null,
    lng: hasVerifiedCoords ? coordCheck.lng : null,
    coord_status: hasVerifiedCoords ? 'verified' : (row.coord_status === 'pending_verification' ? 'pending_verification' : 'missing'),
    coord_source: row.coord_source || null,
    address: rawSpecific,
    specific_address: addrInfo.verified ? addrInfo.address : null,
    address_verified: addrInfo.verified || Boolean(row.address_verified),
    display_address: addrInfo.address,
    google_maps_url: googleMapsUrl,
    is_large_attraction: Boolean(row.is_large_attraction),
    recommended_duration_min: row.recommended_duration_min != null ? Number(row.recommended_duration_min) : null,
    max_duration_min: row.max_duration_min != null ? Number(row.max_duration_min) : null,
    in_park_dining: Boolean(row.in_park_dining),
    avg_cost_vnd: Number(row.avg_cost_vnd) || 0,
    avg_duration_min: Number(row.avg_duration_min) || 90,
    opening_hours: row.opening_hours || null,
    best_time: row.best_time || null,
    tags: parseList(row.tags),
    aliases: parseList(row.aliases),
    rating: Number(row.rating) || 4.5,
    image_url: row.image_url || null,
    image_attribution: row.image_attribution || null,
    image_license: row.image_license || null,
    image_verified: Boolean(row.image_verified),
    data_confidence: row.data_confidence != null ? Number(row.data_confidence) : 0.5,
    popularity_score: row.popularity_score != null ? Number(row.popularity_score) : null,
    view_count: Number(row.view_count) || 0,
    save_count: Number(row.save_count) || 0,
    evidence_url: row.evidence_url || row.source_url || null,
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
  const formerProvinceCode = resolvePlaceFormerCode(place);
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
    former_province_code: formerProvinceCode,
    former_area_note: formatFormerAreaNote(formerProvince, officialName),
    category: place.category || 'tham_quan',
    entity_type: place.entityType || 'attraction',
    parent_place_id: place.parentPlaceId || null,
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
  const destAdminMatch = rawDest
    ? (/^\d+$/.test(rawDest) ? { unit: getUnitByDestinationId(Number(rawDest)), formerUnit: null, isFormerOnly: false } : resolveAdminUnit(rawDest))
    : null;
  const effectiveUnit = destAdminMatch?.unit || queryAdminMatch?.unit || null;
  const explicitFormerCodes = effectiveUnit ? parseFormerCodes(options.formerCodes ?? options.former_codes, effectiveUnit) : [];
  const requestedScopeMode = String(options.scopeMode || '').toLowerCase();
  const hardFormerCodes = (requestedScopeMode === 'all')
    ? []
    : explicitFormerCodes.length
      ? explicitFormerCodes
      : (scopeMode === 'day' && destAdminMatch?.isFormerOnly && destAdminMatch.formerUnit ? [destAdminMatch.formerUnit.oldCode] : []);
  const activeRegionScope = (effectiveUnit && hardFormerCodes.length && hardFormerCodes.length < effectiveUnit.formerUnits.length)
    ? { id: effectiveUnit.destinationId, scopeMode: 'subset', formerCodes: hardFormerCodes }
    : null;

  let scopeMeta = null;
  if (activeRegionScope && effectiveUnit) {
    const formerNames = hardFormerCodes
      .map(code => effectiveUnit.formerUnits.find(f => f.oldCode === code)?.name)
      .filter(Boolean);
    scopeMeta = {
      query: rawQuery,
      destinationId: effectiveUnit.destinationId,
      currentName: effectiveUnit.name,
      currentOfficialName: effectiveUnit.officialName,
      adminCode: effectiveUnit.adminCode,
      scopeMode: 'subset',
      formerCodes: hardFormerCodes,
      formerNames,
      formerProvince: formerNames[0] || null,
      isFormerOnly: true,
      label: formatScopeLabel(effectiveUnit, hardFormerCodes),
      note: `Đang lọc riêng khu vực ${formerNames.join(', ')} trước đây · nay thuộc ${effectiveUnit.officialName}.`
    };
  } else if (queryAdminMatch) {
    scopeMeta = {
      query: rawQuery,
      destinationId: queryAdminMatch.unit.destinationId,
      currentName: queryAdminMatch.unit.name,
      currentOfficialName: queryAdminMatch.unit.officialName,
      adminCode: queryAdminMatch.unit.adminCode,
      scopeMode: queryAdminMatch.isFormerOnly ? 'subset' : 'all',
      formerCodes: queryAdminMatch.isFormerOnly && queryAdminMatch.formerUnit ? [queryAdminMatch.formerUnit.oldCode] : [],
      formerNames: queryAdminMatch.isFormerOnly && queryAdminMatch.formerUnit ? [queryAdminMatch.formerUnit.name] : [],
      formerProvince: queryAdminMatch.formerUnit?.name || null,
      isFormerOnly: queryAdminMatch.isFormerOnly,
      label: formatScopeLabel(queryAdminMatch.unit, queryAdminMatch.isFormerOnly && queryAdminMatch.formerUnit ? [queryAdminMatch.formerUnit.oldCode] : []),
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

    // HARD FILTER by formerCodes BEFORE ranking & pagination! Never auto-assign unknown former_province_code.
    if (activeRegionScope && !matchesRegionScope(place, activeRegionScope)) {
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

    // When querying an explicit former province (e.g. "Hải Dương", "Hà Giang"), strictly enforce its oldCode!
    if (queryAdminMatch?.isFormerOnly && queryAdminMatch.formerUnit) {
      const targetCode = queryAdminMatch.formerUnit.oldCode;
      const inTargetFormer = Number(place.destination_id) === queryAdminMatch.unit.destinationId &&
        place.former_province_code === targetCode;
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

  // Never silently expand a strict former-area filter when the subset is empty.
  const emptyScopeNotice = (scored.length === 0 && (activeRegionScope || queryAdminMatch?.isFormerOnly))
    ? 'Chưa có đủ địa điểm đã công bố trong khu vực trước sáp nhập đã chọn. Bạn có thể mở rộng phạm vi sang toàn tỉnh/thành hoặc thêm điểm thủ công.'
    : null;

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
    scope: scopeMeta,
    ...(emptyScopeNotice ? { emptyScopeNotice } : {})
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
      scopeMode: req.query.scopeMode || req.query.scope_mode,
      formerCodes: req.query.formerCodes || req.query.former_codes,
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
      scopeMode: req.query.scopeMode || req.query.scope_mode,
      formerCodes: req.query.formerCodes || req.query.former_codes,
      category,
      includeCuisine: true,
      limit
    });

    return res.json({
      success: true,
      data: result.data,
      total: result.total,
      scope: result.scope,
      ...(result.emptyScopeNotice ? { emptyScopeNotice: result.emptyScopeNotice } : {})
    });
  } catch (err) {
    console.error('Candidate places error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi lấy danh sách địa điểm ứng viên' });
  }
});

// ── GET /api/places/explore-sections ───────────────────────────
// Returns 4 curated sections ("Nổi bật", "Được quan tâm gần đây", "Sinh thái & thiên nhiên", "Ẩm thực địa phương")
// ranked by real signals (views/saves/reviews/editorial confidence/freshness) with honest fallback badges.
router.get('/explore-sections', (req, res) => {
  try {
    const db = getDb();
    const destId = req.query.destinationId && /^\d+$/.test(String(req.query.destinationId))
      ? Number(req.query.destinationId) : null;
    const unit = destId ? getUnitByDestinationId(destId) : null;
    const formerCodes = unit ? parseFormerCodes(req.query.formerCodes || req.query.former_codes, unit) : [];
    const isSubset = Boolean(unit?.merged && formerCodes.length > 0 && formerCodes.length < unit.formerUnits.length);
    const limit = Math.min(12, Math.max(2, parseInt(req.query.limit, 10) || 6));

    let where = "c.is_active = 1 AND (c.destination_id IS NULL OR d.is_active = 1) AND c.place_id NOT LIKE '%:cui:%'";
    const params = [];
    if (destId) {
      where += ' AND c.destination_id = ?';
      params.push(destId);
    }

    const rawRows = db.prepare(`
      SELECT c.* FROM candidate_places c
      LEFT JOIN destinations d ON d.id = c.destination_id
      WHERE ${where}
    `).all(...params).map(hydratePlace)
      .filter(p => !isSubset || (p.former_province_code && formerCodes.includes(p.former_province_code)));

    // Real interaction counts over last 30 days
    const recentViews = new Map();
    try {
      const viewRows = db.prepare(`
        SELECT place_id, COUNT(*) as cnt
        FROM place_views
        WHERE place_id IS NOT NULL AND created_at >= datetime('now','localtime','-30 days')
        GROUP BY place_id
      `).all();
      for (const r of viewRows) recentViews.set(r.place_id, r.cnt);
    } catch {}

    // Verified gallery images by place_id
    const galleryByPlace = new Map();
    try {
      const imgRows = db.prepare("SELECT * FROM place_images WHERE status = 'active' ORDER BY is_cover DESC, quality_score DESC").all();
      for (const img of imgRows) {
        if (!img.place_id) continue;
        if (!galleryByPlace.has(img.place_id)) galleryByPlace.set(img.place_id, []);
        galleryByPlace.get(img.place_id).push({
          url: img.url,
          author: img.author,
          license: img.license,
          attribution: img.attribution,
          isVerifiedLocation: Boolean(img.is_verified_location),
          isIllustration: Boolean(img.is_illustration),
          isCover: Boolean(img.is_cover)
        });
      }
    } catch {}

    function decorateCard(p) {
      const recentSignal = (recentViews.get(p.place_id) || 0) + (p.view_count || 0) + (p.save_count || 0) * 2;
      const isFresh = Boolean(p.checked_at && Date.parse(p.checked_at) >= Date.now() - 14 * 86400000);
      const popularityBadge = recentSignal >= 3
        ? `${recentSignal} lượt quan tâm gần đây`
        : (isFresh ? 'Mới cập nhật' : 'Ban biên tập gợi ý');
      const confidenceLabel = p.coord_status === 'verified' && p.source_url
        ? 'Đã xác minh nguồn & tọa độ'
        : (p.coord_status === 'verified' ? 'Đã xác minh tọa độ' : 'Đang bổ sung thông tin');
      const gallery = galleryByPlace.get(p.place_id) || [];
      return {
        ...p,
        recentSignal,
        popularityBadge,
        confidenceLabel,
        gallery: gallery.slice(0, 4)
      };
    }

    const decorated = rawRows.map(decorateCard);

    const featured = [...decorated]
      .sort((a, b) =>
        Number(b.image_verified) - Number(a.image_verified) ||
        Number(b.coord_status === 'verified') - Number(a.coord_status === 'verified') ||
        (b.data_confidence || 0) - (a.data_confidence || 0) ||
        b.recentSignal - a.recentSignal ||
        a.name.localeCompare(b.name, 'vi')
      )
      .slice(0, limit);

    const trending = [...decorated]
      .sort((a, b) =>
        b.recentSignal - a.recentSignal ||
        String(b.checked_at || '').localeCompare(String(a.checked_at || '')) ||
        Number(b.coord_status === 'verified') - Number(a.coord_status === 'verified')
      )
      .slice(0, limit);

    const eco = decorated
      .filter(p => p.entity_type === 'eco' || (p.tags || []).some(t => /sinh thai|thien nhien/i.test(normalizeAdminText(t))))
      .sort((a, b) =>
        Number(b.image_verified) - Number(a.image_verified) ||
        Number(b.coord_status === 'verified') - Number(a.coord_status === 'verified') ||
        b.recentSignal - a.recentSignal ||
        a.name.localeCompare(b.name, 'vi')
      )
      .slice(0, limit);

    // Culinary section combines verified dining venues + regional specialties (strictly typed!)
    let culinary = [];
    try {
      const venues = db.prepare(`
        SELECT * FROM dining_venues
        WHERE is_active = 1 AND open_status != 'closed' ${destId ? 'AND destination_id = ?' : ''}
        ORDER BY hours_verified DESC, price_verified DESC, name ASC
      `).all(...(destId ? [destId] : []))
        .filter(v => !isSubset || (v.former_province_code && formerCodes.includes(v.former_province_code)))
        .slice(0, limit)
        .map(v => {
          const u = getUnitByDestinationId(v.destination_id);
          return {
            place_id: v.venue_id,
            entity_type: 'venue',
            name: v.name,
            destination_id: v.destination_id,
            destination_name: u?.name || '',
            official_name: u?.officialName || '',
            former_province: v.former_province,
            former_province_code: v.former_province_code,
            former_area_note: formatFormerAreaNote(v.former_province, u?.officialName || ''),
            address: v.address,
            phone: v.phone || null,
            opening_hours: v.opening_hours,
            hours_verified: Boolean(v.hours_verified),
            serves_late_night: Boolean(v.serves_late_night),
            price_range_vnd: v.price_min_vnd != null ? `${v.price_min_vnd}–${v.price_max_vnd || v.price_min_vnd} ₫/người` : null,
            price_verified: Boolean(v.price_verified),
            lat: v.coord_status === 'verified' ? v.lat : null,
            lng: v.coord_status === 'verified' ? v.lng : null,
            coord_status: v.coord_status,
            description: v.opening_hours ? `Giờ phục vụ: ${v.opening_hours}${v.hours_verified ? '' : ' (cần kiểm tra)'}` : 'Quán ăn địa phương',
            popularityBadge: 'Ban biên tập gợi ý',
            confidenceLabel: v.hours_verified ? 'Đã xác minh giờ phục vụ' : 'Đang cập nhật giờ mở cửa',
            url: `/destination-detail.html?id=${v.destination_id}#sec-cuisine`
          };
        });
      const specialties = db.prepare(`
        SELECT * FROM regional_specialties
        WHERE is_active = 1 ${destId ? 'AND destination_id = ?' : ''}
        ORDER BY name ASC
      `).all(...(destId ? [destId] : []))
        .filter(s => !isSubset || (s.former_province_code && formerCodes.includes(s.former_province_code)))
        .slice(0, limit)
        .map(s => {
          const u = getUnitByDestinationId(s.destination_id);
          return {
            place_id: s.specialty_id,
            entity_type: 'specialty',
            food_role: s.food_role,
            name: s.name,
            destination_id: s.destination_id,
            destination_name: u?.name || '',
            official_name: u?.officialName || '',
            former_province: s.former_province,
            former_province_code: s.former_province_code,
            former_area_note: formatFormerAreaNote(s.former_province, u?.officialName || ''),
            address: `Đặc sản vùng ${s.former_province || u?.name || ''}`,
            phone: null,
            description: s.origin_story || '',
            popularityBadge: s.food_role === 'takeaway_gift' ? 'Quà mang về đặc sản' : 'Đặc sản địa phương',
            confidenceLabel: s.source_name || 'Ban biên tập gợi ý',
            url: `/destination-detail.html?id=${s.destination_id}#sec-cuisine`
          };
        });
      culinary = [...venues, ...specialties].slice(0, limit);
    } catch {}

    return res.json({
      success: true,
      data: {
        featured: { title: 'Nổi bật', items: featured },
        trending: { title: 'Được quan tâm gần đây', items: trending },
        eco: { title: 'Sinh thái & thiên nhiên', items: eco },
        culinary: { title: 'Ẩm thực địa phương', items: culinary }
      }
    });
  } catch (err) {
    console.error('Explore sections error:', err);
    return res.status(500).json({ success: false, error: 'Không tải được các chuyên mục khám phá' });
  }
});

// ── POST /api/places/:placeId/view ─────────────────────────────
router.post('/:placeId/view', (req, res) => {
  try {
    const db = getDb();
    const placeId = String(req.params.placeId || '').trim();
    const actionType = ['view', 'save', 'add_to_trip'].includes(req.body?.actionType) ? req.body.actionType : 'view';
    const row = db.prepare('SELECT place_id, destination_id FROM candidate_places WHERE place_id = ?').get(placeId);
    if (!row) return res.status(404).json({ success: false, error: 'Không tìm thấy địa điểm' });
    db.prepare('INSERT INTO place_views (place_id, destination_id, action_type) VALUES (?, ?, ?)').run(row.place_id, row.destination_id, actionType);
    if (actionType === 'save' || actionType === 'add_to_trip') {
      db.prepare('UPDATE candidate_places SET save_count = save_count + 1 WHERE place_id = ?').run(row.place_id);
    } else {
      db.prepare('UPDATE candidate_places SET view_count = view_count + 1 WHERE place_id = ?').run(row.place_id);
    }
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ success: false, error: 'Không ghi nhận được lượt tương tác' });
  }
});

// ── GET /api/places/:placeId/images ────────────────────────────
router.get('/:placeId/images', (req, res) => {
  try {
    const db = getDb();
    const images = db.prepare(`
      SELECT id, place_id, url, caption, author, license, license_url, attribution,
             source_name, source_url, is_verified_location, is_illustration, is_cover, quality_score, width, height
      FROM place_images
      WHERE place_id = ? AND status = 'active'
      ORDER BY is_cover DESC, quality_score DESC, id ASC
    `).all(req.params.placeId);
    return res.json({ success: true, total: images.length, data: images });
  } catch {
    return res.status(500).json({ success: false, error: 'Không tải được thư viện ảnh' });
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
