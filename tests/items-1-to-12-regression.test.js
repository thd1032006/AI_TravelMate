'use strict';
/**
 * tests/items-1-to-12-regression.test.js
 * Comprehensive automated acceptance & regression tests for Items 1–10 and 12 (Scenarios A–G),
 * plus strict verification that Item 11 (<dialog id="planner-activity">) remains untouched.
 */

const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const { tmpdir } = require('node:os');
const { randomUUID, webcrypto } = require('node:crypto');
const { createContext, runInContext } = require('node:vm');
const Database = require('better-sqlite3');

let workspace;
let database;
let createItineraryService;
let queryCandidatePlaces;
let createTravelAssistant;
let travelData;

before(async () => {
  workspace = fs.mkdtempSync(path.join(tmpdir(), 'travel-trip-items1-12-'));
  process.env.TRAVEL_TRIP_DB_PATH = path.join(workspace, 'items.db');
  const source = new Database(path.join(__dirname, '../database/travelmate.db'), { readonly: true, fileMustExist: true });
  try { await source.backup(process.env.TRAVEL_TRIP_DB_PATH); } finally { source.close(); }

  database = require('../database/db');
  database.initSchema();
  ({ createItineraryService, queryCandidatePlaces } = require('../backend/services/itinerary.service'));
  ({ createTravelAssistant } = require('../backend/services/travel-assistant.service'));
  travelData = require('../api/services/travel-data');
});

after(() => {
  database?.close();
  if (workspace) fs.rmSync(workspace, { recursive: true, force: true });
});

// ── SCENARIO A: Floating Chatbox — Initial exploration -> Details -> Food -> Planner Handoff (Item 10) ──
test('Kịch bản A (Mục 10): Chatbox nổi "Tôi muốn đi Hà Giang" -> "3 ngày, đi với người yêu" -> "Ở đó nên ăn gì?" -> "Lập lịch giúp tôi"', async () => {
  const providerCalls = [];
  const assistant = createTravelAssistant({
    travelData,
    provider: {
      assertConfigured() {},
      async generateJson({ input }) {
        providerCalls.push(input);
        const msg = input.message || '';
        if (/3 ngày.*người yêu/i.test(msg)) {
          assert.equal(input.knownPlace, 'Hà Giang');
          assert.equal(input.preferences.duration, 3);
          assert.equal(input.preferences.participants, 2);
          assert.equal(input.preferences.travelStyle, 'Cặp đôi');
          return {
            intent: 'reply',
            reply: 'Với 3 ngày đi Hà Giang cùng người yêu, hai bạn có thể đi nhịp nhẹ qua Đồng Văn, đèo Mã Pí Lèng và sông Nho Quế. Bạn muốn mình gợi ý món ngon hay mở trình lập lịch trình cho chuyến này?'
          };
        }
        if (/ăn gì/i.test(msg)) {
          assert.equal(input.knownPlace, 'Hà Giang');
          assert.equal(input.isFoodQuestion, true);
          return {
            intent: 'reply',
            reply: 'Ở Hà Giang bạn nên thử cháo ấu tẩu buổi tối, phở chua, bánh cuốn trứng Đồng Văn và lẩu gà đen vùng cao.'
          };
        }
        return { intent: 'reply', reply: 'Mình có thể hỗ trợ thêm gì cho chuyến đi của bạn?' };
      }
    }
  });

  // Turn 1: "Tôi muốn đi Hà Giang" -> asks clarifying question ONLY, ZERO Hoàng Su Phì / place cards, ZERO draft!
  const t1 = await assistant.chat({ message: 'Tôi muốn đi Hà Giang', surface: 'floating' });
  assert.equal(t1.responseType, 'clarify');
  assert.match(t1.reply, /Hà Giang/);
  assert.match(t1.reply, /mấy ngày|thời gian/i);
  assert.deepEqual(t1.places, []);
  assert.equal(t1.showPlaceCards, false);
  assert.equal(t1.draft, undefined);
  assert.deepEqual(t1.actions, []);
  assert.equal(t1.context.destination, 'Hà Giang');

  // Turn 2: "3 ngày, đi với người yêu" -> remembers Hà Giang + 3 ngày + Cặp đôi, NO auto-itinerary, NO place cards!
  const t2 = await assistant.chat({
    message: '3 ngày, đi với người yêu',
    surface: 'floating',
    context: t1.context,
    history: [{ role: 'user', content: 'Tôi muốn đi Hà Giang' }, { role: 'assistant', content: t1.reply }]
  });
  assert.equal(t2.draft, undefined);
  assert.deepEqual(t2.places, []);
  assert.equal(t2.context.destination, 'Hà Giang');
  assert.equal(t2.context.preferences.duration, 3);
  assert.equal(t2.context.preferences.participants, 2);
  assert.equal(t2.context.preferences.travelStyle, 'Cặp đôi');
  assert.equal(t2.context.offeredPlanner, true);

  // Turn 2b: "Được" immediately after offer -> transfers context to Planner Handoff without generating multi-day timeline inside popup!
  const t2Agree = await assistant.chat({
    message: 'Được',
    surface: 'floating',
    context: t2.context,
    history: [
      { role: 'user', content: 'Tôi muốn đi Hà Giang' },
      { role: 'assistant', content: t1.reply },
      { role: 'user', content: '3 ngày, đi với người yêu' },
      { role: 'assistant', content: t2.reply }
    ]
  });
  assert.equal(t2Agree.responseType, 'handoff_planner');
  assert.equal(t2Agree.draft, undefined);
  assert.equal(t2Agree.plannerHandoff.destination, 'Hà Giang');
  assert.equal(t2Agree.plannerHandoff.duration, 3);
  assert.equal(t2Agree.plannerHandoff.travelStyle, 'Cặp đôi');
  assert.equal(t2Agree.actions[0]?.type, 'open_planner');

  // Turn 3: "Ở đó nên ăn gì?" -> resolves "ở đó" = Hà Giang, food-only answer, ZERO sightseeing cards, ZERO draft!
  const t3 = await assistant.chat({
    message: 'Ở đó nên ăn gì?',
    surface: 'floating',
    context: t2.context,
    history: [
      { role: 'user', content: 'Tôi muốn đi Hà Giang' },
      { role: 'assistant', content: t1.reply },
      { role: 'user', content: '3 ngày, đi với người yêu' },
      { role: 'assistant', content: t2.reply }
    ]
  });
  assert.equal(t3.draft, undefined);
  assert.deepEqual(t3.places, []);
  assert.match(t3.reply, /cháo ấu tẩu|phở chua|bánh cuốn|Hà Giang/i);
  assert.equal(t3.context.destination, 'Hà Giang');

  // Turn 4: "Lập lịch giúp tôi" -> clean planner handoff carrying full session context (NO timeline table in small popup!)
  const t4 = await assistant.chat({
    message: 'Lập lịch giúp tôi',
    surface: 'floating',
    context: t3.context,
    history: [
      { role: 'user', content: 'Tôi muốn đi Hà Giang' },
      { role: 'assistant', content: t1.reply },
      { role: 'user', content: '3 ngày, đi với người yêu' },
      { role: 'assistant', content: t2.reply },
      { role: 'user', content: 'Ở đó nên ăn gì?' },
      { role: 'assistant', content: t3.reply }
    ]
  });
  assert.equal(t4.responseType, 'handoff_planner');
  assert.equal(t4.draft, undefined);
  assert.deepEqual(t4.places, []);
  assert.equal(t4.plannerHandoff.destination, 'Hà Giang');
  assert.equal(t4.plannerHandoff.duration, 3);
  assert.equal(t4.plannerHandoff.participants, 2);
  assert.equal(t4.plannerHandoff.travelStyle, 'Cặp đôi');
  assert.equal(t4.actions[0]?.url, '/planner.html?draft=assistant');
});

// ── SCENARIO B: Floating Chatbox — Weather -> Yes/No raincoat -> Switch to Huế 3 places (Item 10) ──
test('Kịch bản B (Mục 10): Thời tiết Đà Nẵng cuối tuần -> "Có nên mang áo mưa không?" -> "Gợi ý 3 điểm ở Huế"', async () => {
  const mockTravelData = {
    ...travelData,
    getForecast: async (place, dates) => ({
      status: 'ok',
      place,
      source: { name: 'Open-Meteo', url: 'https://open-meteo.com/' },
      fetchedAt: new Date().toISOString(),
      days: [
        { date: dates?.startDate || '2026-12-05', low: 22, high: 28, description: 'Mưa rào nhẹ', rainProbability: 72 },
        { date: dates?.endDate || '2026-12-06', low: 21, high: 27, description: 'Có mây, mưa rải rác', rainProbability: 55 }
      ]
    })
  };
  const assistant = createTravelAssistant({
    travelData: mockTravelData,
    provider: {
      assertConfigured() {},
      async generateJson({ input }) {
        if (/áo mưa/i.test(input.message)) {
          return {
            intent: 'advice',
            reply: 'Có, bạn nên mang theo áo mưa gọn nhẹ vì cuối tuần ở Đà Nẵng xác suất mưa đạt 55–72%.'
          };
        }
        return { intent: 'forecast', reply: 'Dự báo Đà Nẵng cuối tuần có mưa.' };
      }
    }
  });

  // Turn 1: Weather only for Đà Nẵng weekend
  const w1 = await assistant.chat({ message: 'Cuối tuần này Đà Nẵng có mưa không?', surface: 'floating' });
  assert.equal(w1.weather.place.name, 'Đà Nẵng');
  assert.equal(w1.weather.days.length, 2);
  assert.deepEqual(w1.places, []);
  assert.equal(w1.draft, undefined);
  assert.equal(w1.context.destination, 'Đà Nẵng');

  // Turn 2: Yes/no follow-up keeping Đà Nẵng weekend context
  const w2 = await assistant.chat({
    message: 'Có nên mang áo mưa không?',
    surface: 'floating',
    context: w1.context,
    history: [{ role: 'user', content: 'Cuối tuần này Đà Nẵng có mưa không?' }, { role: 'assistant', content: w1.reply }]
  });
  assert.match(w2.reply, /^(?:Có|Nên)(?:[\s,.!:]|$)/i);
  assert.match(w2.reply, /Đà Nẵng|mưa|áo mưa/i);
  assert.deepEqual(w2.places, []);
  assert.equal(w2.draft, undefined);
  assert.equal(w2.context.destination, 'Đà Nẵng');

  // Turn 3: Switch cleanly to Huế, return exact 3 grounded Huế places, NO weather, NO draft!
  const w3 = await assistant.chat({
    message: 'Gợi ý 3 điểm ở Huế',
    surface: 'floating',
    context: w2.context,
    history: [
      { role: 'user', content: 'Cuối tuần này Đà Nẵng có mưa không?' },
      { role: 'assistant', content: w1.reply },
      { role: 'user', content: 'Có nên mang áo mưa không?' },
      { role: 'assistant', content: w2.reply }
    ]
  });
  assert.equal(w3.intent, 'recommend');
  assert.equal(w3.weather, null);
  assert.equal(w3.draft, undefined);
  assert.equal(w3.context.destination, 'Huế');
  assert.equal(w3.places.length, 3);
  assert.ok(w3.places.every(p => p.destinationName === 'Huế'));
});

// ── SCENARIO C: AI Personalization — Relaxed Family vs Active Friends + Culinary + MustVisit (Item 9) ──
test('Kịch bản C (Mục 9): Phân hóa rõ hồ sơ "Gia đình + Nghỉ dưỡng" vs "Bạn bè + Khám phá + Ẩm thực", ưu tiên mustVisit & khử trùng lặp', async () => {
  const captures = [];
  const planner = createItineraryService({
    travelData,
    provider: {
      assertConfigured() {},
      async generateJson({ system, input }) {
        captures.push({ system, input });
        const cands = input.candidate_places;
        const p1 = cands[0] || { name: 'Bãi biển Mỹ Khê', id: 'poi:danang:bai-bien-my-khe' };
        const p2 = cands[1] || { name: 'Bán đảo Sơn Trà', id: 'poi:20:att:2' };
        const p3 = cands[2] || { name: 'Ngũ Hành Sơn', id: 'poi:20:att:3' };
        return {
          summary: `Lịch ${input.pace_mode} tại ${input.destinations[0]}.`,
          assumptions: [],
          budgetSuggestions: [],
          days: input.dates.map((date, idx) => ({
            day: idx + 1,
            date,
            title: `Ngày ${idx + 1}`,
            destinations: [input.destinations[0]],
            activities: idx === 0
              ? [
                { time: '09:00 - 11:00', place: p1.name, placeId: p1.id, description: 'Tham quan điểm 1.', type: 'sightseeing', estimatedCost: 0, transport: 'Ô tô' },
                { time: '14:30 - 16:30', place: p2.name, placeId: p2.id, description: 'Tham quan điểm 2.', type: 'sightseeing', estimatedCost: 0, transport: 'Ô tô' }
              ]
              : [
                // Intentionally repeat p1 on Day 2 to verify server cross-day semantic deduplication repair!
                { time: '09:00 - 11:00', place: `Tham quan ${p1.name}`, description: 'Lặp điểm ngày 1.', type: 'sightseeing', estimatedCost: 0, transport: 'Ô tô' },
                { time: '14:30 - 16:30', place: p3.name, placeId: p3.id, description: 'Tham quan điểm 3.', type: 'sightseeing', estimatedCost: 0, transport: 'Ô tô' }
              ]
          }))
        };
      }
    }
  });

  const relaxedPlan = await planner.generate({
    startingLocation: 'Hà Nội',
    destinations: [{ name: 'Đà Nẵng', id: 20 }],
    duration: 2,
    participants: 4,
    travelStyles: ['Gia đình', 'Nghỉ dưỡng'],
    interests: ['Biển & Hải đảo'],
    budgetTier: 'Vừa phải',
    mustVisit: ['Cầu Rồng']
  });

  const activePlan = await planner.generate({
    startingLocation: 'Hà Nội',
    destinations: [{ name: 'Đà Nẵng', id: 20 }],
    duration: 2,
    participants: 4,
    travelStyles: ['Bạn bè', 'Ẩm thực'],
    interests: ['Khám phá & Sinh thái', 'Đô thị & Giải trí'],
    budgetTier: 'Tiết kiệm'
  });

  assert.equal(relaxedPlan.isAiGenerated, true);
  assert.equal(relaxedPlan.paceMode, 'relaxed');
  assert.equal(activePlan.paceMode, 'active');
  assert.match(captures[0].system, /NHỊP ĐỘ GIA ĐÌNH \/ NGHỈ DƯỠNG/);
  assert.match(captures[1].system, /NHỊP ĐỘ BẠN BÈ \/ KHÁM PHÁ/);
  assert.match(captures[1].system, /Phong cách Ẩm thực/);
  assert.match(captures[0].input.candidate_places[0].name, /Cầu Rồng/i, 'Điểm mustVisit phải được đẩy lên đầu danh sách ứng viên');

  // Verify cross-day renamed duplicate was repaired automatically!
  const day1First = relaxedPlan.days[0].activities[0].place;
  const day2Places = relaxedPlan.days[1].activities.map(a => a.place);
  assert.ok(!day2Places.includes(day1First), `Ngày 2 không được lặp lại "${day1First}" của ngày 1`);
  assert.ok(relaxedPlan.scheduleRepairs.some(r => /tránh lặp lịch/.test(r)));
});

// ── SCENARIO D: Bắc Ninh -> Cao Bằng, Pác Bó verification, origin exclusion, no fake coords (Items 1 & 9) ──
test('Kịch bản D (Mục 1 & 9): Bắc Ninh -> Cao Bằng, gộp trùng Pác Bó về tọa độ xác minh, loại điểm Bắc Ninh lẫn vào Cao Bằng, không bịa tọa độ', async () => {
  const cbCandidates = queryCandidatePlaces('Cao Bằng', 2, 50, {});
  const pacBoMatches = cbCandidates.filter(c => /p[aá]c\s+[bp][oó]/i.test(c.name));
  assert.equal(pacBoMatches.length, 1, 'Các bản ghi Pác Bó/Pác Pó trùng nhau phải được gộp thành 1 ứng viên duy nhất');
  assert.equal(pacBoMatches[0].lat, 22.65);
  assert.equal(pacBoMatches[0].lng, 105.91667);

  const planner = createItineraryService({
    travelData,
    provider: {
      assertConfigured() {},
      async generateJson() {
        return {
          summary: 'Hành trình 2 ngày khám phá Cao Bằng từ Bắc Ninh.',
          assumptions: [],
          budgetSuggestions: [],
          days: [
            {
              day: 1, date: null, title: 'Khám phá Pác Bó', destinations: ['Cao Bằng'],
              activities: [
                // Model erroneously leaks an origin attraction (Đền Đô - Bắc Ninh) into Cao Bằng day!
                { time: '08:00 - 09:00', place: 'Đền Đô', description: 'Ghé thăm Đền Đô.', type: 'culture', estimatedCost: 0, transport: 'Ô tô' },
                // Model writes "Hang Pác Bó" without placeId -> MUST match verified Pác Bó!
                { time: '09:30 - 11:30', place: 'Hang Pác Bó', description: 'Tham quan khu di tích lịch sử Pác Bó.', type: 'culture', estimatedCost: 50000, transport: 'Ô tô' },
                // Verified place -> MUST carry verified real coordinates
                { time: '14:30 - 16:30', place: 'Thác Bản Giốc', description: 'Ngắm thác Bản Giốc.', type: 'sightseeing', estimatedCost: 90000, transport: 'Ô tô' }
              ]
            },
            {
              day: 2, date: null, title: 'Đèo Mẻ Pia', destinations: ['Cao Bằng'],
              activities: [
                // Unverified coordinate place -> MUST remain unverified (no fake coords!)
                { time: '09:00 - 11:30', place: 'Đèo Mẻ Pia', description: 'Ngắm cung đèo 14 tầng.', type: 'sightseeing', estimatedCost: 0, transport: 'Ô tô' }
              ]
            }
          ]
        };
      }
    }
  });

  const plan = await planner.generate({
    startingLocation: 'Bắc Ninh',
    destinations: [{ name: 'Cao Bằng', id: 2 }],
    duration: 2,
    participants: 2
  });

  const allActs = plan.days.flatMap(d => d.activities);
  assert.ok(!allActs.some(a => /Đền Đô/i.test(a.place)), 'Điểm tham quan thuộc nơi xuất phát (Bắc Ninh) KHÔNG được lọt vào ngày tham quan Cao Bằng');
  const pacBo = allActs.find(a => /Pác Bó/i.test(a.place));
  assert.ok(pacBo, 'Pác Bó phải có trong lịch');
  assert.equal(pacBo.locationStatus, 'verified');
  assert.equal(pacBo.lat, 22.65);
  assert.equal(pacBo.lng, 105.91667);
  const banGioc = allActs.find(a => /Thác Bản Giốc/i.test(a.place));
  assert.ok(banGioc);
  assert.equal(banGioc.locationStatus, 'verified');
  const mePia = allActs.find(a => /Đèo Mẻ Pia/i.test(a.place));
  assert.ok(mePia);
  assert.equal(mePia.locationStatus, 'unverified');
  assert.equal(mePia.lat, undefined, 'Điểm chưa xác minh tọa độ KHÔNG được tự sinh tọa độ hay lấy tâm tỉnh/Hà Nội');
  assert.equal(mePia.lng, undefined);
});

// ── SCENARIO E (Backend part): Advisory vs Revise on Created Itinerary (Item 5) ──
test('Kịch bản E (Mục 5 backend): Hỏi gợi ý trời mưa chiều ngày 2 KHÔNG sửa lịch; Nhờ AI đổi giữ nguyên bữa tối & ngày khác', async () => {
  const trip = {
    title: 'Đà Nẵng · 3 ngày 2 đêm',
    destination: 'Đà Nẵng',
    destinationId: 20,
    destinations: [{ name: 'Đà Nẵng', id: 20, scopeMode: 'all', formerCodes: [] }],
    duration: 3,
    participants: 2,
    isAiGenerated: true,
    days: [
      { id: 'd1', day: 1, date: null, title: 'Ngày 1', destinations: ['Đà Nẵng'], activities: [
        { id: 'a1', time: '09:00 - 11:00', start_time: '09:00', end_time: '11:00', period: 'morning', place: 'Bãi biển Mỹ Khê', title: 'Bãi biển Mỹ Khê', type: 'sightseeing', transport: 'Taxi' }
      ] },
      { id: 'd2', day: 2, date: null, title: 'Ngày 2', destinations: ['Đà Nẵng'], activities: [
        { id: 'a2', time: '09:00 - 11:00', start_time: '09:00', end_time: '11:00', period: 'morning', place: 'Ngũ Hành Sơn', title: 'Ngũ Hành Sơn', type: 'sightseeing', transport: 'Taxi' },
        { id: 'a3', time: '14:30 - 16:30', start_time: '14:30', end_time: '16:30', period: 'afternoon', place: 'Bán đảo Sơn Trà', title: 'Bán đảo Sơn Trà', type: 'sightseeing', transport: 'Taxi' },
        { id: 'a4', time: '19:00 - 20:30', start_time: '19:00', end_time: '20:30', period: 'evening', place: 'Ăn tối Hải sản Bé Mặn', title: 'Ăn tối Hải sản Bé Mặn', type: 'food', transport: 'Taxi' }
      ] },
      { id: 'd3', day: 3, date: null, title: 'Ngày 3', destinations: ['Đà Nẵng'], activities: [
        { id: 'a5', time: '09:00 - 11:00', start_time: '09:00', end_time: '11:00', period: 'morning', place: 'Chợ Hàn', title: 'Chợ Hàn', type: 'shopping', transport: 'Đi bộ' }
      ] }
    ]
  };

  const assistant = createTravelAssistant({
    travelData,
    provider: {
      assertConfigured() {},
      async generateJson({ input }) {
        if (input.instruction) {
          return {
            reason: 'Đổi hoạt động ngoài trời chiều ngày 2 sang Bảo tàng Điêu khắc Chăm (trong nhà), giữ nguyên bữa tối.',
            activities: [{
              time: '14:30 - 16:30', place: 'Bảo tàng Điêu khắc Chăm',
              description: 'Tham quan không gian trưng bày trong nhà tránh mưa.', type: 'culture', estimatedCost: 120000, transport: 'Taxi'
            }],
            budgetSuggestions: []
          };
        }
        return {
          intent: 'advice',
          reply: 'Nếu chiều ngày 2 trời mưa gần trung tâm Đà Nẵng, bạn có thể ghé Bảo tàng Điêu khắc Chăm hoặc Bảo tàng Đà Nẵng vì đều là điểm tham quan trong nhà.'
        };
      }
    }
  });

  // 1. Advisory question MUST NOT mutate itinerary or produce revision draft!
  const advise = await assistant.chat({
    message: 'Chiều ngày 2 gần đây có điểm nào hợp nếu trời mưa?',
    surface: 'planner_inline',
    draft: trip,
    context: { destination: 'Đà Nẵng', destinationId: 20 }
  });
  assert.equal(advise.draft, undefined, 'Hỏi gợi ý tuyệt đối không tự sửa lịch');
  assert.match(advise.reply, /Bảo tàng|trong nhà/i);

  // 2. Revision command -> targets Day 2 afternoon ONLY, preserves Day 1, Day 3, Day 2 morning & Day 2 dinner!
  const revised = await assistant.chat({
    message: 'Đổi hoạt động ngoài trời chiều ngày 2 sang điểm trong nhà gần đó, giữ nguyên bữa tối',
    surface: 'planner_inline',
    draft: trip,
    context: { destination: 'Đà Nẵng', destinationId: 20 }
  });
  assert.equal(revised.intent, 'revise');
  assert.equal(revised.revision.day, 2);
  assert.equal(revised.revision.period, 'afternoon');
  assert.deepEqual(revised.draft.days[0], trip.days[0], 'Ngày 1 giữ nguyên');
  assert.deepEqual(revised.draft.days[2], trip.days[2], 'Ngày 3 giữ nguyên');
  const d2Acts = revised.draft.days[1].activities;
  assert.ok(d2Acts.some(a => a.place === 'Ngũ Hành Sơn'), 'Sáng ngày 2 giữ nguyên');
  assert.ok(d2Acts.some(a => a.place === 'Bảo tàng Điêu khắc Chăm'), 'Chiều ngày 2 đã đổi sang điểm trong nhà');
  assert.ok(d2Acts.some(a => a.place === 'Ăn tối Hải sản Bé Mặn'), 'Bữa tối ngày 2 giữ nguyên');
});

// ── SCENARIO D & E (Frontend Planner): Items 2, 3, 4, 5 inline edit + Item 11 protection ──
test('Kịch bản D/E (Frontend Mục 2, 3, 4, 5): Loading AI, chặn gửi trùng, hủy phản hồi trễ, ẩn chi phí AI, định vị trong web và Chỉnh nhanh trên thẻ', async () => {
  const load = file => fs.readFileSync(path.join(__dirname, '..', 'public', file), 'utf8');
  const elements = new Map();
  const listeners = new Map();

  function makeNode(tag) {
    const attrs = new Map();
    const classes = new Set();
    const lists = {};
    let text = '';
    let value = '';
    return {
      tagName: tag.toUpperCase(), dataset: {}, children: [], files: [], handlers: {}, hidden: false,
      disabled: false, checked: false, open: false, style: { setProperty() {} },
      classList: {
        add: (...n) => n.forEach(x => classes.add(x)),
        remove: (...n) => n.forEach(x => classes.delete(x)),
        toggle: (x, f) => { const on = f !== undefined ? Boolean(f) : !classes.has(x); if (on) classes.add(x); else classes.delete(x); return on; },
        contains: x => classes.has(x)
      },
      get className() { return [...classes].join(' '); },
      set className(v) { classes.clear(); String(v || '').split(/\s+/).filter(Boolean).forEach(x => classes.add(x)); },
      get value() { return value; }, set value(v) { value = String(v); },
      get textContent() { return text + this.children.map(c => c.textContent).join(''); },
      set textContent(v) { text = String(v); this.replaceChildren(); },
      get lastElementChild() { return this.children.at(-1); },
      append(...c) { c.forEach(x => { if (x && typeof x === 'object') x.parentNode = this; }); this.children.push(...c); },
      add(c) { if (!this.children.length) this.value = c.value; this.append(c); },
      replaceChildren(...c) { c.forEach(x => { if (x && typeof x === 'object') x.parentNode = this; }); this.children = c; },
      remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(x => x !== this); },
      setAttribute(k, v) { attrs.set(k, String(v)); },
      getAttribute(k) { return attrs.get(k) ?? null; },
      toggleAttribute(k, on) { if (on) attrs.set(k, ''); else attrs.delete(k); },
      querySelectorAll(sel) {
        const match = n => {
          if (sel === '[aria-pressed="true"]') return n.getAttribute('aria-pressed') === 'true';
          if (sel === '[data-activity-id]') return n.dataset.activityId != null;
          if (sel.startsWith('.')) return n.className?.split(' ').includes(sel.slice(1));
          return n.tagName === sel.toUpperCase();
        };
        return this.children.flatMap(n => [...(match(n) ? [n] : []), ...n.querySelectorAll(sel)]);
      },
      querySelector(sel) { return this.querySelectorAll(sel)[0] ?? null; },
      addEventListener(name, fn) {
        (lists[name] ||= []).push(fn);
        this.handlers[name] = (...a) => { let r; for (const f of lists[name]) r = f(...a); return r; };
      },
      dispatchEvent(e) { return this.handlers[e.type]?.(e); },
      focus() {}, closest() { return null; }, scrollIntoView() {}, reset() {},
      showModal() { this.open = true; }, close() { this.open = false; },
      setCustomValidity() {}, reportValidity() {}
    };
  }

  const html = load('planner.html');
  for (const m of html.matchAll(/<([a-z][a-z0-9]*)\b([^>]*\bid="([^"]+)"[^>]*)>/gi)) {
    const n = makeNode(m[1]);
    n.id = m[3];
    n.hidden = /\bhidden\b/.test(m[2]);
    const val = m[2].match(/\bvalue="([^"]*)"/i);
    if (val) n.value = val[1];
    elements.set(n.id, n);
  }
  const storage = () => { const map = new Map(); return { get length() { return map.size; }, key: i => [...map.keys()][i], getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)), removeItem: k => map.delete(k) }; };

  const focusedStops = [];
  const savedUpdates = [];
  let failSaveOnce = true;
  let resolveGen;
  let genCalls = 0;

  const doc = {
    createElement: makeNode,
    getElementById: id => elements.get(id) || null,
    querySelectorAll: () => [],
    addEventListener: (k, fn) => listeners.set(k, fn),
    dispatchEvent: e => listeners.get(e.type)?.(e)
  };
  const win = {
    location: { origin: 'http://localhost', href: 'http://localhost/planner.html', assign() {} },
    crypto: webcrypto,
    matchMedia: () => ({ matches: false }),
    TravelPlannerMap: {
      create: () => ({
        update() {},
        select(id) { focusedStops.push({ method: 'select', id }); return true; },
        focusStop(id) { focusedStops.push({ method: 'focusStop', id }); return true; },
        invalidateSize() {}
      })
    }
  };
  const API = {
    auth: { getCurrentUser: () => ({ id: 9 }), getToken: () => 'tok' },
    trips: {
      async generateItinerary(payload) {
        genCalls++;
        if (genCalls === 1) {
          return new Promise((_res, rej) => { resolveGen = () => rej(new Error('AI tạm quá tải')); });
        }
        return {
          success: true,
          data: {
            ...payload,
            isAiGenerated: true,
            summary: 'Hành trình khám phá Cao Bằng.',
            assumptions: ['Kiểm tra giờ mở cửa.'],
            days: [
              {
                id: 'cb-d1', day: 1, title: 'Pác Bó', destinations: ['Cao Bằng'],
                activities: [
                  { id: 'act-pacbo', time: '09:00 - 11:30', start_time: '09:00', end_time: '11:30', place: 'Khu di tích quốc gia đặc biệt Pác Bó', title: 'Khu di tích quốc gia đặc biệt Pác Bó', address: 'Xã Trường Hà, Huyện Hà Quảng, Tỉnh Cao Bằng', lat: 22.65, lng: 105.91667, locationStatus: 'verified', estimatedCost: 250000, type: 'culture' },
                  { id: 'act-bangioc', time: '14:30 - 16:30', start_time: '14:30', end_time: '16:30', place: 'Thác Bản Giốc', title: 'Thác Bản Giốc', address: 'Chưa xác minh địa chỉ cụ thể', locationStatus: 'unverified', estimatedCost: 150000, type: 'sightseeing' }
                ]
              },
              { id: 'cb-d2', day: 2, title: 'Hồ Thang Hen', destinations: ['Cao Bằng'], activities: [] }
            ]
          }
        };
      },
      async create(payload) {
        return { success: true, data: { id: 77, version: 1, daysVersion: 'dv1', ...payload } };
      },
      async update(id, payload) {
        savedUpdates.push(JSON.parse(JSON.stringify(payload)));
        if (failSaveOnce) {
          failSaveOnce = false;
          throw new Error('Mất kết nối máy chủ');
        }
        return { success: true, data: { id, version: 2, daysVersion: 'dv2' } };
      }
    },
    request: async route => route === '/destinations' ? { data: [] } : { data: [] }
  };

  const ctx = createContext({
    window: win, document: doc, location: win.location, API,
    Option: function Option(t, v) { return Object.assign(makeNode('option'), { textContent: t, value: v }); },
    URL, URLSearchParams, Event, AbortController, crypto: webcrypto,
    requestAnimationFrame: cb => cb(), history: { replaceState() {} },
    sessionStorage: storage(), localStorage: storage(), setTimeout, clearTimeout
  });
  runInContext(load('js/vietnam-admin-2025.js'), ctx);
  runInContext(load('js/itinerary-preview.js'), ctx);
  win.TravelItinerary.attachRevision = () => ({ setDay() {} });
  runInContext(load('js/planner-model.js'), ctx);
  runInContext(load('js/pages/planner.js'), ctx);
  doc.dispatchEvent(new Event('DOMContentLoaded'));

  // Fill form: Bắc Ninh -> Cao Bằng, 2 days
  elements.get('start-location').value = 'Bắc Ninh';
  elements.get('primary-destination').value = 'Cao Bằng';
  elements.get('undecided-dates').checked = true;
  elements.get('trip-duration').value = '2';

  // Trigger generate #1 -> loading box shows IMMEDIATELY, duplicate submit blocked!
  const p1 = elements.get('trip-planner-form').handlers.submit({ preventDefault() {} });
  assert.equal(elements.get('planner-ai-loading').hidden, false, 'Khung chờ AI phải hiện ngay khi bấm tạo');
  assert.match(elements.get('planner-form-status').textContent, /Đang lập lịch trình cho chuyến đi của bạn/);
  assert.equal(elements.get('generate-ai-btn').disabled, true);
  // Duplicate click while generating -> ignored!
  await elements.get('trip-planner-form').handlers.submit({ preventDefault() {} });
  assert.equal(genCalls, 1, 'Phải chặn bấm gửi trùng khi đang tạo');

  // Simulate error -> exits loading, preserves inputs, reveals Retry button!
  resolveGen();
  await p1;
  assert.equal(elements.get('planner-ai-loading').hidden, true);
  assert.equal(elements.get('planner-ai-error-actions').hidden, false, 'Phải hiện nút Thử lại khi lỗi');
  assert.equal(elements.get('start-location').value, 'Bắc Ninh');
  assert.equal(elements.get('primary-destination').value, 'Cao Bằng');

  // Click Retry -> succeeds and renders AI proposal
  elements.get('planner-retry-ai-btn').handlers.click();
  await new Promise(r => setImmediate(r));
  assert.equal(genCalls, 2);
  assert.equal(elements.get('planner-workspace').hidden, false);

  // Item 3: NO AI estimated cost labels ("Dự kiến 250.000", "Chi phí dự kiến") anywhere on AI proposal!
  const proposalText = elements.get('planner-days').textContent + ' ' + elements.get('planner-proposal-summary').textContent;
  assert.doesNotMatch(proposalText, /Dự kiến\s*250|Dự kiến\s*150|Chi phí dự kiến/i, 'Kết quả AI không được hiện nhãn Dự kiến 250.000 đ');

  // Item 4: Click "Xem trên bản đồ" on Pác Bó -> focuses in-app map with focusStop!
  const locateBtn = elements.get('planner-days').querySelector('.planner-locate-btn');
  assert.ok(locateBtn, 'Điểm đã có tọa độ phải có nút Xem trên bản đồ');
  locateBtn.handlers.click();
  assert.equal(focusedStops.at(-1).method, 'focusStop');
  assert.equal(focusedStops.at(-1).id, 'act-pacbo');

  // Unverified place (Thác Bản Giốc) shows "Chưa xác định vị trí", clicking it does NOT pan map!
  assert.match(elements.get('planner-days').textContent, /Chưa xác định vị trí/);
  const focusCountBefore = focusedStops.length;
  const links = elements.get('planner-days').querySelectorAll('.planner-activity-link');
  links[1].handlers.click();
  assert.equal(focusedStops.length, focusCountBefore, 'Điểm chưa xác minh tọa độ không được đẩy bản đồ sang điểm bất kỳ');

  // Apply proposal -> saves trip (id: 77) and still hides AI estimated cost labels!
  elements.get('planner-apply').handlers.click();
  await new Promise(r => setImmediate(r));
  assert.doesNotMatch(elements.get('planner-days').textContent, /Dự kiến\s*250|Dự kiến\s*150/i, 'Lịch AI đã lưu cũng không hiện nhãn Dự kiến chi phí AI');

  // Item 5C: Inline "Chỉnh nhanh" directly on activity card (OUTSIDE Item 11 modal!)
  const quickBtn = elements.get('planner-days').querySelector('.planner-inline-edit-btn');
  assert.ok(quickBtn, 'Phải có nút Chỉnh nhanh trực tiếp trên thẻ hoạt động');
  quickBtn.handlers.click();
  assert.equal(elements.get('planner-activity').open, false, 'Chỉnh nhanh KHÔNG mở modal mục 11');
  const inlineBox = elements.get('planner-days').querySelector('.planner-inline-editor');
  assert.ok(inlineBox, 'Khung chỉnh sửa trực tiếp phải mở ngay trên thẻ');

  // Edit notes & time, trigger save failure -> keeps inline editor OPEN with edited values!
  const notesArea = inlineBox.querySelector('textarea');
  notesArea.value = 'Mang theo áo khoác mỏng cho buổi sáng';
  notesArea.handlers.input();
  const saveBtn = inlineBox.querySelectorAll('button').find(b => /Lưu thay đổi/.test(b.textContent));
  saveBtn.handlers.click();
  await new Promise(r => setImmediate(r));
  const reopenedBox = elements.get('planner-days').querySelector('.planner-inline-editor');
  assert.ok(reopenedBox, 'Khi lưu thất bại, khung chỉnh sửa trực tiếp phải giữ nguyên để thử lại');
  assert.equal(reopenedBox.querySelector('textarea').value, 'Mang theo áo khoác mỏng cho buổi sáng');

  // Retry save -> succeeds and closes inline editor, persists edited notes!
  const retrySaveBtn = reopenedBox.querySelectorAll('button').find(b => /Thử lưu lại/.test(b.textContent));
  retrySaveBtn.handlers.click();
  await new Promise(r => setImmediate(r));
  assert.equal(elements.get('planner-days').querySelector('.planner-inline-editor'), null);
  assert.equal(savedUpdates.at(-1).days[0].activities[0].notes, 'Mang theo áo khoác mỏng cho buổi sáng');
});

// ── SCENARIO F & G: UI Layout (Items 6, 7, 8) + Item 11 Strict Protection Check ──
test('Kịch bản F & G (Mục 6, 7, 8 & bảo toàn Mục 11): Tiêu đề căn giữa, footer rút gọn, thời tiết căn giữa và modal mục 11 nguyên vẹn', () => {
  const plannerHtml = fs.readFileSync(path.join(__dirname, '../public/planner.html'), 'utf8');
  const plannerCss = fs.readFileSync(path.join(__dirname, '../public/css/07-pages/planner.css'), 'utf8');
  const footerHtml = fs.readFileSync(path.join(__dirname, '../public/components/footer.html'), 'utf8');
  const weatherHtml = fs.readFileSync(path.join(__dirname, '../public/weather.html'), 'utf8');
  const travelDataCss = fs.readFileSync(path.join(__dirname, '../public/css/07-pages/travel-data.css'), 'utf8');

  // Item 6: Centered hero with Vietnamese font & generous line-height
  assert.match(plannerHtml, /class="planner-hero-inner"/);
  assert.match(plannerCss, /\.planner-hero\s*\{[\s\S]*text-align:\s*center/);
  assert.match(plannerCss, /\.planner-hero h1\s*\{[\s\S]*Be Vietnam Pro[\s\S]*line-height:\s*1\.3/);

  // Item 7: Compact footer without 3 long columns, payment logos, or duplicate Hỗ trợ 24/7
  assert.match(footerHtml, /Nền tảng du lịch &amp; bản đồ hành trình Travel Trip Việt Nam/);
  assert.match(footerHtml, /href="tel:0966559760"/);
  assert.match(footerHtml, /href="https:\/\/zalo\.me\/0966559760"/);
  assert.match(footerHtml, /href="mailto:dangsmile103@gmail\.com"/);
  assert.match(footerHtml, /www\.traveltrip\.vn/);
  assert.doesNotMatch(footerHtml, /footer-payment|payment-badge|Hỗ trợ 24\/7|footer-column/);
  assert.doesNotMatch(footerHtml, /href="#"/);

  // Item 8: Centered weather hero & "Xem dự báo" on its own centered row below inputs
  assert.match(weatherHtml, /class="travel-data-hero travel-weather-hero"/);
  assert.match(weatherHtml, /class="travel-data-submit-row"[\s\S]*Xem dự báo/);
  assert.match(travelDataCss, /\.travel-weather-hero\s*\{[\s\S]*text-align:\s*center/);
  assert.match(travelDataCss, /\.travel-data-submit-row\s*\{[\s\S]*grid-column:\s*1 \/ -1[\s\S]*justify-content:\s*center/);
  assert.match(travelDataCss, /@media\s*\(max-width:\s*760px\)[\s\S]*\.travel-weather-filters\s*\{[\s\S]*grid-template-columns:\s*1fr/);

  // Item 11 strict boundary: modal "Thêm hoạt động" remains completely intact!
  const modalBlock = plannerHtml.match(/<dialog id="planner-activity"[\s\S]*?<\/dialog>/)?.[0] || '';
  assert.ok(modalBlock.length > 500, 'Modal mục 11 phải tồn tại nguyên vẹn');
  assert.match(modalBlock, /Địa điểm trong danh mục/);
  assert.match(modalBlock, /Hoạt động tự do/);
  assert.match(modalBlock, /id="activity-type"/);
  assert.match(modalBlock, /id="activity-name"/);
  assert.match(modalBlock, /id="activity-address"/);
  assert.match(modalBlock, /id="activity-start"/);
  assert.match(modalBlock, /id="activity-end"/);
  assert.match(modalBlock, /id="activity-cost"/);
  assert.match(modalBlock, /id="activity-notes"/);
});
