'use strict';

const assert = require('node:assert/strict');
const { webcrypto } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { createContext, runInContext } = require('node:vm');
const PlannerModel = require('../public/js/planner-model');

const load = file => readFileSync(join(__dirname, '..', 'public', file), 'utf8');
const draft = {
  title: 'Hai người đi Đà Nẵng', startingLocation: 'Hà Nội', destination: 'Đà Nẵng',
  startDate: '2035-07-10', endDate: '2035-07-12', participants: 2, duration: 3,
  budget: 4000000, totalBudget: 4000000, budgetUnit: 'total',
  days: Array.from({ length: 3 }, (_, index) => ({ id: 'day-' + (index + 1), day: index + 1, activities: [] }))
};
const requestId = '150c0874-4c6c-4ea3-9d3f-5e715dfdd692';
const plain = value => JSON.parse(JSON.stringify(value));
const localKey = scope => 'travel-trip:editor:' + scope + ':local:' + requestId;
const tick = () => new Promise(resolve => setImmediate(resolve));

function storage() {
  const values = new Map();
  return {
    get length() { return values.size; },
    key: index => Array.from(values.keys())[index],
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  };
}

function createDocument() {
  const elements = new Map();
  const listeners = new Map();
  let focused = null;

  function makeNode(tag) {
    const attributes = new Map();
    const classes = new Set();
    const listenerLists = {};
    let text = '';
    let value = '';
    return {
      tagName: tag.toUpperCase(), dataset: {}, children: [], files: [], handlers: {}, hidden: false,
      disabled: false, checked: false, open: false, style: { setProperty() {} },
      classList: {
        add: (...names) => names.forEach(n => classes.add(n)),
        remove: (...names) => names.forEach(n => classes.delete(n)),
        toggle: (n, force) => {
          const on = force !== undefined ? Boolean(force) : !classes.has(n);
          if (on) classes.add(n); else classes.delete(n);
          return on;
        },
        contains: n => classes.has(n)
      },
      get className() { return [...classes].join(' '); },
      set className(val) {
        classes.clear();
        String(val || '').split(/\s+/).filter(Boolean).forEach(n => classes.add(n));
      },
      get value() { return value; },
      set value(input) { value = String(input); },
      get textContent() { return text + this.children.map(child => child.textContent).join(''); },
      set textContent(input) { text = String(input); this.replaceChildren(); },
      get lastElementChild() { return this.children.at(-1); },
      get nextElementSibling() { return null; },
      get previousElementSibling() { return null; },
      append(...children) {
        children.forEach(c => { if (c && typeof c === 'object') c.parentNode = this; });
        this.children.push(...children);
      },
      add(child) { if (!this.children.length) this.value = child.value; this.append(child); },
      replaceChildren(...children) {
        children.forEach(c => { if (c && typeof c === 'object') c.parentNode = this; });
        this.children = children;
      },
      remove() {
        if (!this.parentNode) return;
        this.parentNode.children = this.parentNode.children.filter(c => c !== this);
        this.parentNode = null;
      },
      setAttribute(name, input) { attributes.set(name, String(input)); },
      getAttribute(name) { return attributes.get(name) ?? null; },
      toggleAttribute(name, on) { if (on) attributes.set(name, ''); else attributes.delete(name); },
      querySelectorAll(selector) {
        const matching = node => {
          if (selector === '[aria-pressed="true"]') return node.getAttribute('aria-pressed') === 'true';
          if (selector === '[data-activity-id]') return node.dataset.activityId != null;
          if (selector.startsWith('.')) return node.className?.split(' ').includes(selector.slice(1));
          return node.tagName === selector.toUpperCase();
        };
        return this.children.flatMap(node => [...(matching(node) ? [node] : []), ...node.querySelectorAll(selector)]);
      },
      querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; },
      addEventListener(name, handler) {
        (listenerLists[name] ||= []).push(handler);
        this.handlers[name] = (...args) => {
          let last;
          for (const fn of listenerLists[name]) last = fn(...args);
          return last;
        };
      },
      dispatchEvent(event) { return this.handlers[event.type]?.(event); },
      focus() { focused = this; },
      closest() { return null; },
      scrollIntoView() {},
      reset() {},
      showModal() { this.open = true; },
      close() { this.open = false; },
      setCustomValidity(message) { this.validationMessage = message; },
      reportValidity() { this.focus(); }
    };
  }

  const html = load('planner.html');
  for (const match of html.matchAll(/<([a-z][a-z0-9]*)\b([^>]*\bid="([^"]+)"[^>]*)>/gi)) {
    const node = makeNode(match[1]);
    node.id = match[3];
    node.hidden = /\bhidden\b/.test(match[2]);
    const valMatch = match[2].match(/\bvalue="([^"]*)"/i);
    if (valMatch) node.value = valMatch[1];
    elements.set(node.id, node);
  }
  const styleGroup = elements.get('trip-style-group');
  const styleHtml = html.match(/id="trip-style-group"[^>]*>([\s\S]*?)<\/div>/)?.[1] || '';
  for (const match of styleHtml.matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)) {
    const node = makeNode('button');
    const styleVal = (match[1].match(/data-style="([^"]+)"/)?.[1] || '').replace(/&amp;/g, '&');
    const pressed = match[1].match(/aria-pressed="([^"]+)"/)?.[1] || 'false';
    node.dataset.style = styleVal;
    node.setAttribute('aria-pressed', pressed);
    node.textContent = styleVal;
    styleGroup?.append(node);
  }
  const mustRowsEl = elements.get('must-visit-rows');
  const mustInputEl = elements.get('must-visit-input');
  const mustDropEl = elements.get('must-visit-suggestions');
  if (mustRowsEl && mustInputEl && mustDropEl) {
    const row0 = makeNode('div');
    row0.className = 'planner-experience-row';
    mustInputEl.className = 'form-input planner-input-with-icon planner-experience-input';
    mustDropEl.className = 'planner-autocomplete-dropdown planner-experience-dropdown';
    row0.append(mustInputEl, mustDropEl);
    row0._input = mustInputEl;
    row0._dropdown = mustDropEl;
    mustRowsEl.append(row0);
  }
  const intraGroup = elements.get('trip-intracity-transport-group');
  const intraHtml = html.match(/id="trip-intracity-transport-group"[^>]*>([\s\S]*?)<\/div>/)?.[1] || '';
  for (const match of intraHtml.matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)) {
    const node = makeNode('button');
    const trVal = match[1].match(/data-intracity="([^"]+)"/)?.[1] || '';
    const pressed = match[1].match(/aria-pressed="([^"]+)"/)?.[1] || 'false';
    node.dataset.intracity = trVal;
    node.setAttribute('aria-pressed', pressed);
    node.textContent = match[2].replace(/<[^>]+>/g, '').trim() || trVal;
    intraGroup?.append(node);
  }
  const mapModeSelect = elements.get('planner-transport-mode');
  const mapModeHtml = html.match(/id="planner-transport-mode"[^>]*>([\s\S]*?)<\/select>/)?.[1] || '';
  for (const match of mapModeHtml.matchAll(/<option\b[^>]*value="([^"]+)"[^>]*>([^<]+)<\/option>/g)) {
    const opt = makeNode('option');
    opt.value = match[1];
    opt.textContent = match[2];
    mapModeSelect?.append(opt);
    if (!mapModeSelect.value) mapModeSelect.value = opt.value;
  }
  const loadingStepsEl = elements.get('ai-loading-steps');
  const loadingStepsHtml = html.match(/id="ai-loading-steps"[^>]*>([\s\S]*?)<\/ul>/)?.[1] || '';
  for (const match of loadingStepsHtml.matchAll(/<li([^>]*)>([\s\S]*?)<\/li>/g)) {
    const li = makeNode('li');
    li.textContent = match[2].replace(/<[^>]+>/g, '').trim();
    loadingStepsEl?.append(li);
  }
  function findById(node, id) {
    if (node.id === id) return node;
    for (const child of node.children) {
      const found = findById(child, id);
      if (found) return found;
    }
    return null;
  }
  const activityCancel = makeNode('button');
  activityCancel.closest = () => elements.get('planner-activity');
  const document = {
    get activeElement() { return focused; },
    createElement: makeNode,
    createTextNode: text => ({
      textContent: String(text ?? ''),
      children: [],
      dataset: {},
      className: '',
      querySelectorAll: () => [],
      querySelector: () => null,
      getAttribute: () => null
    }),
    getElementById(id) {
      if (elements.has(id)) return elements.get(id);
      for (const root of elements.values()) {
        const found = findById(root, id);
        if (found) return found;
      }
      return null;
    },
    querySelectorAll(selector) { return selector === '[data-close-dialog]' ? [activityCancel] : []; },
    addEventListener: (name, handler) => listeners.set(name, handler),
    dispatchEvent: event => listeners.get(event.type)?.(event)
  };
  return { document, makeNode, activityCancel };
}

const sampleTourismTypes = [
  { id: 1, code: 'SEA', name: 'Biển & Hải đảo', icon: '🏖️', description: 'Du lịch biển đảo' },
  { id: 2, code: 'MOU', name: 'Núi & Cao nguyên', icon: '🏔️', description: 'Du lịch núi rừng' },
  { id: 3, code: 'ECO', name: 'Khám phá & Sinh thái', icon: '🌿', description: 'Sinh thái' },
  { id: 4, code: 'HER', name: 'Di sản & Văn hóa', icon: '🏛️', description: 'Di sản' },
  { id: 5, code: 'RIV', name: 'Sông nước & Miệt vườn', icon: '🚤', description: 'Sông nước' },
  { id: 6, code: 'URB', name: 'Đô thị & Giải trí', icon: '🏙️', description: 'Đô thị' }
];

function startPlanner({
  id, create, update, generateItinerary, remote, onPlaceSearch, onExploreSuggestions, sessionStorage = storage(), localStorage = storage(),
  path = '/planner.html?local=' + requestId, seed = true, tourismTypes = sampleTourismTypes
} = {}) {
  const { document, makeNode, activityCancel } = createDocument();
  const history = [];
  const navigations = [];
  const mapUpdates = [];
  const selections = [];
  const origin = 'http://localhost';
  const scope = id ? 'user:' + id : 'guest';
  const key = localKey(scope);
  if (seed) localStorage.setItem(key, JSON.stringify({ plan: draft, updated: 1 }));
  const location = { origin, href: origin + path, assign: destination => navigations.push(destination) };
  const window = {
    location, crypto: webcrypto,
    TravelPlannerMap: { create: () => ({
      update: (days, filter, mode) => mapUpdates.push({ days: plain(days), filter, mode }),
      select: selected => selections.push(selected), invalidateSize() {}
    }) }
  };
  function Option(text, value) {
    const node = makeNode('option');
    node.textContent = text;
    node.value = value;
    return node;
  }
  const API = {
    auth: { getCurrentUser: () => id ? { id } : null, getToken: () => id ? 'session' : null },
    trips: { create, update, generateItinerary },
    places: {
      exploreSuggestions: async (dests, query, kind, limit) => onExploreSuggestions
        ? onExploreSuggestions({ destinations: dests, query, kind, limit })
        : { success: true, data: [], provinces: [] }
    },
    request: async route => {
      if (route === '/destinations') return { data: [] };
      if (route === '/destinations/tourism-types') return { data: tourismTypes };
      if (route.startsWith('/places/search?')) return onPlaceSearch ? onPlaceSearch(route) : { success: true, data: [] };
      return { data: remote };
    }
  };
  const context = createContext({
    window, document, location, API, Option, URL, URLSearchParams, Event, AbortController, crypto: webcrypto,
    requestAnimationFrame: callback => callback(), history: { replaceState: (_one, _two, address) => history.push(address) },
    sessionStorage, localStorage, setTimeout, clearTimeout, setInterval, clearInterval
  });
  runInContext(load('js/vietnam-admin-2025.js'), context);
  runInContext(load('js/itinerary-preview.js'), context);
  window.TravelItinerary.attachRevision = () => ({ setDay() {} });
  runInContext(load('js/planner-model.js'), context);
  runInContext(load('js/pages/planner.js'), context);
  document.dispatchEvent(new Event('DOMContentLoaded'));
  return {
    get: id => document.getElementById(id), hooks: window.TravelTripPlanner, activityCancel,
    history, navigations, mapUpdates, selections, localStorage, sessionStorage, key
  };
}

function requestSave(page) {
  return page.get('planner-save').handlers.click();
}

test('Lưu lỗi giữ nguyên bản nháp và gửi lại đúng một yêu cầu tạo', async () => {
  const calls = [];
  const page = startPlanner({
    id: 52,
    async create(payload) {
      calls.push(plain(payload));
      if (calls.length === 1) throw new Error('Mất kết nối');
      if (calls.length === 2) return { success: true, data: {} };
      return { success: true, data: { id: 81, version: 1 } };
    }
  });
  await requestSave(page);
  assert.match(page.get('planner-save-status').textContent, /Lưu thất bại.*Mất kết nối/);
  await requestSave(page);
  assert.match(page.get('planner-save-status').textContent, /chưa trả mã chuyến đi hợp lệ/);
  assert.equal(page.get('planner-workspace').hidden, false);
  assert.deepEqual(page.history, []);
  assert.equal(JSON.parse(page.localStorage.getItem(page.key)).plan.participants, 2);
  await requestSave(page);
  assert.match(page.get('planner-save-status').textContent, /Đã lưu vào tài khoản/);
  assert.deepEqual(page.history, ['/planner.html?id=81']);
  assert.deepEqual(calls, Array(3).fill(calls[0]));
  assert.equal(calls[0].requestId, requestId);
  assert.equal(page.localStorage.getItem(page.key), null);
});

test('Nhấn Lưu hai lần trong khi đang chờ chỉ gửi một yêu cầu', async () => {
  const calls = [];
  let acknowledge;
  const page = startPlanner({
    id: 52,
    create(payload) {
      calls.push(payload);
      return new Promise(resolve => { acknowledge = resolve; });
    }
  });
  const saving = requestSave(page);
  await requestSave(page);
  await tick();
  assert.match(page.get('planner-save-status').textContent, /Đang lưu/);
  assert.equal(page.get('planner-save').disabled, true);
  assert.equal(calls.length, 1);
  acknowledge({ success: true, data: { id: 82, version: 1 } });
  assert.equal(await saving, true);
  assert.deepEqual(page.history, ['/planner.html?id=82']);
});

test('Đăng nhập tiếp tục lưu chính bản nháp đã chọn với cùng mã yêu cầu', async () => {
  const guest = startPlanner({ create: () => assert.fail('Khách không gọi API lưu') });
  await requestSave(guest);
  const redirect = new URL(guest.navigations[0], 'http://localhost').searchParams.get('redirect');
  assert.equal(redirect, '/planner.html?resume=' + requestId);
  let created = 0;
  const user = startPlanner({
    id: 52, path: redirect, seed: false, sessionStorage: guest.sessionStorage, localStorage: guest.localStorage,
    async create(payload) {
      created++;
      assert.equal(payload.requestId, requestId);
      assert.equal(payload.totalBudget, 4000000);
      return { success: true, data: { id: 83, version: 1 } };
    }
  });
  await tick();
  assert.equal(created, 1);
  assert.equal(guest.sessionStorage.getItem('travel-trip:planner-login'), null);
  assert.deepEqual(user.history, ['/planner.html?id=83']);
});

test('Tạo lịch AI giữ hành trình, ngân sách và thông tin sau lỗi, xem trước rồi mới áp dụng', async () => {
  const sessionStorage = storage();
  sessionStorage.setItem('travel-trip:planner-form:guest', JSON.stringify({
    form: {
      ...draft, destinations: ['Đà Nẵng', 'Huế'], budgetTier: 'Cao cấp', travelStyle: 'Nghỉ dưỡng',
      interests: ['Biển & Hải đảo']
    }
  }));
  const calls = [];
  const dayTwo = { id: 'museum', title: '<img src=x onerror=alert(1)>', lat: 16, lng: 108 };
  const proposal = draft.days.map((day, index) => ({ ...day, activities: index === 1 ? [dayTwo] : [] }));
  const page = startPlanner({
    path: '/planner.html', seed: false, sessionStorage, create: () => assert.fail('Khách chỉ lưu bản nháp trên thiết bị'),
    async generateItinerary(payload) {
      calls.push(plain(payload));
      if (calls.length === 1) throw new Error('Thử lại sau');
      return { success: true, data: { ...payload, days: proposal } };
    }
  });
  await tick();
  const submit = page.get('trip-planner-form').handlers.submit;
  await submit({ preventDefault() {} });
  assert.match(page.get('planner-form-status').textContent, /Thử lại sau/);
  assert.equal(page.get('start-location').value, 'Hà Nội');
  assert.equal(page.get('primary-destination').value, 'Đà Nẵng');
  assert.equal(page.get('trip-budget-tier'), null, 'Đã loại bỏ phần chọn ngân sách khỏi Tùy chọn chuyến đi');
  await submit({ preventDefault() {} });
  assert.deepEqual(calls[0], calls[1]);
  assert.deepEqual(calls[0].destinations.map(stop => stop.name), ['Đà Nẵng', 'Huế']);
  assert.equal(calls[0].endingLocation, 'Huế');
  assert.equal(calls[0].startDate, '2035-07-10');
  assert.equal(calls[0].endDate, '2035-07-12');
  assert.equal(calls[0].travelStyle, 'Biển đảo & Nghỉ dưỡng');
  assert.ok(Array.isArray(calls[0].interests) && calls[0].interests.includes('Biển & Hải đảo'));
  assert.equal(page.get('planner-apply').hidden, false);
  assert.equal(page.hooks.getDraft(), null);
  const tabs = page.get('planner-day-tabs').children;
  tabs.find(tab => tab.textContent === 'Ngày 2').handlers.click();
  assert.equal(page.mapUpdates.at(-1).filter, 'day-2');
  assert.match(page.get('planner-days').textContent, /onerror=alert/);
  assert.equal(page.get('planner-days').querySelector('img'), null);
  page.get('planner-apply').handlers.click();
  assert.equal(page.hooks.getDraft().days[1].activities[0].id, dayTwo.id);
  assert.match(page.get('planner-save-status').textContent, /chỉ lưu trên thiết bị/);
});

test('Gợi ý tỉnh thành chỉ trong 34 tỉnh thành, hiển thị tên đơn giản và chặn tỉnh thành không thuộc 34 tỉnh', async () => {
  const html = load('planner.html');
  assert.equal(html.includes('planner-breadcrumb'), false, 'Đã bỏ breadcrumb Trang chủ / Chuyến đi của tôi');

  const page = startPlanner({ path: '/planner.html', seed: false });
  await tick();

  // 1. Gợi ý ở Nơi xuất phát khi nhập "Hà" -> chỉ hiện Hà Nội & Hà Tĩnh, không hiện Hà Giang/Hà Nam và không hiện miền
  const startInput = page.get('start-location');
  const startDrop = page.get('start-location-suggestions');
  startInput.value = 'Hà';
  startInput.handlers.input({ target: startInput });
  assert.equal(startDrop.hidden, false);
  const startTitles = startDrop.children.map(btn => btn.querySelector('.planner-autocomplete-title').textContent);
  assert.deepEqual(startTitles, ['Hà Nội', 'Hà Tĩnh']);
  assert.equal(startDrop.children[0].querySelector('.planner-autocomplete-sub'), null);
  assert.equal(startDrop.children[0].querySelector('.planner-autocomplete-badge'), null);

  // Nhập "h" thường -> chỉ hiển thị tỉnh bắt đầu bằng H trong 34 tỉnh
  startInput.value = 'h';
  startInput.handlers.input({ target: startInput });
  const hTitles = startDrop.children.map(btn => btn.querySelector('.planner-autocomplete-title').textContent);
  assert.ok(hTitles.includes('Hà Nội'));
  assert.ok(hTitles.includes('Hải Phòng'));
  assert.ok(!hTitles.includes('Hải Dương'), 'Không gợi ý tỉnh đã sáp nhập');
  assert.ok(!hTitles.includes('Thanh Hóa'), 'Nhập h không được gợi ý Thanh Hóa');

  // Chấp nhận gợi ý bằng click
  startDrop.children[0].handlers.click({ preventDefault() {} });
  assert.equal(startInput.value, hTitles[0]);
  assert.equal(startDrop.hidden, true);

  // 2. Gợi ý ở Điểm đến khi nhập "H" hoa
  const destInput = page.get('primary-destination');
  const destDrop = page.get('primary-destination-suggestions');
  destInput.value = 'H';
  destInput.handlers.input({ target: destInput });
  assert.equal(destDrop.hidden, false);
  const destTitles = destDrop.children.map(btn => btn.querySelector('.planner-autocomplete-title').textContent);
  assert.ok(destTitles.includes('Hà Nội'));
  assert.ok(destTitles.includes('Huế'));
  destInput.value = 'Đà Nẵng';

  // 3. Thêm điểm đến trên hành trình -> ẩn mặc định, bấm vào mới hiện ô đơn giản (không hiện hộp khu vực sáp nhập)
  const extraContainer = page.get('destination-fields');
  assert.equal(extraContainer.children.length, 0);
  page.get('add-destination').handlers.click();
  assert.equal(extraContainer.children.length, 1);
  const extraWrap = extraContainer.children[0];
  assert.equal(extraWrap.querySelector('.planner-region-scope'), null);
  const extraInput = extraWrap.querySelector('input');
  const extraDrop = extraWrap.querySelector('.planner-autocomplete-dropdown');
  extraInput.value = 'h';
  extraInput.handlers.input({ target: extraInput });
  assert.equal(extraDrop.hidden, false);
  assert.ok(extraDrop.children.some(btn => btn.querySelector('.planner-autocomplete-title').textContent === 'Hà Nội'));

  // Gợi ý thông minh tỉnh trước sáp nhập ("Hà Nam" -> "Ninh Bình (bao gồm khu vực Hà Nam cũ)") và từ chối địa điểm ngoài danh sách 34 tỉnh
  extraInput.value = 'Hà Nam';
  extraInput.handlers.input({ target: extraInput });
  assert.ok(extraDrop.children.some(btn => btn.querySelector('.planner-autocomplete-title').textContent.includes('Ninh Bình') && btn.querySelector('.planner-autocomplete-title').textContent.includes('Hà Nam')));

  page.get('start-date').value = '2035-07-10';
  page.get('end-date').value = '2035-07-12';
  extraInput.value = 'Thành phố Không Tồn Tại';
  page.get('manual-create-btn').handlers.click();
  assert.match(page.get('planner-form-status').textContent, /34 tỉnh thành/);
  assert.equal(page.hooks.getDraft(), null);

  // Xóa ô điểm đến thêm hoạt động bình thường
  const btns = extraWrap.querySelectorAll('button').filter(b => ['↑', '↓', 'Xóa'].includes(b.textContent));
  assert.equal(btns.length, 3);
  assert.equal(btns[0].disabled, false);
  assert.equal(btns[1].disabled, true);
  assert.equal(btns[2].disabled, false);
  btns[2].handlers.click();
  assert.equal(extraContainer.children.length, 0);
});

test('Tùy chọn chuyến đi loại bỏ ngân sách, cập nhật 6 phong cách gắn dữ liệu & nhu cầu tourism_types', async () => {
  const calls = [];
  const page = startPlanner({
    path: '/planner.html',
    seed: false,
    async generateItinerary(payload) {
      calls.push(plain(payload));
      return {
        success: true,
        data: { ...payload, days: draft.days }
      };
    }
  });
  await tick();

  // Kiểm tra đã loại bỏ các trường ngân sách & chi tiết tiền
  assert.equal(page.get('trip-budget'), null);
  assert.equal(page.get('trip-budget-tier'), null);
  assert.equal(page.get('budget-unit'), null);
  assert.equal(page.get('trip-participants'), null);
  assert.equal(page.get('end-mode'), null);
  assert.equal(page.get('activity-scope-all'), null, 'Đã loại bỏ ô Tìm toàn quốc');

  // Kiểm tra 6 phong cách & chủ đề chuyến đi gộp nhất quán (Mục 5) & cập nhật mô tả tác động AI
  const styleGroup = page.get('trip-style-group');
  const styles = styleGroup.children.map(b => b.dataset.style);
  assert.deepEqual(styles, [
    'Khám phá & Danh thắng',
    'Biển đảo & Nghỉ dưỡng',
    'Ẩm thực & Chợ đêm',
    'Văn hóa, Di sản & Tâm linh',
    'Thiên nhiên, Núi rừng & Sinh thái',
    'Gia đình & Trải nghiệm nhẹ nhàng'
  ]);
  assert.equal(page.get('trip-interests'), null, 'Mục Nhu cầu (sở thích) rời đã được gộp vào Phong cách & Chủ đề');
  styleGroup.handlers.click({ target: styleGroup.children[1] });
  styleGroup.handlers.click({ target: styleGroup.children[2] });
  assert.equal(styleGroup.children[0].getAttribute('aria-pressed'), 'true');
  assert.equal(styleGroup.children[1].getAttribute('aria-pressed'), 'true');
  assert.equal(styleGroup.children[2].getAttribute('aria-pressed'), 'true');
  assert.equal(page.get('trip-style').value, 'Khám phá & Danh thắng, Biển đảo & Nghỉ dưỡng, Ẩm thực & Chợ đêm');
  assert.match(page.get('trip-style-effect-note').textContent, /Biển đảo & Nghỉ dưỡng.*Ẩm thực & Chợ đêm/);

  // Kiểm tra khi gọi AI gợi ý gửi đủ nhiều phong cách & tự suy ra interests tương ứng
  page.get('start-location').value = 'Hà Nội';
  page.get('primary-destination').value = 'Đà Nẵng';
  page.get('start-date').value = '2035-07-10';
  page.get('end-date').value = '2035-07-12';
  await page.get('trip-planner-form').handlers.submit({ preventDefault() {} });
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].travelStyles, ['Khám phá & Danh thắng', 'Biển đảo & Nghỉ dưỡng', 'Ẩm thực & Chợ đêm']);
  assert.equal(calls[0].travelStyle, 'Khám phá & Danh thắng, Biển đảo & Nghỉ dưỡng, Ẩm thực & Chợ đêm');
  assert.ok(calls[0].interests.includes('Biển & Hải đảo'));
  assert.equal(calls[0].budgetTier, 'Vừa phải');
  assert.equal(calls[0].participants, 2);
});

test('Lưu nhanh giữ chỉnh sửa mới trong tab khi xác nhận cũ tới sau và lưu lại đúng phiên bản', async () => {
  const pendingKey = 'travel-trip:editor:user:52:pending:82';
  const remote = { ...draft, id: 82, status: 'planning', version: 1, isOwner: true };
  const sessionStorage = storage();
  sessionStorage.setItem(pendingKey, JSON.stringify({ plan: { ...remote, title: 'Tên sửa trước' }, version: 1 }));
  const writes = [];
  let acknowledge;
  const page = startPlanner({
    id: 52, path: '/planner.html?id=82', seed: false, remote, sessionStorage,
    update(_id, payload) {
      writes.push(plain(payload));
      if (writes.length > 1) return Promise.resolve({ success: true, data: { id: 82, version: 3 } });
      return new Promise(resolve => { acknowledge = resolve; });
    }
  });
  await tick();
  const saving = requestSave(page);
  await tick();
  assert.equal(writes[0].expectedVersion, 1);
  const point = { name: 'Cầu Rồng', place_id: 'place-cau-rong', address: 'Đà Nẵng', lat: 16.061111, lng: 108.226667 };
  const accept = async () => page.get('planner-activity-form').handlers.submit({ preventDefault() {}, submitter: {} });
  assert.equal(page.hooks.addPlace(point, 2), true);
  assert.match(page.get('planner-activity-heading').textContent, /Ngày 2/);
  const cancelledTitle = 'Địa điểm bị hủy';
  page.get('activity-name').value = cancelledTitle;
  page.activityCancel.handlers.click();
  assert.equal(page.hooks.getDraft().days[1].activities.length, 0);
  assert.equal(page.hooks.addPlace(point, 2), true);
  await accept();
  assert.equal(page.hooks.addPlace(point, 2), true);
  await accept();
  const activities = page.hooks.getDraft().days[1].activities;
  assert.equal(activities.length, 2);
  assert.notEqual(activities[0].id, activities[1].id);
  assert.equal(page.mapUpdates.at(-1).filter, 'day-2');
  assert.equal(page.mapUpdates.at(-1).days[1].activities[1].placeId, point.place_id);
  page.get('planner-days').querySelector('.planner-activity-link').handlers.click();
  assert.deepEqual(page.selections, [activities[0].id]);
  page.get('planner-map-tab').handlers.click();
  assert.equal(page.get('planner-columns').dataset.mobileView, 'map');
  page.get('planner-timeline-tab').handlers.click();
  assert.equal(page.get('planner-days').querySelector('[data-activity-id]').getAttribute('data-selected'), '');

  acknowledge({ success: true, data: { id: 82, version: 2 } });
  assert.equal(await saving, false);
  assert.match(page.get('planner-save-status').textContent, /chưa đồng bộ/);
  assert.equal(JSON.parse(sessionStorage.getItem(pendingKey)).plan.days[1].activities.length, 2);
  assert.equal(await requestSave(page), true);
  assert.equal(writes[1].expectedVersion, 2);
  assert.deepEqual(writes[1].days[1].activities.map(activity => activity.id), Array.from(activities, activity => activity.id));
  assert.equal(sessionStorage.getItem(pendingKey), null);
});

test('Ngày đi tính cả hai đầu, làm tròn giờ hiển thị và giữ ngày linh hoạt', () => {
  const M = PlannerModel;
  assert.equal(M.duration('2026-11-27', '2026-11-29'), 3);
  assert.equal(M.duration('2026-11-27', '2026-11-27'), 1);
  assert.equal(M.duration('2027-02-29', '2027-03-01'), 0);
  assert.deepEqual(M.times({ time: '9:05 – 10:30' }), ['09:05', '10:30']);
  assert.deepEqual(M.times({ start_time: '07:00', end_time: null }), ['07:00', '']);
  const flexible = M.normalize({ destination: 'Hà Nội', duration: 3 });
  assert.deepEqual(flexible.days.map(day => day.date), [null, null, null]);
  assert.equal(new Set(flexible.days.map(day => day.id)).size, 3);
  assert.match(M.defaultTitle('Hà Nội', 1), /1 ngày 0 đêm/);
});

test('Chuyển hoạt động cập nhật hai ngày và chi phí, giữ ID và báo chồng giờ', () => {
  const M = PlannerModel;
  const shared = { place: 'Cầu Rồng', lat: 16, lng: 108 };
  const first = { ...shared, id: 'am', start_time: '08:00', estimatedCost: 0 };
  const second = { ...shared, id: 'pm', start_time: '13:00', end_time: '14:00', estimatedCost: 50000 };
  const breakfast = { id: 'breakfast', title: 'Ăn sáng', start_time: '07:00', estimatedCost: null };
  const days = [{ id: 'first', activities: [first, second] }, { id: 'second', activities: [breakfast] }];
  const updated = M.move(days, 'first', 'pm', 'second', 0);
  assert.deepEqual(updated.map(day => day.activities.map(activity => activity.id)), [['am'], ['pm', 'breakfast']]);
  assert.deepEqual(M.costs([updated[0]]), { total: 0, known: 1, unknown: 0 });
  assert.deepEqual(M.costs([updated[1]]), { total: 50000, known: 1, unknown: 1 });
  assert.deepEqual(M.costs(updated), M.costs(days));
  assert.match(M.conflicts(updated[1].activities).get('breakfast'), /mâu thuẫn/);
  assert.equal(breakfast.start_time, '07:00');
  assert.equal(M.coordinates(breakfast), null);
});

test('Dời, thêm và rút ngắn ngày giữ thứ tự và ID, đổi tên gợi ý theo thời lượng', () => {
  const M = PlannerModel;
  const original = M.normalize({
    destination: 'Hà Nội', title: M.defaultTitle('Hà Nội', 3), generatedTitle: M.defaultTitle('Hà Nội', 3), startDate: '2026-11-27',
    days: [{ id: 'first', activities: [{ id: 'a' }] }, { id: 'second', activities: [] }, { id: 'third', activities: [{ id: 'c' }] }]
  });
  const later = M.resize(original, '2026-12-31', 4);
  assert.deepEqual(later.days.map(day => day.date), ['2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
  assert.deepEqual(later.days.slice(0, 3).map(day => day.id), ['first', 'second', 'third']);
  const short = M.resize(later, null, 2, 'move');
  assert.deepEqual(short.days.map(day => day.id), ['first', 'second']);
  assert.deepEqual(short.days.map(day => day.activities.map(activity => activity.id)), [['a'], ['c']]);
  assert.equal(short.endDate, null);
  assert.match(short.title, /2 ngày 1 đêm/);
  assert.equal(M.resize({ ...short, title: 'Tên tự đặt' }, null, 1, 'delete').title, 'Tên tự đặt');
});

test('Hiển thị màn hình chờ AI, tiêu đề đủ nơi xuất phát, ẩn dòng giới thiệu/chi phí dự kiến và đồng bộ phương tiện bản đồ', async () => {
  const html = load('planner.html');
  assert.equal(html.includes('planner-proposal-summary'), false, 'Đã loại bỏ dòng giới thiệu planner-proposal-summary');
  assert.ok(html.includes('id="ai-loading-overlay"'), 'Có màn hình chờ AI trực quan');
  assert.ok(html.includes('id="leg-transports-list"'), 'Có khung chọn phương tiện theo từng chặng trong Tùy chọn chuyến đi');
  assert.ok(html.includes('id="trip-intracity-transport-group"'), 'Có tùy chọn phương tiện nội thành trong Tùy chọn chuyến đi');

  assert.equal(PlannerModel.defaultTitle('Phú Thọ → Hà Nội', 3, 'Bắc Ninh'), 'Bắc Ninh → Phú Thọ → Hà Nội · 3 ngày 2 đêm');

  let resolveAi;
  const calls = [];
  const page = startPlanner({
    path: '/planner.html',
    seed: false,
    async generateItinerary(payload) {
      calls.push(plain(payload));
      return new Promise(resolve => { resolveAi = resolve; });
    }
  });
  await tick();
  page.get('start-location').value = 'Bắc Ninh';
  page.get('primary-destination').value = 'Phú Thọ';
  page.get('add-destination').handlers.click();
  page.get('destination-fields').children[0]._input.value = 'Hà Nội';
  page.get('start-date').value = '2035-08-01';
  page.get('end-date').value = '2035-08-03';

  const motoBtn = page.get('trip-intracity-transport-group').children.find(b => b.dataset.intracity === 'motorbike');
  assert.ok(motoBtn);
  page.get('trip-intracity-transport-group').handlers.click({ target: motoBtn });
  assert.equal(page.get('trip-intracity-transport').value, 'motorbike');

  const pendingGen = page.get('trip-planner-form').handlers.submit({ preventDefault() {} });
  await tick();
  assert.equal(page.get('ai-loading-overlay').hidden, false, 'Màn hình chờ AI bật khi đang tạo đề xuất');
  assert.match(page.get('ai-loading-route').textContent, /Bắc Ninh → Phú Thọ → Hà Nội · 3 ngày/);

  const proposalDays = [
    { id: 'd1', day: 1, date: '2035-08-01', title: 'Bắc Ninh', destinations: ['Bắc Ninh'], activities: [{ id: 'a1', time: '08:30 - 10:30', place: 'Chùa Dâu', estimatedCost: 50000 }] },
    { id: 'd2', day: 2, date: '2035-08-02', title: 'Phú Thọ', destinations: ['Phú Thọ'], activities: [{ id: 'a2', time: '09:00 - 11:30', place: 'Đền Hùng' }] },
    { id: 'd3', day: 3, date: '2035-08-03', title: 'Hà Nội', destinations: ['Hà Nội'], activities: [{ id: 'a3', time: '09:00 - 11:00', place: 'Hồ Hoàn Kiếm' }] }
  ];
  resolveAi({
    success: true,
    data: {
      ...calls[0],
      title: 'Bắc Ninh → Phú Thọ → Hà Nội · 3 ngày 2 đêm',
      transportMode: 'motorbike',
      transport: 'Xe máy',
      days: proposalDays
    }
  });
  await pendingGen;
  assert.equal(page.get('ai-loading-overlay').hidden, true, 'Màn hình chờ AI ẩn sau khi nhận kết quả');
  assert.equal(page.get('planner-title').textContent, 'Bắc Ninh → Phú Thọ → Hà Nội · 3 ngày 2 đêm');
  assert.equal(page.get('planner-transport-mode').value, 'motorbike', 'Bản đồ tự chọn đúng Xe máy theo Tùy chọn chuyến đi');
  assert.equal(page.mapUpdates.at(-1).mode, 'motorbike');
  assert.doesNotMatch(page.get('planner-days').textContent, /Dự kiến |Chi phí dự kiến|Chi phí chưa nhập/);

  // Overview must not render "Chi phí dự kiến"
  page.get('planner-day-tabs').children.find(t => t.textContent === 'Tổng quan').handlers.click();
  assert.doesNotMatch(page.get('planner-overview').textContent, /Chi phí dự kiến/);
});

test('Modal Địa điểm trong danh mục giới hạn theo các tỉnh thành hành trình (Trường hợp 1 & 2) và trải nghiệm Khám phá nhiều dòng', async () => {
  const searchUrls = [];
  const exploreCalls = [];
  const calls = [];
  const localPlan = {
    title: 'Phú Thọ → Bắc Ninh → Hà Nội · 3 ngày 2 đêm',
    startingLocation: 'Phú Thọ',
    destination: 'Bắc Ninh → Hà Nội',
    destinations: [{ name: 'Bắc Ninh' }, { name: 'Hà Nội' }],
    startDate: '2035-08-01',
    endDate: '2035-08-03',
    duration: 3,
    isOwner: true,
    days: [
      { id: 'd1', day: 1, destinations: ['Phú Thọ'], activities: [] },
      { id: 'd2', day: 2, destinations: ['Bắc Ninh'], activities: [] },
      { id: 'd3', day: 3, destinations: ['Hà Nội'], activities: [] }
    ]
  };
  const ls = storage();
  ls.setItem(localKey('guest'), JSON.stringify({ plan: localPlan, updated: 1 }));
  const page = startPlanner({
    localStorage: ls,
    seed: false,
    onPlaceSearch(url) {
      searchUrls.push(url);
      return {
        success: true,
        data: [
          { place_id: 'poi:pt:hung', name: 'Đền Hùng', destination_name: 'Phú Thọ', coord_status: 'verified', lat: 21.36, lng: 105.32 },
          { place_id: 'poi:bn:dau', name: 'Chùa Dâu', destination_name: 'Bắc Ninh', coord_status: 'verified', lat: 21.03, lng: 106.03 }
        ]
      };
    },
    onExploreSuggestions(req) {
      exploreCalls.push(plain(req));
      return {
        success: true,
        data: [
          { name: 'Cá lăng sông Lô', kind: 'cuisine', kindLabel: 'Ẩm thực', provinceName: 'Phú Thọ', subtitle: 'Phú Thọ · Đặc sản' },
          { name: 'Hội Lim', kind: 'festival', kindLabel: 'Lễ hội truyền thống', provinceName: 'Bắc Ninh', subtitle: 'Bắc Ninh · Lễ hội' }
        ]
      };
    },
    async generateItinerary(payload) {
      calls.push(plain(payload));
      return { success: true, data: { ...payload, days: localPlan.days } };
    }
  });
  await tick();

  // Open "+ Thêm hoạt động" on Day 1
  page.get('planner-days').querySelector('button').handlers.click();
  const provSelect = page.get('activity-province-select');
  assert.ok(provSelect);
  assert.deepEqual(provSelect.children.map(o => o.value), ['', 'Phú Thọ', 'Bắc Ninh', 'Hà Nội']);
  assert.equal(provSelect.value, '');

  // Trường hợp 2: không chọn tỉnh trong select -> tìm trong 3 tỉnh thành ngoài hành trình
  page.get('activity-place-search').value = 'Đền';
  page.get('activity-place-search').handlers.input({ target: page.get('activity-place-search') });
  await new Promise(r => setTimeout(r, 230));
  assert.ok(searchUrls.at(-1).includes('destinations=Ph%C3%BA+Th%E1%BB%8D%2CB%E1%BA%AFc+Ninh%2CH%C3%A0+N%E1%BB%99i'));
  assert.ok(searchUrls.at(-1).includes('scope=day'));

  // Khi chọn địa điểm ở Phú Thọ -> dropdown tỉnh thành tự động chọn Phú Thọ
  const firstPlaceBtn = page.get('activity-results').querySelector('.planner-place-option');
  firstPlaceBtn.handlers.click();
  assert.equal(provSelect.value, 'Phú Thọ');

  // Trường hợp 1: người dùng tự chọn Bắc Ninh trong dropdown -> chỉ tìm trong Bắc Ninh
  provSelect.value = 'Bắc Ninh';
  provSelect.handlers.change({ target: provSelect });
  await new Promise(r => setTimeout(r, 230));
  assert.ok(searchUrls.at(-1).includes('destination=B%E1%BA%AFc+Ninh'));
  assert.ok(searchUrls.at(-1).includes('scope=day'));

  // Kiểm tra thêm nhiều trải nghiệm mong muốn lấy gợi ý từ mục Khám phá của 3 tỉnh thành
  page.get('planner-back')?.handlers.click?.();
  page.get('planner-create').hidden = false;
  page.get('start-location').value = 'Phú Thọ';
  page.get('primary-destination').value = 'Bắc Ninh';
  page.get('add-destination').handlers.click();
  page.get('destination-fields').children[0]._input.value = 'Hà Nội';
  page.get('start-date').value = '2035-08-01';
  page.get('end-date').value = '2035-08-03';
  await page.get('must-visit-input').handlers.focus();
  assert.deepEqual(exploreCalls.at(-1).destinations, ['Phú Thọ', 'Bắc Ninh', 'Hà Nội']);
  page.get('must-visit-input').value = 'Cá lăng sông Lô';
  page.get('add-must-visit-btn').handlers.click();
  const extraExpRow = page.get('must-visit-rows').children.at(-1);
  extraExpRow._input.value = 'Hội Lim';
  await page.get('trip-planner-form').handlers.submit({ preventDefault() {} });
  assert.deepEqual(calls.at(-1).mustVisit, ['Cá lăng sông Lô', 'Hội Lim']);
});

test('Danh mục → thêm điểm → lưu → mở lại giữ trạng thái tọa độ, cổng và phà', async () => {
  const {tripFields,tripDays} = require('../api/services/trip-planner.db');
  const page = startPlanner();
  const gate = {lat:16.04,lng:108.25,verified:true};
  const places = [
    {place_id:'p1',name:'Điểm có cổng',access_point:gate,access_unknown:true,ferry_required:0},
    {place_id:'p2',name:'Điểm có phà',ferryRequired:true}
  ];
  for (const place of places) {
    assert.ok(page.hooks.addPlace({...place,coord_status:'verified',lat:16.02,lng:108.21},1));
    await page.get('planner-activity-form').handlers.submit({preventDefault(){},submitter:{}});
  }
  const saved = tripFields(plain(page.hooks.getDraft()));
  const [first,second] = PlannerModel.normalize({days:tripDays(saved)}).days[0].activities;
  assert.equal(first.coord_status,'verified');
  assert.deepEqual(first.accessPoint,gate);
  assert.equal(first.accessUnknown,true);
  assert.equal(first.ferryRequired,false);
  assert.equal(second.ferryRequired,true);
  assert.equal(second.ferry_required,true);

  // Reopen with a custom title, change notes, then replace the venue.
  first.title = 'Buổi sáng ở cổng chính';
  const store = storage();
  store.setItem(localKey('guest'),JSON.stringify({plan:{...draft,days:[{...draft.days[0],activities:[first,second]}]}}));
  const reopened = startPlanner({localStorage:store,seed:false,onPlaceSearch:async()=>({
    data:[{name:'Điểm mới',place_id:'p3',coord_status:'verified',lat:16.01,lng:108.24}]
  })});
  const timeline = reopened.get('planner-days');
  const edit = () => timeline.querySelector('.planner-inline-edit-btn').handlers.click();
  const click = label => timeline.querySelectorAll('button').find(b => b.textContent === label).handlers.click();
  edit();
  const notes = timeline.querySelector('.planner-inline-editor').querySelector('textarea');
  notes.value = 'Hẹn ở cổng chính';
  notes.handlers.input();
  click('Lưu thay đổi');
  const afterEdit = plain(reopened.hooks.getDraft()).days[0].activities[0];
  assert.equal(afterEdit.notes,notes.value);
  assert.equal(afterEdit.placeId,'p1');
  assert.deepEqual(afterEdit.accessPoint,gate);
  edit();
  await click('Tìm địa điểm trong danh mục');
  timeline.querySelector('.planner-place-option').handlers.click();
  click('Lưu thay đổi');
  const replaced = plain(reopened.hooks.getDraft()).days[0].activities[0];
  assert.equal(replaced.placeId,'p3');
  assert.equal(replaced.accessPoint,null);
  assert.equal(replaced.access_point,null);
  assert.equal(replaced.accessUnknown,false);
});

test('Không dùng số đo một phần để kết luận kịp giờ',()=>{
  const a = {lat:18.7,lng:105.7,startTime:'08:00',endTime:'09:00'};
  const b = {lat:18.8,lng:105.8,startTime:'09:05'};
  const leg = PlannerModel.evaluateLeg(a,b,{kind:'partial',durationSeconds:1500,distanceMeters:30000,
    message:'Đã có đường đến bến · Chưa xác minh tuyến tàu'});
  assert.equal(leg.durationMinutes,null);
  assert.equal(leg.distanceMeters,null);
  assert.equal(leg.isTravelTimeTight,false);
  assert.equal(leg.isFar,false);
  assert.match(leg.summary,/đường đến bến/);
});
