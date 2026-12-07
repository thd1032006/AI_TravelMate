'use strict';

const { TOURISM_TYPES } = require('./tourism-types-config');

/**
 * Idempotent migration:
 * 1) Upsert all 8 canonical tourism_types with unified FontAwesome icon classes.
 * 2) Add candidate_places.tourism_types_json TEXT DEFAULT '[]' if missing.
 */
function migrateTourismTypes2026(db) {
  if (!db) throw new Error('Database instance is required');

  const upsertStmt = db.prepare(`
    INSERT INTO tourism_types (id, code, name, icon, description)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(code) DO UPDATE SET
      name = excluded.name,
      icon = excluded.icon,
      description = excluded.description
  `);

  const runTx = db.transaction(() => {
    for (const type of TOURISM_TYPES) {
      upsertStmt.run(type.id, type.code, type.name, type.icon, type.description);
    }

    const cols = db.pragma('table_info(candidate_places)').map((c) => c.name);
    if (!cols.includes('tourism_types_json')) {
      db.exec(`ALTER TABLE candidate_places ADD COLUMN tourism_types_json TEXT DEFAULT '[]'`);
    }
  });

  runTx();
  return db.prepare('SELECT id, code, name, icon FROM tourism_types ORDER BY id').all();
}

module.exports = { migrateTourismTypes2026 };

if (require.main === module) {
  const dbManager = require('./db');
  dbManager.initSchema();
  const rows = dbManager.getDb().prepare('SELECT id, code, name, icon FROM tourism_types ORDER BY id').all();
  console.log('✅ Tourism types migrated:', rows);
}
