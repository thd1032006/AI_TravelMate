'use strict';

const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const { mkdtempSync, rmSync, rmdirSync } = require('node:fs');
const { randomUUID } = require('node:crypto');
const { tmpdir } = require('node:os');
const path = require('node:path');
const express = require('express');
const { openLocalDatabase } = require('../database/db');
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
        assert.match(url, /\.googleapis\.com\/v1beta\/models\/gemini-3\.5-flash(?:-lite)?:generateContent$/);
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
  const arbitraryTotal = createItineraryService({
    provider: { async generateJson({ input }) { return { ...answer(input), estimatedTotal: 1, budgetSuggestions: [] }; } },
    travelData,
  });
  const calculated = await arbitraryTotal.generate({ ...input, budget: 3000000 });
  assert.equal(calculated.estimatedTotal, 3600000);
  assert.ok(calculated.budgetSuggestions.length);
});

test('Lịch AI gửi đủ đầu mút, giữ thứ tự điểm đến và chỉ gắn tọa độ danh mục xác nhận', async () => {
  const south = { id: 'dest:42', name: 'Đà Nẵng', destinationName: 'Đà Nẵng', destinationId: 42, approximate: true };
  const north = { id: 'dest:43', name: 'Hà Nội', destinationName: 'Hà Nội', destinationId: 43, approximate: true };
  const verified = { id: 'poi:43:1', name: 'Điểm đã xác nhận', destinationName: 'Hà Nội', latitude: 21.025, longitude: 105.85, approximate: false };
  const duplicate = { id: 'poi:42:3', name: 'Trùng tên', destinationName: 'Đà Nẵng', latitude: 16.02, longitude: 108.23 };
  const approx = { id: 'poi:42:4', name: 'Vị trí khu vực', destinationName: 'Đà Nẵng', latitude: 16.02, longitude: 108.23, approximate: true };
  const data = {
    ...travelData,
    resolveLocation: name => ({ status: 'resolved', place: name === north.name ? north : south }),
    getRecommendations: ({ place }) => ({
      places: place === north ? [verified] : [duplicate, { ...duplicate, id: 'poi:42:5', latitude: 16.1 }, approx]
    }),
  };
  let reverse = false;
  const planner = createItineraryService({ travelData: data, provider: {
    async generateJson({ input }) {
      assert.deepEqual(input.destinations, ['Đà Nẵng', 'Hà Nội']);
      assert.equal(input.origin, 'Nghệ An');
      assert.equal(input.ending_location, 'Nghệ An');
      const result = answer({ ...input, instruction: 'Bất kỳ' });
      const activity = { ...result.activities[0], estimatedCost: null, lat: 10, lng: 10 };
      const days = [
        { day: 1, date: null, title: 'Đà Nẵng', destinations: [reverse ? 'Hà Nội' : 'Đà Nẵng'], activities: [
          { ...activity, place: 'Trùng tên', placeId: duplicate.id },
          { ...activity, time: '17:00', place: 'Vị trí khu vực' },
        ] },
        { day: 2, date: null, title: 'Hà Nội', destinations: [reverse ? 'Đà Nẵng' : 'Hà Nội'], activities: [
          { ...activity, place: 'Điểm đã xác nhận', area: 'Hà Nội', estimatedCost: 0 },
        ] },
      ];
      return { days, estimatedTotal: 0, assumptions: [], budgetSuggestions: [] };
    }
  } });
  const request = {
    destinations: ['Đà Nẵng', 'Hà Nội'], startingLocation: 'Nghệ An', returnToOrigin: true, duration: 2,
  };
  const draft = await planner.generate(request);
  assert.deepEqual(draft.days.map(day => day.destinations), [['Đà Nẵng'], ['Hà Nội']]);
  const [ambiguous, approximate] = draft.days[0].activities;
  assert.equal(ambiguous.locationStatus, 'ambiguous');
  assert.equal(ambiguous.placeId, undefined);
  assert.equal(approximate.locationStatus, 'unverified');
  assert.equal(approximate.lat, undefined);
  assert.equal(approximate.estimatedCost, null);
  const point = draft.days[1].activities[0];
  assert.equal(point.locationStatus, 'verified');
  assert.equal(point.lat, verified.latitude);
  assert.equal(point.estimatedCost, 0);
  assert.equal(new Set(draft.days.flatMap(day => [day.id, ...day.activities.map(activity => activity.id)])).size, 5);
  reverse = true;
  await assert.rejects(planner.generate(request), { code: 'AI_INVALID_RESPONSE' });
});

let workspace;
let database;
let server;
let baseUrl;

before(async () => {
  workspace = mkdtempSync(path.join(tmpdir(), 'travel-trip-ai-'));
  process.env.TRAVEL_TRIP_DB_PATH = path.join(workspace, 'test.db');
  process.env.AUTH_REQUIRE_EMAIL_OTP = 'false';
  process.env.MAIL_TRANSPORT = 'memory';
  const source = openLocalDatabase(path.join(__dirname, '../database/travelmate.db'), { readonly: true, fileMustExist: true });
  try { await source.backup(process.env.TRAVEL_TRIP_DB_PATH); } finally { source.close(); }
  database = require('../database/db');
  await database.initSchema();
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
  await require('./release-sqlite')();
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

test('Khách chưa đăng nhập bị chặn 401 khi gọi AI chat và AI lập lịch', async () => {
  assert.equal((await request('/api/chat', { body: { message: '1+1 bằng mấy?' } })).status, 401);
  assert.equal((await request('/api/v1/chat', { body: { message: 'Mình đi Đà Nẵng' } })).status, 401);
  assert.equal((await request('/api/trips/ai-generate', { body: input })).status, 401);
});

test('Chat giữ Đà Nẵng, nguồn dự báo, ngày và bản nháp qua các alias', async () => {
  const token = (await request('/api/v1/auth/register', { body: {
    name: 'Người thử chat AI', email: `${randomUUID()}@example.com`, password: 'Test-only-trip-123!',
  } })).user.token;
  const math = await request('/api/chat', { body: { message: '1+1 bằng mấy?' }, token });
  assert.equal(math.status, 200);
  assert.match(math.data.reply, /1 \+ 1 = 2/);
  const destination = await request('/api/v1/chat', { body: { message: 'Mình đi Đà Nẵng' }, token });
  assert.equal(destination.data.context.destination, 'Đà Nẵng');
  const followup = await request('/api/v1/chat', { body: { message: 'Ở đó 3 ngày tới có mưa không?', context: destination.data.context,
    history: [{ role: 'user', content: 'Mình đi Đà Nẵng' }, { role: 'assistant', content: destination.data.reply }] }, token });
  assert.equal(followup.status, 200);
  assert.equal(followup.data.weather.place.name, 'Đà Nẵng');
  assert.equal(followup.data.weather.days.length, 3);
  assert.equal(followup.data.weather.source.name, 'Open-Meteo');
  assert.ok(followup.data.weather.fetchedAt && followup.data.weather.days.every(day => /^\d{4}-\d{2}-\d{2}$/.test(day.date)));
  const historyOnly = await request('/api/v1/chat', { body: { message: 'Ở đó 3 ngày tới có mưa không?', history: [{ role: 'user', content: 'Mình đi Đà Nẵng' }] }, token });
  assert.equal(historyOnly.data.weather.place.name, 'Đà Nẵng');

  const planned = await request('/api/v1/chat', { body: { message: 'Hai người từ Hà Nội đi Đà Nẵng 3 ngày 2 đêm, 4 triệu tổng, thích biển, tránh đi bộ nhiều' }, token });
  assert.equal(planned.status, 200);
  assert.equal(planned.data.draft.totalBudget, 4000000);
  assert.equal(planned.data.draft.participants, 2);
  assert.equal(planned.data.draft.startingLocation, 'Hà Nội');
  assert.equal(planned.data.draft.days.length, 3);
  const revision = await request('/api/v1/chat', { body: { message: 'Đổi chiều ngày 2 sang hoạt động trong nhà', context: planned.data.context, draft: planned.data.draft }, token });
  assert.equal(revision.status, 200);
  assert.equal(revision.data.revision.period, 'afternoon');
  assert.equal(revision.data.revision.day, 2);
  assert.deepEqual(revision.data.draft.days[0], planned.data.draft.days[0]);
  assert.deepEqual(revision.data.draft.days[2], planned.data.draft.days[2]);
});

test('Hỏi cách di chuyển Hội An -> TP.HCM không chèn thẻ tham quan và nhớ ngữ cảnh lượt sau', async () => {
  const token = (await request('/api/v1/auth/register', { body: {
    name: 'Người thử chat di chuyển', email: `${randomUUID()}@example.com`, password: 'Test-only-trip-123!',
  } })).user.token;
  const turn1 = await request('/api/v1/chat', {
    body: { message: 'Tôi muốn di chuyển từ Hội An đến Thành phố Hồ Chí Minh' },
    token,
  });
  assert.equal(turn1.status, 200);
  assert.equal(turn1.data.intent, 'transport');
  assert.deepEqual(turn1.data.places, []);
  assert.equal(turn1.data.place, null);
  assert.equal(turn1.data.context.startingLocation, 'Hội An');
  assert.match(turn1.data.reply, /sân bay|tàu|xe/i);

  const turn2 = await request('/api/v1/chat', {
    body: {
      message: 'Lập lịch giúp tôi 3 ngày',
      context: turn1.data.context,
      history: [
        { role: 'user', content: 'Tôi muốn di chuyển từ Hội An đến Thành phố Hồ Chí Minh' },
        { role: 'assistant', content: turn1.data.reply }
      ]
    },
    token,
  });
  assert.equal(turn2.status, 200);
  assert.ok(turn2.data.draft);
  assert.equal(turn2.data.draft.days.length, 3);
  assert.equal(turn2.data.draft.startingLocation, 'Hội An');
  assert.match(turn2.data.draft.destination, /Hồ Chí Minh/i);
});

test('Chỉ chủ chuyến được xác nhận, lưu lại cùng yêu cầu chỉ có một chuyến', async () => {
  const unauth = await request('/api/v1/trips', { body: { title: 'Chuyến thử', destination: 'Đà Nẵng' } });
  assert.equal(unauth.status, 401);
  const register = async name => request('/api/v1/auth/register', { body: { name, email: `${randomUUID()}@example.com`, password: 'Test-only-trip-123!' } });
  const owner = (await register('Người thử lưu chuyến')).user.token;
  const other = (await register('Người thử quyền sở hữu')).user.token;
  const generationId = randomUUID();
  const form = { ...input, requestId: generationId };
  const [generated, generatedRetry] = await Promise.all([
    request('/api/trips/ai-generate', { body: form, token: owner }),
    request('/api/v1/trips/ai-generate', { body: form, token: owner }),
  ]);
  assert.equal(generated.status, 200);
  assert.deepEqual(generated.data, generatedRetry.data);
  assert.equal((await request('/api/v1/trips/ai-generate', { body: { ...form, participants: 3 }, token: owner })).status, 409);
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

test('Lập lịch AI đa chặng Lào Cai -> Tuyên Quang -> Thanh Hóa -> Hải Phòng 3 ngày giữ đủ tuyến và cảnh báo khả thi', async () => {
  const token = (await request('/api/v1/auth/register', { body: {
    name: 'Người thử đa chặng', email: `${randomUUID()}@example.com`, password: 'Test-only-trip-123!',
  } })).user.token;
  const res = await request('/api/v1/trips/ai-generate', {
    token,
    body: {
      startingLocation: 'Lào Cai',
      destinations: ['Tuyên Quang', 'Thanh Hóa'],
      endingLocation: 'Hải Phòng',
      duration: 3,
      participants: 2,
      startDate: null,
      endDate: null,
      requestId: randomUUID(),
    }
  });
  assert.equal(res.status, 200);
  assert.equal(res.data.startingLocation, 'Lào Cai');
  assert.equal(res.data.endingLocation, 'Hải Phòng');
  assert.deepEqual(res.data.destinations.map(d => d.name), ['Tuyên Quang', 'Thanh Hóa']);
  assert.equal(res.data.days.length, 3);
  assert.ok(Array.isArray(res.data.feasibilityWarnings) && res.data.feasibilityWarnings.length > 0, 'Phải cảnh báo tuyến 3 ngày liên tỉnh quá dày');
});

test('Chat Nghệ An đến Hà Nội giữ đề xuất sửa ngày 2 qua lần gửi lại và lưu', async () => {
  const owner = (await request('/api/v1/auth/register', { body: {
    name: 'Người thử duyệt lịch', email: `${randomUUID()}@example.com`, password: 'Test-only-trip-123!',
  } })).user.token;
  const message = 'Mình từ Nghệ An ra Hà Nội 3 ngày 2 đêm, đi hai người, thích ăn uống và chụp ảnh';
  const requestId = randomUUID();
  const [first, retry] = await Promise.all([
    request('/api/v1/chat', { body: { message, requestId }, token: owner }),
    request('/api/chat', { body: { message, requestId }, token: owner }),
  ]);
  assert.equal(first.status, 200);
  assert.deepEqual(first.data.draft, retry.data.draft);
  assert.equal(first.data.draft.startingLocation, 'Nghệ An');
  assert.equal(first.data.draft.destination, 'Hà Nội');
  assert.equal(first.data.draft.participants, 2);
  assert.equal(first.data.draft.startDate, null);
  assert.deepEqual(first.data.draft.interests, ['ăn uống', 'chụp ảnh']);

  const revisionId = randomUUID();
  const changed = await request('/api/v1/chat', { body: {
    message: 'Đổi ngày 2 sang tham quan bảo tàng', requestId: revisionId,
    context: first.data.context, draft: first.data.draft,
  }, token: owner });
  assert.equal(changed.status, 200);
  assert.equal(changed.data.draft.days[1].activities[0].place, 'Bảo tàng Dân tộc học Việt Nam');
  assert.equal(changed.data.draft.days[1].id, first.data.draft.days[1].id);
  assert.deepEqual(changed.data.draft.days[0], first.data.draft.days[0]);

  const body = { ...changed.data.draft, requestId: revisionId, status: 'planning' };
  const saves = await Promise.all([request('/api/v1/trips', { body, token: owner }), request('/api/v1/trips', { body, token: owner })]);
  assert.deepEqual(saves.map(save => save.status).sort(), [200, 201]);
  assert.equal(saves[0].data.id, saves[1].data.id);
  const saved = await request(`/api/v1/trips/${saves[0].data.id}`, { method: 'GET', token: owner });
  assert.deepEqual(saved.data.days, changed.data.draft.days);
});

test('Lập lịch AI nhận nhiều phong cách, ngân sách tier và ưu tiên dữ liệu ẩm thực/nghỉ dưỡng từ DB', async () => {
  let capturedPromptInput = null;
  let capturedSystem = '';
  const service = createItineraryService({
    provider: {
      async generateJson({ system, input: modelInput }) {
        capturedSystem = system;
        capturedPromptInput = modelInput;
        return answer(modelInput);
      }
    }
  });
  const result = await service.generate({
    startingLocation: 'Hà Nội',
    destinations: ['Đà Nẵng'],
    duration: 2,
    startDate: '2026-12-03',
    endDate: '2026-12-04',
    travelStyles: ['Ẩm thực', 'Nghỉ dưỡng'],
    travelStyle: 'Ẩm thực, Nghỉ dưỡng',
    interests: ['Biển & Hải đảo'],
    budgetTier: 'Cao cấp'
  });
  assert.equal(result.days.length, 2);
  assert.deepEqual(capturedPromptInput.trip_styles, ['Ẩm thực', 'Nghỉ dưỡng']);
  assert.equal(capturedPromptInput.budget_tier, 'Cao cấp');
  assert.equal(capturedPromptInput.budget_level, 'cao_cap');
  assert.match(capturedSystem, /Phong cách Ẩm thực/);
  assert.match(capturedSystem, /Phong cách Nghỉ dưỡng/);
  assert.ok(Array.isArray(capturedPromptInput.culinary) && capturedPromptInput.culinary.length > 0);
  assert.ok(
    capturedPromptInput.culinary[0].specialties.length > 0 || capturedPromptInput.culinary[0].foodPlaces.length > 0,
    'Phải lấy dữ liệu ẩm thực của tỉnh từ database cho AI'
  );
  assert.ok(
    capturedPromptInput.candidate_places.some(p => p.category === 'an_uong' || p.category === 'ca_phe'),
    'Ứng viên gửi AI khi chọn Ẩm thực phải gồm địa điểm ăn uống từ DB'
  );
});

test('Đầy đủ tuyến từ Bắc Ninh -> Phú Thọ -> Hà Nội 3 ngày: tham quan điểm xuất phát, phân bổ đều, làng nghề giới thiệu, khử trùng lặp/chồng giờ và tối ưu lộ trình', async () => {
  const { queryCandidatePlaces } = require('../backend/services/itinerary.service');
  const { validateAndRepairSchedule, estimateTravelMinutes, toMinutes } = require('../backend/services/itinerary-rules.service');

  // Realistic inter-province travel times (Thái Nguyên -> Hà Nội ~ 90-120 min, Bắc Ninh -> Phú Thọ < 130 min)
  const tnHn = estimateTravelMinutes({ lat: 21.5928, lng: 105.8442 }, { lat: 21.0285, lng: 105.8542 }, 'car');
  assert.ok(tnHn.minutes >= 65 && tnHn.minutes <= 130, `Thái Nguyên -> Hà Nội ô tô thực tế (${tnHn.minutes} phút)`);
  const bnPt = estimateTravelMinutes({ lat: 21.1862, lng: 106.0718 }, { lat: 21.3227, lng: 105.402 }, 'car');
  assert.ok(bnPt.minutes >= 70 && bnPt.minutes <= 125, `Bắc Ninh -> Phú Thọ ô tô thực tế (${bnPt.minutes} phút)`);

  // Candidate places include craft villages / province introductions and exclude synthetic :cui: dish cards
  const ptCandidates = await queryCandidatePlaces('Phú Thọ', 11, 50, {});
  assert.equal(ptCandidates.some(p => String(p.id || '').includes(':cui:')), false, 'Không đưa thẻ đặc sản :cui: làm địa điểm giả');
  assert.ok(ptCandidates.length >= 6, 'Phú Thọ phải gom đủ điểm tham quan & làng nghề từ phần giới thiệu tỉnh');

  let capturedInput = null;
  const service = createItineraryService({
    provider: {
      async generateJson({ input: modelInput }) {
        capturedInput = modelInput;
        return {
          summary: 'Hành trình 3 ngày 2 đêm Bắc Ninh - Phú Thọ - Hà Nội.',
          assumptions: [],
          budgetSuggestions: [],
          days: [
            {
              day: 1,
              date: null,
              title: 'Khám phá Bắc Ninh',
              destinations: ['Bắc Ninh'],
              activities: [
                { time: '08:00 - 10:30', place: 'Chùa Dâu', description: 'Tham quan cổ tự nổi tiếng tại Bắc Ninh.', type: 'culture', estimatedCost: null, transport: 'Xe máy' },
                { time: '14:00 - 16:30', place: 'Làng tranh dân gian Đông Hồ', description: 'Trải nghiệm làm tranh Đông Hồ.', type: 'culture', estimatedCost: null, transport: 'Xe máy' },
                { time: '16:45 - 18:15', place: 'Bắc Ninh', description: 'Di chuyển từ Bắc Ninh đi Phú Thọ bằng xe máy.', type: 'transport', estimatedCost: null, transport: 'Xe máy' },
                { time: '19:00 - 20:15', place: 'Bữa tối ở Phú Thọ', description: 'Dùng bữa tối địa phương.', type: 'food', estimatedCost: null, transport: 'Xe máy' }
              ]
            },
            {
              day: 2,
              date: null,
              title: 'Khám phá Phú Thọ',
              destinations: ['Phú Thọ'],
              activities: [
                { time: '08:30 - 11:30', place: 'Khu du lịch Tam Đảo', description: 'Dạo chơi thị trấn mờ sương.', type: 'sightseeing', estimatedCost: null, transport: 'Xe máy' },
                { time: '12:00 - 13:00', place: 'Phú Thọ', description: 'Ăn trưa cơm gà đồi đặc sản địa phương.', type: 'food', estimatedCost: null, transport: 'Xe máy' },
                { time: '16:00 - 17:30', place: 'Phú Thọ', description: 'Thưởng thức Bánh chưng Đất Tổ làm quà và ăn vặt buổi chiều.', type: 'food', estimatedCost: null, transport: 'Xe máy' },
                { time: '18:00 - 20:00', place: 'Phú Thọ', description: 'Dùng bữa tối cơm cá lăng sông Lô.', type: 'food', estimatedCost: null, transport: 'Xe máy' },
                { time: '20:10 - 21:00', place: 'Khu du lịch Tam Đảo', description: 'Dạo chợ đêm Tam Đảo.', type: 'sightseeing', estimatedCost: null, transport: 'Xe máy' }
              ]
            },
            {
              day: 3,
              date: null,
              title: 'Khám phá Hà Nội',
              destinations: ['Hà Nội'],
              activities: [
                { time: '09:00 - 11:00', place: 'Hồ Hoàn Kiếm', description: 'Tham quan trung tâm thủ đô.', type: 'sightseeing', estimatedCost: null, transport: 'Xe máy' },
                { time: '14:00 - 16:30', place: 'Văn Miếu – Quốc Tử Giám', description: 'Khám phá di tích lịch sử.', type: 'culture', estimatedCost: null, transport: 'Xe máy' },
                { time: '18:30 - 19:45', place: 'Bữa tối ở Hà Nội', description: 'Thưởng thức ẩm thực phố cổ.', type: 'food', estimatedCost: null, transport: 'Xe máy' }
              ]
            }
          ]
        };
      }
    }
  });

  // Default behavior: startingLocation is ONLY the departure origin, NOT hijacked for Day 1 sightseeing
  let defaultCapturedInput = null;
  const defaultOriginService = createItineraryService({
    provider: {
      async generateJson({ input: modelInput }) {
        defaultCapturedInput = modelInput;
        return {
          summary: 'Hành trình 3 ngày 2 đêm từ Bắc Ninh đi Phú Thọ - Hà Nội.',
          assumptions: [],
          budgetSuggestions: [],
          days: [
            {
              day: 1,
              date: null,
              title: 'Bắc Ninh → Phú Thọ',
              destinations: ['Phú Thọ'],
              activities: [
                { time: '07:30 - 09:30', place: 'Di chuyển Bắc Ninh đi Phú Thọ', description: 'Xuất phát từ Bắc Ninh đi Phú Thọ.', type: 'transport', estimatedCost: null, transport: 'Xe máy' },
                { time: '10:00 - 11:45', place: 'Khu di tích lịch sử Đền Hùng', description: 'Tham quan Đền Hùng.', type: 'culture', estimatedCost: null, transport: 'Xe máy' },
                { time: '12:15 - 13:30', place: 'Nhà hàng Sen Vàng Việt Trì', description: 'Ăn trưa cá lăng sông Lô.', type: 'food', estimatedCost: null, transport: 'Xe máy' }
              ]
            },
            {
              day: 2,
              date: null,
              title: 'Khám phá Tam Đảo - Phú Thọ',
              destinations: ['Phú Thọ'],
              activities: [
                { time: '08:30 - 11:30', place: 'Khu du lịch Tam Đảo', description: 'Dạo chơi thị trấn mờ sương.', type: 'sightseeing', estimatedCost: null, transport: 'Xe máy' }
              ]
            },
            {
              day: 3,
              date: null,
              title: 'Khám phá Hà Nội',
              destinations: ['Hà Nội'],
              activities: [
                { time: '09:00 - 11:00', place: 'Hồ Hoàn Kiếm', description: 'Tham quan trung tâm thủ đô.', type: 'sightseeing', estimatedCost: null, transport: 'Xe máy' }
              ]
            }
          ]
        };
      }
    }
  });
  await defaultOriginService.generate({
    startingLocation: 'Bắc Ninh',
    destinations: [{ name: 'Phú Thọ' }, { name: 'Hà Nội' }],
    duration: 3,
    participants: 2,
    transportMode: 'motorbike'
  });
  assert.equal(defaultCapturedInput.include_origin_sightseeing, false, 'Mặc định không chiếm Ngày 1 để tham quan nơi xuất phát');
  assert.notEqual(defaultCapturedInput.day_allocation_plan[0].province, 'Bắc Ninh');

  const result = await service.generate({
    startingLocation: 'Bắc Ninh',
    destinations: [{ name: 'Phú Thọ' }, { name: 'Hà Nội' }],
    duration: 3,
    participants: 2,
    transportMode: 'motorbike',
    includeOriginSightseeing: true
  });

  assert.equal(result.title, 'Bắc Ninh → Phú Thọ → Hà Nội · 3 ngày 2 đêm');
  assert.equal(result.transportMode, 'motorbike');
  assert.equal(capturedInput.include_origin_sightseeing, true);
  assert.equal(capturedInput.day_allocation_plan.length, 3);
  assert.equal(capturedInput.day_allocation_plan[0].province, 'Bắc Ninh');
  assert.equal(capturedInput.day_allocation_plan[1].province, 'Phú Thọ');
  assert.equal(capturedInput.day_allocation_plan[2].province, 'Hà Nội');
  assert.ok(result.routeOptimizationSuggestion, 'Gợi ý tối ưu lộ trình tránh đi vòng Bắc Ninh -> Phú Thọ -> Hà Nội');
  assert.match(result.routeOptimizationSuggestion.suggestedOrder.join(' → '), /Bắc Ninh → Hà Nội → Phú Thọ/);

  assert.doesNotMatch(result.routeOptimizationSuggestion.message, /chim bay|km|tiết kiệm/);
  assert.ok(result.intercityTravelEstimates.every(leg => leg.estimateOnly && leg.estimatedRoadKm == null));

  // Verify repaired schedule: no bare province name, no back-to-back meals, no overlaps
  for (const day of result.days) {
    for (let i = 0; i < day.activities.length; i++) {
      const curr = day.activities[i];
      assert.notEqual(curr.place.trim(), 'Phú Thọ', 'Không để tên tỉnh trơ làm tên hoạt động');
      assert.notEqual(curr.place.trim(), 'Bắc Ninh', 'Không để tên tỉnh trơ làm tên hoạt động');
      if (i > 0) {
        const prev = day.activities[i - 1];
        const prevEnd = toMinutes(prev.end_time);
        const currStart = toMinutes(curr.start_time);
        assert.ok(prevEnd != null && currStart != null && currStart >= prevEnd, `Ngày ${day.day} không chồng giờ (${prev.end_time} vs ${curr.start_time})`);
      }
    }
  }
  const day2Food = result.days[1].activities.filter(a => a.type === 'food');
  for (let i = 1; i < day2Food.length; i++) {
    assert.ok(toMinutes(day2Food[i].start_time) - toMinutes(day2Food[i - 1].end_time) >= 120, 'Không xếp 2 bữa ăn sát nhau < 120 phút');
  }

  // Directly verify Image 7 scenario (21:10 vs 21:00 overlap + consecutive same place) is eliminated
  const overlapRepaired = validateAndRepairSchedule([{
    day: 1,
    destinations: ['Phú Thọ'],
    activities: [
      { id: 'ov1', time: '08:30 - 11:30', place: 'Khu du lịch Tam Đảo', type: 'sightseeing', lat: 21.456, lng: 105.643 },
      { id: 'ov2', time: '19:10 - 21:10', place: 'Khu du lịch Tam Đảo', description: 'Ăn tối gà đồi nướng', type: 'food', lat: 21.456, lng: 105.643 },
      { id: 'ov3', time: '21:00 - 21:45', place: 'Khu du lịch Tam Đảo', description: 'Hoạt động khác', type: 'other', lat: 21.456, lng: 105.643 }
    ]
  }], { plan: { destination: 'Phú Thọ', transport: 'Ô tô', participants: 2, mustVisit: [] }, culinaryByLeg: [], places: ptCandidates });
  const ovActs = overlapRepaired.days[0].activities;
  for (let i = 1; i < ovActs.length; i++) {
    assert.ok(toMinutes(ovActs[i].start_time) >= toMinutes(ovActs[i - 1].end_time), 'Triệt tiêu lỗi chồng giờ 21:10 vs 21:00');
  }

  // Verify compacted AI payload size (< 65 KB) + style pacing ("Nghỉ dưỡng thư thái" starts >= 08:30 & max 3 sightseeing stops) + Explore mustVisit matching
  assert.ok(JSON.stringify(capturedInput).length < 65000, 'Payload gửi Gemini phải gọn nhẹ (< 65 KB)');
  const relaxedRepaired = validateAndRepairSchedule([{
    day: 1,
    destinations: ['Đà Nẵng'],
    activities: [
      { id: 'r1', time: '07:15 - 08:30', place: 'Bãi biển Mỹ Khê', type: 'sightseeing' },
      { id: 'r2', time: '09:00 - 11:00', place: 'Bán đảo Sơn Trà', type: 'sightseeing' },
      { id: 'r3', time: '12:00 - 13:00', place: 'Ăn trưa', type: 'food' },
      { id: 'r4', time: '14:00 - 15:30', place: 'Ngũ Hành Sơn', type: 'sightseeing' },
      { id: 'r5', time: '16:00 - 17:30', place: 'Bảo tàng Chăm', type: 'sightseeing' }
    ]
  }], { plan: { destination: 'Đà Nẵng', travelStyles: ['Nghỉ dưỡng thư thái'], participants: 2, mustVisit: [] }, culinaryByLeg: [], places: [] });
  assert.ok(toMinutes(relaxedRepaired.days[0].activities[0].start_time) >= 7 * 60, 'Ngày lịch trình bắt đầu chuẩn từ 07:00');
  const relaxedSightseeing = relaxedRepaired.days[0].activities.filter(a => a.type === 'sightseeing');
  assert.ok(relaxedSightseeing.length <= 3, 'Nghỉ dưỡng thư thái giới hạn tối đa 3 điểm tham quan/ngày');
});
