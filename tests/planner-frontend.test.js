'use strict';

const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { webcrypto } = require('node:crypto');
const { createContext, runInContext } = require('node:vm');
const { test } = require('node:test');
const assert = require('node:assert/strict');

const load = file => readFileSync(join(__dirname, '..', 'public', 'js', file), 'utf8');
const draft = {
  title: 'Hai người đi Đà Nẵng', startingLocation: 'Hà Nội', destination: 'Đà Nẵng',
  startDate: '2035-07-10', endDate: '2035-07-12', participants: 2,
  budget: 4000000, totalBudget: 4000000, budgetUnit: 'total', assumptions: [],
  days: Array.from({ length: 3 }, (_, index) => ({ day: index + 1, activities: [] }))
};
const requestId = '150c0874-4c6c-4ea3-9d3f-5e715dfdd692';

function fakeElement(tagName = 'div') {
  let text = '';
  let value = '';
  const classes = new Set();
  const node = {
    tagName, dataset: {}, style: {}, options: [], children: [], handlers: {}, parentElement: null,
    hidden: false, disabled: false,
    get value() { return value; },
    set value(input) { value = String(input); },
    get textContent() { return text + this.children.map(child => child.textContent).join(''); },
    set textContent(value) { text = String(value); this.children = []; },
    append(...children) { this.children.push(...children); },
    add(option) { this.options.push(option); },
    prepend(...children) { this.children.unshift(...children); },
    replaceChildren(...children) { this.children = children; },
    setAttribute() {}, removeAttribute() {}, focus() {}, scrollIntoView() {},
    addEventListener(event, action) { this.handlers[event] = action; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    classList: {
      contains(value) { return classes.has(value); },
      toggle(value, append) { if (append) classes.add(value); else classes.delete(value); }
    }
  };
  node.parentElement = node;
  return node;
}

function storage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  };
}

function startPlanner({ id, create, generateItinerary, sessionStorage = storage(), path = '/planner.html', seedDraft = true }) {
  const documentElement = fakeElement();
  const elements = new Map();
  const get = key => {
    if (!elements.has(key)) elements.set(key, fakeElement());
    return elements.get(key);
  };
  const steps = Array.from({ length: 5 }, () => fakeElement('button'));
  const origin = 'http://localhost';
  const navigations = [];
  const scope = id ? `user:${id}` : 'guest';
  const key = `travel-trip:planner:${scope}`;
  if (seedDraft) {
    sessionStorage.setItem(key, JSON.stringify({
      showingPreview: true, requestId, currentStep: 5, form: draft, draft
    }));
  }
  get('planner-preview').hidden = true;
  const document = Object.assign(documentElement, {
    createElement: tag => fakeElement(tag),
    getElementById: get,
    querySelectorAll: selector => selector === '.step-item' ? steps : []
  });
  const auth = { getToken: () => id ? 'fixture' : null, getCurrentUser: () => id ? { id } : null };
  const window = {
    crypto: webcrypto, location: { origin, href: origin + path, assign: value => navigations.push(value) },
    history: { replaceState() {} }, formatVND: value => `${value} đ`, formatDateVN: value => value || ''
  };
  const transport = get('trip-transport');
  transport.options.push({ value: '' });
  const context = createContext({
    document, window, sessionStorage, URL, URLSearchParams, API: { auth, trips: { create, generateItinerary } }
  });
  runInContext(load('itinerary-preview.js'), context);
  runInContext(load('pages/planner.js'), context);
  document.handlers.DOMContentLoaded();
  return { get, navigations, key, sessionStorage, itinerary: window.TravelItinerary };
}

test('lưu lỗi và phản hồi thiếu mã giữ nguyên bản nháp, dùng cùng mã khi thử lại', async () => {
  const calls = [];
  const page = startPlanner({
    id: 52,
    async create(payload) {
      calls.push(payload);
      if (calls.length === 1) throw new Error('Mất kết nối');
      if (calls.length === 2) return { success: true, data: {} };
      return { success: true, data: { id: 81 } };
    }
  });
  const save = page.get('planner-save').handlers.click;
  await save();
  assert.match(page.get('planner-preview-status').textContent, /Mất kết nối/);
  assert.deepEqual(page.navigations, []);
  await save();
  assert.match(page.get('planner-preview-status').textContent, /chưa trả mã chuyến đi hợp lệ/);
  assert.equal(page.get('planner-preview').hidden, false);
  assert.deepEqual(page.navigations, []);
  assert.equal(JSON.parse(page.sessionStorage.getItem(page.key)).draft.participants, 2);
  await save();
  assert.deepEqual(page.navigations, ['/trip-detail.html?id=81']);
  assert.deepEqual(calls.map(call => call.requestId), [requestId, requestId, requestId]);
});

test('hai lượt nhấn Lưu trong cùng yêu cầu chỉ gọi API một lần', async () => {
  let requests = 0;
  let acknowledge;
  const page = startPlanner({
    id: 52, create() { requests++; return new Promise(resolve => { acknowledge = resolve; }); }
  });
  const save = page.get('planner-save').handlers.click;
  const saving = save();
  await save();
  assert.equal(requests, 1);
  acknowledge({ success: true, data: { id: 82 } });
  await saving;
  assert.deepEqual(page.navigations, ['/trip-detail.html?id=82']);
});

test('khách khôi phục bản nháp sau đăng nhập và xác nhận trước khi lưu', async () => {
  const guest = startPlanner({ create: () => assert.fail('Khách không gọi API lưu') });
  await guest.get('planner-save').handlers.click();
  const redirect = new URL(guest.navigations[0], 'http://localhost').searchParams.get('redirect');
  assert.equal(redirect, `/planner.html?resume=${requestId}`);
  let created = 0;
  const user = startPlanner({
    id: 52, path: redirect, seedDraft: false, sessionStorage: guest.sessionStorage,
    async create(payload) {
      assert.equal(payload.requestId, requestId);
      assert.equal(payload.totalBudget, 4000000);
      created++;
      return { success: true, data: { id: 83 } };
    }
  });
  assert.match(user.get('planner-preview-status').textContent, /Đã khôi phục bản nháp/);
  assert.equal(created, 0);
  await user.get('planner-save').handlers.click();
  assert.equal(created, 1);
  assert.equal(guest.sessionStorage.getItem('travel-trip:planner-login'), null);
  assert.deepEqual(user.navigations, ['/trip-detail.html?id=83']);
});

test('thêm điểm đúng ngày và hiển thị đầu ra mô hình dưới dạng văn bản', () => {
  const { itinerary, get } = startPlanner({ id: 52 });
  const sentinel = '<img src=x onerror=alert(1)>';
  const days = itinerary.withPlace(draft.days, { name: sentinel, lat: 16, lng: 108 }, 2);
  assert.equal(days[0], draft.days[0]);
  assert.equal(days[2], draft.days[2]);
  assert.equal(draft.days[1].activities.length, 0);
  assert.equal(days[1].activities[0].costUnknown, true);
  assert.equal(days[1].activities[0].lat, 16);
  const target = get('planner-preview-content');
  itinerary.renderPlan(target, { ...draft, days });
  assert.match(target.textContent, /onerror=alert/);
  const allTags = node => [node.tagName, ...node.children.flatMap(allTags)];
  assert.equal(allTags(target).includes('img'), false);
});

test('form tạo lịch gửi đủ thông tin và chuyển ngân sách mỗi người đúng trước khi xem nháp', async () => {
  const sessionStorage = storage();
  sessionStorage.setItem('travel-trip:planner:guest', JSON.stringify({
    requestId, currentStep: 5, form: {
      ...draft, budget: 3000000, budgetUnit: 'per_person',
      interests: ['Biển đảo'], mustVisit: 'Bãi biển Mỹ Khê', avoid: 'Tránh đi bộ nhiều',
      notes: 'Tính vé khứ hồi', transport: 'Taxi'
    }
  }));
  const page = startPlanner({
    seedDraft: false, sessionStorage,
    create: () => assert.fail('Tạo lịch chỉ cần bản xem trước'),
    async generateItinerary(payload) {
      assert.equal(payload.startingLocation, 'Hà Nội');
      assert.equal(payload.destination, 'Đà Nẵng');
      assert.equal(payload.startDate, '2035-07-10');
      assert.equal(payload.endDate, '2035-07-12');
      assert.equal(payload.duration, 3);
      assert.equal(payload.participants, 2);
      assert.equal(payload.budgetUnit, 'per_person');
      assert.equal(payload.budget, 3000000);
      assert.equal(payload.totalBudget, 6000000);
      assert.equal(payload.travelStyle, 'Tiêu chuẩn');
      assert.equal(payload.travelPace, 'Cân bằng');
      assert.equal(payload.interests.join(), 'Biển đảo');
      assert.equal(payload.mustVisit, 'Bãi biển Mỹ Khê');
      assert.equal(payload.avoid, 'Tránh đi bộ nhiều');
      assert.equal(payload.notes, 'Tính vé khứ hồi');
      assert.equal(payload.transport, 'Taxi');
      return { success: true, data: { ...payload, days: draft.days } };
    }
  });
  await page.get('trip-planner-form').handlers.submit({ preventDefault() {} });
  assert.equal(page.get('planner-preview').hidden, false);
  assert.match(page.get('planner-preview-content').textContent, /6000000 đ/);
  assert.deepEqual(page.navigations, []);
});
