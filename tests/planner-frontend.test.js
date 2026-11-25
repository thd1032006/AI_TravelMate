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
    let text = '';
    let value = '';
    return {
      tagName: tag.toUpperCase(), dataset: {}, children: [], files: [], handlers: {}, hidden: false,
      disabled: false, checked: false, open: false, style: { setProperty() {} },
      get value() { return value; },
      set value(input) { value = String(input); },
      get textContent() { return text + this.children.map(child => child.textContent).join(''); },
      set textContent(input) { text = String(input); this.replaceChildren(); },
      get lastElementChild() { return this.children.at(-1); },
      append(...children) { this.children.push(...children); },
      add(child) { if (!this.children.length) this.value = child.value; this.append(child); },
      replaceChildren(...children) { this.children = children; },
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
      addEventListener(name, handler) { this.handlers[name] = handler; },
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
    elements.set(node.id, node);
  }
  const interests = elements.get('trip-interests');
  const interestsHtml = html.match(/id="trip-interests"[^>]*>([\s\S]*?)<\/div>/)[1];
  for (const match of interestsHtml.matchAll(/<button[^>]*>([^<]+)<\/button>/g)) {
    const node = makeNode('button');
    node.textContent = match[1];
    interests.append(node);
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

function startPlanner({
  id, create, update, generateItinerary, remote, sessionStorage = storage(), localStorage = storage(),
  path = '/planner.html?local=' + requestId, seed = true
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
      update: (days, filter) => mapUpdates.push({ days: plain(days), filter }),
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
    request: async route => ({ data: route === '/destinations' ? [] : remote })
  };
  const context = createContext({
    window, document, location, API, Option, URL, URLSearchParams, Event, AbortController, crypto: webcrypto,
    requestAnimationFrame: callback => callback(), history: { replaceState: (_one, _two, address) => history.push(address) },
    sessionStorage, localStorage
  });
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

test('Tạo lịch AI giữ đầu mút, ngân sách và thông tin sau lỗi, xem trước rồi mới áp dụng', async () => {
  const sessionStorage = storage();
  sessionStorage.setItem('travel-trip:planner-form:guest', JSON.stringify({
    form: {
      ...draft, destinations: ['Đà Nẵng', 'Huế'], endingLocation: 'Hà Nội', returnToOrigin: true,
      budget: 3000000, budgetUnit: 'per_person', interests: ['Ẩm thực'], notes: 'Tính vé khứ hồi'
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
  const submit = page.get('trip-planner-form').handlers.submit;
  await submit({ preventDefault() {} });
  assert.match(page.get('planner-form-status').textContent, /Thử lại sau/);
  assert.equal(page.get('start-location').value, 'Hà Nội');
  await submit({ preventDefault() {} });
  assert.deepEqual(calls[0], calls[1]);
  assert.deepEqual(calls[0].destinations.map(stop => stop.name), ['Đà Nẵng', 'Huế']);
  assert.equal(calls[0].endingLocation, 'Hà Nội');
  assert.equal(calls[0].startDate, '2035-07-10');
  assert.equal(calls[0].endDate, '2035-07-12');
  assert.equal(calls[0].totalBudget, 6000000);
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
