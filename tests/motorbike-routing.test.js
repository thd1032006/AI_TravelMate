'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createMotorbikeRouter } = require('../api/services/motorbike-routing');

const points = [[16.2389,108.0811],[16.23866,108.08041],[16.1886,108.1319]];
const coordinates = points.map(([lat,lng]) => [lng,lat]);
function response(weight = 'motor_scooter') {
  return { ok: true, status: 200, json: async () => ({
    code: 'Ok', waypoints: coordinates.map(location => ({ distance: 1, location })),
    routes: [{ weight_name: weight, geometry: { type: 'LineString', coordinates },
      legs: [{ duration: 41, distance: 76.7 }, { duration: 2658, distance: 12788 }] }]
  }) };
}

test('Xe máy dùng hồ sơ motor_scooter đúng thứ tự, gộp yêu cầu đồng thời và lưu tuyến tốt', async () => {
  const calls = [];
  const route = createMotorbikeRouter({ delay: 0, fetchRoute: async (_, opts) => {
    calls.push(JSON.parse(opts.body));
    return response();
  } });
  const [a,b] = await Promise.all([route(points),route(points)]);
  assert.equal(a.status, 'ok');
  assert.equal(a, b);
  assert.deepEqual(a.path, points);
  assert.equal(a.legs[1].duration, 2658);
  assert.equal(await route(points), a);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].costing, 'motor_scooter');
  assert.deepEqual(calls[0].locations.map(p => [p.lat,p.lon]), points);
  await route(points.slice().reverse());
  assert.equal(calls.length, 2);
});

test('Không dùng ô tô, tuyến thiếu đoạn hay phản hồi lỗi làm dữ liệu xe máy', async () => {
  const replies = [response('auto'), { ok:false, status: 400, json:async()=>({ code:'NoRoute' }) },
    { ok:false, status: 503 }, response()];
  const route = createMotorbikeRouter({ delay: 0, fetchRoute: async () => replies.shift() });
  for (const expected of ['invalid','noRoute','unavailable','ok']) {
    assert.equal((await route(points)).status, expected);
  }
  assert.equal((await createMotorbikeRouter({fetchRoute: async () => response()})(points.slice(1))).status, 'invalid');
});

test('Khi bị giới hạn tần suất, không tiếp tục gọi nhà cung cấp', async () => {
  let n = 0;
  const route = createMotorbikeRouter({fetchRoute: async () => { n++; return {status:429}; }});
  assert.equal((await route(points)).status, 'unavailable');
  assert.equal((await route(points.slice(1))).status, 'unavailable');
  assert.equal(n, 1);
});

test('Tôn trọng Retry-After dài hơn 60 giây khi Valhalla bận', async t => {
  let now = 1000, calls = 0;
  t.mock.method(Date, 'now', () => now);
  for (const status of [429,503]) {
    calls = 0;
    const route = createMotorbikeRouter({delay:0,fetchRoute:async () => {
      calls++;
      return {status,headers:{get:key => key === 'Retry-After' ? '120' : null}};
    }});
    assert.equal((await route(points)).retryAfter,120);
    now += 65000;
    assert.equal((await route(points)).retryAfter,55);
    assert.equal(calls,1);
    now += 56000;
    await route(points);
    assert.equal(calls,2);
  }
});
