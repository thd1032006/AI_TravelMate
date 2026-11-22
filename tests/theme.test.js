'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../public/js/theme-switcher.js'), 'utf8');
const preferenceKey = 'traveltrip_theme_preference';

function openPage({ dark = false, storage = new Map(), blocked = false } = {}) {
  const root = { dataset: {}, style: {} };
  const events = [];
  const documentListeners = new Map();
  const systemListeners = [];
  const media = {
    matches: dark,
    addEventListener(type, listener) { systemListeners.push(listener); },
  };
  const document = {
    documentElement: root,
    readyState: 'loading',
    querySelectorAll: () => [],
    addEventListener(type, listener) {
      const listeners = documentListeners.get(type) || [];
      listeners.push(listener);
      documentListeners.set(type, listeners);
    },
  };
  const window = {
    addEventListener() {},
    dispatchEvent(event) { events.push(event.detail.effectiveTheme); },
  };
  const context = vm.createContext({
    window, document,
    matchMedia: () => media,
    localStorage: {
      getItem(key) {
        if (blocked) throw new Error('Trình duyệt chặn lưu trữ');
        return storage.get(key) || null;
      },
      setItem(key, value) {
        if (blocked) throw new Error('Trình duyệt chặn lưu trữ');
        storage.set(key, value);
      },
      removeItem(key) {
        if (blocked) throw new Error('Trình duyệt chặn lưu trữ');
        storage.delete(key);
      },
    },
    CustomEvent: class { constructor(type, options) { Object.assign(this, { type, ...options }); } },
  });
  vm.runInContext(source, context);
  return { root, events, window, media, systemListeners, documentListeners, context };
}

test('khách mới nhận giao diện hệ điều hành ngay khi chạy script trong head', () => {
  const { root } = openPage({ dark: true });
  assert.equal(root.dataset.theme, 'dark');
  assert.equal(root.style.colorScheme, 'dark');
});

test('một lượt đổi tạo một trạng thái, số lượt lẻ/chẵn và tải lại đều nhất quán', () => {
  const storage = new Map();
  const page = openPage({ storage });
  page.events.length = 0;
  for (let count = 1; count <= 7; count++) {
    page.window.ThemeSwitcher.cycleTheme();
    assert.equal(page.root.dataset.theme, count % 2 ? 'dark' : 'light');
    assert.equal(page.events.length, count);
  }
  assert.equal(storage.get(preferenceKey), 'dark');
  assert.equal(openPage({ storage }).root.dataset.theme, 'dark');
});

test('lựa chọn sáng ưu tiên hệ điều hành tối sau khi mở trang khác', () => {
  const storage = new Map();
  const first = openPage({ dark: true, storage });
  first.window.ThemeSwitcher.cycleTheme();
  assert.equal(first.root.dataset.theme, 'light');
  assert.equal(openPage({ dark: true, storage }).root.dataset.theme, 'light');
});

test('chuyển tiếp từ khóa cũ hợp lệ và ưu tiên lựa chọn chính hợp lệ', () => {
  const storage = new Map([[preferenceKey, 'invalid'], ['travelmate_theme', 'dark'], ['theme', 'light']]);
  assert.equal(openPage({ storage }).root.dataset.theme, 'dark');
  assert.equal(storage.get(preferenceKey), 'dark');
  storage.set(preferenceKey, 'light');
  assert.equal(openPage({ storage, dark: true }).root.dataset.theme, 'light');
});

test('lưu trữ bị chặn vẫn đổi được giao diện trong trang', () => {
  const { root, window } = openPage({ dark: true, blocked: true });
  window.ThemeSwitcher.cycleTheme();
  assert.equal(root.dataset.theme, 'light');
  window.ThemeSwitcher.cycleTheme();
  assert.equal(root.dataset.theme, 'dark');
});

test('nạp script lặp không đăng ký thêm lần khởi tạo và vẫn theo hệ điều hành khi chưa chọn', () => {
  const page = openPage();
  const controller = page.window.ThemeSwitcher;
  vm.runInContext(source, page.context);
  assert.equal(page.window.ThemeSwitcher, controller);
  assert.equal(page.documentListeners.get('DOMContentLoaded').length, 1);
  assert.equal(page.systemListeners.length, 1);
  page.media.matches = true;
  page.systemListeners[0]();
  assert.equal(page.root.dataset.theme, 'dark');
  controller.setTheme('light');
  page.systemListeners[0]();
  assert.equal(page.root.dataset.theme, 'light');
});
