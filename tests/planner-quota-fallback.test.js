'use strict';

const assert = require('node:assert/strict');
const { test, afterEach } = require('node:test');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const express = require('express');
const { openLocalDatabase } = require('../database/db');
const bcrypt = require('bcryptjs');

const {
  resolveChatModel,
  resolvePlannerModel,
  resolvePlannerFallbackModels,
  resolvePlannerModelChain,
  resolvePlannerEditModelChain,
  resolveGeminiApiKey,
  resolvePlannerEditApiKey,
  classifyQuota429,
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
  for (const key of Object.keys(ORIGINAL_ENV)) {
    if (ORIGINAL_ENV[key] === undefined) delete process.env[key];
    else process.env[key] = ORIGINAL_ENV[key];
  }
});

function setThreeModelEnv() {
  process.env.GEMINI_MODEL = 'gemini-3.5-flash-lite';
  process.env.GEMINI_PLANNER_MODEL = 'gemini-4-hydrogen';
  process.env.GEMINI_PLANNER_FALLBACK_MODELS = 'gemini-3.8-flash,gemini-3.5-flash-lite';
}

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

function makeDalatPlanPayload(dates, tag = '') {
  const daySpecs = [
    {
      title: `Ngày 1: Trung tâm Đà Lạt${tag ? ` (${tag})` : ''}`,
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
        { time: '14:30', place: 'Thiền viện Trúc Lâm', area: 'Phường 3, Đà Lạt', estimatedCost: 150000, description: 'Tham quan không gian tĩnh lặng.', type: 'culture', transport: 'Taxi', walkingMinutes: 15 },
        { time: '19:00', place: 'Bữa tối lẩu gà lá é Đà Lạt', area: 'Phường 1, Đà Lạt', estimatedCost: 350000, description: 'Ăn tối ấm bụng.', type: 'food', transport: 'Taxi', walkingMinutes: 10 },
      ],
    },
    {
      title: 'Ngày 3: Thư giãn & mua quà',
      activities: [
        { time: '09:00', place: 'Cà phê sáng ngắm thung lũng', area: 'Phường 3, Đà Lạt', estimatedCost: 160000, description: 'Thưởng thức cà phê Đà Lạt.', type: 'leisure', transport: 'Taxi', walkingMinutes: 10 },
        { time: '14:00', place: 'Chợ Đà Lạt', area: 'Phường 1, Đà Lạt', estimatedCost: 250000, description: 'Mua đặc sản mang về.', type: 'shopping', transport: 'Taxi', walkingMinutes: 15 },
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
    assumptions: ['Chi phí ước tính cho 2 người.'],
    budgetSuggestions: ['Đặt xe theo tuyến gần nhau để tối ưu chi phí.'],
  };
}

function geminiOkResponse(obj) {
  return Response.json({
    candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(obj) }] } }],
    usageMetadata: { candidatesTokenCount: 250, thoughtsTokenCount: 0 },
  });
}

function daily429Response(model, retryDelay = '42s') {
  return Response.json({
    error: {
      code: 429,
      status: 'RESOURCE_EXHAUSTED',
      message: `You exceeded your current quota. Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 20, model: ${model}`,
      details: [
        {
          '@type': 'type.googleapis.com/google.rpc.QuotaFailure',
          violations: [{
            quotaMetric: 'generativelanguage.googleapis.com/generate_content_free_tier_requests',
            quotaId: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier',
            quotaDimensions: { model },
            quotaValue: '20',
          }],
        },
        {
          '@type': 'type.googleapis.com/google.rpc.RetryInfo',
          retryDelay,
        },
      ],
    },
  }, { status: 429 });
}

function shortTerm429Response(retryDelay = '30s', headerRetryAfter = null) {
  const headers = headerRetryAfter != null ? { 'Retry-After': String(headerRetryAfter) } : {};
  const details = retryDelay ? [{ '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay }] : [];
  return Response.json({
    error: {
      code: 429,
      status: 'RESOURCE_EXHAUSTED',
      message: 'Rate limit exceeded (requests per minute).',
      details,
    },
  }, { status: 429, headers });
}

function unknown429Response() {
  return Response.json({
    error: { code: 429, status: 'RESOURCE_EXHAUSTED', message: 'Too Many Requests' },
  }, { status: 429 });
}

const SAMPLE_TRIP_INPUT = {
  destination: 'Đà Lạt',
  duration: 3,
  participants: 2,
  startDate: '2026-12-12',
  endDate: '2026-12-14',
  travelStyle: 'Cặp đôi',
  budget: 5000000,
  budgetUnit: 'total',
};

test('Đọc GEMINI_PLANNER_FALLBACK_MODELS đúng thứ tự, khử trùng và tương thích cấu hình cũ', () => {
  const env = {
    GEMINI_MODEL: 'gemini-3.5-flash-lite',
    GEMINI_PLANNER_MODEL: 'gemini-4-hydrogen',
    GEMINI_PLANNER_FALLBACK_MODELS: ' gemini-3.8-flash , models/gemini-3.5-flash-lite , gemini-4-hydrogen , gemini-3.8-flash ',
  };
  assert.equal(resolveChatModel(env), 'gemini-3.5-flash-lite');
  assert.equal(resolvePlannerModel(env), 'gemini-4-hydrogen');
  assert.deepEqual(resolvePlannerFallbackModels(env), ['gemini-3.8-flash', 'gemini-3.5-flash-lite']);
  assert.deepEqual(resolvePlannerModelChain(env), ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash-lite']);

  // Legacy config without GEMINI_PLANNER_FALLBACK_MODELS
  assert.deepEqual(resolvePlannerFallbackModels({ GEMINI_MODEL: 'gemini-3.5-flash-lite', GEMINI_PLANNER_MODEL: 'gemini-4-hydrogen' }), []);
  assert.deepEqual(resolvePlannerModelChain({ GEMINI_MODEL: 'gemini-3.5-flash-lite' }), ['gemini-3.5-flash-lite']);
});

test('Chỉ cấu hình khóa Gemini: lập lịch và chỉnh sửa có dự phòng khi Flash quá tải', async () => {
  for (const name of Object.keys(ORIGINAL_ENV)) delete process.env[name];
  const chain = ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
  assert.deepEqual(resolvePlannerModelChain(), chain);
  assert.deepEqual(resolvePlannerEditModelChain({}), chain);
  assert.deepEqual(resolvePlannerFallbackModels({ GEMINI_PLANNER_FALLBACK_MODELS: '' }), []);
  const called = [];
  const provider = createGeminiProvider({
    apiKey: randomUUID(),
    fetcher: async (url, req) => {
      const model = extractModelFromUrl(url);
      called.push(model);
      if (model === chain[0]) return Response.json({ error: { message: 'High demand' } }, { status: 503 });
      const input = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
      return geminiOkResponse(makeDalatPlanPayload(input.dates, model));
    },
  });
  const planner = createItineraryService({ provider, travelData: makeDalatTravelData() });
  const result = await planner.generate(SAMPLE_TRIP_INPUT);
  assert.equal(result.days.length, 3);
  assert.deepEqual(called, chain.slice(0, 2));
});

test('Chuẩn hóa giá trị khóa được dán từ file dotenv vào cấu hình server', () => {
  const env = { GEMINI_API_KEY: ' GEMINI_API_KEY="test-main" ' };
  assert.equal(resolveGeminiApiKey(env), 'test-main');
  assert.equal(resolvePlannerEditApiKey(env), 'test-main');
  assert.equal(resolvePlannerEditApiKey({ ...env, GEMINI_PLANNER_EDIT_API_KEY: "'test-edit'" }), 'test-edit');
  assert.equal(resolveGeminiApiKey({ GEMINI_API_KEY: '""' }), '');
});

test('Phân biệt 403 hết hạn mức với lỗi quyền, không thử lại khi khóa bị từ chối', async () => {
  for (const [message, code, attempts] of [
    ['Quota exceeded', 'AI_QUOTA', 2],
    ['Permission denied', 'AI_INVALID_KEY', 1],
  ]) {
    let calls = 0;
    const provider = createGeminiProvider({
      apiKey: randomUUID(),
      fetcher: async () => {
        calls++;
        return Response.json({ error: { message } }, { status: 403 });
      },
    });
    const planner = createItineraryService({
      provider, travelData: makeDalatTravelData(),
      model: 'gemini-3.5-flash', fallbackModels: ['gemini-3.5-flash-lite'],
    });
    await assert.rejects(planner.generate(SAMPLE_TRIP_INPUT), { code });
    assert.equal(calls, attempts);
  }
});

test('Ca 1: Hydrogen thành công → chỉ gọi duy nhất Hydrogen', async () => {
  setThreeModelEnv();
  const called = [];
  const provider = createGeminiProvider({
    apiKey: randomUUID(),
    model: () => resolveChatModel(),
    fetcher: async (url, req) => {
      const m = extractModelFromUrl(url);
      called.push(m);
      const userInput = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
      return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
    },
  });

  const planner = createItineraryService({ provider, travelData: makeDalatTravelData() });
  const result = await planner.generate(SAMPLE_TRIP_INPUT);
  assert.equal(result.days.length, 3);
  assert.deepEqual(called, ['gemini-4-hydrogen']);
});

test('Ca 2: Hydrogen trả 429, Flash 3.8 thành công → chuyển sang 3.8 trong cùng yêu cầu và giữ đúng dữ liệu/schema', async () => {
  setThreeModelEnv();
  const calls = [];
  const secretKey = `TEST_SECRET_KEY_${randomUUID()}`;
  const capturedLogs = [];
  const origInfo = console.info;
  const origWarn = console.warn;
  console.info = (...args) => capturedLogs.push(args.join(' '));
  console.warn = (...args) => capturedLogs.push(args.join(' '));

  try {
    const provider = createGeminiProvider({
      apiKey: secretKey,
      model: () => resolveChatModel(),
      fetcher: async (url, req) => {
        const m = extractModelFromUrl(url);
        const body = JSON.parse(req.body);
        calls.push({ model: m, inputText: body.contents[0].parts[0].text, schema: body.generationConfig.responseJsonSchema });
        if (m === 'gemini-4-hydrogen') return shortTerm429Response('20s');
        const userInput = JSON.parse(body.contents[0].parts[0].text);
        return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
      },
    });

    const planner = createItineraryService({ provider, travelData: makeDalatTravelData() });
    const result = await planner.generate(SAMPLE_TRIP_INPUT);
    assert.equal(result.days.length, 3);
    assert.deepEqual(calls.map(c => c.model), ['gemini-4-hydrogen', 'gemini-3.8-flash']);
    // Exact same trip input & output schema reused across models
    assert.equal(calls[0].inputText, calls[1].inputText);
    assert.deepEqual(calls[0].schema, calls[1].schema);
    // Log clarity + zero secret leak
    assert.ok(capturedLogs.some(l => l.includes('PLANNER_SWITCH') && l.includes('from=gemini-4-hydrogen') && l.includes('to=gemini-3.8-flash')));
    assert.ok(capturedLogs.some(l => l.includes('PLANNER_OK') && l.includes('finalModel=gemini-3.8-flash') && l.includes('tried=gemini-4-hydrogen->gemini-3.8-flash')));
    assert.ok(capturedLogs.every(l => !l.includes(secretKey)), 'API key must never appear in logs');
  } finally {
    console.info = origInfo;
    console.warn = origWarn;
  }
});

test('Ca 3: Hydrogen và Flash 3.8 đều trả 429 → Flash-Lite 3.5 tạo lịch thành công (mỗi model tối đa 1 lần)', async () => {
  setThreeModelEnv();
  const called = [];
  const provider = createGeminiProvider({
    apiKey: randomUUID(),
    model: () => resolveChatModel(),
    fetcher: async (url, req) => {
      const m = extractModelFromUrl(url);
      called.push(m);
      if (m === 'gemini-4-hydrogen' || m === 'gemini-3.8-flash') return unknown429Response();
      const userInput = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
      return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
    },
  });

  const planner = createItineraryService({ provider, travelData: makeDalatTravelData() });
  const result = await planner.generate(SAMPLE_TRIP_INPUT);
  assert.equal(result.days.length, 3);
  assert.deepEqual(called, ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash-lite']);
});

test('Ca 4: Cả ba model trả 429 → lỗi AI_QUOTA (HTTP 429), mỗi model chỉ thử 1 lần, không lưu lịch', async () => {
  setThreeModelEnv();
  const called = [];
  const provider = createGeminiProvider({
    apiKey: randomUUID(),
    model: () => resolveChatModel(),
    fetcher: async (url) => {
      called.push(extractModelFromUrl(url));
      return unknown429Response();
    },
  });

  const planner = createItineraryService({ provider, travelData: makeDalatTravelData() });
  await assert.rejects(
    planner.generate(SAMPLE_TRIP_INPUT),
    err => {
      assert.equal(err.code, 'AI_QUOTA');
      assert.equal(err.status, 429);
      assert.match(err.message, /thử lại sau/i);
      assert.deepEqual(err.details?.attemptedModels, ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash-lite']);
      return true;
    },
  );
  assert.deepEqual(called, ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash-lite']);
});

test('Ca 5: Ghi nhớ quota ngày (bỏ qua Hydrogen, mở lại khi hết hạn), tôn trọng retryDelay ngắn hạn, không khóa cả ngày với 429 mơ hồ', async () => {
  setThreeModelEnv();

  // 5a. Confirmed daily quota exhaustion -> skip Hydrogen on next call -> retry after midnight PT
  {
    let fakeNow = Date.parse('2026-12-04T20:00:00Z');
    const callsByRun = [];
    let currentRunCalls = [];
    let hydrogenExhausted = true;

    const provider = createGeminiProvider({
      apiKey: randomUUID(),
      model: () => resolveChatModel(),
      now: () => fakeNow,
      fetcher: async (url, req) => {
        const m = extractModelFromUrl(url);
        currentRunCalls.push(m);
        if (m === 'gemini-4-hydrogen' && hydrogenExhausted) {
          return daily429Response('gemini-4-hydrogen', '42s');
        }
        const userInput = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
        return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
      },
    });
    const planner = createItineraryService({ provider, travelData: makeDalatTravelData() });

    // Run 1: Hydrogen returns confirmed daily 429 -> falls back to 3.8
    currentRunCalls = [];
    await planner.generate(SAMPLE_TRIP_INPUT);
    callsByRun.push([...currentRunCalls]);
    assert.deepEqual(callsByRun[0], ['gemini-4-hydrogen', 'gemini-3.8-flash']);

    const cooldowns = await provider.getPlannerCooldowns();
    assert.equal(cooldowns['gemini-4-hydrogen']?.scope, 'daily');
    assert.ok(cooldowns['gemini-4-hydrogen'].blockedUntil > fakeNow + 3600_000, 'Daily cooldown should persist until PT midnight, not 42s');

    // Run 2 (10 minutes later): Hydrogen is skipped directly -> goes straight to 3.8
    fakeNow += 10 * 60 * 1000;
    currentRunCalls = [];
    await planner.generate(SAMPLE_TRIP_INPUT);
    callsByRun.push([...currentRunCalls]);
    assert.deepEqual(callsByRun[1], ['gemini-3.8-flash']);

    // Run 3 (after daily reset timestamp): Hydrogen automatically allowed again!
    fakeNow = cooldowns['gemini-4-hydrogen'].blockedUntil + 1000;
    hydrogenExhausted = false;
    currentRunCalls = [];
    await planner.generate(SAMPLE_TRIP_INPUT);
    callsByRun.push([...currentRunCalls]);
    assert.deepEqual(callsByRun[2], ['gemini-4-hydrogen']);
  }

  // 5b. Short-term 429 with Google Retry-After / retryDelay -> respects exact wait duration then re-enables
  {
    let fakeNow = Date.parse('2026-12-04T20:00:00Z');
    let currentCalls = [];
    let hydrogenRateLimited = true;
    const provider = createGeminiProvider({
      apiKey: randomUUID(),
      model: () => resolveChatModel(),
      now: () => fakeNow,
      fetcher: async (url, req) => {
        const m = extractModelFromUrl(url);
        currentCalls.push(m);
        if (m === 'gemini-4-hydrogen' && hydrogenRateLimited) {
          return shortTerm429Response(null, 45); // Retry-After: 45s header
        }
        const userInput = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
        return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
      },
    });
    const planner = createItineraryService({ provider, travelData: makeDalatTravelData() });

    currentCalls = [];
    await planner.generate(SAMPLE_TRIP_INPUT);
    assert.deepEqual(currentCalls, ['gemini-4-hydrogen', 'gemini-3.8-flash']);
    assert.equal((await provider.getPlannerCooldowns())['gemini-4-hydrogen']?.scope, 'short_term');

    // 20s later -> still in 45s cooldown -> skips Hydrogen
    fakeNow += 20_000;
    currentCalls = [];
    await planner.generate(SAMPLE_TRIP_INPUT);
    assert.deepEqual(currentCalls, ['gemini-3.8-flash']);

    // 26s more (total 46s > 45s) -> cooldown expired -> retries Hydrogen automatically!
    fakeNow += 26_000;
    hydrogenRateLimited = false;
    currentCalls = [];
    await planner.generate(SAMPLE_TRIP_INPUT);
    assert.deepEqual(currentCalls, ['gemini-4-hydrogen']);
  }

  // 5c. Unclear/generic 429 -> Strike Escalation (Strike 1: 5m, Strike 2 in 30m: 30m, Strike 3+: daily until Pacific midnight)
  {
    let fakeNow = Date.parse('2026-12-04T20:00:00Z');
    let currentCalls = [];
    const provider = createGeminiProvider({
      apiKey: randomUUID(),
      model: () => resolveChatModel(),
      now: () => fakeNow,
      fetcher: async (url, req) => {
        const m = extractModelFromUrl(url);
        currentCalls.push(m);
        if (m === 'gemini-4-hydrogen') {
          return unknown429Response();
        }
        const userInput = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
        return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
      },
    });
    const planner = createItineraryService({ provider, travelData: makeDalatTravelData() });

    // Strike 1 -> locks 5 minutes (300s)
    currentCalls = [];
    await planner.generate(SAMPLE_TRIP_INPUT);
    assert.deepEqual(currentCalls, ['gemini-4-hydrogen', 'gemini-3.8-flash']);
    const cd1 = (await provider.getPlannerCooldowns())['gemini-4-hydrogen'];
    assert.ok(cd1, 'Unclassified 429 strike 1 must lock model for 5m');
    assert.equal(cd1.scope, 'unknown_strike');
    assert.equal(cd1.strikes, 1);
    assert.equal(cd1.remainingMs, 5 * 60 * 1000);

    // Immediate next call skips Hydrogen!
    currentCalls = [];
    await planner.generate(SAMPLE_TRIP_INPUT);
    assert.deepEqual(currentCalls, ['gemini-3.8-flash']);

    // Advance 6 minutes -> Strike 2 -> escalates to 30 minutes (1800s)
    fakeNow += 6 * 60 * 1000;
    currentCalls = [];
    await planner.generate(SAMPLE_TRIP_INPUT);
    assert.deepEqual(currentCalls, ['gemini-4-hydrogen', 'gemini-3.8-flash']);
    const cd2 = (await provider.getPlannerCooldowns())['gemini-4-hydrogen'];
    assert.equal(cd2.strikes, 2);
    assert.equal(cd2.remainingMs, 30 * 60 * 1000);

    // Advance 31 minutes -> Strike 3 -> escalates to daily until Pacific midnight!
    fakeNow += 31 * 60 * 1000;
    currentCalls = [];
    await planner.generate(SAMPLE_TRIP_INPUT);
    assert.deepEqual(currentCalls, ['gemini-4-hydrogen', 'gemini-3.8-flash']);
    const cd3 = (await provider.getPlannerCooldowns())['gemini-4-hydrogen'];
    assert.equal(cd3.scope, 'daily');
    assert.equal(cd3.strikes, 3);
    assert.ok(cd3.remainingMs > 60 * 60 * 1000, 'Strike 3 must escalate to daily Pacific midnight reset');
  }

  // Extra unit assertion on classifyQuota429 Strike Escalation
  const clsUnknown1 = classifyQuota429({ headers: new Headers() }, { error: { message: 'Too Many Requests' } }, 1000, { priorStrikes: 0 });
  assert.equal(clsUnknown1.scope, 'unknown_strike');
  assert.equal(clsUnknown1.blockedUntil, 1000 + 5 * 60 * 1000);
  const clsUnknown2 = classifyQuota429({ headers: new Headers() }, { error: { message: 'Too Many Requests' } }, 1000, { priorStrikes: 1 });
  assert.equal(clsUnknown2.blockedUntil, 1000 + 30 * 60 * 1000);
  const clsUnknown3 = classifyQuota429({ headers: new Headers() }, { error: { message: 'Too Many Requests' } }, 1000, { priorStrikes: 2 });
  assert.equal(clsUnknown3.scope, 'daily');
  assert.ok(clsUnknown3.blockedUntil > 1000 + 60 * 60 * 1000);
});

test('Ca 6: Chatbox vẫn dùng Flash-Lite trong lúc planner chuyển model (đồng thời + khi Hydrogen bị khóa ngày)', async () => {
  setThreeModelEnv();
  let fakeNow = Date.parse('2026-12-04T20:00:00Z');
  const recorded = [];

  const provider = createGeminiProvider({
    apiKey: randomUUID(),
    model: () => resolveChatModel(),
    now: () => fakeNow,
    fetcher: async (url, req) => {
      const m = extractModelFromUrl(url);
      const userInput = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
      const isPlanner = Boolean(userInput.dates);
      recorded.push({ kind: isPlanner ? 'planner' : 'chat', model: m });

      if (isPlanner && m === 'gemini-4-hydrogen') {
        await new Promise(r => setTimeout(r, 30));
        return daily429Response('gemini-4-hydrogen');
      }
      if (isPlanner) {
        await new Promise(r => setTimeout(r, 40));
        return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
      }
      return geminiOkResponse({
        intent: 'advice',
        reply: 'Đi Đà Lạt với người yêu rất hợp, khí hậu mát mẻ và lãng mạn.',
        placeName: 'Đà Lạt',
      });
    },
  });

  const travelData = makeDalatTravelData();
  const planner = createItineraryService({ provider, travelData });
  const assistant = createTravelAssistant({ provider, travelData, itinerary: planner });

  const [planResult, chatResult] = await Promise.all([
    planner.generate(SAMPLE_TRIP_INPUT),
    assistant.chat({ surface: 'floating', message: 'Đi Đà Lạt với người yêu có hợp không?' }),
  ]);

  assert.equal(planResult.days.length, 3);
  assert.equal(chatResult.intent, 'advice');
  assert.deepEqual(recorded.filter(r => r.kind === 'planner').map(r => r.model), ['gemini-4-hydrogen', 'gemini-3.8-flash']);
  assert.deepEqual(recorded.filter(r => r.kind === 'chat').map(r => r.model), ['gemini-3.5-flash-lite']);

  // Chatbox still strictly uses Flash-Lite even after Hydrogen is in daily cooldown
  const chatResult2 = await assistant.chat({ surface: 'floating', message: 'Có nên đi Đà Lạt 3 ngày không?' });
  assert.equal(chatResult2.intent, 'advice');
  assert.deepEqual(recorded.filter(r => r.kind === 'chat').map(r => r.model), ['gemini-3.5-flash-lite', 'gemini-3.5-flash-lite']);
});

test('Ca 7: Luồng chỉnh lịch (revise) tự chuyển model trên 429 và chỉ thay đúng phần người dùng yêu cầu', async () => {
  setThreeModelEnv();
  const travelData = makeDalatTravelData();
  const calls = [];
  let mode = 'generate';

  const provider = createGeminiProvider({
    apiKey: randomUUID(),
    model: () => resolveChatModel(),
    fetcher: async (url, req) => {
      const m = extractModelFromUrl(url);
      calls.push({ mode, model: m });
      const userInput = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
      if (mode === 'generate') {
        return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
      }
      // During revise: Hydrogen & 3.8 both return 429 -> Flash-Lite 3.5 succeeds!
      if (m === 'gemini-4-hydrogen' || m === 'gemini-3.8-flash') {
        return shortTerm429Response('20s');
      }
      return geminiOkResponse({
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
        budgetSuggestions: ['Đi tuyến gần trung tâm để tiết kiệm chi phí.'],
        reason: 'Đổi chiều ngày 2 sang Bảo tàng Lâm Đồng.',
      });
    },
  });

  const planner = createItineraryService({ provider, travelData });
  const generated = await planner.generate(SAMPLE_TRIP_INPUT);

  mode = 'revise';
  const revised = await planner.revise({
    day: 2,
    period: 'afternoon',
    operation: 'activity',
    instruction: 'Đổi riêng hoạt động chiều ngày 2',
  }, generated);

  assert.deepEqual(
    calls.filter(c => c.mode === 'revise').map(c => c.model),
    ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash-lite'],
  );
  // Day 1 & Day 3 completely unchanged; Day 2 morning & evening unchanged; only Day 2 afternoon updated
  assert.deepEqual(revised.days[0], generated.days[0]);
  assert.deepEqual(revised.days[2], generated.days[2]);
  const stripOrder = list => list.map(({ order, ...rest }) => rest);
  assert.deepEqual(
    stripOrder(revised.days[1].activities.filter(a => a.period !== 'afternoon')),
    stripOrder(generated.days[1].activities.filter(a => a.period !== 'afternoon')),
  );
  assert.equal(revised.days[1].activities.find(a => a.period === 'afternoon').place, 'Bảo tàng Lâm Đồng');
});

test('Ca 8: Không chuyển model vì lỗi API key, dữ liệu đầu vào hoặc 503 (và mỗi model thử tối đa 1 lần)', async () => {
  setThreeModelEnv();
  const travelData = makeDalatTravelData();

  // 8a. Invalid API key -> stops immediately at Hydrogen (no switch to 3.8 or 3.5)
  {
    const called = [];
    const provider = createGeminiProvider({
      apiKey: randomUUID(),
      model: () => resolveChatModel(),
      fetcher: async (url) => {
        called.push(extractModelFromUrl(url));
        return Response.json({ error: { details: [{ reason: 'API_KEY_INVALID' }] } }, { status: 400 });
      },
    });
    const planner = createItineraryService({ provider, travelData });
    await assert.rejects(planner.generate(SAMPLE_TRIP_INPUT), { code: 'AI_INVALID_KEY' });
    assert.deepEqual(called, ['gemini-4-hydrogen']);
  }

  // 8b. Invalid user input -> 0 Gemini calls
  {
    const called = [];
    const provider = createGeminiProvider({
      apiKey: randomUUID(),
      model: () => resolveChatModel(),
      fetcher: async (url) => {
        called.push(extractModelFromUrl(url));
        return geminiOkResponse({});
      },
    });
    const planner = createItineraryService({ provider, travelData });
    await assert.rejects(planner.generate({ destination: '', duration: 0 }), { code: 'PLAN_INPUT' });
    assert.deepEqual(called, []);
  }

  // 8c. Transient 503 on planner without fallback models -> Hydrogen tried AT MOST ONCE
  {
    delete process.env.GEMINI_PLANNER_FALLBACK_MODELS;
    const called = [];
    const provider = createGeminiProvider({
      apiKey: randomUUID(),
      model: () => resolveChatModel(),
      fetcher: async (url) => {
        called.push(extractModelFromUrl(url));
        return Response.json({ error: { message: 'High demand' } }, { status: 503 });
      },
    });
    const planner = createItineraryService({ provider, travelData });
    await assert.rejects(planner.generate(SAMPLE_TRIP_INPUT), { code: 'AI_UNAVAILABLE' });
    assert.deepEqual(called, ['gemini-4-hydrogen']);
  }

  // 8d. Transient 503 on planner WITH fallback models -> switches cleanly and sets short transient_503 cooldown (not daily lock)
  {
    setThreeModelEnv();
    let fakeNow = Date.now();
    const called = [];
    const provider = createGeminiProvider({
      apiKey: randomUUID(),
      now: () => fakeNow,
      model: () => resolveChatModel(),
      fetcher: async (url, req) => {
        const m = extractModelFromUrl(url);
        called.push(m);
        if (m === 'gemini-4-hydrogen' || m === 'gemini-3.8-flash') {
          return Response.json({ error: { message: 'High demand' } }, { status: 503 });
        }
        const userInput = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
        return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
      },
    });
    const planner = createItineraryService({ provider, travelData });
    const res = await planner.generate(SAMPLE_TRIP_INPUT);
    assert.equal(res.days.length, 3);
    assert.deepEqual(called, ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash-lite']);
    const cds = await provider.getPlannerCooldowns();
    assert.equal(cds['gemini-4-hydrogen']?.scope, 'transient_503');
    assert.equal(cds['gemini-3.8-flash']?.scope, 'transient_503');
    assert.ok(cds['gemini-4-hydrogen']?.remainingMs >= 60000 && cds['gemini-4-hydrogen']?.remainingMs <= 90000);

    // Immediate next request skips overloaded models; after 80s cooldown expires and Hydrogen is retried
    called.length = 0;
    await planner.generate(SAMPLE_TRIP_INPUT);
    assert.deepEqual(called, ['gemini-3.5-flash-lite']);
    fakeNow += 80000;
    assert.deepEqual(await provider.getPlannerCooldowns(), {});
  }

  // 8e. 503 + Timeout (504) + Invalid JSON fallback across models
  {
    setThreeModelEnv();
    const called = [];
    const provider = createGeminiProvider({
      apiKey: randomUUID(),
      timeoutMs: 450,
      model: () => resolveChatModel(),
      fetcher: async (url, req) => {
        const m = extractModelFromUrl(url);
        called.push(m);
        if (m === 'gemini-4-hydrogen') {
          return Response.json({ error: { message: 'High demand' } }, { status: 503 });
        }
        if (m === 'gemini-3.8-flash') {
          // Hang until per-attempt AbortSignal fires (simulating 504 timeout on 3.8-flash)
          return new Promise((_resolve, reject) => {
            req.signal.addEventListener('abort', () => reject(req.signal.reason), { once: true });
          });
        }
        const userInput = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
        return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
      },
    });
    const res = await provider.generateJson({
      model: 'gemini-4-hydrogen',
      fallbackModels: ['gemini-3.8-flash', 'gemini-3.5-flash-lite'],
      task: 'planner_generate',
      timeoutMs: 450,
      system: 'Test',
      input: { dates: ['2026-12-12', '2026-12-13', '2026-12-14'] },
      schema: { type: 'object' },
      maxOutputTokens: 400,
    });
    assert.equal(res.days.length, 3);
    assert.deepEqual(called, ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash-lite']);
  }
});

test('Ca 9: HTTP + SQLite — chuyển model chỉ tạo 1 chuyến & 1 thông báo khi lưu; lỗi DB và all-429 không lưu lịch', async () => {
  setThreeModelEnv();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'traveltrip-quota-fb-'));
  const dbFile = path.join(tmpDir, 'test.db');
  const prevDbPath = process.env.TRAVEL_TRIP_DB_PATH;
  const prevKey = process.env.GEMINI_API_KEY;
  const prevFetch = globalThis.fetch;

  const source = openLocalDatabase(path.join(__dirname, '../database/travelmate.db'), { readonly: true, fileMustExist: true });
  try { await source.backup(dbFile); } finally { source.close(); }

  const dbModule = require('../database/db');
  let server;
  try {
    dbModule.close();
    process.env.TRAVEL_TRIP_DB_PATH = dbFile;
    process.env.GEMINI_API_KEY = randomUUID();

    const db = dbModule.getDb();
    await dbModule.initSchema();
    await db.exec('DELETE FROM notifications; DELETE FROM trips; DELETE FROM users;');
    const userId = (await db.run("INSERT INTO users (name, email, password, role, is_active) VALUES (?, ?, ?, 'user', 1)", 'Tester Fallback', 'fb@example.test', bcrypt.hashSync('TestPass123!', 6))).lastInsertRowid;

    let scenario = 'hydrogen_429_38_ok';
    const fetchCalls = [];
    globalThis.fetch = async (resource, options) => {
      const url = new URL(String(resource));
      if (url.host === 'generativelanguage.googleapis.com') {
        const m = extractModelFromUrl(resource);
        fetchCalls.push(m);
        if (scenario === 'all_429') return unknown429Response();
        if (scenario === 'hydrogen_429_38_ok' && m === 'gemini-4-hydrogen') return unknown429Response();
        const userInput = JSON.parse(JSON.parse(options.body).contents[0].parts[0].text);
        const destName = Array.isArray(userInput.destinations) && userInput.destinations[0] ? userInput.destinations[0] : 'Lâm Đồng';
        const payload = makeDalatPlanPayload(userInput.dates, m);
        payload.days = payload.days.map(d => ({ ...d, destinations: [destName] }));
        return geminiOkResponse(payload);
      }
      if (url.host === 'api.open-meteo.com') {
        return Response.json({ daily: { time: [], temperature_2m_min: [], temperature_2m_max: [], precipitation_probability_max: [], weather_code: [] } });
      }
      return prevFetch(resource, options);
    };

    const { geminiProvider } = require('../backend/services/gemini.service');
    await geminiProvider.clearPlannerCooldowns();

    const { createSession } = require('../backend/services/auth.service');
    const { token } = await createSession(Number(userId), 'test-agent', '127.0.0.1', 'user');

    const app = express();
    app.use(express.json());
    app.use('/api/v1/trips', require('../api/routes/trips.db'));
    server = await new Promise(resolve => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const base = `http://127.0.0.1:${server.address().port}`;
    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

    // 9a. All 3 return 429 -> HTTP 429, 0 trips saved, 0 notifications
    scenario = 'all_429';
    fetchCalls.length = 0;
    const res429 = await prevFetch(`${base}/api/v1/trips/ai-generate`, {
      method: 'POST', headers, body: JSON.stringify(SAMPLE_TRIP_INPUT),
    });
    assert.equal(res429.status, 429);
    const body429 = await res429.json();
    assert.equal(body429.code, 'AI_QUOTA');
    assert.deepEqual(fetchCalls, ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash-lite']);
    assert.equal((await db.get('SELECT COUNT(*) as c FROM trips WHERE user_id = ?', userId)).c, 0);
    assert.equal((await db.get('SELECT COUNT(*) as c FROM notifications WHERE user_id = ?', userId)).c, 0);

    // 9b. Reset cooldowns after 9a all_429 exhaustion -> Hydrogen 429 -> Flash 3.8 succeeds -> returns 1 itinerary; saving creates 1 trip + 1 notification
    await geminiProvider.clearPlannerCooldowns();
    scenario = 'hydrogen_429_38_ok';
    fetchCalls.length = 0;
    const resGen = await prevFetch(`${base}/api/v1/trips/ai-generate`, {
      method: 'POST', headers, body: JSON.stringify(SAMPLE_TRIP_INPUT),
    });
    assert.equal(resGen.status, 200);
    const genData = (await resGen.json()).data;
    assert.equal(genData.days.length, 3);
    assert.deepEqual(fetchCalls, ['gemini-4-hydrogen', 'gemini-3.8-flash']);

    const resSave = await prevFetch(`${base}/api/v1/trips`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        title: 'Đà Lạt 3 ngày (Fallback 3.8)',
        destination: genData.destination,
        startDate: genData.startDate,
        endDate: genData.endDate,
        duration: genData.duration,
        participants: genData.participants,
        travelStyle: genData.travelStyle,
        budget: genData.totalBudget,
        budgetUnit: 'total',
        days: genData.days,
      }),
    });
    assert.equal(resSave.status, 201);
    assert.equal((await db.get('SELECT COUNT(*) as c FROM trips WHERE user_id = ?', userId)).c, 1);
    assert.equal((await db.get("SELECT COUNT(*) as c FROM notifications WHERE user_id = ? AND kind = 'trip_saved'", userId)).c, 1);

    // 9c. DB save error (invalid destinationId FK) -> 0 Gemini calls triggered
    fetchCalls.length = 0;
    const resBadDb = await prevFetch(`${base}/api/v1/trips`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        title: 'Bad FK Trip',
        destination: 'Đà Lạt',
        destinationId: 999999999,
        duration: 1,
        days: [genData.days[0]],
      }),
    });
    assert.equal(resBadDb.status, 400);
    assert.deepEqual(fetchCalls, []);
  } finally {
    globalThis.fetch = prevFetch;
    if (server) await new Promise(r => server.close(r));
    dbModule.close();
    if (prevDbPath === undefined) delete process.env.TRAVEL_TRIP_DB_PATH;
    else process.env.TRAVEL_TRIP_DB_PATH = prevDbPath;
    if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevKey;
    await require('./release-sqlite')();
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
  }
});

test('Ca 10 (Browser UI giả lập): Giữ màn hình chờ xuyên suốt lúc chuyển model; hết cả 3 giữ nguyên form & tắt chờ; chấp nhận lưu đúng 1 chuyến + 1 thông báo', async () => {
  setThreeModelEnv();
  const { chromium } = require('@playwright/test');
  let browser = null;
  for (const opts of [{ headless: true, channel: 'chrome' }, { headless: true, channel: 'msedge' }, { headless: true }]) {
    try { browser = await chromium.launch(opts); break; } catch {}
  }
  assert.ok(browser, 'Chromium/Chrome/Edge must be available for UI verification');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'traveltrip-quota-ui-'));
  const dbFile = path.join(tmpDir, 'test-ui.db');
  const prevDbPath = process.env.TRAVEL_TRIP_DB_PATH;
  const prevKey = process.env.GEMINI_API_KEY;
  const prevFetch = globalThis.fetch;

  const source = openLocalDatabase(path.join(__dirname, '../database/travelmate.db'), { readonly: true, fileMustExist: true });
  try { await source.backup(dbFile); } finally { source.close(); }

  const dbModule = require('../database/db');
  let server;
  try {
    dbModule.close();
    process.env.TRAVEL_TRIP_DB_PATH = dbFile;
    process.env.GEMINI_API_KEY = randomUUID();

    const db = dbModule.getDb();
    await dbModule.initSchema();
    await db.exec('DELETE FROM notifications; DELETE FROM trips; DELETE FROM users;');
    const userId = (await db.run("INSERT INTO users (name, email, password, role, is_active) VALUES (?, ?, ?, 'user', 1)", 'UI Tester', 'uifb@example.test', bcrypt.hashSync('TestPass123!', 6))).lastInsertRowid;

    let scenario = 'all_429';
    const fetchCalls = [];
    globalThis.fetch = async (resource, options) => {
      const url = new URL(String(resource));
      if (url.host === 'generativelanguage.googleapis.com') {
        const m = extractModelFromUrl(resource);
        fetchCalls.push(m);
        // Simulate realistic network delay so browser loading screen visibility can be observed mid-switch!
        await new Promise(r => setTimeout(r, 220));
        if (scenario === 'all_429') return unknown429Response();
        if (scenario === 'hydrogen_429_38_ok' && m === 'gemini-4-hydrogen') return unknown429Response();
        const userInput = JSON.parse(JSON.parse(options.body).contents[0].parts[0].text);
        const destName = Array.isArray(userInput.destinations) && userInput.destinations[0] ? userInput.destinations[0] : 'Lâm Đồng';
        const payload = makeDalatPlanPayload(userInput.dates, m);
        payload.days = payload.days.map(d => ({ ...d, destinations: [destName] }));
        return geminiOkResponse(payload);
      }
      if (url.host === 'api.open-meteo.com') {
        return Response.json({ daily: { time: [], temperature_2m_min: [], temperature_2m_max: [], precipitation_probability_max: [], weather_code: [] } });
      }
      return prevFetch(resource, options);
    };

    const { geminiProvider } = require('../backend/services/gemini.service');
    await geminiProvider.clearPlannerCooldowns();

    const { createSession } = require('../backend/services/auth.service');
    const { token } = await createSession(Number(userId), 'playwright-ui', '127.0.0.1', 'user');

    const app = express();
    app.use(express.json());
    app.use('/api/v1/trips', require('../api/routes/trips.db'));
    app.use('/api/v1/destinations', require('../api/routes/destinations.db'));
    app.use('/api/v1/auth', require('../api/routes/auth.db').router || require('../api/routes/auth.db'));
    app.use('/api/v1/notifications', require('../api/routes/notifications.db'));
    app.use(express.static(path.join(__dirname, '..', 'public')));

    server = await new Promise(resolve => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const base = `http://127.0.0.1:${server.address().port}`;

    const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${base}/index.html`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(async () => {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'uifb@example.test', password: 'TestPass123!' }),
      });
      const json = await res.json();
      if (json?.user) localStorage.setItem('travelmate_user', JSON.stringify(json.user));
    });
    await page.goto(`${base}/planner.html`, { waitUntil: 'networkidle' });

    // Fill planner form with valid 34-province names (Hà Nội -> Lâm Đồng / Đà Lạt)
    await page.fill('#start-location', 'Hà Nội');
    await page.fill('#primary-destination', 'Lâm Đồng');
    await page.fill('#start-date', '2026-12-12');
    await page.fill('#end-date', '2026-12-14');

    // 10a. All 3 return 429 -> loading shows then hides, form values preserved, 0 trips saved
    scenario = 'all_429';
    fetchCalls.length = 0;
    const all429RespPromise = page.waitForResponse(r => r.url().includes('/trips/ai-generate'));
    await page.click('#generate-ai-btn');
    await page.waitForFunction(() => {
      const el = document.getElementById('planner-ai-loading');
      return el && el.hidden === false;
    }, { timeout: 3000 });
    const res429 = await all429RespPromise;
    assert.equal(res429.status(), 429);
    await page.waitForFunction(() => {
      const el = document.getElementById('planner-ai-loading');
      return el && el.hidden === true;
    }, { timeout: 5000 });

    assert.equal(await page.inputValue('#start-location'), 'Hà Nội');
    assert.equal(await page.inputValue('#primary-destination'), 'Lâm Đồng');
    assert.equal(await page.inputValue('#start-date'), '2026-12-12');
    assert.equal(await page.inputValue('#end-date'), '2026-12-14');
    assert.equal(await page.isDisabled('#generate-ai-btn'), false);
    const errText = await page.locator('#planner-form-status').innerText();
    assert.match(errText, /thử lại sau/i);
    assert.deepEqual(fetchCalls, ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash-lite']);
    assert.equal((await db.get('SELECT COUNT(*) as c FROM trips WHERE user_id = ?', userId)).c, 0);

    // 10b. Reset cooldowns after 10a all_429 exhaustion -> Hydrogen 429 -> Flash 3.8 succeeds -> loading stays visible continuously across switch -> accept saves 1 trip + 1 notification
    await geminiProvider.clearPlannerCooldowns();
    scenario = 'hydrogen_429_38_ok';
    fetchCalls.length = 0;
    const genOkPromise = page.waitForResponse(r => r.url().includes('/trips/ai-generate'));
    await page.click('#generate-ai-btn');

    // Observe loading screen visible during Hydrogen attempt AND still visible ~280ms later during Flash 3.8 attempt
    await page.waitForFunction(() => document.getElementById('planner-ai-loading')?.hidden === false, { timeout: 3000 });
    await page.waitForTimeout(280);
    const stillLoadingDuringSwitch = await page.evaluate(() => document.getElementById('planner-ai-loading')?.hidden === false);
    assert.equal(stillLoadingDuringSwitch, true, 'Màn hình chờ phải giữ xuyên suốt lúc backend chuyển model');

    const resOk = await genOkPromise;
    assert.equal(resOk.status(), 200);
    await page.locator('#planner-apply').waitFor({ state: 'visible', timeout: 5000 });
    assert.deepEqual(fetchCalls, ['gemini-4-hydrogen', 'gemini-3.8-flash']);

    // Accept proposal -> triggers single persist -> exactly 1 trip & 1 notification!
    const savePromise = page.waitForResponse(r => /\/api\/v1\/trips$/.test(r.url()) && r.request().method() === 'POST');
    await page.click('#planner-apply');
    const saveRes = await savePromise;
    assert.equal(saveRes.status(), 201);
    await page.waitForTimeout(300);
    assert.equal((await db.get('SELECT COUNT(*) as c FROM trips WHERE user_id = ?', userId)).c, 1);
    assert.equal((await db.get("SELECT COUNT(*) as c FROM notifications WHERE user_id = ? AND kind = 'trip_saved'", userId)).c, 1);
  } finally {
    if (browser) await browser.close().catch(() => {});
    globalThis.fetch = prevFetch;
    if (server) await new Promise(r => server.close(r));
    dbModule.close();
    if (prevDbPath === undefined) delete process.env.TRAVEL_TRIP_DB_PATH;
    else process.env.TRAVEL_TRIP_DB_PATH = prevDbPath;
    if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevKey;
    await require('./release-sqlite')();
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
  }
});

test('Suite A (A1–A10): 4-tầng 4-hydrogen -> 3.8-flash -> 3.5-flash -> 3.5-flash-lite, limit:0 ưu tiên daily, SQLite cooldown bền vững qua restart, MAX_TOKENS, 400/403 token-limit, Forward-Only Self-Repair & 401 không fallback', async () => {
  process.env.GEMINI_MODEL = 'gemini-3.5-flash';
  process.env.GEMINI_CHAT_FALLBACK_MODELS = 'gemini-3.5-flash-lite';
  process.env.GEMINI_PLANNER_MODEL = 'gemini-4-hydrogen';
  process.env.GEMINI_PLANNER_FALLBACK_MODELS = 'gemini-3.8-flash,gemini-3.5-flash,gemini-3.5-flash-lite';

  assert.deepEqual(
    resolvePlannerModelChain(),
    ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash', 'gemini-3.5-flash-lite']
  );

  // A5: limit: 0 + retryDelay: 30s MUST classify as daily (Priority 1 overrides short-term!)
  const now0 = Date.parse('2026-12-10T10:00:00Z');
  const clsLimitZero = classifyQuota429(
    { headers: new Headers({ 'retry-after': '30' }) },
    {
      error: {
        code: 429,
        status: 'RESOURCE_EXHAUSTED',
        message: 'Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 0',
        details: [
          { '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: '30s' },
          { '@type': 'type.googleapis.com/google.rpc.QuotaFailure', violations: [{ quotaId: 'GenerateRequestsPerMinutePerProject', quotaValue: '0' }] }
        ]
      }
    },
    now0
  );
  assert.equal(clsLimitZero.scope, 'daily', 'limit: 0 / quotaValue: 0 phải ưu tiên daily, không bị retryDelay 30s hạ cấp');
  assert.ok(clsLimitZero.blockedUntil > now0 + 60 * 60 * 1000);

  // A3: Full 4-tier cascade 4-hydrogen (429) -> 3.8-flash (429) -> 3.5-flash (200) + layerMetrics.aiRouting
  {
    const calls = [];
    const provider = createGeminiProvider({
      apiKey: randomUUID(),
      model: () => resolveChatModel(),
      fetcher: async (url, req) => {
        const m = extractModelFromUrl(url);
        calls.push(m);
        if (m === 'gemini-4-hydrogen' || m === 'gemini-3.8-flash') return unknown429Response();
        const userInput = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
        return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
      }
    });
    const planner = createItineraryService({ provider, travelData: makeDalatTravelData() });
    const plan = await planner.generate(SAMPLE_TRIP_INPUT);
    assert.deepEqual(calls, ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash']);
    assert.equal(plan.layerMetrics?.aiRouting?.requestedModel, 'gemini-4-hydrogen');
    assert.equal(plan.layerMetrics?.aiRouting?.finalModel, 'gemini-3.5-flash');
    assert.deepEqual(plan.layerMetrics?.aiRouting?.attemptedModels, ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash']);
  }

  // A6: SQLite persistence across server restart + recovery clears DB row
  {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'traveltrip-sqlite-cd-'));
    const dbFile = path.join(tmpDir, 'cooldown.db');
    const sqliteDb = openLocalDatabase(dbFile);
    const { ensureAiModelCooldownsTable } = require('../database/db');
    await ensureAiModelCooldownsTable(sqliteDb);
    try {
      let fakeNow = Date.parse('2026-12-10T10:00:00Z');
      const callsRun1 = [];
      const provider1 = createGeminiProvider({
        apiKey: randomUUID(),
        model: () => resolveChatModel(),
        now: () => fakeNow,
        db: sqliteDb,
        persistCooldowns: true,
        fetcher: async (url, req) => {
          const m = extractModelFromUrl(url);
          callsRun1.push(m);
          if (m === 'gemini-4-hydrogen') {
            return new Response(JSON.stringify({
              error: {
                code: 429,
                status: 'RESOURCE_EXHAUSTED',
                message: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier exceeded',
                details: [{ '@type': 'type.googleapis.com/google.rpc.QuotaFailure', violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier' }] }]
              }
            }), { status: 429, headers: { 'Content-Type': 'application/json' } });
          }
          const userInput = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
          return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
        }
      });
      const planner1 = createItineraryService({ provider: provider1, travelData: makeDalatTravelData() });
      await planner1.generate(SAMPLE_TRIP_INPUT);
      assert.deepEqual(callsRun1, ['gemini-4-hydrogen', 'gemini-3.8-flash']);

      // Confirm row written to SQLite ai_model_cooldowns
      const persistedRow = await sqliteDb.get('SELECT * FROM ai_model_cooldowns WHERE model = ?', 'gemini-4-hydrogen');
      assert.ok(persistedRow, 'Phải ghi bản ghi cooldown vào bảng SQLite ai_model_cooldowns');
      assert.equal(persistedRow.scope, 'daily');
      assert.ok(persistedRow.blocked_until_ms > fakeNow);

      // Simulate FULL SERVER RESTART: brand-new provider instance reading ONLY from SQLite!
      const callsAfterRestart = [];
      const provider2 = createGeminiProvider({
        apiKey: randomUUID(),
        model: () => resolveChatModel(),
        now: () => fakeNow,
        db: sqliteDb,
        persistCooldowns: true,
        fetcher: async (url, req) => {
          const m = extractModelFromUrl(url);
          callsAfterRestart.push(m);
          const userInput = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
          return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
        }
      });
      const planner2 = createItineraryService({ provider: provider2, travelData: makeDalatTravelData() });
      const afterRestartPlan = await planner2.generate(SAMPLE_TRIP_INPUT);
      assert.deepEqual(callsAfterRestart, ['gemini-3.8-flash'], 'Sau khi restart server, phải bỏ qua ngay 4-hydrogen từ SQLite với 0ms lãng phí');
      assert.ok(afterRestartPlan.layerMetrics?.aiRouting?.skippedModels?.some(s => s.model === 'gemini-4-hydrogen'));

      // Advance clock past blocked_until_ms -> Hydrogen retried, succeeds (HTTP 200) -> SQLite row deleted!
      fakeNow = persistedRow.blocked_until_ms + 5000;
      const callsAfterExpiry = [];
      const provider3 = createGeminiProvider({
        apiKey: randomUUID(),
        model: () => resolveChatModel(),
        now: () => fakeNow,
        db: sqliteDb,
        persistCooldowns: true,
        fetcher: async (url, req) => {
          const m = extractModelFromUrl(url);
          callsAfterExpiry.push(m);
          const userInput = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
          return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
        }
      });
      const planner3 = createItineraryService({ provider: provider3, travelData: makeDalatTravelData() });
      await planner3.generate(SAMPLE_TRIP_INPUT);
      assert.deepEqual(callsAfterExpiry, ['gemini-4-hydrogen']);
      const clearedRow = await sqliteDb.get('SELECT * FROM ai_model_cooldowns WHERE model = ?', 'gemini-4-hydrogen');
      assert.equal(clearedRow, undefined, 'Khi model thành công trở lại phải xóa bản ghi cooldown trong SQLite');
    } finally {
      sqliteDb.close();
      await require('./release-sqlite')();
      fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
    }
  }

  // A7: finishReason === 'MAX_TOKENS' -> records 180s cooldown & switches to 3.8-flash
  {
    const calls = [];
    const provider = createGeminiProvider({
      apiKey: randomUUID(),
      model: () => resolveChatModel(),
      fetcher: async (url, req) => {
        const m = extractModelFromUrl(url);
        calls.push(m);
        if (m === 'gemini-4-hydrogen') {
          return new Response(JSON.stringify({
            candidates: [{ finishReason: 'MAX_TOKENS', content: { parts: [{ text: '{"summary":"cut off' }] } }],
            usageMetadata: { candidatesTokenCount: 16384 }
          }), { status: 200, headers: { 'Content-Type': 'application/json' } });
        }
        const userInput = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
        return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
      }
    });
    const planner = createItineraryService({ provider, travelData: makeDalatTravelData() });
    const plan = await planner.generate(SAMPLE_TRIP_INPUT);
    assert.deepEqual(calls, ['gemini-4-hydrogen', 'gemini-3.8-flash']);
    assert.equal(plan.layerMetrics?.aiRouting?.finalModel, 'gemini-3.8-flash');
    assert.equal((await provider.getPlannerCooldowns())['gemini-4-hydrogen']?.scope, 'transient_max_tokens');
  }

  // A8 & A10b: HTTP 400 token-limit switches tier; HTTP 401 API_KEY_INVALID stops immediately (0 fallback!)
  {
    const calls400 = [];
    const provider400 = createGeminiProvider({
      apiKey: randomUUID(),
      model: () => resolveChatModel(),
      fetcher: async (url, req) => {
        const m = extractModelFromUrl(url);
        calls400.push(m);
        if (m === 'gemini-4-hydrogen') {
          return new Response(JSON.stringify({
            error: { code: 400, status: 'INVALID_ARGUMENT', message: 'The input token count exceeds the maximum number of tokens allowed for this model.' }
          }), { status: 400, headers: { 'Content-Type': 'application/json' } });
        }
        const userInput = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
        return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
      }
    });
    const planner400 = createItineraryService({ provider: provider400, travelData: makeDalatTravelData() });
    await planner400.generate(SAMPLE_TRIP_INPUT);
    assert.deepEqual(calls400, ['gemini-4-hydrogen', 'gemini-3.8-flash']);

    const calls401 = [];
    const provider401 = createGeminiProvider({
      apiKey: randomUUID(),
      model: () => resolveChatModel(),
      fetcher: async (url) => {
        calls401.push(extractModelFromUrl(url));
        return new Response(JSON.stringify({
          error: { code: 401, status: 'UNAUTHENTICATED', message: 'API_KEY_INVALID: API key not valid.' }
        }), { status: 401, headers: { 'Content-Type': 'application/json' } });
      }
    });
    const planner401 = createItineraryService({ provider: provider401, travelData: makeDalatTravelData() });
    await assert.rejects(() => planner401.generate(SAMPLE_TRIP_INPUT), err => err.code === 'AI_INVALID_KEY');
    assert.deepEqual(calls401, ['gemini-4-hydrogen'], 'Lỗi API_KEY_INVALID (401) tuyệt đối không được fallback sang model khác');
  }

  // A9: Forward-Only Tier Fallback in runWithGuidedSelfRepair (NEVER jumps backward to 4-hydrogen!)
  {
    const calls = [];
    let turn38 = 0;
    const provider = createGeminiProvider({
      apiKey: randomUUID(),
      model: () => resolveChatModel(),
      fetcher: async (url, req) => {
        const m = extractModelFromUrl(url);
        calls.push(m);
        if (m === 'gemini-4-hydrogen') return unknown429Response();
        const userInput = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
        if (m === 'gemini-3.8-flash') {
          turn38++;
          if (turn38 === 1) {
            // Valid JSON but MISSING mustVisit ('Thiền viện Trúc Lâm' replaced) -> triggers Guided Self-Repair!
            const missingMust = makeDalatPlanPayload(userInput.dates, m);
            missingMust.days = missingMust.days.map(d => ({
              ...d,
              activities: d.activities.filter(a => !/Thiền viện Trúc Lâm/i.test(a.place))
            }));
            return geminiOkResponse(missingMust);
          }
          // On repair turn, 3.8-flash hits 429 -> must fall FORWARD to 3.5-flash (NOT backward to 4-hydrogen!)
          return unknown429Response();
        }
        // 3.5-flash completes guided self-repair cleanly with Thiền viện Trúc Lâm!
        return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
      }
    });
    const planner = createItineraryService({ provider, travelData: makeDalatTravelData() });
    const plan = await planner.generate({ ...SAMPLE_TRIP_INPUT, mustVisit: ['Thiền viện Trúc Lâm'] });
    assert.deepEqual(
      calls,
      ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.8-flash', 'gemini-3.5-flash'],
      'Guided Self-Repair phải đi xuôi tầng (Forward-Only), tuyệt đối không nhảy ngược lên 4-hydrogen'
    );
    assert.equal(plan.layerMetrics?.aiRouting?.finalModel, 'gemini-3.5-flash');
  }

  // A12: Multi-model transient_503 recovery (NEVER trapped on 1 single model after all models hit 503!) + 503 strike escalation
  {
    process.env.GEMINI_PLANNER_MODEL = 'gemini-4-hydrogen';
    process.env.GEMINI_PLANNER_FALLBACK_MODELS = 'gemini-3.8-flash,gemini-3.5-flash,gemini-3.5-flash-lite,gemini-3.1-flash-lite';
    let fakeNow = Date.parse('2026-12-11T04:00:00Z');
    let phase = 1;
    const calls = [];
    const provider = createGeminiProvider({
      apiKey: randomUUID(),
      model: () => resolveChatModel(),
      now: () => fakeNow,
      fetcher: async (url, req) => {
        const m = extractModelFromUrl(url);
        calls.push(m);
        if (phase === 1) {
          // Every model hits transient 503 on turn 1
          return new Response(JSON.stringify({ error: { code: 503, status: 'UNAVAILABLE', message: 'High demand' } }), { status: 503, headers: { 'Content-Type': 'application/json' } });
        }
        // On retry 10s later (while all 5 are still in 90s transient_503 cooldown):
        // recovery chain tries fastest -lite first: 3.5-flash-lite hits 503 again -> MUST switch to 3.1-flash-lite and succeed 200 OK!
        if (m === 'gemini-3.5-flash-lite') {
          return new Response(JSON.stringify({ error: { code: 503, status: 'UNAVAILABLE', message: 'High demand' } }), { status: 503, headers: { 'Content-Type': 'application/json' } });
        }
        const userInput = JSON.parse(JSON.parse(req.body).contents[0].parts[0].text);
        return geminiOkResponse(makeDalatPlanPayload(userInput.dates, m));
      }
    });
    const planner = createItineraryService({ provider, travelData: makeDalatTravelData() });
    await assert.rejects(() => planner.generate(SAMPLE_TRIP_INPUT), err => err.code === 'AI_UNAVAILABLE');
    assert.deepEqual(calls, ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite']);

    // Retry 10s later -> MUST restore multi-model fastest-first recovery chain and switch 3.5-flash-lite -> 3.1-flash-lite!
    fakeNow += 10_000;
    phase = 2;
    calls.length = 0;
    const recovered = await planner.generate(SAMPLE_TRIP_INPUT);
    assert.deepEqual(calls, ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite']);
    assert.equal(recovered.layerMetrics?.aiRouting?.finalModel, 'gemini-3.1-flash-lite');
  }
});
