'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const apiSource = fs.readFileSync(path.join(__dirname, '../public/js/api.js'), 'utf8');

function webApi({ offline = false, respond } = {}) {
  const calls = [];
  const storage = new Map();
  const window = { location: { href: '/trip-detail.html?id=42' } };
  vm.runInNewContext(apiSource, {
    window,
    AbortSignal,
    console: { warn() {} },
    localStorage: {
      getItem: key => storage.get(key),
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key),
    },
    fetch: async (url, options) => {
      calls.push({ url, options });
      if (offline) throw new TypeError('Không có mạng');
      if (respond) return respond(url);
      return { ok: true, json: async () => ({ success: true }) };
    },
  });
  return { api: window.API, calls, storage, window };
}

test('khách gọi trợ lý và chuyến đi không gửi cookie của phiên trước', async () => {
  const { api, calls } = webApi();
  await api.request('/chat', { method: 'POST' });
  await api.request('/trips/42');
  await api.request('/auth/login', { method: 'POST' });
  assert.deepEqual(calls.map(call => call.options.credentials), ['omit', 'omit', 'same-origin']);
  assert.equal(calls[0].options.headers.Authorization, undefined);
});

test('đổi tài khoản yêu cầu thu hồi phiên rồi xóa dữ liệu đăng nhập trên thiết bị', async () => {
  for (const offline of [false, true]) {
    const { api, calls, storage, window } = webApi({ offline });
    const previous = JSON.stringify({ id: 10, token: 'fixture-session-token' });
    storage.set('travelmate_user', previous);
    storage.set('user', previous);
    await api.auth.logout('/login.html');
    assert.equal(calls[0].url, '/api/v1/auth/logout');
    assert.equal(calls[0].options.method, 'POST');
    assert.equal(calls[0].options.headers.Authorization, 'Bearer fixture-session-token');
    assert.equal(storage.size, 0);
    assert.equal(window.location.href, '/login.html');
  }
});

test('404 từ trình xử lý chat không phát sinh lượt gửi lại dưới alias', async () => {
  const error = 'Không tìm thấy chuyến đi.';
  const { api, calls } = webApi({ respond: () => ({
    ok: false, status: 404, json: async () => ({ success: false, code: 'TRIP_NOT_FOUND', error }),
  }) });

  await assert.rejects(api.request('/chat', { method: 'POST' }), { message: error });
  assert.deepEqual(calls.map(call => call.url), ['/api/v1/chat']);
});

test('404 không có xác nhận từ API không gửi lại thao tác tạo chuyến đi', async () => {
  const { api, calls } = webApi({ respond: () => ({
    ok: false, status: 404, json: async () => { throw new SyntaxError('Phản hồi HTML'); },
  }) });

  await assert.rejects(api.trips.create({ title: 'Chuyến đi thử' }), { message: 'Lỗi HTTP: 404' });
  assert.deepEqual(calls.map(call => call.url), ['/api/v1/trips']);
});

test('chuyển alias khi máy chủ báo rõ đường dẫn API chưa được đăng ký', async () => {
  for (const code of ['API_ROUTE_NOT_FOUND', undefined]) {
    const result = { success: true, data: { reply: 'Chào bạn' } };
    const { api, calls } = webApi({ respond: url => ({
      ok: url === '/api/chat',
      status: url === '/api/chat' ? 200 : 404,
      json: async () => url === '/api/chat' ? result : { code, error: 'Endpoint API không tồn tại' },
    }) });

    assert.deepEqual(await api.request('/chat', { method: 'POST' }), result);
    assert.deepEqual(calls.map(call => call.url), ['/api/v1/chat', '/api/chat']);
  }
});
