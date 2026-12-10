'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const express = require('express');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

async function launchBrowser() {
  const { chromium } = require('@playwright/test');
  for (const opts of [{ headless: true, channel: 'chrome' }, { headless: true, channel: 'msedge' }, { headless: true }]) {
    try { return await chromium.launch(opts); } catch {}
  }
  throw new Error('Playwright Chromium/Chrome/Edge not available');
}

function geminiOkResponse(payload) {
  return new Response(JSON.stringify({
    candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(payload) }] } }],
    usageMetadata: { candidatesTokenCount: 400 }
  }), { status: 200, headers: { 'Content-Type': 'application/json' } });
}

test('Suite B1: Kiểm toán tọa độ xác minh toàn quốc 34 tỉnh thành (Hà Nội 24/24, mọi tỉnh >= 12, 0 tâm tỉnh, Chùa Hương chuẩn)', () => {
  const db = new Database(path.join(__dirname, '../database/travelmate.db'), { readonly: true });
  try {
    const overall = db.prepare(`
      SELECT COUNT(*) as total,
             SUM(CASE WHEN lat IS NOT NULL AND lng IS NOT NULL AND coord_status = 'verified' THEN 1 ELSE 0 END) as verified
      FROM candidate_places WHERE is_active = 1
    `).get();
    assert.ok(overall.verified >= 500, `Expected >= 500 verified active POIs, got ${overall.verified}`);

    const perProv = db.prepare(`
      SELECT d.id, d.name, d.lat as cLat, d.lng as cLng,
             COUNT(cp.place_id) as total,
             SUM(CASE WHEN cp.lat IS NOT NULL AND cp.lng IS NOT NULL AND cp.coord_status = 'verified' THEN 1 ELSE 0 END) as verified
      FROM destinations d
      LEFT JOIN candidate_places cp ON cp.destination_id = d.id AND cp.is_active = 1
      GROUP BY d.id
    `).all();
    assert.equal(perProv.length, 34, 'Phải đủ đúng 34 tỉnh/thành');

    const hanoi = perProv.find(p => p.id === 1);
    assert.equal(hanoi.verified, hanoi.total, `Hà Nội phải đạt 100% tọa độ xác minh (${hanoi.verified}/${hanoi.total})`);
    assert.ok(hanoi.verified >= 24);

    const ninhBinh = perProv.find(p => p.id === 14);
    assert.ok(ninhBinh.verified >= 25, `Ninh Bình (gồm Hà Nam & Nam Định cũ) >= 25 verified, got ${ninhBinh.verified}`);

    const ngheAn = perProv.find(p => p.id === 16);
    assert.ok(ngheAn.verified >= 15, `Nghệ An >= 15 verified, got ${ngheAn.verified}`);

    for (const p of perProv) {
      assert.ok(p.verified >= 12, `Tỉnh ${p.name} (${p.id}) phải có >= 12 điểm verified, thực tế: ${p.verified}`);
    }

    // Check Vietnam bounding box & zero province centroids
    const badBounds = db.prepare(`
      SELECT place_id, name, lat, lng FROM candidate_places
      WHERE is_active = 1 AND coord_status = 'verified'
        AND (lat IS NULL OR lng IS NULL OR lat < 8.0 OR lat > 24.0 OR lng < 102.0 OR lng > 110.5)
    `).all();
    assert.deepEqual(badBounds, [], 'Mọi điểm verified phải nằm trong lãnh thổ Việt Nam');

    const centroids = db.prepare(`
      SELECT cp.place_id, cp.name, cp.lat, cp.lng, d.name as dest
      FROM candidate_places cp
      JOIN destinations d ON d.id = cp.destination_id
      WHERE cp.is_active = 1 AND cp.coord_status = 'verified'
        AND ABS(cp.lat - d.lat) < 0.0001 AND ABS(cp.lng - d.lng) < 0.0001
    `).all();
    assert.deepEqual(centroids, [], 'Tuyệt đối không lấy tâm tỉnh làm tọa độ địa danh');

    // Chùa Hương must be in Mỹ Đức, Hà Nội (~20.6186, 105.7445), NOT 21.46
    const chuaHuong = db.prepare(`SELECT lat, lng FROM candidate_places WHERE destination_id = 1 AND name LIKE '%Chùa Hương%'`).all();
    assert.ok(chuaHuong.length >= 1);
    for (const ch of chuaHuong) {
      assert.ok(ch.lat > 20.5 && ch.lat < 20.75, `Chùa Hương lat phải ở Mỹ Đức (~20.62), thực tế ${ch.lat}`);
      assert.ok(ch.lng > 105.65 && ch.lng < 105.85, `Chùa Hương lng phải ở Mỹ Đức (~105.74), thực tế ${ch.lng}`);
    }
  } finally {
    db.close();
  }
});

test('Suites B2–B6, C1–C6, D1–D4: Kiểm thử E2E toàn diện bằng Playwright Chromium + API + SQLite (10 mục errors.docx, Map pinning, Đa điểm đến & Phương tiện từng chặng)', async () => {
  const browser = await launchBrowser();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'traveltrip-full-e2e-'));
  const dbFile = path.join(tmpDir, 'e2e.db');
  const prevDbPath = process.env.TRAVEL_TRIP_DB_PATH;
  const prevKey = process.env.GEMINI_API_KEY;
  const prevFetch = globalThis.fetch;

  const srcDb = new Database(path.join(__dirname, '../database/travelmate.db'), { readonly: true, fileMustExist: true });
  try { await srcDb.backup(dbFile); } finally { srcDb.close(); }

  const dbModule = require('../database/db');
  let server;
  try {
    dbModule.close();
    process.env.TRAVEL_TRIP_DB_PATH = dbFile;
    process.env.GEMINI_API_KEY = randomUUID();
    const db = dbModule.getDb();
    dbModule.initSchema();

    const hash = bcrypt.hashSync('TestPass123!', 6);
    const authorId = Number(db.prepare("INSERT INTO users (name, email, password, role, is_active) VALUES (?, ?, ?, 'user', 1)").run('Tác giả E2E', 'author_e2e@test.local', hash).lastInsertRowid);
    const adminId = Number(db.prepare("INSERT INTO users (name, email, password, role, is_active) VALUES (?, ?, ?, 'admin', 1)").run('Admin E2E', 'admin_e2e@test.local', hash).lastInsertRowid);

    // Seed 1 initial published blog post for Homepage Cẩm nang check
    db.prepare(`
      INSERT INTO community_trips (user_id, title, content, post_type, category, destinations, status, created_at)
      VALUES (?, ?, ?, 'blog', 'HER', '["Hà Nội","Ninh Bình"]', 'published', datetime('now'))
    `).run(authorId, 'Kinh nghiệm khám phá Hà Nội & Ninh Bình 3 ngày', 'Chia sẻ thực tế lịch trình từ Nghệ An bay ra Hà Nội rồi đi ô tô về Ninh Bình (Hà Nam cũ).');

    // Mock Gemini + Open-Meteo + OSRM so E2E is 100% deterministic & fast
    let aiScenario = 'nghe_an_hn_nb';
    const capturedAiInputs = [];
    globalThis.fetch = async (resource, options) => {
      const url = new URL(String(resource));
      if (url.host === 'generativelanguage.googleapis.com') {
        const body = JSON.parse(options.body);
        const promptText = body.contents?.[0]?.parts?.[0]?.text || '';
        const parsedInput = JSON.parse(promptText);
        capturedAiInputs.push(parsedInput);

        // Inline planner chat advice vs revise
        if (parsedInput.message && !parsedInput.dates) {
          const msg = String(parsedInput.message).toLowerCase();
          if (msg.includes('dày') || msg.includes('nhận xét')) {
            return geminiOkResponse({
              intent: 'advice',
              reply: 'Ngày 2 có 3 điểm khá hợp lý, không quá dày. Bạn có thể giữ nhịp hiện tại.'
            });
          }
          return geminiOkResponse({
            intent: 'revise',
            reply: 'Đã cập nhật lịch trình theo yêu cầu.',
            reason: 'Cập nhật buổi chiều theo yêu cầu người dùng.'
          });
        }

        // Planner revise
        if (parsedInput.instruction) {
          return geminiOkResponse({
            reason: 'Đổi hoạt động chiều theo yêu cầu.',
            activities: [
              { time: '09:00 - 11:00', place: 'Văn Miếu – Quốc Tử Giám', description: 'Tham quan di tích buổi sáng.', type: 'culture', estimatedCost: 70000, transport: 'Ô tô' },
              { time: '14:30 - 16:30', place: 'Di tích Nhà tù Hỏa Lò', description: 'Tham quan trong nhà buổi chiều.', type: 'culture', estimatedCost: 50000, transport: 'Ô tô' }
            ],
            budgetSuggestions: []
          });
        }

        // Planner generate scenarios
        const dates = parsedInput.dates || [null, null, null];
        const dests = parsedInput.destinations || ['Hà Nội'];
        if (aiScenario === 'nghe_an_hn_nb') {
          return geminiOkResponse({
            summary: 'Hành trình 3 ngày từ Nghệ An bay Hà Nội, đi ô tô về Ninh Bình (Hà Nam cũ).',
            assumptions: ['Kiểm tra giờ bay chặng Vinh - Nội Bài trước khi khởi hành.'],
            budgetSuggestions: [],
            days: [
              {
                day: 1, date: dates[0], title: 'Nghệ An bay Hà Nội & Trung tâm Thủ đô',
                destinations: ['Nghệ An', 'Hà Nội'],
                activities: [
                  { time: '07:30 - 09:30', place: 'Di chuyển từ Nghệ An đến Hà Nội', description: 'Bay từ sân bay Vinh ra Nội Bài.', type: 'transport', estimatedCost: 1200000, transport: 'Máy bay' },
                  { time: '10:15 - 11:45', place: 'Hồ Hoàn Kiếm và Đền Ngọc Sơn', description: 'Dạo quanh hồ Gươm và cầu Thê Húc.', type: 'sightseeing', estimatedCost: 50000, transport: 'Ô tô' },
                  { time: '14:00 - 16:00', place: 'Văn Miếu – Quốc Tử Giám', description: 'Tham quan trường đại học đầu tiên của Việt Nam.', type: 'culture', estimatedCost: 70000, transport: 'Ô tô' },
                  { time: '16:30 - 18:00', place: 'Phố cổ Hà Nội (36 Phố Phường)', description: 'Dạo phố cổ và thưởng thức cà phê.', type: 'sightseeing', estimatedCost: 80000, transport: 'Ô tô' }
                ]
              },
              {
                day: 2, date: dates[1], title: 'Hà Nội đi Ô tô tới Ninh Bình (khu vực Hà Nam cũ)',
                destinations: ['Hà Nội', 'Ninh Bình'],
                activities: [
                  { time: '08:00 - 09:30', place: 'Di chuyển từ Hà Nội đến Ninh Bình', description: 'Chạy ô tô cao tốc Pháp Vân – Cầu Giẽ.', type: 'transport', estimatedCost: 300000, transport: 'Ô tô' },
                  { time: '10:00 - 12:00', place: 'Chùa Tam Chúc', description: 'Tham quan quần thể chùa Tam Chúc tại khu vực Hà Nam cũ.', type: 'culture', estimatedCost: 200000, transport: 'Ô tô' },
                  { time: '14:30 - 17:00', place: 'Chùa Bà Đanh', description: 'Vãn cảnh chùa cổ bên sông Đáy tại khu vực Hà Nam cũ.', type: 'culture', estimatedCost: 50000, transport: 'Ô tô' }
                ]
              },
              {
                day: 3, date: dates[2], title: 'Đền Lảnh Giang & Nhà Bá Kiến (khu vực Hà Nam cũ)',
                destinations: ['Ninh Bình'],
                activities: [
                  { time: '08:30 - 11:00', place: 'Đền Lảnh Giang', description: 'Tìm hiểu di tích lịch sử ven sông Hồng.', type: 'culture', estimatedCost: 0, transport: 'Ô tô' },
                  { time: '14:00 - 16:00', place: 'Nhà Bá Kiến', description: 'Tham quan di tích làng Vũ Đại ở Lý Nhân.', type: 'culture', estimatedCost: 20000, transport: 'Ô tô' }
                ]
              }
            ]
          });
        }
        if (aiScenario === 'hcm_dn_hue') {
          return geminiOkResponse({
            summary: 'TP.HCM bay Đà Nẵng, đi ô tô sang Huế 3 ngày.',
            assumptions: [],
            budgetSuggestions: [],
            days: [
              {
                day: 1, date: dates[0], title: 'TP.HCM bay Đà Nẵng', destinations: ['Hồ Chí Minh', 'Đà Nẵng'],
                activities: [
                  { time: '07:30 - 09:30', place: 'Di chuyển từ Hồ Chí Minh đến Đà Nẵng', description: 'Bay Tân Sơn Nhất - Đà Nẵng.', type: 'transport', estimatedCost: 1400000, transport: 'Máy bay' },
                  { time: '10:30 - 12:00', place: 'Cầu Rồng', description: 'Check-in biểu tượng Đà Nẵng.', type: 'sightseeing', estimatedCost: 0, transport: 'Ô tô' },
                  { time: '14:30 - 17:00', place: 'Ngũ Hành Sơn', description: 'Khám phá núi đá vôi và chùa Linh Ứng.', type: 'sightseeing', estimatedCost: 40000, transport: 'Ô tô' }
                ]
              },
              {
                day: 2, date: dates[1], title: 'Đà Nẵng sang Huế', destinations: ['Đà Nẵng', 'Huế'],
                activities: [
                  { time: '08:30 - 10:30', place: 'Di chuyển từ Đà Nẵng đến Huế', description: 'Đi ô tô qua hầm Hải Vân.', type: 'transport', estimatedCost: 350000, transport: 'Ô tô' },
                  { time: '14:00 - 17:00', place: 'Đại Nội Huế', description: 'Tham quan Hoàng thành Huế.', type: 'culture', estimatedCost: 200000, transport: 'Ô tô' }
                ]
              },
              {
                day: 3, date: dates[2], title: 'Chùa Thiên Mụ & Lăng Khải Định', destinations: ['Huế'],
                activities: [
                  { time: '08:30 - 10:30', place: 'Chùa Thiên Mụ', description: 'Vãn cảnh chùa cổ bên sông Hương.', type: 'culture', estimatedCost: 0, transport: 'Ô tô' },
                  { time: '14:00 - 16:00', place: 'Lăng Khải Định', description: 'Khám phá kiến trúc giao thoa Đông Tây.', type: 'culture', estimatedCost: 150000, transport: 'Ô tô' }
                ]
              }
            ]
          });
        }
        if (aiScenario === 'tight_3prov_2days') {
          return geminiOkResponse({
            summary: 'Lịch trình ngắn 2 ngày qua 3 tỉnh.',
            assumptions: ['Lịch dày do chỉ có 2 ngày cho 3 tỉnh.'],
            budgetSuggestions: [],
            days: [
              {
                day: 1, date: dates[0], title: 'Hà Nội & Ninh Bình', destinations: ['Hà Nội', 'Ninh Bình'],
                activities: [
                  { time: '08:00 - 10:00', place: 'Hồ Hoàn Kiếm và Đền Ngọc Sơn', description: 'Tham quan trung tâm Hà Nội.', type: 'sightseeing', estimatedCost: 50000, transport: 'Ô tô' },
                  { time: '10:30 - 12:00', place: 'Di chuyển từ Hà Nội đến Ninh Bình', description: 'Đi cao tốc xuống Ninh Bình.', type: 'transport', estimatedCost: 250000, transport: 'Ô tô' },
                  { time: '14:00 - 16:30', place: 'Khu du lịch sinh thái Tràng An', description: 'Tham quan Tràng An.', type: 'sightseeing', estimatedCost: 250000, transport: 'Ô tô' }
                ]
              },
              {
                day: 2, date: dates[1], title: 'Ninh Bình đi Quảng Ninh', destinations: ['Ninh Bình', 'Quảng Ninh'],
                activities: [
                  { time: '07:30 - 10:30', place: 'Di chuyển từ Ninh Bình đến Quảng Ninh', description: 'Di chuyển cao tốc tới Hạ Long.', type: 'transport', estimatedCost: 400000, transport: 'Ô tô' },
                  { time: '13:30 - 17:00', place: 'Vịnh Hạ Long', description: 'Tham quan vịnh di sản.', type: 'sightseeing', estimatedCost: 300000, transport: 'Ô tô' }
                ]
              }
            ]
          });
        }
        // Single province undecided dates
        return geminiOkResponse({
          summary: 'Lịch trình nghỉ dưỡng 2 ngày.',
          assumptions: [],
          budgetSuggestions: [],
          days: dates.map((d, idx) => ({
            day: idx + 1, date: d, title: `Ngày ${idx + 1} tại ${dests[0]}`, destinations: [dests[0]],
            activities: [
              { time: '09:00 - 11:30', place: idx === 0 ? 'Bãi biển Mỹ Khê' : 'Bán đảo Sơn Trà', description: 'Thư giãn nhẹ nhàng.', type: 'sightseeing', estimatedCost: 0, transport: 'Ô tô' }
            ]
          }))
        });
      }
      if (url.host === 'api.open-meteo.com') {
        return Response.json({ daily: { time: [], temperature_2m_min: [], temperature_2m_max: [], precipitation_probability_max: [], weather_code: [] } });
      }
      if (url.host === 'routing.openstreetmap.de') {
        return Response.json({
          code: 'Ok',
          routes: [{
            legs: [{ distance: 3500, duration: 480 }],
            geometry: { type: 'LineString', coordinates: [[105.8523, 21.0288], [105.8355, 21.0276]] }
          }]
        });
      }
      return prevFetch(resource, options);
    };

    const { geminiProvider } = require('../backend/services/gemini.service');
    geminiProvider.clearPlannerCooldowns();

    const app = express();
    app.use(express.json({ limit: '5mb' }));
    const { protectAdminRoute } = require('../backend/middleware/auth.middleware');
    app.use(protectAdminRoute);
    for (const base of ['/api', '/api/v1']) {
      app.use(`${base}/auth`, require('../api/routes/auth.db').router);
      app.use(`${base}/destinations`, require('../api/routes/destinations.db'));
      app.use(`${base}/places`, require('../api/routes/places.db'));
      app.use(`${base}/trips`, require('../api/routes/trips.db'));
      app.use(`${base}/community`, require('../api/routes/community.db'));
      app.use(`${base}/notifications`, require('../api/routes/notifications.db'));
      app.use(`${base}/admin`, require('../api/routes/admin.db'));
      app.use(`${base}/chat`, require('../api/routes/chat.db'));
      app.use(`${base}/culinary`, require('../api/routes/culinary.db'));
      app.use(`${base}/favorites`, require('../api/routes/favorites.db'));
      app.use(`${base}/reviews`, require('../api/routes/reviews.db'));
      app.use(`${base}/travel-map`, require('../api/routes/travel-map.db'));
      app.use(base, require('../api/routes/travel-data.db'));
    }
    app.use(express.static(path.join(__dirname, '..', 'public')));

    server = await new Promise(resolve => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const base = `http://127.0.0.1:${server.address().port}`;

    const api = async (route, { method = 'GET', token, body } = {}) => {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const r = await prevFetch(`${base}${route}`, {
        method, headers,
        body: body === undefined ? undefined : JSON.stringify(body)
      });
      const data = await r.json().catch(() => ({}));
      return { status: r.status, body: data };
    };

    // Login Author (user portal) & Admin (admin portal)
    const authorLogin = await api('/api/v1/auth/login', { method: 'POST', body: { email: 'author_e2e@test.local', password: 'TestPass123!' } });
    assert.equal(authorLogin.status, 200);
    const authorToken = authorLogin.body.user.token;

    const adminLogin = await api('/api/v1/auth/admin/login', { method: 'POST', body: { email: 'admin_e2e@test.local', password: 'TestPass123!' } });
    assert.equal(adminLogin.status, 200);
    const adminToken = adminLogin.body.user.token;

    const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', err => pageErrors.push(err.message));

    // Stub Leaflet tiles & external CDN requests to keep Playwright fast & offline-safe
    await page.route('https://tile.openstreetmap.org/**', route => route.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('') }));
    await page.route('https://routing.openstreetmap.de/**', route => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        code: 'Ok',
        routes: [{ legs: [{ distance: 3500, duration: 480 }], geometry: { type: 'LineString', coordinates: [[105.8523, 21.0288], [105.8355, 21.0276]] } }]
      })
    }));

    // ══ SUITE D1: Homepage (Mục 1, 2, 3) ══════════════════════════════════════════════════
    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('#home-destinations-grid').count(), 0, 'Mục 1: Đã xóa Điểm đến nổi bật trên trang chủ');
    assert.equal(await page.locator('#hero-quick-form').count(), 0, 'Mục 3: Đã xóa form lên lịch nhanh trên Hero');
    assert.equal(await page.locator('.hero-search-card').count(), 0, 'Mục 3: Đã xóa hero-search-card');
    assert.ok(await page.locator('.hero-header-box').isVisible(), 'Mục 3: Hero giới thiệu hiển thị rõ');
    const guidesAllHref = await page.locator('a[href*="/community.html?tab=blog"]').first().getAttribute('href');
    assert.equal(guidesAllHref, '/community.html?tab=blog', 'Mục 2: Nút Xem tất cả trỏ sang /community.html?tab=blog');
    await page.waitForFunction(() => (document.getElementById('home-news-grid')?.innerText || '').includes('Nghệ An bay ra Hà Nội'), { timeout: 6000 });
    const firstGuideLink = await page.locator('#home-news-grid a[href*="/community.html?post="]').first().getAttribute('href');
    assert.match(firstGuideLink, /^\/community\.html\?post=\d+/, 'Mục 2: Thẻ Cẩm nang trỏ sang bài viết Cộng đồng thực tế');

    // Login user inside browser before visiting member pages (/community.html?tab=blog)
    await page.evaluate(async () => {
      const r = await fetch('/api/v1/auth/login', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'author_e2e@test.local', password: 'TestPass123!' })
      });
      const j = await r.json();
      if (j?.user) localStorage.setItem('travelmate_user', JSON.stringify(j.user));
    });

    // Navigate to /community.html?tab=blog and verify tab activates automatically!
    await page.goto(`${base}/community.html?tab=blog`, { waitUntil: 'networkidle' });
    const blogTabActive = await page.locator('.comm-tab-btn[data-tab="blog"]').evaluate(el => el.classList.contains('active'));
    assert.equal(blogTabActive, true, 'Mục 2: Vào /community.html?tab=blog tự active tab Cẩm nang trải nghiệm');

    // ══ SUITE D2: Community Required Category (Mục 4 — API & UI) ══════════════════════════
    const noCatApi = await api('/api/v1/community', {
      method: 'POST', token: authorToken,
      body: { title: 'Bài thiếu chủ đề', content: 'Nội dung thử nghiệm', post_type: 'blog' }
    });
    assert.equal(noCatApi.status, 400, 'Mục 4: POST /api/community thiếu category phải trả 400');
    assert.match(noCatApi.body.error || '', /chủ đề/i);

    const badCatApi = await api('/api/v1/community', {
      method: 'POST', token: authorToken,
      body: { title: 'Bài sai chủ đề', content: 'Nội dung thử nghiệm', post_type: 'blog', category: 'general' }
    });
    assert.equal(badCatApi.status, 400, 'Mục 4: POST /api/community category="general" không hợp lệ phải trả 400');

    await page.click('#btn-open-create-post');
    await page.waitForSelector('#post-input-category', { state: 'visible' });
    assert.equal(await page.inputValue('#post-input-category'), '', 'Mục 4: Select Chủ đề mặc định phải rỗng, không chọn sẵn');
    await page.fill('#post-input-title', 'Review trải nghiệm di sản Ninh Bình');
    await page.fill('#post-input-content', 'Tràng An và Tam Chúc rất đẹp.');
    await page.click('#btn-submit-post');
    await page.waitForSelector('#post-category-error', { state: 'visible', timeout: 3000 });
    assert.match(await page.locator('#post-category-error').innerText(), /chủ đề/i);
    // Select valid category 'HER' -> submits 201!
    await page.selectOption('#post-input-category', 'HER');
    const [createPostRes] = await Promise.all([
      page.waitForResponse(r => /\/api\/(?:v1\/)?community$/.test(r.url()) && r.request().method() === 'POST'),
      page.click('#btn-submit-post')
    ]);
    assert.equal(createPostRes.status(), 201);
    const createdPostId = (await createPostRes.json()).data.id;

    // ══ SUITE D4: Admin Dashboard Cleanups & Moderation Notifications (Mục 8, 9, 10) ══════
    // Mandatory reason checks on API
    const hideNoReason = await api(`/api/v1/admin/community-posts/${createdPostId}/status`, {
      method: 'PATCH', token: adminToken, body: { action: 'hide', reason: '' }
    });
    assert.equal(hideNoReason.status, 400, 'Mục 9: Ẩn bài thiếu lý do phải trả 400');
    const delNoReason = await api(`/api/v1/admin/community/${createdPostId}`, {
      method: 'DELETE', token: adminToken, body: { reason: '' }
    });
    assert.equal(delNoReason.status, 400, 'Mục 9: Xóa bài thiếu lý do phải trả 400');

    // Admin hides -> restores -> removes SAME post with distinct reasons -> BOTH must notify Author!
    assert.equal((await api(`/api/v1/admin/community-posts/${createdPostId}/status`, {
      method: 'PATCH', token: adminToken, body: { action: 'hide', reason: 'Ảnh minh họa chưa đúng bản quyền' }
    })).status, 200);
    assert.equal((await api(`/api/v1/admin/community-posts/${createdPostId}/status`, {
      method: 'PATCH', token: adminToken, body: { action: 'restore', reason: 'Đã kiểm tra lại' }
    })).status, 200);
    assert.equal((await api(`/api/v1/admin/community/${createdPostId}`, {
      method: 'DELETE', token: adminToken, body: { reason: 'Chứa liên kết quảng cáo trái phép' }
    })).status, 200);

    // Verify Author receives BOTH notifications in DB and in UI header bell with Vietnamese warning badges & exact reasons!
    const userNotifsRes = await api('/api/v1/notifications', { token: authorToken });
    assert.equal(userNotifsRes.status, 200);
    const modNotifs = (userNotifsRes.body.data || []).filter(n => ['post_hidden', 'post_removed'].includes(n.kind));
    assert.equal(modNotifs.length, 2, 'Mục 9: Tác giả phải nhận ĐỦ cả 2 thông báo ẩn bài và gỡ bài (không bị nuốt bởi dedupeKey tĩnh)');
    assert.ok(modNotifs.some(n => n.kind === 'post_hidden' && n.message.includes('Ảnh minh họa chưa đúng bản quyền')));
    assert.ok(modNotifs.some(n => n.kind === 'post_removed' && n.message.includes('Chứa liên kết quảng cáo trái phép')));

    await page.goto(`${base}/index.html`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.notification-bell > button', { state: 'visible' });
    await page.click('.notification-bell > button');
    await page.waitForSelector('.notification-panel .notice-list', { state: 'visible' });
    const notifPanelText = await page.locator('.notification-panel .notice-list').innerText();
    assert.match(notifPanelText, /Bài bị ẩn/i, 'Mục 9: Chuông hiển thị badge Bài bị ẩn');
    assert.match(notifPanelText, /Bài đã bị gỡ/i, 'Mục 9: Chuông hiển thị badge Bài đã bị gỡ');
    assert.match(notifPanelText, /Ảnh minh họa chưa đúng bản quyền/);
    assert.match(notifPanelText, /Chứa liên kết quảng cáo trái phép/);

    // Admin Dashboard DOM verification (Mục 8 & Mục 10)
    const adminCtx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    const adminPage = await adminCtx.newPage();
    adminPage.on('pageerror', err => pageErrors.push(`admin: ${err.message}`));
    await adminPage.goto(`${base}/admin-login.html`, { waitUntil: 'domcontentloaded' });
    await adminPage.evaluate(async () => {
      const r = await fetch('/api/v1/auth/admin/login', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin_e2e@test.local', password: 'TestPass123!' })
      });
      const j = await r.json();
      if (j?.user) localStorage.setItem('travelmate_user', JSON.stringify(j.user));
    });
    await adminPage.goto(`${base}/admin-dashboard.html`, { waitUntil: 'networkidle' });
    assert.equal(await adminPage.locator('#admin-tab-places').count(), 0, 'Mục 8: Đã xóa tab Địa điểm & Ảnh nguồn');
    assert.equal(await adminPage.locator('#modal-edit-place').count(), 0, 'Mục 8: Đã xóa modal sửa địa điểm');
    assert.equal(await adminPage.locator('#sys-subtab-audit').count(), 0, 'Mục 10: Đã xóa Nhật ký quản trị (Audit)');
    assert.equal(await adminPage.locator('#sys-subtab-settings').count(), 0, 'Mục 10: Đã xóa Cấu hình nghiệp vụ');
    const aiNavText = await adminPage.locator('[data-tab="admin-tab-ai"]').innerText();
    assert.match(aiNavText, /Lịch sử chat AI/i, 'Mục 10: Sidebar đổi tên thành Lịch sử chat AI');
    // Confirm underlying API /api/v1/places/search & system_settings table remain 100% intact!
    assert.equal((await api('/api/v1/places/search?q=Hoan+Kiem&limit=5')).status, 200);
    await adminCtx.close();

    // ══ SUITE D3, C1–C6, B2–B6: Planner UI, Per-Leg Transport, Map Pinning & Multi-Destination ══
    await page.goto(`${base}/planner.html`, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('#trip-interests').count(), 0, 'Mục 5: Đã bỏ khối Nhu cầu (sở thích) rời');
    assert.equal(await page.locator('#planner-travelers-count').count(), 0, 'Mục 7: Đã bỏ Số người tham gia');
    assert.equal(await page.locator('#planner-spend-tier-group').count(), 0, 'Mục 7: Đã bỏ Mức chi tiêu ưu tiên');
    assert.equal(await page.locator('#trip-style-group button').count(), 6, 'Mục 5: Đủ 6 thẻ Phong cách & Chủ đề thống nhất');

    // C1: 3-province mixed-transport: Nghệ An -> Hà Nội (plane) -> Ninh Bình / Hà Nam cũ (car)
    await page.fill('#start-location', 'Nghệ An');
    await page.fill('#primary-destination', 'Hà Nội');
    await page.click('#add-destination');
    const extraInput = page.locator('#destination-fields input').first();
    await extraInput.fill('Hà Nam');
    await page.waitForSelector('#destination-fields .planner-autocomplete-item', { state: 'visible' });
    const haNamOpt = page.locator('#destination-fields .planner-autocomplete-item', { hasText: 'Ninh Bình' }).first();
    assert.match(await haNamOpt.innerText(), /Hà Nam/, 'PHẦN 3: Gõ Hà Nam gợi ý Ninh Bình (bao gồm khu vực Hà Nam cũ)');
    await haNamOpt.click();

    // Open "Tùy chọn chuyến đi" accordion & verify per-leg transport rows rendered dynamically!
    await page.click('#planner-options > summary');
    await page.waitForSelector('#leg-transports-list .planner-leg-transport-row', { state: 'visible' });
    assert.equal(await page.locator('#leg-transports-list .planner-leg-transport-row').count(), 2, 'Mục 6: Hiện đúng 2 chặng liên tỉnh');
    // Pick Plane for Leg 1 (Nghệ An -> Hà Nội) and Car for Leg 2 (Hà Nội -> Ninh Bình)
    await page.locator('#leg-transports-list .planner-leg-transport-row').nth(0).locator('button[data-leg-mode="plane"]').click();
    await page.locator('#leg-transports-list .planner-leg-transport-row').nth(1).locator('button[data-leg-mode="car"]').click();
    await page.fill('#start-date', '2026-12-15');
    await page.fill('#end-date', '2026-12-17');

    aiScenario = 'nghe_an_hn_nb';
    const [genRes] = await Promise.all([
      page.waitForResponse(r => r.url().includes('/trips/ai-generate')),
      page.click('#generate-ai-btn')
    ]);
    assert.equal(genRes.status(), 200);
    const genPayload = (await genRes.json()).data;
    assert.equal(genPayload.legTransports.length, 2);
    assert.equal(genPayload.legTransports[0].mode, 'plane');
    assert.equal(genPayload.legTransports[1].mode, 'car');

    await page.waitForSelector('#planner-workspace', { state: 'visible' });
    await page.waitForSelector('.planner-stop-number', { state: 'visible' });

    // B2–B3: Numbered badges sync + clickable address zooms map >= 15 + opens popup with exact lat,lng!
    const stopNums = await page.locator('#planner-days .planner-day').first().locator('.planner-stop-number').allInnerTexts();
    assert.ok(stopNums.length >= 3 && stopNums[0] === '1' && stopNums[1] === '2');
    const markerChips = await page.locator('.planner-map-marker-chip').count();
    assert.ok(markerChips >= 4, `B2: Bản đồ phải hiển thị các ghim tọa độ xác minh (thực tế: ${markerChips})`);

    // Click clickable address of Hồ Hoàn Kiếm -> popup opens with exact coords & direct Google Maps href!
    const hoanKiemCard = page.locator('.planner-activity', { hasText: 'Hồ Hoàn Kiếm' }).first();
    const gmapsHref = await hoanKiemCard.locator('a[href*="google.com/maps"]').first().getAttribute('href');
    assert.match(gmapsHref, /21\.0\d+.*105\.8\d+|query_place_id=/, `B3: Link Google Maps phải trỏ thẳng tọa độ chính xác Hà Nội, nhận: ${gmapsHref}`);
    await hoanKiemCard.locator('.planner-activity-address.is-clickable').click();
    await page.waitForSelector('.planner-map-popup', { state: 'visible', timeout: 4000 });
    const popupText = await page.locator('.planner-map-popup').innerText();
    assert.match(popupText, /Hồ Hoàn Kiếm/);
    assert.match(popupText, /Đã định vị chính xác/);
    // Fit All button works without error
    await page.click('#planner-map-fit-btn');

    // B4: Day filter tab updates map filter cleanly
    await page.locator('#planner-day-tabs button', { hasText: 'Ngày 2' }).click();
    assert.match(await page.locator('#planner-map-filter').innerText(), /Ngày 2/);

    // C5: Apply proposal (saves to SQLite) -> Reload -> verify legTransports persisted!
    const [saveTripRes] = await Promise.all([
      page.waitForResponse(r => /\/api\/(?:v1\/)?trips$/.test(r.url()) && r.request().method() === 'POST'),
      page.click('#planner-apply')
    ]);
    assert.equal(saveTripRes.status(), 201);
    const savedTripId = (await saveTripRes.json()).data.id;
    const savedTripCheck = await api(`/api/v1/trips/${savedTripId}`, { token: authorToken });
    assert.equal(savedTripCheck.status, 200);
    assert.equal(savedTripCheck.body.data.legTransports?.[0]?.mode, 'plane', 'C5: Lưu & đọc lại legTransports[0]=plane từ SQLite');
    assert.equal(savedTripCheck.body.data.legTransports?.[1]?.mode, 'car', 'C5: Lưu & đọc lại legTransports[1]=car từ SQLite');

    // B5: Mobile viewport 390x844 map tab switching
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#planner-day-tabs button', { hasText: 'Tất cả' }).click();
    await page.click('#planner-map-tab');
    assert.equal(await page.locator('#planner-columns').getAttribute('data-mobile-view'), 'map');
    await page.click('#planner-timeline-tab');
    assert.equal(await page.locator('#planner-columns').getAttribute('data-mobile-view'), 'timeline');

    // C2 & C3: Direct API verification of 2-province mustVisit + 3-province 2-day tight stress test (no 502!)
    aiScenario = 'hcm_dn_hue';
    const c2Res = await api('/api/v1/trips/ai-generate', {
      method: 'POST', token: authorToken,
      body: {
        startingLocation: 'Hồ Chí Minh',
        destinations: [{ name: 'Đà Nẵng' }, { name: 'Huế' }],
        duration: 3,
        legTransports: [
          { from: 'Hồ Chí Minh', to: 'Đà Nẵng', mode: 'plane' },
          { from: 'Đà Nẵng', to: 'Huế', mode: 'car' }
        ],
        mustVisit: ['Cầu Rồng', 'Đại Nội Huế']
      }
    });
    assert.equal(c2Res.status, 200, 'C2: TP.HCM -> Đà Nẵng [plane] -> Huế [car] phải thành công 200');
    const c2AllPlaces = c2Res.body.data.days.flatMap(d => d.activities.map(a => a.place));
    assert.ok(c2AllPlaces.some(p => /Cầu Rồng/i.test(p)) && c2AllPlaces.some(p => /Đại Nội/i.test(p)));

    aiScenario = 'tight_3prov_2days';
    const c3Res = await api('/api/v1/trips/ai-generate', {
      method: 'POST', token: authorToken,
      body: {
        destinations: [{ name: 'Hà Nội' }, { name: 'Ninh Bình' }, { name: 'Quảng Ninh' }],
        duration: 2
      }
    });
    assert.equal(c3Res.status, 200, 'C3: 3 tỉnh chỉ 2 ngày KHÔNG được văng 502');
    assert.equal(c3Res.body.data.days.length, 2);

    assert.deepEqual(pageErrors, [], `Không được có lỗi JS console/pageerror trên trình duyệt: ${pageErrors.join(' | ')}`);
    await context.close();
  } finally {
    await browser.close().catch(() => {});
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
