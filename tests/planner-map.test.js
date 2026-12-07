'use strict';

const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const { test } = require('node:test');
const assert = require('node:assert/strict');

const script = readFileSync(join(__dirname, '../public/js/planner-map.js'), 'utf8');

function element(text = '') {
  const classes = new Set();
  const attributes = new Map();
  return {
    children: [], handlers: {}, dataset: {}, hidden: false,
    classList: { add: value => classes.add(value), remove: value => classes.delete(value) },
    style: { setProperty() {} },
    get textContent() { return text + this.children.map(child => child.textContent).join('\n'); },
    set textContent(value) { text = value; this.children = []; },
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; },
    setAttribute(name, value) { attributes.set(name, value); },
    addEventListener(name, handler) { this.handlers[name] = handler; },
    querySelector() { return null; }
  };
}

function createFixture(fetch, visible = true) {
  const selected = [];
  const layers = [];
  const container = Object.assign(element(), { clientWidth: visible ? 400 : 0, clientHeight: 400 });
  const routes = element();
  const map = {
    views: [],
    setView(center, zoom) { this.views.push({ center, zoom }); },
    fitBounds(points) { this.views.push({ points }); },
    invalidateSize() { this.invalidated = true; },
    closePopup() { this.popup = null; },
    hasLayer(popup) { return this.popup === popup; }
  };
  const leaflet = {
    map: () => map,
    tileLayer() {
      return {
        handlers: {},
        on(name, handler) { this.handlers[name] = handler; },
        addTo() { map.tiles = this; }
      };
    },
    layerGroup() {
      return {
        items: [], addTo() { layers.push(this); return this; },
        clearLayers() { this.items = []; }
      };
    },
    divIcon: options => options,
    marker(point, options) {
      return {
        point, options, handlers: {}, outer: element(),
        getElement() { return this.outer; },
        on(name, handler) { this.handlers[name] = handler; },
        addTo(layer) { layer.items.push(this); return this; }
      };
    },
    polyline(path, options) {
      return { addTo(layer) { layer.items.push({ path, options }); } };
    },
    popup() {
      return {
        setLatLng(point) { this.point = point; return this; },
        setContent(content) { this.content = content; return this; },
        getElement() { return this.content; },
        openOn(instance) { instance.popup = this; }
      };
    }
  };
  const window = { L: leaflet };
  let time = 0;
  runInNewContext(script, {
    AbortController, AbortSignal, window, fetch,
    document: { createElement: () => element(), createTextNode: element },
    Date: { now: () => time },
    setTimeout(callback, delay) { time += delay; queueMicrotask(callback); }
  });
  const controller = window.TravelPlannerMap.create({ container, routes, onSelect: (...ids) => selected.push(ids) });
  return { map, routes, layers, controller, container, selected };
}

const visit = (id, title, lat, lng) => ({ id, title, lat, lng });
const days = [
  { id: 'd1', day: 1, activities: [visit('a1', 'Cầu Rồng', 16.06, 108.23), visit('a2', 'Bãi biển', 16.08, 108.25)] },
  { id: 'd2', day: 2, activities: [visit('a3', 'Bảo tàng', 16.06, 108.23), visit('a4', 'Ăn sáng'), visit('a5', 'Chợ', 16.08, 108.21)] }
];

function routeResponse(legs, coordinates) {
  return { ok: true, json: async () => ({ code: 'Ok', routes: [{ legs, geometry: { type: 'LineString', coordinates } }] }) };
}

test('bản đồ khớp thứ tự, kết quả định tuyến và các hoạt động cùng vị trí', async () => {
  const requests = [];
  const fixture = createFixture(async url => {
    requests.push(url);
    return routeResponse([{ distance: 3200, duration: 420 }], [[108.23, 16.06], [108.24, 16.06], [108.25, 16.08]]);
  });
  const { controller, routes, map, selected, layers } = fixture;
  await controller.update(days, 'all');
  assert.equal(requests.length, 1);
  assert.match(requests[0], /108\.23,16\.06;108\.25,16\.08\?/);
  assert.match(routes.textContent, /Ô tô · 3,2 km · khoảng 7 phút/);
  assert.match(routes.textContent, /1\. Bảo tàng → 2\. Ăn sáng[^\n]*\nThiếu vị trí/);
  assert.match(routes.textContent, /2\. Ăn sáng → 3\. Chợ[^\n]*\nThiếu vị trí/);
  const [lines, markers] = layers;
  assert.equal(lines.items.length, 1);
  assert.deepEqual(Array.from(lines.items[0].path[1]), [16.06, 108.24]);
  assert.equal(markers.items.length, 3);
  assert.equal(markers.items[0].options.title, '2 hoạt động cùng vị trí');
  markers.items[0].handlers.click();
  assert.match(map.popup.content.textContent, /Bảo tàng/);
  map.popup.content.children.find(choice => choice.textContent.includes('Bảo tàng')).handlers.click();
  assert.deepEqual(selected, [['a3', 'd2']]);
  controller.select('a1');
  assert.equal(map.popup.content.children[0].textContent, 'Cầu Rồng');

  await controller.update(days, 'd2');
  assert.equal(lines.items.length, 0);
  assert.equal(markers.items.length, 2);
  assert.doesNotMatch(routes.textContent, /Cầu Rồng/);
  assert.equal(map.views.at(-1).points.length, 2);
  controller.select('a4');
  assert.equal(map.popup, null);
});

test('lỗi định tuyến và phản hồi ngày cũ giữ đường nối tham khảo đúng ngày', async () => {
  let finishFirst;
  const calls = [];
  const fixture = createFixture((url, { signal }) => {
    calls.push({ url, signal });
    if (calls.length === 1) return new Promise(resolve => { finishFirst = resolve; });
    return Promise.resolve({ ok: false });
  });
  const amended = [days[0], { ...days[1], activities: [days[1].activities[0], days[1].activities[2]] }];
  const old = fixture.controller.update(amended, 'd1');
  await fixture.controller.update(amended, 'd2');
  assert.equal(calls[0].signal.aborted, true);
  finishFirst(routeResponse([{ distance: 999, duration: 60 }], [[108.23, 16.06], [108.25, 16.08]]));
  await old;
  assert.match(fixture.routes.textContent, /Bảo tàng → 2\. Chợ/);
  assert.match(fixture.routes.textContent, /Đường nối tham khảo · .* đường chim bay/);
  assert.doesNotMatch(fixture.routes.textContent, /Cầu Rồng|phút/);
  assert.equal(fixture.layers[0].items[0].options.dashArray, '6 6');
});

test('bản đồ xuất hiện sau khi đổi chế độ hiển thị và báo lỗi tải bản đồ nền', async () => {
  const fixture = createFixture(() => assert.fail('Không định tuyến với một hoạt động'), false);
  const single = [{ ...days[0], activities: [days[0].activities[0]] }];
  await fixture.controller.update(single, 'd1');
  assert.equal(fixture.layers.length, 0);
  fixture.container.clientWidth = 400;
  fixture.controller.invalidateSize();
  assert.equal(fixture.layers[1].items.length, 1);
  assert.equal(fixture.map.views.at(-1).zoom, 15);
  fixture.map.tiles.handlers.loading();
  fixture.map.tiles.handlers.tileerror();
  fixture.map.tiles.handlers.load();
  assert.match(fixture.routes.textContent, /Không tải được bản đồ nền/);
  assert.equal(fixture.layers[1].items.length, 1);
});

test('đồng bộ chế độ Xe máy và Máy bay trên bản đồ định tuyến', async () => {
  const requests = [];
  const fixture = createFixture(async url => {
    requests.push(url);
    return routeResponse([{ distance: 10000, duration: 600 }], [[108.23, 16.06], [108.25, 16.08]]);
  });
  await fixture.controller.update(days, 'd1', 'motorbike');
  assert.match(requests[0], /routed-car/);
  assert.match(fixture.routes.textContent, /Xe máy · 10 km · khoảng 12 phút/);

  const longFlight = [{
    id: 'flight-d1', day: 1,
    activities: [visit('f1', 'Hà Nội', 21.0285, 105.8542), visit('f2', 'Đà Nẵng', 16.0544, 108.2022)]
  }];
  await fixture.controller.update(longFlight, 'flight-d1', 'plane');
  assert.match(fixture.routes.textContent, /Máy bay · .* km · khoảng/);
});
