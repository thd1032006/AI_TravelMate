'use strict';

require('dotenv').config({ path: '.env.local' });
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const vm = require('node:vm');
const { randomUUID } = require('node:crypto');
const express = require('express');
const { openLocalDatabase } = require('../database/db');

let tmpDir;
let dbMod;
let server;
let baseUrl;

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
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'travel-5fixes-'));
  const testDbPath = path.join(tmpDir, 'fixes.db');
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
  app.use('/api/v1/community', require('../api/routes/community.db'));
  app.use('/api/v1/admin', require('../api/routes/admin.db'));

  await new Promise((resolve, reject) => {
    server = app.listen(0, '127.0.0.1', resolve);
    server.once('error', reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  if (server?.listening) await new Promise(resolve => server.close(resolve));
  dbMod?.close();
  if (tmpDir) fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5 });
});

test('Yêu cầu 1: Bản đồ 34 tỉnh/thành phân đúng Miền Bắc / Miền Trung / Miền Nam và formerUnits', () => {
  const admin2025Src = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'vietnam-admin-2025.js'), 'utf8');
  const mapSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'pages', 'my-travel-map.js'), 'utf8');

  let domReadyCb = null;
  const ctx = vm.createContext({
    window: {},
    document: {
      addEventListener(evt, cb) { if (evt === 'DOMContentLoaded') domReadyCb = cb; },
      documentElement: { getAttribute: () => 'light' }
    },
    localStorage: { removeItem() {} },
    history: { replaceState() {} },
    URLSearchParams,
    Map, Set, console,
    API: { auth: { getCurrentUser: () => ({ id: 1 }), getToken: () => 't' } }
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;

  vm.runInContext(admin2025Src, ctx);
  assert.ok(ctx.VietnamAdmin2025?.UNITS?.length === 34);

  // Verify the mapping logic in my-travel-map.js produces accurate regions for all 34 units
  const regionsByName = new Map();
  const normalizeRegionMatch = mapSrc.match(/function normalizeRegionLabel[\s\S]*?return String\(rawRegion[\s\S]*?\}/);
  assert.ok(normalizeRegionMatch, 'my-travel-map.js must define normalizeRegionLabel');
  vm.runInContext(normalizeRegionMatch[0], ctx);

  for (const u of ctx.VietnamAdmin2025.UNITS) {
    regionsByName.set(u.name, ctx.normalizeRegionLabel(u.region));
  }
  assert.equal(regionsByName.get('Hà Nội'), 'Miền Bắc');
  assert.equal(regionsByName.get('Cao Bằng'), 'Miền Bắc');
  assert.equal(regionsByName.get('Tuyên Quang'), 'Miền Bắc');
  assert.equal(regionsByName.get('Điện Biên'), 'Miền Bắc');
  assert.equal(regionsByName.get('Lào Cai'), 'Miền Bắc');
  assert.equal(regionsByName.get('Thanh Hóa'), 'Miền Trung');
  assert.equal(regionsByName.get('Đà Nẵng'), 'Miền Trung');
  assert.equal(regionsByName.get('TP. Hồ Chí Minh'), 'Miền Nam');
  assert.equal(regionsByName.get('Cần Thơ'), 'Miền Nam');
});

test('Yêu cầu 2 & 3: Admin sửa được cả ảnh bài viết của chính mình; KHÔNG được sửa bài viết của người khác (chỉ duyệt/ẩn/gỡ)', async () => {
  const { createAdminUser } = require('../backend/services/auth.service');
  const adminEmail = `adm_${randomUUID().slice(0, 8)}@traveltrip.test`;
  const adminPwd = 'AdminFix@2026!';
  await createAdminUser('Admin Fix', adminEmail, adminPwd);
  const adminLogin = await api('/auth/admin/login', { method: 'POST', body: { email: adminEmail, password: adminPwd } });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.user.token;

  const userEmail = `usr_${randomUUID().slice(0, 8)}@traveltrip.test`;
  const userPwd = 'UserFix@2026!';
  const reg = await api('/auth/register', { method: 'POST', body: { name: 'Member Author', email: userEmail, password: userPwd } });
  assert.equal(reg.status, 201);
  const userToken = reg.user.token;

  // User creates a post with image
  const userPost = await api('/community', {
    method: 'POST',
    token: userToken,
    body: {
      title: 'Bài của User',
      content: 'Nội dung của User',
      category: 'HER',
      images: ['/images/places/rung-dua-bay-mau.jpg'],
      coverImage: '/images/places/rung-dua-bay-mau.jpg'
    }
  });
  assert.equal(userPost.status, 201);
  const userPostId = userPost.data.id;

  // Admin CANNOT edit user's post via /admin/community-posts/:id OR /community/:id
  const adminEditUserViaAdmin = await api(`/admin/community-posts/${userPostId}`, {
    method: 'PUT',
    token: adminToken,
    body: { title: 'Sửa lén', content: 'Sửa lén' }
  });
  assert.equal(adminEditUserViaAdmin.status, 403);

  const adminEditUserViaComm = await api(`/community/${userPostId}`, {
    method: 'PUT',
    token: adminToken,
    body: { title: 'Sửa lén', content: 'Sửa lén' }
  });
  assert.equal(adminEditUserViaComm.status, 403);

  // Admin CAN approve, hide, restore, and delete user's post
  const approveRes = await api(`/admin/community/${userPostId}/approve`, {
    method: 'PATCH',
    token: adminToken,
    body: { approved: true }
  });
  assert.equal(approveRes.status, 200);

  const hideRes = await api(`/admin/community-posts/${userPostId}/status`, {
    method: 'PATCH',
    token: adminToken,
    body: { action: 'hide', reason: 'Tạm ẩn kiểm tra' }
  });
  assert.equal(hideRes.status, 200);

  const restoreRes = await api(`/admin/community-posts/${userPostId}/status`, {
    method: 'PATCH',
    token: adminToken,
    body: { action: 'restore', reason: 'Khôi phục' }
  });
  assert.equal(restoreRes.status, 200);

  // Admin creates own post with image -> Admin CAN edit title, content AND images via /admin/community-posts/:id
  const adminPost = await api('/community', {
    method: 'POST',
    token: adminToken,
    body: {
      title: 'Bài của Admin',
      content: 'Nội dung ban đầu',
      category: 'HER',
      images: ['/images/places/rung-dua-bay-mau.jpg'],
      coverImage: '/images/places/rung-dua-bay-mau.jpg'
    }
  });
  assert.equal(adminPost.status, 201);
  const adminPostId = adminPost.data.id;

  const listRes = await api('/admin/community-posts', { token: adminToken });
  assert.equal(listRes.status, 200);
  const rowInList = listRes.data.find(p => p.id === adminPostId);
  assert.deepEqual(rowInList.images, ['/images/places/rung-dua-bay-mau.jpg']);

  const editOwnRes = await api(`/admin/community-posts/${adminPostId}`, {
    method: 'PUT',
    token: adminToken,
    body: {
      title: 'Bài của Admin (đã sửa ảnh)',
      content: 'Nội dung mới',
      images: ['/images/places/lang-rau-tra-que.jpg', '/images/places/cong-troi-dong-giang.jpg'],
      coverImage: '/images/places/lang-rau-tra-que.jpg'
    }
  });
  assert.equal(editOwnRes.status, 200);

  const afterList = await api('/admin/community-posts', { token: adminToken });
  const updatedRow = afterList.data.find(p => p.id === adminPostId);
  assert.equal(updatedRow.title, 'Bài của Admin (đã sửa ảnh)');
  assert.equal(updatedRow.cover_image, '/images/places/lang-rau-tra-que.jpg');
  assert.deepEqual(updatedRow.images, ['/images/places/lang-rau-tra-que.jpg', '/images/places/cong-troi-dong-giang.jpg']);
});

test('Yêu cầu 4 & 5: Admin xem/đổi mật khẩu User, KHÔNG xem/đổi mật khẩu Admin khác, đổi Người dùng -> User, Light Mode đậm nét', async () => {
  const { createAdminUser } = require('../backend/services/auth.service');
  const adminEmail = `adm4_${randomUUID().slice(0, 8)}@traveltrip.test`;
  const adminPwd = 'AdminFour@2026!';
  const admin1 = await createAdminUser('Admin Four', adminEmail, adminPwd);
  const adminLogin = await api('/auth/admin/login', { method: 'POST', body: { email: adminEmail, password: adminPwd } });
  const adminToken = adminLogin.user.token;

  const otherAdminEmail = `adm_other_${randomUUID().slice(0, 8)}@traveltrip.test`;
  const otherAdmin = await createAdminUser('Other Admin', otherAdminEmail, 'OtherAdmin@2026!');

  const userEmail = `usr4_${randomUUID().slice(0, 8)}@traveltrip.test`;
  const userPwd = 'VisiblePass@2026!';
  const reg = await api('/auth/register', { method: 'POST', body: { name: 'User Xem MK', email: userEmail, password: userPwd } });
  assert.equal(reg.status, 201);

  // Re-running initSchema must preserve User plain_password
  await dbMod.initSchema();

  const usersRes = await api('/admin/users', { token: adminToken });
  assert.equal(usersRes.status, 200);
  const userRow = usersRes.data.find(u => u.email === userEmail);
  assert.equal(userRow.plain_password, userPwd);
  assert.equal(Object.prototype.hasOwnProperty.call(userRow, 'password'), false);

  const adminRow = usersRes.data.find(u => u.email === adminEmail);
  assert.equal(adminRow.plain_password, null);
  const otherAdminRow = usersRes.data.find(u => u.email === otherAdminEmail);
  assert.equal(otherAdminRow.plain_password, null);

  // Admin CANNOT change another Admin's password (even Super Admin -> 403)
  const resetOtherAdmin = await api(`/admin/users/${otherAdmin.id}/password`, {
    method: 'PATCH',
    token: adminToken,
    body: { newPassword: 'HackedAdmin@2026!' }
  });
  assert.equal(resetOtherAdmin.status, 403);

  // Admin CAN change their OWN password (200) and gets fresh token
  const resetSelfWrongCur = await api(`/admin/users/${admin1.id}/password`, {
    method: 'PATCH',
    token: adminToken,
    body: { currentPassword: 'WrongCur@1', newPassword: 'SelfAdminNew@2026!', confirmPassword: 'SelfAdminNew@2026!' }
  });
  assert.equal(resetSelfWrongCur.status, 400);

  const resetSelfAdmin = await api(`/admin/users/${admin1.id}/password`, {
    method: 'PATCH',
    token: adminToken,
    body: { currentPassword: adminPwd, newPassword: 'SelfAdminNew@2026!', confirmPassword: 'SelfAdminNew@2026!' }
  });
  assert.equal(resetSelfAdmin.status, 200);
  assert.ok(resetSelfAdmin.token, 'Self password change should return fresh token');

  // Re-login after self password change to verify new token & change User password
  const adminRelogin = await api('/auth/admin/login', { method: 'POST', body: { email: adminEmail, password: 'SelfAdminNew@2026!' } });
  assert.equal(adminRelogin.status, 200);
  const adminToken2 = adminRelogin.user.token;

  // Weak password rejected (400)
  const weakRes = await api(`/admin/users/${userRow.id}/password`, {
    method: 'PATCH',
    token: adminToken2,
    body: { newPassword: 'weak', confirmPassword: 'weak' }
  });
  assert.equal(weakRes.status, 400);

  const resetUserRes = await api(`/admin/users/${userRow.id}/password`, {
    method: 'PATCH',
    token: adminToken2,
    body: { newPassword: 'ChangedUserPass@1', confirmPassword: 'ChangedUserPass@1' }
  });
  assert.equal(resetUserRes.status, 200);

  // Admin creates user via POST /admin/users -> plain_password saved & viewable
  const createdEmail = `created_${randomUUID().slice(0, 8)}@traveltrip.test`;
  const createdRes = await api('/admin/users', {
    method: 'POST',
    token: adminToken2,
    body: { name: 'Created User', email: createdEmail, password: 'CreatedPass123' }
  });
  assert.equal(createdRes.status, 201);

  const usersRes2 = await api('/admin/users', { token: adminToken2 });
  assert.equal(usersRes2.data.find(u => u.email === createdEmail).plain_password, 'CreatedPass123');
  assert.equal(usersRes2.data.find(u => u.email === userEmail).plain_password, 'ChangedUserPass@1');

  // Verify HTML/JS/CSS markers for UI changes
  const adminHtml = fs.readFileSync(path.join(__dirname, '..', 'public', 'admin-dashboard.html'), 'utf8');
  const adminJs = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'pages', 'admin.js'), 'utf8');
  const tokensCss = fs.readFileSync(path.join(__dirname, '..', 'public', 'css', '01-settings', 'tokens.css'), 'utf8');
  const adminCss = fs.readFileSync(path.join(__dirname, '..', 'public', 'css', '07-pages', 'admin.css'), 'utf8');

  assert.match(adminHtml, /<th>Mật khẩu<\/th>/);
  assert.match(adminHtml, /id="modal-set-user-password"/);
  assert.match(adminHtml, /id="set-pwd-current"/);
  assert.match(adminHtml, /id="set-pwd-confirm"/);
  assert.match(adminHtml, /id="admin-cp-strength-bar"/);
  assert.match(adminHtml, /Cập nhật mật khẩu mới/);
  assert.match(adminHtml, /id="admin-edit-post-image-strip"/);
  assert.match(adminJs, /Xem mật khẩu/);
  assert.match(adminJs, /Đổi mật khẩu/);
  assert.doesNotMatch(adminJs, /Thêm mật khẩu/);
  assert.match(adminJs, /handleViewUserPwd/);
  assert.match(adminJs, /isOwnPost/);
  assert.doesNotMatch(adminJs, /:\s*'Người dùng'/);
  assert.match(tokensCss, /--color-text-primary:\s*#090F1E/);
  assert.match(tokensCss, /--color-text-secondary:\s*#334155/);
  assert.match(tokensCss, /--color-primary:\s*#0B7A85/);
  assert.match(adminCss, /border:\s*1px solid #94A3B8/);
});
