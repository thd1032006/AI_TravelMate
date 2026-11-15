'use strict';
const { getDb } = require('../database/db');

function migrate() {
  const db = getDb();
  const cols = db.prepare('PRAGMA table_info(users)').all().map(c => c.name);
  if (!cols.includes('plain_password')) {
    db.prepare('ALTER TABLE users ADD COLUMN plain_password TEXT DEFAULT NULL').run();
    console.log('✅ Added plain_password column to users table');
  } else {
    console.log('ℹ️ plain_password column already exists');
  }

  // Populate known core account passwords
  const updates = [
    { email: 'dangsmile103@gmail.com', pwd: 'Password@2026Admin!', role: 'admin' },
    { email: 'thd1032006@gmail.com', pwd: 'Password@2026Admin!', role: 'admin' },
    { email: 'phantienmh1682006@gmail.com', pwd: 'Password@2026Admin!', role: 'admin' },
    { email: 'demo@travelmate.vn', pwd: 'demo123', role: 'user' },
    { email: 'lan@travelmate.vn', pwd: 'Password@123', role: 'user' },
    { email: 'hung@travelmate.vn', pwd: 'Password@123', role: 'user' },
    { email: 'mai@travelmate.vn', pwd: 'Password@123', role: 'user' },
    { email: 'tuan@travelmate.vn', pwd: 'Password@123', role: 'user' }
  ];

  for (const item of updates) {
    db.prepare(`
      UPDATE users 
      SET plain_password = ?, role = COALESCE(?, role)
      WHERE email = ?
    `).run(item.pwd, item.role, item.email);
  }

  // Set default hint for any existing user without plain_password
  db.prepare(`
    UPDATE users 
    SET plain_password = 'Password@123'
    WHERE plain_password IS NULL
  `).run();

  console.log('✅ Updated plain_password values for existing users');
}

migrate();

