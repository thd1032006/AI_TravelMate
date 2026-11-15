/**
 * scripts/deactivate-demo.js
 * Safely deactivates seeded demo accounts with publicly disclosed credentials.
 * Preserves all their trips, comments, likes, maps and content in SQLite without cascading deletion.
 */
const { getDb } = require('../database/db');
const db = getDb();

console.log('[Security] Checking demo accounts...');

const demoEmails = ['demo@travelmate.vn', 'admin@travelmate.vn'];
for (const email of demoEmails) {
  const user = db.prepare('SELECT id, name, email, role, is_active FROM users WHERE email = ?').get(email);
  if (user) {
    db.prepare(`
      UPDATE users 
      SET is_active = 0, 
          bio = COALESCE(bio, '') || ' [Tài khoản demo đã vô hiệu hóa]', 
          updated_at = datetime('now','localtime') 
      WHERE id = ?
    `).run(user.id);

    // Revoke any active sessions
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
    console.log(`  ✓ Successfully deactivated demo account: ${user.email} (id: ${user.id})`);
  }
}

console.log('✅ All public demo accounts have been deactivated and their sessions revoked.');

