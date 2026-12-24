'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const { openLocalDatabase } = require('../database/db');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');

function reservePort() {
  const net = require('node:net');
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function waitForHealth(baseUrl, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${baseUrl}/api/health`);
      if (res.ok) return await res.json();
    } catch {}
    await new Promise(r => setTimeout(r, 150));
  }
  throw new Error('Server did not become healthy in time');
}

// ── 1. Unit tests for Items 2, 3, 4, 5 (Airports, 34-Province Culinary, Full-Day Attraction, AI Usage & Proactive Fallback) ──

test('Item 4: airports.service.js có đủ 22 sân bay dân dụng VN & tìm đúng sân bay gần nhất cho tỉnh không có sân bay', () => {
  const airports = require('../backend/services/airports.service');
  const list = airports.listAirports();
  assert.equal(list.length, 22, 'Phải có đúng 22 sân bay dân dụng Việt Nam đang hoạt động');

  const codes = new Set(list.map(a => a.iata));
  for (const required of ['HAN', 'SGN', 'DAD', 'CXR', 'PQC', 'HPH', 'HUI', 'VCA', 'DLI', 'VII', 'UIH', 'VCL', 'THD', 'VDH', 'VDO', 'BMV', 'PXU', 'TBB', 'DIN', 'VKG', 'CAH', 'VCS']) {
    assert.ok(codes.has(required), `Thiếu sân bay ${required}`);
  }

  const dongNai = airports.findAirportForProvince('Đồng Nai');
  assert.ok(dongNai && dongNai.airport.iata === 'SGN', `Đồng Nai phải chọn sân bay gần nhất SGN, nhận: ${dongNai?.airport?.iata}`);
  assert.equal(dongNai.isDirect, false);

  const ninhBinh = airports.findAirportForProvince('Ninh Bình');
  assert.ok(ninhBinh && ['THD', 'HAN', 'HPH'].includes(ninhBinh.airport.iata), `Ninh Bình phải tìm được sân bay gần nhất, nhận: ${ninhBinh?.airport?.iata}`);

  const flight = airports.planFlightLeg('Đồng Nai', 'Hà Nội');
  assert.ok(flight, 'planFlightLeg phải trả kế hoạch bay hợp lệ');
  assert.equal(flight.departure.airport.iata, 'SGN');
  assert.equal(flight.arrival.airport.iata, 'HAN');
  assert.ok(flight.totalMinutes >= 180 && flight.totalMinutes <= 480);
  assert.match(flight.summary, /SGN.*HAN/);
});

test('Item 3: culinary.service.js đủ pool món ăn cho 34 tỉnh thành, bữa sáng nhẹ & xoay vòng không lặp giữa các bữa/ngày', () => {
  const culinary = require('../backend/services/culinary.service');
  const { ADMIN_UNITS_34 } = require('../database/vietnam-admin-2025');
  assert.equal(ADMIN_UNITS_34.length, 34);

  for (const unit of ADMIN_UNITS_34) {
    const breakfast = culinary.getMealRecommendedDishes({ destinationName: unit.name, mealSlot: 'breakfast', limit: 3 });
    const lunch = culinary.getMealRecommendedDishes({ destinationName: unit.name, mealSlot: 'lunch', limit: 3 });
    const dinner = culinary.getMealRecommendedDishes({ destinationName: unit.name, mealSlot: 'dinner', limit: 3 });
    assert.ok(breakfast.length >= 1, `Thiếu gợi ý bữa sáng cho ${unit.name}`);
    assert.ok(lunch.length >= 1, `Thiếu gợi ý bữa trưa cho ${unit.name}`);
    assert.ok(dinner.length >= 1, `Thiếu gợi ý bữa tối cho ${unit.name}`);
    for (const dish of breakfast) {
      assert.equal(/lẩu|gỏi cá|nướng cả con|ốc hấp/i.test(dish), false, `Bữa sáng ${unit.name} không được gợi ý món nặng: ${dish}`);
    }
  }

  // Rotation across 3 days with shared usedDishesAcrossTrip
  const used = new Set();
  const picks = [];
  for (let d = 1; d <= 3; d++) {
    for (const slot of ['breakfast', 'lunch', 'dinner']) {
      const dishes = culinary.getMealRecommendedDishes({ destinationName: 'Đà Nẵng', mealSlot: slot, excludeDishes: used, limit: 2 });
      dishes.forEach(item => used.add(item));
      picks.push(dishes.join(', '));
    }
  }
  const uniquePicks = new Set(picks);
  assert.ok(uniquePicks.size >= 4, `Các bữa ăn phải đa dạng giữa sáng/trưa/tối và giữa các ngày, chỉ có ${uniquePicks.size} tổ hợp khác nhau`);
});

test('Item 2: 07:00 start cố định, nhận diện Khu vui chơi trọn ngày (Bà Nà Hills), không ép 3–4 điểm & cấm đẩy Ăn trưa sau 14:30', () => {
  const rules = require('../backend/services/itinerary-rules.service');

  const assess = rules.assessLargeAttraction({
    title: 'Sun World Bà Nà Hills',
    place: 'Sun World Bà Nà Hills',
    type: 'sightseeing'
  });
  assert.equal(assess.isFullDayAttraction, true);
  assert.ok(assess.largeAttractionTag && /trọn ngày/i.test(assess.largeAttractionTag));

  // Build a 2-day Da Nang itinerary: Day 1 has full-day Bà Nà Hills; Day 2 is normal day
  const candidatePlaces = [
    { id: 1, name: 'Sun World Bà Nà Hills', destination_name: 'Đà Nẵng', lat: 15.9977, lng: 107.9881, address: 'Hòa Ninh, Hòa Vang, Đà Nẵng', type: 'sightseeing' },
    { id: 2, name: 'Bãi biển Mỹ Khê', destination_name: 'Đà Nẵng', lat: 16.0596, lng: 108.2468, address: 'Võ Nguyên Giáp, Sơn Trà, Đà Nẵng', type: 'sightseeing' },
    { id: 3, name: 'Cầu Rồng Đà Nẵng', destination_name: 'Đà Nẵng', lat: 16.0611, lng: 108.2275, address: 'Trần Hưng Đạo, Sơn Trà, Đà Nẵng', type: 'sightseeing' },
    { id: 4, name: 'Bảo tàng Điêu khắc Chăm', destination_name: 'Đà Nẵng', lat: 16.0606, lng: 108.2234, address: '02 Đường 2 Tháng 9, Hải Châu, Đà Nẵng', type: 'culture' },
    { id: 5, name: 'Chợ Hàn Đà Nẵng', destination_name: 'Đà Nẵng', lat: 16.0680, lng: 108.2244, address: '119 Trần Phú, Hải Châu, Đà Nẵng', type: 'specialty' }
  ];

  const days = [
    {
      day: 1,
      date: '2026-08-10',
      destinations: ['Đà Nẵng'],
      activities: [
        { id: 'd1-b', time: '07:00 - 07:45', start_time: '07:00', end_time: '07:45', type: 'food', title: 'Ăn sáng', place: 'Ăn sáng' },
        { id: 'd1-1', time: '08:30 - 16:30', start_time: '08:30', end_time: '16:30', type: 'sightseeing', title: 'Sun World Bà Nà Hills', place: 'Sun World Bà Nà Hills', lat: 15.9977, lng: 107.9881, destination_name: 'Đà Nẵng' },
        // Deliberately test a bad LLM-scheduled 16:40 lunch that MUST be dropped/absorbed
        { id: 'd1-l', time: '16:40 - 17:40', start_time: '16:40', end_time: '17:40', type: 'food', title: 'Ăn trưa', place: 'Ăn trưa' },
        { id: 'd1-d', time: '19:00 - 20:00', start_time: '19:00', end_time: '20:00', type: 'food', title: 'Ăn tối', place: 'Ăn tối' }
      ]
    },
    {
      day: 2,
      date: '2026-08-11',
      destinations: ['Đà Nẵng'],
      activities: [
        { id: 'd2-1', time: '08:30 - 10:00', start_time: '08:30', end_time: '10:00', type: 'sightseeing', title: 'Bãi biển Mỹ Khê', place: 'Bãi biển Mỹ Khê', lat: 16.0596, lng: 108.2468, destination_name: 'Đà Nẵng' },
        { id: 'd2-2', time: '10:30 - 12:00', start_time: '10:30', end_time: '12:00', type: 'sightseeing', title: 'Cầu Rồng Đà Nẵng', place: 'Cầu Rồng Đà Nẵng', lat: 16.0611, lng: 108.2275, destination_name: 'Đà Nẵng' }
      ]
    }
  ];

  const repaired = rules.validateAndRepairSchedule(days, {
    startingLocation: 'Đà Nẵng',
    destinations: [{ name: 'Đà Nẵng' }],
    travelStyle: 'Biển đảo & Nghỉ dưỡng',
    places: candidatePlaces,
    intraCityTransportMode: 'car'
  });

  const day1 = repaired.days[0];
  const day2 = repaired.days[1];

  // Day 1: Bà Nà Hills marked full-day, NOT force-backfilled to 3-4 sightseeing spots, and NO lunch after 14:30
  const bana = day1.activities.find(a => /bà nà/i.test(a.title || a.place || ''));
  assert.ok(bana, 'Phải giữ Sun World Bà Nà Hills');
  assert.equal(bana.isFullDayAttraction, true);
  assert.ok(bana.largeAttractionTag, 'Phải gắn largeAttractionTag');

  const day1Sightseeing = day1.activities.filter(a => !['food', 'transport', 'accommodation'].includes(String(a.type || '').toLowerCase()));
  assert.ok(day1Sightseeing.length <= 2, `Ngày có điểm trọn ngày không được ép backfill thành 3-4 điểm, nhận ${day1Sightseeing.length}`);

  const lateLunch = day1.activities.find(a => /ăn trưa/i.test(a.title || '') && (a.start_time || '') >= '14:30');
  assert.equal(lateLunch, undefined, 'Tuyệt đối không được đẩy bữa Ăn trưa sang sau 14:30 (vd 16:40)');

  // Day 2: Starts at 07:00 even for Relaxed style, and backfilled to >= 3 sightseeing stops
  assert.equal(day2.activities[0].start_time, '07:00', 'Ngày bình thường phải bắt đầu từ 07:00 kể cả phong cách Nghỉ dưỡng');
  const day2Sightseeing = day2.activities.filter(a => !['food', 'transport', 'accommodation'].includes(String(a.type || '').toLowerCase()));
  assert.ok(day2Sightseeing.length >= 3, `Ngày bình thường phải đạt >= 3 điểm tham quan, nhận ${day2Sightseeing.length}`);
});

test('Item 5: ai_model_usage đếm request/token & chủ động chuyển model khi đạt dailyLimit hoặc gặp MAX_TOKENS', async () => {
  const { createGeminiProvider } = require('../backend/services/gemini.service');
  const calledModels = [];

  const mockFetch = async (url) => {
    const m = /\/models\/([^:]+):generateContent/.exec(String(url));
    const model = m ? m[1] : 'unknown';
    calledModels.push(model);

    if (model === 'gemini-3.5-flash') {
      const bodyObj = {
        candidates: [{
          finishReason: 'MAX_TOKENS',
          content: { parts: [{ text: '{"partial":' }] }
        }],
        usageMetadata: { promptTokenCount: 100, candidatesTokenCount: 500 }
      };
      return {
        ok: true,
        status: 200,
        async json() { return bodyObj; },
        async text() { return JSON.stringify(bodyObj); }
      };
    }

    const okObj = {
      candidates: [{
        finishReason: 'STOP',
        content: { parts: [{ text: JSON.stringify({ ok: true, by: model }) }] }
      }],
      usageMetadata: { promptTokenCount: 80, candidatesTokenCount: 120 }
    };
    return {
      ok: true,
      status: 200,
      async json() { return okObj; },
      async text() { return JSON.stringify(okObj); }
    };
  };

  const provider = createGeminiProvider({
    apiKey: 'AIzaSyMockTestKeyForUnitTestOnly12345',
    model: 'gemini-3.5-flash-lite',
    fallbackModels: ['gemini-3.1-flash-lite'],
    dailyLimits: { 'gemini-3.5-flash': 1, 'gemini-3.5-flash-lite': 10 },
    fetcher: mockFetch,
    persistCooldowns: false,
    persistUsage: false
  });

  // First call: gemini-3.5-flash hits MAX_TOKENS -> switches immediately to gemini-3.5-flash-lite
  const res1 = await provider.generateJson({
    system: 'test',
    input: { msg: 'test' },
    task: 'planner_generate',
    model: 'gemini-3.5-flash',
    fallbackModels: ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite']
  });
  assert.equal(res1.by, 'gemini-3.5-flash-lite');
  assert.deepEqual(calledModels, ['gemini-3.5-flash', 'gemini-3.5-flash-lite']);

  // Second call: gemini-3.5-flash already hit dailyLimit (1) AND transient_max_tokens -> proactively skipped!
  calledModels.length = 0;
  const res2 = await provider.generateJson({
    system: 'test',
    input: { msg: 'test 2' },
    task: 'planner_generate',
    model: 'gemini-3.5-flash',
    fallbackModels: ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite']
  });
  assert.equal(res2.by, 'gemini-3.5-flash-lite');
  assert.deepEqual(calledModels, ['gemini-3.5-flash-lite'], 'Model đã đạt ngưỡng phải bị bỏ qua chủ động');

  const status = await provider.getAiRuntimeStatus();
  assert.ok(Array.isArray(status.usage?.models) && status.usage.models.length >= 2);
  const flashUsage = status.usage.models.find(u => u.model === 'gemini-3.5-flash');
  assert.equal(flashUsage.request_count, 1);
  const liteUsage = status.usage.models.find(u => u.model === 'gemini-3.5-flash-lite');
  assert.equal(liteUsage.success_count, 2);
  assert.ok(liteUsage.output_tokens >= 240);
  // Ensure no API key ever leaks into status
  assert.equal(JSON.stringify(status).includes('AIzaSy'), false);
});

// ── 2. Full Integration & Playwright Chrome E2E Suite (Items 1, 5, 6, 7, 8, 9) ──

test('Full E2E (Items 1, 5, 6, 7, 8, 9): Form tinh gọn, Directions proxy, Admin AI telemetry, Undo/Save, AI inline preview & Trip Lifecycle -> Share Community -> Clone', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'travel-10items-'));
  const testDbPath = path.join(tmpDir, 'upgrade10.db');
  const srcDb = openLocalDatabase(path.join(ROOT, 'database', 'travelmate.db'), { readonly: true, fileMustExist: true });
  try {
    await srcDb.backup(testDbPath);
  } finally {
    srcDb.close();
  }

  const port = await reservePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const serverProc = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
    cwd: ROOT,
    env: {
      ...process.env,
      PORT: String(port),
      TRAVEL_TRIP_DB_PATH: testDbPath,
      AUTH_REQUIRE_EMAIL_OTP: 'false',
      MAIL_TRANSPORT: 'memory',
      GOOGLE_MAPS_API_KEY: '',
      GOOGLE_PLACES_API_KEY: ''
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  let browser;
  try {
    const health = await waitForHealth(baseUrl);
    assert.equal(health.status, 'ok');
    assert.ok(health.aiStatus, 'GET /api/health phải trả aiStatus');
    assert.equal(JSON.stringify(health).includes('AIza'), false, 'Health không được rò rỉ API key');

    // Item 1: /hot-destinations.html redirects cleanly to /explore.html
    const redir = await fetch(`${baseUrl}/hot-destinations.html`, { redirect: 'manual' });
    assert.equal(redir.status, 302);
    assert.equal(redir.headers.get('location'), '/explore.html');

    // Item 8: POST /api/travel-data/directions validation & fallback_osrm
    const badDir = await fetch(`${baseUrl}/api/travel-data/directions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ points: [[16.05, 108.22]], mode: 'car' })
    });
    assert.equal(badDir.status, 400);
    const directions = (points, mode) => fetch(`${baseUrl}/api/travel-data/directions`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ points, mode })
    });
    const a = [16.0596, 108.2468], b = [16.0611, 108.2275];
    assert.equal((await directions([a, [null, 107], b], 'car')).status, 400);
    assert.equal((await directions(Array(26).fill(a), 'car')).status, 400);
    for (const mode of ['motorbike','bus','plane','train']) {
      assert.equal((await (await directions([a,b], mode)).json()).data.status, 'unsupported');
    }

    const okDir = await fetch(`${baseUrl}/api/travel-data/directions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ points: [[16.0596, 108.2468], [16.0611, 108.2275]], mode: 'car' })
    });
    assert.equal(okDir.status, 200);
    const okDirJson = await okDir.json();
    assert.equal(okDirJson.data.status, 'fallback_osrm');

    // Item 5: /api/admin/ai-usage requires admin auth
    const unauthAiUsage = await fetch(`${baseUrl}/api/admin/ai-usage`);
    assert.equal(unauthAiUsage.status, 401);

    // Register User A & User B
    const uid = randomUUID().slice(0, 8);
    const userAEmail = `e2e_a_${uid}@traveltrip.test`;
    const userBEmail = `e2e_b_${uid}@traveltrip.test`;
    const pwd = 'TestUser@2026!';

    const regA = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Nguyễn Test A', email: userAEmail, password: pwd })
    }).then(r => r.json());
    assert.ok(regA.user?.token, 'Đăng ký User A thành công');

    const regB = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Trần Test B', email: userBEmail, password: pwd })
    }).then(r => r.json());
    assert.ok(regB.user?.token, 'Đăng ký User B thành công');

    // Regular user cannot read /api/admin/ai-usage -> 403
    const userAiUsage = await fetch(`${baseUrl}/api/admin/ai-usage`, {
      headers: { Authorization: `Bearer ${regA.user.token}` }
    });
    assert.equal(userAiUsage.status, 403);

    // Create admin directly in test DB via a short-lived handle (so we don't lock the DB file!)
    const bcrypt = require('bcryptjs');
    const adminEmail = `adm10_${uid}@traveltrip.test`;
    const hash = bcrypt.hashSync('Admin10@2026!', 10);
    const adminDb = openLocalDatabase(testDbPath);
    try {
      await adminDb.run(`INSERT INTO users (name, email, password, role, is_active) VALUES (?, ?, ?, 'admin', 1)`, 'Admin AI Telemetry', adminEmail, hash);
    } finally {
      adminDb.close();
    }
    const adminLogin = await fetch(`${baseUrl}/api/v1/auth/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adminEmail, password: 'Admin10@2026!' })
    }).then(r => r.json());
    assert.ok(adminLogin.user?.token);

    const adminAiUsage = await fetch(`${baseUrl}/api/admin/ai-usage`, {
      headers: { Authorization: `Bearer ${adminLogin.user.token}` }
    });
    assert.equal(adminAiUsage.status, 200);
    const adminAiUsageJson = await adminAiUsage.json();
    assert.equal(adminAiUsageJson.success, true);
    assert.ok(adminAiUsageJson.data.models?.planner);

    // Launch Playwright Chrome
    browser = await chromium.launch({ channel: 'chrome', headless: true });
    const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    const page = await context.newPage();

    const pageErrors = [];
    const consoleErrors = [];
    const badResponses = [];
    page.on('pageerror', err => pageErrors.push(err.message));
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('response', res => {
      const url = res.url();
      if (url.startsWith(baseUrl) && res.status() >= 400 && !url.includes('favicon')) {
        badResponses.push(`${res.status()} ${url}`);
      }
    });

    // Login User A via Playwright page.request so cookies + localStorage match real browser login
    const loginResp = await page.request.post(`${baseUrl}/api/v1/auth/login`, {
      data: { email: userAEmail, password: pwd }
    });
    const loginJson = await loginResp.json();
    assert.ok(loginJson.user?.token, 'Login User A phải thành công');
    await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(({ user }) => {
      localStorage.setItem('travelmate_user', JSON.stringify(user));
      localStorage.setItem('user', JSON.stringify(user));
    }, { user: loginJson.user });
    await page.goto(`${baseUrl}/planner.html`, { waitUntil: 'networkidle' });

    // Item 1 checks: Form & Navbar
    assert.equal(await page.locator('#planner-travelers-count').count(), 0, 'Đã gỡ #planner-travelers-count');
    assert.equal(await page.locator('#arrival-window').count(), 0, 'Đã gỡ #arrival-window');
    assert.equal(await page.locator('#departure-window').count(), 0, 'Đã gỡ #departure-window');
    assert.equal(await page.locator('#planner-spend-tier-group').count(), 0, 'Đã gỡ #planner-spend-tier-group');
    assert.equal(await page.locator('#planner-custom-notes').count(), 1, 'Giữ lại #planner-custom-notes');
    assert.equal(await page.locator('#main-nav a[href*="hot-destinations"], .mobile-nav a[href*="hot-destinations"]').count(), 0, 'Không còn link hot-destinations trên navbar');

    // Mock /api/v1/trips/ai-generate and /api/v1/chat for deterministic fast E2E
    await page.route('**/api/v1/trips/ai-generate', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            title: 'Đà Nẵng 2 ngày trải nghiệm',
            destination: 'Đà Nẵng',
            startingLocation: 'Hà Nội',
            startDate: '2026-09-10',
            endDate: '2026-09-11',
            duration: 2,
            isAiGenerated: true,
            summary: 'Hành trình Đà Nẵng trọn vẹn với Bà Nà Hills và cụm trung tâm.',
            tripLocalSpecialties: [{ province: 'Đà Nẵng', dishes: ['Mì Quảng', 'Bánh tráng cuốn thịt heo', 'Bún chả cá'] }],
            days: [
              {
                id: 'day-1',
                day: 1,
                date: '2026-09-10',
                destinations: ['Đà Nẵng'],
                activities: [
                  {
                    id: 'a-1',
                    time: '07:00 - 07:45',
                    start_time: '07:00',
                    end_time: '07:45',
                    type: 'food',
                    title: 'Ăn sáng & nạp năng lượng',
                    place: 'Ăn sáng & nạp năng lượng',
                    recommendedDishes: ['Bún chả cá', 'Mì Quảng'],
                    showOnMap: false
                  },
                  {
                    id: 'a-2',
                    time: '08:30 - 16:30',
                    start_time: '08:30',
                    end_time: '16:30',
                    type: 'sightseeing',
                    title: 'Sun World Bà Nà Hills',
                    place: 'Sun World Bà Nà Hills',
                    address: 'Hòa Ninh, Hòa Vang, Đà Nẵng',
                    lat: 15.9977,
                    lng: 107.9881,
                    isFullDayAttraction: true,
                    largeAttractionTag: 'Khu vui chơi giải trí · Trải nghiệm trọn ngày'
                  }
                ]
              },
              {
                id: 'day-2',
                day: 2,
                date: '2026-09-11',
                destinations: ['Đà Nẵng'],
                activities: [
                  {
                    id: 'b-1',
                    time: '07:00 - 07:45',
                    start_time: '07:00',
                    end_time: '07:45',
                    type: 'food',
                    title: 'Ăn sáng & nạp năng lượng',
                    place: 'Ăn sáng & nạp năng lượng',
                    recommendedDishes: ['Bánh mì chả bò', 'Bún mắm nêm'],
                    showOnMap: false
                  },
                  {
                    id: 'b-2',
                    time: '08:00 - 09:30',
                    start_time: '08:00',
                    end_time: '09:30',
                    type: 'sightseeing',
                    title: 'Bãi biển Mỹ Khê',
                    place: 'Bãi biển Mỹ Khê',
                    address: 'Võ Nguyên Giáp, Sơn Trà, Đà Nẵng',
                    lat: 16.0596,
                    lng: 108.2468
                  },
                  {
                    id: 'b-3',
                    time: '10:00 - 11:30',
                    start_time: '10:00',
                    end_time: '11:30',
                    type: 'specialty',
                    title: 'Chợ Hàn mua đặc sản',
                    place: 'Chợ Hàn Đà Nẵng',
                    address: '119 Trần Phú, Hải Châu, Đà Nẵng',
                    lat: 16.0680,
                    lng: 108.2244
                  }
                ]
              }
            ]
          }
        })
      });
    });

    await page.route('**/api/v1/chat', async route => {
      const body = route.request().postDataJSON();
      const draft = body.draft;
      const nextDays = JSON.parse(JSON.stringify(draft.days));
      nextDays[1].activities.push({
        id: 'b-ai-new',
        time: '14:00 - 15:30',
        start_time: '14:00',
        end_time: '15:30',
        type: 'sightseeing',
        title: 'Bảo tàng Điêu khắc Chăm',
        place: 'Bảo tàng Điêu khắc Chăm',
        address: '02 Đường 2 Tháng 9, Hải Châu, Đà Nẵng',
        lat: 16.0606,
        lng: 108.2234
      });
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            role: 'planner',
            intent: 'revise',
            reply: 'Mình đã chuẩn bị bản thêm Bảo tàng Điêu khắc Chăm vào chiều Ngày 2.',
            draft: {
              ...draft,
              days: nextDays,
              revision: { summary: 'Thêm Bảo tàng Điêu khắc Chăm vào chiều Ngày 2' }
            }
          }
        })
      });
    });

    // Fill minimal form and generate AI proposal
    await page.fill('#start-location', 'Hà Nội');
    await page.fill('#primary-destination', 'Đà Nẵng');
    await page.check('#undecided-dates');
    await page.fill('#trip-duration', '2');
    await page.click('#generate-ai-btn');

    await page.locator('#planner-apply').waitFor({ state: 'visible', timeout: 8000 });
    assert.equal((await page.locator('#planner-apply').textContent()).trim(), 'Áp dụng');
    assert.ok(await page.locator('.planner-large-tag').isVisible(), 'Hiển thị tag Khu vui chơi giải trí · Trải nghiệm trọn ngày');
    assert.equal(await page.locator('.planner-meal-dishes').count(), 2, 'Mỗi bữa ăn hiển thị 1 dòng gợi ý món địa phương');
    const daysText = await page.locator('#planner-days').textContent();
    assert.equal(daysText.includes('Đặc sản địa phương:'), false, 'Không lặp dòng Đặc sản địa phương trên thẻ bữa ăn');

    // Click "Áp dụng" -> auto-saves as status = 'planning' and enters edit mode
    const createRespPromise = page.waitForResponse(r => r.url().includes('/api/v1/trips') && r.request().method() === 'POST');
    await page.click('#planner-apply');
    const createResp = await createRespPromise;
    assert.equal(createResp.status(), 201, 'Lưu chuyến đi có type specialty phải trả 201 (Item 9.1)');
    const createdTrip = (await createResp.json()).data;
    assert.ok(Number(createdTrip.id) >= 1, 'Chuyến đi phải được cấp ID hợp lệ');

    await page.locator('#planner-start-trip').waitFor({ state: 'visible', timeout: 5000 });
    assert.equal((await page.locator('#planner-trip-state').textContent()).trim(), 'Đang lên kế hoạch');

    // Item 6: Quick Edit ("Chỉnh nhanh") must NOT auto-PUT to server, and Undo must revert it!
    let putCountDuringQuickEdit = 0;
    const putListener = req => {
      if (req.url().includes(`/api/v1/trips/${createdTrip.id}`) && req.method() === 'PUT') putCountDuringQuickEdit++;
    };
    page.on('request', putListener);

    await page.locator('.planner-inline-edit-btn').first().click();
    const inlineInput = page.locator('[data-inline-editor] input[aria-label="Tên địa điểm hoặc hoạt động"]');
    await inlineInput.fill('Ăn sáng Bún chả cá tự chọn');
    await page.locator('[data-inline-editor] button:has-text("Lưu thay đổi")').click();
    await page.waitForTimeout(300);
    assert.equal(putCountDuringQuickEdit, 0, 'Chỉnh nhanh KHÔNG được tự gọi PUT ngay — phải chờ bấm Lưu');
    page.off('request', putListener);

    await page.locator('#planner-undo').waitFor({ state: 'visible', timeout: 3000 });
    assert.match(await page.locator('#planner-days').textContent(), /Ăn sáng Bún chả cá tự chọn/);

    // Test Undo reverts quick edit
    await page.click('#planner-undo');
    assert.equal((await page.locator('#planner-days').textContent()).includes('Ăn sáng Bún chả cá tự chọn'), false, 'Hoàn tác phải khôi phục lại tên cũ');

    // Item 5: Test compact interactive Planner AI panel (before/after preview -> Áp dụng -> Lưu)
    await page.locator('#planner-inline-chat').waitFor({ state: 'visible', timeout: 3000 });
    await page.fill('#planner-inline-chat-input', 'Thêm Bảo tàng Điêu khắc Chăm vào chiều ngày 2');
    await page.click('#planner-inline-chat-send');
    await page.locator('#planner-inline-chat-proposal').waitFor({ state: 'visible', timeout: 5000 });
    await page.locator('#planner-inline-chat-proposal button:has-text("Áp dụng")').click();
    assert.match(await page.locator('#planner-days').textContent(), /Bảo tàng Điêu khắc Chăm/);

    // Save explicitly and reload (F5) -> verify Bảo tàng + specialty + tripLocalSpecialties persisted!
    const saveRespPromise = page.waitForResponse(r => r.url().includes(`/api/v1/trips/${createdTrip.id}`) && r.request().method() === 'PUT');
    await page.click('#planner-save');
    const saveResp = await saveRespPromise;
    assert.equal(saveResp.status(), 200);

    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('#planner-day-tabs button:has-text("Tổng quan")').click();
    assert.match(await page.locator('#planner-overview').textContent(), /Mì Quảng/, 'tripLocalSpecialties phải còn nguyên sau F5 (Item 9.2)');
    await page.locator('#planner-day-tabs button:has-text("Tất cả")').click();
    assert.match(await page.locator('#planner-days').textContent(), /Bảo tàng Điêu khắc Chăm/);
    assert.match(await page.locator('#planner-days').textContent(), /Chợ Hàn mua đặc sản/);

    // Item 7: Full Lifecycle — Bắt đầu (planning -> upcoming) -> Hoàn tất chuyến đi (upcoming -> completed) -> Chia sẻ -> Community -> Clone
    const startRespPromise = page.waitForResponse(r => r.url().includes(`/api/v1/trips/${createdTrip.id}`) && r.request().method() === 'PUT');
    await page.click('#planner-start-trip');
    await startRespPromise;
    assert.equal((await page.locator('#planner-trip-state').textContent()).trim(), 'Sắp khởi hành');
    await page.locator('#planner-complete').waitFor({ state: 'visible', timeout: 5000 });

    const completeRespPromise = page.waitForResponse(r => r.url().includes(`/api/v1/trips/${createdTrip.id}`) && r.request().method() === 'PUT');
    await page.click('#planner-complete');
    // Confirm appConfirm modal
    await page.locator('.app-confirm-ok, button:has-text("Hoàn tất chuyến đi")').last().click();
    await completeRespPromise;
    assert.equal((await page.locator('#planner-trip-state').textContent()).trim(), 'Đã hoàn thành');
    await page.locator('#planner-share-community').waitFor({ state: 'visible', timeout: 5000 });

    // Open /my-trips.html -> verify completed tab has "Chia sẻ" button and submit Share modal
    await page.goto(`${baseUrl}/my-trips.html?tab=completed`, { waitUntil: 'networkidle' });
    await page.locator('button[data-trip-action="share"]').first().waitFor({ state: 'visible', timeout: 5000 });
    await page.locator('button[data-trip-action="share"]').first().click();
    await page.locator('#my-trips-share-modal').waitFor({ state: 'visible', timeout: 3000 });
    const postCreatePromise = page.waitForResponse(r => r.url().includes('/api/v1/community') && r.request().method() === 'POST');
    await page.getByRole('radio', { name: '4 sao', exact: true }).check();
    await page.check('#my-trips-share-copy');
    await page.click('#my-trips-share-submit');
    const postResp = await postCreatePromise;
    assert.equal(postResp.status(), 201, 'Chia sẻ chuyến đi lên Cộng đồng phải trả 201');
    const createdPost = (await postResp.json()).data;
    assert.equal(createdPost.rating, 4);
    assert.equal(createdPost.duration, 2);
    assert.equal(createdPost.post_type || createdPost.postType, 'trip');
    assert.equal(Number(createdPost.trip_id || createdPost.tripId), Number(createdTrip.id));

    // Approve post as admin & verify User B can clone with exact duration + end_date
    const approveRes = await fetch(`${baseUrl}/api/v1/admin/community/${createdPost.id}/approve`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminLogin.user.token}` },
      body: JSON.stringify({ approved: true })
    });
    assert.equal(approveRes.status, 200);

    const cloneRes = await fetch(`${baseUrl}/api/v1/community/${createdPost.id}/clone`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${regB.user.token}` }
    });
    assert.ok([200, 201].includes(cloneRes.status), `Clone phải trả 200/201, nhận ${cloneRes.status}`);
    const cloneBody = await cloneRes.json();
    const clonedTripId = cloneBody.data?.tripId || cloneBody.data?.id || cloneBody.tripId;
    assert.ok(clonedTripId, 'Clone phải trả ID chuyến đi mới');
    const clonedDetail = await fetch(`${baseUrl}/api/v1/trips/${clonedTripId}`, {
      headers: { Authorization: `Bearer ${regB.user.token}` }
    }).then(r => r.json());
    const cloned = clonedDetail.data;
    assert.equal(cloned.duration, 2, 'Clone phải giữ đúng duration = 2');
    // Check end_date = start_date + (duration - 1) days (not +duration!)
    const sDate = cloned.startDate || cloned.start_date;
    const eDate = cloned.endDate || cloned.end_date;
    if (sDate && eDate) {
      const startMs = Date.parse(`${sDate}T00:00:00Z`);
      const endMs = Date.parse(`${eDate}T00:00:00Z`);
      assert.equal(Math.round((endMs - startMs) / 86400000), 1, 'Clone end_date phải = start_date + (duration - 1)');
    }

    assert.deepEqual(pageErrors, [], `Không được có pageerror: ${pageErrors.join('; ')}`);
    assert.deepEqual(consoleErrors, [], `Không được có console.error: ${consoleErrors.join('; ')}`);
    assert.deepEqual(badResponses, [], `Không được có response 4xx/5xx: ${badResponses.join('; ')}`);
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (serverProc && !serverProc.killed) {
      serverProc.kill();
      await new Promise(r => serverProc.once('exit', r) || setTimeout(r, 1500));
    }
    try { fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5 }); } catch {}
  }
});
