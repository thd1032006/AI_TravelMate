'use strict';
/**
 * backend/services/google-places.adapter.js
 * Optional backend-only Google Places API (New) adapter compliant with Google Places policies:
 * - No scraping of Google Maps.
 * - Never stores Google Places photos or reviews.
 * - Never fabricates a default 4.5 star rating as a Google rating.
 * - Keeps Google rating/userRatingCount separate from internal Travel Trip ratings.
 * - Uses short-TTL in-memory cache for dynamic fields (rating, hours, URI) and attaches
 *   source attribution + fetchedAt timestamp. Only place_id may be stored long-term.
 * - Gracefully returns { configured: false } when GOOGLE_PLACES_API_KEY is absent.
 */

const DEFAULT_CACHE_TTL_MS = 15 * 60 * 1000; // Short in-memory cache only
const FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.rating',
  'places.userRatingCount',
  'places.regularOpeningHours',
  'places.googleMapsUri'
].join(',');

function createGooglePlacesAdapter({
  apiKey = process.env.GOOGLE_PLACES_API_KEY || '',
  fetcher = (...args) => fetch(...args),
  clock = () => new Date(),
  cacheTtlMs = DEFAULT_CACHE_TTL_MS
} = {}) {
  const memCache = new Map();

  function isConfigured() {
    return typeof apiKey === 'string' && apiKey.trim().length >= 10;
  }

  async function lookupVenue({ name, address, lat, lng, placeId } = {}) {
    if (!isConfigured()) {
      return {
        configured: false,
        status: 'unconfigured',
        data: null,
        attribution: null
      };
    }

    const cacheKey = placeId || `${name || ''}|${address || ''}`.toLowerCase().trim();
    const cached = memCache.get(cacheKey);
    if (cached && clock().getTime() - cached.ts < cacheTtlMs) {
      return { configured: true, status: 'ok', cached: true, data: cached.data, attribution: cached.attribution };
    }

    try {
      let place = null;
      if (placeId) {
        const res = await fetcher(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, {
          method: 'GET',
          headers: {
            'X-Goog-Api-Key': apiKey.trim(),
            'X-Goog-FieldMask': 'id,displayName,formattedAddress,rating,userRatingCount,regularOpeningHours,googleMapsUri'
          },
          signal: AbortSignal.timeout(5000)
        });
        if (res.status === 429) return { configured: true, status: 'quota_exceeded', data: null, attribution: null };
        if (!res.ok) return { configured: true, status: 'error', data: null, attribution: null };
        place = await res.json();
      } else {
        const textQuery = [name, address].filter(Boolean).join(', ');
        if (!textQuery) return { configured: true, status: 'invalid_query', data: null, attribution: null };
        const body = { textQuery, languageCode: 'vi', maxResultCount: 1 };
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          body.locationBias = { circle: { center: { latitude: lat, longitude: lng }, radius: 3000 } };
        }
        const res = await fetcher('https://places.googleapis.com/v1/places:searchText', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': apiKey.trim(),
            'X-Goog-FieldMask': FIELD_MASK
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(5000)
        });
        if (res.status === 429) return { configured: true, status: 'quota_exceeded', data: null, attribution: null };
        if (!res.ok) return { configured: true, status: 'error', data: null, attribution: null };
        const payload = await res.json();
        place = Array.isArray(payload?.places) ? payload.places[0] : null;
      }

      if (!place || !place.id) {
        return { configured: true, status: 'not_found', data: null, attribution: null };
      }

      const fetchedAt = clock().toISOString();
      const data = {
        googlePlaceId: place.id,
        displayName: place.displayName?.text || null,
        formattedAddress: place.formattedAddress || null,
        googleRating: typeof place.rating === 'number' && Number.isFinite(place.rating) ? place.rating : null,
        googleUserRatingCount: Number.isInteger(place.userRatingCount) ? place.userRatingCount : null,
        openingHoursWeekdayText: Array.isArray(place.regularOpeningHours?.weekdayDescriptions)
          ? place.regularOpeningHours.weekdayDescriptions
          : null,
        googleMapsUri: typeof place.googleMapsUri === 'string' && place.googleMapsUri.startsWith('https://')
          ? place.googleMapsUri
          : null,
        fetchedAt
      };
      const attribution = {
        provider: 'Google Maps',
        notice: 'Thông tin đánh giá & giờ mở cửa bổ sung từ Google Maps (xem trực tiếp trên Google Maps, không lưu ảnh/đánh giá).',
        fetchedAt,
        mapsUri: data.googleMapsUri
      };
      memCache.set(cacheKey, { ts: clock().getTime(), data, attribution });
      if (memCache.size > 300) memCache.delete(memCache.keys().next().value);

      return { configured: true, status: 'ok', cached: false, data, attribution };
    } catch {
      return { configured: true, status: 'network_error', data: null, attribution: null };
    }
  }

  async function searchCandidates({ query, lat, lng, maxResultCount = 5 } = {}) {
    if (!isConfigured()) {
      return { configured: false, status: 'unconfigured', candidates: [] };
    }
    const textQuery = String(query || '').trim();
    if (!textQuery) {
      return { configured: true, status: 'invalid_query', candidates: [] };
    }
    const limit = Math.max(1, Math.min(8, Number(maxResultCount) || 5));
    const cacheKey = `search:${textQuery.toLowerCase()}:${limit}`;
    const cached = memCache.get(cacheKey);
    if (cached && clock().getTime() - cached.ts < cacheTtlMs) {
      return { configured: true, status: 'ok', cached: true, candidates: cached.candidates };
    }
    try {
      const body = { textQuery, languageCode: 'vi', maxResultCount: limit };
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        body.locationBias = { circle: { center: { latitude: lat, longitude: lng }, radius: 15000 } };
      }
      const res = await fetcher('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey.trim(),
          'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.googleMapsUri'
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(5000)
      });
      if (res.status === 429) return { configured: true, status: 'quota_exceeded', candidates: [] };
      if (!res.ok) return { configured: true, status: 'error', candidates: [] };
      const payload = await res.json();
      const candidates = (Array.isArray(payload?.places) ? payload.places : [])
        .filter(p => p && p.id)
        .map(p => ({
          googlePlaceId: p.id,
          displayName: p.displayName?.text || null,
          formattedAddress: p.formattedAddress || null,
          lat: Number.isFinite(Number(p.location?.latitude)) ? Number(p.location.latitude) : null,
          lng: Number.isFinite(Number(p.location?.longitude)) ? Number(p.location.longitude) : null,
          googleMapsUri: typeof p.googleMapsUri === 'string' && p.googleMapsUri.startsWith('https://') ? p.googleMapsUri : null
        }));
      memCache.set(cacheKey, { ts: clock().getTime(), candidates });
      if (memCache.size > 300) memCache.delete(memCache.keys().next().value);
      return { configured: true, status: 'ok', cached: false, candidates };
    } catch {
      return { configured: true, status: 'network_error', candidates: [] };
    }
  }

  return { isConfigured, lookupVenue, searchCandidates };
}

module.exports = { createGooglePlacesAdapter, FIELD_MASK };

