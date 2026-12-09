'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { randomUUID } = require('node:crypto');
const Database = require('better-sqlite3');

const { createGooglePlacesAdapter } = require('../backend/services/google-places.adapter');
const { buildGoogleMapsDirectionsUrl } = require('../backend/services/place-location.service');
const { lookupHybridRestaurants } = require('../backend/services/culinary.service');
const { isOpenDuringSlot, validateAndRepairSchedule } = require('../backend/services/itinerary-rules.service');
const { createItineraryService } = require('../backend/services/itinerary.service');
const { createTravelAssistant } = require('../backend/services/travel-assistant.service');
const { PROMPT_VERSION, classifyChatIntent } = require('../backend/services/ai-prompts');

function geminiJsonResponse(payload) {
  return Response.json({
    candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(payload) }] } }],
    usageMetadata: { candidatesTokenCount: 250, thoughtsTokenCount: 0 }
  });
}

test('Giai đoạn 0 & 4.2: DB sạch chuẩn v2.0 (0 bản ghi :cui: giả, >=60 quán thật, bảo toàn dữ liệu lõi) & Client State Versioning v2.0-fresh', () => {
  assert.equal(PROMPT_VERSION, '2.0.0');

  const dbPath = path.join(__dirname, '..', 'database', 'travelmate.db');
  const db = new Database(dbPath, { readonly: true, fileMustExist: true });
  try {
    const integrity = db.pragma('integrity_check', { simple: true });
    assert.equal(integrity, 'ok');

    const fakeCui = db.prepare("SELECT COUNT(*) AS c FROM candidate_places WHERE place_id LIKE '%:cui:%'").get().c;
    assert.equal(fakeCui, 0, 'Phải xóa sạch 100% bản ghi món ăn giả quán ăn (:cui:) khỏi candidate_places');

    const activeVenues = db.prepare('SELECT COUNT(*) AS c FROM dining_venues WHERE is_active = 1').get().c;
    assert.ok(activeVenues >= 60, `Phải có >= 60 quán ăn thật đã xác minh trong dining_venues (hiện có ${activeVenues})`);

    const destinations = db.prepare('SELECT COUNT(*) AS c FROM destinations').get().c;
    const users = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
    const community = db.prepare('SELECT COUNT(*) AS c FROM community_trips').get().c;
    assert.equal(destinations, 34, 'Bảo toàn đủ 34 tỉnh thành');
    assert.ok(users >= 1, 'Bảo toàn bảng users');
    assert.ok(community >= 1, 'Bảo toàn bài viết cộng đồng');
  } finally {
    db.close();
  }

  // Verify Client State Versioning v2.0-fresh purges stale v1 AI keys while preserving auth token/user
  function makeStorage(initial = {}) {
    const map = new Map(Object.entries(initial));
    return {
      map,
      get length() { return map.size; },
      key(i) { return [...map.keys()][i] ?? null; },
      getItem(k) { return map.has(k) ? map.get(k) : null; },
      setItem(k, v) { map.set(k, String(v)); },
      removeItem(k) { map.delete(k); },
      clear() { map.clear(); }
    };
  }
  const local = makeStorage({
    'travelmate_token': 'keep-auth-token',
    'travelmate_user': '{"id":1,"name":"Keep User"}',
    'travel-trip:floating-assistant:1': '{"messages":[{"role":"assistant","content":"old v1"}]}',
    'travel-trip:planner-chat:1:trip:9': '{"messages":[{"role":"user","content":"old trip chat"}]}',
    'travel-trip:planner:1:draft': '{"old":true}',
    'travelmate_quick_draft': '{"old":true}'
  });
  const session = makeStorage({
    'travel-trip:planner-form:1': '{"oldForm":true}',
    'travel-trip:inline-chat-pending': '{"oldPending":true}'
  });
  const apiCode = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'api.js'), 'utf8');
  const ctx = {
    window: {},
    document: {},
    localStorage: local,
    sessionStorage: session,
    location: { pathname: '/planner.html', search: '', hash: '', href: 'http://localhost:3000/planner.html' },
    fetch: async () => ({ ok: true, json: async () => ({}) }),
    URLSearchParams,
    console
  };
  ctx.globalThis = ctx;
  vm.runInNewContext(apiCode, ctx);

  assert.equal(local.getItem('travel-trip:ai-state-version'), 'v2.0-fresh');
  assert.equal(local.getItem('travelmate_token'), 'keep-auth-token', 'Phải giữ nguyên phiên đăng nhập');
  assert.equal(local.getItem('travel-trip:floating-assistant:1'), null, 'Phải xóa lịch sử chat nổi v1 cũ');
  assert.equal(local.getItem('travel-trip:planner-chat:1:trip:9'), null, 'Phải xóa lịch sử chat planner v1 cũ');
  assert.equal(local.getItem('travelmate_quick_draft'), null);
  assert.equal(session.getItem('travel-trip:planner-form:1'), null, 'Phải xóa form planner cũ trong sessionStorage');
});

test('Giai đoạn 1: Tự sửa chồng giờ nhẹ không văng 502 + 1-step Guided Self-Repair tự sửa lỗi thiếu điểm mustVisit', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'traveltrip-v2-p1-'));
  const dbFile = path.join(tmpDir, 'test.db');
  const prevDbPath = process.env.TRAVEL_TRIP_DB_PATH;
  const source = new Database(path.join(__dirname, '..', 'database', 'travelmate.db'), { readonly: true });
  try { await source.backup(dbFile); } finally { source.close(); }

  const dbModule = require('../database/db');
  try {
    dbModule.close();
    process.env.TRAVEL_TRIP_DB_PATH = dbFile;
    dbModule.getDb();

    let callCount = 0;
    const repairPrompts = [];
    const service = createItineraryService({
      provider: {
        async generateJson({ system, input }) {
          callCount += 1;
          if (callCount === 1) {
            // Attempt 1 intentionally omits mustVisit "Cầu Rồng" AND has minor overlap + past-midnight slot
            return {
              summary: 'Đà Nẵng 2 ngày.',
              assumptions: [],
              budgetSuggestions: [],
              days: [
                {
                  day: 1,
                  date: input.dates[0],
                  title: 'Ngày 1 Đà Nẵng',
                  destinations: ['Đà Nẵng'],
                  activities: [
                    { time: '08:30 - 11:30', place: 'Bãi biển Mỹ Khê', description: 'Tắm biển.', type: 'sightseeing', estimatedCost: 0, transport: 'Ô tô / Taxi' },
                    // Minor overlap (11:15 < 11:30) — must NOT crash 502!
                    { time: '11:15 - 12:30', place: 'Đặc sản Bánh tráng thịt heo Trần', description: 'Ăn trưa.', type: 'food', estimatedCost: 150000, transport: 'Ô tô / Taxi' }
                  ]
                },
                {
                  day: 2,
                  date: input.dates[1],
                  title: 'Ngày 2 Đà Nẵng',
                  destinations: ['Đà Nẵng'],
                  activities: [
                    { time: '09:00 - 11:30', place: 'Ngũ Hành Sơn', description: 'Tham quan.', type: 'sightseeing', estimatedCost: 40000, transport: 'Ô tô / Taxi' },
                    // Past-midnight slot — must NOT crash 502!
                    { time: '22:30 - 00:30', place: 'Chợ đêm Sơn Trà', description: 'Dạo chợ đêm.', type: 'sightseeing', estimatedCost: 100000, transport: 'Ô tô / Taxi' }
                  ]
                }
              ]
            };
          }
          // Attempt 2: Guided Self-Repair receives specific constraint failure and adds Cầu Rồng!
          repairPrompts.push({ system, selfRepairError: input.self_repair_feedback?.validation_error });
          return {
            summary: 'Đà Nẵng 2 ngày có Cầu Rồng.',
            assumptions: [],
            budgetSuggestions: [],
            days: [
              {
                day: 1,
                date: input.dates[0],
                title: 'Ngày 1 Đà Nẵng',
                destinations: ['Đà Nẵng'],
                activities: [
                  { time: '08:30 - 11:30', place: 'Bãi biển Mỹ Khê', description: 'Tắm biển.', type: 'sightseeing', estimatedCost: 0, transport: 'Ô tô / Taxi' },
                  { time: '11:15 - 12:30', place: 'Đặc sản Bánh tráng thịt heo Trần', description: 'Ăn trưa.', type: 'food', estimatedCost: 150000, transport: 'Ô tô / Taxi' },
                  { time: '20:00 - 21:00', place: 'Cầu Rồng', description: 'Ngắm Cầu Rồng.', type: 'sightseeing', estimatedCost: 0, transport: 'Ô tô / Taxi' }
                ]
              },
              {
                day: 2,
                date: input.dates[1],
                title: 'Ngày 2 Đà Nẵng',
                destinations: ['Đà Nẵng'],
                activities: [
                  { time: '09:00 - 11:30', place: 'Ngũ Hành Sơn', description: 'Tham quan.', type: 'sightseeing', estimatedCost: 40000, transport: 'Ô tô / Taxi' },
                  { time: '22:30 - 00:30', place: 'Chợ đêm Sơn Trà', description: 'Dạo chợ đêm.', type: 'sightseeing', estimatedCost: 100000, transport: 'Ô tô / Taxi' }
                ]
              }
            ]
          };
        }
      }
    });

    const plan = await service.generate({
      startingLocation: 'Hà Nội',
      destinations: [{ name: 'Đà Nẵng' }],
      startDate: '2026-12-15',
      endDate: '2026-12-16',
      participants: 2,
      mustVisit: ['Cầu Rồng'],
      transportMode: 'plane'
    });

    assert.equal(callCount, 2, '1-step Guided Self-Repair phải tự gọi đúng 1 lượt sửa khi thiếu mustVisit');
    assert.match(repairPrompts[0].selfRepairError, /Cầu Rồng/);
    assert.equal(plan.days.length, 2);
    // Verify minor overlap on Day 1 was repaired cleanly
    const d1Acts = plan.days[0].activities;
    for (let i = 1; i < d1Acts.length; i++) {
      assert.ok(d1Acts[i].start_time >= d1Acts[i - 1].end_time, `Không còn chồng giờ: ${d1Acts[i - 1].end_time} -> ${d1Acts[i].start_time}`);
    }
  } finally {
    dbModule.close();
    if (prevDbPath === undefined) delete process.env.TRAVEL_TRIP_DB_PATH;
    else process.env.TRAVEL_TRIP_DB_PATH = prevDbPath;
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
  }
});

test('Giai đoạn 2: 1 điểm đến linh hoạt (6 phong cách UI sống 100%, tách Máy bay vs Ô tô nội thành, 0 lặp quán ăn, chặn nhảy ngược 61,5 km Cổng Trời Đông Giang)', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'traveltrip-v2-p2a-'));
  const dbFile = path.join(tmpDir, 'test.db');
  const prevDbPath = process.env.TRAVEL_TRIP_DB_PATH;
  const source = new Database(path.join(__dirname, '..', 'database', 'travelmate.db'), { readonly: true });
  try { await source.backup(dbFile); } finally { source.close(); }

  const dbModule = require('../database/db');
  try {
    dbModule.close();
    process.env.TRAVEL_TRIP_DB_PATH = dbFile;
    dbModule.getDb();

    const capturedInputs = [];
    const service = createItineraryService({
      provider: {
        async generateJson({ input }) {
          capturedInputs.push(input);
          // Deliberately simulate ALL worst bugs from Test 1 & Test 2:
          // - 4x Mì Quảng Bà Mua + generic "Nhà hàng địa phương"
          // - Intra-city transport labeled "Máy bay"
          // - 61.5 km mountain jump: Hội An -> Cổng Trời Đông Giang -> Chùa Cầu (Hội An)
          return {
            summary: 'Hà Nội - Đà Nẵng 3 ngày.',
            assumptions: [],
            budgetSuggestions: [],
            days: [
              {
                day: 1,
                date: input.dates[0],
                title: 'Ngày 1: Hà Nội - Đà Nẵng',
                destinations: ['Đà Nẵng'],
                activities: [
                  { time: '08:00 - 09:30', place: 'Bay Hà Nội - Đà Nẵng', description: 'Chuyến bay từ Hà Nội đến Đà Nẵng.', type: 'transport', estimatedCost: null, transport: 'Máy bay' },
                  { time: '10:00 - 11:30', place: 'Bán đảo Sơn Trà', description: 'Tham quan Sơn Trà.', type: 'sightseeing', estimatedCost: 0, transport: 'Máy bay' },
                  { time: '12:00 - 13:15', place: 'Mì Quảng Bà Mua', description: 'Ăn trưa.', type: 'food', estimatedCost: 60000, transport: 'Máy bay' },
                  { time: '18:30 - 19:45', place: 'Mì Quảng Bà Mua', description: 'Ăn tối hải sản.', type: 'food', estimatedCost: 120000, transport: 'Máy bay' }
                ]
              },
              {
                day: 2,
                date: input.dates[1],
                title: 'Ngày 2: Khám phá Đà Nẵng',
                destinations: ['Đà Nẵng'],
                activities: [
                  { time: '08:30 - 11:00', place: 'Ngũ Hành Sơn', description: 'Tham quan.', type: 'sightseeing', estimatedCost: 40000, transport: 'Máy bay' },
                  { time: '12:00 - 13:15', place: 'Mì Quảng Bà Mua', description: 'Ăn trưa.', type: 'food', estimatedCost: 60000, transport: 'Máy bay' },
                  { time: '18:30 - 19:45', place: 'Nhà hàng địa phương', description: 'Ăn tối đặc sản Đà Nẵng.', type: 'food', estimatedCost: 150000, transport: 'Máy bay' }
                ]
              },
              {
                day: 3,
                date: input.dates[2],
                title: 'Ngày 3: Phố cổ Hội An',
                destinations: ['Đà Nẵng'],
                activities: [
                  { time: '08:30 - 10:00', place: 'Phố cổ Hội An', description: 'Dạo phố cổ.', type: 'sightseeing', estimatedCost: 0, transport: 'Máy bay' },
                  { time: '10:15 - 11:45', place: 'Khu du lịch sinh thái Cổng Trời Đông Giang', lat: 15.915, lng: 107.771, description: 'Nhảy ngược 61,5 km lên núi Đông Giang.', type: 'sightseeing', estimatedCost: 250000, transport: 'Máy bay' },
                  { time: '12:15 - 13:30', place: 'Nhà hàng tại Hội An', description: 'Ăn trưa Hội An.', type: 'food', estimatedCost: 120000, transport: 'Máy bay' },
                  { time: '14:00 - 16:00', place: 'Chùa Cầu', description: 'Tham quan Chùa Cầu Hội An.', type: 'culture', estimatedCost: 0, transport: 'Máy bay' }
                ]
              }
            ]
          };
        }
      }
    });

    const relaxPlan = await service.generate({
      startingLocation: 'Hà Nội',
      destinations: [{ name: 'Đà Nẵng' }],
      startDate: '2026-12-20',
      endDate: '2026-12-22',
      travelStyles: ['Nghỉ dưỡng thư thái'],
      transportMode: 'plane',
      participants: 2
    });

    const deepPlan = await service.generate({
      startingLocation: 'Hà Nội',
      destinations: [{ name: 'Đà Nẵng' }],
      startDate: '2026-12-20',
      endDate: '2026-12-22',
      travelStyles: ['Khám phá chuyên sâu', 'Ẩm thực & Chợ đêm'],
      transportMode: 'car',
      participants: 4,
      budgetTier: 'Vừa phải',
      notes: 'Ưu tiên hải sản tươi'
    });

    // 1. Style blueprints differ sharply (no longer dead code!)
    assert.equal(capturedInputs[0].style_blueprint.pace, 'relaxed');
    assert.equal(capturedInputs[1].style_blueprint.pace, 'active');
    assert.ok(capturedInputs[0].style_blueprint.maxSightseeingPerDay < capturedInputs[1].style_blueprint.maxSightseeingPerDay);
    assert.ok(Array.isArray(capturedInputs[0].day_geo_clusters) && capturedInputs[0].day_geo_clusters.length >= 1 && capturedInputs[0].day_geo_clusters[0].clusters.length >= 2, 'Phải gom cụm địa lý theo tỉnh/ngày');

    // 2. Intra-city Đà Nẵng activities must NEVER be labeled "Máy bay"!
    const nonIntercity = relaxPlan.days.flatMap(d => d.activities).filter(a => !a.isIntercityTransit && !/Bay Hà Nội/i.test(a.place));
    for (const act of nonIntercity) {
      assert.notEqual(act.transport, 'Máy bay', `Hoạt động nội thành "${act.place}" không được gắn nhãn Máy bay`);
      if (act.travelNote) {
        assert.doesNotMatch(act.travelNote, /máy bay/i, `travelNote nội thành không được ghi máy bay: ${act.travelNote}`);
      }
    }

    // 3. Zero repeated restaurants & zero generic "Nhà hàng địa phương" placeholders!
    const allFoodNames = relaxPlan.days
      .flatMap(d => d.activities)
      .filter(a => a.type === 'food')
      .map(a => a.place);
    assert.ok(allFoodNames.length >= 4);
    const uniqueFoodNames = new Set(allFoodNames.map(n => n.toLowerCase()));
    assert.equal(uniqueFoodNames.size, allFoodNames.length, `Không được lặp lại quán ăn trong chuyến đi: ${allFoodNames.join(' | ')}`);
    assert.equal(allFoodNames.some(n => /^Nhà hàng (?:địa phương|tại Hội An)$/i.test(n)), false, 'Phải nâng cấp tên giả thành quán ăn thật');

    // 4. 61.5 km mountain outlier (Cổng Trời Đông Giang sandwiched between Hội An stops) removed!
    const day3Places = relaxPlan.days[2].activities.map(a => a.place);
    assert.equal(day3Places.some(p => /Đông Giang/i.test(p)), false, `Phải loại bỏ điểm nhảy ngược 61,5 km Cổng Trời Đông Giang khỏi ngày Hội An: ${day3Places.join(', ')}`);
  } finally {
    dbModule.close();
    if (prevDbPath === undefined) delete process.env.TRAVEL_TRIP_DB_PATH;
    else process.env.TRAVEL_TRIP_DB_PATH = prevDbPath;
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
  }
});

test('Giai đoạn 2: 2 điểm đến chuẩn xác (Bắc Ninh -> Hà Nội + Ninh Bình, Đà Nẵng + Huế, Hà Nội -> TP.HCM + Đà Nẵng)', async () => {
  // 1. Multi-span opening hours check: Phở Gia Truyền Bát Đàn ("06:00 - 10:00 & 18:00 - 20:30") MUST be closed at 12:00!
  assert.equal(isOpenDuringSlot('06:00 - 10:00 & 18:00 - 20:30', 12 * 60, 13 * 60 + 15).open, false, 'Phở Bát Đàn phải ĐÓNG CỬA lúc 12:00 - 13:15');
  assert.equal(isOpenDuringSlot('06:00 - 10:00 & 18:00 - 20:30', 7 * 60 + 30, 8 * 60 + 30).open, true, 'Phở Bát Đàn mở buổi sáng');
  assert.equal(isOpenDuringSlot('06:00 - 10:00 & 18:00 - 20:30', 18 * 60 + 30, 19 * 60 + 30).open, true, 'Phở Bát Đàn mở buổi tối');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'traveltrip-v2-p2b-'));
  const dbFile = path.join(tmpDir, 'test.db');
  const prevDbPath = process.env.TRAVEL_TRIP_DB_PATH;
  const source = new Database(path.join(__dirname, '..', 'database', 'travelmate.db'), { readonly: true });
  try { await source.backup(dbFile); } finally { source.close(); }

  const dbModule = require('../database/db');
  try {
    dbModule.close();
    process.env.TRAVEL_TRIP_DB_PATH = dbFile;
    const db = dbModule.getDb();

    // Case A: Bắc Ninh -> Hà Nội + Ninh Bình (3N2Đ, Ô tô)
    let capturedBnInput = null;
    const bnService = createItineraryService({
      provider: {
        async generateJson({ input }) {
          capturedBnInput = input;
          return {
            summary: 'Hà Nội - Ninh Bình 3 ngày xuất phát từ Bắc Ninh.',
            assumptions: [],
            budgetSuggestions: [],
            days: [
              {
                day: 1,
                date: input.dates[0],
                title: 'Ngày 1: Bắc Ninh -> Hà Nội',
                destinations: ['Hà Nội'],
                activities: [
                  { time: '07:30 - 08:30', place: 'Di chuyển từ Bắc Ninh đến Hà Nội', description: 'Khởi hành từ Bắc Ninh đi Hà Nội.', type: 'transport', estimatedCost: null, transport: 'Ô tô' },
                  { time: '09:00 - 11:30', place: 'Hồ Hoàn Kiếm', description: 'Dạo phố cổ.', type: 'sightseeing', estimatedCost: 0, transport: 'Ô tô' },
                  // Intentionally schedule Phở Gia Truyền Bát Đàn at 12:00 (CLOSED!)
                  { time: '12:00 - 13:15', place: 'Phở Gia Truyền Bát Đàn', description: 'Ăn trưa phở.', type: 'food', estimatedCost: 65000, transport: 'Ô tô' }
                ]
              },
              {
                day: 2,
                date: input.dates[1],
                title: 'Ngày 2: Văn Miếu - Tây Hồ',
                destinations: ['Hà Nội'],
                activities: [
                  { time: '08:30 - 11:00', place: 'Văn Miếu – Quốc Tử Giám', description: 'Tham quan.', type: 'culture', estimatedCost: 70000, transport: 'Ô tô' }
                ]
              },
              {
                day: 3,
                date: input.dates[2],
                title: 'Ngày 3: Hà Nội -> Ninh Bình',
                destinations: ['Ninh Bình'],
                activities: [
                  { time: '07:30 - 09:15', place: 'Di chuyển từ Hà Nội đi Ninh Bình', description: 'Đi cao tốc Pháp Vân - Cầu Giẽ.', type: 'transport', estimatedCost: null, transport: 'Ô tô' },
                  { time: '09:30 - 12:00', place: 'Quần thể danh thắng Tràng An', description: 'Đi thuyền Tràng An.', type: 'sightseeing', estimatedCost: 250000, transport: 'Ô tô' },
                  { time: '12:30 - 13:45', place: 'Khu ẩm thực Ninh Bình', description: 'Ăn trưa dê núi.', type: 'food', estimatedCost: 180000, transport: 'Ô tô' }
                ]
              }
            ]
          };
        }
      }
    });

    const bnPlan = await bnService.generate({
      startingLocation: 'Bắc Ninh',
      destinations: [{ name: 'Hà Nội' }, { name: 'Ninh Bình' }],
      startDate: '2026-12-10',
      endDate: '2026-12-12',
      transportMode: 'car',
      participants: 2
    });

    assert.equal(capturedBnInput.include_origin_sightseeing, false, 'Không được chiếm Ngày 1 tham quan Bắc Ninh');
    assert.notEqual(capturedBnInput.day_allocation_plan[0].province, 'Bắc Ninh');
    for (const leg of capturedBnInput.intercity_travel_estimates) {
      assert.notEqual(leg.estimatedMinutes, 15, `Chặng liên tỉnh ${leg.from} -> ${leg.to} không được dính bug 15 phút!`);
      assert.ok(leg.estimatedMinutes >= 40, `Thời gian liên tỉnh ${leg.from} -> ${leg.to} phải thực tế (${leg.estimatedMinutes} phút)`);
    }
    const day1Lunch = bnPlan.days[0].activities.find(a => a.type === 'food' && a.start_time >= '11:00' && a.start_time <= '14:00');
    assert.ok(day1Lunch, 'Phải có bữa trưa Ngày 1');
    assert.notEqual(day1Lunch.place, 'Phở Gia Truyền Bát Đàn', 'Không được xếp Phở Gia Truyền Bát Đàn vào giờ đóng cửa 12:00');
    const day3Lunch = bnPlan.days[2].activities.find(a => a.type === 'food');
    assert.notEqual(day3Lunch.place, 'Khu ẩm thực Ninh Bình', 'Bữa trưa Ninh Bình phải là quán thật có địa chỉ');
    assert.match(day3Lunch.googleMapsDirectionsUrl || '', /https:\/\/www\.google\.com\/maps\/dir\/\?api=1/);

    // Case B: Đà Nẵng + Huế (Day 2 Bà Nà Hills leg MUST NOT become "Di chuyển từ Đà Nẵng đi Huế"!)
    // + Case C: Bán đảo Sơn Trà pushed to 21:05 nighttime MUST be stripped/blocked + 3x Mì Quảng Bà Mua deduped!
    const dnVenues = db.prepare('SELECT * FROM dining_venues WHERE destination_id = 20 AND is_active = 1').all();
    const repairedMulti = validateAndRepairSchedule([
      {
        day: 1,
        destinations: ['TP. Hồ Chí Minh'],
        activities: [
          // 1-hour fake cross-Vietnam drive Hà Nội -> TP.HCM
          { time: '07:30 - 08:30', start_time: '07:30', end_time: '08:30', place: 'Di chuyển từ Hà Nội đi TP. Hồ Chí Minh', description: 'Lái ô tô xuyên Việt.', type: 'transport' }
        ]
      },
      {
        day: 2,
        destinations: ['Đà Nẵng'],
        activities: [
          // LLM wrote bare province "Đà Nẵng" for intra-province trip to Bà Nà Hills (while Day 3 is Huế!)
          { time: '08:00 - 08:45', start_time: '08:00', end_time: '08:45', place: 'Đà Nẵng', description: 'Di chuyển đến Bà Nà Hills', type: 'transport' },
          { time: '09:00 - 15:00', start_time: '09:00', end_time: '15:00', place: 'Khu du lịch Sun World Bà Nà Hills', type: 'sightseeing' },
          // Triple Mì Quảng Bà Mua + Bán đảo Sơn Trà at 21:05 night!
          { time: '16:10 - 17:10', start_time: '16:10', end_time: '17:10', place: 'Mì Quảng Bà Mua', type: 'food' },
          { time: '18:30 - 19:30', start_time: '18:30', end_time: '19:30', place: 'Mì Quảng Bà Mua', type: 'food' },
          { time: '19:35 - 20:35', start_time: '19:35', end_time: '20:35', place: 'Mì Quảng Bà Mua', type: 'food' },
          { time: '21:05 - 21:50', start_time: '21:05', end_time: '21:50', place: 'Bán đảo Sơn Trà', opening_hours: '06:00 - 18:00', type: 'sightseeing' }
        ]
      },
      {
        day: 3,
        destinations: ['Huế'],
        activities: [
          { time: '08:00 - 10:00', start_time: '08:00', end_time: '10:00', place: 'Di chuyển từ Đà Nẵng đi Huế', description: 'Qua đèo Hải Vân đi Huế.', type: 'transport' },
          { time: '10:30 - 12:00', start_time: '10:30', end_time: '12:00', place: 'Đại Nội Huế', type: 'culture' }
        ]
      }
    ], {
      plan: {
        startingLocation: 'Hà Nội',
        destinations: ['TP. Hồ Chí Minh', 'Đà Nẵng', 'Huế'],
        transportMode: 'car'
      },
      culinaryByLeg: [{ destinationId: 20, destinationName: 'Đà Nẵng', venues: dnVenues }]
    });

    // Day 1 fake 1h Hà Nội -> TP.HCM drive calibrated to full-day overland transit (>= 10 hours)
    const repairedDays = repairedMulti.days || repairedMulti;
    const d1Drive = repairedDays[0].activities[0];
    assert.ok(d1Drive.end_time >= '17:00', `Không được xếp lái ô tô Hà Nội -> TP.HCM 1 giờ (got ${d1Drive.time})`);

    // Day 2 Bà Nà Hills leg MUST NOT be renamed to "Di chuyển từ Đà Nẵng đi Huế"
    const d2First = repairedDays[1].activities[0];
    assert.doesNotMatch(d2First.place, /đi Huế/i, `Chặng đi Bà Nà Hills bị đổi nhầm thành đi Huế: ${d2First.place}`);
    assert.match(d2First.place, /Bà Nà Hills|Đà Nẵng/i);

    // Day 2 must NOT have Bán đảo Sơn Trà at night and must NOT repeat Mì Quảng Bà Mua!
    const d2Acts = repairedDays[1].activities;
    assert.equal(d2Acts.some(a => /Sơn Trà/i.test(a.place) && a.start_time >= '18:00'), false, 'Không được xếp Bán đảo Sơn Trà vào ban đêm sau giờ đóng cửa 18:00');
    const baMuaCount = d2Acts.filter(a => /Mì Quảng Bà Mua/i.test(a.place)).length;
    assert.ok(baMuaCount <= 1, `Mì Quảng Bà Mua bị lặp ${baMuaCount} lần trong cùng 1 buổi!`);
  } finally {
    dbModule.close();
    if (prevDbPath === undefined) delete process.env.TRAVEL_TRIP_DB_PATH;
    else process.env.TRAVEL_TRIP_DB_PATH = prevDbPath;
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
  }
});

test('Giai đoạn 3 & 4: Google Places (mocked key + keyless), /maps/dir/, sửa bữa trưa Ngày 1 TP.HCM giữ nguyên buổi sáng & tra quán ăn + Google Maps ở cả 2 Chatbox', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'traveltrip-v2-p34-'));
  const dbFile = path.join(tmpDir, 'test.db');
  const prevDbPath = process.env.TRAVEL_TRIP_DB_PATH;
  const prevKey = process.env.GEMINI_API_KEY;
  const source = new Database(path.join(__dirname, '..', 'database', 'travelmate.db'), { readonly: true });
  try { await source.backup(dbFile); } finally { source.close(); }

  const dbModule = require('../database/db');
  try {
    dbModule.close();
    process.env.TRAVEL_TRIP_DB_PATH = dbFile;
    process.env.GEMINI_API_KEY = randomUUID();
    const db = dbModule.getDb();

    // 1. Direct Google Maps Directions URL builder
    const dirUrl = buildGoogleMapsDirectionsUrl({
      destinationName: 'Hải sản Bé Mặn Đà Nẵng',
      destinationAddress: 'Lô 8 Võ Nguyên Giáp, Sơn Trà, Đà Nẵng',
      destinationPlaceId: 'ChIJtest123',
      destLat: 16.0718,
      destLng: 108.2468,
      originLat: 16.1003,
      originLng: 108.2772,
      travelMode: 'car'
    });
    assert.match(dirUrl, /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&/);
    assert.match(dirUrl, /destination_place_id=ChIJtest123/);
    assert.match(dirUrl, /origin=16\.1003%2C108\.2772/);
    assert.match(dirUrl, /travelmode=driving/);

    // 2. Hybrid lookup WITH mocked GOOGLE_PLACES_API_KEY
    let placesApiCalled = false;
    const mockedAdapter = createGooglePlacesAdapter({
      apiKey: 'mock-google-places-key',
      fetchImpl: async (url, opts) => {
        placesApiCalled = true;
        assert.match(String(url), /places\.googleapis\.com\/v1\/places:searchText/);
        assert.ok(opts.headers['X-Goog-FieldMask'].includes('places.regularOpeningHours'));
        return Response.json({
          places: [{
            id: 'ChIJ_MockDaNangSeafood',
            displayName: { text: 'Nhà hàng Hải sản Mỹ Hạnh (Google Places)' },
            formattedAddress: '03-05 Võ Nguyên Giáp, Phước Mỹ, Sơn Trà, Đà Nẵng',
            location: { latitude: 16.0642, longitude: 108.2459 },
            rating: 4.6,
            userRatingCount: 1840,
            primaryTypeDisplayName: { text: 'Nhà hàng hải sản' },
            regularOpeningHours: { weekdayDescriptions: ['Thứ Hai: 09:00–22:30'] },
            googleMapsUri: 'https://www.google.com/maps/place/?q=place_id:ChIJ_MockDaNangSeafood'
          }]
        });
      }
    });

    const withKeyLookup = await lookupHybridRestaurants({
      destinationId: 20,
      destinationName: 'Đà Nẵng',
      mealSlot: 'lunch',
      anchorLat: 16.0598,
      anchorLng: 108.2456,
      maxResults: 2,
      placesAdapter: mockedAdapter,
      db
    });
    assert.equal(placesApiCalled, true);
    assert.equal(withKeyLookup.status, 'ok');
    assert.equal(withKeyLookup.restaurants[0].source, 'google_places');
    assert.equal(withKeyLookup.restaurants[0].googleRating, 4.6);
    assert.match(withKeyLookup.restaurants[0].googleMapsDirectionsUrl, /maps\/dir\/\?api=1/);

    // 3. Hybrid lookup WITHOUT GOOGLE_PLACES_API_KEY (keyless internal catalog fallback)
    const keylessAdapter = createGooglePlacesAdapter({ apiKey: '' });
    const keylessLookup = await lookupHybridRestaurants({
      destinationId: 28,
      destinationName: 'TP. Hồ Chí Minh',
      mealSlot: 'lunch',
      maxResults: 3,
      placesAdapter: keylessAdapter,
      db
    });
    assert.equal(keylessLookup.status, 'ok');
    assert.ok(keylessLookup.restaurants.length >= 2);
    assert.equal(keylessLookup.restaurants[0].googleRating, null, 'Không có key Places không được bịa sao Google');
    assert.match(keylessLookup.restaurants[0].googleMapsDirectionsUrl, /maps\/dir\/\?api=1/);

    // 4. Test 6a regression: planner_revise changing Day 1 lunch in TP.HCM (on a TP.HCM + Đà Nẵng trip!)
    //    MUST NOT delete morning activities AND MUST NOT leak Mì Quảng Bà Mua from Đà Nẵng!
    let capturedReviseInput = null;
    const multiCityDraft = {
      title: 'Hà Nội → TP. Hồ Chí Minh → Đà Nẵng · 3 ngày 2 đêm',
      startingLocation: 'Hà Nội',
      destination: 'TP. Hồ Chí Minh → Đà Nẵng',
      destinations: [{ name: 'TP. Hồ Chí Minh', id: 28 }, { name: 'Đà Nẵng', id: 20 }],
      startDate: '2026-12-18',
      endDate: '2026-12-20',
      duration: 3,
      participants: 2,
      transportMode: 'plane',
      days: [
        {
          day: 1,
          date: '2026-12-18',
          title: 'Ngày 1: Khám phá TP. Hồ Chí Minh',
          destinations: ['TP. Hồ Chí Minh'],
          activities: [
            { id: 'act-1', time: '07:30 - 09:30', start_time: '07:30', end_time: '09:30', place: 'Bay từ Hà Nội đến TP. Hồ Chí Minh', type: 'transport' },
            { id: 'act-2', time: '09:45 - 10:15', start_time: '09:45', end_time: '10:15', place: 'Nhận phòng khách sạn Quận 1', type: 'accommodation' },
            { id: 'act-3', time: '10:30 - 11:45', start_time: '10:30', end_time: '11:45', place: 'Nhà thờ Đức Bà Sài Gòn', lat: 10.7798, lng: 106.699, address: '01 Công xã Paris, Bến Nghé, Quận 1, TP. Hồ Chí Minh', type: 'culture' },
            { id: 'act-4', time: '12:00 - 13:15', start_time: '12:00', end_time: '13:15', place: 'Thưởng thức bữa trưa tại TP.HCM', type: 'food' },
            { id: 'act-5', time: '14:30 - 16:30', start_time: '14:30', end_time: '16:30', place: 'Dinh Độc Lập', lat: 10.7769, lng: 106.6953, type: 'culture' }
          ]
        },
        {
          day: 2,
          date: '2026-12-19',
          title: 'Ngày 2: Chợ Bến Thành',
          destinations: ['TP. Hồ Chí Minh'],
          activities: [
            { id: 'act-6', time: '09:00 - 11:00', start_time: '09:00', end_time: '11:00', place: 'Chợ Bến Thành', type: 'sightseeing' }
          ]
        },
        {
          day: 3,
          date: '2026-12-20',
          title: 'Ngày 3: Đà Nẵng',
          destinations: ['Đà Nẵng'],
          activities: [
            { id: 'act-7', time: '09:00 - 11:00', start_time: '09:00', end_time: '11:00', place: 'Bãi biển Mỹ Khê', type: 'sightseeing' }
          ]
        }
      ]
    };

    const itinerarySvc = createItineraryService({
      provider: {
        assertConfigured() {},
        async generateJson({ task, input }) {
          if (task === 'planner_revise') {
            capturedReviseInput = input;
            // Even if LLM obeys culinary venues in TP.HCM, let's verify input ONLY contains TP.HCM venues!
            const firstHcmVenue = input.culinary?.[0]?.venues?.[0]?.name || 'Nhà hàng Ngon Sài Gòn';
            return {
              activities: [{
                time: '12:00 - 13:15',
                place: firstHcmVenue,
                description: 'Ăn trưa đặc sản gần Nhà thờ Đức Bà.',
                type: 'food',
                estimatedCost: 180000,
                transport: 'Ô tô / Taxi'
              }],
              budgetSuggestions: [],
              reason: `Đổi bữa trưa Ngày 1 sang ${firstHcmVenue} ngay Quận 1 gần Nhà thờ Đức Bà.`
            };
          }
          return {
            intent: 'recommend',
            reply: 'Bạn có thể ghé quán ăn đặc sản Đà Nẵng ở thẻ bên dưới và bấm Chỉ đường Google Maps nhé!'
          };
        }
      }
    });

    const assistant = createTravelAssistant({
      itinerary: itinerarySvc,
      provider: {
        assertConfigured() {},
        async generateJson({ input }) {
          if (input.isFoodQuestion && Array.isArray(input.realRestaurants) && input.realRestaurants.length) {
            const top = input.realRestaurants[0];
            return {
              intent: 'recommend',
              reply: `Ở ${input.knownPlace || 'Đà Nẵng'}, mình gợi ý **${top.name}** (${top.mainDish}) tại ${top.address}. Bạn bấm “Chỉ đường Google Maps ↗” ngay trên thẻ bên dưới nhé!`,
              placeName: input.knownPlace || 'Đà Nẵng'
            };
          }
          return { intent: 'reply', reply: 'OK' };
        }
      }
    });

    // Execute Test 6a through Planner Inline Chat!
    const revChatRes = await assistant.chat({
      message: 'Đổi bữa trưa Ngày 1 sang quán ăn ngon gần điểm tham quan buổi sáng',
      role: 'planner',
      surface: 'planner_inline',
      draft: multiCityDraft,
      context: { destination: 'TP. Hồ Chí Minh → Đà Nẵng' },
      history: []
    });

    assert.equal(revChatRes.intent, 'revise');
    assert.ok(capturedReviseInput, 'Phải gọi planner_revise');
    // Context isolation check: 0 Đà Nẵng venues sent when editing Day 1 (TP.HCM)!
    const sentVenueNames = (capturedReviseInput.culinary || []).flatMap(c => (c.venues || []).map(v => v.name));
    assert.equal(sentVenueNames.some(n => /Mì Quảng Bà Mua/i.test(n)), false, 'Tuyệt đối không gửi Mì Quảng Bà Mua (Đà Nẵng) khi đang sửa Ngày 1 ở TP.HCM!');
    assert.ok(sentVenueNames.length >= 3, 'Phải gửi danh sách quán ăn thật tại TP.HCM');

    // Morning preservation check: ONLY the 1 lunch item was in `before`; all 3 morning activities remain 100% intact!
    assert.equal(capturedReviseInput.before.length, 1, `Chỉ được chọn đúng 1 hoạt động bữa trưa để thay (got: ${capturedReviseInput.before.map(a => a.place).join(', ')})`);
    assert.match(capturedReviseInput.before[0].place, /bữa trưa/i);
    const revisedDay1Places = revChatRes.draft.days[0].activities.map(a => a.place);
    assert.ok(revisedDay1Places.includes('Bay từ Hà Nội đến TP. Hồ Chí Minh'), 'Phải giữ nguyên hoạt động Di chuyển buổi sáng');
    assert.ok(revisedDay1Places.includes('Nhận phòng khách sạn Quận 1'), 'Phải giữ nguyên hoạt động Lưu trú buổi sáng');
    assert.ok(revisedDay1Places.includes('Nhà thờ Đức Bà Sài Gòn'), 'Phải giữ nguyên Nhà thờ Đức Bà buổi sáng');
    assert.ok(revisedDay1Places.includes('Dinh Độc Lập'), 'Phải giữ nguyên Dinh Độc Lập buổi chiều');
    assert.equal(revisedDay1Places.some(p => /Mì Quảng Bà Mua/i.test(p)), false);
    const proposedLunch = revChatRes.revision.after[0];
    assert.ok(proposedLunch.address && !/^Chưa xác minh/i.test(proposedLunch.address), 'Đề xuất quán ăn mới phải có địa chỉ thật ở TP.HCM');
    assert.match(proposedLunch.googleMapsDirectionsUrl || '', /https:\/\/www\.google\.com\/maps\/dir\/\?api=1/, 'Đề xuất quán ăn mới phải có link chỉ đường Google Maps');

    // 5. Test 6c & 6d regression: Asking for 1 tasty restaurant in Đà Nẵng + Google Maps directions link
    //    in BOTH Floating Assistant AND Inline Planner Chat!
    const foodQuery = 'Gợi ý giúp mình 1 quán ăn ngon ở Đà Nẵng và cho link Google Maps chỉ đường tới đó';
    const intentCheck = classifyChatIntent({ message: foodQuery, text: 'goi y giup minh 1 quan an ngon o da nang va cho link google maps chi duong toi do', role: 'assistant', surface: 'floating' });
    assert.equal(intentCheck.isFoodQuestion, true);
    assert.equal(intentCheck.explicitSightseeingCardRequest, false, 'Từ khóa "cho link" không được cướp câu hỏi quán ăn sang điểm tham quan!');

    for (const [role, surface] of [['assistant', 'floating'], ['planner', 'planner_inline']]) {
      const foodRes = await assistant.chat({
        message: foodQuery,
        role,
        surface,
        ...(role === 'planner' ? { draft: multiCityDraft } : {}),
        context: {},
        history: []
      });
      assert.equal(foodRes.showPlaceCards, true, `[${surface}] Phải bật hiển thị thẻ quán ăn`);
      assert.equal(foodRes.places.length, 1, `[${surface}] Hỏi 1 quán ăn phải trả đúng 1 thẻ quán ăn`);
      const card = foodRes.places[0];
      assert.equal(card.isFoodVenue, true, `[${surface}] Thẻ trả về phải là quán ăn thật, không phải điểm tham quan`);
      assert.doesNotMatch(card.name, /Hội An|Bà Nà Hills|Bán đảo Sơn Trà/i, `[${surface}] Tuyệt đối không trả điểm tham quan!`);
      assert.ok(card.display_address && card.display_address.includes('Đà Nẵng'), `[${surface}] Phải có địa chỉ cụ thể ở Đà Nẵng: ${card.display_address}`);
      assert.match(card.googleMapsDirectionsUrl, /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&/, `[${surface}] Phải có link chỉ đường trực tiếp Google Maps`);
    }
  } finally {
    dbModule.close();
    if (prevDbPath === undefined) delete process.env.TRAVEL_TRIP_DB_PATH;
    else process.env.TRAVEL_TRIP_DB_PATH = prevDbPath;
    if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevKey;
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
  }
});

test('Giai đoạn 5a & 5b: Chat fallback 3.5-flash-lite -> 3.1-flash-lite khi 429/503 (0 treo, 0 gọi 2.5/3.5-flash) & Planner chuỗi 4 tầng + transient_timeout cooldown', async () => {
  const {
    FALLBACK_MODELS,
    resolveChatModel,
    resolveChatFallbackModels,
    resolvePlannerModelChain,
    createGeminiProvider
  } = require('../backend/services/gemini.service');

  // Verify dead/hanging models are completely purged from defaults
  assert.deepEqual(FALLBACK_MODELS, ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite']);
  assert.equal(FALLBACK_MODELS.includes('gemini-2.5-flash'), false);
  assert.equal(FALLBACK_MODELS.includes('gemini-3.5-flash'), false);
  assert.deepEqual(
    resolveChatFallbackModels({ GEMINI_MODEL: 'gemini-3.5-flash-lite', GEMINI_CHAT_FALLBACK_MODELS: 'gemini-3.1-flash-lite' }),
    ['gemini-3.1-flash-lite']
  );
  assert.deepEqual(
    resolvePlannerModelChain({
      GEMINI_PLANNER_MODEL: 'gemini-4-hydrogen',
      GEMINI_PLANNER_FALLBACK_MODELS: 'gemini-3.8-flash,gemini-3.5-flash-lite,gemini-3.1-flash-lite'
    }),
    ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite']
  );

  const extractModel = url => /\/v1beta\/models\/([^:]+):generateContent$/.exec(String(url))?.[1] || null;

  // (a) Chat 429 & 503 on gemini-3.5-flash-lite -> switches immediately to gemini-3.1-flash-lite + short cooldown skips broken model next turn
  for (const errStatus of [429, 503]) {
    let fakeNow = Date.now();
    const called = [];
    const provider = createGeminiProvider({
      apiKey: randomUUID(),
      now: () => fakeNow,
      model: () => 'gemini-3.5-flash-lite',
      fallbackModels: () => ['gemini-3.1-flash-lite'],
      fetcher: async (url) => {
        const m = extractModel(url);
        called.push(m);
        if (m === 'gemini-3.5-flash-lite') {
          return Response.json({ error: { message: errStatus === 429 ? 'Rate limit exceeded' : 'High demand' } }, { status: errStatus });
        }
        return geminiJsonResponse({ intent: 'advice', reply: 'Hà Nội có Hồ Hoàn Kiếm, Văn Miếu và Hoàng thành Thăng Long rất đáng ghé.' });
      }
    });

    const out1 = await provider.generateJson({
      task: 'chat_floating',
      timeoutMs: 25000,
      system: 'Test chat',
      input: { message: 'ủa vậy cho tôi biết hà nội có chỗ nào đáng đi đi' },
      schema: { type: 'object' },
      maxOutputTokens: 800
    });
    assert.match(out1.reply, /Hà Nội/);
    assert.deepEqual(called, ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'], `Chat ${errStatus} phải chuyển thẳng sang 3.1-flash-lite`);

    // Immediate next chat turn skips 3.5-flash-lite due to active short cooldown
    called.length = 0;
    await provider.generateJson({
      task: 'planner_chat',
      timeoutMs: 25000,
      system: 'Test planner chat',
      input: { message: 'Ngày 2 có dày quá không?' },
      schema: { type: 'object' },
      maxOutputTokens: 800
    });
    assert.deepEqual(called, ['gemini-3.1-flash-lite'], `Lượt chat kế tiếp phải bỏ qua model vừa bị ${errStatus}`);
  }

  // Verify "ủa vậy cho tôi biết hà nội có chỗ nào đáng đi đi" classifies isPlaceQuestion=true & LOCAL_FALLBACK names real Hanoi spots
  const hnClassified = classifyChatIntent({
    message: 'ủa vậy cho tôi biết hà nội có chỗ nào đáng đi đi',
    text: 'ua vay cho toi biet ha noi co cho nao dang di di',
    role: 'assistant',
    surface: 'floating'
  });
  assert.equal(hnClassified.isPlaceQuestion, true, 'Phải nhận diện "chỗ nào đáng đi" là câu hỏi địa điểm');
  const fallbackAssistant = createTravelAssistant({
    provider: {
      assertConfigured() {},
      async generateJson() {
        const e = new Error('Simulated all-models quota');
        e.code = 'AI_QUOTA';
        throw e;
      }
    }
  });
  const hnFallbackRes = await fallbackAssistant.chat({
    surface: 'floating',
    role: 'assistant',
    message: 'ủa vậy cho tôi biết hà nội có chỗ nào đáng đi đi'
  });
  assert.match(hnFallbackRes.reply, /Hà Nội/i);
  assert.match(hnFallbackRes.reply, /Hồ Hoàn Kiếm|Văn Miếu|Hoàng thành|Phố cổ|Hồ Tây/i, `LOCAL_FALLBACK Hà Nội phải nêu địa danh thật: ${hnFallbackRes.reply}`);

  // (b) Planner 4-tier chain: Hydrogen (503) -> 3.8-flash (504 timeout -> transient_timeout:60s) -> 3.5-flash-lite (429) -> 3.1-flash-lite (200 OK)
  let fakePlannerNow = Date.now();
  const plannerCalled = [];
  let liteMaxTokens = null;
  const plannerProvider = createGeminiProvider({
    apiKey: randomUUID(),
    now: () => fakePlannerNow,
    timeoutMs: 600,
    model: () => resolveChatModel(),
    fetcher: async (url, req) => {
      const m = extractModel(url);
      plannerCalled.push(m);
      const body = JSON.parse(req.body);
      if (m === 'gemini-4-hydrogen') {
        return Response.json({ error: { message: 'High demand' } }, { status: 503 });
      }
      if (m === 'gemini-3.8-flash') {
        return new Promise((_resolve, reject) => {
          req.signal.addEventListener('abort', () => reject(req.signal.reason), { once: true });
        });
      }
      if (m === 'gemini-3.5-flash-lite') {
        return Response.json({ error: { message: 'Too Many Requests' } }, { status: 429 });
      }
      liteMaxTokens = body.generationConfig?.maxOutputTokens;
      return geminiJsonResponse({ ok: true, servedBy: m });
    }
  });

  const pRes = await plannerProvider.generateJson({
    model: 'gemini-4-hydrogen',
    fallbackModels: ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'],
    task: 'planner_generate',
    timeoutMs: 600,
    system: 'Planner 4-tier test',
    input: { dates: ['2026-12-15'] },
    schema: { type: 'object' },
    maxOutputTokens: 4500
  });
  assert.equal(pRes.servedBy, 'gemini-3.1-flash-lite');
  assert.deepEqual(plannerCalled, [
    'gemini-4-hydrogen',
    'gemini-3.8-flash',
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite'
  ]);
  assert.ok(liteMaxTokens >= 6500 && liteMaxTokens <= 8192, `gemini-3.1-flash-lite planner maxOutputTokens phải trong 6500..8192 (got ${liteMaxTokens})`);
  const cds = plannerProvider.getPlannerCooldowns();
  assert.equal(cds['gemini-4-hydrogen']?.scope, 'transient_503');
  assert.equal(cds['gemini-3.8-flash']?.scope, 'transient_timeout', 'Timeout 504 phải ghi cooldown transient_timeout 60s');

  // Next planner call within 60s immediately skips Hydrogen (503) & 3.8-flash (timeout)!
  plannerCalled.length = 0;
  await plannerProvider.generateJson({
    model: 'gemini-4-hydrogen',
    fallbackModels: ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'],
    task: 'planner_generate',
    timeoutMs: 600,
    system: 'Planner 2nd call',
    input: { dates: ['2026-12-15'] },
    schema: { type: 'object' },
    maxOutputTokens: 4500
  });
  assert.equal(plannerCalled.includes('gemini-3.8-flash'), false, 'Phải bỏ qua ngay gemini-3.8-flash đang trong transient_timeout');
  assert.equal(plannerCalled.includes('gemini-4-hydrogen'), false, 'Phải bỏ qua ngay gemini-4-hydrogen đang trong transient_503');
});

test('Giai đoạn 5c: planner.generate với startDate=null không văng 502 khi model trả date="Ngày 1" & nén payload 3 tỉnh < 25 KB kèm Lễ hội Gióng', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'traveltrip-v2-p5c-'));
  const dbFile = path.join(tmpDir, 'test.db');
  const prevDbPath = process.env.TRAVEL_TRIP_DB_PATH;
  const source = new Database(path.join(__dirname, '..', 'database', 'travelmate.db'), { readonly: true });
  try { await source.backup(dbFile); } finally { source.close(); }

  const dbModule = require('../database/db');
  try {
    dbModule.close();
    process.env.TRAVEL_TRIP_DB_PATH = dbFile;
    dbModule.getDb();

    let capturedPayloadBytes = 0;
    let capturedSystem = '';
    const service = createItineraryService({
      provider: {
        assertConfigured() {},
        async generateJson({ system, input }) {
          capturedSystem = system;
          capturedPayloadBytes = Buffer.byteLength(JSON.stringify(input), 'utf8');
          // Model returns "Ngày 1", "Ngày 2", "Ngày 3" instead of null when startDate is undecided!
          return {
            summary: 'Hành trình xuyên Việt Hà Nội - TP. Hồ Chí Minh - Cà Mau 3 ngày.',
            assumptions: [],
            budgetSuggestions: [],
            days: [
              {
                day: 1,
                date: 'Ngày 1',
                title: 'Ngày 1: Hà Nội & Lễ hội Gióng',
                destinations: ['Hà Nội'],
                activities: [
                  { time: '08:00 - 10:30', place: 'Lễ hội Gióng', description: 'Trải nghiệm không gian văn hóa Lễ hội Gióng.', type: 'culture', estimatedCost: 0, transport: 'Ô tô / Taxi' },
                  { time: '14:00 - 16:00', place: 'Hồ Hoàn Kiếm', description: 'Dạo phố cổ Hà Nội.', type: 'sightseeing', estimatedCost: 0, transport: 'Ô tô / Taxi' }
                ]
              },
              {
                day: 2,
                date: 'Ngày 2',
                title: 'Ngày 2: Bay vào TP. Hồ Chí Minh',
                destinations: ['Hồ Chí Minh'],
                activities: [
                  { time: '07:30 - 09:45', place: 'Bay từ Hà Nội đi Hồ Chí Minh', description: 'Di chuyển từ Hà Nội vào TP.HCM.', type: 'transport', estimatedCost: null, transport: 'Máy bay' },
                  { time: '10:30 - 12:00', place: 'Dinh Độc Lập', description: 'Tham quan Dinh Độc Lập.', type: 'culture', estimatedCost: 65000, transport: 'Ô tô / Taxi' }
                ]
              },
              {
                day: 3,
                date: 'Ngày 3',
                title: 'Ngày 3: Đất Mũi Cà Mau',
                destinations: ['Cà Mau'],
                activities: [
                  { time: '07:30 - 12:00', place: 'Di chuyển từ Hồ Chí Minh đi Cà Mau', description: 'Khởi hành đi Cà Mau.', type: 'transport', estimatedCost: null, transport: 'Ô tô / Taxi' },
                  { time: '14:00 - 16:30', place: 'Mũi Cà Mau', description: 'Check-in cực Nam Tổ quốc.', type: 'sightseeing', estimatedCost: 50000, transport: 'Ô tô / Taxi' }
                ]
              }
            ]
          };
        }
      }
    });

    const plan = await service.generate({
      startingLocation: 'Hà Nội',
      destinations: [{ name: 'Hà Nội' }, { name: 'Hồ Chí Minh' }, { name: 'Cà Mau' }],
      startDate: null,
      endDate: null,
      duration: 3,
      participants: 2,
      transportMode: 'plane',
      mustVisit: ['Lễ hội Gióng']
    });

    assert.ok(capturedPayloadBytes < 25 * 1024, `Payload 3 tỉnh phải được nén gọn < 25 KB (hiện tại ${(capturedPayloadBytes / 1024).toFixed(1)} KB)`);
    assert.match(capturedSystem, /Lễ hội Gióng/, 'System prompt phải nhấn mạnh must_visit Lễ hội Gióng');
    assert.equal(plan.days.length, 3);
    assert.deepEqual(plan.days.map(d => d.date), [null, null, null], 'startDate=null phải tự chuẩn hóa day.date="Ngày 1" về null, không văng 502');
    assert.ok(plan.days.flatMap(d => d.activities).some(a => /Lễ hội Gióng/i.test(a.place)));
  } finally {
    dbModule.close();
    if (prevDbPath === undefined) delete process.env.TRAVEL_TRIP_DB_PATH;
    else process.env.TRAVEL_TRIP_DB_PATH = prevDbPath;
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
  }
});
