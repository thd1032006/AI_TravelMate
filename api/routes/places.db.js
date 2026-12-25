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

const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const router = express.Router();
const { getDb } = require('../../database/db');
const { optionalAuth } = require('../../backend/middleware/auth.middleware');
const { authMiddleware } = require('./auth.db');
const { contribute } = require('../services/planner-places');
const { approvedSql, tableHasColumn } = require('../../backend/services/moderation-columns');
const { decorate, media } = require('../../backend/services/review-media.service');
const { provinceSql } = require('../../backend/services/review-feed');
const { catalog, buildCatalog } = require('../services/travel-data');
const { culinaryIndex, getSearchIndex } = require('../../backend/services/search-index');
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
const { normalizeTourismTypesList, normalizeTourismTypeCode, TOURISM_TYPE_MAP, TOURISM_TYPE_CODES, resolveTourismCodesFromSelections } = require('../../database/tourism-types-config');

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function parseList(raw) {
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const { publicPoint, routingMetadata } = require('../../backend/services/coordinate-review');

function hydratePlace(row) {
  row = publicPoint(row);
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
    ...routingMetadata(row),
    food_role: row.food_role || null,
    meal_slots: parseList(row.meal_slots),
    dietary_tags: parseList(row.dietary_tags),
    lat: hasVerifiedCoords ? coordCheck.lat : null,
    lng: hasVerifiedCoords ? coordCheck.lng : null,
    coord_status: hasVerifiedCoords ? 'verified' : (row.coord_status === 'pending_verification' ? 'pending_verification' : 'missing'),
    coord_source: row.coord_source || null,
    record_origin: row.record_origin,
    address: rawSpecific,
    specific_address: addrInfo.verified ? addrInfo.address : null,
    address_verified: addrInfo.verified || Boolean(row.address_verified),
    display_address: addrInfo.address,
    google_maps_url: googleMapsUrl,
    is_large_attraction: Boolean(row.is_large_attraction),
    recommended_duration_min: row.recommended_duration_min != null ? Number(row.recommended_duration_min) : null,
    max_duration_min: row.max_duration_min != null ? Number(row.max_duration_min) : null,
    in_park_dining: Boolean(row.in_park_dining),
    avg_cost_vnd: row.price_verified || Number(row.avg_cost_vnd) > 0 ? Number(row.avg_cost_vnd) : null,
    avg_duration_min: Number(row.recommended_duration_min || row.avg_duration_min) || 90,
    opening_hours: row.opening_hours || null,
    best_time: row.best_time || null,
    tourism_types: normalizeTourismTypesList(row.tourism_types_json),
    tags: parseList(row.tags),
    aliases: parseList(row.aliases),
    rating: Number(row.rating) || (row.record_origin==='planner' ? 0 : 4.5),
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
    ...routingMetadata(place),
    lat: hasCoords ? Number(place.latitude) : null,
    lng: hasCoords ? Number(place.longitude) : null,
    coord_status: place.coord_status || (hasCoords ? 'verified' : 'missing'),
    image_url: place.image || null,
    description: place.reason || '',
    url: place.url || null,
    tourism_types: normalizeTourismTypesList(place.tourismTypes || place.tourism_types),
    tags: [],
    aliases: Array.isArray(place.aliases) ? place.aliases : []
  };
}

/** Build destination-level and attraction-level tourism_types lookup maps from destination rows. */
function buildDestinationTypeMaps(destRows) {
  const destTypeMap = new Map();
  const attTypeByDestName = new Map();
  for (const d of destRows) {
    try {
      const parsedDestTypes = JSON.parse(d.tourism_types || '[]');
      const normDestCodes = normalizeTourismTypesList(Array.isArray(parsedDestTypes) ? parsedDestTypes : []);
      destTypeMap.set(Number(d.id), normDestCodes.slice(0, 2));
    } catch { destTypeMap.set(Number(d.id), []); }
    try {
      const atts = JSON.parse(d.attractions || '[]');
      if (Array.isArray(atts)) {
        for (const a of atts) {
          if (!a?.name) continue;
          const rawTypes = Array.isArray(a.tourismTypes) ? a.tourismTypes : (Array.isArray(a.tourism_types) ? a.tourism_types : []);
          const codes = normalizeTourismTypesList(rawTypes);
          if (codes.length) attTypeByDestName.set(`${d.id}:${normalizeAdminText(a.name)}`, codes);
        }
      }
    } catch {}
  }
  return { destTypeMap, attTypeByDestName };
}

/** Resolve tourism_types for a place using explicit codes, attraction overrides, keyword inference, or parent destination fallback. */
function resolveEnrichedTourismTypes(place, { attTypeByDestName, destTypeMap }) {
  if (Array.isArray(place.tourism_types) && place.tourism_types.length) {
    return place.tourism_types;
  }
  const attKey = `${place.destination_id || 0}:${normalizeAdminText(place.name)}`;
  const fromAtt = attTypeByDestName.get(attKey);
  if (fromAtt?.length) return [...fromAtt];
  const inferred = resolveTourismCodesFromSelections([place.name, place.category, place.description]);
  if (inferred.length) return inferred.slice(0, 3);
  if (place.destination_id && destTypeMap.has(Number(place.destination_id))) {
    return [...destTypeMap.get(Number(place.destination_id))];
  }
  return [];
}

async function loadPublishedPlaces(db, { includeCuisine = false, keepBranches = false } = {}) {
  const cpMod = await approvedSql(db, 'candidate_places', 'c');
  const cpSql = `
    SELECT c.* FROM candidate_places c
    LEFT JOIN destinations d ON d.id = c.destination_id
    WHERE c.is_active = 1${cpMod}
      AND (c.destination_id IS NULL OR d.is_active = 1)
      ${includeCuisine ? '' : "AND c.place_id NOT LIKE '%:cui:%'"}
  `;
  // Use the same two reads for coordinates, search records and tourism types.
  const [candidateRows, destRows] = await Promise.all([
    db.all(cpSql),
    db.all('SELECT id, name, location, category, description, image_url, lat, lng, attractions, tourism_types FROM destinations WHERE is_active = 1 ORDER BY id')
  ]);
  const available = candidateRows.filter(row => !['closed','temp_closed'].includes(row.open_status));
  const candidates = available.map(hydratePlace);
  // Reuse only a verified photo of this exact ID when the search card is empty.
  if (candidates.some(p => !p.image_url) && await db.get("SELECT 1 FROM sqlite_master WHERE type='table' AND name='place_images'")) {
    const photos = await db.all(`SELECT place_id, destination_id, url, attribution, license, source_url FROM place_images
      WHERE status='active' AND is_verified_location=1 AND is_illustration=0
      ORDER BY is_cover DESC, quality_score DESC, id ASC`);
    const byId = new Map(candidates.map(p => [p.place_id,p]));
    for (const photo of photos) {
      const p = byId.get(photo.place_id);
      if (p && !p.image_url && p.destination_id===photo.destination_id && photo.url) {
        Object.assign(p,{image_url:photo.url,image_verified:true,image_attribution:photo.attribution,
          image_license:photo.license,image_source_url:photo.source_url});
      }
    }
  }
  const attractions = includeCuisine ? candidateRows.filter(row => !/:cui:/i.test(row.place_id)) : candidateRows;
  const adminPlaces = buildCatalog(destRows, attractions).attractions.map(catalogRecord);

  // Merge without duplicating identical places in the same destination + former area
  const byKey = new Map();
  for (const p of candidates) {
    const key = `${p.destination_id || 0}:${normalizeAdminText(p.name)}`;
    if (!byKey.has(key)) {
      byKey.set(key, p);
    } else if ((!byKey.get(key).tourism_types || !byKey.get(key).tourism_types.length) && Array.isArray(p.tourism_types) && p.tourism_types.length) {
      byKey.get(key).tourism_types = [...p.tourism_types];
    }
  }
  for (const p of adminPlaces) {
    const key = `${p.destination_id || 0}:${normalizeAdminText(p.name)}`;
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, p);
    } else if ((!existing.tourism_types || !existing.tourism_types.length) && Array.isArray(p.tourism_types) && p.tourism_types.length) {
      existing.tourism_types = [...p.tourism_types];
    }
  }

  const typeMaps = buildDestinationTypeMaps(destRows);

  const list = [...byKey.values()];
  if (keepBranches) {
    const ids = new Set(list.map(p=>p.place_id));
    for (const branch of candidates) if (!ids.has(branch.place_id)) list.push(branch);
  }
  for (const p of list) {
    p.tourism_types = resolveEnrichedTourismTypes(p, typeMaps);
  }
  return list;
}

async function resolvePlaceTourismTypes(db, { placeId = null, placeName = null, destinationId = null } = {}) {
  const all = await loadPublishedPlaces(db, { includeCuisine: true });
  const cleanId = placeId ? String(placeId).trim() : '';
  const cleanName = normalizeAdminText(placeName || '');
  let hit = null;
  if (cleanId) hit = all.find(p => p.place_id === cleanId && (!destinationId || Number(p.destination_id) === Number(destinationId)));
  if (!hit && cleanName) {
    hit = all.find(p => (!destinationId || Number(p.destination_id) === Number(destinationId)) && normalizeAdminText(p.name) === cleanName);
  }
  if (hit && Array.isArray(hit.tourism_types) && hit.tourism_types.length) {
    return [...hit.tourism_types];
  }
  if (destinationId) {
    const row = await db.get('SELECT tourism_types FROM destinations WHERE id = ?', Number(destinationId));
    if (row?.tourism_types) {
      const codes = normalizeTourismTypesList(row.tourism_types);
      if (codes.length) return codes.slice(0, 2);
    }
  }
  return [];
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

function indexPlace(place) {
  const nameNorm = normalizeAdminText(place.name);
  const aliasNorms = (place.aliases || []).map(normalizeAdminText).filter(Boolean);
  const formerNorm = normalizeAdminText(place.former_province);
  const destNorm = normalizeAdminText(place.destination_name);
  const searchable = [
    nameNorm, aliasNorms.join(' '), formerNorm, destNorm, normalizeAdminText(place.official_name),
    normalizeAdminText(place.address), normalizeAdminText((place.tags || []).join(' '))
  ].join(' ');
  return { place, nameNorm, aliasNorms, formerNorm, destNorm, searchable };
}

function manualIndex(db) {
  return getSearchIndex(db,'manual',async () =>
    (await loadPublishedPlaces(db,{keepBranches:true})).map(indexPlace));
}

// Resolve a whole proposal in one pass. An ambiguous name is not a location.
async function resolvePlannerDraft(db,draft,plan) {
  const {manualDays} = require('../../public/js/planner-model');
  const province = value => resolveAdminUnit(value)?.unit?.name;
  const allowed = new Set([plan.startingLocation,...(plan.destinations || []).map(d=>d.name || d)].map(province).filter(Boolean));
  const [entries,venues] = await Promise.all([manualIndex(db),culinaryIndex(db)]);
  const byId = new Map(), byName = new Map();
  for (const {place} of [...entries,...venues.map(indexPlace)]) {
    if (!allowed.has(place.destination_name) || place.entity_type==='specialty') continue;
    byId.set(place.place_id,place);
    const key = place.destination_name+':'+normalizeAdminText(place.name);
    byName.set(key,byName.has(key)?null:place);
  }
  const days = manualDays(draft.days,plan,value=>{
    const name=province(value);
    return allowed.has(name) ? name : null;
  });
  for (const [index,day] of days.entries()) for (const [i,a] of day.activities.entries()) {
    const raw = draft.days[index].activities[i];
    if (raw.manualActivity || !a.aiSuggested || a.isIntercityTransit) continue;
    const found = byId.get(raw.placeId || raw.place_id) || byName.get(a.destination_name+':'+normalizeAdminText(a.place));
    if (!found || ['transport','di_chuyen','specialty','dac_san'].includes(raw.type)) {
      a.placeId=null;
      delete a.ferryRequired;
      delete a.accessUnknown;
      continue;
    }
    a.destination_name=found.destination_name;
    a.type=placeActivityType(found);
    if (found.coord_status!=='verified' || found.lat==null || found.lng==null) {
      Object.assign(a,{lat:null,lng:null,placeId:null,showOnMap:false,accessUnknown:false,ferryRequired:false});
      continue;
    }
    Object.assign(a,{
      placeId:found.place_id,place:found.name,address:found.address || a.address,
      lat:found.lat,lng:found.lng,locationStatus:'verified',coord_status:'verified',coordStatus:'verified',
      approximate:false,showOnMap:true,show_on_map:true,unverifiedVenue:false,
      ferryRequired:!!found.ferryRequired,accessUnknown:!!found.accessUnknown,attachLocation:false,
      catalogImage:found.image_url || null
    });
  }
  return {...draft,days};
}

async function loadPendingExactPlace(db, options, destAdminMatch) {
  const userId = Number(options.allowPendingForUserId);
  const exactId = String(options.exactId || '').trim();
  if (!exactId || !Number.isInteger(userId) || userId <= 0) return null;

  if (options.activityType === 'food') {
    const [hasMod, hasSub, hasImg] = await Promise.all([
      tableHasColumn(db, 'dining_venues', 'moderation_status'),
      tableHasColumn(db, 'dining_venues', 'submitted_by'),
      tableHasColumn(db, 'dining_venues', 'image_url')
    ]);
    if (hasMod && hasSub) {
      const v = await db.get(`
        SELECT v.*, d.name AS destination_name
        FROM dining_venues v
        JOIN destinations d ON d.id = v.destination_id
        WHERE v.venue_id = ? AND v.is_active = 1 AND d.is_active = 1
          AND v.open_status NOT IN ('closed','temp_closed')
          AND v.moderation_status = 'pending' AND v.submitted_by = ?
      `, exactId, userId);
      if (v) {
        if (destAdminMatch?.unit && Number(v.destination_id) !== Number(destAdminMatch.unit.destinationId)) return null;
        const unit = getUnitByDestinationId(v.destination_id);
        return {
          place_id: v.venue_id,
          entity_type: 'venue',
          name: v.name,
          destination_id: v.destination_id,
          destination_name: unit?.name || v.destination_name || '',
          official_name: unit?.officialName || v.destination_name || '',
          former_province: v.former_province || null,
          former_province_code: v.former_province_code || null,
          address: v.address || '',
          lat: v.coord_status === 'verified' ? v.lat : null,
          lng: v.coord_status === 'verified' ? v.lng : null,
          coord_status: v.coord_status || 'missing',
          image_url: hasImg ? (v.image_url || null) : null,
          category: 'an_uong',
          aliases: [],
          tags: [],
          tourism_types: [],
          moderation_status: 'pending',
          url: '/destination-detail.html?id=' + v.destination_id + '&food=' + encodeURIComponent(v.venue_id) + '#sec-cuisine'
        };
      }
    }
  }

  const [hasCpMod, hasCpSub] = await Promise.all([
    tableHasColumn(db, 'candidate_places', 'moderation_status'),
    tableHasColumn(db, 'candidate_places', 'submitted_by')
  ]);
  if (!hasCpMod || !hasCpSub) return null;
  const row = await db.get(`
    SELECT c.* FROM candidate_places c
    LEFT JOIN destinations d ON d.id = c.destination_id
    WHERE c.place_id = ? AND c.is_active = 1 AND c.open_status NOT IN ('closed','temp_closed')
      AND (c.destination_id IS NULL OR d.is_active = 1)
      AND c.moderation_status = 'pending' AND c.submitted_by = ?
  `, exactId, userId);
  if (!row) return null;
  const hydrated = hydratePlace(row);
  if (destAdminMatch?.unit && Number(hydrated.destination_id) !== Number(destAdminMatch.unit.destinationId)) return null;
  if (options.activityType && placeActivityType(hydrated, normalizeAdminText(hydrated.name)) !== options.activityType) return null;
  return hydrated;
}

async function searchPublishedPlaces(db, options = {}) {
  const rawQuery = String(options.q || '').trim().slice(0, 200);
  const query = normalizeAdminText(rawQuery);
  const tokens = query.split(/\s+/).filter(Boolean);
  const rawDest = String(options.destination || '').trim().slice(0, 200);
  const rawDestinationsList = Array.isArray(options.destinations)
    ? options.destinations
    : String(options.destinations || '').split(/[,;|]+/);
  const allowedDestList = rawDestinationsList.map(s => String(s || '').trim()).filter(Boolean);
  const resolvedAllowedUnits = allowedDestList.map(name => ({
    raw: name,
    norm: normalizeAdminText(name),
    match: /^\d+$/.test(name) ? { unit: getUnitByDestinationId(Number(name)) } : resolveAdminUnit(name)
  }));
  const allowedDestIds = new Set(
    resolvedAllowedUnits.map(item => Number(item.match?.unit?.destinationId)).filter(id => Number.isFinite(id) && id > 0)
  );
  const destFilter = normalizeAdminText(rawDest);
  const scopeMode = String(options.scope || (rawDest || resolvedAllowedUnits.length ? 'day' : 'all')).toLowerCase(); // 'day' | 'all'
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

  const keepBranches = Boolean(options.activityType);
  const allPlaces = await (keepBranches ? manualIndex(db) : getSearchIndex(db, includeCuisine ? 'withCuisine' : 'attractions', async () => {
    const places = await loadPublishedPlaces(db, { includeCuisine });
    return places.map(indexPlace);
  }));
  const food = options.activityType === 'food' || options.includeDining && query
    ? (await culinaryIndex(db)).map(indexPlace) : [];
  const requestedTourismTypes = normalizeTourismTypesList(options.tourismTypes || options.tourismType);

  const allowAccommodation = options.activityType === 'accommodation' || options.includeAccommodation === true;
  const scored = [];
  for (const { place, nameNorm, aliasNorms, formerNorm, destNorm, searchable } of [...allPlaces, ...food]) {
    if (!allowAccommodation && placeActivityType(place, nameNorm) === 'accommodation') continue;
    if (options.activityType) {
      if (options.exactId && place.place_id!==options.exactId) continue;
      const kind = placeActivityType(place,nameNorm);
      if (kind !== options.activityType || place.entity_type === 'specialty' || /:cui:/.test(place.place_id)) continue;
      if (rawDest && (!destAdminMatch?.unit || Number(place.destination_id) !== Number(destAdminMatch.unit.destinationId))) continue;
    }
    if (category && place.category !== category) continue;
    if (requestedTourismTypes.length && !(place.tourism_types || []).some(t => requestedTourismTypes.includes(t))) continue;

    // When scopeMode === 'day' and a destination or destinations list is active, strictly scope to those provinces
    if (scopeMode === 'day' && rawDest && !matchesDestinationFilter(place, destFilter, destAdminMatch, rawDest)) {
      continue;
    } else if (scopeMode === 'day' && !rawDest && resolvedAllowedUnits.length) {
      const pid = Number(place.destination_id);
      const matchesById = Number.isFinite(pid) && allowedDestIds.has(pid);
      const matchesByName = resolvedAllowedUnits.some(item => {
        return destNorm.includes(item.norm) || formerNorm.includes(item.norm);
      });
      if (!matchesById && !matchesByName) continue;
      if (matchesById && requestedScopeMode !== 'all' && !resolvedAllowedUnits.some(({match}) =>
        match?.unit?.destinationId === pid && (!match.isFormerOnly || match.formerUnit.oldCode === place.former_province_code))) continue;
    }

    // HARD FILTER by formerCodes BEFORE ranking & pagination! Never auto-assign unknown former_province_code.
    if (activeRegionScope && !matchesRegionScope(place, activeRegionScope)) {
      continue;
    }

    const matchesQueryAdmin = Boolean(queryAdminMatch && Number(place.destination_id) === queryAdminMatch.unit.destinationId);
    const matchesPhrase = query ? (` ${searchable} `).includes(` ${query} `) : true;

    // When querying an explicit former province (e.g. "Hải Dương", "Hà Giang"), strictly enforce its oldCode!
    if (queryAdminMatch?.isFormerOnly && queryAdminMatch.formerUnit) {
      const targetCode = queryAdminMatch.formerUnit.oldCode;
      const inTargetFormer = Number(place.destination_id) === queryAdminMatch.unit.destinationId &&
        place.former_province_code === targetCode;
      if (!inTargetFormer) continue;
    } else if (query && !matchesQueryAdmin && !matchesPhrase && !matchesTokensWordAware(searchable, tokens)) {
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
    if (options.activityType && place.record_origin==='planner') score += 6;
    score += Math.min(5, Number(place.rating) || 0);

    scored.push({ place, score });
  }

  if (!scored.length && options.exactId && options.allowPendingForUserId) {
    const pendingExact = await loadPendingExactPlace(db, options, destAdminMatch);
    if (pendingExact && (!activeRegionScope || matchesRegionScope(pendingExact, activeRegionScope))) {
      scored.push({ place: pendingExact, score: 300 });
    }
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
    const key = (options.activityType || ['venue','specialty'].includes(place.entity_type)) ? place.place_id : `${place.destination_id || 0}:${normalizeAdminText(place.name)}:${normalizeAdminText(place.former_province)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(place);
  }

  const total = deduped.length;
  const start = (page - 1) * limit;
  // Planner callers may enrich returned places. Keep cached records immutable.
  const sliced = structuredClone(deduped.slice(start, start + limit));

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
function placeActivityType(place,nameNorm=normalizeAdminText(place.name)) {
  if (place.entity_type === 'venue' || ['an_uong','ca_phe','restaurant'].includes(place.category)) return 'food';
  if (['hotel','homestay','accommodation','stay','luu_tru','lodging'].some(k =>
    place.category === k || place.entity_type === k) ||
    (place.record_origin!=='planner' && /\b(khach san|homestay|hotel|hostel|resort|khu nghi duong|nha nghi)\b/.test(nameNorm))) return 'accommodation';
  return 'sightseeing';
}

router.post('/contribute',authMiddleware,async (req,res,next)=>{
  try {
    const data = await contribute(getDb(),req.user.id,req.body || {});
    return res.status(data.created?201:200).json({success:true,data});
  } catch (error) {
    if (error.code==='TRIP_VALIDATION') return res.status(400).json({success:false,error:error.message,field:error.field});
    next(error);
  }
});

router.get('/airports', (_req,res) => {
  const { VIETNAM_AIRPORTS_22 } = require('../../backend/services/airports.service');
  res.json({success:true,data:VIETNAM_AIRPORTS_22.map(({iata,name,lat,lng})=>({iata,name,lat,lng}))});
});

router.get('/search', async (req, res) => {
  try {
    const db = getDb();
    const result = await searchPublishedPlaces(db, {
      q: req.query.q,
      destination: req.query.destination,
      destinations: req.query.destinations,
      scope: req.query.scope,
      scopeMode: req.query.scopeMode || req.query.scope_mode,
      formerCodes: req.query.formerCodes || req.query.former_codes,
      activityType: req.query.activityType,
      category: req.query.category,
      tourismTypes: req.query.tourismTypes || req.query.tourismType,
      includeDining: req.query.dining === 'true',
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
router.get('/candidates', async (req, res) => {
  try {
    const db = getDb();
    const destination = req.query.destination ? String(req.query.destination).trim() : '';
    const category = req.query.category ? String(req.query.category).trim() : '';
    const limit = Math.min(80, Math.max(1, parseInt(req.query.limit, 10) || 30));

    if (!destination) {
      return res.status(400).json({ success: false, error: 'Vui lòng cung cấp destination' });
    }

    const result = await searchPublishedPlaces(db, {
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

// ── Helpers for Explore Reviewed/Experience Posts ─────────────
function mapExplorePostRow(row, viewerId, destinationId) {
  const resolvedDestId = destinationId || row.destination_id;
  const unit = getUnitByDestinationId(resolvedDestId);
  const provinceName = unit?.name || row.dest_name || '';
  return {
    entity_type: 'post',
    id: row.id,
    communityPostId: row.id,
    place_id: row.place_id || `post:${row.id}`,
    name: row.place_name || row.title,
    title: row.title,
    placeName: row.place_name || null,
    destination_id: resolvedDestId,
    destination_name: provinceName,
    official_name: unit?.officialName || provinceName,
    description: row.description || (row.content ? String(row.content).slice(0, 180) : ''),
    content: row.content || row.description || '',
    image_url: row.coverImage,
    ...media(row.cover,row.images),
    visitMonth:row.visitMonth,
    destinationIds:row.destinationIds,
    destinations:row.destinationIds.map(id => getUnitByDestinationId(id)?.name).filter(Boolean),
    rating: row.rating,
    userId: row.user_id,
    userName: row.user_name,
    userAvatar: row.user_avatar || (row.user_name ? row.user_name[0].toUpperCase() : 'U'),
    isMine: Boolean(viewerId && Number(viewerId) === Number(row.user_id)),
    postType: row.post_type || 'blog',
    category: row.category || 'general',
    categoryLabel: 'Cẩm nang trải nghiệm',
    likes: row.likes || 0,
    commentsCount: row.comments_count || 0,
    liked:Boolean(row.liked),
    createdAt: row.created_at,
    url: `/community.html?post=${row.id}`
  };
}

const featuredPlaceSql = `
  coalesce(ct.post_type, 'trip') != 'trip'
  AND ct.trip_id IS NULL
  AND (
    nullif(trim(coalesce(ct.place_id, r.place_id, '')), '') IS NOT NULL
    OR (
      nullif(trim(coalesce(ct.place_name, r.place_name, '')), '') IS NOT NULL
      AND lower(trim(coalesce(ct.place_name, r.place_name, ''))) NOT IN (
        lower(trim(coalesce(d.name, ''))),
        lower(trim(coalesce(d.official_name, '')))
      )
    )
  )`;

function isSpecificPlaceReviewRow(raw, mapped) {
  if ((raw.post_type || mapped.postType || 'trip') === 'trip' || raw.trip_id != null) return false;
  const placeId = String(raw.place_id || raw.review_place_id || '').trim();
  const placeName = String(raw.place_name || raw.review_place_name || mapped.placeName || '').trim();
  if (!placeId && !placeName) return false;
  if (!placeId) {
    const unit = getUnitByDestinationId(mapped.destination_id);
    const normPlace = placeName.toLowerCase();
    if (unit && (normPlace === unit.name.toLowerCase() || normPlace === unit.officialName.toLowerCase())) {
      return false;
    }
  }
  return true;
}

async function queryPublishedExplorePosts(db, viewerId, destId, minRating, limit, offset = 0, { placeOnly = false } = {}) {
  const params = [];
  let from = `FROM published_community ct JOIN users u ON ct.user_id=u.id
    LEFT JOIN reviews r ON r.id=ct.review_id AND r.user_id=ct.user_id
    LEFT JOIN destinations d ON d.id=ct.destination_id WHERE 1=1`;
  if (destId) {
    from += ' AND ' + provinceSql;
    params.push(destId,destId);
  }
  if (placeOnly) {
    from += ' AND ' + featuredPlaceSql;
  }
  if (minRating != null) {
    from += ' AND coalesce(ct.rating,r.rating) BETWEEN ? AND 5';
    params.push(Math.max(1,minRating));
  }
  const total = limit ? (await db.get('SELECT count(*) n '+from,...params)).n : null;
  const rows = await db.all(`SELECT ct.*,coalesce(ct.rating,r.rating) effective_rating,r.images review_images,
    r.place_name AS review_place_name, r.place_id AS review_place_id,
    coalesce(u.display_name,u.name) user_name,u.avatar user_avatar,
    d.tourism_types AS dest_tourism_types,
    EXISTS(SELECT 1 FROM community_likes WHERE community_trip_id=ct.id AND user_id=?) liked,
    (SELECT count(*) FROM community_comments WHERE post_id=ct.id AND coalesce(is_hidden,0)=0) comments_count
    ${from} ORDER BY ct.created_at DESC,ct.id DESC ${limit ? 'LIMIT ? OFFSET ?' : ''}`,
    viewerId,...params,...(limit ? [limit,offset] : []));
  const posts = await decorate(db,rows.map(row => ({
    ...row,
    place_name: row.place_name || row.review_place_name || null,
    place_id: row.place_id || row.review_place_id || null,
    rating: row.effective_rating
  })));
  return {total,items:posts.map(raw => ({raw,mapped:mapExplorePostRow(raw,viewerId,destId)}))};
}

// ── GET /api/places/explore-posts ──────────────────────────────
router.get('/explore-posts', optionalAuth, async (req, res) => {
  try {
    const db = getDb();
    const destId = req.query.destinationId && /^\d+$/.test(String(req.query.destinationId))
      ? Number(req.query.destinationId) : null;
    const minRating = req.query.minRating != null ? Number(req.query.minRating) : null;
    const placeOnlyRaw = req.query.placeOnly != null ? String(req.query.placeOnly).toLowerCase() : null;
    const limit = Math.min(60, Math.max(1, parseInt(req.query.limit, 10) || 40));
    const viewerId = req.user?.id ?? null;
    if ((req.query.destinationId != null && !getUnitByDestinationId(destId)) ||
        (minRating != null && !Number.isFinite(minRating)) ||
        (placeOnlyRaw != null && !['0', '1', 'true', 'false'].includes(placeOnlyRaw))) {
      return res.status(400).json({success:false,error:'Bộ lọc không hợp lệ.'});
    }
    const placeOnly = placeOnlyRaw === '1' || placeOnlyRaw === 'true'
      || (minRating != null && minRating >= 4 && placeOnlyRaw !== '0' && placeOnlyRaw !== 'false');
    const offset = Math.max(0,parseInt(req.query.offset,10) || 0);
    const {items,total} = await queryPublishedExplorePosts(db,viewerId,destId,minRating,limit,offset,{placeOnly});
    res.set('Cache-Control', 'no-store');
    return res.json({
      success: true,
      data: items.map(r => r.mapped),
      total, offset
    });
  } catch (err) {
    console.error('Explore posts error:', err);
    return res.status(500).json({ success: false, error: 'Không tải được bài viết khám phá' });
  }
});

// ── GET /api/places/explore-sections ───────────────────────────
// Returns "Nổi bật" (approved posts/reviews >= 4 stars, NO fake content),
// "Được quan tâm gần đây" (posts in provinces user recently liked/commented on, NO fake content),
// plus real DB eco & culinary discovery sections.
router.get('/explore-sections', optionalAuth, async (req, res) => {
  try {
    const db = getDb();
    const destId = req.query.destinationId && /^\d+$/.test(String(req.query.destinationId))
      ? Number(req.query.destinationId) : null;
    const unit = destId ? getUnitByDestinationId(destId) : null;
    const formerCodes = unit ? parseFormerCodes(req.query.formerCodes || req.query.former_codes, unit) : [];
    const isSubset = Boolean(unit?.merged && formerCodes.length > 0 && formerCodes.length < unit.formerUnits.length);
    const limit = Math.min(12, Math.max(2, parseInt(req.query.limit, 10) || 6));
    const viewerId = req.user?.id ?? null;

    const cpMod = await approvedSql(db, 'candidate_places', 'c');
    let where = `c.is_active = 1${cpMod} AND c.open_status NOT IN ('closed','temp_closed') AND coalesce(c.entity_type,'attraction') != 'accommodation' AND (c.destination_id IS NULL OR d.is_active = 1) AND c.place_id NOT LIKE '%:cui:%'`;
    const params = [];
    if (destId) {
      where += ' AND c.destination_id = ?';
      params.push(destId);
    }

    const rawRows = (await db.all(`
      SELECT c.* FROM candidate_places c
      LEFT JOIN destinations d ON d.id = c.destination_id
      WHERE ${where}
    `, ...params)).map(hydratePlace)
      .filter(p => (!isSubset || (p.former_province_code && formerCodes.includes(p.former_province_code))) && placeActivityType(p) !== 'accommodation');

    const recentViews = new Map();
    try {
      const viewRows = await db.all(`
        SELECT place_id, COUNT(*) as cnt
        FROM place_views
        WHERE place_id IS NOT NULL AND created_at >= datetime('now','localtime','-30 days')
        GROUP BY place_id
      `);
      for (const r of viewRows) recentViews.set(r.place_id, r.cnt);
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
      return { ...p, recentSignal, popularityBadge, confidenceLabel };
    }

    const decorated = rawRows.map(decorateCard);
    const requestedFeatType = normalizeTourismTypeCode(req.query.tourismType);
    const {items:allExplorePosts} = await queryPublishedExplorePosts(db,viewerId,destId);

    // 1. Nổi bật: approved specific-place reviews with rating >= 4 (no trips/itineraries, no fake/synthetic fallback!)
    const featured = (() => {
      let matching = allExplorePosts.filter(({ raw, mapped }) => {
        if (mapped.rating == null || mapped.rating < 4) return false;
        if (!isSpecificPlaceReviewRow(raw, mapped)) return false;
        if (destId && Number(mapped.destination_id) !== destId) return false;
        if (requestedFeatType) {
          let destTypes = [];
          try {
            const parsed = JSON.parse(raw.dest_tourism_types || '[]');
            if (Array.isArray(parsed)) destTypes = parsed.map(t => typeof t === 'string' ? t : t?.code).filter(Boolean);
          } catch {}
          const catMatch = String(mapped.category || '').toUpperCase() === requestedFeatType;
          return catMatch || destTypes.includes(requestedFeatType);
        }
        return true;
      });
      return shuffleArray(matching).slice(0, limit).map(({ mapped }) => mapped);
    })();

    // 2. Được quan tâm gần đây: posts about provinces/posts the logged-in user recently liked/commented on (NO fake fallback!)
    const trending = await (async () => {
      if (!viewerId) return [];
      const interactionTimes = new Map();
      const touch = (postId, ts) => {
        if (!postId) return;
        const prev = interactionTimes.get(postId) || '';
        if (!prev || String(ts || '') > prev) interactionTimes.set(postId, String(ts || ''));
      };
      for (const r of await db.all('SELECT community_trip_id as post_id, created_at FROM community_likes WHERE user_id = ? ORDER BY id DESC LIMIT 40', viewerId)) {
        touch(r.post_id, r.created_at);
      }
      for (const r of await db.all('SELECT post_id, created_at FROM community_comments WHERE user_id = ? AND coalesce(is_hidden,0) = 0 ORDER BY id DESC LIMIT 40', viewerId)) {
        touch(r.post_id, r.created_at);
      }
      for (const r of await db.all('SELECT c.post_id, c.created_at FROM comment_reactions cr JOIN community_comments c ON c.id = cr.comment_id WHERE cr.user_id = ? ORDER BY cr.comment_id DESC LIMIT 40', viewerId)) {
        touch(r.post_id, r.created_at);
      }
      if (!interactionTimes.size) return [];

      const touchedDestIds = new Set();
      const touchedProvKeys = new Set();
      for (const { mapped } of allExplorePosts) {
        if (!interactionTimes.has(mapped.id)) continue;
        if (mapped.destination_id) touchedDestIds.add(Number(mapped.destination_id));
        if (mapped.destination_name) touchedProvKeys.add(stripAdminPrefix(mapped.destination_name));
      }

      const matched = allExplorePosts
        .filter(({ mapped }) => {
          if (destId && Number(mapped.destination_id) !== destId) return false;
          if (interactionTimes.has(mapped.id)) return true;
          if (mapped.destination_id && touchedDestIds.has(Number(mapped.destination_id))) return true;
          if (mapped.destination_name && touchedProvKeys.has(stripAdminPrefix(mapped.destination_name))) return true;
          return false;
        })
        .sort((a, b) => {
          const aDirect = interactionTimes.has(a.mapped.id) ? 1 : 0;
          const bDirect = interactionTimes.has(b.mapped.id) ? 1 : 0;
          if (bDirect !== aDirect) return bDirect - aDirect;
          const aTs = interactionTimes.get(a.mapped.id) || String(a.mapped.createdAt || '');
          const bTs = interactionTimes.get(b.mapped.id) || String(b.mapped.createdAt || '');
          return bTs.localeCompare(aTs);
        })
        .slice(0, limit)
        .map(({ mapped }) => mapped);
      return matched;
    })();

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
      const dvMod = await approvedSql(db, 'dining_venues');
      const venues = (await db.all(`
        SELECT * FROM dining_venues
        WHERE is_active = 1 AND open_status NOT IN ('closed','temp_closed')${dvMod} ${destId ? 'AND destination_id = ?' : ''}
        ORDER BY hours_verified DESC, price_verified DESC, name ASC
      `, ...(destId ? [destId] : [])))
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
            image_url: v.image_url || null,
            description: v.opening_hours ? `Giờ phục vụ: ${v.opening_hours}${v.hours_verified ? '' : ' (cần kiểm tra)'}` : 'Quán ăn địa phương',
            popularityBadge: 'Ban biên tập gợi ý',
            confidenceLabel: v.hours_verified ? 'Đã xác minh giờ phục vụ' : 'Đang cập nhật giờ mở cửa',
            url: `/destination-detail.html?id=${v.destination_id}#sec-cuisine`
          };
        });
      const specialties = (await db.all(`
        SELECT * FROM regional_specialties
        WHERE is_active = 1 ${destId ? 'AND destination_id = ?' : ''}
        ORDER BY name ASC
      `, ...(destId ? [destId] : [])))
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
      culinary = Array.from({ length: limit }, (_, i) => [venues[i], specialties[i]]).flat().filter(Boolean).slice(0, limit);
    } catch (err) { console.warn('Explore culinary query failed', err.code || err.name); }

    res.set('Cache-Control', 'no-store');
    return res.json({
      success: true,
      data: {
        featured: {
          title: 'Nổi bật',
          randomizedByType: true,
          activeTourismType: requestedFeatType || 'all',
          items: featured
        },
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
router.post('/:placeId/view', async (req, res) => {
  try {
    const db = getDb();
    const placeId = String(req.params.placeId || '').trim();
    const actionType = ['view', 'save', 'add_to_trip'].includes(req.body?.actionType) ? req.body.actionType : 'view';
    const row = await db.get('SELECT place_id, destination_id FROM candidate_places WHERE place_id = ?', placeId);
    if (!row) return res.status(404).json({ success: false, error: 'Không tìm thấy địa điểm' });
    await db.run('INSERT INTO place_views (place_id, destination_id, action_type) VALUES (?, ?, ?)', row.place_id, row.destination_id, actionType);
    if (actionType === 'save' || actionType === 'add_to_trip') {
      await db.run('UPDATE candidate_places SET save_count = save_count + 1 WHERE place_id = ?', row.place_id);
    } else {
      await db.run('UPDATE candidate_places SET view_count = view_count + 1 WHERE place_id = ?', row.place_id);
    }
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ success: false, error: 'Không ghi nhận được lượt tương tác' });
  }
});

// ── GET /api/places/:placeId/images ────────────────────────────
router.get('/:placeId/images', async (req, res) => {
  try {
    const db = getDb();
    const images = await db.all(`
      SELECT id, place_id, url, caption, author, license, license_url, attribution,
             source_name, source_url, is_verified_location, is_illustration, is_cover, quality_score, width, height
      FROM place_images
      WHERE place_id = ? AND status = 'active'
      ORDER BY is_cover DESC, quality_score DESC, id ASC
    `, req.params.placeId);
    return res.json({ success: true, total: images.length, data: images });
  } catch {
    return res.status(500).json({ success: false, error: 'Không tải được thư viện ảnh' });
  }
});

let _cachedProvinceDetailsMap = null;
function loadExploreProvinceDetailsMap() {
  if (_cachedProvinceDetailsMap) return _cachedProvinceDetailsMap;
  const map = new Map();
  try {
    const raw = fs.readFileSync(path.join(__dirname, '..', '..', 'database', 'province-details-2026.json'), 'utf8');
    const parsed = JSON.parse(raw);
    for (const [k, v] of Object.entries(parsed || {})) {
      map.set(stripAdminPrefix(k), v);
      if (v?.provinceName) map.set(stripAdminPrefix(v.provinceName), v);
      if (v?.destinationId) map.set(String(v.destinationId), v);
    }
  } catch { /* ignore */ }
  _cachedProvinceDetailsMap = map;
  return _cachedProvinceDetailsMap;
}

const EXPLORE_KIND_META = {
  attraction: { label: 'Tham quan', icon: 'fa-solid fa-location-dot' },
  cuisine:    { label: 'Ẩm thực', icon: 'fa-solid fa-utensils' },
  festival:   { label: 'Lễ hội truyền thống', icon: 'fa-solid fa-torii-gate' },
  craft:      { label: 'Làng nghề & Trải nghiệm', icon: 'fa-solid fa-palette' }
};

async function getExploreSuggestions(db, options = {}) {
  const rawList = Array.isArray(options.destinations)
    ? options.destinations
    : String(options.destinations || options.destination || '').split(/[,;|]+/);
  const cleanedNames = rawList.map(s => String(s || '').trim()).filter(Boolean);
  const query = normalizeAdminText(String(options.q || '').trim());
  const queryTokens = query.split(/\s+/).filter(Boolean);
  const kindFilter = String(options.kind || 'all').toLowerCase();
  const limit = Math.min(80, Math.max(1, parseInt(options.limit, 10) || 40));

  const resolvedUnits = [];
  const areas = new Map();
  const seenDestIds = new Set();
  for (const name of cleanedNames) {
    const match = /^\d+$/.test(name)
      ? { unit: getUnitByDestinationId(Number(name)) }
      : resolveAdminUnit(name);
    const id = match?.unit?.destinationId;
    if (id) {
      if (!areas.has(id)) areas.set(id, new Set());
      areas.get(id).add(match.isFormerOnly ? match.formerUnit.oldCode : '*');
    }
    if (id && !seenDestIds.has(id)) {
      seenDestIds.add(id);
      resolvedUnits.push(match.unit);
    }
  }
  if (!resolvedUnits.length) {
    return { data: [], provinces: [], total: 0 };
  }

  const detailsMap = loadExploreProvinceDetailsMap();
  const unavailable = await db.all("SELECT destination_id, name FROM candidate_places WHERE open_status IN ('closed','temp_closed')");
  const blocked = new Set(unavailable.map(p => p.destination_id + ':' + normalizeAdminText(p.name)));
  const candidateRows = (await loadPublishedPlaces(db, { includeCuisine: false }))
    .filter(p => p.destination_id && seenDestIds.has(Number(p.destination_id)) && placeActivityType(p) !== 'accommodation');

  const items = [];
  const seenKey = new Set();
  const addItem = (item) => {
    const normName = normalizeAdminText(item.name);
    if (!normName || normName.length < 2 || blocked.has(item.destinationId + ':' + normName)) return;
    const key = [item.destinationId, item.kind, normName, item.venueId || ''].join(':');
    if (seenKey.has(key)) return;
    seenKey.add(key);
    items.push(item);
  };

  for (const unit of resolvedUnits) {
    const destRow = await db.get('SELECT id, name, attractions, cuisine, sections FROM destinations WHERE id = ? AND is_active = 1', unit.destinationId);
    if (!destRow) continue;
    const codes = areas.get(unit.destinationId);
    const accepts = code => codes.has('*') || codes.has(code);
    const jsonDetail = detailsMap.get(String(unit.destinationId)) || detailsMap.get(stripAdminPrefix(unit.name)) || null;
    let dbAtts = [], dbCuisine = [], dbSec = {};
    try { dbAtts = JSON.parse(destRow?.attractions || '[]'); } catch { dbAtts = []; }
    try { dbCuisine = JSON.parse(destRow?.cuisine || '[]'); } catch { dbCuisine = []; }
    try { dbSec = JSON.parse(destRow?.sections || '{}'); } catch { dbSec = {}; }

    // 1. Attractions from active candidate_places + destinations.attractions + JSON
    for (const cp of candidateRows.filter(p => Number(p.destination_id) === unit.destinationId)) {
      if (!accepts(cp.former_province_code)) continue;
      const isCraft = cp.entity_type === 'craft_village' || (cp.tourism_types || []).includes('CRA');
      const k = cp.category === 'an_uong' || cp.category === 'ca_phe' ? 'cuisine' : (isCraft ? 'craft' : 'attraction');
      addItem({
        name: cp.name,
        kind: k,
        kindLabel: EXPLORE_KIND_META[k].label,
        provinceName: unit.name,
        destinationId: unit.destinationId,
        placeId: cp.place_id,
        aliases: cp.aliases || [],
        subtitle: cp.former_province ? `${unit.name} (${cp.former_province})` : unit.name,
        desc: String(cp.description || '').slice(0, 120)
      });
    }
    if (codes.has('*')) for (const att of [...dbAtts, ...(Array.isArray(jsonDetail?.attractions) ? jsonDetail.attractions : [])]) {
      if (!att?.name) continue;
      addItem({
        name: att.name,
        kind: 'attraction',
        kindLabel: EXPLORE_KIND_META.attraction.label,
        provinceName: unit.name,
        destinationId: unit.destinationId,
        subtitle: att.formerProvince ? `${unit.name} (${att.formerProvince})` : unit.name,
        desc: String(att.desc || att.description || '').slice(0, 120)
      });
    }
    // 2. Craft villages
    const crafts = [...(Array.isArray(dbSec.craftVillages) ? dbSec.craftVillages : []), ...(Array.isArray(jsonDetail?.craftVillages) ? jsonDetail.craftVillages : [])];
    if (codes.has('*')) for (const cv of crafts) {
      if (!cv?.name) continue;
      addItem({
        name: cv.name,
        kind: 'craft',
        kindLabel: EXPLORE_KIND_META.craft.label,
        provinceName: unit.name,
        destinationId: unit.destinationId,
        subtitle: unit.name,
        desc: String(cv.desc || '').slice(0, 120)
      });
    }
    // 3. Cuisine & regional specialties
    const dvMod = await approvedSql(db, 'dining_venues');
    const venues = await db.all(`SELECT venue_id,name,address,former_province_code FROM dining_venues WHERE destination_id=? AND is_active=1 AND open_status NOT IN ('closed','temp_closed')${dvMod}`, unit.destinationId);
    for (const v of venues) {
      if (accepts(v.former_province_code)) addItem({
        name: v.name, kind: 'cuisine', kindLabel: 'Quán ăn', venueId: v.venue_id,
        provinceName: unit.name, destinationId: unit.destinationId, subtitle: v.address, desc: v.address
      });
    }
    const cuisineList = [];
    const specs = await db.all('SELECT specialty_id, name, former_province_code, origin_story FROM regional_specialties WHERE destination_id = ? AND is_active = 1', unit.destinationId);
    for (const s of specs) {
      if (accepts(s.former_province_code)) cuisineList.push({ name: s.name, desc: s.origin_story, id: s.specialty_id });
    }
    if (codes.has('*')) cuisineList.push(...dbCuisine, ...(Array.isArray(jsonDetail?.cuisine) ? jsonDetail.cuisine : []));
    for (const c of cuisineList) {
      const name = typeof c === 'string' ? c : c?.name;
      if (!name) continue;
      addItem({
        name,
        kind: 'cuisine',
        kindLabel: EXPLORE_KIND_META.cuisine.label,
        provinceName: unit.name,
        destinationId: unit.destinationId,
        subtitle: `${unit.name} · Đặc sản`,
        specialtyId: c.id,
        desc: typeof c === 'object' ? String(c.desc || '').slice(0, 120) : ''
      });
    }
    // 4. Traditional festivals & cultural celebrations
    const festivals = [...(Array.isArray(dbSec.festivals) ? dbSec.festivals : []), ...(Array.isArray(jsonDetail?.festivals) ? jsonDetail.festivals : [])];
    if (codes.has('*')) for (const f of festivals) {
      const name = typeof f === 'string' ? f : f?.name;
      if (!name) continue;
      addItem({
        name,
        kind: 'festival',
        kindLabel: EXPLORE_KIND_META.festival.label,
        provinceName: unit.name,
        destinationId: unit.destinationId,
        subtitle: `${unit.name} · Lễ hội`,
        desc: typeof f === 'object' ? String(f.desc || '').slice(0, 120) : ''
      });
    }
  }

  let filtered = items.filter(it => kindFilter === 'all' || it.kind === kindFilter);
  if (queryTokens.length) {
    filtered = filtered.map(it => {
      const nameNorm = normalizeAdminText(it.name);
      const provNorm = normalizeAdminText(it.provinceName);
      const descNorm = normalizeAdminText(`${it.kindLabel} ${it.desc}`);
      const full = `${nameNorm} ${provNorm} ${descNorm} ${normalizeAdminText((it.aliases || []).join(' '))}`;
      const match = matchesTokensWordAware(full, queryTokens);
      if (!match) return null;
      let score = 0;
      if (nameNorm === query) score += 200;
      else if (nameNorm.startsWith(query)) score += 140;
      else if (nameNorm.includes(query)) score += 100;
      else if (provNorm.includes(query)) score += 60;
      else score += 30;
      return { it, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score || a.it.name.localeCompare(b.it.name, 'vi')).map(x => x.it);
  } else {
    // Round-robin interleave provinces & kinds so default focus dropdown shows balanced variety
    const buckets = new Map();
    for (const it of filtered) {
      const key = `${it.provinceName}::${it.kind}`;
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(it);
    }
    const balanced = [];
    let more = true;
    while (balanced.length < limit && more) {
      more = false;
      for (const arr of buckets.values()) {
        if (balanced.length >= limit) break;
        if (arr.length) {
          balanced.push(arr.shift());
          more = true;
        }
      }
    }
    filtered = balanced;
  }

  return {
    data: filtered.slice(0, limit),
    provinces: resolvedUnits.map(u => u.name),
    total: filtered.length
  };
}

// ── GET /api/places/explore-suggestions ────────────────────────
router.get('/explore-suggestions', async (req, res) => {
  try {
    const db = getDb();
    const result = await getExploreSuggestions(db, {
      destinations: req.query.destinations || req.query.destination,
      q: req.query.q,
      kind: req.query.kind,
      limit: req.query.limit
    });
    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('Explore suggestions error:', err);
    return res.status(500).json({ success: false, error: 'Chưa lấy được gợi ý khám phá từ danh mục.' });
  }
});

// ── GET /api/places/:placeId ───────────────────────────────────
router.get('/:placeId', async (req, res) => {
  try {
    const db = getDb();
    const cpMod = await approvedSql(db, 'candidate_places', 'c');
    const place = await db.get(`
      SELECT c.* FROM candidate_places c
      LEFT JOIN destinations d ON d.id = c.destination_id
      WHERE c.place_id = ? AND c.is_active = 1${cpMod}
        AND coalesce(c.entity_type,'attraction') != 'accommodation'
        AND (c.destination_id IS NULL OR d.is_active = 1)
    `, req.params.placeId);
    const catalogPlace = place ? null : (await catalog(db)).places.find(entry => entry.id === req.params.placeId);
    if (!place && !catalogPlace) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy địa điểm' });
    }
    const data = place ? hydratePlace(place) : catalogRecord(catalogPlace);
    if (placeActivityType(data) === 'accommodation') {
      return res.status(404).json({ success: false, error: 'Không tìm thấy địa điểm' });
    }
    if (!Array.isArray(data.tourism_types) || !data.tourism_types.length) {
      const destRow = data.destination_id
        ? await db.get('SELECT id, tourism_types, attractions FROM destinations WHERE id = ? AND is_active = 1', Number(data.destination_id))
        : null;
      data.tourism_types = resolveEnrichedTourismTypes(data, buildDestinationTypeMaps(destRow ? [destRow] : []));
    }
    return res.json({
      success: true,
      data
    });
  } catch (err) {
    console.error('Place get error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi máy chủ' });
  }
});

router.searchPublishedPlaces = searchPublishedPlaces;
router.resolvePlannerDraft = resolvePlannerDraft;
router.getExploreSuggestions = getExploreSuggestions;
router.resolvePlaceTourismTypes = resolvePlaceTourismTypes;
module.exports = router;
