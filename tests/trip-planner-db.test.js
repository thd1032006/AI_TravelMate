'use strict';

const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { mkdtempSync, rmSync, rmdirSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { after, before, test } = require('node:test');
const express = require('express');
const { openLocalDatabase } = require('../database/db');

let workspace;
let database;
let server;
let baseUrl;

before(async () => {
  workspace = mkdtempSync(path.join(tmpdir(), 'travel-trip-planner-'));
  process.env.TRAVEL_TRIP_DB_PATH = path.join(workspace, 'planner.db');
  process.env.AUTH_REQUIRE_EMAIL_OTP = 'false';
  process.env.MAIL_TRANSPORT = 'memory';
  const source = openLocalDatabase(path.join(__dirname, '../database/travelmate.db'), { readonly: true, fileMustExist: true });
  try { await source.backup(process.env.TRAVEL_TRIP_DB_PATH); } finally { source.close(); }
  database = require('../database/db');
  await database.initSchema();

  const app = express();
  app.use(express.json());
  app.use('/api/v1/auth', require('../api/routes/auth.db').router);
  app.use('/api/v1/trips', require('../api/routes/trips.db'));
  app.use('/api/v1/community', require('../api/routes/community.db'));
  app.use('/api/v1/places', require('../api/routes/places.db'));
  await new Promise((resolve, reject) => {
    server = app.listen(0, '127.0.0.1', resolve);
    server.once('error', reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;
});

after(async () => {
  if (server?.listening) await new Promise(resolve => server.close(resolve));
  database?.close();
  await require('./release-sqlite')();
  if (workspace) {
    for (const file of ['planner.db', 'planner.db-shm', 'planner.db-wal']) rmSync(path.join(workspace, file), { force: true });
    rmdirSync(workspace);
  }
});

async function request(route, { token, body, method = body ? 'POST' : 'GET' } = {}) {
  const response = await fetch(`${baseUrl}${route}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, ...(await response.json()) };
}

async function account() {
  const credentials = { email: `${randomUUID()}@example.com`, password: 'Test-only-planner-123!' };
  const result = await request('/auth/register', { body: { name: 'Người thử lập lịch', ...credentials } });
  assert.equal(result.status, 201);
  return { credentials, token: result.user.token };
}

test('Migration giữ dữ liệu cũ và đọc cùng ID sau nhiều lần mở', async () => {
  const { migrateTripPlanner } = require('../database/migrate-trip-planner');
  const legacyDb = openLocalDatabase(':memory:');
  try {
    await legacyDb.exec("CREATE TABLE trips (id INTEGER PRIMARY KEY, days TEXT); INSERT INTO trips VALUES (7, '[]');");
    await migrateTripPlanner(legacyDb);
    await migrateTripPlanner(legacyDb);
    assert.deepEqual(await legacyDb.get('SELECT id, days, version FROM trips'), { id: 7, days: '[]', version: 1 });
  } finally { legacyDb.close(); }

  const { token } = await account();
  const db = database.getDb();
  const user = await db.get('SELECT id FROM users ORDER BY id DESC LIMIT 1');
  const { lastInsertRowid: id } = await db.run('INSERT INTO trips (user_id, title, destination, duration, days) VALUES (?, ?, ?, 2, ?)', user.id, 'Lịch cũ', 'Hà Nội', JSON.stringify([{ day: 1, activities: [{ place: 'Bảo tàng', time: '09:00', estimatedCost: 0 }] }]));
  const first = await request(`/trips/${id}`, { token });
  const second = await request(`/trips/${id}`, { token });
  assert.equal(first.status, 200);
  assert.equal(first.data.days.length, 2);
  assert.deepEqual(first.data.days, second.data.days);
  assert.ok(first.data.days[0].id && first.data.days[0].activities[0].id);
  assert.equal(first.data.days[0].activities[0].estimatedCost, 0);
});

test('Lưu chuyến nhiều điểm đến, đổi ngày và mở lại đúng lịch qua phiên đăng nhập mới', async () => {
  const { token, credentials } = await account();
  const firstVisit = { place: 'Cầu Rồng', placeId: 'poi:danang:cau-rong', start_time: '08:00', end_time: '08:30', estimatedCost: 0, lat: 16.061111, lng: 108.226667 };
  const secondVisit = { ...firstVisit, start_time: '13:00', end_time: '13:30', estimatedCost: 50000 };
  const breakfast = { place: 'Ăn sáng', start_time: '07:00', end_time: null, estimatedCost: null, notes: 'Ăn cùng gia đình' };
  const body = {
    title: 'Chuyến thử Đà Nẵng – Huế', destination: 'Đà Nẵng', startingLocation: 'Nghệ An',
    destinations: ['Đà Nẵng', 'Huế'], endingLocation: 'Nghệ An', returnToOrigin: true,
    startDate: '2026-11-27', endDate: '2026-11-29', budget: 1500000, budgetUnit: 'per_person',
    totalBudget: 3000000, participants: 2, requestId: randomUUID(),
    days: [{ activities: [firstVisit, secondVisit] }, { activities: [breakfast] }, { activities: [] }],
  };
  const creates = await Promise.all([request('/trips', { token, body }), request('/trips', { token, body })]);
  assert.deepEqual(creates.map(result => result.status).sort(), [200, 201]);
  assert.deepEqual(creates[0].data, creates[1].data);
  const { id, version } = creates[0].data;
  const tripUrl = `/trips/${id}`;
  const opened = (await request(tripUrl, { token })).data;
  assert.equal(opened.status, 'planning');
  assert.equal(opened.duration, 3);
  assert.equal(opened.totalBudget, 3000000);
  assert.equal(opened.budgetUnit, 'per_person');
  assert.deepEqual(opened.destinations.map(place => place.name), ['Đà Nẵng', 'Huế']);
  assert.equal(opened.endingLocation, 'Nghệ An');
  assert.equal(opened.returnToOrigin, true);
  assert.deepEqual(opened.days.map(day => day.date), ['2026-11-27', '2026-11-28', '2026-11-29']);
  assert.notEqual(opened.days[0].activities[0].id, opened.days[0].activities[1].id);
  assert.equal(opened.days[1].activities[0].lat, undefined);
  assert.equal(opened.days[1].activities[0].end_time, null);

  const days = opened.days;
  const transferred = days[0].activities.pop();
  days[1].activities.unshift(transferred);
  const edit = { expectedVersion: version, days, startDate: '2026-12-02' };
  const updated = await request(tripUrl, { token, method: 'PUT', body: edit });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.version, version + 1);
  assert.deepEqual((await request(tripUrl, { token, method: 'PUT', body: edit })).data, updated.data);
  const stale = await request(tripUrl, { token, method: 'PUT', body: { expectedVersion: version, title: 'Tên ở tab cũ' } });
  assert.equal(stale.status, 409);
  assert.equal(stale.code, 'TRIP_EDIT_CONFLICT');
  const retry = await request('/trips', { token, body });
  assert.equal(retry.status, 200);
  assert.deepEqual(retry.data, updated.data);

  const session = await request('/auth/login', { body: credentials });
  assert.equal(session.status, 200);
  const newToken = session.user.token;
  assert.deepEqual((await request('/trips', { token: newToken })).data.map(trip => trip.id), [id]);
  const reopened = (await request(tripUrl, { token: newToken })).data;
  assert.deepEqual(reopened.days.map(day => day.date), ['2026-12-02', '2026-12-03', '2026-12-04']);
  assert.deepEqual(reopened.days.map(day => day.activities.length), [1, 2, 0]);
  assert.deepEqual(reopened.days[1].activities[0], transferred);
  assert.equal(reopened.days[1].activities[1].estimatedCost, null);
  assert.equal(reopened.days[1].activities[1].notes, breakfast.notes);
  assert.equal(reopened.title, body.title);

  const shorten = await request(tripUrl, { token, method: 'PUT', body: { duration: 1, expectedVersion: reopened.version } });
  assert.equal(shorten.status, 400);
  assert.match(shorten.error, /Ngày 2 \(2 hoạt động\)/);
  const complete = await request(tripUrl, { token, method: 'PUT', body: {
    expectedVersion: reopened.version, startDate: null, endDate: null, status: 'completed',
  } });
  assert.equal(complete.status, 200);
  const flexible = (await request(tripUrl, { token })).data;
  assert.equal(flexible.status, 'completed');
  assert.deepEqual(flexible.days.map(day => day.date), [null, null, null]);
  assert.deepEqual(flexible.days.map(day => day.id), reopened.days.map(day => day.id));
  const failed = await request(tripUrl, { token, method: 'PUT', body: {
    expectedVersion: flexible.version, title: 'Thay đổi phải bị hủy', destinationId: 999000000, settings: { endingLocation: 'Huế' },
  } });
  assert.equal(failed.status, 400);
  assert.deepEqual((await request(tripUrl, { token })).data, flexible);

  const oneDay = await request('/trips', { token, body: { title: 'Trong ngày', destination: 'Huế', startDate: '2026-12-02', endDate: '2026-12-02' } });
  assert.equal(oneDay.status, 201);
  const sameDay = (await request(`/trips/${oneDay.data.id}`, { token })).data;
  assert.equal(sameDay.duration, 1);
  assert.deepEqual(sameDay.days.map(day => day.date), ['2026-12-02']);
});

test('Chuyến riêng tư được bảo vệ, chuyến chia sẻ chỉ xem', async () => {
  const { token: owner } = await account();
  const { token: reader } = await account();
  const created = await request('/trips', { token: owner, body: { title: 'Chuyến riêng', destination: 'Hà Nội', status: 'completed' } });
  const tripUrl = `/trips/${created.data.id}`;
  assert.equal((await request(tripUrl)).status, 401);
  assert.equal((await request(tripUrl, { token: reader })).status, 404);
  assert.equal((await request(tripUrl, { token: reader, method: 'PUT', body: { title: 'Tên mới' } })).status, 404);
  const communityPost = { title: 'Lịch trình thử', content: 'Lịch trình riêng tư của tôi', rating: 4, postType: 'trip', category: 'HER', tripId: created.data.id };
  assert.equal((await request('/community', { token: reader, body: communityPost })).status, 404);
  const published = await request('/community', { token: owner, body: communityPost });
  assert.equal(published.status, 201);
  assert.equal(published.data.status, 'pending');
  await database.getDb().run("UPDATE community_trips SET status = 'published' WHERE id = ?", published.data.id);
  const cloneUrl = `/community/${published.data.id}/clone`;
  assert.equal((await request(cloneUrl, { token: reader, method: 'POST' })).status, 404);

  const shared = await request(`${tripUrl}/share`, { token: owner, body: { isPublic: true, expectedVersion: created.data.version } });
  assert.equal(shared.data.version, created.data.version + 1);
  const allowed = await request(tripUrl, { token: reader });
  assert.equal(allowed.status, 200);
  assert.equal(allowed.data.isOwner, false);
  assert.equal(allowed.data.version, undefined);
  assert.equal((await request(tripUrl, { token: reader, method: 'PUT', body: { title: 'Tên mới' } })).status, 404);
  assert.equal((await request(cloneUrl, { token: reader, method: 'POST' })).status, 200);
  assert.equal((await request(`${tripUrl}/share`, { token: owner, body: { isPublic: false, expectedVersion: shared.data.version } })).status, 200);
  assert.equal((await request(tripUrl, { token: reader })).status, 404);
});

test('Tìm địa điểm admin vừa thêm và giữ trống tọa độ khi chưa có vị trí', async () => {
  const db = database.getDb();
  const parent = await db.get("SELECT id, attractions FROM destinations WHERE name = 'Đà Nẵng'");
  const attractions = JSON.parse(parent.attractions || '[]');
  const positioned = { name: 'Phòng thử bản đồ', address: '1 Đường thử, Đà Nẵng', lat: 16.02, lng: 108.20 };
  attractions.push(positioned, { name: 'Phòng thử bản đồ phụ', address: '2 Đường thử, Đà Nẵng' });
  await db.run('UPDATE destinations SET attractions = ? WHERE id = ?', JSON.stringify(attractions), parent.id);
  const matches = await request(`/places/search?q=phong+thu+ban+do&destination=${parent.id}`);
  assert.equal(matches.status, 200);
  assert.equal(matches.data.length, 2);
  assert.deepEqual([matches.data[0].name, matches.data[0].address, matches.data[0].lat, matches.data[0].lng], [positioned.name, positioned.address, positioned.lat, positioned.lng]);
  assert.deepEqual([matches.data[1].lat, matches.data[1].lng], [null, null]);
  assert.deepEqual((await request(`/places/${encodeURIComponent(matches.data[0].place_id)}`)).data, matches.data[0]);
});
