'use strict';

const { approvedSql, tableHasColumn } = require('./moderation-columns');

// Only public catalogue data is shared. Never cache a user's filters or results.
const indexes = new WeakMap();
const TTL_MS = 60_000; // Bound staleness for imports made by other processes.

function getSearchIndex(db, key, build) {
  let entries = indexes.get(db);
  if (!entries) {
    entries = new Map();
    indexes.set(db, entries);
  }
  const current = entries.get(key);
  if (current && current.until > Date.now()) return current.promise;

  // Share the build itself when autocomplete and search arrive together.
  const entry = { until: Infinity };
  entry.promise = Promise.resolve().then(build).then(index => {
    entry.until = Date.now() + TTL_MS;
    return index;
  }, error => {
    entries.delete(key);
    throw error;
  });
  entries.set(key, entry);
  return entry.promise;
}

function invalidateSearchIndex(db) {
  indexes.delete(db);
}

function invalidateOnCatalogWrite(req, res, next) {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const { getDb } = require('../../database/db');
    const db = getDb();
    res.once('finish', () => {
      if (res.statusCode < 400) invalidateSearchIndex(db);
    });
  }
  next();
}

// Distinguish dishes (no physical location) from branches. No synthetic rating or price.
function culinaryIndex(db) {
  return getSearchIndex(db, 'culinary', async () => {
    const venueModClause = await approvedSql(db, 'dining_venues', 'v');
    const hasImg = await tableHasColumn(db, 'dining_venues', 'image_url');
    const rows = await db.all(`
      SELECT s.specialty_id AS place_id, 'specialty' AS entity_type, s.name, s.destination_id, d.name AS destination_name,
             s.former_province, s.former_province_code, null AS address, null AS lat, null AS lng, 'missing' AS coord_status,
             null AS image_url
      FROM regional_specialties s JOIN destinations d ON d.id=s.destination_id
      WHERE s.is_active=1 AND d.is_active=1
      UNION ALL
      SELECT v.venue_id, 'venue', v.name, v.destination_id, d.name, v.former_province, v.former_province_code,
             v.address, CASE WHEN v.coord_status='verified' THEN v.lat END, CASE WHEN v.coord_status='verified' THEN v.lng END, v.coord_status,
             ${hasImg ? 'v.image_url' : 'null AS image_url'}
      FROM dining_venues v JOIN destinations d ON d.id=v.destination_id
      WHERE v.is_active=1 AND d.is_active=1 AND v.open_status NOT IN ('closed','temp_closed')${venueModClause}`);
    return rows.map(row => ({
      ...row, category: 'an_uong', aliases: [], tags: [], tourism_types: [],
      url: '/destination-detail.html?id=' + row.destination_id + '&food=' + encodeURIComponent(row.place_id) + '#sec-cuisine'
    }));
  });
}

module.exports = { culinaryIndex, getSearchIndex, invalidateSearchIndex, invalidateOnCatalogWrite };
