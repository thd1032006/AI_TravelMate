'use strict';
/**
 * tests/five-pillars-acceptance.test.js
 * Comprehensive automated acceptance & regression tests for all 5 pillars:
 * 1. WCAG 2.2 AA Contrast in Light & Dark Mode (CTA banner, footer, admin login, user login, autofill)
 * 2. Strict User vs Admin Login Portal Separation (4-cell matrix, legacy session reauth, promoted user reauth, /login.html back link)
 * 3. Sequential STT (1..N) in Admin Users Table while preserving immutable users.id & trip ownership
 * 4. Google Maps & Place Linking (specific address vs province, separate google_place_id, disambiguation, address-change coord invalidation, idempotent missing-coord backfill, no 0,0/centroid)
 * 5. AI Itinerary Planning (meals with main dish, optional specialty suggestions, Bắc Ninh + Huế cross-province, afternoon-only skip lunch, detour A->X->B vs A->B, motorbike != bicycle speed, large attraction +2h preview & pinned conflict)
 */

const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const { tmpdir } = require('node:os');
const { randomUUID } = require('node:crypto');
const express = require('express');
const { openLocalDatabase } = require('../database/db');

const {
  isSpecificAddress,
  formatSpecificAddress,
  validateCoordinates,
  buildGoogleMapsUrl,
  lookupPlaceCandidates,
  auditAndBackfillMissingCoords,
  UNVERIFIED_ADDRESS_LABEL
} = require('../backend/services/place-location.service');
const {
  estimateTravelMinutes,
  evaluateDetour,
  classifyFoodActivity,
  previewDurationAdjustment,
  validateAndRepairSchedule
} = require('../backend/services/itinerary-rules.service');
const { createGooglePlacesAdapter } = require('../backend/services/google-places.adapter');

let workspace;
let database;
let server;
let baseUrl;
let createItineraryService;
let travelData;

// WCAG 2.2 relative luminance & contrast ratio helpers
function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16)
  ];
}
function relLuminance([r, g, b]) {
  const lin = c => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function contrastRatio(fgHex, bgHex) {
  const l1 = relLuminance(hexToRgb(fgHex));
  const l2 = relLuminance(hexToRgb(bgHex));
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

before(async () => {
  workspace = fs.mkdtempSync(path.join(tmpdir(), 'travel-trip-5pillars-'));
  process.env.TRAVEL_TRIP_DB_PATH = path.join(workspace, 'pillars.db');
  process.env.AUTH_REQUIRE_EMAIL_OTP = 'false';
  process.env.MAIL_TRANSPORT = 'memory';
  // Copy standalone travelmate.db cleanly (avoiding any external WAL lock)
  fs.copyFileSync(path.join(__dirname, '../database/travelmate.db'), process.env.TRAVEL_TRIP_DB_PATH);

  database = require('../database/db');
  await database.initSchema();
  ({ createItineraryService } = require('../backend/services/itinerary.service'));
  travelData = require('../api/services/travel-data');

  const app = express();
  app.use(express.json({ limit: '5mb' }));
  const { protectAdminRoute } = require('../backend/middleware/auth.middleware');
  app.use(protectAdminRoute);
  app.get('/admin-dashboard.html', (_req, res) => res.status(200).send('<h1>Admin Dashboard OK</h1>'));

  for (const base of ['/api', '/api/v1']) {
    app.use(`${base}/auth`, require('../api/routes/auth.db').router);
    app.use(`${base}/admin`, require('../api/routes/admin.db'));
    app.use(`${base}/places`, require('../api/routes/places.db'));
    app.use(`${base}/trips`, require('../api/routes/trips.db'));
    app.use(`${base}/culinary`, require('../api/routes/culinary.db'));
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
  await require('./release-sqlite')();
  if (workspace) fs.rmSync(workspace, { recursive: true, force: true });
});

async function api(route, { method = 'GET', body, token, cookie, redirect = 'manual' } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(`${baseUrl}${route}`, {
    method,
    headers,
    redirect,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json') ? await res.json() : await res.text();
  return { status: res.status, headers: res.headers, body: data };
}

async function createUser(prefix, name = 'Tester') {
  const email = `${prefix}_${Date.now()}_${randomUUID().slice(0, 6)}@example.com`;
  const password = 'Password@2026Test!';
  const res = await api('/api/v1/auth/register', {
    method: 'POST',
    body: { name, email, password, confirmPassword: password }
  });
  assert.equal(res.status, 201);
  return { id: res.body.user.id, name, email, password, token: res.body.user.token };
}

// ── PILLAR 1: WCAG 2.2 AA Contrast in Light & Dark Mode ──
test('1. Tương phản Light/Dark Mode đạt chuẩn WCAG AA (CTA banner, footer, admin-login, user login & autofill)', () => {
  const homeCss = fs.readFileSync(path.join(__dirname, '../public/css/07-pages/home.css'), 'utf8');
  const footerCss = fs.readFileSync(path.join(__dirname, '../public/css/06-components/footer.css'), 'utf8');
  const formsCss = fs.readFileSync(path.join(__dirname, '../public/css/06-components/forms.css'), 'utf8');
  const darkCss = fs.readFileSync(path.join(__dirname, '../public/css/08-utilities/dark-mode-fixes.css'), 'utf8');
  const adminLoginHtml = fs.readFileSync(path.join(__dirname, '../public/admin-login.html'), 'utf8');

  // Verify explicit high-contrast rules exist
  assert.match(homeCss, /\.cta-section h2[\s\S]*color:\s*#FFFFFF/i);
  assert.match(homeCss, /\.cta-section p[\s\S]*color:\s*#F1F5F9/i);
  assert.match(homeCss, /\.cta-section \.cta-btn-primary[\s\S]*background:\s*#5EEAD4[\s\S]*color:\s*#042F2E/i);
  assert.match(homeCss, /\.cta-section \.cta-btn-secondary[\s\S]*color:\s*#FFFFFF/i);
  assert.match(footerCss, /\.footer-contact h4[\s\S]*color:\s*#FFFFFF/i);
  assert.match(footerCss, /\.footer-company-info p[\s\S]*color:\s*#E2E8F0/i);
  assert.match(footerCss, /\.footer-zalo-card[\s\S]*#0C3B75/i);
  assert.match(adminLoginHtml, /:-webkit-autofill[\s\S]*-webkit-text-fill-color:\s*#0f172a/i);
  assert.match(adminLoginHtml, /html\[data-theme="dark"\][\s\S]*:-webkit-autofill[\s\S]*-webkit-text-fill-color:\s*#f8fafc/i);
  assert.match(formsCss, /:-webkit-autofill/);
  assert.match(darkCss, /html\[data-theme="dark"\] \.form-input:-webkit-autofill/);

  // Mathematical WCAG contrast checks (>= 4.5:1 normal text, >= 3.0:1 large text)
  // CTA banner lightest gradient stop #0F5261
  assert.ok(contrastRatio('#FFFFFF', '#0F5261') >= 8.0, 'CTA title on dark teal');
  assert.ok(contrastRatio('#F1F5F9', '#0F5261') >= 7.0, 'CTA body on dark teal');
  assert.ok(contrastRatio('#042F2E', '#5EEAD4') >= 9.0, 'CTA primary button dark text on bright teal (>= 9:1, >> WCAG AA 4.5:1)');
  assert.ok(contrastRatio('#FFFFFF', '#0B3B45') >= 11.0, 'CTA secondary button white text on dark button');
  // Footer on lightest teal stop #0A5059 & Zalo card #0C3B75
  assert.ok(contrastRatio('#FFFFFF', '#0A5059') >= 8.5, 'Footer h4 on teal');
  assert.ok(contrastRatio('#E2E8F0', '#0A5059') >= 7.0, 'Footer body/address on teal');
  assert.ok(contrastRatio('#F1F5F9', '#0A3B43') >= 10.0, 'Footer hotline card subtext');
  assert.ok(contrastRatio('#E0F2FE', '#0C3B75') >= 9.0, 'Footer Zalo card subtext');
  // Admin login inputs Light & Dark
  assert.ok(contrastRatio('#0F172A', '#FFFFFF') >= 15.0, 'Admin input Light text');
  assert.ok(contrastRatio('#475569', '#FFFFFF') >= 7.0, 'Admin input Light placeholder');
  assert.ok(contrastRatio('#F8FAFC', '#1E293B') >= 13.0, 'Admin input Dark text');
  assert.ok(contrastRatio('#CBD5E1', '#1E293B') >= 9.0, 'Admin input Dark placeholder');
  // Shared forms placeholder Light & Dark
  assert.ok(contrastRatio('#64748B', '#FFFFFF') >= 4.5, 'Shared form placeholder Light >= 4.5:1');
  assert.ok(contrastRatio('#94A3B8', '#121B2E') >= 5.5, 'Shared form placeholder Dark >= 4.5:1');
});

// ── PILLAR 2: Strict User vs Admin Login Portal Separation ──
test('2. Tách luồng đăng nhập user/admin (4 ô ma trận, alias /api & /api/v1, phiên cũ, nâng quyền & nút quay lại)', async () => {
  const db = database.getDb();
  const regularUser = await createUser('p2_user', 'Người Dùng Chuẩn');
  const adminCandidate = await createUser('p2_admin', 'Quản Trị Chuẩn');
  await db.run("UPDATE users SET role = 'admin' WHERE id = ?", adminCandidate.id);

  // Check back-link in admin-login.html points directly to /login.html with "← Quay lại đăng nhập"
  const adminHtml = fs.readFileSync(path.join(__dirname, '../public/admin-login.html'), 'utf8');
  assert.match(adminHtml, /href="\/login\.html"[^>]*>← Quay lại đăng nhập</);
  assert.doesNotMatch(adminHtml, /← Quay lại trang chủ/);

  for (const prefix of ['/api', '/api/v1']) {
    // Cell 1: User portal + User account -> 200 OK
    const c1 = await api(`${prefix}/auth/login`, {
      method: 'POST',
      body: { email: regularUser.email, password: regularUser.password }
    });
    assert.equal(c1.status, 200);
    assert.equal(c1.body.user.role, 'user');
    assert.equal(c1.body.user.authPortal, 'user');

    // Cell 2: User portal + Admin account -> 403 ADMIN_PORTAL_REQUIRED, NO session/cookie/token created!
    const sessionsBeforeC2 = (await db.get('SELECT COUNT(*) c FROM sessions WHERE user_id = ?', adminCandidate.id)).c;
    const c2 = await api(`${prefix}/auth/login`, {
      method: 'POST',
      body: { email: adminCandidate.email, password: adminCandidate.password }
    });
    assert.equal(c2.status, 403);
    assert.equal(c2.body.code, 'ADMIN_PORTAL_REQUIRED');
    assert.equal(c2.body.adminLoginUrl, '/admin-login.html');
    assert.equal(c2.body.user, undefined);
    assert.equal(c2.headers.get('set-cookie'), null);
    assert.equal((await db.get('SELECT COUNT(*) c FROM sessions WHERE user_id = ?', adminCandidate.id)).c, sessionsBeforeC2);

    // Cell 3: Admin portal + User account -> 403 ADMIN_ROLE_REQUIRED, NO session/cookie/token created!
    const sessionsBeforeC3 = (await db.get('SELECT COUNT(*) c FROM sessions WHERE user_id = ?', regularUser.id)).c;
    const c3 = await api(`${prefix}/auth/admin/login`, {
      method: 'POST',
      body: { email: regularUser.email, password: regularUser.password }
    });
    assert.equal(c3.status, 403);
    assert.equal(c3.body.code, 'ADMIN_ROLE_REQUIRED');
    assert.equal(c3.body.user, undefined);
    assert.equal(c3.headers.get('set-cookie'), null);
    assert.equal((await db.get('SELECT COUNT(*) c FROM sessions WHERE user_id = ?', regularUser.id)).c, sessionsBeforeC3);

    // Cell 4: Admin portal + Admin account -> 200 OK with authPortal='admin'
    const c4 = await api(`${prefix}/auth/admin/login`, {
      method: 'POST',
      body: { email: adminCandidate.email, password: adminCandidate.password }
    });
    assert.equal(c4.status, 200);
    assert.equal(c4.body.user.role, 'admin');
    assert.equal(c4.body.user.authPortal, 'admin');
    assert.ok(c4.body.user.token);
  }

  // Generic error for unknown email vs wrong password on both portals
  const unknownU = await api('/api/v1/auth/login', { method: 'POST', body: { email: 'no_such_999@example.com', password: 'WrongPassword@1!' } });
  const wrongU = await api('/api/v1/auth/login', { method: 'POST', body: { email: regularUser.email, password: 'WrongPassword@1!' } });
  assert.equal(unknownU.status, 401);
  assert.equal(wrongU.status, 401);
  assert.equal(unknownU.body.error, wrongU.body.error);

  const unknownA = await api('/api/v1/auth/admin/login', { method: 'POST', body: { email: 'no_such_999@example.com', password: 'WrongPassword@1!' } });
  const wrongA = await api('/api/v1/auth/admin/login', { method: 'POST', body: { email: adminCandidate.email, password: 'WrongPassword@1!' } });
  assert.equal(unknownA.status, 401);
  assert.equal(wrongA.status, 401);
  assert.equal(unknownA.body.error, wrongA.body.error);

  // Edge Case A: User promoted to admin while holding an existing 'user' portal session MUST NOT access admin API or dashboard!
  const promotedUserToken = adminCandidate.token; // issued at register (portal='user')
  const promotedApi = await api('/api/v1/admin/stats', { token: promotedUserToken });
  assert.equal(promotedApi.status, 403);
  assert.equal(promotedApi.body.code, 'ADMIN_PORTAL_REAUTH_REQUIRED');
  const promotedHtml = await api('/admin-dashboard.html', { cookie: `traveltrip_session=${promotedUserToken}` });
  assert.equal(promotedHtml.status, 302);
  assert.match(promotedHtml.headers.get('location') || '', /\/admin-login\.html\?reauth=1/);

  // Edge Case B: Legacy session with auth_portal = NULL MUST also re-authenticate via Admin portal!
  const freshAdminLogin = await api('/api/v1/auth/admin/login', {
    method: 'POST',
    body: { email: adminCandidate.email, password: adminCandidate.password }
  });
  const adminToken = freshAdminLogin.body.user.token;
  assert.equal((await api('/api/v1/admin/stats', { token: adminToken })).status, 200);
  assert.equal((await api('/admin-dashboard.html', { cookie: `traveltrip_session=${adminToken}` })).status, 200);

  // Simulate legacy session (auth_portal NULL)
  await db.run('UPDATE sessions SET auth_portal = NULL WHERE token = ?', adminToken);
  const legacyApi = await api('/api/v1/admin/stats', { token: adminToken });
  assert.equal(legacyApi.status, 403);
  assert.equal(legacyApi.body.code, 'ADMIN_PORTAL_REAUTH_REQUIRED');
  const legacyHtml = await api('/admin-dashboard.html', { cookie: `traveltrip_session=${adminToken}` });
  assert.equal(legacyHtml.status, 302);
  assert.match(legacyHtml.headers.get('location') || '', /reauth=1/);
});

// ── PILLAR 3: Sequential STT (1..N) in Admin Users Table while keeping real users.id stable ──
test('3. Đánh số STT liên tục từ 1 sau khi xóa giữa/lọc/sắp xếp, giữ nguyên users.id và quyền sở hữu chuyến đi', async () => {
  const db = database.getDb();
  const adminAcc = await createUser('p3_adm', 'Admin STT');
  await db.run("UPDATE users SET role = 'admin' WHERE id = ?", adminAcc.id);
  const admRes = await api('/api/v1/auth/admin/login', {
    method: 'POST',
    body: { email: adminAcc.email, password: adminAcc.password }
  });
  const admToken = admRes.body.user.token;

  // Verify admin-dashboard.html has STT header instead of ID
  const dashHtml = fs.readFileSync(path.join(__dirname, '../public/admin-dashboard.html'), 'utf8');
  assert.match(dashHtml, /<th[^>]*>STT<\/th>/);

  // Create 3 test accounts: An, Bình, Chi + trips for An & Chi
  const an = await createUser('p3_an', 'An STT');
  const binh = await createUser('p3_binh', 'Bình STT');
  const chi = await createUser('p3_chi', 'Chi STT');
  assert.ok(an.id < binh.id && binh.id < chi.id);

  const tripAn = await api('/api/v1/trips', { token: an.token, method: 'POST', body: { title: 'Chuyến của An', destination: 'Hà Nội' } });
  const tripChi = await api('/api/v1/trips', { token: chi.token, method: 'POST', body: { title: 'Chuyến của Chi', destination: 'Huế' } });
  assert.equal(tripAn.status, 201);
  assert.equal(tripChi.status, 201);

  // Default order from API is users.id ASC
  const listBefore = await api('/api/v1/admin/users', { token: admToken });
  assert.equal(listBefore.status, 200);
  const trioBefore = listBefore.body.data.filter(u => [an.id, binh.id, chi.id].includes(u.id));
  assert.deepEqual(trioBefore.map(u => u.id), [an.id, binh.id, chi.id]);

  // Delete middle user (Bình)
  const delBinh = await api(`/api/v1/admin/users/${binh.id}`, { token: admToken, method: 'DELETE' });
  assert.equal(delBinh.status, 200);

  // Reload list: An = STT 1, Chi = STT 2 within filtered set, while Chi's real DB id is unchanged!
  const listAfter = await api('/api/v1/admin/users', { token: admToken });
  const trioAfter = listAfter.body.data.filter(u => [an.id, binh.id, chi.id].includes(u.id));
  assert.deepEqual(trioAfter.map((u, idx) => ({ stt: idx + 1, id: u.id, name: u.name })), [
    { stt: 1, id: an.id, name: 'An STT' },
    { stt: 2, id: chi.id, name: 'Chi STT' }
  ]);

  // Lock Chi using real ID -> affects Chi specifically, NOT An!
  const lockChi = await api(`/api/v1/admin/users/${chi.id}/status`, {
    token: admToken, method: 'PATCH', body: { isActive: false }
  });
  assert.equal(lockChi.status, 200);
  assert.equal((await db.get('SELECT is_active FROM users WHERE id = ?', chi.id)).is_active, 0);
  assert.equal((await db.get('SELECT is_active FROM users WHERE id = ?', an.id)).is_active, 1);

  // Unlock Chi and verify trip ownership for both An & Chi remains 100% intact
  await api(`/api/v1/admin/users/${chi.id}/status`, { token: admToken, method: 'PATCH', body: { isActive: true } });
  assert.equal((await db.get('SELECT user_id FROM trips WHERE id = ?', tripAn.body.data.id)).user_id, an.id);
  assert.equal((await db.get('SELECT user_id FROM trips WHERE id = ?', tripChi.body.data.id)).user_id, chi.id);
});

// ── PILLAR 4: Google Maps & Place Linking, Specific Addresses & Accurate Pins ──
test('4. Liên kết địa điểm Google Maps, tách ID nội bộ vs google_place_id, địa chỉ cụ thể, disambiguation & không tạo tọa độ giả', async () => {
  const db = database.getDb();
  const adminAcc = await createUser('p4_adm', 'Admin Places');
  await db.run("UPDATE users SET role = 'admin' WHERE id = ?", adminAcc.id);
  const admToken = (await api('/api/v1/auth/admin/login', {
    method: 'POST', body: { email: adminAcc.email, password: adminAcc.password }
  })).body.user.token;

  // 4a. Specific address vs province-only check
  assert.equal(isSpecificAddress('179 Cầu Đất, Ngô Quyền, TP. Hải Phòng', 'Hải Phòng', 'Hải Phòng'), true);
  assert.equal(isSpecificAddress('Tỉnh Bắc Ninh', 'Bắc Ninh', 'Bắc Ninh'), false);
  assert.equal(isSpecificAddress('Khu vực Hải Dương trước đây, TP. Hải Phòng', 'Hải Phòng', 'Hải Dương'), false);
  assert.equal(formatSpecificAddress({ address: 'Bắc Ninh', destination_name: 'Bắc Ninh' }).address, UNVERIFIED_ADDRESS_LABEL);

  // 4b. Reject (0,0) and province centroid coordinates
  assert.equal(validateCoordinates(0, 0).valid, false);
  assert.equal(validateCoordinates(21.186, 106.076, { provinceLat: 21.186, provinceLng: 106.076 }).valid, false);
  assert.equal(validateCoordinates(21.186, 106.076, { provinceLat: 21.186, provinceLng: 106.076, coordStatus: 'admin_manual' }).valid, true);

  // 4c. Admin adds new place with specific address + separate google_place_id
  const created = await api('/api/v1/admin/places', {
    token: admToken,
    method: 'POST',
    body: {
      name: 'Chùa Dâu cổ tự thử nghiệm',
      destinationId: 10,
      formerProvince: 'Bắc Ninh',
      formerProvinceCode: '27',
      address: 'Phường Thanh Khương, Thị xã Thuận Thành, Tỉnh Bắc Ninh',
      googlePlaceId: 'ChIJ_TEST_CHUA_DAU_123',
      lat: 21.0332,
      lng: 106.0389,
      coordSource: 'admin_manual'
    }
  });
  assert.equal(created.status, 201);
  assert.notEqual(created.body.data.place_id, created.body.data.google_place_id);
  assert.equal(created.body.data.google_place_id, 'ChIJ_TEST_CHUA_DAU_123');
  assert.match(created.body.data.google_maps_url, /query_place_id=ChIJ_TEST_CHUA_DAU_123/);

  // 4d. Changing address without new coords invalidates stale coords -> pending_verification
  const updated = await api(`/api/v1/admin/places/${encodeURIComponent(created.body.data.place_id)}`, {
    token: admToken,
    method: 'PUT',
    body: { address: 'Số 10 Đường Kinh Dương Vương, Phường Vũ Ninh, TP. Bắc Ninh' }
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.invalidatedOldCoords, true);
  assert.equal(updated.body.data.lat, null);
  assert.equal(updated.body.data.lng, null);
  assert.equal(updated.body.data.coord_status, 'pending_verification');

  // 4e. Ambiguous same-name places in two areas -> returns candidates (does NOT auto-select)
  const mockAmbigGoogle = createGooglePlacesAdapter({
    apiKey: 'FAKE_KEY_FOR_UNIT_TEST_ONLY',
    fetcher: async () => ({
      ok: true,
      status: 200,
      async json() {
        return {
          places: [
            { id: 'G_CHO_LON_1', displayName: { text: 'Chợ Lớn Bắc Ninh' }, formattedAddress: 'Phường Tiền An, TP. Bắc Ninh', location: { latitude: 21.186, longitude: 106.071 } },
            { id: 'G_CHO_LON_2', displayName: { text: 'Chợ Lớn Từ Sơn' }, formattedAddress: 'Phường Đông Ngàn, TP. Từ Sơn, Bắc Ninh', location: { latitude: 21.115, longitude: 105.958 } }
          ]
        };
      }
    })
  });
  const ambigRes = await lookupPlaceCandidates(db, { name: 'Chợ Lớn', province: 'Bắc Ninh', destinationId: 10 }, { googleAdapter: mockAmbigGoogle });
  assert.equal(ambigRes.status, 'ambiguous');
  assert.equal(ambigRes.autoSelected, null);
  assert.equal(ambigRes.candidates.length, 2);

  // 4f. Missing Google API key -> graceful manual flow without crashing
  const noKeyRes = await lookupPlaceCandidates(db, { name: 'Đền Đô', province: 'Bắc Ninh', destinationId: 10 }, {
    googleAdapter: createGooglePlacesAdapter({ apiKey: '' })
  });
  assert.equal(noKeyRes.googleConfigured, false);
  assert.match(noKeyRes.message, /GOOGLE_PLACES_API_KEY/);

  // 4g. Idempotent backfill for legacy missing-coord places NEVER overwrites admin_manual or duplicates
  await api('/api/v1/admin/places', {
    token: admToken,
    method: 'POST',
    body: {
      placeId: 'poi:test:manual-keep',
      name: 'Điểm xác minh thủ công',
      destinationId: 10,
      address: '12 Đường Lý Thái Tổ, TP. Bắc Ninh',
      lat: 21.1811,
      lng: 106.0744,
      coordSource: 'admin_manual'
    }
  });
  await db.run(`
    INSERT OR REPLACE INTO candidate_places (place_id, destination_id, destination_name, name, category, address, lat, lng, coord_status, is_active)
    VALUES ('poi:test:bad-zero', 10, 'Bắc Ninh', 'Điểm lỗi 0,0', 'tham_quan', 'Bắc Ninh', 0, 0, 'verified', 1)
  `);

  const audit1 = await auditAndBackfillMissingCoords(db, { dryRun: false, googleAdapter: createGooglePlacesAdapter({ apiKey: '' }) });
  assert.ok(audit1.preservedManual >= 1);
  assert.ok(audit1.invalidatedBadCoords >= 1);
  const badRow = await db.get("SELECT lat, lng, coord_status FROM candidate_places WHERE place_id = 'poi:test:bad-zero'");
  assert.equal(badRow.lat, null);
  assert.equal(badRow.coord_status, 'pending_verification');
  const manualRow = await db.get("SELECT lat, lng, coord_source FROM candidate_places WHERE place_id = 'poi:test:manual-keep'");
  assert.equal(manualRow.lat, 21.1811);
  assert.equal(manualRow.coord_source, 'admin_manual');
  const countBefore = (await db.get('SELECT COUNT(*) c FROM candidate_places')).c;
  await auditAndBackfillMissingCoords(db, { dryRun: false, googleAdapter: createGooglePlacesAdapter({ apiKey: '' }) });
  assert.equal((await db.get('SELECT COUNT(*) c FROM candidate_places')).c, countBefore, 'Chạy lại audit không tạo bản ghi trùng');
});

// ── PILLAR 5: Meals, Optional Specialties, Detour, Afternoon-only & Large Attraction Duration ──
test('5. Lập lịch AI: Bắc Ninh + Huế (bữa trưa món chính, bánh phu thê/mè xửng tùy chọn, loại quà vòng xa, không ép trưa lịch chiều, ở lâu hơn +2g)', async () => {
  const db = database.getDb();

  // 5a. Motorbike speed MUST differ from bicycle speed (never bicycle speed for motorbike!)
  const ptA = { lat: 21.1065, lng: 105.9554 }; // Từ Sơn (Đền Đô)
  const ptB = { lat: 21.1862, lng: 106.0718 }; // TP. Bắc Ninh
  const moto = estimateTravelMinutes(ptA, ptB, 'xe máy');
  const bike = estimateTravelMinutes(ptA, ptB, 'xe đạp');
  assert.ok(moto.minutes < bike.minutes, `Xe máy (${moto.minutes}p) phải nhanh hơn xe đạp (${bike.minutes}p)`);
  assert.equal(moto.source, 'estimated');

  // 5b. Detour A -> X -> B vs A -> B on same mode: southern route vs far-northern gift stop
  const southA = { lat: 21.0332, lng: 106.0389 }; // Thuận Thành (south Bắc Ninh)
  const southB = { lat: 21.0620, lng: 106.0120 }; // Bút Tháp (south Bắc Ninh)
  const farNorthGift = { lat: 21.3050, lng: 106.1950 }; // Far north (Bắc Giang/Bắc Ninh north)
  const det = evaluateDetour(southA, farNorthGift, southB, { transport: 'motorbike', stopDurationMin: 25 });
  assert.equal(det.evaluable, true);
  assert.equal(det.excessive, true, 'Điểm quà phía bắc trên tuyến phía nam phải bị đánh dấu đi vòng quá xa');
  assert.ok(det.extraTravelMinutes > 25);

  // Two nearby attractions (100m apart) MUST NOT be rejected
  const nearA = { lat: 21.1860, lng: 106.0715 };
  const nearB = { lat: 21.1868, lng: 106.0720 };
  const nearLeg = estimateTravelMinutes(nearA, nearB, 'walk');
  assert.ok(nearLeg.minutes >= 2 && nearLeg.minutes <= 10);

  // 5c. Bắc Ninh full-day itinerary: LLM erroneously puts "Bánh phu thê" for lunch + far-north gift stop
  // Server validator MUST repair lunch to real main-meal restaurant, drop far-north gift stop, and expose Bánh phu thê as optional specialty!
  const bnService = createItineraryService({
    travelData,
    provider: {
      assertConfigured() {},
      async generateJson() {
        return {
          summary: 'Hành trình 1 ngày khám phá Bắc Ninh.',
          assumptions: [],
          budgetSuggestions: [],
          days: [{
            day: 1,
            date: null,
            title: 'Khám phá Kinh Bắc',
            destinations: ['Bắc Ninh'],
            activities: [
              { time: '08:30 - 11:00', place: 'Chùa Dâu', description: 'Tham quan ngôi chùa cổ bậc nhất Việt Nam.', type: 'culture', estimatedCost: 0, transport: 'Xe máy', address: 'Phường Thanh Khương, Thị xã Thuận Thành, Tỉnh Bắc Ninh' },
              { time: '12:00 - 13:00', place: 'Bánh phu thê Đình Bảng', description: 'Ăn bánh phu thê cho bữa trưa.', type: 'food', estimatedCost: 60000, transport: 'Xe máy' },
              { time: '13:30 - 14:15', place: 'Mua quà bánh kẹo đặc sản phía Bắc', description: 'Ghé mua quà mang về.', type: 'shopping', estimatedCost: 100000, transport: 'Xe máy' },
              { time: '14:30 - 16:30', place: 'Chùa Bút Tháp', description: 'Chiêm ngưỡng tượng Phật Bà nghìn mắt nghìn tay.', type: 'culture', estimatedCost: 0, transport: 'Xe máy', address: 'Xã Đình Tổ, Thị xã Thuận Thành, Tỉnh Bắc Ninh' }
            ]
          }]
        };
      }
    }
  });

  const bnPlan = await bnService.generate({
    destination: 'Bắc Ninh',
    destinations: [{ name: 'Bắc Ninh', id: 10 }],
    duration: 1,
    participants: 2,
    budget: 1500000,
    transport: 'Xe máy'
  });

  const bnLunch = bnPlan.days[0].activities.find(a => a.mealSlot === 'lunch' || (a.type === 'food' && a.start_time >= '11:00' && a.start_time <= '14:00'));
  assert.ok(bnLunch, 'Lịch cả ngày Bắc Ninh phải có bữa trưa');
  assert.equal(classifyFoodActivity(bnLunch).isMainMeal, true, 'Bữa trưa Bắc Ninh phải là món chính, KHÔNG phải bánh phu thê');
  assert.doesNotMatch(bnLunch.place, /Bánh phu thê/i);
  assert.ok(bnLunch.address && bnLunch.address !== UNVERIFIED_ADDRESS_LABEL, 'Quán trưa phải có địa chỉ cụ thể');
  assert.ok(bnPlan.optionalSpecialties.some(s => /Bánh phu thê/i.test(s.name) && s.label.includes('Thử hoặc mua làm quà')), 'Bánh phu thê phải là gợi ý tùy chọn');

  // Direct detour pruning test on validateAndRepairSchedule with explicit far-north gift coordinates
  const pruned = validateAndRepairSchedule([{
    day: 1,
    destinations: ['Bắc Ninh'],
    activities: [
      { id: 's1', time: '08:30 - 10:30', place: 'Chùa Dâu', type: 'culture', lat: southA.lat, lng: southA.lng, address: 'Thanh Khương, Thuận Thành, Bắc Ninh' },
      { id: 'gift-far', time: '10:50 - 11:20', place: 'Mua quà bánh đặc sản phía Bắc', type: 'shopping', foodRole: 'takeaway_gift', lat: farNorthGift.lat, lng: farNorthGift.lng },
      { id: 's2', time: '14:00 - 16:00', place: 'Chùa Bút Tháp', type: 'culture', lat: southB.lat, lng: southB.lng, address: 'Đình Tổ, Thuận Thành, Bắc Ninh' }
    ]
  }], { plan: { destination: 'Bắc Ninh', transport: 'Xe máy', participants: 2, mustVisit: [] }, culinaryByLeg: [] });
  assert.equal(pruned.days[0].activities.some(a => a.id === 'gift-far'), false, 'Điểm bán quà lệch tuyến quá xa phải bị loại khỏi lịch mặc định');
  assert.ok(pruned.days[0].activities.some(a => a.unverifiedVenue === true && /Ăn trưa tự chọn gần/.test(a.place) && a.lat == null), 'Khi thiếu quán xác minh phải dùng khung Ăn trưa tự chọn và không tạo ghim giả');

  // 5d. Cross-province test (Huế) — proves generic rules, NOT hardcoded to Bắc Ninh!
  const hueService = createItineraryService({
    travelData,
    provider: {
      assertConfigured() {},
      async generateJson() {
        return {
          summary: '1 ngày tại Huế.',
          assumptions: [],
          budgetSuggestions: [],
          days: [{
            day: 1, date: null, title: 'Di sản Cố đô Huế', destinations: ['Huế'],
            activities: [
              { time: '08:30 - 11:00', place: 'Đại Nội Huế', description: 'Tham quan Hoàng thành Huế.', type: 'culture', estimatedCost: 400000, transport: 'Ô tô' },
              { time: '12:00 - 13:00', place: 'Mè xửng Huế', description: 'Ăn kẹo mè xửng buổi trưa.', type: 'food', estimatedCost: 50000, transport: 'Ô tô' },
              { time: '14:30 - 16:30', place: 'Chùa Thiên Mụ', description: 'Ngắm sông Hương.', type: 'culture', estimatedCost: 0, transport: 'Ô tô' }
            ]
          }]
        };
      }
    }
  });
  const huePlan = await hueService.generate({
    destination: 'Huế', destinations: [{ name: 'Huế', id: 19 }], duration: 1, participants: 2, budget: 2000000
  });
  const hueLunch = huePlan.days[0].activities.find(a => a.mealSlot === 'lunch');
  assert.ok(
    hueLunch &&
    hueLunch.foodRole === 'main_meal' &&
    hueLunch.addressVerified === true &&
    /Huế/i.test(hueLunch.address || '') &&
    !/Mè xửng/i.test(hueLunch.place),
    `Huế phải tự sửa kẹo Mè xửng thành quán ăn trưa món chính thật tại Huế (got: ${hueLunch?.place} / ${hueLunch?.address})`
  );
  assert.ok(huePlan.optionalSpecialties.some(s => /Mè xửng/i.test(s.name)), 'Mè xửng Huế phải là đặc sản tùy chọn');

  // 5e. Afternoon-only trip (14:00 - 18:00) MUST NOT auto-add lunch!
  const afternoonOnly = validateAndRepairSchedule([{
    day: 1,
    destinations: ['Bắc Ninh'],
    activities: [
      { id: 'af1', time: '14:00 - 16:00', place: 'Chùa Dâu', type: 'culture', lat: southA.lat, lng: southA.lng, address: 'Thanh Khương, Thuận Thành, Bắc Ninh' },
      { id: 'af2', time: '16:30 - 18:00', place: 'Chùa Bút Tháp', type: 'culture', lat: southB.lat, lng: southB.lng, address: 'Đình Tổ, Thuận Thành, Bắc Ninh' }
    ]
  }], { plan: { destination: 'Bắc Ninh', transport: 'Xe máy', participants: 2, mustVisit: [] }, culinaryByLeg: [] });
  assert.equal(afternoonOnly.days[0].activities.some(a => a.mealSlot === 'lunch' || /Ăn trưa/i.test(a.place)), false, 'Chuyến 14:00-18:00 không được tự thêm bữa trưa');

  // 5f. Large attraction extended by +2 hours (2h -> 4h) via API + pinned-stop conflict detection!
  const tester = await createUser('p5_dur', 'Duration Tester');
  const largeDay = {
    id: 'day-large-1',
    day: 1,
    activities: [
      { id: 'big-park', time: '09:00 - 11:00', start_time: '09:00', end_time: '11:00', place: 'Vườn quốc gia Cát Bà', isLargeAttraction: true, lat: 20.798, lng: 107.001, durationMinutes: 120 },
      { id: 'lunch-1', time: '11:30 - 12:30', start_time: '11:30', end_time: '12:30', place: 'Ăn trưa tại Nhà hàng Hải sản', type: 'food', lat: 20.727, lng: 107.048, durationMinutes: 60 },
      { id: 'pinned-ferry', time: '13:30 - 15:00', start_time: '13:30', end_time: '15:00', place: 'Lên tàu tham quan Vịnh Lan Hạ', isPinned: true, lat: 20.725, lng: 107.052, durationMinutes: 90 }
    ]
  };
  const adjRes = await api('/api/v1/trips/adjust-duration', {
    token: tester.token,
    method: 'POST',
    body: { day: largeDay, activityId: 'big-park', deltaMinutes: 120, transport: 'car', pinnedIds: ['pinned-ferry'] }
  });
  assert.equal(adjRes.status, 200);
  const adj = adjRes.body.data;
  assert.equal(adj.oldDurationMinutes, 120);
  assert.equal(adj.newDurationMinutes, 240);
  assert.equal(adj.newDepartureTime, '13:00');
  assert.ok(adj.shiftedActivities.length >= 2, 'Phải dời giờ ăn trưa và các chặng sau');
  assert.equal(adj.hasConflicts, true, 'Phải báo xung đột với điểm đã ghim cố định lúc 13:30');
  assert.equal(adj.conflicts[0].type, 'PINNED_CONFLICT');
  assert.ok(adj.totalDayDurationMinutes > 360, 'Tổng thời gian ngày sau chỉnh phải phản ánh đúng thời lượng mới');
});
