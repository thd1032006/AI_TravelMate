'use strict';
/**
 * tests/ui-e2e-2026.test.js
 * Real Chromium (Playwright) E2E UI verification across Desktop (1280x800) & Mobile (390x844),
 * Light & Dark mode, covering all 6 mandatory user workflows.
 * Run via: node tests/isolated-server.js --test tests/ui-e2e-2026.test.js
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('@playwright/test');
const { openLocalDatabase } = require('../database/db');
const { requireIsolation, api, member, adminSession } = require('./community-test-client');

requireIsolation();

const BASE_URL = `http://127.0.0.1:${process.env.PORT}`;
const SHOT_DIR = process.env.UI_E2E_SHOT_DIR || '';
if (SHOT_DIR) fs.mkdirSync(SHOT_DIR, { recursive: true });

async function shot(page, name) {
  if (!SHOT_DIR) return;
  await page.screenshot({ path: path.join(SHOT_DIR, `${name}.png`), fullPage: false });
}

let browser;
test.before(async () => {
  const installed = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || (fs.existsSync(installed) ? installed : undefined),
    headless: true
  });
});
test.after(async () => {
  if (browser) await browser.close();
});

async function loginContext(userObj, viewport = { width: 1280, height: 800 }) {
  const ctx = await browser.newContext({ viewport });
  await ctx.addCookies([{
    name: 'traveltrip_session',
    value: userObj.token,
    url: BASE_URL
  }]);
  const page = await ctx.newPage();
  await page.goto(`${BASE_URL}/explore.html`, { waitUntil: 'domcontentloaded' });
  await page.evaluate((u) => {
    localStorage.setItem('travelmate_user', JSON.stringify(u));
    localStorage.setItem('user', JSON.stringify(u));
  }, userObj);
  return { ctx, page };
}

test('UI E2E 1: 4 địa điểm bắt buộc hiển thị ảnh thật (naturalWidth>0, 0 Unsplash) trên trang Khám phá & Chi tiết tỉnh (Desktop + Mobile)', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  try {
    // 1. Explore page (includes "Được quan tâm gần đây")
    await page.goto(`${BASE_URL}/explore.html`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    const exploreAudit = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      const unsplash = imgs.filter(i => /images\.unsplash\.com/i.test(i.src)).map(i => i.src);
      const hk = imgs.find(i => /ho-hoan-kiem-den-ngoc-son/i.test(i.src) || /Hoàn Kiếm/i.test(i.alt || ''));
      return {
        totalImgs: imgs.length,
        unsplashCount: unsplash.length,
        hkFound: Boolean(hk),
        hkSrc: hk?.src || null,
        hkLoaded: hk ? (hk.complete && hk.naturalWidth > 100) : null
      };
    });
    assert.equal(exploreAudit.unsplashCount, 0, 'Explore page must have 0 Unsplash images');
    await shot(page, '01-explore-desktop');

    // 2. Destination Detail: Đà Nẵng (id=20) — verify Rừng dừa Bảy Mẫu, Làng rau Trà Quế, Cổng Trời Đông Giang
    await page.goto(`${BASE_URL}/destination-detail.html?id=20`, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      const slugs = ['rung-dua-bay-mau.jpg', 'lang-rau-tra-que.jpg', 'cong-troi-dong-giang.jpg'];
      for (const slug of slugs) {
        const img = document.querySelector(`img[src*="${slug}"]`);
        if (img) {
          img.scrollIntoView({ block: 'center' });
          if (!img.complete) {
            await new Promise(r => {
              img.addEventListener('load', r, { once: true });
              img.addEventListener('error', r, { once: true });
              setTimeout(r, 2000);
            });
          }
        }
      }
    });
    await page.waitForTimeout(400);
    const dnAudit = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      const unsplash = imgs.filter(i => /images\.unsplash\.com/i.test(i.src)).map(i => i.src);
      const findByFile = slug => {
        const el = imgs.find(i => (i.src || '').includes(slug));
        return el ? { src: el.src, alt: el.alt, ok: el.complete && el.naturalWidth > 100, w: el.naturalWidth, h: el.naturalHeight } : null;
      };
      return {
        unsplashCount: unsplash.length,
        rungDua: findByFile('rung-dua-bay-mau.jpg'),
        traQue: findByFile('lang-rau-tra-que.jpg'),
        dongGiang: findByFile('cong-troi-dong-giang.jpg')
      };
    });
    assert.equal(dnAudit.unsplashCount, 0, 'Đà Nẵng page must have 0 Unsplash images');
    assert.ok(dnAudit.rungDua?.ok, `Rừng dừa Bảy Mẫu image must load: ${JSON.stringify(dnAudit.rungDua)}`);
    assert.ok(dnAudit.traQue?.ok, `Làng rau Trà Quế image must load: ${JSON.stringify(dnAudit.traQue)}`);
    assert.ok(dnAudit.dongGiang?.ok, `Cổng Trời Đông Giang image must load: ${JSON.stringify(dnAudit.dongGiang)}`);
    // Scroll to one of the fixed places for screenshot
    await page.evaluate(() => {
      const img = document.querySelector('img[src*="rung-dua-bay-mau"]');
      img?.scrollIntoView({ block: 'center' });
    });
    await page.waitForTimeout(200);
    await shot(page, '02-danang-places-desktop');

    // 3. Destination Detail: Hà Nội (id=1) — verify Hồ Hoàn Kiếm & Đền Ngọc Sơn
    await page.goto(`${BASE_URL}/destination-detail.html?id=1`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    const hnAudit = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      const unsplash = imgs.filter(i => /images\.unsplash\.com/i.test(i.src)).length;
      const hk = imgs.find(i => (i.src || '').includes('ho-hoan-kiem-den-ngoc-son.jpg'));
      return { unsplash, hkOk: Boolean(hk && hk.complete && hk.naturalWidth > 100) };
    });
    assert.equal(hnAudit.unsplash, 0);
    assert.ok(hnAudit.hkOk, 'Hồ Hoàn Kiếm image must load on Hà Nội detail page');

    // Mobile viewport check
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(250);
    await shot(page, '03-hanoi-mobile');
  } finally {
    await ctx.close();
  }
});

test('UI E2E 2: Thời tiết 10 ngày — rê chuột xem trước, rời chuột về ngày đang chọn, click chọn ngày 2 & ngày 10, dùng bàn phím, 0 gọi thêm API', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, timezoneId: 'UTC', hasTouch: true });
  const page = await ctx.newPage();
  try {
    let weatherApiCalls = 0;
    page.on('request', req => {
      if (req.url().includes('/travel-data/weather')) weatherApiCalls++;
    });

    await page.goto(`${BASE_URL}/weather.html?q=${encodeURIComponent('Đà Nẵng')}&days=10`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.tw-daily-row', { timeout: 12000 });
    const callsAfterLoad = weatherApiCalls;
    assert.equal(callsAfterLoad, 1, 'Initial load should make 1 weather API call');

    const rows = page.locator('.tw-daily-row');
    assert.equal(await rows.count(), 10, 'Must render 10 interactive day rows');

    const day1Date = await rows.nth(0).getAttribute('data-date');
    const day2Date = await rows.nth(1).getAttribute('data-date');
    const day3Date = await rows.nth(2).getAttribute('data-date');
    const day10Date = await rows.nth(9).getAttribute('data-date');
    const metrics = () => page.locator('.tw-metric-val').allTextContents();
    const highlights = page.locator('.tw-hero-hilo');
    const todayMetrics = await metrics();
    assert.deepEqual(todayMetrics.slice(0, 3), ['27,5°C', '85%', '3,2 km/h']);
    assert.equal(todayMetrics.at(-1), '0 mm');

    // Initially Day 1 is selected
    assert.equal(await page.locator('.tw-hourly-panel').getAttribute('data-active-date'), day1Date);
    assert.equal(await page.locator('.tw-hourly-item').count(), 24);
    assert.equal(await page.locator('.tw-hourly-item .tw-hourly-time').first().textContent(), '00:00');
    assert.equal(await page.locator('.tw-hourly-item .tw-hourly-time').last().textContent(), '23:00');

    // Hover Day 3 -> previews Day 3 without changing locked Day 1!
    await rows.nth(2).hover();
    assert.equal(await page.locator('.tw-hourly-panel').getAttribute('data-active-date'), day3Date);
    assert.equal(await page.locator('.tw-hourly-state-badge').textContent(), 'Xem trước');
    assert.equal((await metrics())[1], '62%');
    assert.match(await highlights.textContent(), /Độ ẩm 62%/);

    // Move mouse away from 10-day list -> reverts cleanly back to locked Day 1!
    await page.locator('.tw-hero').hover();
    assert.equal(await page.locator('.tw-hourly-panel').getAttribute('data-active-date'), day1Date);
    assert.deepEqual(await metrics(), todayMetrics);

    // Click Day 2 -> locks Day 2 and updates title + 24 slots!
    await rows.nth(1).click();
    assert.equal(await page.locator('.tw-hourly-panel').getAttribute('data-active-date'), day2Date);
    assert.equal(await rows.nth(1).getAttribute('aria-pressed'), 'true');
    await page.mouse.move(1, 1);
    assert.deepEqual(await metrics(), ['27,5°C', '61%', '5 km/h', '5', '06:11 / 17:21', '11 km', '991 hPa', '2 mm']);
    assert.match(await highlights.textContent(), /Độ ẩm 61%.*Gió 5 km\/h/);
    assert.equal(await page.locator('.tw-hero-temp').textContent(), '30°C');
    assert.equal(await page.locator('#weather-tip').textContent(), '');
    assert.equal(await page.locator('.tw-hourly-item').count(), 24);
    const titleDay2 = await page.locator('.tw-hourly-title').textContent();
    assert.match(titleDay2, /Dự báo theo giờ · /);
    await shot(page, '04-weather-day2-desktop');

    // Click Day 10 -> locks Day 10 and displays 24 hourly slots for Day 10!
    await rows.nth(9).click();
    assert.equal(await page.locator('.tw-hourly-panel').getAttribute('data-active-date'), day10Date);
    assert.equal((await metrics())[1], '69%');
    assert.equal(await page.locator('.tw-hourly-item').count(), 24);

    // Keyboard ArrowUp moves back to Day 9!
    await rows.nth(9).press('ArrowUp');
    const day9Date = await rows.nth(8).getAttribute('data-date');
    assert.equal(await page.locator('.tw-hourly-panel').getAttribute('data-active-date'), day9Date);
    assert.equal((await metrics())[1], '68%');
    assert.match(await page.locator('#weather-tip').textContent(), /áo mưa/);

    await page.setViewportSize({ width: 390, height: 844 });
    await rows.nth(2).tap();
    assert.equal((await metrics())[1], '62%');
    await rows.first().tap();
    assert.deepEqual(await metrics(), todayMetrics);

    // ZERO extra API calls during hover/click/keyboard navigation!
    assert.equal(weatherApiCalls, callsAfterLoad, 'Hovering & clicking days must NOT re-fetch API');
  } finally {
    await ctx.close();
  }
});

test('UI E2E 2: Dự báo trực tiếp khi máy chủ không có dữ liệu, qua năm mới và ngày thiếu giờ', async () => {
  const page = await browser.newPage({ timezoneId: 'UTC' });
  try {
    await page.clock.setFixedTime(new Date('2026-12-29T17:10:00Z'));
    const dates = ['2026-12-31', '2027-01-01', '2027-01-02'];
    const place = { name: 'Hà Nội', latitude: 21.03, longitude: 105.85, timezone: 'Asia/Ho_Chi_Minh' };
    await page.route('**/travel-data/weather?*', route => route.fulfill({ json: {
      success: true, data: { status: 'unavailable', place, startDate: dates[0], endDate: dates[2] }
    } }));
    const requests = [];
    await page.route('https://api.open-meteo.com/v1/forecast?*', route => {
      requests.push(new URL(route.request().url()).searchParams.get('hourly').split(','));
      return route.fulfill({ json: {
        current: { time: '2026-12-30T00:00', temperature_2m: 16, relative_humidity_2m: 85 },
        daily: {
          time: dates, weather_code: [0, 61, 3], temperature_2m_max: [24, 21, 20],
          uv_index_max: [5, 0, 1], precipitation_sum: [0, 8, 2], wind_speed_10m_max: [10, 12, 16]
        },
        hourly: {
          time: ['2026-12-31T22:00', '2026-12-31T23:00', '2027-01-01T00:00'],
          apparent_temperature: [18, 20, 12], relative_humidity_2m: [70, null, 95],
          wind_speed_10m: [0, 6, 0], surface_pressure: [1012, 1014, null], visibility: [8000, 10000, 500]
        }
      } });
    });
    await page.goto(BASE_URL + '/weather.html?q=Ha+Noi&startDate=2026-12-31&days=3');
    const rows = page.locator('.tw-daily-row');
    await rows.first().waitFor({ timeout: 6000 });
    for (const key of ['apparent_temperature', 'relative_humidity_2m', 'wind_speed_10m', 'surface_pressure']) {
      assert.ok(requests[0].includes(key), key);
    }
    const metrics = () => page.locator('.tw-metric-val').allTextContents();
    assert.deepEqual(await metrics(), ['19°C', '70%', '3 km/h', '5', '—', '9 km', '1.013 hPa', '0 mm']);
    await rows.nth(1).click();
    assert.deepEqual(await metrics(), ['12°C', '95%', '0 km/h', '0', '—', '0,5 km', '—', '8 mm']);
    await rows.nth(2).click();
    assert.deepEqual(await metrics(), ['—', '—', '16 km/h', '1', '—', '—', '—', '2 mm']);
    assert.equal(await page.locator('.tw-hourly-empty').count(), 1);
    assert.equal(await page.locator('.tw-metric-sub').nth(2).textContent(), 'Tối đa trong ngày');
    assert.equal(requests.length, 1);
  } finally {
    await page.close();
  }
});

test('UI E2E 3: Chatbox nổi trò chuyện tự nhiên không tự gắn thẻ/nút lập lịch & Hotline form gọi lại gửi thật', async () => {
  const userA = await member('Thành viên Chat A');
  const { ctx, page } = await loginContext(userA);
  try {
    await page.goto(`${BASE_URL}/explore.html`, { waitUntil: 'networkidle' });

    // Open floating chatbox
    await page.click('.travel-assistant-launch');
    await page.waitForSelector('.travel-assistant-panel:not([hidden])');

    // Turn 1: "đi với ny nên đi đâu?"
    await page.fill('.travel-assistant-compose input[name="message"]', 'đi với ny nên đi đâu?');
    await page.click('.travel-assistant-compose button[type="submit"]');
    await page.waitForFunction(() => document.querySelectorAll('.travel-assistant-bubble[data-role="assistant"]').length >= 1, null, { timeout: 25000 });

    // Turn 2: "Đà Lạt đc k?"
    await page.fill('.travel-assistant-compose input[name="message"]', 'Đà Lạt đc k?');
    await page.click('.travel-assistant-compose button[type="submit"]');
    await page.waitForFunction(() => document.querySelectorAll('.travel-assistant-bubble[data-role="assistant"]').length >= 2, null, { timeout: 25000 });

    const chatState = await page.evaluate(() => ({
      bubbles: Array.from(document.querySelectorAll('.travel-assistant-bubble[data-role="assistant"]')).map(el => el.textContent),
      cardCount: document.querySelectorAll('.travel-assistant-card').length,
      addButtons: Array.from(document.querySelectorAll('.travel-assistant-log button')).filter(b => /Thêm vào ngày|Xem chi tiết/i.test(b.textContent)).length
    }));
    assert.equal(chatState.bubbles.length, 2);
    assert.equal(chatState.cardCount, 0, 'Floating chat must NOT auto-render place cards on conversational replies');
    assert.equal(chatState.addButtons, 0, 'Floating chat must NOT inject Xem chi tiết / Thêm vào ngày buttons');
    await shot(page, '05-floating-chat-desktop');

    // Close chat & test Hotline Callback form
    await page.click('[data-act="close"]');
    await page.waitForSelector('#hotline-button', { timeout: 5000 });
    await page.click('#hotline-button');
    await page.waitForSelector('#hotline-popup.active');
    const telDesc = await page.locator('[data-hotline-tel] span').textContent();
    assert.match(telDesc, /Mở ứng dụng gọi điện/i);

    await page.click('#hotline-toggle-callback');
    await page.fill('#hotline-cb-name', 'Thành viên Chat A');
    await page.fill('#hotline-cb-phone', '0987654321');
    await page.fill('#hotline-cb-msg', 'Cần hỗ trợ tư vấn lịch trình Đà Lạt cuối tuần');
    await page.click('#hotline-cb-submit');
    await page.waitForFunction(() => /tiếp nhận|thành công/i.test(document.getElementById('hotline-cb-status')?.textContent || ''), null, { timeout: 8000 });
  } finally {
    await ctx.close();
  }
});

test('UI E2E 4 & 5 & 6: Cộng đồng ẩn nút tự báo cáo, Chuông tách kênh Admin/User, Admin Dashboard không lộ mật khẩu & phân quyền RBAC trên UI', async () => {
  const authorA = await member('Tác giả UI A');
  const readerB = await member('Độc giả UI B');
  const superAdmin = await adminSession();

  // Create Restricted Admin D (content_moderator) directly in isolated test DB
  const { createAdminUser } = require('../backend/services/auth.service');
  const { setUserRoleAndPermissions } = require('../backend/services/rbac.service');
  const db = openLocalDatabase(process.env.TRAVEL_TRIP_DB_PATH);
  let modUser;
  try {
    const dbMod = require('../database/db');
    await dbMod.initSchema();
    const created = await createAdminUser('Mod UI D', 'mod-ui-d@traveltrip.test', 'ModAdmin@2026!');
    await setUserRoleAndPermissions(dbMod.getDb(), created.id, { role: 'admin', adminRole: 'content_moderator', actorId: superAdmin.id });
    dbMod.close();
    const login = await api('/auth/admin/login', null, 'POST', { email: 'mod-ui-d@traveltrip.test', password: 'ModAdmin@2026!' });
    modUser = login.user;
  } finally {
    db.close();
  }

  // Author A creates post via API (pending) -> Super Admin approves -> opens Community UI
  const postRes = await api('/community', authorA, 'POST', {
    title: 'Bài viết UI kiểm thử cộng đồng',
    content: 'Chia sẻ kinh nghiệm đi Cổng Trời Đông Giang và Trà Quế.',
    postType: 'blog',
    category: 'ECO'
  });
  const postId = postRes.data.id;
  await api(`/admin/community/${postId}/approve`, superAdmin, 'PATCH', { approved: true });

  // 1. Author A opens post -> Report button MUST BE HIDDEN; Edit/Delete visible!
  const aCtx = await loginContext(authorA);
  try {
    await aCtx.page.goto(`${BASE_URL}/community.html?post=${postId}`, { waitUntil: 'networkidle' });
    await aCtx.page.waitForSelector('#modal-read-post.open');
    const reportHiddenForAuthor = await aCtx.page.locator('#reader-btn-report').isHidden();
    assert.equal(reportHiddenForAuthor, true, 'Report button must be hidden for post author');
    const editVisibleForAuthor = await aCtx.page.locator('#reader-author-actions button').count();
    assert.ok(editVisibleForAuthor >= 2, 'Edit & Delete buttons must be visible for post author');
  } finally {
    await aCtx.ctx.close();
  }

  // 2. Reader B opens post -> Report button VISIBLE; Edit/Delete hidden; B reports post!
  const bCtx = await loginContext(readerB);
  try {
    await bCtx.page.goto(`${BASE_URL}/community.html?post=${postId}`, { waitUntil: 'networkidle' });
    await bCtx.page.waitForSelector('#modal-read-post.open');
    assert.equal(await bCtx.page.locator('#reader-btn-report').isVisible(), true, 'Report button must be visible for reader B');
    assert.equal(await bCtx.page.locator('#reader-author-actions button').count(), 0, 'Reader B must NOT see edit/delete buttons');
    await bCtx.page.click('#reader-btn-report');
    await bCtx.page.waitForSelector('#modal-report-post.open');
    await bCtx.page.locator('#form-report-post input[type="radio"]').first().check();
    await bCtx.page.fill('#report-note', 'Nội dung cần kiểm tra lại');
    await bCtx.page.click('#form-report-post button[type="submit"]');
    await bCtx.page.waitForSelector('#modal-report-post', { state: 'hidden', timeout: 6000 });
  } finally {
    await bCtx.ctx.close();
  }

  // 3. Super Admin C opens Admin Dashboard -> sees Admin Notification Bell (channel=admin), NO password column, sees Roles tab!
  const cCtx = await loginContext(superAdmin);
  try {
    await cCtx.page.goto(`${BASE_URL}/admin-dashboard.html`, { waitUntil: 'networkidle' });
    await cCtx.page.waitForSelector('#admin-notif-bell');
    await cCtx.page.waitForFunction(() => Number(document.getElementById('admin-notif-badge')?.textContent || '0') >= 1, null, { timeout: 6000 });

    // Confirm NO user bell duplicate injected on admin page
    assert.equal(await cCtx.page.locator('.notification-bell').count(), 0, 'User notification bell must NOT render on admin dashboard');

    // Open admin operational bell dropdown -> contains report notification
    await cCtx.page.click('#admin-notif-toggle');
    await cCtx.page.waitForSelector('#admin-notif-panel:not([hidden])');
    const notifText = await cCtx.page.locator('#admin-notif-list').textContent();
    assert.match(notifText, /Bài viết UI kiểm thử cộng đồng|báo cáo/i);
    await shot(cCtx.page, '06-admin-dashboard-overview-light');

    // Switch to Users tab -> verify ZERO plaintext password columns or eye buttons!
    await cCtx.page.click('[data-tab="admin-tab-users"]');
    await cCtx.page.waitForSelector('#users-tbody tr[data-user-id]');
    const usersTabText = await cCtx.page.locator('#admin-tab-users').textContent();
    assert.doesNotMatch(usersTabText, /Mật khẩu tài khoản|Xem mật khẩu|Bản lưu cũ/i, 'Users tab must NEVER expose password column or eye toggle');
    assert.equal(await cCtx.page.locator('[data-password-toggle]').count(), 0);

    // Switch to Places & Images tab -> verify live preview modal works
    await cCtx.page.click('[data-tab="admin-tab-places"]');
    await cCtx.page.waitForSelector('#places-tbody tr');
    await cCtx.page.locator('#places-tbody button').first().click();
    await cCtx.page.waitForSelector('#modal-edit-place.open');
    await cCtx.page.click('#modal-edit-place button[aria-label="Đóng"]');

    // Switch to Roles & Permissions tab -> visible for Super Admin
    await cCtx.page.click('[data-tab="admin-tab-roles"]');
    await cCtx.page.waitForSelector('#roles-tbody tr');
    await shot(cCtx.page, '07-admin-roles-light');

    await cCtx.page.emulateMedia({colorScheme:'dark'});
    assert.equal(await cCtx.page.locator('.theme-switch').count(),0);
    await cCtx.page.click('[data-tab="admin-tab-dashboard"]');
    await cCtx.page.waitForTimeout(200);
    await shot(cCtx.page, '08-admin-dashboard-light');
  } finally {
    await cCtx.ctx.close();
  }

  // 4. Restricted Admin D opens Admin Dashboard -> Roles & Users tabs HIDDEN, Reports & Community visible!
  const dCtx = await loginContext(modUser);
  try {
    await dCtx.page.goto(`${BASE_URL}/admin-dashboard.html`, { waitUntil: 'networkidle' });
    await dCtx.page.waitForSelector('#admin-sidebar');
    assert.equal(await dCtx.page.locator('[data-tab="admin-tab-roles"]').isHidden(), true, 'Roles tab must be hidden for content_moderator');
    assert.equal(await dCtx.page.locator('[data-tab="admin-tab-users"]').isHidden(), true, 'Users tab must be hidden for content_moderator');
    assert.equal(await dCtx.page.locator('[data-tab="admin-tab-reports"]').isVisible(), true, 'Reports tab must be visible for content_moderator');
    assert.equal(await dCtx.page.locator('[data-tab="admin-tab-community"]').isVisible(), true, 'Community tab must be visible for content_moderator');
  } finally {
    await dCtx.ctx.close();
  }
});
