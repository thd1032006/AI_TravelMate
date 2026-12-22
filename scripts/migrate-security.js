'use strict';

// Use the same ordered migrations as application startup, including on an empty database.
const { initSchema, close } = require('../database/db');
async function main() {
  try {
    await initSchema();
    console.log('✅ Migration completed successfully!');
  } finally {
    await close();
  }
}

main().catch(err => { console.error(err); process.exitCode = 1; });
