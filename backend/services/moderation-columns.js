'use strict';

const positiveCache = new WeakMap();

/**
 * Checks whether a table includes a column (caches positive hits per DB instance).
 */
async function tableHasColumn(db, table, column) {
  let seen = positiveCache.get(db);
  if (!seen) {
    seen = new Set();
    positiveCache.set(db, seen);
  }
  const key = `${table}.${column}`;
  if (seen.has(key)) return true;
  try {
    const cols = await db.all(`PRAGMA table_info(${table})`);
    if (cols.some(c => c.name === column)) {
      seen.add(key);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Returns a SQL AND-clause restricting rows to approved items when moderation_status exists.
 */
async function approvedSql(db, table, alias = '') {
  if (!(await tableHasColumn(db, table, 'moderation_status'))) return '';
  const col = alias ? `${alias}.moderation_status` : 'moderation_status';
  return ` AND coalesce(${col}, 'approved') = 'approved'`;
}

module.exports = { tableHasColumn, approvedSql };
