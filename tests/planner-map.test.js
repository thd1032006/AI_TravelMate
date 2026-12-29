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

function createFixture(fetch, visible = true, accessData) {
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
        removeLayer(item) { this.items = this.items.filter(layer => layer !== item); },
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
      return { path, options, addTo(layer) { layer.items.push(this); return this; } };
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
  const timers = new Set();
  const window = { L: leaflet, navigator:{onLine:true},
    setTimeout(fn) { timers.add(fn); return fn; },
    clearTimeout(fn) { timers.delete(fn); }
  };
  const accessFile = join(__dirname, '../public/js/planner-access.js');
  if (require('node:fs').existsSync(accessFile)) {
    const access = require(accessFile);
    window.TravelAccess = accessData ? access.compile(accessData) : access;
  }
  const updates = [];
  let time = 0;
  runInNewContext(script, {
    AbortController, AbortSignal, window, fetch,
    document: { createElement: () => element(), createTextNode: element },
    Date: { now: () => time },
    setTimeout(callback, delay) { time += delay; queueMicrotask(callback); }
  });
  const controller = window.TravelPlannerMap.create({ container, routes, onRoutesUpdated: legs => updates.push(legs), onSelect: (...ids) => selected.push(ids) });
  return { map, routes, layers, controller, container, selected, updates, window, advance(ms) { time += ms; },
    async recover() {
      const pending = [...timers];
      timers.clear();
      for (const task of pending) await task();
      return pending.length;
    }
  };
}

const visit = (id, title, lat, lng) => ({ id, title, lat, lng });
const days = [
  { id: 'd1', day: 1, activities: [visit('a1', 'Cầu Rồng', 16.06, 108.23), visit('a2', 'Bãi biển', 16.08, 108.25)] },
  { id: 'd2', day: 2, activities: [visit('a3', 'Bảo tàng', 16.06, 108.23), visit('a4', 'Ăn sáng'), visit('a5', 'Chợ', 16.08, 108.21)] }
];

function routeResponse(legs, coordinates, locations = [coordinates[0], coordinates.at(-1)], offsets = []) {
  const waypoints = locations.map((location, i) => ({ location, distance: offsets[i] ?? 0 }));
  return { ok: true, json: async () => ({ code: 'Ok', waypoints, routes: [{ legs, geometry: { type: 'LineString', coordinates } }] }) };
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

test('lỗi định tuyến và phản hồi ngày cũ không tạo đường thẳng giả', async () => {
  let finishFirst;
  const calls = [];
  const fixture = createFixture((url, { signal }) => {
    calls.push({ url, signal });
    if (calls.length === 1) return new Promise(resolve => { finishFirst = resolve; });
    return Promise.resolve({ ok: false });
  });
  const amended = [days[0], { ...days[1], activities: [days[1].activities[0], days[1].activities[2]] }];
  const old = fixture.controller.update(amended, 'd1');
  await new Promise(resolve => setImmediate(resolve));
  await fixture.controller.update(amended, 'd2');
  assert.equal(calls[0].signal.aborted, true);
  finishFirst(routeResponse([{ distance: 999, duration: 60 }], [[108.23, 16.06], [108.25, 16.08]]));
  await old;
  assert.match(fixture.routes.textContent, /Bảo tàng → 2\. Chợ/);
  assert.match(fixture.routes.textContent, /Chưa tải được tuyến ô tô/);
  assert.doesNotMatch(fixture.routes.textContent, /Cầu Rồng|phút|chim bay| km/);
  assert.equal(fixture.layers[0].items.length, 0);
  assert.equal(fixture.updates.at(-1).get('a3->a5').distanceMeters, null);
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
  assert.equal(requests.length, 0);
  assert.match(fixture.routes.textContent, /Chưa tải được tuyến xe máy/);
  for (const mode of ['train', 'bus']) await fixture.controller.update(days, 'd1', mode);
  assert.equal(requests.length, 0);

  const longFlight = [{
    id: 'flight-d1', day: 1,
    activities: [visit('f1', 'Hà Nội', 21.0285, 105.8542), visit('f2', 'Đà Nẵng', 16.0544, 108.2022)]
  }];
  await fixture.controller.update(longFlight, 'flight-d1', 'plane');
  assert.match(fixture.routes.textContent, /Máy bay · Cần xác nhận sân bay/);
});

test('Không yêu cầu tuyến ô tô hay vẽ đường thẳng ra đảo Lý Sơn', async () => {
  let requests = 0;
  const { controller, routes, layers } = createFixture(async () => { requests++; });
  await controller.update([{ day:1, activities:[
    visit('port','Cảng Sa Kỳ',15.22,108.96), visit('island','Đảo Lý Sơn',15.38,109.12)
  ] }], 'all');
  assert.equal(requests, 0);
  assert.equal(layers[0].items.length, 0);
  assert.match(routes.textContent, /tàu\/phà/);
});

test('WGS84, đúng chi nhánh và bữa tự chọn không có ghim', async () => {
  const calls=[];
  const f=createFixture(async url=>{
    calls.push(url);
    return routeResponse([{distance:5126.5,duration:341.8}],[[105.9875,9.6056],[105.960186,9.602906]]);
  });
  const temple=visit('poi1','Chùa Som Rong',9.6056,105.9875);
  const meal={...visit('lunch','Bánh xèo A Khánh',9.602906,105.960186),address:'616 QL1A',type:'food',
    placeId:'venue:tt:a-khanh',showOnMap:true,menuVerified:true,locationStatus:'verified'};
  await f.controller.update([{id:'d',activities:[temple,meal]}]);
  assert.match(calls[0],/105\.9875,9\.6056;105\.960186,9\.602906/);
  assert.equal(f.layers[1].items.length,2);
  assert(f.controller.select('lunch'));
  await f.controller.update([{id:'d',activities:[temple,{...meal,menuVerified:false}]}]);
  assert.equal(f.layers[1].items.length,1);
  assert.equal(f.controller.select('lunch'),false);
});

test('Không dùng ghim ẩn, đảo trục, đang tranh chấp hoặc chưa rõ điểm tiếp cận',async()=>{
  const f=createFixture(()=>assert.fail('Không gọi định tuyến'));
  const items=[visit('1','Hồ Núi Cốc',21.90088,106.4649),visit('2','Động Tiên',21.3298,105.11764),
    visit('3','Ngược',105.9,9.6),{...visit('4','Ẩn',9.6,105.9),showOnMap:false},
    {...visit('5','Gần đúng',9.6,105.9),approximate:true},{...visit('6','Sủi dìn',20.8,106.6),type:'specialty'},
    visit('7','Hẻm vực Tu Sản',23.240808,105.410942),visit('8','Đồng Văn',23.28,105.36)];
  await f.controller.update([{id:'d',activities:items}]);
  assert.equal(f.layers[1].items.length,2);
  assert.match(f.routes.textContent,/bến đón/);
  assert.equal(f.layers[0].items.length,0);
});

test('Không nối xuyên một điểm dừng bị tắt, không dùng thời gian khi bắt đường lệch',async()=>{
  let n=0;
  const f=createFixture(async()=>{
    n++;
    return routeResponse([{distance:90,duration:40}],[[106.23,16.06],[108.25,16.08]]);
  });
  const [a,b]=days[0].activities;
  await f.controller.update([{id:'d',activities:[a,{...a,id:'hidden',showOnMap:false},b]}]);
  assert.equal(n,0);
  await f.controller.update(days,'d1');
  assert.equal(n,1);
  assert.doesNotMatch(f.routes.textContent,/phút/);
});

const road = { distance: 4100, duration: 420 };
const hp = [
  visit('a', 'Bạch Đằng Giang', 20.9469, 106.7594),
  visit('b', 'Quán Bánh đa cua Bà Cụ', 20.8548, 106.6836),
  visit('c', 'Đảo Vũ Yên', 20.8808, 106.7278),
  visit('d', 'Điểm tiếp theo', 20.88, 106.72)
];
const xy = hp.map(p => [p.lng, p.lat]);

test('Máy chủ tạm lỗi: thử OSRM đúng phương tiện, giữ các đoạn đã có và không lặp vô hạn',async()=>{
  for (const [mode,profile] of [['car','routed-car'],['bike','routed-bike'],['foot','routed-foot']]) {
    const calls=[];
    const f=createFixture(async url=>{
      calls.push(url);
      if (calls.length===1) return {ok:false,status:503};
      return routeResponse([road],xy.slice(0,2));
    });
    f.window.location={protocol:'https:'};
    await f.controller.update([{id:'day',activities:hp.slice(0,2)}],'all',mode);
    assert.deepEqual(kinds(f),['unavailable']);
    assert.equal(await f.recover(),1);
    assert.equal(calls.length,2);
    assert.ok(calls[1].includes(profile));
    assert.deepEqual(kinds(f),['routed']);
    assert.equal(f.layers[0].items.length,1);
    assert.equal(await f.recover(),0);
  }
});

test('Xe máy thử lại đúng một lần qua máy chủ, không chuyển sang đường ô tô',async()=>{
  const calls=[];
  const f=createFixture(async (url,opts)=>{
    calls.push([url,JSON.parse(opts.body).mode]);
    throw new Error('TimeoutError');
  });
  f.window.location={protocol:'https:'};
  await f.controller.update(days,'d1','motorbike');
  assert.equal(await f.recover(),1);
  assert.equal(await f.recover(),0);
  assert.deepEqual(calls,Array(2).fill(['/api/travel-data/directions','motorbike']));
  assert.equal(f.layers[0].items.length,0);
});

test('Hoãn khi bị giới hạn, ngoại tuyến hoặc đã chuyển ngày, không tự gửi thêm',async()=>{
  for (const [status,wait,offline,change] of [[429,null],[503,'90'],[503,null,true],[503,null,false,true]]) {
    let calls=0;
    const f=createFixture(async()=>{ calls++; return {ok:false,status,headers:{get:()=>wait}}; });
    f.window.navigator.onLine=!offline;
    await f.controller.update(days,'d1');
    if (change) await f.controller.update([], 'd2');
    assert.equal(await f.recover(),0);
    assert.equal(calls,1);
  }
});

test('Bấm thử lại trước bộ hẹn giờ giữ đúng một đường và không gọi thêm',async()=>{
  let calls=0;
  const f=createFixture(async()=>++calls===1 ? {ok:false,status:503} : routeResponse([road],xy.slice(0,2)));
  await f.controller.update([{id:'day',activities:hp.slice(0,2)}]);
  await retryFirst(f);
  await f.recover();
  assert.equal(calls,2);
  assert.equal(f.layers[0].items.length,1);
});

test('Hải Phòng: lệch 315 m ở điểm 1 vẫn giữ tuyến 2 → 3, tên đảo không quyết định đi phà', async () => {
  const requests = [];
  const f = createFixture(async url => {
    requests.push(url);
    return requests.length === 1
      ? routeResponse([road, road], xy.slice(0, 3), xy.slice(0, 3), [315, 9, 27])
      : routeResponse([road], xy.slice(1, 3));
  });
  await f.controller.update([{ day: 1, activities: hp.slice(0, 3) }]);
  assert.equal(requests.length, 2);
  assert.ok(!requests[1].includes('106.7594'));
  const legs = f.updates.at(-1);
  assert.equal(legs.get('a->b').kind, 'offroad');
  assert.equal(legs.get('a->b').distanceMeters, null);
  assert.equal(legs.get('b->c').distanceMeters, 4100);
  assert.match(f.routes.textContent, /kiểm tra cổng vào/);
  assert.doesNotMatch(f.routes.textContent, /chim bay|phà/);
  assert.equal(f.layers[0].items.length, 1);
  const model = require('../public/js/planner-model');
  const result = model.evaluateLeg(hp[0], hp[1], legs.get('a->b'));
  assert.equal(result.summary, legs.get('a->b').message);
  assert.equal(result.durationMinutes, null);
  assert.equal(result.isFar, false);
});

test('Lệch ghim giữa chặn hai chặng liền kề, không nối tắt', async () => {
  const f = createFixture(async url => url.includes('106.7594')
    ? routeResponse([road,road,road], xy, xy, [1,101,2,3])
    : routeResponse([road], xy.slice(2)));
  await f.controller.update([{ day: 1, activities: hp }]);
  assert.deepEqual([...f.updates.at(-1).values()].map(v => v.kind), ['offroad','offroad','routed']);
  assert.equal(f.layers[0].items.length, 1);
});

test('Ngưỡng bắt đường theo phương tiện và bộ nhớ đệm độc lập', async () => {
  let requests = 0;
  const f = createFixture(async url => {
    requests++;
    return routeResponse([road], xy.slice(0, 2), xy.slice(0, 2), [url.includes('routed-foot') ? 51 : 100]);
  });
  for (const mode of ['car','foot','car','bike']) {
    await f.controller.update([{ day: 1, activities: hp.slice(0, 2) }], 'all', mode);
    assert.equal(f.updates.at(-1).get('a->b').kind, mode === 'foot' ? 'offroad' : 'routed');
  }
  assert.equal(requests, 3);
});

test('Mất mạng không tách hàng loạt, thử lại một chặng không đổi các chặng khác', async () => {
  let requests = 0;
  const f = createFixture(async () => ++requests === 1 ? { ok: false, status: 503 } : routeResponse([road], xy.slice(0, 2)));
  await f.controller.update([{ day: 1, activities: hp }]);
  assert.equal(requests, 1);
  assert.equal(f.layers[0].items.length, 0);
  const first = f.routes.children[1].children[0].children[1].children[0];
  await first.children.find(c => c.textContent === 'Thử lại').handlers.click();
  assert.deepEqual([...f.updates.at(-1).values()].map(v => v.kind), ['routed','unavailable','unavailable']);
  assert.equal(requests, 2);
  assert.equal(f.layers[0].items.length, 1);
});

test('NoRoute tách nhóm, bỏ chặng lỗi và giữ đường của chặng tốt', async () => {
  const f = createFixture(async url => url.includes('106.7594')
    ? { ok: false, status: 400, json: async () => ({ code: 'NoRoute' }) }
    : routeResponse([road], xy.slice(1, 3)));
  await f.controller.update([{ day: 1, activities: hp.slice(0, 3) }]);
  assert.deepEqual([...f.updates.at(-1).values()].map(v => v.kind), ['noRoute','routed']);
  assert.equal(f.layers[0].items.length, 1);
});

test('Chỉ dùng cổng đã xác minh để tìm đường, giữ ghim địa danh', async () => {
  const requests = [];
  const f = createFixture(async url => {
    requests.push(url);
    return routeResponse([road], xy.slice(1, 3), xy.slice(1, 3), [50]);
  });
  const gate = { ...hp[0], accessUnknown: true, accessPoint: { lat: hp[1].lat, lng: hp[1].lng } };
  const day = { day: 1, activities: [gate, hp[2]] };
  await f.controller.update([day], 'all', 'foot');
  assert.equal(requests.length, 0);
  gate.accessPoint.verified = true;
  await f.controller.update([day], 'all', 'foot');
  assert.equal(requests.length,0,'Cờ verified do khách gửi không đủ bằng chứng');
  gate.placeId = 'fixture:west';
  f.window.TravelAccess = reviewedRoad(1);
  await f.controller.update([day], 'all', 'foot');
  assert.match(requests[0], /106.6836,20.8548/);
  assert.equal(f.layers[1].items[0].point[0], hp[0].lat);
  assert.equal(f.layers[0].items.length, 1);
});

test('Tối ưu phải đối chiếu tuyến mới và từ chối phương án thiếu giờ', async () => {
  const f = createFixture(async url => {
    const original = url.includes('106.7594,20.9469;106.6836');
    return original ? routeResponse([road, road], xy.slice(0, 3), xy.slice(0, 3))
      : routeResponse([road, { ...road, distance: 6100 }], [xy[0],xy[2],xy[1]], [xy[0],xy[2],xy[1]]);
  });
  await f.controller.update([{ id: '1', activities: hp.slice(0, 3) }]);
  const candidate = { id: '1', activities: [hp[0],hp[2],hp[1]] };
  assert.equal((await f.controller.compareDay(candidate, () => true)).savedMeters, -2000);
  assert.equal(await f.controller.compareDay(candidate, () => false), null);
});

test('Google Directions phải khớp cả điểm giữa, nếu sai sẽ dùng tuyến OSRM đúng phương tiện', async () => {
  const calls = [];
  const points = hp.slice(0, 3).map(p => [p.lat,p.lng]);
  const f = createFixture(async url => {
    calls.push(url);
    if (url.includes('travel-data')) return { ok: true, json: async () => ({ data: {
      status: 'ok', mode: 'car', path: points,
      legs: [{ ...road, start: points[0], end: points[2] }, { ...road, start: points[1], end: points[2] }]
    } }) };
    return routeResponse([road,road], xy.slice(0, 3), xy.slice(0, 3));
  });
  f.window.location = { protocol: 'https:' };
  await f.controller.update([{day: 1, activities: hp.slice(0, 3)}]);
  assert.equal(calls.length, 2);
  assert.match(calls[1], /routed-car/);
  assert.equal(f.layers[0].items.length, 1);
});

test('Chuyển từ ô tô sang đi bộ bỏ kết quả cũ, giữ thời gian đúng phương tiện', async () => {
  let finish;
  const f = createFixture(url => url.includes('routed-car')
    ? new Promise(resolve => { finish = resolve; })
    : routeResponse([{...road, duration: 3500}], xy.slice(0, 2)));
  const day = [{ day: 1, activities: hp.slice(0, 2) }];
  const first = f.controller.update(day);
  await new Promise(resolve => setImmediate(resolve));
  await f.controller.update(day, 'all', 'foot');
  finish(routeResponse([road], xy.slice(0, 2)));
  await first;
  assert.equal(f.updates.at(-1).get('a->b').durationSeconds, 3500);
  assert.match(f.routes.textContent, /Đi bộ/);
  assert.doesNotMatch(f.routes.textContent, /Ô tô/);
});

test('Huế: qua bữa tự chọn tới lối vào Rú Chá, không thay tọa độ đã lưu', async () => {
  const a = visit('beach','Biển Thuận An',16.5578,107.6461);
  const b = { id:'meal', type:'food', title:'Ăn trưa tự chọn', showOnMap:false };
  const c = { ...visit('rc','Rú Chá',16.5658,107.6194), placeId:'poi:19:att:12' };
  const d = visit('bridge','Cầu Trường Tiền',16.468889,107.588611);
  const path = [[107.6461,16.5578],[107.6102013,16.5563471],[107.588611,16.468889]];
  const urls = [];
  const f = createFixture(async url => {
    urls.push(url);
    return routeResponse([road],urls.length === 1 ? path.slice(0,2) : path.slice(1));
  });
  await f.controller.update([{day:2,activities:[a,b,c,d]}]);
  assert.equal(urls.length,2);
  assert.equal(f.layers[0].items.length,2);
  assert.ok(urls[0].includes('107.6102013,16.5563471'));
  assert.equal(c.lat,16.5658);
  assert.equal(f.window.TravelPlannerMap.catalogAccess({...c,coordStatus:'manual'}),null);
  const leg = f.updates.at(-1).get('beach->rc');
  assert.equal(leg.kind,'partial');
  assert.equal(leg.durationSeconds,null);
  assert.equal(leg.skipped,true);
  assert.match(leg.note,/chưa tính điểm dừng tự chọn/);
  assert.match(f.routes.textContent,/Lối vào Rú Chá/);
});

test('Không nối tắt qua bữa đã ghim, nơi đã định vị, di chuyển hay điểm bắt buộc', async () => {
  const meal = {id:'meal',type:'food',title:'Ăn trưa tự chọn',showOnMap:false};
  const f = createFixture(() => assert.fail('Không gửi yêu cầu'));
  for (const props of [{isPinned:true},{lat:16.02,lng:108.2},{type:'transport'},{isRequired:true},{title:'Nhà hàng cố định'}]) {
    await f.controller.update([{day:2,activities:[hp[0],{...meal,...props},hp[1]]}]);
    assert.equal(f.updates.at(-1).get('a->b').kind,'gap');
    assert.ok(f.routes.textContent.includes(props.title || meal.title));
  }
});

test('Lăng Cô: tuyến xe máy không dùng OSRM ô tô và không bỏ bữa nghỉ linh hoạt', async () => {
  const calls = [];
  const f = createFixture(async (url, opts) => {
    const {mode,points} = JSON.parse(opts.body);
    calls.push([url,mode]);
    return {ok:true,json:async()=>({data:{status:'ok',provider:'valhalla',mode,path:points,
      waypoints:points.map(([lat,lng])=>({location:[lng,lat],distance:0})),legs:[road,road]}})};
  });
  f.window.location = {protocol:'https:'};
  await f.controller.update([{day:3,activities:[
    visit('a','Vịnh Lăng Cô và Đầm Lập An',16.2389,108.0811),
    visit('b','Biển Lăng Cô',16.23866,108.08041),
    {id:'rest',type:'rest',showOnMap:false,isOptional:true},
    visit('c','Đèo Hải Vân – Hải Vân Quan',16.1886,108.1319)
  ]}],'all','motorbike');
  assert.deepEqual(calls,[['/api/travel-data/directions','motorbike']]);
  assert.equal(f.layers[0].items.length,1);
  assert.equal(f.updates.at(-1).get('b->c').skipped,true);
  assert.match(f.routes.textContent,/Xe máy · 4,1 km/);
});

test('Chỉ công nhận đoạn xa đường khi tồn tại kết nối đi bộ hợp lệ, không phà', async () => {
  for (const [metres, ferry, expected] of [[150,false,true],[450,false,true],[450,true,false],[1100,false,false]]) {
    const start = [106.7594,20.9469 - metres/111195];
    const calls = [];
    const f = createFixture(async url => {
      calls.push(url);
      return url.includes('routed-foot')
        ? routeResponse([{distance:metres+20,duration:180,steps:[{mode:ferry?'ferry':'walking'}]}],[xy[0],start])
        : routeResponse([road],[start,xy[1]],[start,xy[1]],[metres,0]);
    });
    await f.controller.update([{day:1,activities:hp.slice(0,2)}]);
    const leg = f.updates.at(-1).get('a->b');
    assert.equal(leg.kind, expected?'routed':metres>1000?'tooFar':'offroad');
    assert.equal(leg.distanceMeters,expected?4100+metres+20:null);
    assert.equal(leg.durationSeconds,expected?600:null);
    assert.equal(calls.length,metres>1000?1:2);
    assert.equal(f.layers[0].items.length,expected?2:0);
    if (expected) assert.match(leg.note, /đi bộ/);
    if (metres > 300 && expected) assert.match(leg.note,/Đoạn đi bộ dài/);
  }
});

test('Không dùng thời gian ăn trưa làm thời gian di chuyển', () => {
  const model = require('../public/js/planner-model');
  const a = {...hp[0],time:'09:30 - 11:30'}, b = {...hp[1],time:'13:00 - 14:00'};
  const breaks = [{time:'11:45 - 12:45'}];
  const leg = model.evaluateLeg(a,b,{kind:'routed',distanceMeters:12000,durationSeconds:1801,breaks});
  assert.equal(leg.gapMinutes,30);
  assert.equal(leg.isTravelTimeTight,true);
  assert.equal(leg.deficitMinutes,1);
});

test('Điểm đi/đến có nguồn cho sân bay, bến và ga chỉ là liên kết, không vẽ đường ô tô', async () => {
  const f = createFixture(() => assert.fail('Không được định tuyến đường bộ'));
  const dep = {name:'Nội Bài',iata:'HAN',lat:21.2212,lng:105.8072};
  const arr = {name:'Đà Nẵng',iata:'DAD',lat:16.0439,lng:108.1994};
  const flightInfo = { departure:{airport:dep}, arrival:{airport:arr} };
  const flight = {type:'transport',transportMode:'plane',flightInfo,showOnMap:false};
  const train = {type:'transport',transportMode:'train',showOnMap:false,
    departureTerminal:{...dep,name:'Ga đi',verified:true},arrivalTerminal:{...arr,name:'Ga đến',verified:true}};
  await f.controller.update([{day:1,activities:[flight,train]}]);
  assert.match(f.routes.textContent,/Nội Bài \(HAN\)/);
  assert.match(f.routes.textContent,/Ga đến/);
  assert.equal(f.layers[0].items.length,0);
});

test('Xe máy lỗi dịch vụ không được dùng đường ô tô, cho phép thử lại', async () => {
  const calls = [];
  const f = createFixture(async url => {
    calls.push(url);
    return {ok:true,json:async()=>({data:{status:'unavailable',mode:'motorbike'}})};
  });
  f.window.location = {protocol:'https:'};
  await f.controller.update(days,'d1','motorbike');
  assert.deepEqual(calls,['/api/travel-data/directions']);
  assert.match(f.routes.textContent,/Thử lại/);
  assert.doesNotMatch(f.routes.textContent,/Ô tô| km/);
  assert.equal(f.layers[0].items.length,0);
});

const settle = () => new Promise(resolve => setImmediate(resolve));
const kinds = f => [...f.updates.at(-1).values()].map(l => l.kind);
const retryFirst = f => f.routes.children[1].children[0].children[1].children[0]
  .children.find(el => el.textContent === 'Thử lại').handlers.click();

test('Thử lại A → B rồi đổi ngày, vẫn giữ hình học và thời gian khi B → C lỗi', async () => {
  const calls = [];
  const f = createFixture(async url => {
    calls.push(url);
    return url.includes('106.7278') ? {ok:false,status:503} : routeResponse([road],xy.slice(0,2));
  });
  const plan = [{ id:'one',activities:hp.slice(0,3) },{ id:'two',activities:[hp[3]] }];
  await f.controller.update(plan);
  await retryFirst(f);
  assert.deepEqual(kinds(f),['routed','unavailable']);
  await f.controller.update(plan,'two');
  assert.equal(f.layers[0].items.length,0);
  const restoring = f.controller.update(plan);
  assert.equal(f.updates.at(-1).get('a->b').durationSeconds,420);
  await restoring;
  assert.deepEqual(kinds(f),['routed','unavailable']);
  assert.equal(f.layers[0].items.length,1);
  assert.equal(calls.length,3);
  assert.doesNotMatch(calls.at(-1),/106\.7594/);
});

test('Thay ảnh lúc tải và sau khi có đường không hủy yêu cầu, không xóa nét hoặc kéo lại khung', async () => {
  let finish, signal;
  let calls = 0;
  const f = createFixture((url,opts) => {
    calls++;
    signal = opts.signal;
    return new Promise(resolve => { finish = resolve; });
  });
  const plan = [{ day:1, activities:structuredClone(hp.slice(0,2)) }];
  const loading = f.controller.update(plan);
  await settle();
  plan[0].activities[0].imageUrl = '/images/one.jpg';
  f.controller.update(plan);
  assert.equal(signal.aborted,false);
  finish(routeResponse([road],xy.slice(0,2)));
  await loading;
  f.controller.select('a');
  const layer = f.layers[0].items[0], views = f.map.views.length;
  Object.assign(plan[0].activities[0],{imageUrl:'/images/two.jpg',address:'Cổng phía đông',title:'Ghim mới'});
  const refresh = f.controller.update(plan);
  assert.deepEqual(kinds(f),['routed']);
  assert.equal(f.layers[0].items[0],layer);
  await refresh;
  assert.equal(f.map.views.length,views);
  assert.equal(calls,1);
  assert.match(f.map.popup.content.textContent,/Cổng phía đông/);
  assert.equal(f.map.popup.content.children.find(el => el.src)?.src,'/images/two.jpg');
});

test('Không gán lỗi cho nhánh chưa thử sau 503, không nhân yêu cầu khi 429, timeout hoặc ngoại tuyến', async () => {
  for (const failure of [503,429,'TimeoutError','offline']) {
    let calls = 0;
    const f = createFixture(async () => {
      if (++calls === 1) return {ok:false,status:400,json:async()=>({code:'NoRoute'})};
      if (typeof failure === 'string') throw new Error(failure);
      return {ok:false,status:failure};
    });
    await f.controller.update([{day:1,activities:hp.slice(0,3)}]);
    assert.deepEqual(kinds(f),['unavailable','untried']);
    assert.equal(calls,2);
    assert.equal(f.layers[0].items.length,0);
    assert.match(f.routes.textContent,/Chưa thử/);
  }
});

test('Cùng nhóm có điểm quá xa và điểm đi bộ được, giữ đúng phần độc lập và số phút', async () => {
  const near = [xy[0][0],xy[0][1]-400/111195];
  const far = [xy[2][0],xy[2][1]-2400/111195];
  const calls = [];
  const f = createFixture(async url => {
    calls.push(url);
    if (url.includes('routed-foot')) return routeResponse([{distance:520,duration:390}],[xy[0],near]);
    const all = url.includes('106.7278');
    const path = all ? [near,xy[1],far] : [near,xy[1]];
    return routeResponse(all?[road,road]:[road],path,path,[400,0,2400]);
  });
  await f.controller.update([{day:1,activities:hp.slice(0,3)}]);
  assert.deepEqual(kinds(f),['routed','tooFar']);
  assert.equal(f.updates.at(-1).get('a->b').durationSeconds,810);
  assert.equal(f.layers[0].items.length,2);
  assert.equal(calls.filter(url => url.includes('routed-foot')).length,1);
  assert.ok(calls.length <= 3);
  assert.match(f.routes.textContent,/1\/2 chặng đủ tuyến/);
  assert.match(f.routes.textContent,/Xem tuyến/);
});

test('Giữ nguyên polyline tổng khi thêm điểm, loại ngay khi đảo hoặc xóa một phần', async () => {
  const calls = [];
  const f = createFixture(async url => {
    calls.push(url);
    return calls.length === 1 ? routeResponse([road,road],xy.slice(0,3),xy.slice(0,3)) : {ok:false,status:503};
  });
  await f.controller.update([{id:'day',activities:hp.slice(0,3)}]);
  const layer = f.layers[0].items[0];
  const adding = f.controller.update([{id:'day',activities:hp}]);
  assert.equal(f.layers[0].items[0],layer);
  await adding;
  assert.deepEqual(kinds(f),['routed','routed','unavailable']);
  assert.doesNotMatch(calls[1],/106\.7594|106\.6836/);
  for (const activities of [hp.slice(0,2),hp.slice(0,2).reverse()]) {
    const update = f.controller.update([{id:'day',activities}]);
    assert.equal(f.layers[0].items.length,0);
    await update;
    assert.deepEqual(kinds(f),['unavailable']);
  }
});

test('Giới hạn 9 lần khi thiếu legs, không để chờ và không dùng dữ liệu chưa kiểm chứng để tối ưu', async () => {
  const activities = Array.from({length:25},(_,i) => visit('s'+i,'Ghim '+i,16+i*.01,108));
  const day = { id:'day',activities };
  let calls = 0;
  const f = createFixture(async () => {
    calls++;
    return routeResponse([],xy.slice(0,2));
  });
  await f.controller.update([day]);
  assert.equal(calls,9);
  assert.ok(kinds(f).every(kind => kind === 'invalid' || kind === 'untried'));
  assert.equal(f.layers[0].items.length,0);
  assert.equal(await f.controller.compareDay(day,()=>true),null);
});

test('Tuyến đi bộ 0 m không chứng minh lối vào, kiểm tra độc lập dù có điểm cách đường >1 km', async () => {
  const near = [xy[1][0],xy[1][1]-410/111195];
  const far = [xy[3][0],xy[3][1]-3500/111195];
  const path = [xy[0],near,xy[2],far];
  let calls = 0;
  const f = createFixture(async url => {
    calls++;
    if (url.includes('routed-foot')) return routeResponse([{distance:0,duration:0}],[near,near]);
    return routeResponse([road,road,road],path,path,[0,410,0,3500]);
  });
  await f.controller.update([{id:'day',activities:hp}]);
  assert.equal(calls,3); // Each direction needs independent evidence.
  assert.deepEqual(kinds(f),['offroad','offroad','tooFar']);
  assert.equal(f.layers[0].items.length,0);
  assert.match(f.routes.textContent,/Quán Bánh đa cua Bà Cụ cách xa đường/);
  assert.match(f.routes.textContent,/Điểm tiếp theo cách đường hơn 1 km/);
  assert.ok([...f.updates.at(-1).values()].every(l => l.durationSeconds === null && l.distanceMeters === null));
});

test('Tôn trọng Retry-After của 429, thử lại đúng chặng sau thời gian chờ', async () => {
  let calls = 0;
  const f = createFixture(async () => ++calls === 1
    ? {ok:false,status:429,headers:{get:key => key === 'Retry-After' ? '90' : null}}
    : routeResponse([road],xy.slice(0,2)));
  await f.controller.update([{id:'day',activities:hp.slice(0,2)}]);
  f.advance(60000);
  await retryFirst(f);
  assert.equal(calls,1);
  assert.deepEqual(kinds(f),['untried']);
  f.advance(31000);
  await retryFirst(f);
  assert.equal(calls,2);
  assert.deepEqual(kinds(f),['routed']);
  assert.equal(f.layers[0].items.length,1);
});

test('Đổi ô tô → đi bộ → xe máy khi đang thử lại, bỏ phản hồi cũ đến theo thứ tự ngược', async () => {
  const pending = [];
  let first = true;
  const f = createFixture((url,{body,signal}) => {
    if (first) { first = false; return {ok:false,status:503}; }
    return new Promise(resolve => pending.push({resolve,signal,...JSON.parse(body)}));
  });
  f.window.location = {protocol:'https:'};
  const plan = [{id:'day',activities:hp.slice(0,2)}];
  await f.controller.update(plan);
  const retry = retryFirst(f);
  const foot = f.controller.update(plan,'all','foot');
  const moto = f.controller.update(plan,'all','motorbike');
  assert.deepEqual(pending.map(p=>p.mode),['car','foot','motorbike']);
  assert.deepEqual(pending.map(p=>p.signal.aborted),[true,true,false]);
  for (const [i,task] of [[2,moto],[1,foot],[0,retry]]) {
    const {resolve,mode,points} = pending[i];
    resolve({ok:true,json:async()=>({data:{mode,status:'ok',path:points,
      provider:i===2?'valhalla':'google_directions',
      waypoints:xy.slice(0,2).map(location=>({distance:0,location})),
      legs:[{...road,start:points[0],end:points[1],duration:120+i*60}]}})});
    await task;
    const leg = f.updates.at(-1).get('a->b');
    assert.equal(leg.mode,'motorbike');
    assert.equal(leg.durationSeconds,240);
    assert.match(f.routes.textContent,/Xe máy · 4,1 km · khoảng 4 phút/);
    assert.equal(f.layers[0].items.length,1);
  }
});

test('Khóa tuyến theo định danh, chiều, lối vào, nhãn liên quan, nguồn và thời hạn', async () => {
  const calls = [];
  const f = createFixture(async url => {
    calls.push(url);
    const coords = url.split('?')[0].split('/').at(-1).split(';').map(p => p.split(',').map(Number));
    return routeResponse([road],coords);
  });
  const [a,b] = structuredClone(hp);
  const update = (list = [a,b]) => f.controller.update([{id:'day',activities:list}]);
  await update();
  a.title = 'Cảnh đẹp';
  await update();
  assert.equal(calls.length,1);
  a.title = 'Hồ nước';
  await update();
  assert.deepEqual(kinds(f),['access']);
  assert.equal(f.layers[0].items.length,0);
  a.accessPoint = {verified:true,lat:hp[2].lat,lng:hp[2].lng};
  a.placeId = 'fixture:west';
  f.window.TravelAccess = reviewedRoad(2);
  await update();
  assert.match(calls[1],/106\.7278/);
  await update([b,a]);
  b.id = 'new';
  await update();
  f.container.dataset.routingUrl = 'https://offline.test/route';
  await update();
  assert.equal(calls.length,5);
  assert.match(calls.at(-1),/^https:\/\/offline\.test/);
  f.advance(600001);
  await update();
  assert.equal(calls.length,6);
  b.type = 'transport';
  b.title = 'Đi bộ';
  await update();
  assert.equal(f.updates.at(-1).get('a->new').mode,'foot');
  assert.equal(calls.length,7);
});

test('Từ chối hình học bỏ qua điểm giữa, trục đảo, tọa độ hoặc chỉ số không hợp lệ', async () => {
  const [a,b,c] = xy;
  for (const reply of [
    routeResponse([road,road],[a,c],[a,b,c]),
    routeResponse([road],[a,b].map(p=>p.slice().reverse())),
    routeResponse([road],[a,b],[a,null]),
    routeResponse([road],[a,a],[a,b]),
    routeResponse([{...road,duration:NaN}],[a,b]),
    routeResponse([{...road,distance:-2}],[a,b])
  ]) {
    const n = (await reply.json()).waypoints.length;
    const f = createFixture(async ()=>reply);
    await f.controller.update([{id:'day',activities:hp.slice(0,n)}]);
    assert.ok(kinds(f).every(kind => kind === 'invalid'));
    assert.equal(f.layers[0].items.length,0);
  }
});

test('Lỗi nhà cung cấp đi bộ cho phép thử lại mà không xác nhận lối vào trước', async () => {
  const near = [xy[0][0],xy[0][1]-300/111195];
  let attempts = 0;
  const f = createFixture(async url => {
    if (!url.includes('routed-foot')) return routeResponse([road],[near,xy[1]],[near,xy[1]],[300,0]);
    return ++attempts === 1 ? {status:503,ok:false} :
      routeResponse([{distance:320,duration:270}],[xy[0],near]);
  });
  const plan = [{id:'day',activities:hp.slice(0,2)}];
  await f.controller.update(plan);
  assert.deepEqual(kinds(f),['unavailable']);
  assert.match(f.routes.textContent,/chưa tải được đoạn đi bộ/i);
  assert.equal(f.layers[0].items.length,0);
  await retryFirst(f);
  assert.equal(f.updates.at(-1).get('a->b').durationSeconds,690);
  assert.equal(f.layers[0].items.length,2);
  await f.controller.update(plan,'day');
  assert.equal(f.updates.at(-1).get('a->b').distanceMeters,4420);
  assert.match(f.routes.textContent,/320 m đi bộ/);
  assert.equal(f.layers[0].items.length,2);
  assert.equal(attempts,2);
});

test('Xem tuyến gồm đường vòng, cổng, ghim và chỉ thu hẹp vào nhóm đã xác nhận', async () => {
  const detour = [106.68,20.88];
  const gate = {...hp[0],accessPoint:{verified:true,lat:hp[3].lat,lng:hp[3].lng}};
  const plan = [{id:'day',activities:[gate,hp[1],{...hp[2],ferry_required:1}]}];
  let calls = 0;
  const f = createFixture(async () => {
    calls++;
    return routeResponse([road],[xy[3],detour,xy[1]]);
  });
  gate.placeId = 'fixture:west';
  f.window.TravelAccess = reviewedRoad(3);
  await f.controller.update(plan);
  const section = f.routes.children[1].children[0];
  section.children[0].children.find(c=>c.textContent==='Xem tuyến').handlers.click();
  const points = () => Array.from(f.map.views.at(-1).points,p=>Array.from(p).reverse());
  for (const point of [detour,...xy]) assert.ok(points().some(p=>p[0]===point[0] && p[1]===point[1]));
  section.children[1].children[0].children.find(c=>c.textContent.includes('Xem đoạn đã có')).handlers.click();
  assert.deepEqual(points(),[xy[3],detour,xy[1]]);
  assert.equal(calls,1);
});

const {gate,pier,island,crossing,plan:multiDay} = require('./fixtures/planner-access');
function multiFixture(entries, crossings = [], intercept = () => null) {
  const calls = [];
  const f = createFixture(async url => {
    const path = url.split('?')[0].split('/').at(-1).split(';').map(p => p.split(',').map(Number));
    const foot = url.includes('routed-foot');
    calls.push({path,foot});
    return intercept(path,foot) || routeResponse([foot ? {distance:400,duration:240} : road],path);
  },true,{entries,crossings});
  return {...f,calls};
}

test('Có cổng hai chiều, đường tới bến và ghim đảo độc lập, thiếu tàu không tính đủ',async()=>{
  const f = multiFixture([gate,pier]);
  await f.controller.update(multiDay);
  assert.deepEqual(kinds(f),['routed','routed','partial']);
  assert.deepEqual(f.calls.filter(c=>c.foot).map(c=>c.path),[
    [[105.721,18.817],[105.7244,18.8178]],[[105.7244,18.8178],[105.721,18.817]]]);
  const [a,b,c] = f.updates.at(-1).values();
  assert.equal(a.durationSeconds,660);
  assert.equal(b.distanceMeters,4500);
  assert.equal(c.distanceMeters,null);
  assert.equal(c.durationSeconds,null);
  assert.equal(c.parts[0].provider,'osrm');
  assert.equal(f.layers[0].items.length,5);
  assert.equal(f.layers[0].items.filter(l=>l.options.dashArray).length,2);
  assert.match(f.routes.textContent,/Đã có đường đến bến · Chưa xác minh tuyến tàu/);
  assert.equal(await f.controller.compareDay(multiDay[0],()=>true),null);
});

test('Tàu đúng chiều và cả hai đầu, không đảo hình khi quay lại hoặc cộng giờ chờ',async()=>{
  const f = multiFixture([pier,island],[crossing]);
  const activities = multiDay[0].activities.slice(2);
  await f.controller.update([{activities}]);
  const leg = f.updates.at(-1).get('c->d');
  assert.equal(leg.kind,'routed');
  assert.equal(leg.durationSeconds,1460);
  assert.equal(leg.distanceMeters,8800);
  assert.deepEqual(Array.from(leg.parts,p=>p.mode),['car','ferry','foot']);
  assert.equal(f.layers[0].items.length,3);
  await f.controller.update([{activities:activities.slice().reverse()}]);
  assert.deepEqual(kinds(f),['partial']);
  assert.equal(f.layers[0].items.length,1);
  assert.equal(f.calls.at(-1).path[0][0],pier.point[1]);
});

test('Lỗi đi bộ vẫn giữ xe, thử lại chỉ phần thiếu và không nhân lớp', async()=>{
  let fail = true;
  const f = multiFixture([gate],[],(_,foot)=>foot && fail ? {ok:false,status:503}:null);
  await f.controller.update([{activities:multiDay[0].activities.slice(0,2)}]);
  assert.deepEqual(kinds(f),['partial']);
  assert.equal(f.layers[0].items.length,1);
  const car = f.layers[0].items[0];
  fail = false;
  await retryFirst(f);
  assert.deepEqual(kinds(f),['routed']);
  assert.equal(f.calls.length,3);
  assert.ok(f.layers[0].items.includes(car));
  assert.equal(f.layers[0].items.length,2);
});

test('Chỉ nhận lối vào từ nguồn đã duyệt, loại sai chiều, sai chi nhánh và sai phương tiện',async()=>{
  const [a,b] = multiDay[0].activities;
  const f = multiFixture([{...gate,directions:['out']},{...gate,id:'other',placeId:'other'},
    {...gate,id:'bike',modes:['bike']}]);
  await f.controller.update([{activities:[a,{...b,accessPoint:{lat:18,lng:105,verified:true},accessPoints:[gate]}]}]);
  assert.equal(f.calls.length,0);
  assert.deepEqual(kinds(f),['access']);
});

function reviewedRoad(i) {
  return require('../public/js/planner-access').compile({entries:[{
    ...gate,placeId:'fixture:west',pin:[hp[0].lat,hp[0].lng],point:[hp[i].lat,hp[i].lng],
    type:'approach',gap:'Chờ xác minh',modes:['foot','car']
  }]});
}

test('So sánh thời gian thật, giữ lựa chọn theo từng chiều, dùng lại phần không đổi',async()=>{
  const slow = {...gate,id:'slow',point:[18.817,105.722]};
  const fast = {...gate,id:'fast',point:[18.817,105.720]};
  const f = multiFixture([slow,fast],[],(path,foot)=>{
    const duration = path.some(p=>p[0]===105.720) ? 120 : 240;
    return routeResponse([{distance:foot?420:1100,duration}],path);
  });
  const activities = structuredClone(multiDay[0].activities.slice(0,2));
  const update = () => f.controller.update([{activities}]);
  await update();
  assert.equal(f.updates.at(-1).get('a->b').durationSeconds,240);
  activities[1].accessChoice = {in:slow.id};
  await update();
  assert.equal(f.updates.at(-1).get('a->b').durationSeconds,480);
  assert.equal(f.calls.length,4);
  f.window.TravelAccess = require('../public/js/planner-access').compile({entries:[{...slow,version:2},fast]});
  await update();
  assert.equal(f.calls.length,6);
  assert.equal(f.layers[0].items.length,2);
  activities[1].accessChoice = {in:'unknown'};
  await update();
  assert.equal(f.updates.at(-1).get('a->b').durationSeconds,240);
  assert.equal(f.calls.length,6);
});

test('Bến sai tuyến, sai chiều, hình học sai hoặc thiếu quyền không sinh nét tàu',async()=>{
  for (const service of [
    {...crossing,line:'F2'}, {...crossing,placeId:'other'}, {...crossing,from:island.id,to:pier.id},
    {...crossing,geometry:{...crossing.geometry,license:''}},
    {...crossing,geometry:{...crossing.geometry,path:[pier.point,island.point]}},
    {...crossing,geometry:{...crossing.geometry,path:crossing.geometry.path.slice().reverse()}},
    {...crossing,geometry:{...crossing.geometry,duration:0}},
    {...crossing,geometry:null,schedule:'Xem lịch thử nghiệm'}
  ]) {
    const f = multiFixture([pier,island],[service]);
    await f.controller.update([{activities:multiDay[0].activities.slice(2)}]);
    assert.deepEqual(kinds(f),['partial']);
    assert.equal(f.updates.at(-1).get('c->d').durationSeconds,null);
    assert.ok(!f.layers[0].items.some(l=>l.options.color==='#0077cd'));
    if (service.schedule) assert.match(f.routes.textContent,/Xem lịch thử nghiệm/);
  }
});

test('Thiếu lối đi bộ trước bến vẫn giữ tuyến xe từ bến, tàu không mang theo xe',async()=>{
  const service = {...crossing,from:island.id,to:pier.id,geometry:{...crossing.geometry,
    path:[island.point,[18.788,105.761],pier.point]}};
  const f = multiFixture([pier,island],[service],(_,foot)=>foot ? {ok:false,status:503}:null);
  await f.controller.update([{activities:multiDay[0].activities.slice(2).reverse()}]);
  const leg = f.updates.at(-1).get('d->c');
  assert.deepEqual(Array.from(leg.parts,p=>p.mode),['ferry','car']);
  assert.equal(leg.kind,'partial');
  assert.match(f.routes.textContent,/Chỉ chở khách/);
  assert.equal(leg.durationSeconds,null);
  assert.equal(f.calls[1].path[0][0],pier.point[1]);
});

test('Đi bộ tự động đúng chiều, lỗi chiều đi ra không xóa chặng đến',async()=>{
  const near = [xy[1][0],xy[1][1]-400/111195];
  const paths = [];
  const f = createFixture(async url=>{
    const path = url.split('?')[0].split('/').at(-1).split(';').map(p=>p.split(',').map(Number));
    if (url.includes('routed-foot')) {
      paths.push(path);
      return routeResponse([{distance:450,duration:300}],[near,xy[1]]);
    }
    path[1]=near;
    return routeResponse(path.slice(1).map(()=>road),path,path,[0,400,0]);
  });
  await f.controller.update([{activities:hp.slice(0,3)}]);
  assert.deepEqual(kinds(f),['routed','offroad']);
  assert.deepEqual(paths,[[near,xy[1]],[xy[1],near]]);
  assert.equal(f.updates.at(-1).get('a->b').durationSeconds,720);
  assert.equal(f.layers[0].items.length,2);
});

test('Cổng và bến không vượt 9 lượt tra, không chuyển sang ô tô khi chọn xe máy',async()=>{
  const many = Array.from({length:8},(_,i)=>({...gate,id:'g'+i,point:[18.817,105.721+i/10000]}));
  const f = multiFixture(many);
  const days = [{activities:multiDay[0].activities.slice(0,2)}];
  await f.controller.update(days);
  assert.equal(f.calls.length,9);
  assert.deepEqual(kinds(f),['routed']);
  await f.controller.update(days,'all','motorbike');
  assert.deepEqual(kinds(f),['access']);
  assert.equal(f.calls.length,9);
  assert.equal(f.layers[0].items.length,0);
});

test('Không dùng cờ tự khai, lối vào cũ, mã trùng hoặc ghim sai chi nhánh',()=>{
  const api = require('../public/js/planner-access');
  const entry = api.catalogue.entries[0];
  const a = {placeId:entry.placeId,lat:entry.pin[0],lng:entry.pin[1]};
  assert.equal(api.lookup(a)[0].id,entry.id);
  for (const patch of [{placeId:'wrong'},{lat:18.9},{coord_status:'manual'},{coordStatus:'pending_verification'}]) {
    assert.deepEqual(api.lookup({...a,...patch}),[]);
  }
  const duplicate = api.compile({entries:[entry,entry]});
  assert.deepEqual(duplicate.lookup(a),[]);
  assert.deepEqual(duplicate.errors,[entry.id]);
  assert.equal(api.compile({entries:[{...entry,source:'javascript:alert(1)'}]}).errors.length,1);
});
