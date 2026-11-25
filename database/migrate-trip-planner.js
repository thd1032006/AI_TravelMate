'use strict';

function migrateTripPlanner(db) {
  db.transaction(() => {
    const columns = db.pragma('table_info(trips)');
    if (columns.length && !columns.some(column => column.name === 'version')) {
      db.exec('ALTER TABLE trips ADD COLUMN version INTEGER NOT NULL DEFAULT 1');
    }
  }).immediate();
}

module.exports = { migrateTripPlanner };
