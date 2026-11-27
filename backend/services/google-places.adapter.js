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

  return { isConfigured, lookupVenue };
}

module.exports = { createGooglePlacesAdapter, FIELD_MASK };

