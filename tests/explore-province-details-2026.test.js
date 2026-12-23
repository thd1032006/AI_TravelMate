'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { openLocalDatabase } = require('../database/db');
const { chromium, expect } = require('@playwright/test');
const { requireIsolation, api, member } = require('./community-test-client');
const { TOURISM_TYPES } = require('../database/tourism-types-config');

requireIsolation();

const ROOT = 'http://127.0.0.1:' + process.env.PORT;

test('API & DB: 8 tourism types with FontAwesome icons, all 34 lossless merged provinces, and AI type mapping', async () => {
  const typesRes = await api('/destinations/tourism-types');
  assert.equal(typesRes.status, 200);
  assert.equal(typesRes.data.length, 8);
  for (const canonical of TOURISM_TYPES) {
    const hit = typesRes.data.find((t) => t.code === canonical.code);
    assert.ok(hit, `Missing tourism_type ${canonical.code}`);
    assert.equal(hit.name, canonical.name);
    assert.equal(hit.icon, canonical.icon);
  }

  // 2. Check /destinations category filter works for SPI & CRA
  const spiRes = await api('/destinations?category=SPI');
  const craRes = await api('/destinations?category=CRA');
  assert.equal(spiRes.status, 200);
  assert.equal(craRes.status, 200);
  assert.ok(spiRes.data.some((d) => d.name === 'Hà Nội'), 'Hà Nội should match SPI');
  assert.ok(spiRes.data.some((d) => d.name === 'Huế'), 'Huế should match SPI');
  assert.ok(craRes.data.some((d) => d.name === 'Hà Nội'), 'Hà Nội should match CRA');
  assert.ok(craRes.data.some((d) => d.name === 'Hải Phòng'), 'Hải Phòng should match CRA');

  // 3. Check all 34 merged provinces in isolated DB for zero summarization & zero leaked intro lines
  const detailsJson = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'database', 'province-details-2026.json'), 'utf8'));
  assert.equal(Object.keys(detailsJson).length, 34, 'province-details-2026.json must cover all 34 provinces');
  const db = openLocalDatabase(process.env.TRAVEL_TRIP_DB_PATH, { readonly: true });
  try {
    for (const [provName, expected] of Object.entries(detailsJson)) {
      const row = await db.get('SELECT id, name, sections, attractions, tourism_types FROM destinations WHERE name = ?', provName);
      assert.ok(row, `Missing DB province ${provName}`);
      const sec = JSON.parse(row.sections || '{}');
      const atts = JSON.parse(row.attractions || '[]');
      assert.ok(sec.weather.length >= expected.weatherParagraphs.join('\n\n').length, `${provName} weather was truncated/summarized`);
      assert.equal(sec.weather, expected.weatherParagraphs.map((p) => String(p || '').trim()).filter(Boolean).join('\n\n'), `${provName} weather should contain only the new detailed climate prose`);
      assert.ok(sec.culture.length >= expected.cultureParagraphs.join('\n\n').length, `${provName} culture was truncated/summarized`);
      assert.ok(atts.length >= expected.attractions.length, `${provName} attractions lost items`);

      // Confirm sample verbatim attraction description preserved
      assert.ok(atts.some((a) => a.desc.includes(expected.attractions[0].desc)), `${provName} first attraction desc not verbatim`);
      assert.ok(!atts.some((a) => /Tổng hợp \d+ điểm đến/i.test(a.name) || /Tổng hợp \d+ điểm đến/i.test(a.desc)), `${provName} leaked italic intro line`);
      assert.ok(!/Sau sáp nhập:/i.test(sec.culture) && !/Sau sáp nhập:/i.test(sec.weather), `${provName} leaked italic merge intro line`);
      assert.ok(atts.every((a) => Array.isArray(a.tourismTypes) && a.tourismTypes.length > 0), `${provName} has attraction missing tourismTypes`);

      // Check both Món ăn tiêu biểu & Đặc sản mua làm quà preserved
      const groups = new Set((sec.cuisine || []).map((c) => c.group));
      assert.ok(groups.has('Món ăn tiêu biểu'), `${provName} missing Món ăn tiêu biểu`);
      assert.ok(groups.has('Đặc sản mua làm quà'), `${provName} missing Đặc sản mua làm quà`);
    }
  } finally {
    db.close();
  }

  // 4. Check AI recommendation & itinerary service type extraction for multi-type province (Huế)
  const travelData = require('../api/services/travel-data');
  const { resolveLocation, getRecommendations } = travelData;
  const hue = (await resolveLocation('Huế')).place;
  assert.ok(hue, 'Huế must resolve');

  const recSpi = await getRecommendations({ place: hue, interests: ['Tâm linh & Tín ngưỡng'], limit: 6 });
  assert.ok(recSpi.places.some((p) => (p.tourismTypes || []).includes('SPI')), 'SPI recommendation must return SPI-tagged Huế places');

  const recCra = await getRecommendations({ place: hue, interests: ['Làng nghề & Trải nghiệm'], limit: 6 });
  assert.ok(recCra.places.some((p) => (p.tourismTypes || []).includes('CRA')), 'CRA recommendation must return CRA-tagged Huế places');

  // Verify itinerary.service passes tourism_type_summary & candidate_places[].tourismTypes to Gemini prompt input
  const { createItineraryService } = require('../backend/services/itinerary.service');
  let capturedPromptInput = null;
  const mockProvider = {
    async generateJson({ input }) {
      capturedPromptInput = input;
      const chosen = input.candidate_places.find((p) => (p.tourismTypes || []).includes('CRA')) || input.candidate_places[0];
      return {
        title: 'Huế Làng nghề & Tâm linh',
        days: [{
          day: 1,
          date: input.dates[0],
          title: 'Ngày 1 tại Huế',
          destinations: ['Huế'],
          activities: [
            {
              time: '08:30 - 10:30',
              place: chosen.name,
              placeId: chosen.id,
              area: chosen.area,
              description: 'Trải nghiệm làng nghề & văn hóa Cố đô.',
              type: 'sightseeing',
              estimatedCost: 50000,
              transport: 'Xe máy'
            }
          ]
        }],
        assumptions: [],
        budgetSuggestions: []
      };
    }
  };
  const itineraryService = createItineraryService({ provider: mockProvider, travelData });
  await itineraryService.generate({
    startingLocation: 'Đà Nẵng',
    destinations: ['Huế'],
    startDate: '2035-08-10',
    endDate: '2035-08-10',
    duration: 1,
    budget: 2000000,
    travelStyles: ['Tham quan'],
    interests: ['Làng nghề & Trải nghiệm', 'Tâm linh & Tín ngưỡng']
  });
  assert.ok(capturedPromptInput, 'AI provider should receive input');
  assert.ok(Array.isArray(capturedPromptInput.tourism_type_summary) && capturedPromptInput.tourism_type_summary.length === 1);
  const summary = capturedPromptInput.tourism_type_summary[0];
  assert.ok(summary.matchedSelectedTypes.includes('CRA'), 'Huế summary must map CRA places');
  assert.ok(summary.matchedSelectedTypes.includes('SPI'), 'Huế summary must map SPI places');
  const craEntry = summary.byType.find((t) => t.code === 'CRA');
  assert.ok(craEntry && craEntry.selected && craEntry.places.length > 0, 'CRA entry must contain exact Huế craft village places');
  assert.ok(capturedPromptInput.candidate_places.some((p) => (p.tourismTypes || []).includes('CRA')), 'candidate_places must expose tourismTypes array');

  // Also check newly merged province (Cà Mau id=34 & Đà Nẵng id=20) AI type recommendations
  const camau = (await resolveLocation('Cà Mau')).place;
  assert.ok(camau, 'Cà Mau must resolve');
  const camauSpi = await getRecommendations({ place: camau, interests: ['Tâm linh & Tín ngưỡng'], limit: 6 });
  assert.ok(camauSpi.places.some((p) => (p.tourismTypes || []).includes('SPI')), 'Cà Mau SPI recommendation must return SPI-tagged places');
  const danang = (await resolveLocation('Đà Nẵng')).place;
  assert.ok(danang, 'Đà Nẵng must resolve');
  const danangCra = await getRecommendations({ place: danang, interests: ['Làng nghề & Trải nghiệm'], limit: 6 });
  assert.ok(danangCra.places.some((p) => (p.tourismTypes || []).includes('CRA')), 'Đà Nẵng CRA recommendation must return CRA-tagged places');
});

test('Playwright UI: Home 8 cards, Explore no outer loại hình, Detail in-tab loại hình & no popular spots, Planner synced icons', async () => {
  const installed = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || (fs.existsSync(installed) ? installed : undefined),
    headless: true
  });
  const pageErrors = [];

  try {
    const context = await browser.newContext({
      baseURL: ROOT,
      viewport: { width: 1366, height: 900 }
    });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // 1. Homepage: "Khám phá theo sở thích của bạn" displays all 8 types & icons
    await page.goto('/', { waitUntil: 'networkidle' });
    const homeIcons = {};
    for (const t of TOURISM_TYPES) {
      const card = page.locator(`a[href="/explore.html?category=${t.code}"]`);
      await expect(card).toBeVisible();
      await expect(card).toContainText(t.name);
      const cls = await card.locator('i').getAttribute('class');
      homeIcons[t.code] = cls;
      assert.equal(cls, t.icon);
    }

    // 2. Explore page: external #category-chips is GONE, no Mã XX or outer loại hình chips, double-click, history (max 5 + X delete), random Featured + refresh
    await page.goto('/explore.html', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('#category-chips').count(), 0, 'External #category-chips filter must be removed');
    assert.equal(await page.locator('#explore-cards-container .card-destination').count(), 34);
    const firstExploreCardText = await page.locator('#explore-cards-container .card-destination').first().textContent();
    assert.ok(!/\bMã\s*\d{2}\b/.test(firstExploreCardText), 'Explore cards must hide Mã XX');
    assert.ok(!firstExploreCardText.includes('Văn hóa & Lịch sử'), 'Explore cards must not show old category string');

    // Outer Featured & Trending sections: NO fake articles when empty, zero "+ Thêm vào ngày...", live refresh loads approved >=4★ posts
    assert.equal(await page.locator('.tt-btn-add-day').count(), 0, 'Explore must not expose + Thêm vào ngày... schedule buttons');
    await expect(page.locator('#btn-refresh-featured')).toBeVisible();
    await expect(page.locator('#btn-refresh-trending')).toBeVisible();
    await expect(page.locator('#featured-curated-grid .tt-empty-posts-box')).toContainText('Chưa có bài viết nào');
    await expect(page.locator('#trending-curated-grid .tt-empty-posts-box')).toContainText('Chưa có bài viết nào');

    const admin = await require('./community-test-client').adminSession();
    const imgData = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const adminPostRes = await api('/reviews', admin, 'POST', {
      destinationId: 1,
      placeName: 'Hồ Hoàn Kiếm và Đền Ngọc Sơn',
      rating: 5,
      title: 'Dạo quanh Hồ Hoàn Kiếm buổi sớm',
      content: 'Không khí trong lành, rất đáng trải nghiệm khi ghé thăm thủ đô.',
      images: [imgData]
    });
    assert.equal(adminPostRes.status, 201);
    assert.equal(adminPostRes.moderationStatus, 'published', 'Admin review publishes immediately');

    await page.locator('#featured-tourism-type-select').selectOption('SPI');
    await page.locator('#btn-refresh-featured').click();
    await expect(page.locator('#featured-curated-grid .tt-curated-card').first()).toBeVisible();
    const spiCardCount = await page.locator('#featured-curated-grid .tt-curated-card').count();
    assert.ok(spiCardCount >= 1, 'Refreshing Featured renders approved >=4★ SPI post');
    assert.equal(await page.locator('.tt-btn-add-day').count(), 0, 'Rendered curated cards must not have + Thêm vào ngày...');
    await page.locator('#featured-tourism-type-select').selectOption('all');
    await page.waitForTimeout(300);

    // Search history: submit 6 searches -> keep max 5 newest, no left icons, X delete works
    const searchInput = page.locator('#dest-search-input');
    for (const term of ['Hà Nội', 'Cao Bằng', 'Huế', 'Sơn La', 'Đà Nẵng', 'Ninh Bình']) {
      await searchInput.fill(term);
      await searchInput.press('Enter');
      await page.waitForTimeout(150);
    }
    await searchInput.fill('');
    await searchInput.focus();
    const histItems = page.locator('#dest-search-suggestions .autocomplete-history-item');
    await expect(histItems).toHaveCount(5);
    assert.equal(await page.locator('#dest-search-suggestions .autocomplete-item-icon').count(), 0, 'Search history/province suggestions must not have left icons');
    const histTitles = await histItems.locator('.autocomplete-item-title').allTextContents();
    assert.deepEqual(histTitles, ['Ninh Bình', 'Đà Nẵng', 'Sơn La', 'Huế', 'Cao Bằng']);
    await histItems.first().locator('.autocomplete-delete-btn').click();
    await expect(histItems).toHaveCount(4);

    // Dismiss history dropdown, allow debounce to settle, and double-click Cao Bằng to navigate
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    await expect(page.locator('#explore-cards-container .card-destination')).toHaveCount(34);
    await page.locator('#explore-cards-container .card-destination', { hasText: 'Cao Bằng' }).first().dblclick();
    await page.waitForURL(/\/destination-detail\.html\?id=2/, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await expect(page.locator('#province-banner-name')).toHaveText('Cao Bằng', { timeout: 15000 });

    // Verify Cao Bằng detail UX: Hero back button, no breadcrumb, no Mã 04 / Sinh thái & Núi rừng, no curated sections in weather/cuisine, no old weather, no fake articles
    await expect(page.locator('#btn-hero-back')).toBeVisible();
    assert.equal(await page.locator('.breadcrumb-trail').count(), 0, 'Breadcrumb must be removed');
    assert.equal(await page.locator('#province-curated-sections').count(), 0, 'Curated sections inside province page must be removed');
    const heroMetaText = await page.locator('#visitors-text').textContent();
    assert.ok(!/\bMã\s*04\b/.test(heroMetaText), 'Hero badge must hide Mã 04');
    assert.ok(!heroMetaText.includes('Sinh thái & Núi rừng'), 'Hero badge must hide old province category');
    const cbWeather = await page.locator('#sec-weather-desc').textContent();
    assert.ok(!cbWeather.includes('Mùa xuân (tháng 2–4): Thời tiết mát mẻ'), 'Old short weather block must be removed for updated provinces');
    assert.ok(cbWeather.includes('Cao Bằng sở hữu khí hậu ôn hòa'), 'Detailed climate text must be present');

    // Check Địa điểm nổi bật & Kinh nghiệm du khách tabs have no fake dummy articles on province without reviews
    await page.locator('.nav-item-btn[data-tab="tab-featured-places"]').click();
    await expect(page.locator('#featured-places-list-container .empty-state-box')).toContainText('Chưa có bài viết nào');
    await page.locator('.nav-item-btn[data-tab="tab-articles"]').click();
    await expect(page.locator('#articles-list-container .empty-state-box')).toContainText('Chưa có bài viết nào');

    // Test Hero Back button navigates back to explore
    await page.locator('#btn-hero-back').click();
    await page.waitForURL(/\/explore\.html/, { waitUntil: 'domcontentloaded', timeout: 15000 });

    // 3. Province Detail page (Huế id=19): #popular-spots-section removed, unsummarized sections, in-tab Loại hình filter
    await page.goto('/destination-detail.html?id=19', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('#popular-spots-section').count(), 0, 'Popular spots section must be removed');
    assert.equal(await page.locator('.nav-item-btn[data-target="#popular-spots-section"]').count(), 0, 'Sidebar link to popular spots must be removed');

    const introBodyText = await page.locator('#tab-intro').textContent();
    assert.ok(!/Tổng hợp \d+ điểm đến/i.test(introBodyText), 'Must not render italic intro summary line');
    assert.ok(introBodyText.includes('Mè xửng Huế'), 'Gift specialty must be displayed');
    assert.ok(introBodyText.includes('Bún bò Huế'), 'Dish specialty must be displayed');

    // Switch to Điểm tham quan tab
    await page.locator('.nav-item-btn[data-tab="tab-attractions"]').click();
    await expect(page.locator('#attractions-type-filters')).toBeVisible();
    await expect(page.locator('.attr-type-chip[data-attr-type="SPI"]')).toBeVisible();
    await expect(page.locator('.attr-type-chip[data-attr-type="CRA"]')).toBeVisible();

    const totalBefore = await page.locator('#attractions-list-container .attraction-card').count();
    assert.ok(totalBefore >= 25, `Huế should have >= 25 attractions, got ${totalBefore}`);

    // First attraction card shows actual Loại hình badge(s), not just generic placeholder
    const firstCardBadges = await page.locator('#attractions-list-container .attraction-card').first().locator('.att-type-badge').count();
    assert.ok(firstCardBadges >= 1, 'Attraction cards must render actual tourismType badges');

    // Click "Làng nghề & Trải nghiệm" filter chip
    await page.locator('.attr-type-chip[data-attr-type="CRA"]').click();
    const craCount = await page.locator('#attractions-list-container .attraction-card').count();
    assert.ok(craCount > 0 && craCount < totalBefore, 'Clicking CRA filter must show subset of craft-village/experience attractions');
    const visibleTypes = await page.locator('#attractions-list-container .attraction-card').evaluateAll((els) =>
      els.map((el) => el.getAttribute('data-types') || '')
    );
    assert.ok(visibleTypes.every((s) => s.split(',').includes('CRA')), 'Every filtered card must carry CRA type');

    // 3b. Newly merged province detail spot-check (Cà Mau id=34): new detailed weather, no old short text, SPI filter from "(Gợi ý thêm: ...)"
    await page.goto('/destination-detail.html?id=34', { waitUntil: 'networkidle' });
    await expect(page.locator('#province-banner-name')).toHaveText('Cà Mau', { timeout: 15000 });
    const cmWeather = await page.locator('#sec-weather-desc').textContent();
    assert.ok(cmWeather.includes('Tỉnh Cà Mau mới nằm trong vùng khí hậu nhiệt đới gió mùa cận xích đạo'), 'Cà Mau must render new detailed climate prose');
    assert.ok(!/Sau sáp nhập:/i.test(await page.locator('#tab-intro').textContent()), 'Must not leak italic merge intro line');
    await page.locator('.nav-item-btn[data-tab="tab-attractions"]').click();
    await expect(page.locator('.attr-type-chip[data-attr-type="SPI"]')).toBeVisible();
    await page.locator('.attr-type-chip[data-attr-type="SPI"]').click();
    const cmSpiCards = page.locator('#attractions-list-container .attraction-card');
    assert.ok((await cmSpiCards.count()) >= 3, 'Cà Mau should filter multiple SPI attractions parsed from Gợi ý thêm');
    await expect(page.locator('#attractions-list-container')).toContainText('Quan Âm Phật Đài');

    // 4. Planner page (login first): "Nhu cầu (sở thích)" shows all 8 types with icons matching Homepage Intro
    const testUser = await member('Planner UI Reviewer');
    await page.goto('/login.html?redirect=%2Fplanner.html', { waitUntil: 'networkidle' });
    await page.locator('#login-email').fill(testUser.email);
    await page.locator('#login-password').fill(testUser.password);
    await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
    await expect(page).toHaveURL((u) => u.pathname === '/planner.html');
    await page.locator('.planner-options > summary').click();
    // Planner merges the eight interests into six selectable styles (see planner-frontend.test.js).
    await expect(page.locator('#trip-interests')).toHaveCount(0);
    const styles = page.locator('#trip-style-group button[data-codes]');
    await expect(styles).toHaveCount(6);
    const codes = await styles.evaluateAll(items => items.flatMap(item => item.dataset.codes.split(',')));
    assert.deepEqual([...new Set(codes)].sort(), Object.keys(homeIcons).sort());
    const sea = styles.filter({ hasText: 'Biển đảo' });
    await expect(sea.locator('i')).toHaveClass(homeIcons.SEA);
    await sea.click();
    await expect(sea).toHaveAttribute('aria-pressed','true');
    await sea.click();
    await expect(sea).toHaveAttribute('aria-pressed','false');

    assert.deepEqual(pageErrors, [], `Unexpected pageerror(s): ${pageErrors.join(' | ')}`);
  } finally {
    await browser.close();
  }
});
