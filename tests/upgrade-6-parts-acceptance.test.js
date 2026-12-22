'use strict';
/**
 * tests/upgrade-6-parts-acceptance.test.js
 * Comprehensive automated acceptance tests covering ALL 6 parts of the Travel Trip upgrade:
 * - PHẦN 1: Inline Planner AI Chat natural Vietnamese intent, 6 revise ops, activeDay, advice isolation
 * - PHẦN 2: Multi-destination per-province day allocation (Hà Nội -> Đà Nẵng 2N + Huế 1N) + Guided Self-Repair
 * - PHẦN 3: 34-province coordinate accuracy (Nghệ An & outliers) + verified-only candidates + loop-free 2-opt routing
 * - PHẦN 4: GET /api/destinations/hero-slides + randomized rolling 2-slot HeroSlideshow
 * - PHẦN 5: 3-way Food / Famous Venue / Specialty Sightseeing separation + strict 1-to-1 Map marker numbering
 * - PHẦN 6: Return-to-origin, Arrival/Departure windows, Travelers/Budget persistence
 */

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const express = require('express');

const { getDb } = require('../database/db');
const { classifyChatIntent } = require('../backend/services/ai-prompts');
const { createItineraryService, normalizeTripInput, queryCandidatePlaces } = require('../backend/services/itinerary.service');
const { validateAndRepairSchedule, haversineKmPrecise } = require('../backend/services/itinerary-rules.service');
const { isFamousDiningVenue, getRegionalRecommendedDishes } = require('../backend/services/culinary.service');
const { createTravelAssistant } = require('../backend/services/travel-assistant.service');
const PlannerModel = require('../public/js/planner-model');

// ── PHẦN 1: Inline Planner Chat Natural Vietnamese Intent, 6 Ops & Advice Isolation ──
test('PHẦN 1: Nhận diện ý định tiếng Việt tự nhiên cho 6 thao tác sửa lịch & tách bạch tư vấn thuần túy', async () => {
  const sampleDraft = {
    destination: 'Huế',
    duration: 2,
    days: [
      {
        id: 'd1', day: 1, destinations: ['Huế'],
        activities: [
          { id: 'a1', time: '08:30 - 10:30', place: 'Đại Nội Huế', title: 'Đại Nội Huế', type: 'sightseeing', period: 'morning' },
          { id: 'a2', time: '12:00 - 13:00', place: 'Ăn trưa đặc sản Huế', title: 'Ăn trưa', type: 'food', mealSlot: 'lunch', period: 'afternoon' },
          { id: 'a3', time: '14:30 - 16:30', place: 'Chùa Thiên Mụ', title: 'Chùa Thiên Mụ', type: 'sightseeing', period: 'afternoon' }
        ]
      },
      {
        id: 'd2', day: 2, destinations: ['Huế'],
        activities: [
          { id: 'a4', time: '08:30 - 10:30', place: 'Lăng Tự Đức', title: 'Lăng Tự Đức', type: 'sightseeing', period: 'morning' },
          { id: 'a5', time: '12:00 - 13:00', place: 'Cơm hến', title: 'Ăn trưa', type: 'food', mealSlot: 'lunch', period: 'afternoon' },
          { id: 'a6', time: '14:30 - 16:30', place: 'Đồi Vọng Cảnh', title: 'Đồi Vọng Cảnh', type: 'sightseeing', period: 'afternoon' }
        ]
      }
    ]
  };
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  // Natural Vietnamese edit commands MUST be recognized as planner edits and NOT hijacked by isFoodQuestion
  const editCommands = [
    'Tôi muốn đổi bữa trưa ngày 2 sang bún bò Huế',
    'Ngày 2 bỏ Đồi Vọng Cảnh thay bằng Lăng Khải Định',
    'Đưa Chùa Thiên Mụ lên ngày 2',
    'Chuyển Đồi Vọng Cảnh sang ngày 1',
    'Thêm điểm Chợ Đông Ba vào chiều ngày 1',
    'Sắp xếp lại ngày 1 cho đỡ đi vòng',
    'Mình không thích Lăng Tự Đức'
  ];
  for (const msg of editCommands) {
    const c = classifyChatIntent({ message: msg, text: norm(msg), role: 'planner', surface: 'planner_inline', draft: sampleDraft });
    assert.equal(c.isPlannerScopedEdit, true, `Phải nhận diện lệnh sửa lịch: "${msg}"`);
    assert.equal(c.isFoodQuestion, false, `isFoodQuestion không được cướp quyền lệnh sửa: "${msg}"`);
  }

  // Pure advice & suggestion lists MUST NOT trigger schedule mutation
  const nonEdits = [
    'Ngày 2 có dày quá không?',
    'Trời mưa thì sao?',
    'Gợi ý giúp 3 quán ăn ngon gần đây'
  ];
  for (const msg of nonEdits) {
    const c = classifyChatIntent({ message: msg, text: norm(msg), role: 'planner', surface: 'planner_inline', draft: sampleDraft });
    assert.equal(c.isPlannerScopedEdit, false, `Không được tự sửa lịch với câu hỏi: "${msg}"`);
  }

  // End-to-end revise with operation='add' & context.activeDay=2 via TravelAssistant (mocked Gemini)
  const calls = [];
  const mockProvider = {
    assertConfigured() {},
    async generateJson({ task, input }) {
      calls.push({ task, input });
      if (task === 'planner_chat') {
        return {
          intent: 'revise',
          reply: 'Mình sẽ thêm điểm Chợ Đông Ba vào buổi chiều ngày 2.',
          placeName: 'Huế'
        };
      }
      if (task === 'planner_revise') {
        assert.equal(input.day, 2, 'Phải suy luận đúng ngày 2 từ context.activeDay');
        assert.equal(input.operation, 'add', 'Phải nhận diện đúng operation=add');
        assert.deepEqual(input.before, [], 'operation=add cho phép before rỗng');
        return {
          activities: [
            {
              time: '17:00 - 18:15',
              place: 'Chợ Đông Ba',
              title: 'Chợ Đông Ba',
              description: 'Ghé Chợ Đông Ba dạo chơi và mua đặc sản Huế.',
              type: 'sightseeing',
              transport: 'Ô tô / Taxi',
              estimatedCost: 0
            }
          ],
          reason: 'Đã thêm Chợ Đông Ba vào khung 17:00 - 18:15 Ngày 2.',
          budgetSuggestions: []
        };
      }
      throw new Error('Unexpected task: ' + task);
    }
  };
  const travelData = require('../api/services/travel-data');
  const planner = createItineraryService({ provider: mockProvider, travelData });
  const assistant = createTravelAssistant({ provider: mockProvider, travelData, planner });

  const res = await assistant.chat({
    message: 'Em muốn thêm điểm Chợ Đông Ba vào cuối buổi chiều',
    role: 'planner',
    surface: 'planner_inline',
    context: { activeDay: 2, destination: 'Huế' },
    draft: sampleDraft
  });
  assert.equal(res.intent, 'revise');
  assert.ok(res.draft?.days?.[1]?.activities?.some(a => /Chợ Đông Ba/i.test(a.place)), 'Chợ Đông Ba phải được thêm vào Ngày 2');
  assert.equal(res.draft.days[0].activities.length, 3, 'Ngày 1 phải được giữ nguyên 100%');
});

// ── PHẦN 2: Multi-Destination Day Allocation (Hà Nội -> Đà Nẵng 2N + Huế 1N) ──
test('PHẦN 2: Phân bổ số ngày theo từng địa điểm (Đà Nẵng 2 ngày + Huế 1 ngày) & tự sửa nếu AI chia sai', async () => {
  // 2a. PlannerModel preserves per-destination days
  const normalizedStops = PlannerModel.destinations({
    destinations: [
      { name: 'Đà Nẵng', id: 20, days: 2 },
      { name: 'Huế', id: 19, days: 1 }
    ]
  });
  assert.equal(normalizedStops[0].days, 2);
  assert.equal(normalizedStops[1].days, 1);

  // 2b. normalizeTripInput rejects mismatch
  assert.throws(() => normalizeTripInput({
    startingLocation: 'Hà Nội',
    destinations: [{ name: 'Đà Nẵng', days: 2 }, { name: 'Huế', days: 2 }],
    duration: 3
  }), /Tổng số ngày phân bổ/);

  // 2c. planner.generate enforces user allocation via Guided Self-Repair when LLM first misallocates!
  let genAttempt = 0;
  const mockProvider = {
    assertConfigured() {},
    async generateJson({ task, input }) {
      if (task !== 'planner_generate') throw new Error('Unexpected task ' + task);
      genAttempt++;
      if (genAttempt === 1) {
        // Verify day_allocation_plan sent to AI has userLocked=true for Đà Nẵng (2) + Huế (1)
        assert.equal(input.day_allocation_plan.length, 3);
        assert.equal(input.day_allocation_plan[0].province, 'Đà Nẵng');
        assert.equal(input.day_allocation_plan[1].province, 'Đà Nẵng');
        assert.equal(input.day_allocation_plan[2].province, 'Huế');
        assert.equal(input.day_allocation_plan[0].userLocked, true);
        // Simulate AI misallocating: Day 1 Đà Nẵng, Day 2 Huế, Day 3 Huế (WRONG!)
        return {
          title: 'Hà Nội → Đà Nẵng → Huế · 3 ngày 2 đêm',
          summary: 'Lịch thử nghiệm chia sai ngày',
          assumptions: ['Thử nghiệm'],
          budgetSuggestions: [],
          days: [
            { day: 1, date: null, title: 'Đà Nẵng', destinations: ['Đà Nẵng'], activities: [{ time: '09:00 - 11:00', place: 'Bán đảo Sơn Trà', description: 'Tham quan', type: 'sightseeing', transport: 'Ô tô', estimatedCost: 0 }] },
            { day: 2, date: null, title: 'Huế', destinations: ['Huế'], activities: [{ time: '09:00 - 11:00', place: 'Đại Nội Huế', description: 'Tham quan', type: 'sightseeing', transport: 'Ô tô', estimatedCost: 200000 }] },
            { day: 3, date: null, title: 'Huế', destinations: ['Huế'], activities: [{ time: '09:00 - 11:00', place: 'Chùa Thiên Mụ', description: 'Tham quan', type: 'sightseeing', transport: 'Ô tô', estimatedCost: 0 }] }
          ]
        };
      }
      // Attempt 2 (Guided Self-Repair): AI corrects to Day 1-2 Đà Nẵng, Day 3 Huế!
      return {
        title: 'Hà Nội → Đà Nẵng → Huế · 3 ngày 2 đêm',
        summary: 'Lịch chuẩn Đà Nẵng 2 ngày, Huế 1 ngày',
        assumptions: ['Tuân thủ đúng phân bổ ngày'],
        budgetSuggestions: [],
        days: [
          { day: 1, date: null, title: 'Đà Nẵng ngày 1', destinations: ['Đà Nẵng'], activities: [{ time: '09:00 - 11:00', place: 'Bán đảo Sơn Trà', description: 'Tham quan', type: 'sightseeing', transport: 'Ô tô', estimatedCost: 0 }] },
          { day: 2, date: null, title: 'Đà Nẵng ngày 2', destinations: ['Đà Nẵng'], activities: [{ time: '09:00 - 11:00', place: 'Ngũ Hành Sơn', description: 'Tham quan', type: 'sightseeing', transport: 'Ô tô', estimatedCost: 40000 }] },
          { day: 3, date: null, title: 'Huế ngày 3', destinations: ['Huế'], activities: [{ time: '09:30 - 11:30', place: 'Đại Nội Huế', description: 'Tham quan', type: 'sightseeing', transport: 'Ô tô', estimatedCost: 200000 }] }
        ]
      };
    }
  };
  const travelData = require('../api/services/travel-data');
  const planner = createItineraryService({ provider: mockProvider, travelData });
  const result = await planner.generate({
    startingLocation: 'Hà Nội',
    destinations: [{ name: 'Đà Nẵng', days: 2 }, { name: 'Huế', days: 1 }],
    duration: 3
  });
  assert.equal(genAttempt, 2, 'Phải kích hoạt Guided Self-Repair khi AI chia sai số ngày Đà Nẵng/Huế');
  assert.deepEqual(result.days[0].destinations, ['Đà Nẵng']);
  assert.deepEqual(result.days[1].destinations, ['Đà Nẵng']);
  assert.deepEqual(result.days[2].destinations, ['Huế']);
});

// ── PHẦN 3: 34-Province Coordinate Audit + Verified-Only Candidates + Loop-Free 2-opt Routing ──
test('PHẦN 3: Tọa độ Nghệ An & 34 tỉnh chuẩn xác + chỉ gửi điểm có tọa độ + tự tối ưu tuyến tránh đi vòng Vinh -> Nam Đàn -> Vinh', async () => {
  const db = getDb();
  const checkCoord = async (placeId, expLat, expLng, maxKm = 2) => {
    const row = await db.get('SELECT place_id, name, lat, lng, coord_status FROM candidate_places WHERE place_id = ?', placeId);
    assert.ok(row, `Phải tồn tại ${placeId}`);
    assert.equal(row.coord_status, 'verified', `${row.name} phải ở trạng thái verified`);
    const dist = haversineKmPrecise({ lat: row.lat, lng: row.lng }, { lat: expLat, lng: expLng });
    assert.ok(dist <= maxKm, `${row.name} (${row.lat},${row.lng}) lệch ${dist.toFixed(1)} km so với (${expLat},${expLng})`);
  };

  // Nghệ An corrected & backfilled landmarks
  await checkCoord('poi:16:att:0', 18.6742, 105.5561, 1); // Khu di tích Kim Liên
  await checkCoord('poi:16:att:1', 18.6742, 105.5561, 1); // Làng Sen
  await checkCoord('poi:16:att:2', 18.6761, 105.5681, 1); // Làng Hoàng Trù
  await checkCoord('poi:16:att:16', 18.9383, 105.6122, 1); // Đền Cuông Diễn Châu
  await checkCoord('poi:16:att:4', 18.8178, 105.7244, 1); // Đảo Lan Châu
  await checkCoord('poi:16:att:5', 18.8031, 105.7717, 1); // Đảo Ngư
  await checkCoord('poi:16:att:15', 18.6347, 105.6544, 1); // Đền Ông Hoàng Mười
  await checkCoord('poi:16:att:17', 19.2547, 105.7364, 1); // Đền Cờn
  // Cross-province fixed outliers
  await checkCoord('poi:18:att:7', 17.4864, 106.6305, 1); // Biển Nhật Lệ (Đồng Hới)
  await checkCoord('poi:9:att:9', 21.1372, 104.9467, 1);  // VQG Xuân Sơn (Phú Thọ)
  await checkCoord('poi:10:att:ext_8', 21.2464, 106.0383, 1); // Chùa Bổ Đà (Bắc Ninh)
  await checkCoord('poi:13:att:ext_8', 20.6178, 106.1972, 1); // Đền Tiên La (Hưng Yên)

  // queryCandidatePlaces MUST send only verified-coord sightseeing POIs when province has >= 6 verified POIs
  const naCandidates = await queryCandidatePlaces('Nghệ An', 16, 20);
  assert.ok(naCandidates.length >= 10);
  const unverifiedSightseeing = naCandidates.filter(c => c.approximate && c.entityType !== 'transit_hub');
  assert.equal(unverifiedSightseeing.length, 0, 'Chỉ gửi các điểm tham quan đã có tọa độ xác minh cho AI');

  // Post-processing Nearest-Neighbor + 2-opt eliminates Vinh -> Nam Đàn -> [Lunch] -> Vinh loop!
  const loopDay = [{
    day: 1,
    destinations: ['Nghệ An'],
    activities: [
      { id: 's1', time: '08:00 - 09:30', start_time: '08:00', end_time: '09:30', place: 'Quảng trường Hồ Chí Minh', title: 'Quảng trường Hồ Chí Minh', type: 'sightseeing', lat: 18.6797, lng: 105.6889 },
      { id: 's2', time: '10:00 - 11:30', start_time: '10:00', end_time: '11:30', place: 'Khu di tích Kim Liên', title: 'Khu di tích Kim Liên', type: 'sightseeing', lat: 18.6742, lng: 105.5561 },
      { id: 'f1', time: '12:00 - 13:00', start_time: '12:00', end_time: '13:00', place: 'Ăn trưa tại TP. Vinh', title: 'Ăn trưa', type: 'food', mealSlot: 'lunch', foodRole: 'main_meal' },
      { id: 's3', time: '13:30 - 15:00', start_time: '13:30', end_time: '15:00', place: 'Thành cổ Vinh', title: 'Thành cổ Vinh', type: 'sightseeing', lat: 18.6694, lng: 105.6761 },
      { id: 's4', time: '15:30 - 17:00', start_time: '15:30', end_time: '17:00', place: 'Làng Hoàng Trù', title: 'Làng Hoàng Trù', type: 'sightseeing', lat: 18.6761, lng: 105.5681 }
    ]
  }];
  const repaired = validateAndRepairSchedule(loopDay, { plan: { destination: 'Nghệ An', transportMode: 'car' } });
  const sightOrder = repaired.days[0].activities.filter(a => a.type === 'sightseeing').map(a => a.place);
  // Compute total sightseeing distance before vs after
  const coords = repaired.days[0].activities.filter(a => a.type === 'sightseeing' && a.lat != null);
  let afterKm = 0;
  for (let i = 0; i < coords.length - 1; i++) afterKm += haversineKmPrecise(coords[i], coords[i + 1]);
  // Original loop: Vinh(0) -> Kim Liên(14km) -> Thành cổ Vinh(13km) -> Hoàng Trù(11.5km) = ~38.5 km
  // Optimized: Vinh -> Thành cổ Vinh(~1.8km) -> Hoàng Trù(~11.5km) -> Kim Liên(~1.3km) = ~14.6 km!
  assert.ok(afterKm < 20, `Lộ trình sau tối ưu phải < 20 km (thực tế: ${afterKm.toFixed(1)} km, thứ tự: ${sightOrder.join(' -> ')})`);
});

// ── PHẦN 4: Random Homepage Hero Slideshow Pool ──
test('PHẦN 4: API /api/destinations/hero-slides xáo trộn ngẫu nhiên kho ảnh xác minh & HeroSlideshow rolling 2-slot', async () => {
  const destRouter = require('../api/routes/destinations.db');
  const app = express();
  app.use('/api/destinations', destRouter);
  const server = await new Promise(resolve => {
    const s = app.listen(0, () => resolve(s));
  });
  try {
    const port = server.address().port;
    const r1 = await fetch(`http://127.0.0.1:${port}/api/destinations/hero-slides`).then(r => r.json());
    const r2 = await fetch(`http://127.0.0.1:${port}/api/destinations/hero-slides`).then(r => r.json());
    assert.equal(r1.success, true);
    assert.ok(r1.total >= 100, `Kho ảnh Hero phải phong phú (>=100 ảnh), thực tế ${r1.total}`);
    const urls1 = new Set(r1.data.map(s => s.image));
    assert.equal(urls1.size, r1.data.length, 'Không được trùng URL ảnh trong pool');
    const identicalTop6 = r1.data.slice(0, 6).every((s, idx) => s.image === r2.data[idx]?.image);
    assert.equal(identicalTop6, false, 'Hai lần gọi liên tiếp phải xáo trộn ngẫu nhiên');
    for (let i = 1; i < r1.data.length; i++) {
      if (r1.data[i].province) {
        assert.notEqual(r1.data[i].province, r1.data[i - 1].province, 'Không để 2 ảnh cùng tỉnh liên tiếp');
      }
    }
  } finally {
    await new Promise(resolve => server.close(resolve));
  }

  // Verify HeroSlideshow rolling 2-slot DOM & shuffle bag in VM
  const heroScript = fs.readFileSync(path.join(__dirname, '../public/js/hero-slideshow.js'), 'utf8');
  const makeEl = (tag = 'div') => ({
    tagName: tag.toUpperCase(),
    className: '',
    dataset: {},
    children: [],
    attrs: {},
    innerHTML: '',
    classList: {
      set: new Set(),
      add(c) { this.set.add(c); },
      remove(...cs) { cs.forEach(c => this.set.delete(c)); },
      contains(c) { return this.set.has(c); }
    },
    setAttribute(k, v) { this.attrs[k] = v; },
    appendChild(c) { this.children.push(c); return c; },
    insertBefore(c) { this.children.unshift(c); return c; },
    replaceChild(n, o) { const i = this.children.indexOf(o); if (i >= 0) this.children[i] = n; },
    addEventListener() {},
    querySelector(sel) {
      if (sel === 'img') return this.children.find(c => c.tagName === 'IMG') || null;
      return makeEl('div');
    },
    querySelectorAll() { return []; },
    get offsetWidth() { return 100; }
  });
  const container = makeEl('section');
  const win = {};
  vm.runInNewContext(heroScript, {
    window: win,
    document: {
      createElement: makeEl,
      addEventListener() {},
      hidden: false
    },
    setTimeout, clearTimeout, setInterval: () => 1, clearInterval() {}
  });
  const inst = new win.HeroSlideshow(container, { autoFetchPool: false });
  assert.equal(inst.slotEls.length, 2, 'DOM chỉ dùng cửa sổ động 2 slot (không render hàng trăm thẻ img)');
  assert.ok(inst.pool.length === 5);
  inst.pauseTimer();
});

// ── PHẦN 5: Separate Food, Famous Venues, Specialty Sightseeing & Map Filtering ──
test('PHẦN 5: Tách bạch Bữa ăn / Quán nổi tiếng / Đặc sản ghé thử & đồng bộ đánh số 1-2-3 bản đồ', () => {
  // 5a. Famous venue classification & regional dishes
  assert.equal(isFamousDiningVenue('Bún chả Hương Liên'), true);
  assert.equal(isFamousDiningVenue('Phở Thìn Lò Đúc'), true);
  assert.equal(isFamousDiningVenue('Bánh mì Phượng'), true);
  assert.equal(isFamousDiningVenue('Ăn trưa tự chọn gần hồ'), false);
  const ngheAnDishes = getRegionalRecommendedDishes('Nghệ An');
  assert.ok(ngheAnDishes.some(d => /lươn/i.test(d)), 'Phải có món đặc trưng Nghệ An (lươn)');

  // 5b. Takeaway specialty placed in lunch slot is split into `specialty` (showOnMap=true) + main `food` meal (showOnMap=false)
  const testDay = [{
    day: 1,
    destinations: ['Bắc Ninh'],
    activities: [
      { id: 'p1', time: '08:30 - 10:30', start_time: '08:30', end_time: '10:30', place: 'Chùa Dâu', title: 'Chùa Dâu', type: 'sightseeing', lat: 21.0358, lng: 106.0469 },
      { id: 'sp1', time: '12:00 - 12:45', start_time: '12:00', end_time: '12:45', place: 'Bánh phu thê Đình Bảng', title: 'Bánh phu thê Đình Bảng', type: 'food', foodRole: 'takeaway_gift', lat: 21.1114, lng: 105.9553 },
      { id: 'p2', time: '14:30 - 16:30', start_time: '14:30', end_time: '16:30', place: 'Đền Đô', title: 'Đền Đô', type: 'sightseeing', lat: 21.1131, lng: 105.9578 }
    ]
  }];
  const repaired = validateAndRepairSchedule(testDay, { plan: { destination: 'Bắc Ninh', transportMode: 'car' } });
  const acts = repaired.days[0].activities;
  const specStop = acts.find(a => /Bánh phu thê/i.test(a.place));
  const lunchMeal = acts.find(a => a.type === 'food' && a.mealSlot === 'lunch');
  assert.ok(specStop, 'Phải giữ lại đặc sản Bánh phu thê Đình Bảng');
  assert.equal(specStop.type, 'specialty', 'Đặc sản ghé thử/mua quà phải có type="specialty"');
  assert.equal(specStop.showOnMap, true, 'Điểm specialty phải hiển thị trên bản đồ');
  assert.ok(lunchMeal, 'Phải bổ sung bữa trưa món chính thay vì để bánh quà thay bữa trưa');
  assert.equal(lunchMeal.showOnMap, false, 'Bữa ăn food phải có showOnMap=false');
  assert.ok(Array.isArray(lunchMeal.recommendedDishes) && lunchMeal.recommendedDishes.length >= 2, 'Bữa ăn phải có gợi ý món nên ăn');

  // 5c. PlannerModel & TravelPlannerMap exclude ALL food and number sightseeing + specialty 1, 2, 3 identically
  const stopNums = PlannerModel.mapStopNumbers(acts);
  assert.equal(stopNums.has(String(lunchMeal.id)), false, 'Bữa ăn không được đánh số trên bản đồ');
  const chuaDauStop = acts.find(a => a.type !== 'food' && /Chùa Dâu/.test(a.place));
  const denDoStop = acts.find(a => a.type !== 'food' && /Đền Đô/.test(a.place));
  assert.equal(stopNums.get(String(chuaDauStop.id)), 1);
  assert.equal(stopNums.get(String(specStop.id)), 2);
  assert.equal(stopNums.get(String(denDoStop.id)), 3);

  // Verify TravelPlannerMap skips `food` completely when creating markers!
  const mapScript = fs.readFileSync(path.join(__dirname, '../public/js/planner-map.js'), 'utf8');
  const markersAdded = [];
  const makeNode = () => ({
    children: [], dataset: {}, style: { setProperty() {} }, classList: { add() {}, remove() {} },
    append(...c) { this.children.push(...c); }, replaceChildren(...c) { this.children = c; },
    setAttribute() {}, addEventListener() {}, querySelector() { return null; }
  });
  const win = {
    L: {
      map: () => ({ setView() {}, fitBounds() {}, invalidateSize() {}, closePopup() {}, hasLayer: () => false }),
      tileLayer: () => ({ on() {}, addTo() {} }),
      layerGroup: () => ({ clearLayers() {}, addTo() { return this; } }),
      divIcon: opts => opts,
      marker: (pt, opts) => ({
        point: pt, opts,
        getElement: () => makeNode(),
        on() {},
        addTo() { markersAdded.push({ pt, opts }); return this; }
      }),
      polyline: () => ({ addTo() {} }),
      popup: () => ({ setLatLng() { return this; }, setContent() { return this; }, openOn() {} })
    }
  };
  vm.runInNewContext(mapScript, {
    window: win, document: { createElement: makeNode, createTextNode: makeNode },
    AbortController, AbortSignal, Date, setTimeout, fetch: async () => ({ ok: false })
  });
  const ctrl = win.TravelPlannerMap.create({
    container: Object.assign(makeNode(), { clientWidth: 400, clientHeight: 400 }),
    routes: makeNode()
  });
  ctrl.update([{ id: 'd1', day: 1, activities: acts }], 'd1');
  assert.equal(markersAdded.length, 3, 'Bản đồ chỉ hiện 3 marker (Chùa Dâu, Bánh phu thê, Đền Đô), bỏ qua hoàn toàn bữa ăn');
});

// ── PHẦN 6: Return-to-Origin, Arrival/Departure Windows & Compact Options ──
test('PHẦN 6: Quay về nơi xuất phát, khung giờ đến/rời đi, số người & mức ngân sách được chuẩn hóa & lưu đầy đủ', () => {
  const plan = normalizeTripInput({
    startingLocation: 'Hà Nội',
    destinations: [{ name: 'Đà Nẵng', days: 2 }, { name: 'Huế', days: 1 }],
    duration: 3,
    returnToOrigin: true,
    arrivalWindow: 'afternoon',
    departureWindow: 'noon',
    participants: 4,
    budgetTier: 'budget'
  });
  assert.equal(plan.returnToOrigin, true);
  assert.equal(plan.endingLocation, 'Hà Nội');
  assert.equal(plan.arrivalWindow, 'afternoon');
  assert.equal(plan.departureWindow, 'noon');
  assert.equal(plan.participants, 4);
  assert.equal(plan.budgetTier, 'Tiết kiệm');
  assert.deepEqual(plan.destinations.map(d => ({ name: d.name, days: d.days })), [
    { name: 'Đà Nẵng', days: 2 },
    { name: 'Huế', days: 1 }
  ]);
});

