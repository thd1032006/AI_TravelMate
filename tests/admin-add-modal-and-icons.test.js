'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, expect } = require('@playwright/test');
const { requireIsolation } = require('./community-test-client');

requireIsolation();

const ROOT = 'http://127.0.0.1:' + process.env.PORT;
const ADMIN_EMAIL = process.env.TRAVEL_TEST_ADMIN;
const ADMIN_PASSWORD = process.env.TRAVEL_TEST_PASSWORD;
const CAPTURE_DIR = process.env.VERIFY_CAPTURE_DIR || '';

// 1x1 PNG buffer for real upload verification
const TINY_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

test('Font Awesome icons & Add New Attraction modal flow (Cancel + Save with image upload)', async () => {
  const installed = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || (fs.existsSync(installed) ? installed : undefined),
    headless: true
  });

  const pageErrors = [];
  let uploadedUrlToClean = null;

  try {
    const context = await browser.newContext({
      baseURL: ROOT,
      viewport: { width: 1366, height: 900 }
    });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // 1. Admin logs in via Admin Portal
    await page.goto('/admin-login.html', { waitUntil: 'networkidle' });
    await page.locator('#admin-email').fill(ADMIN_EMAIL);
    await page.locator('#admin-password').fill(ADMIN_PASSWORD);
    await page.locator('#submit-btn').click();
    await expect(page).toHaveURL((u) => u.pathname === '/admin-dashboard.html');

    // 2. Verify header notification bell uses Font Awesome outline bell and font loaded cleanly
    const bellIcon = page.locator('.notification-bell > button i.fa-regular.fa-bell');
    await expect(bellIcon).toBeVisible();

    const fontMetrics = await page.evaluate(async () => {
      await document.fonts.ready;
      const bell = document.querySelector('.notification-bell > button i.fa-regular.fa-bell');
      const style = bell ? getComputedStyle(bell) : null;
      const box = bell ? bell.getBoundingClientRect() : null;
      const beforeStyle = bell ? getComputedStyle(bell, '::before') : null;
      return {
        fontFamily: style?.fontFamily || '',
        width: box?.width || 0,
        height: box?.height || 0,
        glyphContent: beforeStyle?.content || ''
      };
    });
    assert.match(fontMetrics.fontFamily, /Font Awesome/i);
    assert.ok(fontMetrics.width > 5 && fontMetrics.height > 5, 'Bell icon should render with non-zero box');
    assert.notEqual(fontMetrics.glyphContent, 'none');

    if (CAPTURE_DIR) {
      fs.mkdirSync(CAPTURE_DIR, { recursive: true });
      await page.screenshot({ path: path.join(CAPTURE_DIR, 'verify_header_bell.png') });
    }

    // 3. Open destination-detail in Admin Edit Mode
    await page.goto('/destination-detail.html?id=2&edit=true', { waitUntil: 'networkidle' });

    // Confirm navbar link icons use Font Awesome <i> (zero inline SVGs inside <a> nav links)
    const navStats = await page.evaluate(() => {
      const nav = document.querySelector('#main-nav');
      return {
        faCount: nav ? nav.querySelectorAll('a.nav-link i.fa-regular, a.nav-link i.fa-solid').length : 0,
        svgCount: nav ? nav.querySelectorAll('a.nav-link svg').length : -1
      };
    });
    assert.equal(navStats.faCount, 5);
    assert.equal(navStats.svgCount, 0);

    // 4. Switch to Attractions tab
    await page.locator('.nav-item-btn[data-tab="tab-attractions"]').click();
    const initialCount = await page.locator('#attractions-list-container .attraction-card').count();
    assert.ok(initialCount > 0, 'Destination should have existing attractions');

    // 5. Click "+ Thêm địa điểm du lịch mới" -> unified form modal opens
    await page.locator('button:has-text("Thêm địa điểm du lịch mới")').click();
    const addModal = page.locator('#admin-add-entity-modal');
    await expect(addModal).toBeVisible();
    await expect(addModal.locator('#aem-name')).toBeVisible();
    await expect(addModal.locator('#aem-address')).toBeVisible();
    await expect(addModal.locator('#aem-desc')).toBeVisible();
    await expect(addModal.locator('#aem-pick-img-btn')).toBeVisible();
    await expect(addModal.locator('#aem-img-url')).toBeVisible();
    await expect(addModal.locator('#aem-cancel-btn')).toHaveText(/Huỷ/);
    await expect(addModal.locator('#aem-save-btn')).toHaveText(/Lưu địa điểm/);

    const dialogBox = await addModal.locator('.aip-dialog').boundingBox();
    assert.ok(dialogBox && dialogBox.x >= 0 && dialogBox.y >= 0 && dialogBox.y < 400, 'Add modal dialog should render centered in viewport');

    if (CAPTURE_DIR) {
      await page.screenshot({ path: path.join(CAPTURE_DIR, 'verify_add_modal.png') });
    }

    // 6. Test Cancel button -> closes modal without adding anything
    await addModal.locator('#aem-name').fill('Địa điểm Test Huỷ');
    await addModal.locator('#aem-cancel-btn').click();
    await expect(addModal).toBeHidden();
    assert.equal(await page.locator('#attractions-list-container .attraction-card').count(), initialCount);
    assert.equal(await page.locator('#attractions-list-container').getByText('Địa điểm Test Huỷ').count(), 0);

    // 7. Open modal again, pick/upload image from library picker, fill details, click Save
    await page.locator('button:has-text("Thêm địa điểm du lịch mới")').click();
    await expect(addModal).toBeVisible();

    const uniqueName = `Thác Kiểm Thử ${Date.now()}`;
    await addModal.locator('#aem-name').fill(uniqueName);
    await addModal.locator('#aem-address').fill('Trùng Khánh, Cao Bằng');
    await addModal.locator('#aem-desc').fill('Thắng cảnh thiên nhiên được thêm qua modal hợp nhất.');

    await addModal.locator('#aem-pick-img-btn').click();
    const pickerModal = page.locator('.aip-backdrop:not(#admin-add-entity-modal)');
    await expect(pickerModal).toBeVisible();

    const uploadPromise = page.waitForResponse(
      (res) => res.url().includes('/upload') && res.request().method() === 'POST'
    );
    await pickerModal.locator('#aip-file-input').setInputFiles({
      name: 'modal-upload-test.png',
      mimeType: 'image/png',
      buffer: TINY_PNG_BUFFER
    });
    const uploadRes = await uploadPromise;
    assert.equal(uploadRes.status(), 200);
    const uploadJson = await uploadRes.json();
    assert.match(uploadJson.url, /^\/uploads\/img_/);
    uploadedUrlToClean = uploadJson.filename;

    await pickerModal.locator('#aip-confirm-btn').click();
    await expect(pickerModal).toBeHidden();
    await expect(addModal.locator('#aem-img-url')).toHaveValue(uploadJson.url);

    const savePromise = page.waitForResponse(
      (res) => res.url().includes('/admin/destinations/2') && res.request().method() === 'PUT'
    );
    await addModal.locator('#aem-save-btn').click();
    const saveRes = await savePromise;
    assert.equal(saveRes.status(), 200);
    await expect(addModal).toBeHidden();

    // Verify immediately in DOM and after page reload
    assert.equal(await page.locator('#attractions-list-container .attraction-card').count(), initialCount + 1);
    await expect(page.locator('#attractions-list-container').getByText(uniqueName)).toBeVisible();

    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('.nav-item-btn[data-tab="tab-attractions"]').click();
    await expect(page.locator('#attractions-list-container').getByText(uniqueName)).toBeVisible();

    assert.deepEqual(pageErrors, []);
  } finally {
    await browser.close();
    if (uploadedUrlToClean) {
      const f = path.join(__dirname, '..', 'public', 'uploads', uploadedUrlToClean);
      try { fs.unlinkSync(f); } catch {}
    }
  }
});
