'use strict';
/**
 * backend/services/place-location.service.js
 * Centralizes verified specific address validation, coordinate integrity checks,
 * internal vs external provider ID separation (place_id vs google_place_id),
 * Google Maps deep-link construction, admin disambiguation lookup, and
 * idempotent legacy missing-coordinate backfill without overwriting manual verifications.
 */

const {
  normalizeAdminText,
  stripAdminPrefix,
  resolveAdminUnit,
  getUnitByDestinationId
} = require('../../database/vietnam-admin-2025');
const { createGooglePlacesAdapter } = require('./google-places.adapter');

const UNVERIFIED_ADDRESS_LABEL = 'Chưa xác minh địa chỉ cụ thể';

const SPECIFIC_ADDRESS_PATTERNS = [
  /\b(?:so\s*\d+|ngo\s*\d+|hem\s*\d+|duong|pho|dai lo|quoc lo|tinh lo|ql\s*\d+|tl\s*\d+|km\s*\d+)\b/i,
  /\b(?:phuong|xa|thi tran|thon|xom|ap|ban|to\s*\d+|khu\s+pho|khu\s+\d+|cum\s+di\s+tich|lang\s+\w+|khu\s+du\s+lich|khu\s+sinh\s+thai)\b/i,
  /\b(?:quan|huyen|thi xa)\b/i,
  /\d+[a-z]?(?:\/\d+)?\s+[a-z]/i
];

function cleanText(value, limit = 300) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, limit);
}

/**
 * Returns true ONLY when the address provides concrete local details (street/number/hamlet/ward/commune/district),
 * NOT when it is blank or only repeats the province / former province name.
 */
function isSpecificAddress(address, provinceName = '', formerProvince = '') {
  const cleaned = cleanText(address, 320);
  if (!cleaned || cleaned.length < 6) return false;

  const norm = normalizeAdminText(cleaned);
  if (!norm || norm === 'viet nam' || norm === 'vietnam') return false;
  if (/^chua xac minh\b/.test(norm)) return false;

  const stripped = stripAdminPrefix(norm);
  const provStripped = stripAdminPrefix(normalizeAdminText(provinceName));
  const formerStripped = stripAdminPrefix(normalizeAdminText(formerProvince));

  // Pure province / former-province / "khu vực <tỉnh> trước đây, <tỉnh>" is area-only, NOT a specific address
  if (stripped === provStripped || (formerStripped && stripped === formerStripped)) return false;

  const rawCommaParts = cleaned.split(',').map(s => s.trim()).filter(Boolean);
  const normalizedParts = rawCommaParts
    .map(part => stripAdminPrefix(normalizeAdminText(part).replace(/\b(?:khu vuc|trung tam|truoc day|truoc sap nhap|viet nam|vietnam)\b/g, '').trim()))
    .filter(Boolean);
  if (normalizedParts.length && normalizedParts.every(p => p === provStripped || (formerStripped && p === formerStripped))) {
    return false;
  }

  // Must contain a recognizable street/ward/hamlet/district marker OR a non-province leading sub-unit
  if (SPECIFIC_ADDRESS_PATTERNS.some(rx => rx.test(norm))) return true;
  if (rawCommaParts.length >= 2) {
    const firstPart = normalizedParts[0] || '';
    if (firstPart && firstPart !== provStripped && firstPart !== formerStripped && firstPart.length >= 3) {
      return true;
    }
  }
  return false;
}

function formatSpecificAddress(place = {}) {
  const raw = cleanText(place.specific_address || place.specificAddress || place.address || '', 320);
  const prov = place.destination_name || place.destinationName || place.official_name || '';
  const former = place.former_province || place.formerProvince || '';
  if (isSpecificAddress(raw, prov, former)) {
    return { address: raw, verified: true };
  }
  return { address: UNVERIFIED_ADDRESS_LABEL, verified: false };
}

/**
 * Validates coordinates strictly:
 * - Rejects NaN, null, empty string, out-of-range
 * - Rejects (0, 0) ("Null Island")
 * - Optionally rejects unverified province centroids
 */
function validateCoordinates(lat, lng, { provinceLat = null, provinceLng = null, coordStatus = null } = {}) {
  const okNum = v => (typeof v === 'number' || (typeof v === 'string' && v.trim() !== '')) && Number.isFinite(Number(v));
  if (!okNum(lat) || !okNum(lng)) return { valid: false, reason: 'missing', lat: null, lng: null };
  const nLat = Number(lat);
  const nLng = Number(lng);
  if (Math.abs(nLat) > 90 || Math.abs(nLng) > 180) {
    return { valid: false, reason: 'out_of_range', lat: null, lng: null };
  }
  if (Math.abs(nLat) < 1e-6 && Math.abs(nLng) < 1e-6) {
    return { valid: false, reason: 'zero_coord', lat: null, lng: null };
  }
  if (coordStatus && !['verified', 'admin_manual', 'google_verified'].includes(String(coordStatus))) {
    return { valid: false, reason: coordStatus, lat: null, lng: null };
  }
  if (okNum(provinceLat) && okNum(provinceLng) && coordStatus !== 'admin_manual') {
    if (Math.abs(nLat - Number(provinceLat)) < 1e-5 && Math.abs(nLng - Number(provinceLng)) < 1e-5) {
      return { valid: false, reason: 'province_centroid', lat: null, lng: null };
    }
  }
  return { valid: true, reason: 'ok', lat: nLat, lng: nLng };
}

/**
 * Builds an official Google Maps search/place URL:
 * - Uses google_place_id when available (`query_place_id`)
 * - Otherwise uses verified name + specific address
 * - Never generates a fake 0,0 or province-only URL
 */
function buildGoogleMapsUrl({ name, address, specificAddress, googlePlaceId, lat, lng, destinationName, formerProvince } = {}) {
  const cleanName = cleanText(name, 200);
  const cleanPlaceId = cleanText(googlePlaceId, 160);
  const rawAddr = cleanText(specificAddress || address, 260);
  const hasSpecAddr = isSpecificAddress(rawAddr, destinationName, formerProvince);
  const coord = validateCoordinates(lat, lng);

  if (cleanPlaceId) {
    const queryText = [cleanName, hasSpecAddr ? rawAddr : destinationName].filter(Boolean).join(', ') || cleanName || 'Vietnam';
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryText)}&query_place_id=${encodeURIComponent(cleanPlaceId)}`;
  }
  if (coord.valid) {
    return `https://www.google.com/maps/search/?api=1&query=${coord.lat},${coord.lng}`;
  }
  if (cleanName && hasSpecAddr) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${cleanName}, ${rawAddr}`)}`;
  }
  return null;
}

function mapToGoogleTravelMode(rawMode = '') {
  const m = normalizeAdminText(rawMode);
  if (/\b(di bo|walk|foot|walking)\b/.test(m)) return 'walking';
  if (/\b(xe dap|bicycle|bike|bicycling|cycling)\b/.test(m)) return 'bicycling';
  if (/\b(xe may|mo to|motorbike|scooter|two wheeler)\b/.test(m)) return 'two-wheeler';
  if (/\b(xe buyt|tau hoa|transit)\b/.test(m)) return 'transit';
  return 'driving';
}

/**
 * Builds a direct 1-click Google Maps Directions URL (`/maps/dir/?api=1&...`)
 * guiding the traveler straight to the restaurant or attraction.
 */
function buildGoogleMapsDirectionsUrl({
  destinationName: placeName,
  name,
  destinationAddress,
  address,
  specificAddress,
  destinationPlaceId,
  googlePlaceId,
  destLat,
  destLng,
  lat,
  lng,
  provinceName = '',
  formerProvince = '',
  originLat = null,
  originLng = null,
  originName = '',
  originAddress = '',
  travelMode = 'driving'
} = {}) {
  const cleanDestName = cleanText(placeName || name, 200);
  const cleanPlaceId = cleanText(destinationPlaceId || googlePlaceId, 160);
  const rawAddr = cleanText(destinationAddress || specificAddress || address, 260);
  const hasSpecAddr = isSpecificAddress(rawAddr, provinceName, formerProvince);
  const dCoord = validateCoordinates(destLat ?? lat, destLng ?? lng);

  let destinationParam = '';
  if (cleanPlaceId && cleanDestName) {
    destinationParam = [cleanDestName, hasSpecAddr ? rawAddr : cleanText(provinceName, 80)].filter(Boolean).join(', ');
  } else if (dCoord.valid) {
    destinationParam = `${dCoord.lat},${dCoord.lng}`;
  } else if (cleanDestName && hasSpecAddr) {
    destinationParam = `${cleanDestName}, ${rawAddr}`;
  }
  if (!destinationParam) return null;

  const params = new URLSearchParams({ api: '1', destination: destinationParam });
  if (cleanPlaceId) {
    params.set('destination_place_id', cleanPlaceId);
  }
  const oCoord = validateCoordinates(originLat, originLng);
  if (oCoord.valid) {
    params.set('origin', `${oCoord.lat},${oCoord.lng}`);
  } else {
    const cleanOriginName = cleanText(originName, 160);
    const cleanOriginAddr = cleanText(originAddress, 220);
    if (cleanOriginName && isSpecificAddress(cleanOriginAddr, provinceName, formerProvince)) {
      params.set('origin', `${cleanOriginName}, ${cleanOriginAddr}`);
    }
  }
  params.set('travelmode', mapToGoogleTravelMode(travelMode));
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/**
 * Honest fallback Google Maps search URL for finding real restaurants near a sightseeing anchor
 * when GOOGLE_PLACES_API_KEY is unconfigured and no curated local venue matches.
 */
function buildGoogleMapsNearbyFoodSearchUrl({
  anchorName = '',
  destinationName = '',
  lat = null,
  lng = null,
  mealLabel = 'Quán ăn ngon'
} = {}) {
  const cleanAnchor = cleanText(anchorName, 140);
  const cleanDest = cleanText(destinationName, 100);
  const cleanMeal = cleanText(mealLabel, 60) || 'Quán ăn ngon';
  const coord = validateCoordinates(lat, lng);
  if (cleanAnchor && cleanDest && stripAdminPrefix(normalizeAdminText(cleanAnchor)) !== stripAdminPrefix(normalizeAdminText(cleanDest))) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${cleanMeal} gần ${cleanAnchor}, ${cleanDest}`)}`;
  }
  if (coord.valid && (cleanAnchor || cleanDest)) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${cleanMeal} gần ${cleanAnchor || cleanDest} (${coord.lat},${coord.lng})`)}`;
  }
  if (cleanDest) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${cleanMeal} tại ${cleanDest}`)}`;
  }
  return null;
}

/**
 * Admin place lookup & disambiguation:
 * - Combines name + specific address + ward/commune + province (supporting legacy admin names)
 * - Uses official Google Places API when configured
 * - Checks existing internal catalog to highlight same-name places across areas
 * - Only auto-selects on a single unambiguous match; otherwise returns candidate list for admin confirmation
 */
async function lookupPlaceCandidates(db, {
  name = '',
  address = '',
  ward = '',
  province = '',
  formerProvince = '',
  destinationId = null
} = {}, { googleAdapter = null } = {}) {
  const cleanName = cleanText(name, 200);
  const cleanAddress = cleanText(address, 260);
  const cleanWard = cleanText(ward, 120);
  const cleanProvince = cleanText(province, 120);
  const cleanFormer = cleanText(formerProvince, 120);

  const unit = destinationId ? getUnitByDestinationId(Number(destinationId)) : resolveAdminUnit(cleanProvince || cleanFormer)?.unit || null;
  const resolvedProvince = unit?.officialName || unit?.name || cleanProvince;
  const queryParts = [cleanName, cleanAddress, cleanWard, cleanFormer && cleanFormer !== unit?.name ? cleanFormer : '', resolvedProvince].filter(Boolean);
  const query = queryParts.join(', ');

  if (!query) {
    return {
      status: 'invalid_query',
      googleConfigured: false,
      query: '',
      autoSelected: null,
      candidates: [],
      internalDuplicates: [],
      message: 'Vui lòng nhập tên địa điểm hoặc địa chỉ cụ thể để tra cứu.'
    };
  }

  // 1. Check internal catalog for same-name disambiguation across regions
  let internalDuplicates = [];
  if (db && cleanName) {
    const nameNorm = normalizeAdminText(cleanName);
    const rows = db.prepare(`
      SELECT place_id, name, destination_id, destination_name, former_province, former_province_code,
             address, specific_address, lat, lng, coord_status, google_place_id
      FROM candidate_places
      WHERE is_active = 1
    `).all();
    internalDuplicates = rows
      .filter(r => {
        const rn = normalizeAdminText(r.name);
        return rn === nameNorm || (nameNorm.length >= 5 && (rn.includes(nameNorm) || nameNorm.includes(rn)));
      })
      .slice(0, 8)
      .map(r => ({
        provider: 'internal',
        placeId: r.place_id,
        googlePlaceId: r.google_place_id || null,
        name: r.name,
        destinationId: r.destination_id,
        destinationName: r.destination_name,
        formerProvince: r.former_province || null,
        address: r.specific_address || r.address || '',
        lat: r.coord_status === 'verified' ? r.lat : null,
        lng: r.coord_status === 'verified' ? r.lng : null,
        coordStatus: r.coord_status || 'missing'
      }));
  }

  // 2. Query official Google Places API (New) when configured
  const adapter = googleAdapter || createGooglePlacesAdapter();
  if (!adapter.isConfigured()) {
    return {
      status: internalDuplicates.length > 1 ? 'ambiguous' : 'manual_required',
      googleConfigured: false,
      provider: 'manual',
      query,
      autoSelected: null,
      candidates: internalDuplicates,
      internalDuplicates,
      message: 'Chưa cấu hình GOOGLE_PLACES_API_KEY — bạn vẫn có thể nhập trực tiếp địa chỉ cụ thể và tọa độ đã xác minh thủ công.'
    };
  }

  const gRes = await adapter.searchCandidates({ query, maxResultCount: 5 });
  if (gRes.status === 'quota_exceeded') {
    return {
      status: 'quota_exceeded',
      googleConfigured: true,
      provider: 'google_places',
      query,
      autoSelected: null,
      candidates: internalDuplicates,
      internalDuplicates,
      message: 'Google Places API đã vượt hạn mức (429). Bạn có thể nhập địa chỉ và tọa độ đã xác minh thủ công.'
    };
  }

  const googleCandidates = (gRes.candidates || []).map(c => ({
    provider: 'google_places',
    googlePlaceId: c.googlePlaceId,
    name: c.displayName || cleanName,
    address: c.formattedAddress || '',
    lat: c.lat,
    lng: c.lng,
    googleMapsUri: c.googleMapsUri || buildGoogleMapsUrl({ name: c.displayName || cleanName, address: c.formattedAddress, googlePlaceId: c.googlePlaceId }),
    attribution: 'Google Maps'
  }));

  if (!googleCandidates.length) {
    return {
      status: 'not_found',
      googleConfigured: true,
      provider: 'google_places',
      query,
      autoSelected: null,
      candidates: internalDuplicates,
      internalDuplicates,
      message: 'Không tìm thấy kết quả khớp trên Google Maps. Vui lòng kiểm tra địa chỉ hoặc nhập tọa độ thủ công.'
    };
  }

  // Auto-select ONLY when there is a single unambiguous candidate matching the target province/name
  const provNorm = stripAdminPrefix(normalizeAdminText(unit?.name || cleanProvince));
  const formerNorm = stripAdminPrefix(normalizeAdminText(cleanFormer));
  const matchingProv = googleCandidates.filter(c => {
    const addrNorm = normalizeAdminText(c.address);
    return !provNorm || addrNorm.includes(provNorm) || (formerNorm && addrNorm.includes(formerNorm));
  });

  const unambiguous = googleCandidates.length === 1 && matchingProv.length === 1 && internalDuplicates.length <= 1;

  return {
    status: unambiguous ? 'matched' : 'ambiguous',
    googleConfigured: true,
    provider: 'google_places',
    query,
    autoSelected: unambiguous ? googleCandidates[0] : null,
    candidates: googleCandidates,
    internalDuplicates,
    attribution: 'Nguồn đối chiếu địa điểm: Google Maps Platform (chỉ lưu google_place_id và thông tin xác minh theo chính sách).',
    message: unambiguous
      ? 'Đã tìm thấy 1 kết quả khớp rõ ràng trên Google Maps.'
      : `Tìm thấy ${googleCandidates.length} ứng viên có thể trùng tên — vui lòng chọn đúng địa điểm hoặc xác nhận vị trí thủ công.`
  };
}

/**
 * Idempotent audit/backfill for legacy places missing coordinates:
 * - Never creates duplicate records
 * - Never overwrites places whose coordinates were manually verified (`coord_source = 'admin_manual'`)
 * - Marks invalid (0,0) or centroid coords back to 'pending_verification'
 */
async function auditAndBackfillMissingCoords(db, { dryRun = false, limit = 30, googleAdapter = null } = {}) {
  const rows = db.prepare(`
    SELECT c.place_id, c.name, c.destination_id, c.destination_name, c.former_province,
           c.address, c.specific_address, c.lat, c.lng, c.coord_status, c.coord_source, c.google_place_id,
           d.lat AS dest_lat, d.lng AS dest_lng
    FROM candidate_places c
    LEFT JOIN destinations d ON d.id = c.destination_id
    WHERE c.is_active = 1
    ORDER BY c.place_id ASC
  `).all();

  const adapter = googleAdapter || createGooglePlacesAdapter();
  const report = {
    dryRun,
    scanned: rows.length,
    preservedManual: 0,
    invalidatedBadCoords: 0,
    backfilled: 0,
    stillPending: 0,
    googleConfigured: adapter.isConfigured(),
    details: []
  };

  let lookupsUsed = 0;
  for (const row of rows) {
    if (row.coord_source === 'admin_manual' && row.coord_status === 'verified') {
      report.preservedManual++;
      continue;
    }

    const check = validateCoordinates(row.lat, row.lng, {
      provinceLat: row.dest_lat,
      provinceLng: row.dest_lng,
      coordStatus: row.coord_status
    });

    if (check.valid) continue;

    // If a row currently has (0,0) or bad coords marked verified, reset to pending_verification
    if (row.lat != null || row.lng != null || row.coord_status === 'verified') {
      report.invalidatedBadCoords++;
      if (!dryRun) {
        db.prepare(`
          UPDATE candidate_places
          SET lat = NULL, lng = NULL, coord_status = 'pending_verification', checked_at = datetime('now','localtime')
          WHERE place_id = ? AND (coord_source IS NULL OR coord_source != 'admin_manual')
        `).run(row.place_id);
      }
      report.details.push({ placeId: row.place_id, name: row.name, action: 'invalidated_bad_coords', reason: check.reason });
    }

    // Attempt Google Places lookup only if configured and within limit
    if (adapter.isConfigured() && lookupsUsed < limit) {
      lookupsUsed++;
      const res = await lookupPlaceCandidates(db, {
        name: row.name,
        address: row.specific_address || row.address,
        province: row.destination_name,
        formerProvince: row.former_province,
        destinationId: row.destination_id
      }, { googleAdapter: adapter });

      if (res.status === 'matched' && res.autoSelected) {
        report.backfilled++;
        if (!dryRun) {
          db.prepare(`
            UPDATE candidate_places
            SET google_place_id = COALESCE(?, google_place_id),
                specific_address = COALESCE(NULLIF(specific_address, ''), ?),
                address = COALESCE(NULLIF(address, ''), ?),
                address_verified = 1,
                lat = ?, lng = ?,
                coord_status = 'verified',
                coord_source = 'google_verified',
                checked_at = datetime('now','localtime')
            WHERE place_id = ? AND (coord_source IS NULL OR coord_source != 'admin_manual')
          `).run(
            res.autoSelected.googlePlaceId,
            res.autoSelected.address,
            res.autoSelected.address,
            res.autoSelected.lat,
            res.autoSelected.lng,
            row.place_id
          );
        }
        report.details.push({ placeId: row.place_id, name: row.name, action: dryRun ? 'would_backfill' : 'backfilled', googlePlaceId: res.autoSelected.googlePlaceId });
        continue;
      }
    }

    report.stillPending++;
  }

  return report;
}

module.exports = {
  UNVERIFIED_ADDRESS_LABEL,
  isSpecificAddress,
  formatSpecificAddress,
  validateCoordinates,
  buildGoogleMapsUrl,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsNearbyFoodSearchUrl,
  mapToGoogleTravelMode,
  lookupPlaceCandidates,
  auditAndBackfillMissingCoords
};
