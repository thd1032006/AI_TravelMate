'use strict';
// Opt-in only. Uses a disposable database, public OSM tiles and real routing services.
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium, expect } = require('@playwright/test');
const { member, requireIsolation } = require('./community-test-client');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
requireIsolation();
assert.equal(process.env.TRAVEL_TEST_LIVE_PROVIDER, '1');
assert.ok(!process.env.TEST_MANUAL_ROUTES);
const installed = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'tt-live-'));
console.log(folder);
for (const mobile of [false, true]) test('Bản đồ và tuyến thật ' + (mobile ? 'điện thoại' : 'máy tính'), async t => {
  const user = await member('Người lập lịch');
  const browser = await chromium.launch({executablePath:process.env.CHROME_BIN || (fs.existsSync(installed) ? installed : undefined)});
  t.after(() => browser.close());
  const width = mobile ? 390 : 1366;
  const page = await browser.newPage({baseURL:'http://127.0.0.1:'+process.env.PORT,
    viewport:{width,height:844}, isMobile:mobile, hasTouch:mobile, deviceScaleFactor:mobile ? 2 : 1});
  const errors = [];
  page.on('pageerror', e => errors.push(e.stack));
  page.setDefaultTimeout(15000);
  const $ = id => page.locator('#'+id);
  const press = loc => mobile ? loc.tap() : loc.click();
  const shot = tag => page.screenshot({path:path.join(folder,width+'-'+tag+'.png'),timeout:5000});
  const transfer = mode => page.waitForResponse(r => r.url().endsWith('/travel-data/transfer') &&
    r.request().postDataJSON().mode === mode);
  const clock = n => String(Math.floor(n/60)).padStart(2,'0') + ':' + String(n%60).padStart(2,'0');
  async function routeMinutes(promise,mode) {
    const res = await promise;
    assert.equal(res.status(),200);
    const {data} = await res.json();
    assert.equal(data.status,'ok',data.reason);
    assert.ok(data.distance > 0 && data.duration > 0 && data.path.length > 2);
    console.log(width,mode,data.distance,'m',data.duration,'s',data.path.length,'points');
    return Math.ceil(data.duration/60);
  }
  async function pin(title,lat,lng) {
    await press(page.getByRole('button',{name:'+ Thêm hoạt động'}).first());
    await $('activity-type').selectOption('food');
    await $('activity-province-select').selectOption({label:'Đà Nẵng'});
    await $('activity-place-search').fill(title);
    await $('activity-address').fill('Đường Bạch Đằng, Đà Nẵng');
    const fields = $('manual-location').locator('input');
    if (title === 'Điểm A') {
      await press($('manual-location').locator('.manual-pin-map'));
      await expect(fields.first()).not.toHaveValue('');
      await expect(fields.last()).not.toHaveValue('');
    }
    await fields.first().fill(lat);
    await fields.last().fill(lng);
    await press($('manual-location').getByText('Xác nhận ghim',{exact:true}));
    await expect($('manual-location').locator('.leaflet-marker-icon')).toBeVisible();
    await $('manual-location').locator('.leaflet-tile-loaded').first().waitFor();
    await page.waitForFunction(()=>[...document.querySelectorAll('#manual-location img.leaflet-tile')]
      .every(tile=>tile.complete && tile.naturalWidth > 0));
    await shot('pin');
  }
  async function checkMap(minutes) {
    const map = $('planner-map-canvas');
    if (mobile) await press($('planner-map-tab'));
    await map.scrollIntoViewIfNeeded();
    await map.locator('.leaflet-tile-loaded').first().waitFor();
    await expect(map.locator('.leaflet-marker-icon')).toHaveCount(2);
    await expect(map.locator('svg path').first()).toBeVisible();
    await expect($('planner-map-routes')).toContainText(clock(600+minutes));
    await expect($('planner-map-routes')).not.toContainText('Một hoạt động');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
  }
  try {
    await page.goto('/login.html',{waitUntil:'domcontentloaded'});
    await page.evaluate(({email,password})=>API.auth.login(email,password),user);
    await page.goto('/planner.html?new=1',{waitUntil:'domcontentloaded'});
    await $('start-location').fill('Huế');
    await $('primary-destination').fill('Đà Nẵng');
    await $('start-date').fill('2030-06-10');
    await $('end-date').fill('2030-06-10');
    await expect($('trip-intracity-transport')).toHaveValue('car');
    await press($('manual-create-btn'));
    await pin('Điểm A','16.0606','108.2236');
    await $('activity-start').fill('08:00');
    await $('activity-end').fill('10:00');
    await press($('activity-save-btn'));
    await expect($('planner-activity')).toBeHidden();
    const car = transfer('car');
    await pin('Điểm B','16.0679','108.2237');
    const minutes = await routeMinutes(car,'car');
    await expect($('activity-start')).toHaveValue(clock(600+minutes));
    await $('activity-start').fill(clock(599+minutes));
    await $('activity-end').fill('11:00');
    await press($('activity-save-btn'));
    await expect($('activity-feedback')).toContainText(clock(600+minutes));
    await $('activity-start').fill(clock(600+minutes));
    await press($('activity-save-btn'));
    await expect($('planner-activity')).toBeHidden();
    await checkMap(minutes);
    for (const mode of ['motorbike','bike','foot']) {
      const response = transfer(mode);
      await $('planner-transport-mode').selectOption(mode);
      const changed = await routeMinutes(response,mode);
      await checkMap(changed);
      if (changed > minutes) await expect($('planner-map-routes')).toContainText('Bạn cần '+changed+' phút');
    }
    await $('planner-transport-mode').selectOption('car');
    await checkMap(minutes);
    await shot('map');
    if (mobile) await press($('planner-timeline-tab'));
    const saved = page.waitForResponse(r=>r.request().method()==='POST' && r.url().endsWith('/trips'));
    await press($('planner-save'));
    const res = await saved;
    assert.equal(res.status(),201,await res.text());
    await expect(page).toHaveURL(/\?id=/);
    const reload = transfer('car');
    await page.reload({waitUntil:'domcontentloaded'});
    await press($('planner-day-tabs').getByText('Ngày 1').first());
    assert.equal(await routeMinutes(reload,'car'),minutes);
    await expect($('planner-days').locator('.manual-leg').first()).toContainText(clock(600+minutes));
    await checkMap(minutes);
    await shot('saved');
    assert.deepEqual(errors,[]);
  } catch (e) {
    console.error(errors,await $('activity-feedback').textContent({timeout:1000}).catch(()=>''));
    await shot('error').catch(()=>{});
    throw e;
  }
});
