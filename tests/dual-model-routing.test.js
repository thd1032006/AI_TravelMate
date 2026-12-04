'use strict';

const assert = require('node:assert/strict');
const { test, afterEach } = require('node:test');
const { randomUUID } = require('node:crypto');

const {
  DEFAULT_MODEL,
  resolveChatModel,
  resolvePlannerModel,
  createGeminiProvider,
} = require('../backend/services/gemini.service');
const { createItineraryService } = require('../backend/services/itinerary.service');
const { createTravelAssistant } = require('../backend/services/travel-assistant.service');

const ORIGINAL_ENV = {
  GEMINI_MODEL: process.env.GEMINI_MODEL,
  GEMINI_PLANNER_MODEL: process.env.GEMINI_PLANNER_MODEL,
  GEMINI_PLANNER_FALLBACK_MODELS: process.env.GEMINI_PLANNER_FALLBACK_MODELS,
};

afterEach(() => {
  if (ORIGINAL_ENV.GEMINI_MODEL === undefined) delete process.env.GEMINI_MODEL;
  else process.env.GEMINI_MODEL = ORIGINAL_ENV.GEMINI_MODEL;

  if (ORIGINAL_ENV.GEMINI_PLANNER_MODEL === undefined) delete process.env.GEMINI_PLANNER_MODEL;
  else process.env.GEMINI_PLANNER_MODEL = ORIGINAL_ENV.GEMINI_PLANNER_MODEL;

  if (ORIGINAL_ENV.GEMINI_PLANNER_FALLBACK_MODELS === undefined) delete process.env.GEMINI_PLANNER_FALLBACK_MODELS;
  else process.env.GEMINI_PLANNER_FALLBACK_MODELS = ORIGINAL_ENV.GEMINI_PLANNER_FALLBACK_MODELS;
});

function extractModelFromUrl(url) {
  const m = /\/v1beta\/models\/([^:]+):generateContent$/.exec(String(url));
  return m ? m[1] : null;
}

function makeDalatTravelData() {
  const dalat = {
    id: 'dest:19',
    destinationId: 19,
    name: 'Đà Lạt',
    timezone: 'Asia/Ho_Chi_Minh',
    latitude: 11.9404,
    longitude: 108.4583,
  };
  const places = [
    { id: 'cp:1', name: 'Hồ Xuân Hương', area: 'Phường 1, Đà Lạt', category: 'tham_quan', destinationId: 19, destinationName: 'Đà Lạt', avg_cost_vnd: 0, avg_duration_min: 90 },
    { id: 'cp:2', name: 'Đồi chè Cầu Đất', area: 'Xuân Trường, Đà Lạt', category: 'tham_quan', destinationId: 19, destinationName: 'Đà Lạt', avg_cost_vnd: 100000, avg_duration_min: 120 },
    { id: 'cp:3', name: 'Thiền viện Trúc Lâm', area: 'Phường 3, Đà Lạt', category: 'tham_quan', destinationId: 19, destinationName: 'Đà Lạt', avg_cost_vnd: 0, avg_duration_min: 90 },
    { id: 'cp:4', name: 'Quảng trường Lâm Viên', area: 'Phường 10, Đà Lạt', category: 'tham_quan', destinationId: 19, destinationName: 'Đà Lạt', avg_cost_vnd: 0, avg_duration_min: 90 },
    { id: 'cp:5', name: 'Bảo tàng Lâm Đồng', area: 'Phường 10, Đà Lạt', category: 'tham_quan', destinationId: 19, destinationName: 'Đà Lạt', avg_cost_vnd: 40000, avg_duration_min: 90 },
    { id: 'cp:6', name: 'Chợ đêm Đà Lạt', area: 'Phường 1, Đà Lạt', category: 'an_uong', destinationId: 19, destinationName: 'Đà Lạt', avg_cost_vnd: 300000, avg_duration_min: 120 },
  ];
  return {
    catalog: () => ({ destinations: [dalat] }),
    resolveLocation: (q) => (/đà lạt|da lat|lâm đồng|lam dong/i.test(String(q || ''))
      ? { status: 'resolved', place: dalat }
      : { status: 'not_found', place: null }),
    lookupLocation: async (q) => (/đà lạt|da lat|lâm đồng|lam dong/i.test(String(q || ''))
      ? { status: 'resolved', place: dalat }
      : { status: 'not_found', place: null }),
    getRecommendations: () => ({ places }),
    getForecast: async () => ({ status: 'out_of_range', days: [], lastDate: '2026-12-10' }),
    parseForecastDates: () => null,
  };
}

function makeDalatPlanResponse(dates) {
  const daySpecs = [
    {
      title: 'Ngày 1: Trung tâm Đà Lạt & Hồ Xuân Hương',
      activities: [
        { time: '09:00', place: 'Hồ Xuân Hương', area: 'Phường 1, Đà Lạt', estimatedCost: 0, description: 'Dạo bộ ven hồ.', type: 'sightseeing', transport: 'Đi bộ', walkingMinutes: 15 },
        { time: '14:30', place: 'Quảng trường Lâm Viên', area: 'Phường 10, Đà Lạt', estimatedCost: 120000, description: 'Tham quan nụ hoa Atiso.', type: 'sightseeing', transport: 'Taxi', walkingMinutes: 15 },
        { time: '19:00', place: 'Chợ đêm Đà Lạt', area: 'Phường 1, Đà Lạt', estimatedCost: 300000, description: 'Thưởng thức bữa tối đặc sản.', type: 'food', transport: 'Đi bộ', walkingMinutes: 20 },
      ],
    },
    {
      title: 'Ngày 2: Đồi chè Cầu Đất & Thiền viện',
      activities: [
        { time: '08:30', place: 'Đồi chè Cầu Đất', area: 'Xuân Trường, Đà Lạt', estimatedCost: 200000, description: 'Săn mây và ngắm đồi chè.', type: 'sightseeing', transport: 'Taxi', walkingMinutes: 20 },
        { time: '14:30', place: 'Thiền viện Trúc Lâm', area: 'Phường 3, Đà Lạt', estimatedCost: 150000, description: 'Tham quan không gian tĩnh lặng bên hồ Tuyền Lâm.', type: 'culture', transport: 'Taxi', walkingMinutes: 15 },
        { time: '19:00', place: 'Bữa tối lẩu gà lá é Đà Lạt', area: 'Phường 1, Đà Lạt', estimatedCost: 350000, description: 'Ăn tối ấm bụng.', type: 'food', transport: 'Taxi', walkingMinutes: 10 },
      ],
    },
    {
      title: 'Ngày 3: Thư giãn & mua quà trước khi về',
      activities: [
        { time: '09:00', place: 'Cà phê sáng ngắm thung lũng', area: 'Phường 3, Đà Lạt', estimatedCost: 160000, description: 'Thưởng thức cà phê Đà Lạt.', type: 'leisure', transport: 'Taxi', walkingMinutes: 10 },
        { time: '14:00', place: 'Chợ Đà Lạt', area: 'Phường 1, Đà Lạt', estimatedCost: 250000, description: 'Mua đặc sản dâu tây, trà atiso.', type: 'shopping', transport: 'Taxi', walkingMinutes: 15 },
      ],
    },
  ];
  return {
    days: dates.map((date, idx) => ({
      day: idx + 1,
      date,
      title: daySpecs[idx % daySpecs.length].title,
      destinations: ['Đà Lạt'],
      activities: daySpecs[idx % daySpecs.length].activities,
    })),
    estimatedTotal: 1530000,
    assumptions: ['Chi phí ước tính cho 2 người, chưa gồm vé di chuyển tới Đà Lạt.'],
    budgetSuggestions: ['Di chuyển bằng xe máy hoặc đặt xe theo tuyến gần nhau để tiết kiệm.'],
  };
}

test('resolveChatModel và resolvePlannerModel hỗ trợ 2 model và tương thích cấu hình cũ', () => {
  assert.equal(resolveChatModel({ GEMINI_MODEL: 'gemini-3.5-flash-lite', GEMINI_PLANNER_MODEL: 'gemini-4-hydrogen' }), 'gemini-3.5-flash-lite');
  assert.equal(resolvePlannerModel({ GEMINI_MODEL: 'gemini-3.5-flash-lite', GEMINI_PLANNER_MODEL: 'gemini-4-hydrogen' }), 'gemini-4-hydrogen');

  // Legacy config: no GEMINI_PLANNER_MODEL -> falls back to GEMINI_MODEL
  assert.equal(resolvePlannerModel({ GEMINI_MODEL: 'gemini-3.5-flash-lite' }), 'gemini-3.5-flash-lite');
  assert.equal(resolvePlannerModel({ GEMINI_MODEL: 'gemini-2.5-flash', GEMINI_PLANNER_MODEL: '   ' }), 'gemini-2.5-flash');

  // Empty env -> falls back to DEFAULT_MODEL
  assert.equal(resolveChatModel({}), DEFAULT_MODEL);
  assert.equal(resolvePlannerModel({}), DEFAULT_MODEL);

  // Strips accidental "models/" prefix
  assert.equal(resolvePlannerModel({ GEMINI_PLANNER_MODEL: 'models/gemini-4-hydrogen' }), 'gemini-4-hydrogen');
});

test('Chatbox nổi dùng GEMINI_MODEL (Flash-Lite), kể cả câu "Có nên đi Đà Lạt 3 ngày không?"', async () => {
  process.env.GEMINI_MODEL = 'gemini-3.5-flash-lite';
  process.env.GEMINI_PLANNER_MODEL = 'gemini-4-hydrogen';

  const sharedKey = randomUUID();
  const calls = [];
  const provider = createGeminiProvider({
    apiKey: sharedKey,
    model: () => resolveChatModel(),
    fetcher: async (url, req) => {
      const calledModel = extractModelFromUrl(url);
      calls.push({ model: calledModel, key: req.headers['x-goog-api-key'] });
      const body = JSON.parse(req.body);
      const userInput = JSON.parse(body.contents[0].parts[0].text);
      return Response.json({
        candidates: [{
          finishReason: 'STOP',
          content: {
            parts: [{
              text: JSON.stringify({
                intent: 'advice',
                reply: `Tư vấn cho: ${userInput.message} — Đà Lạt rất hợp để đi cùng người yêu với khí hậu mát mẻ và nhiều điểm dạo chơi nhẹ nhàng.`,
                placeName: 'Đà Lạt',
              }),
            }],
          },
        }],
      });
    },
  });

  const assistant = createTravelAssistant({ provider, travelData: makeDalatTravelData() });

  // Case 1: Floating chatbox advice
  const res1 = await assistant.chat({
    surface: 'floating',
    message: 'Đi Đà Lạt với người yêu có hợp không?',
  });
  assert.equal(res1.intent, 'advice');
  assert.equal(res1.draft, undefined);

  // Case 2: "Có nên đi Đà Lạt 3 ngày không?" on floating surface -> MUST remain advice on Flash-Lite
  const res2 = await assistant.chat({
    surface: 'floating',
    message: 'Có nên đi Đà Lạt 3 ngày không?',
  });
  assert.equal(res2.intent, 'advice');
  assert.equal(res2.draft, undefined);

  // Case 3: "Có nên đi Đà Lạt 3 ngày không?" on default api surface -> STILL advice on Flash-Lite
  const res3 = await assistant.chat({
    message: 'Có nên đi Đà Lạt 3 ngày không?',
  });
  assert.equal(res3.intent, 'advice');
  assert.equal(res3.draft, undefined);

  assert.equal(calls.length, 3);
  assert.deepEqual(calls.map(c => c.model), ['gemini-3.5-flash-lite', 'gemini-3.5-flash-lite', 'gemini-3.5-flash-lite']);
  assert.ok(calls.every(c => c.key === sharedKey));
});

test('Tạo lịch trình và sửa lịch trình dùng GEMINI_PLANNER_MODEL (Hydrogen) và giữ nguyên các ngày khác', async () => {
  process.env.GEMINI_MODEL = 'gemini-3.5-flash-lite';
  process.env.GEMINI_PLANNER_MODEL = 'gemini-4-hydrogen';

  const sharedKey = randomUUID();
  const calls = [];
  const provider = createGeminiProvider({
    apiKey: sharedKey,
    model: () => resolveChatModel(),
    fetcher: async (url, req) => {
      const calledModel = extractModelFromUrl(url);
      calls.push({ model: calledModel, key: req.headers['x-goog-api-key'] });
      const body = JSON.parse(req.body);
      const userInput = JSON.parse(body.contents[0].parts[0].text);

      if (userInput.instruction) {
        return Response.json({
          candidates: [{
            finishReason: 'STOP',
            content: {
              parts: [{
                text: JSON.stringify({
                  activities: [{
                    time: '15:00',
                    place: 'Bảo tàng Lâm Đồng',
                    area: 'Phường 10, Đà Lạt',
                    estimatedCost: 80000,
                    description: 'Tham quan không gian văn hóa lịch sử Đà Lạt.',
                    type: 'culture',
                    transport: 'Taxi',
                    walkingMinutes: 15,
                  }],
                  budgetSuggestions: ['Kết hợp các điểm gần trung tâm để tiết kiệm chi phí xe.'],
                  reason: 'Đổi hoạt động chiều ngày 2 sang Bảo tàng Lâm Đồng theo yêu cầu.',
                }),
              }],
            },
          }],
        });
      }
      return Response.json({
        candidates: [{
          finishReason: 'STOP',
          content: { parts: [{ text: JSON.stringify(makeDalatPlanResponse(userInput.dates)) }] },
        }],
      });
    },
  });

  const travelData = makeDalatTravelData();
  const planner = createItineraryService({ provider, travelData });

  const generated = await planner.generate({
    destination: 'Đà Lạt',
    duration: 3,
    participants: 2,
    startDate: '2026-12-12',
    endDate: '2026-12-14',
    travelStyle: 'Cặp đôi',
    budget: 5000000,
    budgetUnit: 'total',
  });
  assert.equal(generated.days.length, 3);

  const revised = await planner.revise({
    day: 2,
    period: 'afternoon',
    operation: 'activity',
    instruction: 'Đổi riêng hoạt động chiều ngày 2',
  }, generated);

  // Day 1 & Day 3 untouched; Day 2 morning & evening untouched; Day 2 afternoon updated
  assert.deepEqual(revised.days[0], generated.days[0]);
  assert.deepEqual(revised.days[2], generated.days[2]);
  const stripOrder = list => list.map(({ order, ...rest }) => rest);
  assert.deepEqual(
    stripOrder(revised.days[1].activities.filter(a => a.period !== 'afternoon')),
    stripOrder(generated.days[1].activities.filter(a => a.period !== 'afternoon')),
  );
  const afternoonAct = revised.days[1].activities.find(a => a.period === 'afternoon');
  assert.equal(afternoonAct.place, 'Bảo tàng Lâm Đồng');

  assert.deepEqual(calls.map(c => c.model), ['gemini-4-hydrogen', 'gemini-4-hydrogen']);
  assert.ok(calls.every(c => c.key === sharedKey));
});

test('Chạy đồng thời chat + lập lịch bằng chung 1 provider/API key dùng đúng model từng request', async () => {
  process.env.GEMINI_MODEL = 'gemini-3.5-flash-lite';
  process.env.GEMINI_PLANNER_MODEL = 'gemini-4-hydrogen';

  const sharedKey = randomUUID();
  let currentInFlight = 0;
  let maxInFlight = 0;
  const recorded = [];

  const provider = createGeminiProvider({
    apiKey: sharedKey,
    model: () => resolveChatModel(),
    fetcher: async (url, req) => {
      const calledModel = extractModelFromUrl(url);
      currentInFlight++;
      maxInFlight = Math.max(maxInFlight, currentInFlight);
      try {
        const body = JSON.parse(req.body);
        const userInput = JSON.parse(body.contents[0].parts[0].text);
        // Simulate planner taking longer while chat runs concurrently
        await new Promise(r => setTimeout(r, userInput.dates ? 80 : 20));
        recorded.push({
          kind: userInput.dates ? 'planner' : 'chat',
          model: calledModel,
          key: req.headers['x-goog-api-key'],
        });
        if (userInput.dates) {
          return Response.json({
            candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(makeDalatPlanResponse(userInput.dates)) }] } }],
          });
        }
        return Response.json({
          candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify({ intent: 'advice', reply: 'Đà Lạt rất hợp đi 2 người.' }) }] } }],
        });
      } finally {
        currentInFlight--;
      }
    },
  });

  const travelData = makeDalatTravelData();
  const planner = createItineraryService({ provider, travelData });
  const assistant = createTravelAssistant({ provider, travelData, itinerary: planner });

  const [planResult, chatResult] = await Promise.all([
    planner.generate({ destination: 'Đà Lạt', duration: 3, participants: 2, startDate: '2026-12-12', endDate: '2026-12-14' }),
    assistant.chat({ surface: 'floating', message: 'Đi Đà Lạt với người yêu có hợp không?' }),
  ]);

  assert.equal(maxInFlight, 2, 'Hai request phải thực sự chạy đồng thời');
  assert.equal(planResult.days.length, 3);
  assert.equal(chatResult.intent, 'advice');

  const plannerCall = recorded.find(r => r.kind === 'planner');
  const chatCall = recorded.find(r => r.kind === 'chat');
  assert.equal(plannerCall.model, 'gemini-4-hydrogen');
  assert.equal(chatCall.model, 'gemini-3.5-flash-lite');
  assert.equal(plannerCall.key, sharedKey);
  assert.equal(chatCall.key, sharedKey);
});

test('Cấu hình cũ không khai báo GEMINI_PLANNER_MODEL tự động dùng GEMINI_MODEL cho lập lịch', async () => {
  process.env.GEMINI_MODEL = 'gemini-3.5-flash-lite';
  delete process.env.GEMINI_PLANNER_MODEL;

  const calledModels = [];
  const provider = createGeminiProvider({
    apiKey: randomUUID(),
    model: () => resolveChatModel(),
    fetcher: async (url, req) => {
      calledModels.push(extractModelFromUrl(url));
      const body = JSON.parse(req.body);
      const userInput = JSON.parse(body.contents[0].parts[0].text);
      return Response.json({
        candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(makeDalatPlanResponse(userInput.dates)) }] } }],
      });
    },
  });

  const planner = createItineraryService({ provider, travelData: makeDalatTravelData() });
  const generated = await planner.generate({ destination: 'Đà Lạt', duration: 3, participants: 2, startDate: '2026-12-12', endDate: '2026-12-14' });
  assert.equal(generated.days.length, 3);
  assert.deepEqual(calledModels, ['gemini-3.5-flash-lite']);
});

test('Lỗi 404/429/503 từ Hydrogen không âm thầm tráo sang Flash-Lite và giữ rõ thông tin model lỗi', async () => {
  process.env.GEMINI_MODEL = 'gemini-3.5-flash-lite';
  process.env.GEMINI_PLANNER_MODEL = 'gemini-4-hydrogen';
  delete process.env.GEMINI_PLANNER_FALLBACK_MODELS;

  for (const scenario of [
    { status: 404, expectedCode: 'AI_MODEL_UNAVAILABLE', message: 'models/gemini-4-hydrogen is not found' },
    { status: 429, expectedCode: 'AI_QUOTA', message: 'Resource has been exhausted (e.g. check quota).' },
    { status: 503, expectedCode: 'AI_UNAVAILABLE', message: 'This model is currently experiencing high demand.' },
  ]) {
    const calledModels = [];
    const provider = createGeminiProvider({
      apiKey: randomUUID(),
      model: () => resolveChatModel(),
      timeoutMs: 3000,
      fetcher: async (url) => {
        calledModels.push(extractModelFromUrl(url));
        return Response.json({ error: { message: scenario.message } }, { status: scenario.status });
      },
    });
    const planner = createItineraryService({ provider, travelData: makeDalatTravelData() });
    await assert.rejects(
      planner.generate({ destination: 'Đà Lạt', duration: 3, participants: 2, startDate: '2026-12-12', endDate: '2026-12-14' }),
      err => {
        assert.equal(err.code, scenario.expectedCode);
        assert.equal(err.details?.requestedModel, 'gemini-4-hydrogen');
        assert.equal(err.details?.httpStatus, scenario.status);
        return true;
      },
    );
    // Must NEVER silently downgrade to gemini-3.5-flash-lite!
    assert.ok(calledModels.length >= 1);
    assert.ok(calledModels.every(m => m === 'gemini-4-hydrogen'), `Expected only gemini-4-hydrogen, got ${calledModels.join(', ')}`);
  }
});
