'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const {member,api,requireIsolation}=require('./community-test-client');
requireIsolation();
const baseURL='http://127.0.0.1:'+process.env.PORT;
test('Trang chủ, tìm kiếm, điều hướng di động và chuyển yêu cầu qua đăng nhập',async t=>{
  const list=(await api('/destinations?view=names')).data;
  assert.equal(list.length,34);
  assert.deepEqual(Object.keys(list[0]).sort(),['id','is_active','name']);
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({baseURL,viewport:{width:1366,height:800}});
  page.setDefaultTimeout(9000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    localStorage.setItem('traveltrip_theme_preference','dark');
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...rest) {
      if (type==='webgl2') return null;
      return original.call(this,type,...rest);
    };
  });
  await page.goto('/');
  await page.mouse.move(230,262);
  for (let i=1;i<=7;i++) {
    const dot=page.locator('[data-scene="'+(i%7)+'"]');
    await dot.click();
    await expect(page.locator('.voyage-pin span')).toHaveText(await dot.getAttribute('aria-label'));
    await expect(page.locator('.landscape.current')).toBeVisible();
  }
  assert.equal(await page.locator('.voyage-stage canvas').count(),0);
  await page.emulateMedia({colorScheme:'dark'});
  await page.evaluate(()=>TravelMotion.setReduced(true));
  await expect(page.locator('html')).toHaveCSS('color-scheme','light only');
  await expect(page.locator('[data-theme],.theme-switch,.theme-switch-drawer')).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-motion','reduced');
  await page.click('#site-search');
  await page.fill('.tt-search input','Ninh Bình');
  await page.press('.tt-search input','Enter');
  await page.waitForURL('**/explore.html?q=*');
  await expect(page.locator('#explore-cards-container')).toContainText('Ninh Bình');
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await page.click('#mobile-menu-btn');
  await page.click('.tt-mobile-contact');
  await expect(page.locator('#hotline-popup')).toBeVisible();
  await page.keyboard.press('Escape');
  const user=await member('Khách thử');
  await page.fill('#voyage-prompt','Từ Ninh Bình đi Hà Nội 2 ngày, 3 người, 6 triệu.');
  await page.click('.voyage-form [type=submit]');
  await page.fill('#login-email',user.email);
  await page.fill('#login-password',user.password);
  await page.click('#login-submit-btn');
  await expect(page.locator('#primary-destination')).toHaveValue('Hà Nội',{timeout:12000});
  await expect(page.locator('#start-location')).toHaveValue('Ninh Bình');
  await expect(page.locator('#group-size')).toHaveValue('3');
  await expect(page.locator('#group-budget')).toHaveValue('6000000');
  assert.deepEqual(errors,[]);
});
test('WebGL2 trên máy phù hợp và dừng khi giảm chuyển động',async t=>{
  const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  t.after(()=>browser.close());
  const page=await browser.newPage({baseURL,viewport:{width:1366,height:800}});
  await page.addInitScript(()=>{
    Object.defineProperties(navigator,{hardwareConcurrency:{value:8},deviceMemory:{value:8}});
  });
  await page.goto('/');
  if (!await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true}))) return t.skip('No WebGL2');
  await page.mouse.move(201,311);
  await expect(page.locator('.voyage-stage canvas.live')).toBeVisible({timeout:12000});
  await page.evaluate(()=>TravelMotion.setReduced(true));
  await expect(page.locator('.voyage-stage canvas')).toHaveCount(0);
});

test('Khách đăng nhập lại thấy nháp tư vấn trong đúng thẻ, không tự gửi',async t=>{
  const user=await member('Người hỏi đường');
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({baseURL});
  const text='Mùa nào đẹp ở Hà Giang?';
  await page.goto('/');
  await page.waitForFunction(()=>!!window.TravelAssistant);
  await page.fill('#voyage-prompt',text);
  await page.click('#voyage-advice');
  await page.fill('#login-email',user.email);
  assert.ok(!decodeURIComponent(page.url()).includes(text));
  await page.fill('#login-password',user.password);
  await page.click('#login-submit-btn');
  await expect(page.locator('.travel-assistant-compose input')).toHaveValue(text,{timeout:12000});
  await expect(page.locator('.travel-assistant-panel')).toBeVisible();
  await expect(page.locator('.travel-assistant-log [data-role=user]')).toHaveCount(0);
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('traveltrip:advice-draft')),null);
});
