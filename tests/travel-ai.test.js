'use strict';

const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const { mkdtempSync, rmSync, rmdirSync } = require('node:fs');
const { randomUUID } = require('node:crypto');
const { tmpdir } = require('node:os');
const path = require('node:path');
const express = require('express');
const Database = require('better-sqlite3');
const { answer, installAiMock } = require('./travel-ai-mock');

const networkFetch = installAiMock();
const { createGeminiProvider } = require('../backend/services/gemini.service');
const { createItineraryService, normalizeTripInput } = require('../backend/services/itinerary.service');
const input = { destination: 'Đà Nẵng', startingLocation: 'Hà Nội', duration: 3, participants: 2,
  startDate: '2026-12-03', endDate: '2026-12-05', interests: ['biển'], avoid: ['đi bộ nhiều'], budget: 4000000, budgetUnit: 'total' };
const place = { id: 'dest:42', destinationId: 42, name: 'Đà Nẵng', timezone: 'Asia/Ho_Chi_Minh' };
const travelData = {
  resolveLocation: () => ({ status: 'resolved', place }),
  getRecommendations: () => ({ places: [] }),
  getForecast: async () => ({ status: 'out_of_range', days: [], lastDate: '2026-11-30' }),
};
const providerInput = { system: 'Test', input: {}, schema: { type: 'object' }, maxOutputTokens: 80 };

test('Phân biệt lỗi cấu hình, khóa, model, quota, timeout và JSON Gemini', async t => {
  await t.test('thiếu cấu hình', async () => {
    const provider = createGeminiProvider();
    await assert.rejects(provider.generateJson(providerInput), { code: 'AI_NOT_CONFIGURED' });
  });

  const scenarios = [
    { status: 400, payload: { error: { details: [{ reason: 'API_KEY_INVALID' }] } }, code: 'AI_INVALID_KEY' },
    { status: 404, payload: {}, code: 'AI_MODEL_UNAVAILABLE' },
    { status: 429, payload: {}, code: 'AI_QUOTA' },
    { status: 200, payload: { candidates: [{ content: { parts: [{ text: '<không phải JSON>' }] } }] }, code: 'AI_INVALID_RESPONSE' },
  ];
  for (const { status, payload, code } of scenarios) {
    await t.test(code, async () => {
      const mockCredential = randomUUID();
      const provider = createGeminiProvider({ apiKey: mockCredential, fetcher: async (url, request) => {
        assert.match(url, /\.googleapis\.com\/v1beta\/models\/gemini-3\.5-flash-lite:generateContent$/);
        assert.equal(url.includes(mockCredential), false);
        assert.equal(request.headers['x-goog-api-key'], mockCredential);
        assert.equal(JSON.parse(request.body).generationConfig.responseMimeType, 'application/json');
        return Response.json(payload, { status });
      } });
      await assert.rejects(provider.generateJson(providerInput), { code });
    });
  }
  await t.test('timeout', async () => {
    const provider = createGeminiProvider({ apiKey: randomUUID(), timeoutMs: 5, fetcher: (_, { signal }) => new Promise((resolve, reject) => {
      const timer = setTimeout(resolve, 1000);
      signal.addEventListener('abort', () => { clearTimeout(timer); reject(signal.reason); }, { once: true });
    }) });
    await assert.rejects(provider.generateJson(providerInput), { code: 'AI_TIMEOUT' });
  });
});

test('Lập lịch giữ ngân sách, ngày và các buổi không được chọn', async () => {
  const planner = createItineraryService({ provider: { async generateJson({ input }) { return answer(input); } }, travelData });
  const generated = await planner.generate(input);
  assert.equal(generated.participants, 2);
  assert.equal(generated.budgetUnit, 'total');
  assert.equal(generated.totalBudget, 4000000);
  assert.equal(generated.estimatedTotal, 3600000);
  assert.deepEqual(generated.days.map(day => day.date), ['2026-12-03', '2026-12-04', '2026-12-05']);
  assert.equal(normalizeTripInput({ ...input, budget: 3000000, budgetUnit: 'per_person' }).totalBudget, 6000000);

  const revised = await planner.revise({ day: 2, period: 'afternoon', operation: 'indoor', instruction: 'Đổi chiều ngày 2 sang hoạt động trong nhà.' }, generated);
  assert.deepEqual(revised.days[0], generated.days[0]);
  assert.deepEqual(revised.days[2], generated.days[2]);
  assert.deepEqual(revised.days[1].activities.filter(activity => activity.period !== 'afternoon'), generated.days[1].activities.filter(activity => activity.period !== 'afternoon'));
  assert.equal(revised.days[1].activities[1].place, 'Bảo tàng Điêu khắc Chăm');
  assert.equal(revised.revision.costDelta, -280000);
  assert.equal(revised.estimatedTotal, 3320000);
});

test('Từ chối model trả sai ngày, giờ, tiền hoặc thiếu điểm bắt buộc', async () => {
  const badResponses = [
    response => { response.days.pop(); },
    response => { response.days[0].date = '2026-12-09'; },
    response => { response.days[0].activities.reverse(); },
    response => { response.days[0].activities[0].estimatedCost = -1; },
    response => { response.days[0].activities[0].walkingMinutes = 90; },
    response => { response.estimatedTotal = 1; },
  ];
  for (const mutate of badResponses) {
    const provider = { async generateJson({ input }) { const sample = answer(input); mutate(sample); return sample; } };
    await assert.rejects(createItineraryService({ provider, travelData }).generate(input), { code: 'AI_INVALID_RESPONSE' });
  }
  const provider = { async generateJson({ input }) { return answer(input); } };
  const planner = createItineraryService({ provider, travelData });
  await assert.rejects(planner.generate({ ...input, mustVisit: ['Cầu Rồng'] }), { code: 'AI_INVALID_RESPONSE' });
  const overBudget = await planner.generate({ ...input, budget: 3000000 });
  assert.equal(overBudget.overBudgetBy, 600000);
  assert.ok(overBudget.budgetSuggestions.length);
});

let workspace;
let database;
let server;
let baseUrl;

before(async () => {
  workspace = mkdtempSync(path.join(tmpdir(), 'travel-trip-ai-'));
  process.env.TRAVEL_TRIP_DB_PATH = path.join(workspace, 'test.db');
  const source = new Database(path.join(__dirname, '../database/travelmate.db'), { readonly: true, fileMustExist: true });
  try { await source.backup(process.env.TRAVEL_TRIP_DB_PATH); } finally { source.close(); }
  database = require('../database/db');
  database.initSchema();
  const app = express();
  app.use(express.json({ limit: '512kb' }));
  app.post(['/api/chat', '/api/v1/chat'], require('../api/routes/chat.db'));
  for (const base of ['/api', '/api/v1']) {
    app.use(`${base}/auth`, require('../api/routes/auth.db').router);
    app.use(`${base}/trips`, require('../api/routes/trips.db'));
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
  if (workspace) {
    for (const filename of ['test.db', 'test.db-shm', 'test.db-wal']) rmSync(path.join(workspace, filename), { force: true });
    rmdirSync(workspace);
  }
});

async function request(url, { method = 'POST', body, token } = {}) {
  const res = await networkFetch(`${baseUrl}${url}`, { method, body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
  return { status: res.status, ...(await res.json()) };
}

test('Chat giữ Đà Nẵng, nguồn dự báo, ngày và bản nháp qua các alias', async () => {
  const math = await request('/api/chat', { body: { message: '1+1 bằng mấy?' } });
  assert.equal(math.status, 200);
  assert.match(math.data.reply, /1 \+ 1 = 2/);
  const destination = await request('/api/v1/chat', { body: { message: 'Mình đi Đà Nẵng' } });
  assert.equal(destination.data.context.destination, 'Đà Nẵng');
  const followup = await request('/api/v1/chat', { body: { message: 'Ở đó 3 ngày tới có mưa không?', context: destination.data.context,
    history: [{ role: 'user', content: 'Mình đi Đà Nẵng' }, { role: 'assistant', content: destination.data.reply }] } });
  assert.equal(followup.status, 200);
  assert.equal(followup.data.weather.place.name, 'Đà Nẵng');
  assert.equal(followup.data.weather.days.length, 3);
  assert.equal(followup.data.weather.source.name, 'Open-Meteo');
  assert.ok(followup.data.weather.fetchedAt && followup.data.weather.days.every(day => /^\d{4}-\d{2}-\d{2}$/.test(day.date)));
  const historyOnly = await request('/api/v1/chat', { body: { message: 'Ở đó 3 ngày tới có mưa không?', history: [{ role: 'user', content: 'Mình đi Đà Nẵng' }] } });
  assert.equal(historyOnly.data.weather.place.name, 'Đà Nẵng');

  const planned = await request('/api/v1/chat', { body: { message: 'Hai người từ Hà Nội đi Đà Nẵng 3 ngày 2 đêm, 4 triệu tổng, thích biển, tránh đi bộ nhiều' } });
  assert.equal(planned.status, 200);
  assert.equal(planned.data.draft.totalBudget, 4000000);
  assert.equal(planned.data.draft.participants, 2);
  assert.equal(planned.data.draft.startingLocation, 'Hà Nội');
  assert.equal(planned.data.draft.days.length, 3);
  const revision = await request('/api/v1/chat', { body: { message: 'Đổi chiều ngày 2 sang hoạt động trong nhà', context: planned.data.context, draft: planned.data.draft } });
  assert.equal(revision.status, 200);
  assert.equal(revision.data.revision.period, 'afternoon');
  assert.equal(revision.data.revision.day, 2);
  assert.deepEqual(revision.data.draft.days[0], planned.data.draft.days[0]);
  assert.deepEqual(revision.data.draft.days[2], planned.data.draft.days[2]);
});

test('Chỉ chủ chuyến được xác nhận, lưu lại cùng yêu cầu chỉ có một chuyến', async () => {
  const unauth = await request('/api/v1/trips', { body: { title: 'Chuyến thử', destination: 'Đà Nẵng' } });
  assert.equal(unauth.status, 401);
  const register = async name => request('/api/v1/auth/register', { body: { name, email: `${randomUUID()}@example.com`, password: 'Test-only-trip-123!' } });
  const owner = (await register('Người thử lưu chuyến')).user.token;
  const other = (await register('Người thử quyền sở hữu')).user.token;
  const generated = await request('/api/trips/ai-generate', { body: input });
  assert.equal(generated.status, 200);
  const body = { ...generated.data, requestId: randomUUID() };
  const repeated = await Promise.all([request('/api/v1/trips', { body, token: owner }), request('/api/v1/trips', { body, token: owner })]);
  assert.deepEqual(repeated.map(reply => reply.status).sort(), [200, 201]);
  assert.equal(repeated[0].data.id, repeated[1].data.id);
  const id = repeated[0].data.id;
  const trips = await request('/api/v1/trips', { method: 'GET', token: owner });
  assert.deepEqual(trips.data.map(trip => trip.id), [id]);

  const getTrip = () => request(`/api/v1/trips/${id}`, { method: 'GET', token: owner });
  const previous = await getTrip();
  assert.deepEqual(previous.data.days, generated.data.days);
  assert.equal(previous.data.budgetUnit, 'total');
  const instruction = { day: 2, period: 'afternoon', instruction: 'Trong nhà', operation: 'indoor' };
  assert.equal((await request(`/api/v1/chat`, { body: { message: 'Đổi hoạt động', context: { tripId: id } }, token: other })).status, 404);
  assert.equal((await request(`/api/v1/trips/${id}/ai-revise`, { body: instruction, token: other })).status, 404);
  const preview = await request(`/api/v1/trips/${id}/ai-revise`, { body: instruction, token: owner });
  assert.equal(preview.status, 200);
  assert.deepEqual((await getTrip()).data.days, previous.data.days);
  const confirm = { method: 'PUT', body: { days: preview.data.days, expectedDaysVersion: preview.data.revision.baseDaysVersion } };
  assert.equal((await request(`/api/v1/trips/${id}`, { ...confirm, token: other })).status, 404);
  const updated = await request(`/api/v1/trips/${id}`, { ...confirm, token: owner });
  assert.equal(updated.status, 200);
  assert.notEqual(updated.data.daysVersion, previous.data.daysVersion);
  assert.equal((await request(`/api/v1/trips/${id}`, { ...confirm, token: owner })).status, 409);
  assert.deepEqual((await getTrip()).data.days, preview.data.days);
});
