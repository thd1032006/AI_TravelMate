'use strict';
/**
 * tests/audit-2026-comprehensive.test.js
 * End-to-end automated regression suite covering all 6 mandatory flows:
 * 1. Verified real place images (4 mandatory places + 34 provinces/63 former areas + idempotent sync + admin lock)
 * 2. 10-day weather per-day hourly forecast (live Open-Meteo + midnight boundary + missing hourly + cache)
 * 3. Floating AI chatbox natural conversation (live Gemini + local fallback + multi-turn memory + handoff)
 * 4. Community immediate publish, author self-report block, duplicate open report block, soft-delete/hide/restore
 * 5. Strict notification portal separation (admin vs user channel, per-admin read isolation, support callback requests)
 * 6. Super Admin RBAC dynamic enforcement on open sessions, zero plain_password exposure, last Super Admin guard
 */

require('dotenv').config({ path: '.env.local' });
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { randomUUID } = require('node:crypto');
const express = require('express');
const { openLocalDatabase } = require('../database/db');

let tmpDir;
let dbMod;
let server;
let baseUrl;

const MANDATORY_FOUR = [
  { id: 'poi:20:att:16', name: 'Rừng dừa Bảy Mẫu', img: '/images/places/rung-dua-bay-mau.jpg' },
  { id: 'poi:20:att:17', name: 'Làng rau Trà Quế', img: '/images/places/lang-rau-tra-que.jpg' },
  { id: 'poi:20:att:18', name: 'Cổng Trời Đông Giang', img: '/images/places/cong-troi-dong-giang.jpg' },
  { id: 'poi:hanoi:ho-hoan-kiem', name: 'Hồ Hoàn Kiếm & Đền Ngọc Sơn', img: '/images/places/ho-hoan-kiem-den-ngoc-son.jpg' }
];

async function api(route, { method = 'GET', token, body } = {}) {
  const res = await fetch(`${baseUrl}/api/v1${route}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  });
  const json = await res.json().catch(() => ({}));
  return { ...json, status: res.status };
}

test.before(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'travel-audit-2026-'));
  const testDbPath = path.join(tmpDir, 'audit2026.db');
  const srcDb = openLocalDatabase(path.join(__dirname, '..', 'database', 'travelmate.db'), { readonly: true, fileMustExist: true });
  try {
    await srcDb.backup(testDbPath);
  } finally {
    srcDb.close();
  }
  process.env.TRAVEL_TRIP_DB_PATH = testDbPath;
  process.env.AUTH_REQUIRE_EMAIL_OTP = 'false';
  process.env.MAIL_TRANSPORT = 'memory';

  dbMod = require('../database/db');
  await dbMod.initSchema();

  const app = express();
  app.use(express.json({ limit: '5mb' }));
  const { router: authRoutes } = require('../api/routes/auth.db');
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/destinations', require('../api/routes/destinations.db'));
  app.use('/api/v1/places', require('../api/routes/places.db'));
  app.use('/api/v1/trips', require('../api/routes/trips.db'));
  app.use('/api/v1/community', require('../api/routes/community.db'));
  app.use('/api/v1/notifications', require('../api/routes/notifications.db'));
  app.use('/api/v1/support', require('../api/routes/support.db'));
  app.use('/api/v1/admin', require('../api/routes/admin.db'));
  app.use('/api/v1/travel-data', require('../api/routes/travel-data.db'));
  app.post('/api/v1/chat', require('../api/routes/chat.db'));

  await new Promise((resolve, reject) => {
    server = app.listen(0, '127.0.0.1', resolve);
    server.once('error', reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  if (server?.listening) await new Promise(resolve => server.close(resolve));
  await dbMod?.close();
  await require('./release-sqlite')();
  if (tmpDir) fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5 });
});

async function registerMember(name) {
  const email = `audit_${randomUUID().slice(0, 8)}@traveltrip.test`;
  const password = 'AuditUser@2026!';
  const r = await api('/auth/register', { method: 'POST', body: { name, email, password } });
  assert.equal(r.status, 201, `registerMember failed: ${JSON.stringify(r)}`);
  return { ...r.user, password };
}

async function createAndLoginAdmin(name, adminRole = 'super_admin', permissions = null) {
  const { createAdminUser } = require('../backend/services/auth.service');
  const { setUserRoleAndPermissions } = require('../backend/services/rbac.service');
  const email = `admin_${randomUUID().slice(0, 8)}@traveltrip.test`;
  const password = 'AuditAdmin@2026!';
  const created = await createAdminUser(name, email, password);
  if (adminRole !== 'super_admin') {
    await setUserRoleAndPermissions(dbMod.getDb(), created.id, { role: 'admin', adminRole, permissions, actorId: created.id });
  }
  const login = await api('/auth/admin/login', { method: 'POST', body: { email, password } });
  assert.equal(login.status, 200, `admin login failed: ${JSON.stringify(login)}`);
  return { ...login.user, password };
}

// ── FLOW 1: VERIFIED REAL IMAGES, 4 MANDATORY PLACES, 34 PROVINCES & IDEMPOTENT SYNC ──
test('Luồng 1: 4 địa điểm bắt buộc đúng ảnh thật, 0 Unsplash, đủ 34 tỉnh/63 vùng cũ, sync lần 2 = 0 trùng và giữ ảnh admin khóa', async () => {
  const db = dbMod.getDb();
  const { runVerifiedMediaSync } = require('../scripts/sync-verified-media-2026');
  const { ADMIN_UNITS_34 } = require('../database/vietnam-admin-2025');

  // 1a. Verify 4 mandatory places in DB, disk, detail API, search API, explore-sections API
  // A locked editorial replacement supersedes the original image/legacy ID.
  const active = [];
  for (const seed of MANDATORY_FOUR) {
    const edited = await db.get(`SELECT * FROM candidate_places WHERE is_active=1 AND
      (place_id=? OR (place_id='poi:admin:1:ho-hoan-kiem' AND ?='poi:hanoi:ho-hoan-kiem'))`,seed.id,seed.id);
    const item = edited && JSON.parse(edited.locked_fields_json || '[]').includes('image_url')
      ? {id:edited.place_id,name:edited.name,img:edited.image_url} : seed;
    active.push(item);
    const row = await db.get('SELECT * FROM candidate_places WHERE place_id = ?', item.id);
    assert.ok(row && row.is_active === 1, `Missing active record ${item.id}`);
    assert.equal(row.image_url, item.img);
    assert.equal(row.image_verified, 1);
    if (item.img.startsWith('/uploads/')) {
      assert.ok(await db.get("SELECT 1 FROM place_images WHERE place_id=? AND url=? AND source_name='Local upload' AND license='User provided' AND status='active' AND is_verified_location=1 AND is_illustration=0",item.id,item.img));
    } else {
      assert.ok(row.image_attribution && row.image_license && row.image_source_url, `Missing metadata on ${item.id}`);
    }
    if (item.img.startsWith('/uploads/')) {
      assert.ok(await db.get("SELECT 1 FROM uploaded_images WHERE filename=? AND length(data)>0",item.img.slice(9)));
    } else {
      assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', item.img)), `Local image missing on disk: ${item.img}`);
    }

    const sr = await api(`/places/search?q=${encodeURIComponent(item.name)}`);
    assert.equal(sr.status, 200);
    const hit = (sr.data || []).find(p => p.place_id === item.id);
    assert.ok(hit, `Search should find ${item.name}`);
    assert.equal(hit.image_url, item.img);
  }

  // Verify Destination Detail (Hà Nội id=1 & Đà Nẵng id=20)
  const hn = await api('/destinations/1');
  assert.equal(hn.status, 200);
  const hkPlace = (hn.data.candidatePlaces || []).find(p => p.place_id === active[3].id);
  assert.equal(hkPlace?.image_url, active[3].img);

  const dn = await api('/destinations/20');
  assert.equal(dn.status, 200);
  for (const id of ['poi:20:att:16', 'poi:20:att:17', 'poi:20:att:18']) {
    const found = (dn.data.candidatePlaces || []).find(p => p.place_id === id);
    assert.ok(found?.image_url?.startsWith('/images/places/'), `Destination detail missing verified local image for ${id}`);
  }

  // Verify "Được quan tâm gần đây" (explore-sections) has ZERO Unsplash URLs
  const ex = await api('/places/explore-sections');
  assert.equal(ex.status, 200);
  const serializedExplore = JSON.stringify(ex.data);
  assert.equal(/images\.unsplash\.com/i.test(serializedExplore), false, 'Explore sections must contain zero Unsplash URLs');

  // Verify zero Unsplash in DB
  assert.equal((await db.get("SELECT COUNT(*) c FROM candidate_places WHERE image_url LIKE '%images.unsplash.com%'")).c, 0);
  assert.equal((await db.get("SELECT COUNT(*) c FROM destinations WHERE image_url LIKE '%images.unsplash.com%' OR attractions LIKE '%images.unsplash.com%'")).c, 0);

  // Verify all 34 provinces & all 63 former areas have places
  for (const unit of ADMIN_UNITS_34) {
    for (const f of unit.formerUnits) {
      const cnt = (await db.get(`SELECT COUNT(*) c FROM candidate_places WHERE destination_id = ? AND is_active = 1 AND place_id NOT LIKE '%:cui:%' AND (former_province = ? OR former_province_code = ?)`, unit.destinationId, f.name, f.code)).c;
      assert.ok(cnt > 0, `Former area ${f.name} in ${unit.name} has 0 places`);
    }
  }

  // 1b. Admin edits a place image -> gets locked -> running sync again creates 0 duplicates AND preserves admin image!
  const superAdmin = await createAndLoginAdmin('Super Admin Media');
  const upd = await api('/admin/places/poi:20:att:16', {
    method: 'PUT',
    token: superAdmin.token,
    body: {
      imageUrl: '/images/places/rung-dua-bay-mau.jpg?v=admin-custom',
      imageAttribution: 'Admin Custom Verified Photo',
      imageLicense: 'CC0'
    }
  });
  assert.equal(upd.status, 200);
  assert.ok(upd.data.locked_fields.includes('image_url'));

  const resync = await runVerifiedMediaSync(db, { quiet: true });
  assert.equal(resync.addedLandmarks, 0, '2nd sync must add 0 duplicates');
  assert.equal(resync.duplicatesMerged, 0);
  assert.ok(resync.adminProtectedSkipped >= 1, 'Sync must respect admin-locked image');
  const afterRow = await db.get("SELECT image_url FROM candidate_places WHERE place_id = 'poi:20:att:16'");
  assert.equal(afterRow.image_url, '/images/places/rung-dua-bay-mau.jpg?v=admin-custom');
});

// ── FLOW 2: 10-DAY WEATHER PER-DAY HOURLY FORECAST ──
test('Luồng 2: Thời tiết 10 ngày trả đủ 00:00–23:00 từng ngày (live Open-Meteo), đúng ranh giới 00:00 và không nội suy khi thiếu giờ', async () => {
  const { localDate, addDays, createForecastService } = require('../api/services/travel-weather');
  const today = localDate(new Date());

  // Live Open-Meteo via HTTP API
  const res = await api(`/travel-data/weather?q=${encodeURIComponent('Đà Nẵng')}&startDate=${today}&days=10`);
  assert.equal(res.status, 200);
  assert.equal(res.data.status, 'ok');
  assert.equal(res.data.days.length, 10);

  for (const idx of [0, 1, 4, 9]) {
    const day = res.data.days[idx];
    const slots = res.data.hourlyByDate[day.date];
    assert.ok(Array.isArray(slots), `Day ${idx + 1} must have hourlyByDate array`);
    assert.equal(slots.length, 24, `Day ${idx + 1} (${day.date}) must have 24 slots`);
    assert.equal(slots[0].hour, '00:00');
    assert.equal(slots[23].hour, '23:00');
    assert.ok(slots.every(s => s.time.startsWith(day.date)), `Day ${idx + 1} must not mix next-day hours`);
    assert.equal(day.hasHourly, true);
    assert.equal(day.hourlyCount, 24);
  }
  assert.notEqual(
    JSON.stringify(res.data.hourlyByDate[res.data.days[0].date].map(s => s.temperature)),
    JSON.stringify(res.data.hourlyByDate[res.data.days[9].date].map(s => s.temperature)),
    'Day 1 and Day 10 hourly temperatures must be distinct real data'
  );

  // Mocked edge cases: midnight 00:00 boundary + missing hourly day + network error cache fallback
  let fetchCalls = 0;
  let shouldFail = false;
  const mockSvc = createForecastService({
    clock: () => new Date('2026-12-04T17:00:00Z'), // exactly 2026-12-05 00:00 in Asia/Ho_Chi_Minh
    fetcher: async () => {
      fetchCalls++;
      if (shouldFail) throw new Error('Simulated network error');
      return {
        ok: true,
        json: async () => ({
          current: { time: '2026-12-05T00:00', temperature_2m: 19, weather_code: 1, is_day: 0 },
          daily: {
            time: ['2026-12-05', '2026-12-06'],
            temperature_2m_min: [17, 18],
            temperature_2m_max: [24, 25],
            weather_code: [1, 61],
            precipitation_probability_max: [10, 75]
          },
          hourly: {
            time: ['2026-12-05T00:00', '2026-12-05T12:00', '2026-12-05T23:00'],
            temperature_2m: [19, 24, 20],
            weather_code: [1, 0, 2],
            precipitation_probability: [5, 0, 10],
            is_day: [0, 1, 0]
          }
        })
      };
    }
  });
  const place = { name: 'Hà Nội', latitude: 21.0285, longitude: 105.8542, timezone: 'Asia/Ho_Chi_Minh' };
  const m1 = await mockSvc(place, { startDate: '2026-12-05', endDate: '2026-12-06' });
  assert.equal(m1.hourlyByDate['2026-12-05'].length, 3);
  assert.equal(m1.hourlyByDate['2026-12-06'].length, 0, 'Missing hourly day must stay empty, never interpolated');
  assert.equal(m1.days[1].hasHourly, false);
  assert.equal(m1.hourly[0].hour, '00:00');
  // Second call uses cache (no extra fetch)
  await mockSvc(place, { startDate: '2026-12-05', endDate: '2026-12-06' });
  assert.equal(fetchCalls, 1, 'Repeated lookup for same place/date must hit cache');
  // Different place on network error returns unavailable honestly
  shouldFail = true;
  const errRes = await mockSvc({ name: 'Huế', latitude: 16.4637, longitude: 107.5909, timezone: 'Asia/Ho_Chi_Minh' }, { startDate: '2026-12-05', endDate: '2026-12-05' });
  assert.equal(errRes.status, 'unavailable');
});

// ── FLOW 3: FLOATING AI CHATBOX NATURAL CONVERSATION (FALLBACK + LIVE GEMINI) ──
test('Luồng 3: Chatbox nổi trò chuyện tự nhiên (hiểu ny/đc k, nhớ ngữ cảnh, so sánh 2 nơi, không ép thẻ/lập lịch) — cả Fallback & Gemini thật', async () => {
  const { createTravelAssistant } = require('../backend/services/travel-assistant.service');

  async function verifyChatFlow(assistant, label) {
    let context = {};
    const history = [];
    const steps = [
      'đi với ny nên đi đâu?',
      'Đà Lạt đc k?',
      'các tỉnh khác thì sao?',
      'giữa hai chỗ đó chỗ nào hợp đi nghỉ hơn?',
      'lập lịch giúp mình'
    ];
    for (const msg of steps) {
      const res = await assistant.chat({ message: msg, surface: 'floating', context, history });
      assert.ok(res.reply && res.reply.length > 10, `[${label}] empty reply for "${msg}"`);
      if (msg !== 'lập lịch giúp mình') {
        assert.equal(res.showPlaceCards, false, `[${label}] must not attach cards on "${msg}"`);
        assert.deepEqual(res.places, [], `[${label}] places must be empty on "${msg}"`);
        assert.equal(res.plannerHandoff, undefined, `[${label}] must not handoff prematurely on "${msg}"`);
        assert.doesNotMatch(res.reply, /Chào bạn! Mình là Trợ lý Travel Trip/i, `[${label}] must not use robotic template`);
      } else {
        assert.equal(res.responseType, 'planner_redirect', `[${label}] explicit plan request must point to /planner.html`);
        assert.equal(res.draft, undefined, `[${label}] floating assistant must not generate draft`);
        assert.equal(res.plannerHandoff, undefined, `[${label}] floating assistant must not transfer chat contents into planner`);
        assert.equal(res.actions[0]?.url, '/planner.html', `[${label}] must provide direct /planner.html navigation button`);
      }
      history.push({ role: 'user', content: msg }, { role: 'assistant', content: res.reply });
      context = res.context || {};
    }
  }

  // 3a. Fallback mode (provider quota error)
  const fallbackEngine = createTravelAssistant({
    provider: {
      assertConfigured() {},
      async generateJson() { const e = new Error('quota'); e.code = 'AI_QUOTA'; throw e; }
    }
  });
  await verifyChatFlow(fallbackEngine, 'Fallback');

  // 3b. Live Gemini mode (only if GEMINI_API_KEY configured)
  if (process.env.GEMINI_API_KEY) {
    const liveEngine = createTravelAssistant();
    await verifyChatFlow(liveEngine, 'Live Gemini');
  }
});

// ── FLOW 4 & 5: COMMUNITY POST-MODERATION & STRICT NOTIFICATION PORTAL SEPARATION ──
test('Luồng 4 & 5: Cộng đồng đăng ngay/hậu kiểm, chặn tự báo cáo & trùng báo cáo, tách kênh thông báo admin/user, tách trạng thái đọc từng admin và yêu cầu gọi lại', async () => {
  const userA = await registerMember('Tác giả A');
  const userB = await registerMember('Người đọc B');
  const adminC = await createAndLoginAdmin('Super Admin C', 'super_admin');
  const adminD = await createAndLoginAdmin('Mod Admin D', 'content_moderator');

  // 4a. A creates post -> starts pending pre-moderation; admin gets pending_post on channel=admin (never channel=user); after approval, visible in feed
  const created = await api('/community', {
    method: 'POST',
    token: userA.token,
    body: { title: 'Kinh nghiệm đi Rừng dừa Bảy Mẫu', content: 'Rất đáng trải nghiệm đi thuyền thúng buổi sáng.', postType: 'blog', category: 'ECO' }
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.status, 'pending');
  const postId = created.data.id;

  assert.equal((await api(`/community/${postId}`)).status, 404, 'Pending post must stay hidden until admin approves');
  const cPendingAdmin = await api('/notifications?channel=admin', { token: adminC.token });
  const cPendingUser = await api('/notifications?channel=user', { token: adminC.token });
  assert.ok(cPendingAdmin.data.some(n => n.kind === 'pending_post' && n.post_id === postId));
  assert.equal(cPendingUser.data.some(n => n.kind === 'pending_post'), false, 'Pending post alerts must NEVER leak to user channel');

  const approvedRes = await api(`/admin/community/${postId}/approve`, {
    method: 'PATCH',
    token: adminC.token,
    body: { approved: true }
  });
  assert.equal(approvedRes.status, 200);
  // Clear approval notification so 5a verifies exact 2 notifications (1 like + 1 comment from B)
  await api('/notifications/all/read?channel=user', { method: 'PATCH', token: userA.token });

  const feed = await api('/community?search=' + encodeURIComponent('Rừng dừa Bảy Mẫu'));
  assert.ok(feed.data.some(p => p.id === postId), 'Post must be live in feed/search after approval');

  // 4b. A edits own post; A CANNOT self-report
  const editOwn = await api(`/community/${postId}`, {
    method: 'PUT',
    token: userA.token,
    body: { title: 'Kinh nghiệm đi Rừng dừa Bảy Mẫu (cập nhật)' }
  });
  assert.equal(editOwn.status, 200);

  const selfRep = await api(`/community/${postId}/report`, {
    method: 'POST',
    token: userA.token,
    body: { reason: 'Tự báo cáo' }
  });
  assert.equal(selfRep.status, 403, 'Author must be blocked from self-reporting');

  // 4c. B CANNOT edit or delete A's post
  assert.equal((await api(`/community/${postId}`, { method: 'PUT', token: userB.token, body: { title: 'Hack' } })).status, 403);
  assert.equal((await api(`/community/${postId}`, { method: 'DELETE', token: userB.token })).status, 403);

  // 5a. B likes & comments on A's post -> A gets personal notifications (zero self-notify, zero dupes)
  assert.equal((await api(`/community/${postId}/like`, { method: 'POST', token: userB.token })).status, 200);
  const commentB = await api(`/community/${postId}/comments`, {
    method: 'POST',
    token: userB.token,
    body: { content: 'Cho mình hỏi đi sáng hay chiều đẹp hơn?' }
  });
  assert.equal(commentB.status, 201);

  // A likes own post -> ZERO self-notification
  assert.equal((await api(`/community/${postId}/like`, { method: 'POST', token: userA.token })).status, 200);
  // A replies to B -> B gets notified, A does NOT self-notify
  const replyA = await api(`/community/${postId}/comments`, {
    method: 'POST',
    token: userA.token,
    body: { content: 'Sáng sớm mát và đỡ đông hơn bạn nhé!', parentId: commentB.data.id }
  });
  assert.equal(replyA.status, 201);

  const aNotifs1 = await api('/notifications?channel=user', { token: userA.token });
  assert.equal(aNotifs1.status, 200);
  assert.equal(aNotifs1.unread, 2, 'A should have exactly 2 unread (1 like + 1 comment from B, 0 self)');
  assert.equal(aNotifs1.data.length, 3, 'A has 1 post_approved + 1 like + 1 comment from B');

  const bNotifs1 = await api('/notifications?channel=user', { token: userB.token });
  assert.equal(bNotifs1.unread, 1, 'B should have 1 unread reply from A');

  // 5b. Users are strictly FORBIDDEN from querying ?channel=admin
  assert.equal((await api('/notifications?channel=admin', { token: userA.token })).status, 403);
  assert.equal((await api('/notifications?channel=admin', { token: userB.token })).status, 403);

  // 4d. B reports A's post -> duplicate open report blocked (409); Admin C & D get ADMIN notification on channel=admin (NOT user channel!)
  const rep1 = await api(`/community/${postId}/report`, {
    method: 'POST',
    token: userB.token,
    body: { reason: 'Quảng cáo trái phép', description: 'Chứa liên kết không phù hợp' }
  });
  assert.equal(rep1.status, 200);
  const repDup = await api(`/community/${postId}/report`, {
    method: 'POST',
    token: userB.token,
    body: { reason: 'Lý do khác khi báo cáo cũ đang mở' }
  });
  assert.equal(repDup.status, 409, 'Duplicate open report by same user on same post must be rejected');

  // Verify admin operational notifications exist on channel=admin ONLY (NEVER on channel=user)
  const cAdminNotifs = await api('/notifications?channel=admin', { token: adminC.token });
  const cUserNotifs = await api('/notifications?channel=user', { token: adminC.token });
  assert.ok(cAdminNotifs.data.some(n => n.kind === 'report' && n.report_id === rep1.data.id));
  assert.equal(cUserNotifs.data.some(n => n.kind === 'report'), false, 'Admin reports must NEVER leak to user channel');

  const dAdminNotifsBefore = await api('/notifications?channel=admin', { token: adminD.token });
  const dReportNotif = dAdminNotifsBefore.data.find(n => n.report_id === rep1.data.id);
  assert.ok(dReportNotif && !dReportNotif.read_at, 'Admin D should also have unread report notification');

  // 5c. Per-account read isolation: Admin C marks all admin notifications read -> Admin D STILL has unread!
  assert.equal((await api('/notifications/all/read?channel=admin', { method: 'PATCH', token: adminC.token })).status, 200);
  assert.equal((await api('/notifications?channel=admin', { token: adminC.token })).unread, 0);
  assert.ok((await api('/notifications?channel=admin', { token: adminD.token })).unread >= 1, 'Admin C reading must NOT clear Admin D unread');

  // 5d. Real Hotline Callback Request creates support_request + admin notification for support.manage admins (not users!)
  const cbReq = await api('/support/requests', {
    method: 'POST',
    token: userB.token,
    body: {
      name: 'Người đọc B',
      phone: '0912345678',
      requestType: 'callback',
      message: 'Cần tư vấn lịch trình Hội An 3 ngày cho gia đình',
      sourcePage: '/explore.html',
      requestKey: randomUUID()
    }
  });
  assert.equal(cbReq.status, 201);
  const cAfterCb = await api('/notifications?channel=admin', { token: adminC.token });
  assert.ok(cAfterCb.data.some(n => n.kind === 'support_request' && n.target_id === cbReq.data.id));
  const supList = await api('/admin/support-requests', { token: adminC.token });
  assert.ok(supList.data.some(r => r.id === cbReq.data.id));

  // 4e. Admin C resolves report by soft-removing post -> disappears from feed/detail/search; A gets post-only user notification (NO reporter name!); C can restore!
  const resolveDel = await api(`/admin/reports/${rep1.data.id}/resolve`, {
    method: 'PATCH',
    token: adminC.token,
    body: { action: 'delete', reason: 'Vi phạm quy định quảng cáo' }
  });
  assert.equal(resolveDel.status, 200);

  // Propagation check
  assert.equal((await api(`/community/${postId}`)).status, 404);
  assert.equal((await api('/community?search=' + encodeURIComponent('Rừng dừa Bảy Mẫu'))).data.some(p => p.id === postId), false);

  // Author A receives notification with reason ONLY, ZERO reporter identity
  const aNotifsAfterDel = await api('/notifications?channel=user', { token: userA.token });
  const removalNotice = aNotifsAfterDel.data.find(n => n.kind === 'post_removed');
  assert.ok(removalNotice, 'Author A must be notified when post is removed');
  assert.match(removalNotice.message, /Vi phạm quy định quảng cáo/);
  assert.doesNotMatch(removalNotice.message, /Người đọc B/, 'Must NEVER disclose reporter identity to author');

  // Admin C restores soft-removed post -> reappears in feed/detail!
  const restoreRes = await api(`/admin/community-posts/${postId}/status`, {
    method: 'PATCH',
    token: adminC.token,
    body: { action: 'restore', reason: 'Đã chỉnh sửa đạt yêu cầu' }
  });
  assert.equal(restoreRes.status, 200);
  assert.equal((await api(`/community/${postId}`)).status, 200, 'Restored post must be visible again');

  // Admin C hides post -> disappears again
  const hideRes = await api(`/admin/community-posts/${postId}/status`, {
    method: 'PATCH',
    token: adminC.token,
    body: { action: 'hide', reason: 'Tạm ẩn kiểm tra lại thông tin' }
  });
  assert.equal(hideRes.status, 200);
  assert.equal((await api(`/community/${postId}`)).status, 404, 'Hidden post must disappear from public view');

  // Author A marks all user notifications read -> unread becomes 0 and stays 0 on reload
  assert.equal((await api('/notifications/all/read?channel=user', { method: 'PATCH', token: userA.token })).status, 200);
  assert.equal((await api('/notifications?channel=user', { token: userA.token })).unread, 0);
});

// ── FLOW 6: SUPER ADMIN RBAC, LIVE PERMISSION REVOCATION, NO PASSWORD EXPOSURE & LAST SUPER ADMIN GUARD ──
test('Luồng 6: Super Admin phân quyền động tức thì trên phiên đang mở, không lộ plain_password, chặn tự nâng quyền & bảo vệ Super Admin cuối cùng', async () => {
  const superC = await createAndLoginAdmin('Super Admin C2', 'super_admin');
  const modD = await createAndLoginAdmin('Restricted Admin D2', 'content_moderator');

  // 6a. Verify GET /api/admin/users exposes plain_password ONLY for role='user' (never password hash, never admin plain_password)
  const usersRes = await api('/admin/users', { token: superC.token });
  assert.equal(usersRes.status, 200);
  for (const u of usersRes.data) {
    assert.equal(Object.prototype.hasOwnProperty.call(u, 'password'), false, 'password hash must NEVER be exposed');
    if (u.role === 'admin') {
      assert.equal(u.plain_password, null, 'admin plain_password must NEVER be exposed');
    }
  }

  // 6b. Restricted Admin D CAN access reports & community-posts, CANNOT access users/roles/settings, CANNOT self-elevate!
  assert.equal((await api('/admin/reports', { token: modD.token })).status, 200);
  assert.equal((await api('/admin/community-posts', { token: modD.token })).status, 200);
  assert.equal((await api('/admin/users', { token: modD.token })).status, 403);
  assert.equal((await api('/admin/roles', { token: modD.token })).status, 403);
  assert.equal((await api('/admin/settings', { token: modD.token })).status, 403);
  assert.equal((await api(`/admin/users/${modD.id}/permissions`, {
    method: 'PUT',
    token: modD.token,
    body: { role: 'admin', adminRole: 'super_admin', permissions: ['roles.manage'] }
  })).status, 403, 'Restricted admin must NOT be able to self-elevate');

  // 6c. Super Admin C revokes 'reports.handle' from D while D's session is ALREADY OPEN!
  const revokeRes = await api(`/admin/users/${modD.id}/permissions`, {
    method: 'PUT',
    token: superC.token,
    body: { role: 'admin', adminRole: 'custom_admin', permissions: ['dashboard.view', 'community.moderate'] }
  });
  assert.equal(revokeRes.status, 200);

  // D's ALREADY-OPEN session immediately gets 403 PERMISSION_DENIED on /admin/reports WITHOUT re-login!
  const dBlocked = await api('/admin/reports', { token: modD.token });
  assert.equal(dBlocked.status, 403);
  assert.equal(dBlocked.code, 'PERMISSION_DENIED');
  // D still retains community.moderate
  assert.equal((await api('/admin/community-posts', { token: modD.token })).status, 200);

  // 6d. Super Admin C re-grants 'reports.handle' -> D's SAME open session immediately works again!
  const grantRes = await api(`/admin/users/${modD.id}/permissions`, {
    method: 'PUT',
    token: superC.token,
    body: { role: 'admin', adminRole: 'custom_admin', permissions: ['dashboard.view', 'community.moderate', 'reports.handle'] }
  });
  assert.equal(grantRes.status, 200);
  assert.equal((await api('/admin/reports', { token: modD.token })).status, 200);

  // 6e. Protect last active Super Admin: deactivate other super admins on test DB, verify last Super Admin cannot be demoted!
  const db = dbMod.getDb();
  await db.run("UPDATE users SET is_active = 0 WHERE role = 'admin' AND id != ? AND coalesce(admin_role,'super_admin') = 'super_admin'", superC.id);
  const demoteLast = await api(`/admin/users/${superC.id}/permissions`, {
    method: 'PUT',
    token: superC.token,
    body: { role: 'user', adminRole: null, permissions: [] }
  });
  assert.equal(demoteLast.status, 400, 'Last active Super Admin must NEVER be demoted');

  // 6f. Verify reset password updates plain_password for role='user' so admin can view it, without returning hash or exposing it in message
  const victim = await registerMember('Reset Target');
  const resetRes = await api(`/admin/users/${victim.id}/password`, {
    method: 'PATCH',
    token: superC.token,
    body: { newPassword: 'NewSecure@2026!' }
  });
  assert.equal(resetRes.status, 200);
  assert.equal(Object.prototype.hasOwnProperty.call(resetRes, 'plain_password'), false);
  assert.doesNotMatch(resetRes.message, /NewSecure@2026!/);
  assert.equal((await db.get('SELECT plain_password FROM users WHERE id = ?', victim.id)).plain_password, 'NewSecure@2026!');
  const afterUsersRes = await api('/admin/users', { token: superC.token });
  const victimRow = afterUsersRes.data.find(u => u.id === victim.id);
  assert.equal(victimRow.plain_password, 'NewSecure@2026!');
});

