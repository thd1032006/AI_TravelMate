'use strict';
const { test } = require('node:test');
const { chromium, expect } = require('@playwright/test');
const { randomUUID } = require('node:crypto');
const { mkdirSync } = require('node:fs');
const { requireIsolation } = require('./community-test-client');

test('Chromium • hồ sơ, ảnh, quyền riêng tư, đổi mật khẩu, đăng nhập lại và thiết bị di động', async () => {
  requireIsolation();
  const browser = await chromium.launch({headless:true});
  const baseURL = 'http://127.0.0.1:'+process.env.PORT;
  const context = await browser.newContext({baseURL, viewport:{width:1440,height:960}});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('dialog', dialog => dialog.accept());
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(45000);
  const el = id => page.locator('#'+id);
  const password = randomUUID()+'Aa1!';
  const email = 'ho-so@example.test';
  const captures = 'reports/travel-trip-2027/screenshots/';
  const capture = async name => {
    if (!process.env.TRAVEL_PROFILE_SCREENSHOTS) return;
    mkdirSync(captures,{recursive:true});
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:captures+name+'.png',animations:'disabled'});
  };
  try {
    await page.goto('/register.html',{waitUntil:'domcontentloaded'});
    const id = await page.evaluate(async ({email,password}) => {
      const user = await API.auth.register('Người dùng thử',email,password,password);
      return user.id;
    },{email,password});
    await page.goto('/profile.html',{waitUntil:'domcontentloaded'});
    const second = await page.context().newPage();
    second.on('pageerror', err => errors.push(err.message));
    await second.goto('/profile.html',{waitUntil:'domcontentloaded'});
    await expect(second.locator('#prof-name')).toHaveValue('Người dùng thử');
    await el('edit-profile').click();
    await el('prof-name').fill('Mai Anh');
    await el('prof-display_name').fill('Anh đi xa');
    await el('prof-city').fill('Đà Nẵng');
    await el('prof-phone').fill('abc');
    await expect(el('prof-phone')).toHaveAttribute('aria-invalid','true');
    await el('prof-phone').fill('');
    await el('prof-travel_style').fill('Du lịch tự túc');
    await el('prof-interests').fill('Săn mây, đi bộ, ẩm thực');
    await el('prof-bio').fill('Mình thích đi tàu và dành buổi sáng khám phá những khu chợ ven biển.');
    await el('btn-save-profile').click();
    await expect(el('prof-display-name')).toHaveText('Anh đi xa');
    await expect(second.locator('#prof-display-name')).toHaveText('Anh đi xa');
    await expect(second.locator('#header-user-name')).toHaveText('Anh đi xa');
    await el('edit-profile').click();
    await el('prof-name').fill('Hủy thay đổi');
    await el('cancel-profile').click();
    await expect(el('prof-name')).toHaveValue('Mai Anh');

    for (const kind of ['avatar','cover']) {
      await el('change-'+kind).click();
      await el('photo-file').setInputFiles('public/images/2027/'+(kind==='avatar'?'hoi-an':'sa-pa')+'.webp');
      await expect(el('photo-image')).toBeVisible();
      await el('zoom').fill('2');
      const frame = await page.locator('.photo-frame').boundingBox();
      const mid = [frame.x+frame.width/2,frame.y+frame.height/2];
      await page.mouse.move(...mid);
      await page.mouse.down();
      await page.mouse.move(mid[0]+28,mid[1]-10);
      await page.mouse.up();
      await expect(el('axis-x')).not.toHaveValue('50');
      if (kind==='cover') {
        await el('cover-focus').fill('62');
        await expect(el('cover-mobile')).toBeVisible();
        await capture('profile-cover');
      }
      if (kind==='avatar') await capture('profile-crop');
      await el('save-photo').click();
      await expect(el('photo-dialog')).not.toBeVisible();
    }
    await expect(page.locator('#header-user-avatar img')).toBeVisible();
    await expect(second.locator('#header-user-avatar img')).toBeVisible();
    await expect(second.locator('#prof-avatar-badge img')).toBeVisible();
    await expect(second.locator('#profile-landscape')).toHaveAttribute('src',/\/photos\//);
    await expect(second.locator('#profile-landscape')).toHaveCSS('object-position','62% 62%');
    await expect(el('profile-landscape')).toHaveAttribute('src',/\/photos\//);
    await page.reload();
    await expect(el('prof-city')).toHaveValue('Đà Nẵng');
    await expect(page.locator('#prof-avatar-badge img')).toBeVisible();
    await capture('profile-owner-desktop');
    for (const width of [320,360,375,390,430,768,1024,1366,1440,1920]) {
      await page.setViewportSize({width,height:844});
      await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (width===390) await capture('profile-owner-mobile');
    }
    await page.setViewportSize({width:320,height:700});
    await page.locator('.profile-help-dock .travel-assistant-launch').click();
    await expect(el('travel-assistant-panel')).toBeVisible();
    await page.locator('.travel-assistant-panel [data-act="close"]').click();
    await el('hotline-button').click();
    await expect(el('hotline-popup')).toHaveClass(/active/);
    await page.keyboard.press('Escape');
    await expect(el('hotline-popup')).not.toHaveClass(/active/);
    await page.setViewportSize({width:1366,height:900});
    for (const key of ['overview','trips','favorites','map','posts','notifications','privacy']) {
      await page.locator('.profile-sidebar [href="#'+key+'"]').click();
      await expect(el('tab-'+key)).toBeVisible();
    }
    const guest = await browser.newPage({baseURL});
    const url = '/traveler.html?id='+id;
    await guest.goto(url);
    await expect(guest.locator('#public-title')).toContainText('không công khai');
    await el('profile-public').check();
    await expect(el('view-public')).toBeVisible();
    await guest.reload();
    await expect(guest.locator('#prof-display-name')).toHaveText('Anh đi xa');
    await expect(guest.locator('#prof-avatar-badge img')).toBeVisible();
    await expect(guest.locator('#profile-landscape')).toHaveAttribute('src',/\/photos\//);
    await expect(guest.locator('#prof-location')).toBeHidden();
    if (process.env.TRAVEL_PROFILE_SCREENSHOTS) {
      await guest.evaluate(()=>document.fonts.ready);
      await guest.screenshot({path:captures+'profile-public.png',animations:'disabled'});
    }
    await expect(second.locator('#profile-public')).toBeChecked();
    await expect(guest.locator('body')).not.toContainText(email);
    await el('profile-public').uncheck();
    await expect(el('view-public')).not.toBeVisible();
    await guest.reload();
    await expect(guest.locator('#public-title')).toContainText('không công khai');
    await expect(second.locator('#profile-public')).not.toBeChecked();
    await guest.close();

    await page.locator('.profile-sidebar [href="#appearance"]').click();
    await expect(el('profile-theme')).toHaveCount(0);
    await page.emulateMedia({colorScheme:'dark'});
    await el('profile-motion').check();
    await expect(page.locator('html')).toHaveCSS('color-scheme','light only');
    await expect(page.locator('html')).toHaveAttribute('data-motion','reduced');
    await page.locator('.profile-sidebar [href="#security"]').click();
    const next = randomUUID()+'Aa1!';
    await el('current-password').fill(password);
    await el('new-password').fill(next);
    await el('confirm-new-password').fill(next);
    await el('btn-submit-change-pass').click();
    await expect(el('current-password')).toHaveValue('');
    await expect.poll(()=>page.evaluate(async ()=>(await API.request('/auth/me')).data.name)).toBe('Anh đi xa');
    await el('profile-logout').click();
    await page.waitForURL(baseURL+'/',{waitUntil:'domcontentloaded'});
    await expect(second).toHaveURL(/login\.html/);
    await second.close();
    await page.waitForLoadState('domcontentloaded');
    await page.evaluate(({email,next})=>API.auth.login(email,next),{email,next});
    await page.goto('/profile.html',{waitUntil:'domcontentloaded'});
    await expect(el('prof-name')).toHaveValue('Mai Anh');
    await expect(page.locator('#header-user-avatar img')).toBeVisible();
    await expect(el('profile-landscape')).toHaveCSS('object-position','62% 62%');
    await capture('profile-owner-reduced');
    for (const kind of ['avatar','cover']) {
      await el('change-'+kind).click();
      await el('delete-photo').click();
      await expect(el('photo-dialog')).not.toBeVisible();
    }
    await expect(el('prof-avatar-badge')).toHaveText('A');
    await expect(el('profile-landscape')).toHaveAttribute('src',/ha-giang.webp/);
    expect(errors).toEqual([]);
  } catch (err) {
    await capture('profile-test-failure');
    console.error(errors);
    throw err;
  } finally { await browser.close(); }
});
