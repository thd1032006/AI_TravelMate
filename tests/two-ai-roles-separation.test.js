'use strict';

const assert = require('node:assert/strict');
const { test, afterEach } = require('node:test');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const express = require('express');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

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

function makeHue3DayPayload(dates) {
  return {
    days: dates.map((date, idx) => {
      if (idx === 0) {
        return {
          day: 1,
          date,
          title: 'Ngày 1: Kinh thành Huế & Sông Hương',
          destinations: ['Huế'],
          activities: [
            { time: '08:30 - 11:00', place: 'Đại Nội Huế', area: 'Thành phố Huế', estimatedCost: 400000, description: 'Tham quan Hoàng thành Huế.', type: 'culture', transport: 'Taxi', walkingMinutes: 20 },
            { time: '12:00 - 13:30', place: 'Bún bò Huế Bà Tuyết', area: 'Thành phố Huế', estimatedCost: 120000, description: 'Ăn trưa đặc sản.', type: 'food', transport: 'Taxi', walkingMinutes: 5 },
            { time: '15:00 - 17:00', place: 'Chùa Thiên Mụ', area: 'Thành phố Huế', estimatedCost: 0, description: 'Ngắm sông Hương buổi chiều.', type: 'culture', transport: 'Taxi', walkingMinutes: 15 },
          ],
        };
      }
      if (idx === 1) {
        return {
          day: 2,
          date,
          title: 'Ngày 2: Lăng tẩm & Đồi Vọng Cảnh',
          destinations: ['Huế'],
          activities: [
            { time: '08:30 - 10:30', place: 'Lăng Tự Đức', area: 'Thủy Xuân, Huế', estimatedCost: 300000, description: 'Tham quan kiến trúc cổ kính.', type: 'culture', transport: 'Taxi', walkingMinutes: 20 },
            { time: '12:00 - 13:30', place: 'Cơm Hến Hoa Đông', area: 'Thành phố Huế', estimatedCost: 100000, description: 'Ăn trưa địa phương.', type: 'food', transport: 'Taxi', walkingMinutes: 5 },
            { time: '14:30 - 16:30', place: 'Lăng Khải Định', area: 'Thủy Bằng, Huế', estimatedCost: 300000, description: 'Khám phá kiến trúc giao thoa Á – Âu.', type: 'culture', transport: 'Taxi', walkingMinutes: 20 },
            { time: '17:00 - 18:30', place: 'Đồi Vọng Cảnh', area: 'Thủy Biều, Huế', estimatedCost: 0, description: 'Ngắm hoàng hôn trên sông Hương.', type: 'sightseeing', transport: 'Taxi', walkingMinutes: 15 },
          ],
        };
      }
      return {
        day: 3,
        date,
        title: 'Ngày 3: Chợ Đông Ba & mua quà',
        destinations: ['Huế'],
        activities: [
          { time: '09:00 - 11:00', place: 'Chợ Đông Ba', area: 'Thành phố Huế', estimatedCost: 250000, description: 'Mua mè xửng và đặc sản Huế.', type: 'shopping', transport: 'Taxi', walkingMinutes: 20 },
          { time: '12:00 - 13:30', place: 'Quán Bánh bèo Bà Đỏ', area: 'Thành phố Huế', estimatedCost: 140000, description: 'Ăn trưa bánh Huế.', type: 'food', transport: 'Taxi', walkingMinutes: 5 },
        ],
      };
    }),
    estimatedTotal: 1610000,
    assumptions: ['Chi phí ước tính cho 2 người tại Huế.'],
    budgetSuggestions: ['Mua vé tuyến Đại Nội + Lăng tẩm để tiết kiệm.'],
  };
}

function geminiJson(obj) {
  return Response.json({
    candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(obj) }] } }],
    usageMetadata: { candidatesTokenCount: 220, thoughtsTokenCount: 0 },
  });
}

test('Tách độc lập 2 vai trò AI — kiểm chứng đầy đủ 6 kịch bản D.1–D.6 trên giao diện Chrome + API + SQLite (mock Gemini)', async () => {
  process.env.GEMINI_MODEL = 'gemini-3.5-flash-lite';
  process.env.GEMINI_PLANNER_MODEL = 'gemini-4-hydrogen';
  process.env.GEMINI_PLANNER_FALLBACK_MODELS = 'gemini-3.8-flash,gemini-3.5-flash-lite';

  const { chromium } = require('@playwright/test');
  let browser = null;
  for (const opts of [{ headless: true, channel: 'chrome' }, { headless: true, channel: 'msedge' }, { headless: true }]) {
    try { browser = await chromium.launch(opts); break; } catch {}
  }
  assert.ok(browser, 'Chromium/Chrome/Edge must be installed for UI E2E verification');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'traveltrip-2roles-'));
  const dbFile = path.join(tmpDir, 'test.db');
  const prevDbPath = process.env.TRAVEL_TRIP_DB_PATH;
  const prevKey = process.env.GEMINI_API_KEY;
  const prevFetch = globalThis.fetch;

  const source = new Database(path.join(__dirname, '../database/travelmate.db'), { readonly: true, fileMustExist: true });
  try { await source.backup(dbFile); } finally { source.close(); }

  const dbModule = require('../database/db');
  let server;
  try {
    dbModule.close();
    process.env.TRAVEL_TRIP_DB_PATH = dbFile;
    process.env.GEMINI_API_KEY = randomUUID();

    const db = dbModule.getDb();
    dbModule.initSchema();
    db.exec('DELETE FROM ai_chat_logs; DELETE FROM notifications; DELETE FROM trips; DELETE FROM users;');
    const userId = db.prepare("INSERT INTO users (name, email, password, role, is_active) VALUES (?, ?, ?, 'user', 1)")
      .run('Two Roles Tester', 'tworoles@example.test', bcrypt.hashSync('TestPass123!', 6)).lastInsertRowid;

    let failNextReviseApi = false;
    let failNextTripUpdate = false;
    const capturedGeminiRequests = [];

    globalThis.fetch = async (resource, options) => {
      const url = new URL(String(resource));
      if (url.host === 'generativelanguage.googleapis.com') {
        const body = JSON.parse(options.body);
        const sys = body.systemInstruction?.parts?.[0]?.text || '';
        const userInput = JSON.parse(body.contents[0].parts[0].text);
        capturedGeminiRequests.push({ url: String(resource), system: sys, input: userInput });

        // 1) Planner generate
        if (Array.isArray(userInput.dates)) {
          return geminiJson(makeHue3DayPayload(userInput.dates));
        }

        // 2) Planner revise
        if (userInput.instruction) {
          if (failNextReviseApi) {
            return Response.json({ error: { message: 'Simulated provider outage for revision' } }, { status: 503 });
          }
          if (userInput.operation === 'remove') {
            return geminiJson({
              activities: [],
              budgetSuggestions: [],
              reason: `Đã bỏ hoạt động cuối ngày ${userInput.day} (${userInput.before?.[0]?.place || 'Đồi Vọng Cảnh'}) để lịch nhẹ nhàng hơn.`,
            });
          }
          return geminiJson({
            activities: [{
              time: '15:00 - 16:30',
              place: 'Bảo tàng Cổ vật Cung đình Huế',
              area: 'Thành phố Huế',
              estimatedCost: 100000,
              description: 'Tham quan không gian trong nhà.',
              type: 'culture',
              transport: 'Taxi',
              walkingMinutes: 15,
            }],
            budgetSuggestions: [],
            reason: 'Đổi chiều ngày 2 sang điểm trong nhà.',
          });
        }

        // 3) Role-specific chat turns
        const msg = userInput.message || '';
        if (userInput.role === 'assistant') {
          if (/khu vực nào/i.test(msg)) {
            return geminiJson({
              intent: 'advice',
              reply: 'Với 2 ngày ở Huế, bạn nên ở khu vực bờ Nam sông Hương (quanh đường Lê Lợi, Hùng Vương hoặc phố Tây Chu Văn An) vì gần cầu Trường Tiền, nhiều quán ăn ngon và dễ đi ra các điểm chính.',
              placeName: 'Huế',
            });
          }
          if (/tiện đi bộ/i.test(msg)) {
            // Assert follow-up receives Huế & previous turn mentioning bờ Nam sông Hương
            assert.equal(userInput.knownPlace, 'Huế');
            assert.ok(userInput.history.some(h => /bờ Nam sông Hương/i.test(h.content)), 'Follow-up must include previous stay area reply');
            return geminiJson({
              intent: 'advice',
              reply: 'Khu vực bờ Nam sông Hương quanh đường Lê Lợi và phố Tây rất tiện đi bộ: buổi tối bạn đi bộ thẳng ra phố đi bộ Nguyễn Đình Chiểu, cầu gỗ Lim và cầu Trường Tiền chỉ mất 5–10 phút.',
              placeName: 'Huế',
            });
          }
          if (/hướng dẫn.*tạo lịch/i.test(msg)) {
            assert.equal(userInput.isWebGuideQuestion, true);
            return geminiJson({
              intent: 'reply',
              reply: 'Để tạo lịch trình trên Travel Trip: 1) Vào mục “Lập kế hoạch” (/planner.html) trên thanh menu; 2) Nhập “Nơi xuất phát”, “Điểm đến”, “Ngày đi” – “Ngày về” (có thể mở “Tùy chọn chuyến đi”); 3) Bấm “Nhờ AI gợi ý” (hoặc “Tự tạo lịch trình”); 4) Xem đề xuất rồi bấm “Dùng lịch trình này” và “Lưu”.',
            });
          }
          if (/đà lạt/i.test(msg)) {
            assert.equal(userInput.currentItinerary, undefined, 'Floating assistant must NEVER receive planner itinerary');
            return geminiJson({
              intent: 'advice',
              reply: 'Đà Lạt mùa này trời se lạnh rất dễ chịu, hợp đi cà phê ngắm thung lũng, dạo hồ Xuân Hương và ăn lẩu gà lá é buổi tối.',
              placeName: 'Đà Lạt',
            });
          }
          return geminiJson({ intent: 'reply', reply: 'Mình là Trợ lý Travel Trip, bạn muốn hỏi thêm về điểm đến nào?' });
        }

        if (userInput.role === 'planner') {
          const itin = userInput.currentItinerary;
          assert.ok(itin && Array.isArray(itin.days), 'Planner chat MUST receive full live currentItinerary');
          if (/mắt biếc|vừa sửa/i.test(msg)) {
            const day1Places = itin.days[0].activities.map(a => a.place);
            assert.ok(day1Places.some(p => /Mắt Biếc/i.test(p)), `Planner AI must see manual edit, got: ${day1Places.join(', ')}`);
            return geminiJson({
              intent: 'advice',
              reply: `Mình thấy bạn vừa chỉnh tay hoạt động “Quán Cà phê Mắt Biếc (chỉnh tay)” trong Ngày 1 ở ${itin.destination}. Khung giờ này ghép khá hợp với các điểm còn lại của Ngày 1 và không gây chồng giờ.`,
            });
          }
          if (/ngày 2.*dày|đi quá nhiều/i.test(msg)) {
            const d2Count = itin.days[1]?.activities?.length || 0;
            return geminiJson({
              intent: 'advice',
              reply: `Ngày 2 ở ${itin.destination} hiện có ${d2Count} hoạt động (Lăng Tự Đức, Cơm Hến Hoa Đông, Lăng Khải Định, Đồi Vọng Cảnh). Cuối ngày di chuyển qua Đồi Vọng Cảnh hơi sát giờ nếu muốn đi thư thả — bạn có thể bỏ điểm cuối ngày 2 nếu muốn nghỉ sớm.`,
            });
          }
          return geminiJson({ intent: 'advice', reply: `Mình đang theo dõi lịch trình ${itin.destination} (${itin.duration} ngày).` });
        }

        return geminiJson({ intent: 'reply', reply: 'OK' });
      }
      if (url.host === 'api.open-meteo.com') {
        return Response.json({ daily: { time: [], temperature_2m_min: [], temperature_2m_max: [], precipitation_probability_max: [], weather_code: [] } });
      }
      return prevFetch(resource, options);
    };

    const { geminiProvider } = require('../backend/services/gemini.service');
    geminiProvider.clearPlannerCooldowns();

    const app = express();
    app.use(express.json());
    // Optional failure injection for PUT /api/v1/trips/:id during Scenario D.6b
    app.put('/api/v1/trips/:id', (req, res, next) => {
      if (failNextTripUpdate) {
        return res.status(500).json({ success: false, error: 'Lỗi máy chủ khi lưu thay đổi lịch trình.' });
      }
      next();
    });
    app.use('/api/v1/chat', require('../api/routes/chat.db'));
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

    // Sign in via real /api/v1/auth/login inside browser
    await page.goto(`${base}/index.html`, { waitUntil: 'domcontentloaded' });
    const loginToken = await page.evaluate(async () => {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'tworoles@example.test', password: 'TestPass123!' }),
      });
      const json = await res.json();
      if (json?.user) localStorage.setItem('travelmate_user', JSON.stringify(json.user));
      return json?.user?.token || null;
    });
    assert.ok(loginToken, 'Browser login must return session token');

    // Seed a separate Hanoi trip via real POST /api/v1/trips to test Hanoi <-> Hue trip context switching
    const hanoiRes = await prevFetch(`${base}/api/v1/trips`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${loginToken}` },
      body: JSON.stringify({
        title: 'Hà Nội 2 ngày cuối tuần',
        destination: 'Hà Nội',
        startDate: '2026-12-08',
        endDate: '2026-12-09',
        duration: 2,
        participants: 2,
        travelStyle: 'Tham quan',
        budget: 3000000,
        budgetUnit: 'total',
        days: [
          { day: 1, date: '2026-12-08', title: 'Ngày 1: Phố cổ Hà Nội', destinations: ['Hà Nội'], activities: [
            { time: '09:00', period: 'morning', place: 'Hồ Hoàn Kiếm', title: 'Hồ Hoàn Kiếm', type: 'sightseeing', estimatedCost: 0, description: 'Dạo bộ quanh hồ.', transport: 'Đi bộ' }
          ] },
          { day: 2, date: '2026-12-09', title: 'Ngày 2: Văn Miếu', destinations: ['Hà Nội'], activities: [
            { time: '09:00', period: 'morning', place: 'Văn Miếu - Quốc Tử Giám', title: 'Văn Miếu - Quốc Tử Giám', type: 'culture', estimatedCost: 140000, description: 'Tham quan di tích.', transport: 'Taxi' }
          ] }
        ]
      })
    });
    assert.equal(hanoiRes.status, 201);
    const hanoiTripId = (await hanoiRes.json()).data.id;
    await page.reload({ waitUntil: 'networkidle' });

    // ── SCENARIO D.1: Floating assistant — "Tôi có 2 ngày ở Huế, nên ở khu vực nào?" -> "Chỗ đó có tiện đi bộ không?" ──
    await page.click('.travel-assistant-launch');
    const floatInput = page.locator('.travel-assistant-compose input[name="message"]');
    await floatInput.waitFor({ state: 'visible' });

    const [d1r1] = await Promise.all([
      page.waitForResponse(r => /\/api\/(?:v1\/)?chat/.test(r.url()) && r.request().method() === 'POST'),
      (async () => { await floatInput.fill('Tôi có 2 ngày ở Huế, nên ở khu vực nào?'); await floatInput.press('Enter'); })(),
    ]);
    const d1j1 = await d1r1.json();
    assert.equal(d1j1.data.role, 'assistant');
    assert.equal(d1j1.data.draft, undefined, 'D.1 must NOT generate itinerary');
    assert.match(d1j1.data.reply, /bờ Nam sông Hương/i);

    const [d1r2] = await Promise.all([
      page.waitForResponse(r => /\/api\/(?:v1\/)?chat/.test(r.url()) && r.request().method() === 'POST'),
      (async () => { await floatInput.fill('Chỗ đó có tiện đi bộ không?'); await floatInput.press('Enter'); })(),
    ]);
    const d1j2 = await d1r2.json();
    assert.equal(d1j2.data.role, 'assistant');
    assert.equal(d1j2.data.draft, undefined);
    assert.match(d1j2.data.reply, /bờ Nam sông Hương.*tiện đi bộ|tiện đi bộ/i);

    // ── SCENARIO D.2: Floating assistant — "Hướng dẫn tôi tạo lịch trình" -> real UI steps, NO trip created ──
    const tripsBeforeD2 = db.prepare('SELECT COUNT(*) as c FROM trips WHERE user_id = ?').get(userId).c;
    const [d2r] = await Promise.all([
      page.waitForResponse(r => /\/api\/(?:v1\/)?chat/.test(r.url()) && r.request().method() === 'POST'),
      (async () => { await floatInput.fill('Hướng dẫn tôi tạo lịch trình'); await floatInput.press('Enter'); })(),
    ]);
    const d2j = await d2r.json();
    assert.equal(d2j.data.role, 'assistant');
    assert.equal(d2j.data.responseType, 'guide');
    assert.equal(d2j.data.draft, undefined);
    assert.match(d2j.data.reply, /Lập kế hoạch/i);
    assert.match(d2j.data.reply, /Nhờ AI gợi ý/i);
    assert.equal(d2j.data.actions?.[0]?.url, '/planner.html');
    // Still on index.html (must NOT auto-navigate!) and 0 new trips created!
    assert.match(page.url(), /index\.html/);
    assert.equal(db.prepare('SELECT COUNT(*) as c FROM trips WHERE user_id = ?').get(userId).c, tripsBeforeD2);

    // ── SCENARIO D.3: Planner AI generate 3-day Hue trip -> manual edit activity -> ask planner chat about manual edit ──
    await page.goto(`${base}/planner.html`, { waitUntil: 'networkidle' });
    await page.fill('#start-location', 'Hà Nội');
    await page.fill('#primary-destination', 'Huế');
    await page.fill('#start-date', '2026-12-12');
    await page.fill('#end-date', '2026-12-14');

    const [genRes] = await Promise.all([
      page.waitForResponse(r => r.url().includes('/trips/ai-generate')),
      page.click('#generate-ai-btn'),
    ]);
    assert.equal(genRes.status(), 200);
    await page.locator('#planner-apply').waitFor({ state: 'visible', timeout: 5000 });

    // Accept proposal -> creates saved Hue trip in SQLite
    const [saveRes] = await Promise.all([
      page.waitForResponse(r => /\/api\/v1\/trips$/.test(r.url()) && r.request().method() === 'POST'),
      page.click('#planner-apply'),
    ]);
    assert.equal(saveRes.status(), 201);
    const hueTripId = (await saveRes.json()).data.id;
    await page.waitForTimeout(300);

    // Manually edit first activity in Day 1 via "Chỉnh nhanh"
    const firstQuickEdit = page.locator('#planner-days button', { hasText: 'Chỉnh nhanh' }).first();
    await firstQuickEdit.waitFor({ state: 'visible' });
    await firstQuickEdit.click();
    const placeEditInput = page.locator('#planner-days .planner-inline-editor input[aria-label="Tên địa điểm hoặc hoạt động"]');
    await placeEditInput.waitFor({ state: 'visible' });
    await placeEditInput.fill('Quán Cà phê Mắt Biếc (chỉnh tay)');
    const [putManual] = await Promise.all([
      page.waitForResponse(r => r.url().includes(`/trips/${hueTripId}`) && r.request().method() === 'PUT'),
      page.locator('#planner-days .planner-inline-editor button', { hasText: /Lưu thay đổi|Lưu/ }).first().click(),
    ]);
    assert.equal(putManual.status(), 200);
    await page.waitForTimeout(250);

    // Ask in inline planner chat about the manually edited activity
    const inlineInput = page.locator('#planner-inline-chat-input');
    const [d3r] = await Promise.all([
      page.waitForResponse(r => /\/api\/(?:v1\/)?chat/.test(r.url()) && r.request().method() === 'POST'),
      (async () => {
        await inlineInput.fill('Hoạt động Quán Cà phê Mắt Biếc (chỉnh tay) mình vừa sửa ở ngày 1 có hợp lịch không?');
        await page.click('#planner-inline-chat-send');
      })(),
    ]);
    const d3j = await d3r.json();
    assert.equal(d3j.data.role, 'planner');
    assert.equal(d3j.data.draft, undefined, 'Advisory question must NOT mutate itinerary');
    assert.match(d3j.data.reply, /Mắt Biếc/i);

    // ── SCENARIO D.4: Planner chat — "Ngày 2 có dày quá không?" (advice only) -> "Bỏ điểm cuối ngày 2" (edit Day 2 only) -> Apply -> Reload ──
    const [d4Adv] = await Promise.all([
      page.waitForResponse(r => /\/api\/(?:v1\/)?chat/.test(r.url()) && r.request().method() === 'POST'),
      (async () => {
        await inlineInput.fill('Ngày 2 có dày quá không?');
        await page.click('#planner-inline-chat-send');
      })(),
    ]);
    const d4AdvJson = await d4Adv.json();
    assert.equal(d4AdvJson.data.role, 'planner');
    assert.equal(d4AdvJson.data.intent, 'advice');
    assert.equal(d4AdvJson.data.draft, undefined, 'D.4 advisory must NOT create revision proposal');
    assert.equal(await page.locator('#planner-inline-chat-proposal').isHidden(), true);

    // Now send explicit edit: "Bỏ điểm cuối ngày 2"
    const [d4Rev] = await Promise.all([
      page.waitForResponse(r => /\/api\/(?:v1\/)?chat/.test(r.url()) && r.request().method() === 'POST'),
      (async () => {
        await inlineInput.fill('Bỏ điểm cuối ngày 2');
        await page.click('#planner-inline-chat-send');
      })(),
    ]);
    const d4RevJson = await d4Rev.json();
    assert.equal(d4RevJson.data.role, 'planner');
    assert.equal(d4RevJson.data.intent, 'revise');
    assert.equal(d4RevJson.data.revision.day, 2);
    assert.equal(d4RevJson.data.revision.before[0].place, 'Đồi Vọng Cảnh');
    assert.deepEqual(d4RevJson.data.revision.after, []);
    // Day 1 & Day 3 untouched!
    assert.equal(d4RevJson.data.draft.days[0].activities[0].place, 'Quán Cà phê Mắt Biếc (chỉnh tay)');
    assert.equal(d4RevJson.data.draft.days[2].activities[0].place, 'Chợ Đông Ba');
    assert.equal(d4RevJson.data.draft.days[1].activities.some(a => a.place === 'Đồi Vọng Cảnh'), false);
    assert.equal(d4RevJson.data.draft.days[1].activities.some(a => a.place === 'Lăng Khải Định'), true);

    // Apply revision and wait for PUT save
    await page.locator('#planner-inline-chat-proposal').waitFor({ state: 'visible' });
    const [applySave] = await Promise.all([
      page.waitForResponse(r => r.url().includes(`/trips/${hueTripId}`) && r.request().method() === 'PUT'),
      page.locator('#planner-inline-chat-proposal button', { hasText: 'Áp dụng' }).click(),
    ]);
    assert.equal(applySave.status(), 200);
    await page.waitForTimeout(300);

    // Reload page and confirm persistence: Đồi Vọng Cảnh is gone, Day 1 manual edit & Day 3 intact!
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('#planner-day-tabs button', { hasText: 'Tất cả' }).click();
    const reloadedBody = await page.locator('#planner-days').innerText();
    assert.equal(reloadedBody.includes('Đồi Vọng Cảnh'), false, 'Removed activity must stay removed after reload');
    assert.equal(reloadedBody.includes('Lăng Tự Đức'), true);
    assert.equal(reloadedBody.includes('Quán Cà phê Mắt Biếc (chỉnh tay)'), true);
    assert.equal(reloadedBody.includes('Chợ Đông Ba'), true);

    // ── SCENARIO D.5: Open BOTH chats on /planner.html (Hue trip) -> ask floating about Đà Lạt -> strict isolation! ──
    const inlineLogBefore = await page.locator('#planner-inline-chat-log').innerText();
    assert.match(inlineLogBefore, /Mắt Biếc|Ngày 2/i);

    // Open floating assistant RIGHT ON /planner.html?id=<hueTripId>
    await page.click('.travel-assistant-launch');
    await floatInput.waitFor({ state: 'visible' });
    // Previous floating history (Huế stay area & UI guide) persisted cleanly across page navigation!
    const floatLogBeforeDalat = await page.locator('.travel-assistant-log').innerText();
    assert.match(floatLogBeforeDalat, /bờ Nam sông Hương/i, 'Floating assistant must keep its own independent history on /planner.html');
    assert.equal(floatLogBeforeDalat.includes('Bỏ điểm cuối ngày 2'), false, 'Floating assistant must NOT contain planner chat messages');

    let floatingReqBody = null;
    const [d5r] = await Promise.all([
      page.waitForResponse(r => {
        if (/\/api\/(?:v1\/)?chat/.test(r.url()) && r.request().method() === 'POST') {
          floatingReqBody = JSON.parse(r.request().postData() || '{}');
          return true;
        }
        return false;
      }),
      (async () => { await floatInput.fill('Đà Lạt mùa này có gì hay?'); await floatInput.press('Enter'); })(),
    ]);
    const d5j = await d5r.json();
    assert.equal(floatingReqBody.role, 'assistant');
    assert.equal(floatingReqBody.surface, 'floating');
    assert.equal(floatingReqBody.draft, undefined, 'Floating assistant on /planner.html must NOT send Hue draft');
    assert.equal(floatingReqBody.context?.tripId, undefined, 'Floating assistant on /planner.html must NOT send Hue tripId');
    assert.match(d5j.data.reply, /Đà Lạt/i);

    // Hue trip & Hue planner chat remain 100% untouched (no Đà Lạt bleed!), even after reload!
    const inlineLogAfterDalat = await page.locator('#planner-inline-chat-log').innerText();
    assert.equal(inlineLogAfterDalat.includes('Đà Lạt'), false, 'Planner chat must NOT mix with floating Đà Lạt messages');
    assert.match(await page.locator('#planner-title').innerText(), /Huế/i);

    await page.reload({ waitUntil: 'networkidle' });
    const inlineAfterReload = await page.locator('#planner-inline-chat-log').innerText();
    assert.equal(inlineAfterReload.includes('Đà Lạt'), false, 'Isolation must hold after page reload');
    assert.match(inlineAfterReload, /Ngày 2/i);

    // ── BONUS CHECK (Requirement A): Switching trips from Hanoi -> Hue uses distinct context/history ──
    await page.goto(`${base}/planner.html?id=${hanoiTripId}`, { waitUntil: 'networkidle' });
    const hanoiInlineText = await page.locator('#planner-inline-chat-log').innerText();
    assert.equal(await page.locator('#planner-inline-chat-log [data-role="user"]').count(), 0, 'Hanoi trip must start with 0 user messages (no Hue history)');
    assert.equal(hanoiInlineText.includes('Mắt Biếc'), false, 'Hanoi trip must NOT inherit Hue planner chat history');
    assert.match(await page.locator('#planner-inline-chat-scope').innerText(), /Hà Nội/i);

    // Switch back to Hue trip -> immediately sees Hue itinerary & Hue planner chat again
    await page.goto(`${base}/planner.html?id=${hueTripId}`, { waitUntil: 'networkidle' });
    assert.match(await page.locator('#planner-inline-chat-scope').innerText(), /Huế/i);
    assert.ok((await page.locator('#planner-inline-chat-log [data-role="user"]').count()) >= 3);
    assert.match(await page.locator('#planner-inline-chat-log').innerText(), /Mắt Biếc/i);

    // ── SCENARIO D.6: Simulated API error during revision -> clear error, old itinerary intact, NO "đã cập nhật" ──
    await page.locator('#planner-day-tabs button', { hasText: 'Tất cả' }).click();
    const daysSnapshotBeforeErr = await page.locator('#planner-days').innerText();
    failNextReviseApi = true;
    const [d6r] = await Promise.all([
      page.waitForResponse(r => /\/api\/(?:v1\/)?chat/.test(r.url()) && r.request().method() === 'POST'),
      (async () => {
        await inlineInput.fill('Đổi chiều ngày 2 sang điểm trong nhà');
        await page.click('#planner-inline-chat-send');
      })(),
    ]);
    failNextReviseApi = false;
    assert.equal(d6r.status(), 503);
    await page.waitForTimeout(250);
    const statusEl = page.locator('#planner-inline-chat-status');
    const errMsg = await statusEl.innerText();
    assert.ok(errMsg.length > 5, 'Error message must be displayed clearly');
    assert.notEqual(await statusEl.getAttribute('data-error'), null);
    assert.doesNotMatch(errMsg, /đã cập nhật|thành công|đã áp dụng/i, 'Must NOT show success message on API failure');
    assert.equal(await page.locator('#planner-days').innerText(), daysSnapshotBeforeErr, 'Old itinerary must remain completely intact');

    // D.6b: Also simulate DB/server save error when clicking Áp dụng -> reverts itinerary, clear error, NO "đã cập nhật"
    const [d6RevOk] = await Promise.all([
      page.waitForResponse(r => /\/api\/(?:v1\/)?chat/.test(r.url()) && r.request().method() === 'POST'),
      (async () => {
        await inlineInput.fill('Đổi chiều ngày 2 sang điểm trong nhà');
        await page.click('#planner-inline-chat-send');
      })(),
    ]);
    assert.equal(d6RevOk.status(), 200);
    await page.locator('#planner-inline-chat-proposal').waitFor({ state: 'visible' });

    failNextTripUpdate = true;
    const [d6PutErr] = await Promise.all([
      page.waitForResponse(r => r.url().includes(`/trips/${hueTripId}`) && r.request().method() === 'PUT'),
      page.locator('#planner-inline-chat-proposal button', { hasText: 'Áp dụng' }).click(),
    ]);
    failNextTripUpdate = false;
    assert.equal(d6PutErr.status(), 500);
    await page.waitForTimeout(300);
    const putErrText = await statusEl.innerText();
    assert.notEqual(await statusEl.getAttribute('data-error'), null);
    assert.doesNotMatch(putErrText, /đã cập nhật|thành công/i);
    assert.match(putErrText, /chưa lưu được|giữ nguyên/i);
    assert.equal(await page.locator('#planner-days').innerText(), daysSnapshotBeforeErr, 'Failed save must revert to old itinerary');
  } finally {
    if (browser) await browser.close().catch(() => {});
    globalThis.fetch = prevFetch;
    if (server) await new Promise(r => server.close(r));
    dbModule.close();
    if (prevDbPath === undefined) delete process.env.TRAVEL_TRIP_DB_PATH;
    else process.env.TRAVEL_TRIP_DB_PATH = prevDbPath;
    if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevKey;
    fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
  }
});
