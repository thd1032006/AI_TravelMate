'use strict';
// node --expose-gc tests/isolated-server.js --test tests/editorial-2027.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium, expect } = require('@playwright/test');
const { member, requireIsolation } = require('./community-test-client');
requireIsolation();

const baseURL = 'http://127.0.0.1:' + process.env.PORT;
const widths = [320, 360, 375, 390, 430, 768, 1024, 1366, 1440, 1920];
const failures = [];
const captures = process.env.TT_EDITORIAL_CAPTURE;
const go = (page, route) => page.goto(route, {waitUntil: 'domcontentloaded'});
let browser, visitor, traveler, admin;

async function pageWithErrors() {
  const page = await browser.newPage({baseURL, viewport:{width:1366,height:900}, reducedMotion:'reduce'});
  page.setDefaultTimeout(12000);
  page.on('pageerror', error => failures.push([new URL(page.url()).pathname, error.message]));
  page.on('response', response => {
    if (response.status() >= 400 && response.request().resourceType() !== 'document') {
      failures.push([response.status(),new URL(response.url()).pathname]);
    }
  });
  return page;
}

async function check(page, label) {
  await page.evaluate(() => document.fonts.ready);
  for (const width of widths) {
    await page.setViewportSize({width, height:width < 768 ? 844 : 900});
    const excess = await page.evaluate(async () => {
      await new Promise(requestAnimationFrame);
      return document.documentElement.scrollWidth - window.innerWidth;
    });
    if (excess > 1) failures.push([label, width, 'overflow', excess]);
    if (captures && [390,1366].includes(width)) {
      await page.screenshot({path:path.join(captures, label + '-' + width + '.jpg'), quality:81});
    }
    if (width === 390) {
      await page.emulateMedia({colorScheme:'dark'});
      await expect(page.locator('html')).toHaveCSS('color-scheme','light only');
      if (captures) await page.screenshot({path:path.join(captures,label+'-system-dark.jpg'), quality:81});
      await page.emulateMedia({colorScheme:'light'});
      await expect(page.locator('html')).toHaveCSS('color-scheme','light only');
    }
  }
  await page.setViewportSize({width:1366,height:900});
}

test.before(async () => {
  browser = await chromium.launch({headless:true, executablePath:process.env.CHROME_BIN || undefined});
  visitor = await pageWithErrors();
  traveler = await pageWithErrors();
  admin = await pageWithErrors();
  if (captures) fs.mkdirSync(captures,{recursive:true});
});

test('Tìm tin không dấu, đọc và đóng bằng bàn phím', async () => {
  await go(visitor, '/news.html');
  const title = visitor.locator('#news-focus h2');
  await expect(title).toBeVisible();
  await check(visitor, 'news');
  const text = await title.innerText();
  await visitor.locator('#news-search').fill('hzkxqx');
  await expect(visitor.locator('#news-status')).toContainText('Không tìm thấy');
  await visitor.locator('#news-search').fill(text.normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d').slice(0,32));
  await visitor.locator('#news-focus button').click();
  await expect(visitor.locator('#news-reader h2')).toHaveText(text);
  await visitor.keyboard.press('Escape');
  await expect(visitor.locator('#news-reader')).toBeHidden();
});

test('Dự báo, chọn ngày, đổi điểm đến và trang lỗi', async () => {
  await go(visitor, '/weather.html');
  const rows = visitor.locator('.tw-daily-row');
  await expect(rows).toHaveCount(7);
  await check(visitor, 'weather');
  await rows.first().press('ArrowRight');
  await expect(rows.nth(1)).toHaveAttribute('aria-pressed','true');
  await expect(visitor.locator('.tw-hourly-panel')).toHaveAttribute('data-active-date', await rows.nth(1).getAttribute('data-date'));
  await visitor.locator('[data-location="Hà Nội"]').click();
  await expect(visitor.locator('.tw-hero .tw-location-name')).toContainText('Hà Nội');
  await visitor.locator('#travel-data-days').selectOption('3');
  await visitor.locator('#travel-data-form button').click();
  await expect(rows).toHaveCount(3);
  await go(visitor, '/404.html');
  await expect(visitor.locator('main a')).toHaveAttribute('href','/');
  await check(visitor, 'lost');
});

test('Đăng nhập quản trị, thống kê và danh sách tài khoản', async () => {
  await go(admin, '/admin-dashboard.html');
  await expect(admin).toHaveURL(/admin-login/);
  await check(admin, 'admin-login');
  await admin.locator('#admin-email').fill(process.env.TRAVEL_TEST_ADMIN);
  await admin.locator('#admin-password').fill(process.env.TRAVEL_TEST_PASSWORD);
  await admin.locator('#submit-btn').click();
  await expect(admin.locator('#admin-coverage progress')).toHaveCount(2);
  await check(admin, 'admin');
  await admin.locator('[data-tab="admin-tab-users"]').click();
  await expect(admin.locator('#users-tbody .tt-author-photo').first()).toBeVisible();
  await admin.locator('#admin-user-search').fill('không có tài khoản');
  await expect(admin.locator('#users-tbody')).toContainText('Không tìm thấy');
  await check(admin, 'admin-empty-search');
  await go(admin, '/admin.html');
  await expect(admin).toHaveURL(/admin-dashboard/);
});

test('Đánh giá có ảnh, kiểm duyệt, lưu bài, bình luận và bỏ lưu', async () => {
  const user = await member('Khách thử nghiệm');
  await go(traveler, '/news.html');
  await traveler.evaluate(async ({email,password}) => { await API.auth.login(email,password); }, user);
  const file = path.resolve(__dirname, '../public/images/2027/ha-long-sm.webp');
  const avatar = await traveler.evaluate(async image => {
    const result = await API.request('/auth/profile/avatar', {method:'PUT', body:JSON.stringify({image})});
    return location.origin + result.data.avatar;
  }, 'data:image/webp;base64,' + fs.readFileSync(file).toString('base64'));
  await go(traveler, '/review.html?destinationName=' + encodeURIComponent('Hạ Long'));
  await expect(traveler.locator('#review-location')).toHaveText('tại Hạ Long');
  await check(traveler, 'review');
  await traveler.locator('[data-rating="5"]').click();
  await expect(traveler.locator('[data-rating="5"]')).toHaveAttribute('aria-pressed','true');
  const title = 'Ngày nắng bên vịnh';
  await traveler.locator('#review-title').fill(title);
  await traveler.locator('#review-content').fill('Dọc theo bờ vịnh có nhiều cung đường yên tĩnh để dạo bộ, ngắm tàu thuyền và chụp ảnh.');
  await traveler.locator('#file-input').setInputFiles([file, file]);
  await expect(traveler.locator('.review-image-remove')).toHaveCount(2);
  await traveler.locator('.review-image-remove').first().click();
  await expect(traveler.locator('.review-image-remove')).toHaveCount(1);
  await traveler.locator('#submit-btn').click();
  await expect(traveler.locator('#review-success-title')).toContainText('chờ được phê duyệt');
  await go(admin, '/admin-dashboard.html#community');
  await admin.locator('[data-comm-subtab="reviews"]').click();
  const row = admin.locator('#reviews-tbody tr').filter({hasText:title});
  await row.getByRole('button',{name:'Duyệt',exact:true}).click();
  await expect(row).toContainText('Hiển thị');
  await go(traveler, '/review.html');
  const recent = traveler.locator('#recent-reviews-grid .trip-card').filter({hasText:title});
  await expect(recent.locator('.tt-author-photo img')).toHaveAttribute('src',avatar);
  await recent.locator('button').click();
  await expect(traveler.locator('#tt-pr-title')).toHaveText(title);
  await expect(traveler.locator('#tt-pr-avatar img')).toHaveAttribute('src',avatar);
  await expect(traveler.locator('#tt-pr-close')).toBeFocused();
  await traveler.keyboard.press('Escape');
  await expect(traveler.locator('#tt-pr-title')).toBeHidden();
  await expect(recent.locator('button')).toBeFocused();
  await go(traveler, '/community.html?tab=mine');
  const card = traveler.locator('.post-card').filter({hasText:title});
  await expect(card).toBeVisible();
  await expect(card.locator('.tt-author-photo img')).toHaveAttribute('src',avatar);
  await expect(card.locator('.post-card-img')).toBeVisible();
  await card.locator('[data-save]').click();
  await expect(card.locator('[data-save]')).toHaveAttribute('aria-pressed','true');
  await traveler.locator('[data-tab=saved]').click();
  await traveler.reload({waitUntil:'domcontentloaded'});
  await expect(card.locator('[data-save]')).toHaveAttribute('aria-pressed','true');
  await card.locator('.post-card-title button').click();
  await traveler.locator('#comment-input-content').fill('Tôi thích đi bộ lúc bình minh.');
  await traveler.locator('#btn-submit-comment').click();
  await expect(traveler.locator('.discussion-comment .tt-author-photo img')).toHaveAttribute('src',avatar);
  await traveler.locator('#modal-read-post [aria-label="Đóng"]').click();
  await expect(traveler.locator('#community-popular')).toBeVisible();
  await check(traveler, 'community');
  await card.locator('[data-save]').click();
  await expect(traveler.locator('#community-empty-box')).toBeVisible();
});

test.after(async () => {
  await browser?.close();
  assert.deepEqual(failures, []);
});
