'use strict';

// schema.sql creates the photo table for both new and existing installations.
// Additive changes only. Old accounts stay private until they opt in.
module.exports = async function migrateProfile(db) {
  const columns = {
    display_name: 'TEXT', phone: 'TEXT', birth_date: 'TEXT', gender: 'TEXT',
    city: 'TEXT', address: 'TEXT', favorite_destinations: 'TEXT', cover_image: 'TEXT',
    cover_position: 'INTEGER NOT NULL DEFAULT 50',
    profile_public: 'INTEGER NOT NULL DEFAULT 0'
  };
  const present = new Set((await db.all('PRAGMA table_info(users)')).map(col => col.name));
  await db.batchWrites(write => {
    for (const [name, type] of Object.entries(columns)) {
      if (!present.has(name)) write('ALTER TABLE users ADD COLUMN ' + name + ' ' + type);
    }
  });
};
