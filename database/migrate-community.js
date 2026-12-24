'use strict';



// Match the original seed payload or the HTTP suite payload AND its known fixture account.
const seedPosts = [
  ['Hành trình Bắc Trung Nam 15 ngày', 'Hành trình xuyên Việt khám phá từ Bắc vào Nam qua những địa danh nổi tiếng nhất.', 12000000],
  ['Sa Pa Trek 5 ngày - Chinh phục Fansipan', 'Trải nghiệm trekking Sa Pa và chinh phục đỉnh Fansipan - nóc nhà Đông Dương.', 4500000],
  ['Phú Quốc Luxury 7 ngày', 'Trải nghiệm đảo ngọc Phú Quốc theo phong cách luxury với resort 5 sao và spa.', 15000000],
  ['Hà Nội - Hạ Long 3 ngày cuối tuần', 'Combo Hà Nội - Hạ Long lý tưởng cho chuyến đi ngắn ngày cuối tuần.', 3800000]
];

async function preview(db) {
  const fixture = `SELECT p.id FROM community_trips p JOIN users u ON u.id=p.user_id
    WHERE u.email='demo@travelmate.vn' AND p.title=? AND p.content=? AND p.destinations=?
    AND p.post_type='blog' AND p.category='mountain' AND coalesce(p.status,'published')!='fixture'`;
  const posts = (await db.all(fixture, 'Kinh nghiệm phượt Hà Giang mùa hoa tam giác mạch',
    'Chuyến đi 3 ngày 2 đêm rất đáng nhớ với khung cảnh núi đá vôi hùng vĩ...', '["Hà Giang"]')).map(p => p.id);
  const findSeed = `SELECT id FROM community_trips WHERE title=? AND description=? AND total_budget=?
    AND trip_id IS NULL AND coalesce(content,'')='' AND coalesce(status,'published')!='fixture'`;
  for (const seed of seedPosts) posts.push(...(await db.all(findSeed, ...seed)).map(p => p.id));
  const reports = (await db.all(`SELECT r.id FROM content_reports r JOIN users u ON u.id=r.reporter_id
    WHERE u.email='demo@travelmate.vn' AND r.item_type='trip' AND r.reason='Nghi vấn quảng cáo không phù hợp'
    AND r.item_id IN (SELECT value FROM json_each(?))`, JSON.stringify(posts))).map(r => r.id);
  return { posts, reports, postCount: posts.length, reportCount: reports.length };
}

async function migrateCommunity(db) {
  return await db.transaction(async () => {
    const add = async (table, name, definition) => {
      if (!(await db.pragma('table_info(' + table + ')')).some(c => c.name === name))
        await db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${definition}`);
    };
    await add('users', 'deleted_at', 'TEXT');
    await add('community_comments', 'parent_id', 'INTEGER REFERENCES community_comments(id) ON DELETE SET NULL');
    await add('community_comments', 'request_key', 'TEXT');
    await add('community_comments', 'is_hidden', 'INTEGER NOT NULL DEFAULT 0');
    for (const [name, type] of Object.entries({
      original_post_id: 'INTEGER',
      visit_month: 'TEXT',
      province_ids: 'TEXT',
      review_request: 'TEXT',
      rating: 'REAL DEFAULT NULL',
      destination_id: 'INTEGER DEFAULT NULL',
      place_name: 'TEXT DEFAULT NULL',
      place_id: 'TEXT DEFAULT NULL',
      images_json: 'TEXT DEFAULT NULL',
      review_id: 'INTEGER DEFAULT NULL',
      moderation_note: 'TEXT DEFAULT NULL'
    })) {
      await add('community_trips', name, type);
    }
    for (const [name, type] of Object.entries({
      community_post_id: 'INTEGER DEFAULT NULL',
      place_name: 'TEXT DEFAULT NULL',
      place_id: 'TEXT DEFAULT NULL'
    })) {
      await add('reviews', name, type);
    }
    for (const [name, type] of Object.entries({ request_key:'TEXT', description:'TEXT', target_snapshot:'TEXT',
      decision:'TEXT', handled_by:'INTEGER', handled_at:'TEXT', handling_reason:'TEXT', is_fixture:'INTEGER DEFAULT 0' }))
      await add('content_reports', name, type);
    await db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS community_review_request ON community_trips(user_id,review_request);
      CREATE INDEX IF NOT EXISTS community_province ON community_trips(destination_id,status,created_at,id);
      CREATE INDEX IF NOT EXISTS community_review_link ON community_trips(review_id);
      CREATE INDEX IF NOT EXISTS reviews_post ON reviews(community_post_id);
      CREATE UNIQUE INDEX IF NOT EXISTS comment_request ON community_comments(user_id,request_key);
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
    await add('notifications', 'level', "TEXT DEFAULT 'info'");
    const impact = await preview(db);
    await db.run("UPDATE community_trips SET status='fixture' WHERE id IN (SELECT value FROM json_each(?))", JSON.stringify(impact.posts));
    await db.run('UPDATE content_reports SET is_fixture=1 WHERE id IN (SELECT value FROM json_each(?))', JSON.stringify(impact.reports));

    await require('./migrate-review-context')(db);
    return impact;
  })();
}

if (require.main === module) {
  (async () => {
    const apply = process.argv.includes('--apply');
    const dbManager = require('./db');
    const db = dbManager.connect();
    try { console.log(JSON.stringify(apply ? await migrateCommunity(db) : await preview(db), null, 2)); } finally { await dbManager.close(); }
  })();
}

module.exports = { migrateCommunity, preview };
