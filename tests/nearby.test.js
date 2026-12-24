'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium, expect } = require('@playwright/test');
const { requireIsolation } = require('./community-test-client');
requireIsolation();

const baseURL = 'http://127.0.0.1:' + process.env.PORT;
const url = '/destination-detail.html?id=10';

async function openNearby(t, width, blocked) {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({baseURL, viewport:{width,height:900}, reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const u = new URL(route.request().url());
    if (u.origin !== baseURL || blocked?.(u)) return route.abort();
    return route.continue();
  });
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.locator('#nearby-panel').scrollIntoViewIfNeeded();
  return {page, errors};
}

async function assertMap(page) {
  await expect(page.locator('#nearby-map')).toBeVisible();
  await expect(page.locator('#nearby-map svg path')).toHaveCount(34);
  await expect(page.locator('#nearby-map .nearby-pin')).toHaveCount(5);
  await expect(page.locator('#nearby-map .nearby-current + .nearby-label')).toHaveText('Bắc Ninh');
  await expect(page.locator('#nearby-retry')).toBeHidden();
}

test('Bắc Ninh renders a working map, four ordered cards and keyboard navigation', async t => {
  const {page, errors} = await openNearby(t,1366);
  await assertMap(page);
  const links = page.locator('#nearby-links a');
  await expect(links.locator('strong')).toHaveText(['Hà Nội','Thái Nguyên','Hưng Yên','Hải Phòng']);
  await expect(links.locator('.nearby-km')).toHaveText(['≈ 29 km','≈ 51 km','≈ 59 km','≈ 74 km']);
  await expect(page.locator('#nearby-hint')).toContainText('đường chim bay');
  await links.first().scrollIntoViewIfNeeded();
  await links.locator('img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
  assert.ok(await links.locator('img').evaluateAll(images => images.every(img => img.src.startsWith(location.origin))));
  await page.locator('#nearby-map .leaflet-control-zoom-in').click();
  await page.setViewportSize({width:390,height:850});
  await assertMap(page);
  await expect.poll(() => page.locator('#nearby-panel').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await page.locator('.nearby-pin[aria-label="Hà Nội"]').press('Enter');
  await expect(page).toHaveURL(/destination-detail\.html\?id=1$/);
  assert.deepEqual(errors,[]);
});

for (const resource of ['/vendor/leaflet.js','/vietnam-provinces.geojson']) {
  test('Cards remain usable and map retries after failure of ' + resource, async t => {
    let fail = true;
    const {page, errors} = await openNearby(t,390,u => fail && u.pathname === resource);
    const retry = page.locator('#nearby-retry');
    await expect(retry).toBeVisible();
    await expect(page.locator('#nearby-map')).toBeHidden();
    await expect(page.locator('#nearby-links a')).toHaveCount(4);
    await expect(page.locator('#nearby-links a').first()).toHaveAttribute('href','/destination-detail.html?id=1');
    fail = false;
    await retry.click();
    await assertMap(page);
    await expect(page.locator('#nearby-links a')).toHaveCount(4);
    await page.locator('#nearby-links a').last().click();
    await expect(page).toHaveURL(/destination-detail\.html\?id=12$/);
    assert.deepEqual(errors,[]);
  });
}

test('Catalogue retry and broken image fallback do not block navigation', async t => {
  let fail = true;
  const {page, errors} = await openNearby(t,390,u =>
    (fail && u.searchParams.get('view') === 'nearby') || u.pathname.endsWith('/hanoi-cover.webp'));
  await expect(page.locator('#nearby-retry')).toBeVisible();
  await expect(page.locator('#nearby-map')).toBeHidden();
  fail = false;
  await page.locator('#nearby-retry').click();
  await assertMap(page);
  const image = page.locator('#nearby-links img').first();
  await image.scrollIntoViewIfNeeded();
  await expect(image).toHaveAttribute('src',/^data:image\/svg/);
  await page.locator('.nearby-pin[aria-label="Thái Nguyên"] .nearby-number').click();
  await expect(page).toHaveURL(/destination-detail\.html\?id=8$/);
  assert.deepEqual(errors,[]);
});
