'use strict';

const { TOURISM_TYPES } = require('./tourism-types-config');

/**
 * Idempotent migration:
 * 1) Upsert all 8 canonical tourism_types with unified FontAwesome icon classes.
 * 2) Add candidate_places.tourism_types_json TEXT DEFAULT '[]' if missing.
 */
async function migrateTourismTypes2026(db) {
  if (!db) throw new Error('Database instance is required');

  const upsertStmt = `
    INSERT INTO tourism_types (id, code, name, icon, description)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(code) DO UPDATE SET
      name = excluded.name,
      icon = excluded.icon,
      description = excluded.description
  `;

  const runTx = db.transaction(async () => {
    for (const type of TOURISM_TYPES) {
      await db.run(upsertStmt, type.id, type.code, type.name, type.icon, type.description);
    }

    const cols = (await db.pragma('table_info(candidate_places)')).map((c) => c.name);
    if (!cols.includes('tourism_types_json')) {
      await db.exec(`ALTER TABLE candidate_places ADD COLUMN tourism_types_json TEXT DEFAULT '[]'`);
    }
  });

  await runTx();
  return await db.all('SELECT id, code, name, icon FROM tourism_types ORDER BY id');
}

module.exports = { migrateTourismTypes2026 };

if (require.main === module) {
  (async () => {
    const dbManager = require('./db');
    await dbManager.initSchema();
    const rows = await dbManager.getDb().all('SELECT id, code, name, icon FROM tourism_types ORDER BY id');
    console.log('✅ Tourism types migrated:', rows);
    await dbManager.close();
  })();
}
