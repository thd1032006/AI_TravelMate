'use strict';

const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const fs = require('node:fs');
const { mkdtempSync, rmSync, rmdirSync } = require('node:fs');
const { randomUUID } = require('node:crypto');
const { tmpdir } = require('node:os');
const path = require('node:path');
const express = require('express');
const { openLocalDatabase } = require('../database/db');
const { installAiMock } = require('./travel-ai-mock');

const realFetch = installAiMock();
const PlannerModel = require('../public/js/planner-model');
const {
  ADMIN_UNITS_34,
  getAllFormerMappings,
  resolveAdminUnit,
  resolveMapCode,
} = require('../database/vietnam-admin-2025');

let workspace;
let database;
let server;
let baseUrl;
let uploadedFiles = [];

before(async () => {
  workspace = mkdtempSync(path.join(tmpdir(), 'travel-trip-acc-2025-'));
  process.env.TRAVEL_TRIP_DB_PATH = path.join(workspace, 'acceptance.db');
  process.env.AUTH_REQUIRE_EMAIL_OTP = 'false';
  process.env.MAIL_TRANSPORT = 'memory';
  const source = openLocalDatabase(path.join(__dirname, '../database/travelmate.db'), { readonly: true, fileMustExist: true });
  try { await source.backup(process.env.TRAVEL_TRIP_DB_PATH); } finally { source.close(); }

  database = require('../database/db');
  await database.initSchema();

  const { protectAdminRoute, protectUserRoute } = require('../backend/middleware/auth.middleware');
  const app = express();
  app.use(express.json({ limit: '10mb' }));
  app.use(protectAdminRoute);
  app.use(protectUserRoute);
  app.use(express.static(path.join(__dirname, '../public')));

  for (const base of ['/api', '/api/v1']) {
    app.use(`${base}/auth`, require('../api/routes/auth.db').router);
    app.use(`${base}/destinations`, require('../api/routes/destinations.db'));
    app.use(`${base}/places`, require('../api/routes/places.db'));
    app.use(`${base}/trips`, require('../api/routes/trips.db'));
    app.use(`${base}/travel-map`, require('../api/routes/travel-map.db'));
    app.use(`${base}/upload`, require('../api/routes/upload'));
    app.use(`${base}/admin`, require('../api/routes/admin.db'));
    app.post(`${base}/chat`, require('../api/routes/chat.db'));
  }

  await new Promise((resolve, reject) => {
    server = app.listen(0, '127.0.0.1', resolve);
    server.once('error', reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server?.listening) await new Promise(resolve => server.close(resolve));
  database?.close();
  for (const rel of uploadedFiles) {
    const abs = path.join(__dirname, '../public', rel.replace(/^\/+/, ''));
    rmSync(abs, { force: true });
  }
  await require('./release-sqlite')();
  if (workspace) {
    for (const filename of ['acceptance.db', 'acceptance.db-shm', 'acceptance.db-wal']) {
      rmSync(path.join(workspace, filename), { force: true });
    }
    rmdirSync(workspace);
  }
});

async function apiJson(url, { method = 'GET', body, token, cookie } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (cookie) headers.Cookie = cookie;
  const res = await realFetch(`${baseUrl}${url}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    redirect: 'manual',
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, headers: res.headers, json, text };
}

async function rawGet(url, { cookie, token } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (cookie) headers.Cookie = cookie;
  const res = await realFetch(`${baseUrl}${url}`, { method: 'GET', headers, redirect: 'manual' });
  return { status: res.status, location: res.headers.get('location'), text: await res.text() };
}

async function registerUser(name) {
  const email = `${randomUUID()}@example.com`;
  const password = 'UserPass@2026!';
  const res = await apiJson('/api/v1/auth/register', { method: 'POST', body: { name, email, password } });
  assert.equal(res.status, 201, `register failed: ${res.text}`);
  return {
    id: res.json.user.id,
    email,
    token: res.json.user.token,
    cookie: `traveltrip_session=${encodeURIComponent(res.json.user.token)}`,
  };
}

// ══════════════════════════════════════════════════════════════════════════════
// CASE A: 34 tỉnh/thành sau sắp xếp 2025, mã có số 0 đầu, GeoJSON, idempotent
// ══════════════════════════════════════════════════════════════════════════════
test('Ca A: 34 tỉnh/thành chuẩn Nghị quyết 202/2025/QH15 & QĐ 19/2025/QĐ-TTg, GeoJSON và tính toàn vẹn', async () => {
  assert.equal(ADMIN_UNITS_34.length, 34);
  assert.equal(getAllFormerMappings().length, 63);
  assert.equal(resolveAdminUnit('Hà Nội').unit.adminCode, '01');
  assert.equal(resolveAdminUnit('Cao Bằng').unit.adminCode, '04');
  assert.equal(resolveAdminUnit('Hà Giang').unit.adminCode, '08');
  assert.equal(resolveAdminUnit('Hải Dương').unit.adminCode, '31');
  assert.equal(resolveAdminUnit('Hải Dương').formerUnit.name, 'Hải Dương');
  assert.equal(resolveMapCode('Hà Giang').mapCode, 'VN-07');
  assert.equal(resolveMapCode('Đà Nẵng').mapCode, 'VN-DN');

  const db = database.getDb();
  assert.equal((await db.get('SELECT COUNT(*) AS c FROM destinations')).c, 34);
  assert.equal((await db.get('SELECT COUNT(*) AS c FROM admin_units_2025')).c, 34);
  assert.equal((await db.get('SELECT COUNT(*) AS c FROM admin_unit_mappings')).c, 63);
  assert.equal((await db.get("SELECT admin_code FROM destinations WHERE name = 'Hà Nội'")).admin_code, '01');
  assert.equal((await db.get("SELECT admin_code FROM destinations WHERE name = 'Tuyên Quang'")).admin_code, '08');

  // Verify no unverified/approximate rows still carry fake jitter coordinates
  const badApprox = (await db.get("SELECT COUNT(*) AS c FROM candidate_places WHERE is_active = 1 AND coord_status = 'missing' AND (lat IS NOT NULL OR lng IS NOT NULL)")).c;
  assert.equal(badApprox, 0);

  // Verify GeoJSON has exact 34 dissolved province features + Hoàng Sa & Trường Sa included in Đà Nẵng & Khánh Hòa
  const geo = JSON.parse(fs.readFileSync(path.join(__dirname, '../public/vietnam-provinces.geojson'), 'utf8'));
  assert.equal(geo.features.length, 34);
  const codes = new Set(geo.features.map(f => f.properties.admin_code));
  assert.equal(codes.size, 34);
  assert.ok(codes.has('01') && codes.has('04') && codes.has('08') && codes.has('31') && codes.has('96'));

  // Re-running schema migration is idempotent and does not duplicate records
  const beforePlaces = (await db.get('SELECT COUNT(*) AS c FROM candidate_places')).c;
  await database.initSchema();
  const afterPlaces = (await db.get('SELECT COUNT(*) AS c FROM candidate_places')).c;
  assert.equal(afterPlaces, beforePlaces);
  assert.equal(await db.pragma('integrity_check', { simple: true }), 'ok');

  // Overview for Hải Phòng mentions both former units and natural editorial content
  const hp = await db.get("SELECT overview, former_provinces FROM destinations WHERE admin_code = '31'");
  assert.match(hp.overview, /Hải Dương/);
  assert.match(hp.overview, /Cát Bà/);
  assert.match(hp.overview, /Côn Sơn/);
});

// ══════════════════════════════════════════════════════════════════════════════
// CASE B: Tìm kiếm địa điểm tên cũ/mới, có dấu/không dấu, đ/d, phạm vi ngày/toàn quốc
// ══════════════════════════════════════════════════════════════════════════════
test('Ca B: Tìm kiếm Hải Phòng, Hải Dương, Côn Sơn/con son, Hà Giang, Hải Dương -> Cát Bà và phạm vi ngày/toàn quốc', async () => {
  // 1. Hải Phòng includes both former Hải Phòng and former Hải Dương
  const hpRes = await apiJson('/api/v1/places/search?q=' + encodeURIComponent('Hải Phòng') + '&limit=30');
  assert.equal(hpRes.status, 200);
  const hpNames = hpRes.json.data.map(p => p.name);
  assert.ok(hpNames.some(n => /Cát Bà/i.test(n)), 'Tìm Hải Phòng phải có điểm ở Hải Phòng cũ (Cát Bà)');
  assert.ok(hpNames.some(n => /Côn Sơn/i.test(n)), 'Tìm Hải Phòng phải có điểm ở Hải Dương cũ (Côn Sơn)');

  // 2. Hải Dương prioritizes former Hải Dương with "nay thuộc Thành phố Hải Phòng"
  const hdRes = await apiJson('/api/v1/places/search?q=' + encodeURIComponent('Hải Dương') + '&limit=20');
  assert.equal(hdRes.status, 200);
  assert.ok(hdRes.json.data.length >= 3, 'Hải Dương phải trả các điểm thực của Hải Dương cũ');
  assert.equal(hdRes.json.scope.formerProvince, 'Hải Dương');
  assert.equal(hdRes.json.scope.adminCode, '31');
  assert.match(hdRes.json.scope.note, /Thành phố Hải Phòng/);
  assert.ok(hdRes.json.data.every(p => p.former_province === 'Hải Dương'), 'Tìm Hải Dương phải ưu tiên đúng khu vực Hải Dương trước đây');
  assert.ok(hdRes.json.data.every(p => /nay thuộc Thành phố Hải Phòng/.test(p.former_area_note || '')));

  // 3. Côn Sơn & con son (diacritic-insensitive + disambiguated)
  const cs1 = await apiJson('/api/v1/places/search?q=' + encodeURIComponent('Côn Sơn') + '&limit=10');
  const cs2 = await apiJson('/api/v1/places/search?q=' + encodeURIComponent('con son') + '&limit=10');
  assert.equal(cs1.status, 200);
  assert.equal(cs2.status, 200);
  assert.ok(cs1.json.data.some(p => /Côn Sơn/i.test(p.name) && p.admin_code === '31'), 'Phải tìm thấy Côn Sơn thuộc Hải Phòng');
  assert.ok(cs1.json.data.some(p => /Cồn Sơn/i.test(p.name) && p.admin_code === '92'), 'Phải tìm thấy và phân biệt Cồn Sơn thuộc Cần Thơ');
  assert.deepEqual(cs1.json.data.map(p => p.id), cs2.json.data.map(p => p.id));

  // 4. Hà Giang prioritizes former Hà Giang (in Tuyên Quang 08)
  const hgRes = await apiJson('/api/v1/places/search?q=' + encodeURIComponent('Hà Giang') + '&limit=20');
  assert.equal(hgRes.status, 200);
  assert.equal(hgRes.json.scope.adminCode, '08');
  assert.ok(hgRes.json.data.length >= 5);
  assert.ok(hgRes.json.data.every(p => p.former_province === 'Hà Giang'));

  // 5. Activity form scope: day area vs nationwide
  const dayOnly = await apiJson('/api/v1/places/search?q=' + encodeURIComponent('Phố cổ Đồng Văn') + '&destination=' + encodeURIComponent('Đà Nẵng') + '&scope=day');
  const nationwide = await apiJson('/api/v1/places/search?q=' + encodeURIComponent('Phố cổ Đồng Văn') + '&destination=' + encodeURIComponent('Đà Nẵng') + '&scope=all');
  assert.equal(dayOnly.json.data.length, 0, 'Trong phạm vi ngày Đà Nẵng không trộn điểm ở Tuyên Quang');
  assert.ok(nationwide.json.data.some(p => /Đồng Văn/i.test(p.name)), 'Mở rộng toàn quốc tìm thấy Phố cổ Đồng Văn');

  // 5b. Multi-province route search + Explore suggestions scoped strictly to scheduled provinces
  const multiProv = await apiJson('/api/v1/places/search?q=&destinations=' + encodeURIComponent('Phú Thọ,Bắc Ninh,Hà Nội') + '&scope=day&limit=30');
  assert.ok(multiProv.json.data.length >= 5);
  assert.ok(multiProv.json.data.every(p => [1, 9, 10].includes(Number(p.destination_id))), 'Tìm không chọn tỉnh chỉ giới hạn trong Phú Thọ, Bắc Ninh, Hà Nội');
  const expSug = await apiJson('/api/v1/places/explore-suggestions?destinations=' + encodeURIComponent('Phú Thọ,Bắc Ninh,Hà Nội') + '&limit=40');
  assert.equal(expSug.status, 200);
  assert.ok(expSug.json.data.some(i => i.kind === 'cuisine'), 'Có gợi ý ẩm thực từ Khám phá');
  assert.ok(expSug.json.data.some(i => i.kind === 'festival'), 'Có gợi ý lễ hội truyền thống từ Khám phá');
  assert.ok(expSug.json.data.every(i => ['Phú Thọ', 'Bắc Ninh', 'Hà Nội'].includes(i.provinceName)), 'Chỉ gợi ý trong 3 tỉnh thành đã chọn');

  // 6. Do not collapse Hải Dương -> Cát Bà even though both belong to admin_code 31
  const { normalizeTripInput } = require('../backend/services/itinerary.service');
  const normalizedRoute = normalizeTripInput({
    startingLocation: 'Hải Dương',
    destinations: ['Cát Bà'],
    duration: 2,
  });
  assert.equal(normalizedRoute.startingLocation, 'Hải Dương');
  assert.deepEqual(normalizedRoute.destinations.map(d => d.name), ['Cát Bà']);
});

// ══════════════════════════════════════════════════════════════════════════════
// CASE C: Form hoạt động, validate giờ, chi phí 0đ vs chưa nhập, tải ảnh magic-byte
// ══════════════════════════════════════════════════════════════════════════════
test('Ca C: Validate hoạt động thủ công, giờ kết thúc, chi phí 0đ/null và tải ảnh hoạt động', async () => {
  const user = await registerUser('Người thử Ca C');

  // 1. Invalid activity time: end_time without start_time -> 400
  const bad1 = await apiJson('/api/v1/trips', {
    method: 'POST',
    token: user.token,
    body: {
      title: 'Test giờ sai 1',
      destination: 'Đà Nẵng',
      duration: 1,
      days: [{ day: 1, title: 'Ngày 1', activities: [{ title: 'Tắm biển', end_time: '10:00' }] }],
    },
  });
  assert.equal(bad1.status, 400);

  // 2. Invalid activity time: end_time <= start_time -> 400
  const bad2 = await apiJson('/api/v1/trips', {
    method: 'POST',
    token: user.token,
    body: {
      title: 'Test giờ sai 2',
      destination: 'Đà Nẵng',
      duration: 1,
      days: [{ day: 1, title: 'Ngày 1', activities: [{ title: 'Tắm biển', start_time: '11:00', end_time: '10:00' }] }],
    },
  });
  assert.equal(bad2.status, 400);

  // 3. Upload validation: reject fake image with bad magic bytes, accept valid PNG
  const fakeUpload = await apiJson('/api/v1/upload', {
    method: 'POST',
    token: user.token,
    body: {
      image: 'data:image/png;base64,' + Buffer.from('not a real png file').toString('base64'),
      type: 'trip',
    },
  });
  assert.equal(fakeUpload.status, 400);

  // Minimal valid 1x1 PNG
  const validPngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const okUpload = await apiJson('/api/v1/upload', {
    method: 'POST',
    token: user.token,
    body: { image: `data:image/png;base64,${validPngBase64}`, type: 'trip' },
  });
  assert.equal(okUpload.status, 200);
  assert.ok(okUpload.json.url.startsWith('/uploads/img_'));
  uploadedFiles.push(okUpload.json.url);

  // 4. Create 1-day trip distinguishing 0đ (free) vs null (unknown) + saved image
  const created = await apiJson('/api/v1/trips', {
    method: 'POST',
    token: user.token,
    body: {
      title: 'Đà Nẵng trong ngày',
      destination: 'Đà Nẵng',
      duration: 1,
      days: [{
        day: 1,
        title: 'Ngày 1',
        activities: [
          { title: 'Biển Non Nước', type: 'sightseeing', start_time: '08:00', end_time: '10:00', estimated_cost_vnd: 0, image_url: okUpload.json.url },
          { title: 'Ăn trưa tự do', type: 'food', start_time: '11:30', end_time: '13:00', estimated_cost_vnd: null, costUnknown: true },
        ],
      }],
    },
  });
  assert.equal(created.status, 201);
  const fetched = await apiJson(`/api/v1/trips/${created.json.data.id}`, { token: user.token });
  assert.equal(fetched.status, 200);
  const acts = fetched.json.data.days[0].activities;
  assert.equal(acts[0].estimated_cost_vnd, 0);
  assert.equal(acts[0].image_url, okUpload.json.url);
  assert.equal(acts[1].estimated_cost_vnd, null);
});

// ══════════════════════════════════════════════════════════════════════════════
// CASE E & F: Khách chỉ được vào Khám phá + Thương hiệu Travel Trip ở Login
// ══════════════════════════════════════════════════════════════════════════════
test('Ca E & F: Khách chưa đăng nhập chỉ dùng Khám phá; redirect các trang cá nhân; Login mang thương hiệu Travel Trip', async () => {
  // Public pages return 200
  for (const pub of ['/', '/explore.html', '/destination-detail.html', '/login.html', '/register.html']) {
    const r = await rawGet(pub);
    assert.equal(r.status, 200, `${pub} phải mở được cho khách`);
  }
  assert.equal((await apiJson('/api/v1/destinations')).status, 200);
  assert.equal((await apiJson('/api/v1/places/search?q=Hải+Phòng')).status, 200);

  // Protected pages redirect guests to /login.html?redirect=...
  for (const priv of ['/planner.html', '/my-travel-map.html', '/my-trips.html', '/community.html', '/profile.html', '/review.html', '/trip-detail.html']) {
    const r = await rawGet(priv);
    assert.equal(r.status, 302, `${priv} phải chặn khách và redirect`);
    assert.ok(r.location.startsWith('/login.html?redirect='), `${priv} redirect=${r.location}`);
  }

  // Public shared travel map link remains accessible without login
  const sharedMapPage = await rawGet('/my-travel-map.html?share=sample-token');
  assert.equal(sharedMapPage.status, 200);

  // Protected APIs return 401 for guests
  assert.equal((await apiJson('/api/v1/chat', { method: 'POST', body: { message: 'Xin chào' } })).status, 401);
  assert.equal((await apiJson('/api/v1/trips/ai-generate', { method: 'POST', body: { destination: 'Đà Nẵng', duration: 2 } })).status, 401);
  assert.equal((await apiJson('/api/v1/trips')).status, 401);
  assert.equal((await apiJson('/api/v1/travel-map')).status, 401);
  assert.equal((await apiJson('/api/v1/upload', { method: 'POST', body: {} })).status, 401);

  // Logged-in user cookie accesses protected pages with 200
  const user = await registerUser('Người thử đăng nhập');
  assert.equal((await rawGet('/planner.html', { cookie: user.cookie })).status, 200);
  assert.equal((await rawGet('/my-travel-map.html', { cookie: user.cookie })).status, 200);

  // Case F: Login page branding check
  const loginHtml = fs.readFileSync(path.join(__dirname, '../public/login.html'), 'utf8');
  assert.match(loginHtml, /<title>Đăng nhập - Travel Trip<\/title>/);
  assert.match(loginHtml, /aria-label="Travel Trip"[^>]*><img src="\/images\/logo\/compass\.svg"[^>]*>Travel Trip<\/a>/);
  assert.ok(fs.existsSync(path.join(__dirname, '../public/images/logo/compass.svg')));
  assert.match(loginHtml, /<h1 class="auth-title">Chào mừng trở lại <em>với Travel Trip<\/em>/);
  assert.ok(loginHtml.includes('rel="icon" type="image/svg+xml" href="/images/logo/compass.svg"'));
  assert.equal(/AI TravelMate/i.test(loginHtml), false, 'login.html không được chứa AI TravelMate');
  assert.equal(/SMART TRIP PLANNER/i.test(loginHtml), false, 'login.html không được chứa SMART TRIP PLANNER');
});

// ══════════════════════════════════════════════════════════════════════════════
// CASE G: Cảnh báo khoảng cách > 20 km & thiếu thời gian di chuyển độc lập
// ══════════════════════════════════════════════════════════════════════════════
test('Ca G: Ngưỡng 19.9 / 20.0 / 20.1 km chưa làm tròn, chặng ngắn thiếu giờ và tuyến Hội An -> Non Nước -> Đồng Văn', async () => {
  const a = { id: 'a1', title: 'Điểm A', lat: 16.0, lng: 108.2, start_time: '08:00', end_time: '10:00' };
  const b = { id: 'a2', title: 'Điểm B', lat: 16.05, lng: 108.25, start_time: '12:00', end_time: '13:00' };

  const leg19900 = PlannerModel.evaluateLeg(a, b, { kind: 'routed', mode: 'car', distanceMeters: 19900, durationSeconds: 1800 });
  const leg20000 = PlannerModel.evaluateLeg(a, b, { kind: 'routed', mode: 'car', distanceMeters: 20000, durationSeconds: 1800 });
  const leg20100 = PlannerModel.evaluateLeg(a, b, { kind: 'routed', mode: 'car', distanceMeters: 20100, durationSeconds: 1800 });
  assert.equal(leg19900.isFar, false, '19.9 km không vượt ngưỡng 20 km');
  assert.equal(leg20000.isFar, false, 'Đúng 20.0 km không vượt ngưỡng > 20 km');
  assert.equal(leg20100.isFar, true, '20.1 km phải cảnh báo > 20 km');

  // Independent travel-time deficit even when distance <= 20 km (e.g. 8 km taking 30 min with only 15 min gap)
  const bTight = { id: 'a3', title: 'Điểm C', lat: 16.05, lng: 108.25, start_time: '10:15', end_time: '11:30' };
  const leg8kmTight = PlannerModel.evaluateLeg(a, bTight, { kind: 'routed', mode: 'car', distanceMeters: 8000, durationSeconds: 1800 });
  assert.equal(leg8kmTight.isFar, false);
  assert.equal(leg8kmTight.isTravelTimeTight, true);
  assert.equal(leg8kmTight.deficitMinutes, 15);
  assert.equal(leg8kmTight.hasWarning, true);

  // Straight-line fallback NEVER infers driving time
  const straightOnly = PlannerModel.evaluateLeg(a, bTight, null);
  assert.equal(straightOnly.distanceKind, 'straight_line');
  assert.equal(straightOnly.durationMinutes, null);
  assert.equal(straightOnly.isTravelTimeTight, false);

  // Real DB coordinates: Phố cổ Hội An -> Biển Non Nước -> Phố cổ Đồng Văn
  const db = database.getDb();
  const hoiAn = await db.get("SELECT name, lat, lng FROM candidate_places WHERE name = 'Phố cổ Hội An' AND is_active = 1");
  const nonNuoc = await db.get("SELECT name, lat, lng FROM candidate_places WHERE name = 'Biển Non Nước' AND is_active = 1");
  const dongVan = await db.get("SELECT name, lat, lng FROM candidate_places WHERE name = 'Phố cổ Đồng Văn' AND is_active = 1");
  assert.ok(hoiAn?.lat && nonNuoc?.lat && dongVan?.lat, 'Cả 3 điểm mẫu phải có tọa độ xác minh trong DB');

  const legs = PlannerModel.evaluateDayLegs([
    { id: '1', title: hoiAn.name, lat: hoiAn.lat, lng: hoiAn.lng, start_time: '08:00', end_time: '10:00' },
    { id: '2', title: nonNuoc.name, lat: nonNuoc.lat, lng: nonNuoc.lng, start_time: '11:00', end_time: '13:00' },
    { id: '3', title: dongVan.name, lat: dongVan.lat, lng: dongVan.lng, start_time: '15:00', end_time: '17:00' },
  ]);
  assert.equal(legs[0].isFar, false, 'Hội An -> Biển Non Nước (~15.7 km) không báo xa');
  assert.equal(legs[1].isFar, true, 'Biển Non Nước -> Phố cổ Đồng Văn (~864 km) phải báo xa > 20 km');
  assert.ok(legs[1].distanceMeters > 800000);
});

// ══════════════════════════════════════════════════════════════════════════════
// CASE H: Bản đồ của tôi chỉ Việt Nam 34 tỉnh, không World, không lộ chéo tài khoản
// ══════════════════════════════════════════════════════════════════════════════
test('Ca H: Bản đồ của tôi chỉ Việt Nam (34 tỉnh), khớp số đếm, chuẩn hóa mã cũ và cách ly tài khoản', async () => {
  const userA = await registerUser('Người dùng Bản đồ A');
  const userB = await registerUser('Người dùng Bản đồ B');

  // New user starts at 0/0/0%/34
  const mapA0 = await apiJson('/api/v1/travel-map', { token: userA.token });
  assert.equal(mapA0.status, 200);
  assert.equal(mapA0.json.data.stats.totalProvinces, 34);
  assert.equal(mapA0.json.data.stats.visitedCount, 0);
  assert.equal(mapA0.json.data.stats.planningCount, 0);
  assert.equal(mapA0.json.data.stats.remainingCount, 34);
  assert.equal(mapA0.json.data.stats.percentage, 0);

  // World endpoints disabled with 410 Gone
  const worldGet = await apiJson('/api/v1/travel-map/world', { token: userA.token });
  assert.equal(worldGet.status, 410);

  // Save legacy province name "Hà Giang" -> normalized to VN-07 (Tuyên Quang) & "Đà Nẵng" -> VN-DN
  assert.equal((await apiJson('/api/v1/travel-map', {
    method: 'POST', token: userA.token,
    body: { provinceCode: 'Hà Giang', status: 'visited', note: 'Đi cao nguyên đá Đồng Văn' },
  })).status, 200);
  assert.equal((await apiJson('/api/v1/travel-map', {
    method: 'POST', token: userA.token,
    body: { provinceCode: 'Đà Nẵng', status: 'planning', note: 'Muốn ghé Hội An' },
  })).status, 200);

  const mapA1 = await apiJson('/api/v1/travel-map', { token: userA.token });
  assert.equal(mapA1.json.data.provinces['VN-07'].status, 'visited');
  assert.equal(mapA1.json.data.provinces['VN-07'].note, 'Đi cao nguyên đá Đồng Văn');
  assert.equal(mapA1.json.data.provinces['VN-DN'].status, 'planning');
  assert.equal(mapA1.json.data.stats.visitedCount, 1);
  assert.equal(mapA1.json.data.stats.planningCount, 1);
  assert.equal(mapA1.json.data.stats.remainingCount, 33);
  assert.equal(Object.keys(mapA1.json.data.provinces).length, 2);

  // Account switch isolation: User B must see 0 visited / 0 planning, ZERO leakage from User A
  const mapB = await apiJson('/api/v1/travel-map', { token: userB.token });
  assert.equal(mapB.json.data.stats.visitedCount, 0);
  assert.equal(mapB.json.data.stats.planningCount, 0);
  assert.equal(Object.keys(mapB.json.data.provinces).length, 0);

  // Public share link for User A works without login (read-only)
  const shareRes = await apiJson('/api/v1/travel-map/share', { method: 'POST', token: userA.token });
  assert.equal(shareRes.status, 200);
  const publicMap = await apiJson(`/api/v1/travel-map/shared/${shareRes.json.data.shareToken}`);
  assert.equal(publicMap.status, 200);
  assert.equal(publicMap.json.data.stats.visitedCount, 1);
  assert.equal(publicMap.json.data.stats.totalProvinces, 34);

  // HTML check: Vietnam-only, no World tab, unified 4 stat labels
  const mapHtml = fs.readFileSync(path.join(__dirname, '../public/my-travel-map.html'), 'utf8');
  assert.equal(mapHtml.includes('tab-scope-world'), false, 'Không còn tab Thế giới');
  assert.match(mapHtml, /Tỉnh\/thành đã đến/);
  assert.match(mapHtml, /Tỉnh\/thành muốn đến/);
  assert.match(mapHtml, /Tỷ lệ khám phá/);
  assert.match(mapHtml, /Tỉnh\/thành chưa đến/);
});
