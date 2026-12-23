'use strict';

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

module.exports = { getSearchIndex, invalidateSearchIndex, invalidateOnCatalogWrite };
