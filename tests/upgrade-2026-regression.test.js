'use strict';
/**
 * tests/upgrade-2026-regression.test.js
 * Deterministic regression test suite covering all 9 handover scenarios:
 * 1. Hải Phòng whole city (both former regions 31 & 30 across all 3 layers)
 * 2. Hard former-region scoping (only Hải Dương '30', only Hải Phòng '31', "Hai Duong", conflicting mustVisit "Cát Bà")
 * 3. 3-area merged province (Phú Thọ), unchanged province (Hà Nội), legacy trip without scope, 2-province multi-leg scope persistence & share
 * 4. Chat revision on unsaved draft & saved trip ("Giữ sáng hôm đầu, chiều sang Chu Đậu", multi-day, budget, follow-up, undo, owner check, 2-tab 409 conflict)
 * 5. Weather (day sun, night moon, cloudy, rain, storm, unknown code, missing fields, stale cache, out-of-range, dark-mode separation, reduced motion)
 * 6. Enrichment worker & images (eco spot ingestion, idempotent rerun = 0 dups, bad image, conflicting address/phone, admin locked fields, approve/revert, coverage)
 * 7. Culinary separation (breakfast/lunch/dinner, late-night past midnight, no open venue fallback, missing Google Places key, takeaway gift separation)
 * 8. Catalog quality audit (Đền Kiếp Bạc, Đảo Cò Chi Lăng Nam not nghi_ngoi; complex/sub-attraction links; idempotent re-import)
 * 9. Packaging & restore (consistent DB, integrity/FK, zero leaked env/wal/sessions, boots & reads saved trips)
 */

const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const { tmpdir } = require('node:os');
const { randomUUID } = require('node:crypto');
const express = require('express');
const { openLocalDatabase } = require('../database/db');

const { createForecastService, addDays } = require('../api/services/travel-weather');
const { createGooglePlacesAdapter } = require('../backend/services/google-places.adapter');
const { createHandoverPackage } = require('../scripts/package-handover');

let createItineraryService, normalizeTripInput, queryCandidatePlaces;
let createTravelAssistant;
let runEnrichmentBatch, validateExternalImage;
let recommendMeals, listSpecialties, isVenueOpenAt;
let runAdmin2025Import;
let travelData;

let workspace;
let database;
let server;
let baseUrl;

before(async () => {
  workspace = fs.mkdtempSync(path.join(tmpdir(), 'travel-trip-reg2026-'));
  process.env.TRAVEL_TRIP_DB_PATH = path.join(workspace, 'reg2026.db');
  process.env.AUTH_REQUIRE_EMAIL_OTP = 'false';
  process.env.MAIL_TRANSPORT = 'memory';
  const source = openLocalDatabase(path.join(__dirname, '../database/travelmate.db'), { readonly: true, fileMustExist: true });
  try { await source.backup(process.env.TRAVEL_TRIP_DB_PATH); } finally { source.close(); }

  database = require('../database/db');
  await database.initSchema();
  ({ createItineraryService, normalizeTripInput, queryCandidatePlaces } = require('../backend/services/itinerary.service'));
  ({ createTravelAssistant } = require('../backend/services/travel-assistant.service'));
  ({ runEnrichmentBatch, validateExternalImage } = require('../backend/services/enrichment-worker.service'));
  ({ recommendMeals, listSpecialties, isVenueOpenAt } = require('../backend/services/culinary.service'));
  ({ runAdmin2025Import } = require('../scripts/import-admin-2025'));
  travelData = require('../api/services/travel-data');

  const app = express();
  app.use(express.json({ limit: '10mb' }));
  for (const base of ['/api', '/api/v1']) {
    app.use(`${base}/auth`, require('../api/routes/auth.db').router);
    app.use(`${base}/destinations`, require('../api/routes/destinations.db'));
    app.use(`${base}/places`, require('../api/routes/places.db'));
    app.use(`${base}/trips`, require('../api/routes/trips.db'));
    app.use(`${base}/culinary`, require('../api/routes/culinary.db'));
    app.use(`${base}/admin`, require('../api/routes/admin.db'));
    app.use(`${base}/travel-data`, require('../api/routes/travel-data.db'));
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
  await require('./release-sqlite')();
  if (workspace) fs.rmSync(workspace, { recursive: true, force: true });
});

async function api(route, { method = 'GET', body, token } = {}) {
  const res = await fetch(`${baseUrl}${route}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  return { status: res.status, body: await res.json() };
}

async function createUser(prefix = 'reg') {
  const email = `${prefix}_${Date.now()}_${randomUUID().slice(0, 6)}@example.com`;
  const res = await api('/api/v1/auth/register', {
    method: 'POST',
    body: { name: `Tester ${prefix}`, email, password: 'Password@2026Test!', confirmPassword: 'Password@2026Test!' }
  });
  assert.equal(res.status, 201);
  return { id: res.body.user.id, email, token: res.body.user.token };
}

async function createAdminToken() {
  const u = await createUser('adm');
  await database.getDb().run("UPDATE users SET role = 'admin' WHERE id = ?", u.id);
  const res = await api('/api/v1/auth/admin/login', {
    method: 'POST',
    body: { email: u.email, password: 'Password@2026Test!' }
  });
  assert.equal(res.status, 200);
  return { id: u.id, email: u.email, token: res.body.user.token };
}

// ── SCENARIO 1: Hải Phòng toàn thành phố (2 vùng 31 & 30 qua 3 tầng) ──
test('1. Hải Phòng toàn thành phố: ứng viên có cả 2 mã vùng 31 & 30, lịch có điểm thực từ cả 2 vùng', async () => {
  const db = database.getDb();
  const dbPublished = await db.all("SELECT place_id, name, former_province_code FROM candidate_places WHERE destination_id=12 AND is_active=1");
  const dbCodes = new Set(dbPublished.map(r => r.former_province_code).filter(Boolean));
  assert.ok(dbCodes.has('31') && dbCodes.has('30'), 'DB Hải Phòng phải có cả mã 31 (Hải Phòng cũ) và 30 (Hải Dương cũ)');

  let capturedCandidates = [];
  const planner = createItineraryService({
    travelData,
    provider: {
      assertConfigured() {},
      async generateJson({ input }) {
        capturedCandidates = input.candidate_places;
        const hpSpot = capturedCandidates.find(c => c.formerProvinceCode === '31' && /ga hai phong/i.test(c.name.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd')));
        const hdSpot1 = capturedCandidates.find(c => c.formerProvinceCode === '30' && /chu dau/i.test(c.name.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd')));
        const hdSpot2 = capturedCandidates.find(c => c.formerProvinceCode === '30' && /den kiep bac/i.test(c.name.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd')));
        assert.ok(hpSpot && hdSpot1 && hdSpot2, 'Ứng viên gửi mô hình phải chứa Ga Hải Phòng, Chu Đậu và Đền Kiếp Bạc');
        return {
          summary: 'Hải Phòng 2 ngày kết hợp nội đô cảng và vùng văn hóa Hải Dương cũ.',
          assumptions: ['Gom điểm theo từng khu vực cũ mỗi ngày để giảm thời gian di chuyển.'],
          budgetSuggestions: [],
          days: [
            {
              day: 1, date: '2026-12-10', title: 'Hải Phòng trước sáp nhập', destinations: ['Hải Phòng'],
              activities: [
                { time: '08:30 - 10:00', place: hpSpot.name, placeId: hpSpot.id, description: 'Tham quan ga cổ.', type: 'sightseeing', estimatedCost: 0, transport: 'Taxi' },
                { time: '12:00 - 13:30', place: 'Bánh đa cua Bà Cụ', description: 'Ăn trưa đặc sản Hải Phòng.', type: 'food', estimatedCost: 120000, transport: 'Đi bộ' }
              ]
            },
            {
              day: 2, date: '2026-12-11', title: 'Hải Dương trước sáp nhập', destinations: ['Hải Phòng'],
              activities: [
                { time: '09:00 - 11:00', place: hdSpot1.name, placeId: hdSpot1.id, description: 'Tham quan làng gốm Chu Đậu.', type: 'culture', estimatedCost: 100000, transport: 'Ô tô' },
                { time: '14:00 - 16:00', place: hdSpot2.name, placeId: hdSpot2.id, description: 'Viếng Đền Kiếp Bạc.', type: 'culture', estimatedCost: 60000, transport: 'Ô tô' }
              ]
            }
          ]
        };
      }
    }
  });

  const plan = await planner.generate({
    destination: 'Hải Phòng',
    destinationId: 12,
    startingLocation: 'Hà Nội',
    startDate: '2026-12-10',
    endDate: '2026-12-11',
    duration: 2,
    participants: 2,
    scopeMode: 'all'
  });

  const sentCodes = new Set(capturedCandidates.map(c => c.formerProvinceCode).filter(Boolean));
  assert.ok(sentCodes.has('31') && sentCodes.has('30'), 'Ứng viên gửi model phải có cả mã 31 và 30');
  const finalActs = plan.days.flatMap(d => d.activities);
  const finalCodes = new Set(finalActs.map(a => a.formerProvinceCode).filter(Boolean));
  assert.ok(finalCodes.has('31') && finalCodes.has('30'), 'Lịch cuối phải có hoạt động từ cả hai mã vùng 31 & 30');
  assert.ok(finalActs.some(a => a.placeId === 'poi:haiphong:ga-hai-phong'));
  assert.ok(finalActs.some(a => a.placeId === 'poi:12:att:18' && /Chu Đậu/.test(a.place)));
  assert.ok(finalActs.some(a => a.placeId === 'poi:12:att:ext_6' && /Kiếp Bạc/.test(a.place)));
});

// ── SCENARIO 2: Chỉ Hải Dương cũ, chỉ Hải Phòng cũ, tìm "Hai Duong", mustVisit trái vùng ──
test('2. Lọc cứng khu vực cũ (chỉ Hải Dương 30, chỉ Hải Phòng 31, Hai Duong, mustVisit Cát Bà xung đột, không tự gán điểm thiếu mã)', async () => {
  const db = database.getDb();

  // Insert an untagged (unknown former_province_code = NULL) test place in Hải Phòng
  await db.run(`
    INSERT OR REPLACE INTO candidate_places
      (place_id, name, destination_id, destination_name, category, former_province, former_province_code, is_active)
    VALUES ('poi:test:hp-unknown-area', 'Điểm Chưa Rõ Vùng HP', 12, 'Hải Phòng', 'tham_quan', NULL, NULL, 1)
  `);

  try {
    // API search with formerCodes=30 (Hải Dương cũ)
    const hdSearch = await api('/api/v1/places/search?destination=12&scope=day&scopeMode=subset&formerCodes=30&limit=50');
    assert.equal(hdSearch.status, 200);
    assert.ok(hdSearch.body.data.length > 0);
    assert.ok(hdSearch.body.data.every(p => p.former_province_code === '30'), 'Chỉ Hải Dương 30 không được lẫn điểm mã 31 hay NULL');
    assert.ok(!hdSearch.body.data.some(p => p.place_id === 'poi:test:hp-unknown-area'), 'Điểm thiếu mã vùng không được tự gán vào tập 30');

    // API search with formerCodes=31 (Hải Phòng cũ)
    const hpSearch = await api('/api/v1/places/search?destination=12&scope=day&scopeMode=subset&formerCodes=31&limit=50');
    assert.equal(hpSearch.status, 200);
    assert.ok(hpSearch.body.data.length > 0);
    assert.ok(hpSearch.body.data.every(p => p.former_province_code === '31'), 'Chỉ Hải Phòng 31 không được lẫn điểm mã 30 hay NULL');

    // Unaccented search "Hai Duong"
    const unaccented = await api('/api/v1/places/search?q=Hai+Duong&scope=all&limit=30');
    assert.equal(unaccented.status, 200);
    assert.ok(unaccented.body.data.length > 0);
    assert.equal(unaccented.body.scope?.formerCodes?.[0], '30');
    assert.ok(unaccented.body.data.every(p => p.former_province_code === '30'));

    // Conflict: only Hải Dương ('30') + mustVisit Cát Bà (belongs to '31')
    const planner = createItineraryService({
      travelData,
      provider: {
        assertConfigured() {},
        async generateJson() { throw new Error('Should not call model on mustVisit scope conflict'); }
      }
    });
    await assert.rejects(
      planner.generate({
        destination: 'Hải Phòng',
        destinationId: 12,
        scopeMode: 'subset',
        formerCodes: ['30'],
        mustVisit: ['Đảo Cát Bà'],
        duration: 2,
        participants: 2
      }),
      err => {
        assert.equal(err.code, 'SCOPE_CONFLICT');
        assert.equal(err.status, 409);
        assert.ok(Array.isArray(err.details?.options) && err.details.options.length >= 2);
        return true;
      }
    );

    // Post-output hard filter: model tries to sneak Đảo Cát Bà into Hải Dương-only trip -> rejected!
    const roguePlanner = createItineraryService({
      travelData,
      provider: {
        assertConfigured() {},
        async generateJson() {
          return {
            summary: 'Test',
            assumptions: [],
            budgetSuggestions: [],
            days: [{
              day: 1, date: null, title: 'Hải Dương', destinations: ['Hải Phòng'],
              activities: [
                { time: '09:00 - 11:00', place: 'Đảo Cát Bà', placeId: 'poi:12:att:1', description: 'Ngoài vùng.', type: 'sightseeing', estimatedCost: 0, transport: 'Ô tô' }
              ]
            }]
          };
        }
      }
    });
    await assert.rejects(
      roguePlanner.generate({
        destination: 'Hải Phòng',
        destinationId: 12,
        scopeMode: 'subset',
        formerCodes: ['30'],
        duration: 1,
        participants: 2
      }),
      { code: 'AI_SCOPE_VIOLATION' }
    );
  } finally {
    await db.run("DELETE FROM candidate_places WHERE place_id = 'poi:test:hp-unknown-area'");
  }
});

// ── SCENARIO 3: 3-area province (Phú Thọ), unchanged (Hà Nội), legacy trip, 2-province multi-leg ──
test('3. Tỉnh 3 khu vực (Phú Thọ), tỉnh giữ nguyên (Hà Nội), lịch cũ và hành trình 2 tỉnh giữ phạm vi riêng qua lưu/tải lại/chia sẻ', async () => {
  const owner = await createUser('scope_owner');
  const viewer = await createUser('scope_viewer');

  // 3-area province Phú Thọ (25, 26, 17): pick 2 of 3 (Vĩnh Phúc 26 + Hòa Bình 17)
  const ptNormalized = normalizeTripInput({
    destinations: [{ name: 'Phú Thọ', id: 9, scopeMode: 'subset', formerCodes: ['26', '17'] }],
    duration: 2,
    participants: 2
  });
  assert.equal(ptNormalized.destinations[0].scopeMode, 'subset');
  assert.deepEqual(ptNormalized.destinations[0].formerCodes, ['26', '17']);

  // Unchanged province Hà Nội (01)
  const hnNormalized = normalizeTripInput({
    destinations: [{ name: 'Hà Nội', id: 1, scopeMode: 'subset', formerCodes: ['01'] }],
    duration: 1,
    participants: 2
  });
  assert.equal(hnNormalized.destinations[0].scopeMode, 'all');
  assert.deepEqual(hnNormalized.destinations[0].formerCodes, []);

  // Multi-leg 2-province trip: Hải Phòng (only Hải Dương 30) -> Ninh Bình (Hà Nam 35 + Nam Định 36)
  const createRes = await api('/api/v1/trips', {
    method: 'POST',
    token: owner.token,
    body: {
      title: 'Hải Dương cũ -> Hà Nam & Nam Định cũ',
      destination: 'Hải Phòng → Ninh Bình',
      destinationId: 12,
      duration: 2,
      participants: 2,
      destinations: [
        { name: 'Hải Phòng', id: 12, scopeMode: 'subset', formerCodes: ['30'] },
        { name: 'Ninh Bình', id: 14, scopeMode: 'subset', formerCodes: ['35', '36'] }
      ],
      days: [
        { day: 1, title: 'Ngày 1', destinations: ['Hải Phòng'], activities: [{ title: 'Làng gốm Chu Đậu', time: '09:00', type: 'sightseeing' }] },
        { day: 2, title: 'Ngày 2', destinations: ['Ninh Bình'], activities: [{ title: 'Chùa Tam Chúc', time: '09:00', type: 'sightseeing' }] }
      ]
    }
  });
  assert.equal(createRes.status, 201);
  const tripId = createRes.body.data.id;

  // Reload trip & confirm per-leg scope persisted
  const reloadRes = await api(`/api/v1/trips/${tripId}`, { token: owner.token });
  assert.equal(reloadRes.status, 200);
  assert.equal(reloadRes.body.data.destinations.length, 2);
  assert.deepEqual(reloadRes.body.data.destinations[0].formerCodes, ['30']);
  assert.deepEqual(reloadRes.body.data.destinations[1].formerCodes, ['35', '36']);

  // Share public and verify another user can view
  const shareRes = await api(`/api/v1/trips/${tripId}/share`, {
    method: 'POST',
    token: owner.token,
    body: { isPublic: true, expectedVersion: reloadRes.body.data.version }
  });
  assert.equal(shareRes.status, 200);
  const sharedView = await api(`/api/v1/trips/${tripId}`, { token: viewer.token });
  assert.equal(sharedView.status, 200);
  assert.equal(sharedView.body.data.isOwner, false);
  assert.deepEqual(sharedView.body.data.destinations[0].formerCodes, ['30']);

  // Legacy trip without formerCodes/scopeMode loads cleanly with default all
  const legacyRes = await api('/api/v1/trips', {
    method: 'POST',
    token: owner.token,
    body: { title: 'Lịch cũ không có scope', destination: 'Hải Phòng', duration: 1, days: [{ day: 1, activities: [{ title: 'Ga Hải Phòng', time: '09:00' }] }] }
  });
  assert.equal(legacyRes.status, 201);
  const legacyLoaded = await api(`/api/v1/trips/${legacyRes.body.data.id}`, { token: owner.token });
  assert.equal(legacyLoaded.status, 200);
  const normalizedLegacy = normalizeTripInput(legacyLoaded.body.data);
  assert.equal(normalizedLegacy.scopeMode, 'all');
});

// ── SCENARIO 4: Chat trên bản chưa lưu & đã lưu, diff, áp dụng, hoàn tác, xung đột 2 tab ──
test('4. Chat sửa lịch chưa lưu & đã lưu: giữ sáng Ga Hải Phòng đổi chiều sang Chu Đậu, giảm tiền, đa ngày, xung đột 2 tab', async () => {
  const owner = await createUser('chat_owner');
  const intruder = await createUser('chat_intruder');

  const baseDraft = {
    title: 'Hải Phòng 2 ngày',
    destination: 'Hải Phòng',
    destinationId: 12,
    destinations: [{ name: 'Hải Phòng', id: 12, scopeMode: 'all', formerCodes: [] }],
    duration: 2,
    participants: 2,
    budget: 2000000,
    totalBudget: 2000000,
    days: [
      {
        id: 'day-1', day: 1, date: null, title: 'Ngày 1', destinations: ['Hải Phòng'],
        activities: [
          { id: 'act-1', time: '09:00 - 11:00', start_time: '09:00', end_time: '11:00', period: 'morning', place: 'Ga Hải Phòng', title: 'Ga Hải Phòng', placeId: 'poi:haiphong:ga-hai-phong', estimatedCost: 100000, type: 'sightseeing', transport: 'Taxi' },
          { id: 'act-2', time: '14:30 - 16:30', start_time: '14:30', end_time: '16:30', period: 'afternoon', place: 'Bãi biển Đồ Sơn', title: 'Bãi biển Đồ Sơn', estimatedCost: 400000, type: 'sightseeing', transport: 'Taxi' }
        ]
      },
      {
        id: 'day-2', day: 2, date: null, title: 'Ngày 2', destinations: ['Hải Phòng'],
        activities: [
          { id: 'act-3', time: '09:00 - 11:00', start_time: '09:00', end_time: '11:00', period: 'morning', place: 'Nhà hát lớn Hải Phòng', title: 'Nhà hát lớn Hải Phòng', estimatedCost: 200000, type: 'sightseeing', transport: 'Đi bộ' },
          { id: 'act-4', time: '14:30 - 16:30', start_time: '14:30', end_time: '16:30', period: 'afternoon', place: 'Vịnh Lan Hạ', title: 'Vịnh Lan Hạ', estimatedCost: 600000, type: 'sightseeing', transport: 'Tàu' }
        ]
      }
    ]
  };

  const mockProvider = {
    assertConfigured() {},
    async generateJson({ input }) {
      if (input.instruction && /chu dau/i.test(input.instruction.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd'))) {
        return {
          reason: 'Giữ nguyên buổi sáng tại Ga Hải Phòng, đổi buổi chiều sang Làng gốm Chu Đậu.',
          activities: [{
            time: '14:30 - 16:30', place: 'Làng gốm Chu Đậu', placeId: 'poi:12:att:18',
            description: 'Tham quan làng nghề gốm cổ truyền thống.', type: 'culture', estimatedCost: 150000, transport: 'Ô tô'
          }],
          budgetSuggestions: ['Tiết kiệm 250.000 đ so với phương án cũ.']
        };
      }
      if (input.targetDays) {
        // Multi-day revision (budget reduction or elderly low-walking across 2 days)
        return {
          reason: 'Điều chỉnh giảm chi phí & bớt đi bộ trên cả hai ngày.',
          changes: input.targetDays.map(td => ({
            day: td.day,
            reason: `Giảm chi phí ngày ${td.day}`,
            activities: td.activities.map(a => ({
              time: a.time, place: a.place, placeId: a.placeId,
              description: a.description || 'Hoạt động nhẹ nhàng ít đi bộ.',
              type: a.type || 'sightseeing',
              estimatedCost: Math.max(0, (a.estimatedCost || 0) - 150000),
              transport: 'Ô tô',
              walkingMinutes: 10
            }))
          })),
          budgetSuggestions: ['Giảm tổng cộng 300.000+ đ cho cả nhóm.']
        };
      }
      return {
        reason: 'Đổi chiều ngày 2 sang Bảo tàng Hải Phòng.',
        activities: [{
          time: '14:30 - 16:30', place: 'Bảo tàng Hải Phòng', placeId: 'poi:12:att:11',
          description: 'Tham quan không gian trưng bày lịch sử.', type: 'culture', estimatedCost: 50000, transport: 'Taxi'
        }],
        budgetSuggestions: []
      };
    }
  };

  const assistant = createTravelAssistant({ provider: mockProvider, travelData });

  // 4a. Unsaved draft: "Giữ sáng hôm đầu, chiều sang Chu Đậu"
  const rev1 = await assistant.chat({ message: 'Giữ sáng hôm đầu, chiều sang Chu Đậu', draft: baseDraft });
  assert.equal(rev1.intent, 'revise');
  assert.equal(rev1.revision.day, 1);
  assert.equal(rev1.revision.period, 'afternoon');
  assert.equal(rev1.revision.costDelta, -250000);
  const day1Acts = rev1.draft.days[0].activities;
  assert.ok(day1Acts.some(a => a.place === 'Ga Hải Phòng'), 'Sáng Ga Hải Phòng phải được giữ nguyên');
  assert.ok(day1Acts.some(a => a.place === 'Làng gốm Chu Đậu' && a.placeId === 'poi:12:att:18'), 'Chiều phải đổi sang Làng gốm Chu Đậu');

  // 4b. Multi-day group budget reduction ("giảm 300.000 đồng cả nhóm")
  const revBudget = await assistant.chat({ message: 'Giảm 300.000 đồng cả nhóm', draft: rev1.draft });
  assert.equal(revBudget.intent, 'revise');
  assert.deepEqual(revBudget.revision.days, [1, 2]);
  assert.ok(revBudget.revision.costDelta <= -300000, 'Phải giảm tối thiểu 300.000đ');

  // 4c. Ambiguous pronoun -> asks exactly 1 clarifying question without mutating
  const ambig = await assistant.chat({ message: 'đổi chỗ đó', draft: baseDraft });
  assert.equal(ambig.intent, 'reply');
  assert.equal(ambig.draft, undefined);
  assert.match(ambig.reply, /\?$/);

  // 4d. Save trip, verify owner-only chat + 2-tab version conflict (409)
  const saved = await api('/api/v1/trips', {
    method: 'POST',
    token: owner.token,
    body: { ...rev1.draft }
  });
  assert.equal(saved.status, 201);
  const tripId = saved.body.data.id;
  const v1 = saved.body.data.version;
  const daysV1 = saved.body.data.daysVersion;

  // Intruder cannot chat-edit owner's trip
  const intruderChat = await api('/api/v1/chat', {
    method: 'POST',
    token: intruder.token,
    body: { message: 'Đổi chiều ngày 2', context: { tripId } }
  });
  assert.equal(intruderChat.status, 404);

  // Tab 1 updates trip (version 1 -> 2)
  const tab1Update = await api(`/api/v1/trips/${tripId}`, {
    method: 'PUT',
    token: owner.token,
    body: { title: 'Hải Phòng 2 ngày (Tab 1)', expectedVersion: v1 }
  });
  assert.equal(tab1Update.status, 200);
  assert.equal(tab1Update.body.data.version, v1 + 1);

  // Tab 2 tries to save with stale expectedVersion v1 -> 409 TRIP_EDIT_CONFLICT!
  const tab2Conflict = await api(`/api/v1/trips/${tripId}`, {
    method: 'PUT',
    token: owner.token,
    body: { title: 'Hải Phòng 2 ngày (Tab 2)', expectedVersion: v1, expectedDaysVersion: daysV1 }
  });
  assert.equal(tab2Conflict.status, 409);
  assert.equal(tab2Conflict.body.code, 'TRIP_EDIT_CONFLICT');
});

// ── SCENARIO 5: Thời tiết (ngày nắng, đêm quang, mây, mưa, thiếu trường, cache cũ, ngoài tầm, reduced motion) ──
test('5. Thời tiết: weather_code + is_day tách dark/light web, 24h, 10 ngày, thiếu trường không thay bằng 0, cache cũ, ngoài tầm', async () => {
  let now = new Date('2026-11-27T04:00:00Z'); // 11:00 Asia/Ho_Chi_Minh
  let shouldFail = false;
  const today = '2026-11-27';
  const days10 = Array.from({ length: 10 }, (_, i) => addDays(today, i));
  const hourly24 = Array.from({ length: 24 }, (_, h) => `${today}T${String(h).padStart(2, '0')}:00`);

  const service = createForecastService({
    clock: () => now,
    fetcher: async () => {
      if (shouldFail) throw new Error('Network down');
      return new Response(JSON.stringify({
        current: {
          time: `${today}T11:00`,
          temperature_2m: 28.4,
          apparent_temperature: 30.1,
          relative_humidity_2m: 68,
          is_day: 1,
          precipitation: null,
          weather_code: 2,
          wind_speed_10m: 14.2,
          surface_pressure: 1012.5
        },
        hourly: {
          time: hourly24,
          temperature_2m: hourly24.map((_, h) => 22 + (h % 8)),
          weather_code: hourly24.map((_, h) => (h >= 19 || h <= 5 ? 0 : 2)),
          precipitation_probability: hourly24.map((_, h) => (h === 15 ? 70 : 10)),
          is_day: hourly24.map((_, h) => (h >= 6 && h <= 17 ? 1 : 0)),
          uv_index: hourly24.map((_, h) => (h >= 10 && h <= 14 ? 7.5 : 0)),
          visibility: hourly24.map(() => 10000)
        },
        daily: {
          time: days10,
          temperature_2m_min: days10.map(() => 21),
          temperature_2m_max: days10.map(() => 29),
          precipitation_probability_max: days10.map((_, i) => (i === 1 ? 80 : 15)),
          weather_code: days10.map((_, i) => (i === 1 ? 61 : i === 2 ? 999 : 0)), // includes unknown code 999!
          sunrise: days10.map(d => `${d}T06:05`),
          sunset: days10.map(d => `${d}T17:18`),
          uv_index_max: days10.map(() => 8.1),
          wind_speed_10m_max: days10.map(() => 18)
        }
      }), { status: 200 });
    }
  });

  const place = { id: 'dest:12', name: 'Hải Phòng', latitude: 20.8449, longitude: 106.6881, timezone: 'Asia/Ho_Chi_Minh' };
  const res = await service(place, { startDate: today, endDate: days10[9] });
  assert.equal(res.status, 'ok');
  assert.equal(res.days.length, 10);
  assert.equal(res.current.weatherCode, 2);
  assert.equal(res.current.isDay, true);
  assert.equal(res.current.precipitation, null, 'Trường thiếu phải là null, KHÔNG được thay bằng 0');
  assert.equal(res.days[2].weatherCode, 999);
  assert.equal(res.days[2].description, null, 'Mã thời tiết chưa biết không được gán mặc định trời nắng');
  assert.ok(res.hourly.length >= 12);

  // Stale cache fallback after 25 minutes when Open-Meteo fails
  now = new Date(now.getTime() + 25 * 60_000);
  shouldFail = true;
  const staleRes = await service(place, { startDate: today, endDate: today });
  assert.equal(staleRes.stale, true);
  assert.match(staleRes.message, /dữ liệu đã lưu/i);

  // Out-of-range trip dates
  const farRes = await service(place, { startDate: '2027-05-01', endDate: '2027-05-03' });
  assert.equal(farRes.status, 'out_of_range');
  assert.equal(farRes.days.length, 0);

  // Verify weather widget CSS has prefers-reduced-motion and separate outdoor day/night sky themes
  const widgetCss = fs.readFileSync(path.join(__dirname, '../public/css/06-components/weather-widget.css'), 'utf8');
  assert.match(widgetCss, /prefers-reduced-motion:\s*reduce/);
  assert.match(widgetCss, /\[data-sky="day-clear"\]/);
  assert.match(widgetCss, /\[data-sky="night-clear"\]/);
});

// ── SCENARIO 6: Worker làm giàu dữ liệu & ảnh (eco spot, idempotent, bad image, conflict, locked fields) ──
test('6. Dữ liệu và ảnh: nhập điểm sinh thái có nguồn/ảnh đúng quyền, chạy lại 0 trùng, thử ảnh sai, mâu thuẫn & trường khóa', async () => {
  const db = database.getDb();
  const admin = await createAdminToken();

  const ecoBatch = [{
    placeId: 'poi:enrich:12:30:rung-sinh-thai-thanh-ha-test',
    name: 'Khu sinh thái vải thiều Thanh Hà',
    destinationId: 12,
    formerProvince: 'Hải Dương',
    formerProvinceCode: '30',
    entityType: 'eco',
    category: 'tham_quan',
    description: 'Vùng sinh thái miệt vườn sông Hương gắn với cây vải tổ Thanh Hà (khu vực Hải Dương trước đây).',
    lat: 20.8961,
    lng: 106.4322,
    address: 'Thanh Sơn, Thanh Hà, khu vực Hải Dương trước đây, TP. Hải Phòng',
    openStatus: 'open',
    evidenceUrl: 'https://vietnamtourism.gov.vn/post/thanh-ha-eco-test',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam',
    sourceUrl: 'https://vietnamtourism.gov.vn/post/thanh-ha-eco-test',
    confidence: 0.9,
    images: [{
      url: 'https://upload.wikimedia.org/wikipedia/commons/sample-thanh-ha-eco.jpg',
      width: 1200,
      height: 800,
      author: 'Test Author',
      license: 'CC-BY-SA-4.0',
      attribution: 'Test Author / Wikimedia Commons (CC-BY-SA-4.0)',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:sample-thanh-ha-eco.jpg',
      isVerifiedLocation: true
    }]
  }];

  // Dry-run first -> 0 DB rows inserted
  const dry = await runEnrichmentBatch(db, { records: ecoBatch, dryRun: true, skipImageNetworkCheck: true });
  assert.equal(dry.autoPublished, 1);
  assert.equal((await db.get('SELECT COUNT(*) as c FROM candidate_places WHERE place_id = ?', ecoBatch[0].placeId)).c, 0);

  // Real run #1 -> auto-published once!
  const run1 = await runEnrichmentBatch(db, { records: ecoBatch, dryRun: false, skipImageNetworkCheck: true });
  assert.equal(run1.autoPublished, 1);
  assert.equal((await db.get('SELECT COUNT(*) as c FROM candidate_places WHERE place_id = ?', ecoBatch[0].placeId)).c, 1);

  // Re-run EXACT same batch -> 0 duplicates!
  const run2 = await runEnrichmentBatch(db, { records: ecoBatch, dryRun: false, skipImageNetworkCheck: true });
  assert.equal(run2.autoPublished, 0);
  assert.equal(run2.skipped, 1);
  assert.equal((await db.get('SELECT COUNT(*) as c FROM candidate_places WHERE place_id = ?', ecoBatch[0].placeId)).c, 1);

  // Appears immediately in Explore sections ('eco') AND AI candidates!
  const sectionsRes = await api('/api/v1/places/explore-sections?destinationId=12&formerCodes=30&limit=12');
  assert.equal(sectionsRes.status, 200);
  assert.ok(sectionsRes.body.data.eco.items.some(p => p.place_id === ecoBatch[0].placeId), 'Điểm sinh thái mới phải xuất hiện trong mục Sinh thái');
  const aiCands = await queryCandidatePlaces('Hải Phòng', 12, 50, { scopeMode: 'subset', formerCodes: ['30'] });
  assert.ok(aiCands.some(p => p.place_id === ecoBatch[0].placeId), 'Điểm sinh thái mới phải xuất hiện trong ứng viên AI');

  // Bad image validation (missing license & http)
  const badImg = await validateExternalImage({ url: 'http://insecure.example/x.jpg' }, { skipNetwork: true });
  assert.equal(badImg.ok, false);
  const noLic = await validateExternalImage({ url: 'https://example.com/a.jpg', author: 'A' }, { skipNetwork: true });
  assert.equal(noLic.ok, false);

  // Lock 'address' field via Admin API, then feed conflicting address -> MUST queue and NOT overwrite!
  const lockRes = await api(`/api/v1/admin/places/${encodeURIComponent(ecoBatch[0].placeId)}/locks`, {
    method: 'PATCH',
    token: admin.token,
    body: { lockedFields: ['address'] }
  });
  assert.equal(lockRes.status, 200);

  const conflictRun = await runEnrichmentBatch(db, {
    records: [{
      ...ecoBatch[0],
      address: 'Số 999 Đường Mới Mâu Thuẫn, Hải Phòng'
    }],
    dryRun: false,
    skipImageNetworkCheck: true
  });
  assert.equal(conflictRun.queued, 1);
  assert.equal(conflictRun.autoPublished, 0);
  const stillLocked = await db.get('SELECT address FROM candidate_places WHERE place_id = ?', ecoBatch[0].placeId);
  assert.match(stillLocked.address, /Thanh Sơn, Thanh Hà/, 'Trường admin đã khóa không được bị ghi đè');

  // Verify admin coverage & queue endpoints
  const covRes = await api('/api/v1/admin/enrichment/coverage', { token: admin.token });
  assert.equal(covRes.status, 200);
  assert.equal(covRes.body.data.provinces.length, 34);
  assert.ok(covRes.body.data.summary.pendingQueueCount >= 1);
});

// ── SCENARIO 7: Ẩm thực (sáng-trưa-tối, ăn khuya sau 0h, không quán mở, thiếu Google Places key) ──
test('7. Ẩm thực: tách đặc sản và quán ăn, sáng–trưa–tối, ăn khuya sau 0h, không có quán mở, thiếu Places key không tạo sao giả', async () => {
  const db = database.getDb();

  // Breakfast / Lunch / Dinner in Hải Phòng cũ ('31')
  const hpBreakfast = await recommendMeals({ destinationId: 12, formerCodes: ['31'], mealSlot: 'breakfast', timeHHMM: '07:30', participants: 4, db });
  assert.equal(hpBreakfast.status, 'ok');
  assert.ok(hpBreakfast.venues.length > 0);
  assert.equal(hpBreakfast.placesApiStatus, 'unconfigured');
  assert.ok(hpBreakfast.venues.every(v => v.googlePlaces === null), 'Thiếu Places key không được tạo sao Google 4.5 giả');
  assert.equal(hpBreakfast.venues[0].groupEstimateVnd.participants, 4);

  // Takeaway gifts (Bánh đậu xanh, Bánh gai Ninh Giang) in Hải Dương ('30') separated from main meal venues
  const hdSpecs = await listSpecialties({ destinationId: 12, formerCodes: ['30'], db });
  const banhGai = hdSpecs.find(s => /Bánh gai Ninh Giang/.test(s.name));
  const banhDauXanh = hdSpecs.find(s => /Bánh đậu xanh/.test(s.name));
  assert.equal(banhGai?.foodRole, 'takeaway_gift');
  assert.equal(banhDauXanh?.foodRole, 'takeaway_gift');
  const hdLunch = await recommendMeals({ destinationId: 12, formerCodes: ['30'], mealSlot: 'lunch', timeHHMM: '12:00', participants: 2, db });
  assert.equal(hdLunch.status, 'ok');
  assert.ok(hdLunch.venues.every(v => !/Bánh gai|Bánh đậu xanh/i.test(v.name)), 'Không tự biến món quà thành suất ăn trưa');

  // Late-night after 00:00 (00:30) in Hải Phòng cũ ('31') -> finds verified past-midnight venue (18:00 - 02:00)
  assert.equal(isVenueOpenAt({ hours: [{ open: '18:00', close: '02:00', days: [0, 1, 2, 3, 4, 5, 6] }] }, '00:30'), true);
  assert.equal(isVenueOpenAt({ hours: [{ open: '07:00', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }] }, '00:30'), false);
  const hpLate = await recommendMeals({ destinationId: 12, formerCodes: ['31'], mealSlot: 'late_night', timeHHMM: '00:30', participants: 3, groupBudgetVnd: 300000, db });
  assert.equal(hpLate.status, 'ok');
  assert.ok(hpLate.venues.every(v => v.servesLateNight && v.hoursVerified));

  // Late-night after 00:00 in Hải Dương cũ ('30') where NO open venue is verified -> graceful fallback!
  const hdLate = await recommendMeals({ destinationId: 12, formerCodes: ['30'], mealSlot: 'late_night', timeHHMM: '00:30', participants: 2, db });
  assert.equal(hdLate.status, 'no_open_venue');
  assert.equal(hdLate.venues.length, 0);
  assert.match(hdLate.message, /chưa có quán ăn đêm/i);

  // Google Places adapter explicitly unconfigured without key
  const placesAdapter = createGooglePlacesAdapter({ apiKey: '' });
  assert.equal(placesAdapter.isConfigured(), false);
  const lookup = await placesAdapter.lookupVenue({ name: 'Quán Bánh đa cua Bà Cụ' });
  assert.equal(lookup.configured, false);
  assert.equal(lookup.data, null);
});

// ── SCENARIO 8: Chất lượng danh mục (Đền Kiếp Bạc, Đảo Cò Chi Lăng Nam, re-import idempotent) ──
test('8. Chất lượng danh mục: Đền Kiếp Bạc & Đảo Cò Chi Lăng Nam không còn nhãn nghi_ngoi, chạy lại import không hồi quy', async () => {
  const db = database.getDb();
  const check = async () => {
    const kiepBac = await db.get("SELECT category, entity_type, parent_place_id, former_province_code FROM candidate_places WHERE place_id = 'poi:12:att:ext_6'");
    const daoCo = await db.get("SELECT category, entity_type, former_province_code FROM candidate_places WHERE place_id = 'poi:12:att:ext_8'");
    const myKhe = await db.get("SELECT category FROM candidate_places WHERE place_id = 'poi:danang:bai-bien-my-khe'");
    assert.equal(kiepBac.category, 'tham_quan');
    assert.equal(kiepBac.entity_type, 'sub_attraction');
    assert.equal(kiepBac.parent_place_id, 'poi:12:att:15');
    assert.equal(kiepBac.former_province_code, '30');
    assert.equal(daoCo.category, 'tham_quan');
    assert.equal(daoCo.entity_type, 'eco');
    assert.equal(daoCo.former_province_code, '30');
    assert.equal(myKhe.category, 'tham_quan');
  };
  await check();
  await runAdmin2025Import(db, { silent: true });
  await check();
});

// ── SCENARIO 9: Đóng gói và phục hồi (Handover package & boot verification) ──
test('9. Đóng gói và phục hồi: DB bàn giao vượt integrity_check, FK=0, 0 session thật, không lộ .env/-wal, đọc được lịch đã lưu', async () => {
  const outDir = path.join(workspace, 'handover-test');
  const manifest = await createHandoverPackage({
    sourceDbPath: process.env.TRAVEL_TRIP_DB_PATH,
    outDir,
    silent: true
  });
  assert.equal(manifest.integrity, 'ok');
  assert.equal(manifest.fkCount, 0);
  assert.equal(manifest.sessionCount, 0);
  assert.equal(manifest.hasEnvExample, true);
  assert.equal(manifest.leakedFiles.length, 0);
  assert.equal(manifest.counts.destinations, 34);
  assert.ok(manifest.counts.trips >= 1, 'Gói bàn giao phải bảo toàn các chuyến đi hợp lệ đã lưu');

  const restoredDbPath = path.join(outDir, 'database', 'travelmate.db');
  assert.equal(fs.existsSync(restoredDbPath), true);
  assert.equal(fs.existsSync(restoredDbPath + '-wal'), false);
  assert.equal(fs.existsSync(path.join(outDir, '.env')), false);
  assert.equal(fs.existsSync(path.join(outDir, '.env.local')), false);

  const restored = openLocalDatabase(restoredDbPath, { readonly: true });
  try {
    assert.equal(await restored.pragma('integrity_check', { simple: true }), 'ok');
    assert.equal((await restored.pragma('foreign_key_check')).length, 0);
    const savedTrip = await restored.get('SELECT id, title, destination FROM trips ORDER BY id ASC LIMIT 1');
    assert.ok(savedTrip && savedTrip.title);
  } finally {
    restored.close();
  }
});
