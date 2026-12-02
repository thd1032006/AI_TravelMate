'use strict';

// Use the same ordered migrations as application startup, including on an empty database.
const { initSchema, close } = require('../database/db');
try {
  initSchema();
  console.log('✅ Migration completed successfully!');
} finally {
  close();
}
