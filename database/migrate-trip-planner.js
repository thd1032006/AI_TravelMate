'use strict';

async function migrateTripPlanner(db) {
  await db.transaction(async () => {
    const columns = await db.pragma('table_info(trips)');
    if (columns.length && !columns.some(column => column.name === 'version')) {
      await db.exec('ALTER TABLE trips ADD COLUMN version INTEGER NOT NULL DEFAULT 1');
    }
  })();
}

module.exports = { migrateTripPlanner };
