'use strict';

// node tests/isolated-server.js --test tests/journeys-2027.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { chromium, expect } = require('@playwright/test');
const { requireIsolation } = require('./community-test-client');
requireIsolation();

test('Discovery, private map, AI handoff and round trip through the saved itinerary editor', async () => {
  const browser = await chromium.launch();
  const baseURL = 'http://127.0.0.1:' + process.env.PORT;
  const page = await browser.newPage({ baseURL, viewport:{ width:1366, height:830 } });
  const errors = [];
  const overflow = [];
  const go = path => page.goto(path, {waitUntil:'domcontentloaded'});
  const check = async name => {
    await page.waitForTimeout(260);
    const sizes = process.env.JOURNEY_CAPTURE ? [1366, 320, 360, 375, 390, 430, 768, 1024, 1440, 1920, 1366] : [320, 1366];
    for (const width of sizes) {
      await page.setViewportSize({ width, height:830 });
      await page.waitForTimeout(130);
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (extra > 1) overflow.push([name,width,extra]);
      if (process.env.JOURNEY_CAPTURE && [390,1366].includes(width)) {
        await page.screenshot({path:'reports/travel-trip-2027/qa-journeys/' + name + '-' + width + '.jpg',quality:80});
      }
    }
    console.log(name, await page.title());
  };
  page.setDefaultTimeout(14000);
  page.on('pageerror', err => errors.push(err.message));
  page.on('response', r => { if (r.url().startsWith(baseURL) && r.status() >= 400) console.log(r.status(), new URL(r.url()).pathname); });
  await page.route('**/*', r => r.request().url().startsWith(baseURL) || !r.request().url().startsWith('http') ? r.continue() : r.abort());
  try {
    const password = randomUUID()+'!Aa1';
    const response = await page.request.post('/api/v1/auth/register',{data:{
      name:'Khách du lịch', email:randomUUID()+'@example.test', password, confirmPassword:password
    }});
    assert.equal(response.status(),201);
    await go('/explore.html');
    await page.evaluate(user => localStorage.setItem('travelmate_user',JSON.stringify(user)),(await response.json()).user);
    await go('/explore.html');
    const cards = page.locator('#explore-cards-container .scenic-card');
    await expect(cards).toHaveCount(34);
    await check('explore');
    await page.click('[data-region="Bắc"]');
    await page.click('[data-experience="ECO"]');
    await expect(page.locator('#discover-interest')).toHaveValue('ECO');
    assert.ok(await cards.count() < 34);
    await page.click('#clear-filters-btn');
    await page.fill('#dest-search-input','ha giang');
    await page.press('#dest-search-input','Enter');
    await expect(page.locator('#results-count')).toContainText('ha giang');
    const card = cards.filter({hasText:'Tuyên Quang'});
    await expect(card).toBeVisible();
    await card.locator('.favorite-btn').click();
    await expect(card.locator('.favorite-btn')).toHaveAttribute('aria-pressed','true');
    await card.locator('a.scenic-link').click();
    await expect(page.locator('#province-banner-name')).toHaveText('Tuyên Quang');
    await check('detail');
    await page.locator('#nearby-panel').scrollIntoViewIfNeeded();
    await expect(page.locator('#nearby-links a')).toHaveCount(4);
    await go('/hot-destinations');
    await expect(page.locator('#featured-journeys a')).toHaveCount(3);
    await check('featured');
    await go('/my-travel-map.html');
    await expect(page.locator('.province-list-item')).toHaveCount(34);
    await page.fill('#sidebar-search-input','ha giang');
    await page.click('#sidebar-item-VN-07');
    await page.click('#modal-btn-visited');
    await page.click('#modal-btn-save');
    await expect(page.locator('#stat-visited')).toHaveText('1');
    await page.reload();
    await expect(page.locator('#stat-visited')).toHaveText('1');
    await expect(page.locator('.atlas-pin.visited')).toHaveCount(1);
    await expect(page.locator('.atlas-island')).toHaveCount(2);
    await page.click('#atlas-sidebar');
    await expect(page.locator('#atlas-panel')).toBeHidden();
    await page.click('#atlas-sidebar');
    await check('map');
    await page.click('#atlas-expand');
    await expect(page.locator('.atlas')).toHaveClass(/is-full/);
    await page.click('#atlas-expand');
    await expect(page.locator('.atlas')).not.toHaveClass(/is-full/);
    await page.evaluate(() => sessionStorage.setItem('traveltrip:planner-prompt','Từ Hà Nội đi Hà Giang 4 ngày, 3 người, 6 triệu, thích săn mây.'));
    await go('/planner.html?new=1');
    await expect(page.locator('#primary-destination')).toHaveValue('Tuyên Quang');
    await expect(page.locator('#start-location')).toHaveValue('Hà Nội');
    await expect(page.locator('#group-size')).toHaveValue('3');
    await expect(page.locator('#group-budget')).toHaveValue('6000000');
    await expect(page.locator('#trip-duration')).toHaveValue('4');
    assert.equal(await page.evaluate(() => sessionStorage.getItem('traveltrip:planner-prompt')),null);
    await check('planner');
    await page.click('#planner-options summary');
    await check('options');
    await page.click('#planner-options summary');
    await page.fill('#planner-custom-notes','Từ Ninh Bình đi Hà Nội 2 ngày, 3 người, 6 triệu.');
    await page.click('#planner-prefill');
    await expect(page.locator('#primary-destination')).toHaveValue('Hà Nội');
    await page.click('#generate-ai-btn');
    await expect(page.locator('#planner-apply')).toBeVisible({ timeout:50000 });
    const created = page.waitForResponse(r => r.url().endsWith('/trips') && r.request().method() === 'POST');
    await page.click('#planner-apply');
    const receipt = await created;
    assert.equal(receipt.status(),201);
    const { id } = (await receipt.json()).data;
    await go('/my-trips.html');
    await expect(page.locator('#count-all')).toHaveText('1');
    await expect(page.locator('#count-favorite')).toHaveText('1');
    await check('trips');
    await page.click('#my-trips-grid a[href*="trip-detail.html"]');
    await expect(page.locator('#planner-title')).toBeVisible();
    await expect(page.locator('#planner-meta')).toContainText('3 người');
    assert.equal(new URL(page.url()).searchParams.get('id'),String(id));
    await expect(page.locator('.planner-activity').first()).toBeVisible();
    await check('timeline');
    await page.setViewportSize({ width:390, height:830 });
    await page.click('#planner-map-tab');
    await expect(page.locator('#planner-map-canvas')).toBeVisible();
    await page.click('#planner-timeline-tab');
    await expect(page.locator('.planner-activity').first()).toBeVisible();
    assert.deepEqual(overflow,[]);
    assert.deepEqual(errors,[]);
  } catch(error) {
    console.log('URL',page.url(),'JS errors',errors,'Overflow',overflow,
      await page.locator('#planner-form-status').allTextContents());
    throw error;
  } finally {
    await browser.close();
  }
});
