'use strict';

const Database = require('better-sqlite3');
const path = require('node:path');
const { parseImageUrls } = require('../backend/services/community.service');

// Match the original seed payload or the HTTP suite payload AND its known fixture account.
const seedPosts = [
  ['Hành trình Bắc Trung Nam 15 ngày', 'Hành trình xuyên Việt khám phá từ Bắc vào Nam qua những địa danh nổi tiếng nhất.', 12000000],
  ['Sa Pa Trek 5 ngày - Chinh phục Fansipan', 'Trải nghiệm trekking Sa Pa và chinh phục đỉnh Fansipan - nóc nhà Đông Dương.', 4500000],
  ['Phú Quốc Luxury 7 ngày', 'Trải nghiệm đảo ngọc Phú Quốc theo phong cách luxury với resort 5 sao và spa.', 15000000],
  ['Hà Nội - Hạ Long 3 ngày cuối tuần', 'Combo Hà Nội - Hạ Long lý tưởng cho chuyến đi ngắn ngày cuối tuần.', 3800000]
];
function preview(db) {
  const fixture = db.prepare(`SELECT p.id FROM community_trips p JOIN users u ON u.id=p.user_id
    WHERE u.email='demo@travelmate.vn' AND p.title=? AND p.content=? AND p.destinations=?
    AND p.post_type='blog' AND p.category='mountain' AND coalesce(p.status,'published')!='fixture'`);
  const posts = fixture.all('Kinh nghiệm phượt Hà Giang mùa hoa tam giác mạch',
    'Chuyến đi 3 ngày 2 đêm rất đáng nhớ với khung cảnh núi đá vôi hùng vĩ...', '["Hà Giang"]').map(p => p.id);
  const findSeed = db.prepare(`SELECT id FROM community_trips WHERE title=? AND description=? AND total_budget=?
    AND trip_id IS NULL AND coalesce(content,'')='' AND coalesce(status,'published')!='fixture'`);
  for (const seed of seedPosts) posts.push(...findSeed.all(...seed).map(p => p.id));
  const reports = db.prepare(`SELECT r.id FROM content_reports r JOIN users u ON u.id=r.reporter_id
    WHERE u.email='demo@travelmate.vn' AND r.item_type='trip' AND r.reason='Nghi vấn quảng cáo không phù hợp'
    AND r.item_id IN (SELECT value FROM json_each(?))`).all(JSON.stringify(posts)).map(r => r.id);
  return { posts, reports, postCount: posts.length, reportCount: reports.length };
}
function migrateCommunity(db) {
  return db.transaction(() => {
    const add = (table, name, definition) => {
      if (!db.pragma('table_info(' + table + ')').some(c => c.name === name))
        db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${definition}`);
    };
    add('users', 'deleted_at', 'TEXT');
    add('community_comments', 'parent_id', 'INTEGER REFERENCES community_comments(id) ON DELETE SET NULL');
    add('community_comments', 'request_key', 'TEXT');
    add('community_comments', 'is_hidden', 'INTEGER NOT NULL DEFAULT 0');
    for (const [name, type] of Object.entries({
      rating: 'REAL DEFAULT NULL',
      destination_id: 'INTEGER DEFAULT NULL',
      place_name: 'TEXT DEFAULT NULL',
      place_id: 'TEXT DEFAULT NULL',
      images_json: 'TEXT DEFAULT NULL',
      review_id: 'INTEGER DEFAULT NULL',
      moderation_note: 'TEXT DEFAULT NULL'
    })) {
      add('community_trips', name, type);
    }
    for (const [name, type] of Object.entries({
      community_post_id: 'INTEGER DEFAULT NULL',
      place_name: 'TEXT DEFAULT NULL',
      place_id: 'TEXT DEFAULT NULL'
    })) {
      add('reviews', name, type);
    }
    for (const [name, type] of Object.entries({ request_key:'TEXT', description:'TEXT', target_snapshot:'TEXT',
      decision:'TEXT', handled_by:'INTEGER', handled_at:'TEXT', handling_reason:'TEXT', is_fixture:'INTEGER DEFAULT 0' }))
      add('content_reports', name, type);
    db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS comment_request ON community_comments(user_id,request_key);
      CREATE UNIQUE INDEX IF NOT EXISTS report_request ON content_reports(reporter_id,request_key);
      CREATE INDEX IF NOT EXISTS reports_by_target ON content_reports(item_type,item_id,status);
      CREATE TABLE IF NOT EXISTS comment_reactions (
        comment_id INTEGER NOT NULL REFERENCES community_comments(id) ON DELETE CASCADE,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        kind TEXT NOT NULL CHECK(kind IN ('like','love','thanks')), PRIMARY KEY(comment_id,user_id));
      CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        kind TEXT NOT NULL, level TEXT DEFAULT 'info', message TEXT NOT NULL, post_id INTEGER, comment_id INTEGER REFERENCES community_comments(id) ON DELETE SET NULL,
        report_id INTEGER, read_at TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')));
      CREATE INDEX IF NOT EXISTS notifications_inbox ON notifications(user_id,id);
      CREATE TABLE IF NOT EXISTS uploaded_images (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        filename TEXT NOT NULL UNIQUE,
        mime_type TEXT NOT NULL,
        size_bytes INTEGER NOT NULL,
        data BLOB NOT NULL,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')));
      CREATE INDEX IF NOT EXISTS idx_uploaded_images_filename ON uploaded_images(filename);
      CREATE VIEW IF NOT EXISTS published_community AS SELECT p.* FROM community_trips p
        JOIN users u ON u.id=p.user_id WHERE u.deleted_at IS NULL AND coalesce(p.status,'published')='published';`);
    add('notifications', 'level', "TEXT DEFAULT 'info'");
    const impact = preview(db);
    db.prepare("UPDATE community_trips SET status='fixture' WHERE id IN (SELECT value FROM json_each(?))").run(JSON.stringify(impact.posts));
    db.prepare('UPDATE content_reports SET is_fixture=1 WHERE id IN (SELECT value FROM json_each(?))').run(JSON.stringify(impact.reports));

    // Clean legacy base64/object review images & backfill unlinked reviews to community_trips as 'Cẩm nang trải nghiệm'
    const unlinkedReviews = db.prepare('SELECT r.*, d.name as dest_name FROM reviews r LEFT JOIN destinations d ON d.id = r.destination_id WHERE r.community_post_id IS NULL').all();
    for (const r of unlinkedReviews) {
      const cleanUrls = parseImageUrls(r.images, db, r.user_id);
      if (cleanUrls.length || (r.images && r.images !== '[]')) {
        db.prepare('UPDATE reviews SET images = ? WHERE id = ?').run(JSON.stringify(cleanUrls), r.id);
      }
      const existingPost = db.prepare('SELECT id FROM community_trips WHERE review_id = ?').get(r.id);
      let postId = existingPost?.id;
      if (!postId) {
        const destArr = r.dest_name ? [r.dest_name] : [];
        const title = (r.title && r.title.trim()) || (r.place_name ? `Đánh giá ${r.place_name}` : (r.dest_name ? `Trải nghiệm ${r.dest_name}` : 'Chia sẻ trải nghiệm du lịch'));
        const contentStr = String(r.content || '').trim();
        const desc = contentStr.length > 180 ? `${contentStr.slice(0, 180)}...` : contentStr;
        postId = db.prepare(`
          INSERT INTO community_trips (
            user_id, title, content, post_type, category, destinations,
            cover_image, images_json, duration, total_budget, description,
            rating, destination_id, place_name, place_id, review_id, status, created_at
          ) VALUES (?, ?, ?, 'blog', 'general', ?, ?, ?, 1, 0, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          r.user_id, title, contentStr, JSON.stringify(destArr),
          cleanUrls[0] || null, JSON.stringify(cleanUrls), desc,
          r.rating, r.destination_id || null, r.place_name || null, r.place_id || null, r.id,
          r.is_approved ? 'published' : 'pending', r.created_at || new Date().toISOString()
        ).lastInsertRowid;
      }
      db.prepare('UPDATE reviews SET community_post_id = ? WHERE id = ?').run(postId, r.id);
    }
    return impact;
  }).immediate();
}
if (require.main === module) {
  const apply = process.argv.includes('--apply');
  const db = new Database(process.env.TRAVEL_TRIP_DB_PATH || path.join(__dirname,'travelmate.db'), { readonly: !apply, fileMustExist:true });
  try { console.log(JSON.stringify(apply ? migrateCommunity(db) : preview(db), null, 2)); } finally { db.close(); }
}
module.exports = { migrateCommunity, preview };
