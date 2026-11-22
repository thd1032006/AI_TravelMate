'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const Database = require('better-sqlite3');
const { resolveLocation, getRecommendations } = require('../api/services/travel-data');
const { addDays, parseForecastDates, createForecastService } = require('../api/services/travel-weather');

function catalogFixture(t) {
  const db = new Database(':memory:');
  t.after(() => db.close());
  db.exec(readFileSync(path.join(__dirname, '../database/schema.sql'), 'utf8'));
  const insert = db.prepare(`INSERT INTO destinations (name, location, category, lat, lng, attractions, review_count)
    VALUES (?, ?, ?, ?, ?, ?, 900)`);
  insert.run('Đà Nẵng', 'Đà Nẵng, Việt Nam', 'Biển', 16.0544, 108.2022, JSON.stringify([
    { name: 'Bãi biển Mỹ Khê', desc: 'Bãi cát ven biển.', address: 'Đà Nẵng' },
    { name: 'Bảo tàng Điêu khắc Chăm', desc: 'Phòng trưng bày điêu khắc.', address: 'Đà Nẵng' },
    { name: 'Đền Mẫu', desc: 'Công trình tín ngưỡng.', latitude: 15.9, longitude: 108.2 }
  ]));
  insert.run('Quảng Ngãi', 'Quảng Ngãi, Việt Nam', 'Biển', 15.12, 108.8, JSON.stringify([{ name: 'Đền Mẫu' }]));
  db.exec("INSERT OR IGNORE INTO tourism_types (code,name,icon) VALUES ('SEA','Biển và hải đảo','waves'); INSERT INTO destination_tourism_types (destination_id,tourism_type_code) VALUES (1,'SEA'),(2,'SEA');");
  return db;
}

test('địa điểm cụ thể, tên trùng và địa điểm theo ngữ cảnh', t => {
  const db = catalogFixture(t);
  const area = resolveLocation('Mình đi Đà Nẵng', { db });
  assert.equal(area.status, 'resolved');
  assert.equal(area.place.kind, 'destination');
  assert.equal(resolveLocation('Ở đó 3 ngày tới có mưa không?', { contextPlace: area.place, db }).place.id, area.place.id);
  assert.equal(resolveLocation('Nha Sam nơi chưa có dữ liệu', { contextPlace: area.place, db }).status, 'not_found');
  assert.equal(resolveLocation('Bãi biển Mỹ Khê', { db }).status, 'ambiguous');
  const beach = resolveLocation('Bãi biển Mỹ Khê, Đà Nẵng', { db, exact: true }).place;
  assert.equal(beach.name, 'Bãi biển Mỹ Khê');
  assert.equal(beach.approximate, false);
  assert.notEqual(beach.latitude, area.place.latitude);
  assert.equal(resolveLocation('Đền Mẫu', { db }).status, 'ambiguous');
  const temple = resolveLocation('Đền Mẫu', { db, contextPlace: area.place }).place;
  assert.equal(temple.latitude, 15.9);
  const approximation = resolveLocation('Đền Mẫu ở Quảng Ngãi', { db }).place;
  assert.equal(approximation.approximate, true);
  assert.match(approximation.coordinateLabel, /Quảng Ngãi/);
});

test('gợi ý cụ thể theo sở thích và không suy diễn số phổ biến có sẵn trong danh mục', t => {
  const db = catalogFixture(t);
  const recommendations = getRecommendations({ db });
  assert.equal(recommendations.heading, 'Gợi ý phù hợp');
  assert.ok(recommendations.places.every(place => place.weeklyInteractions === undefined));
  const area = resolveLocation('Đà Nẵng', { db }).place;
  const beach = getRecommendations({ db, place: area, interests: ['biển'] }).places[0];
  assert.equal(beach.name, 'Bãi biển Mỹ Khê');
  assert.equal(beach.url, '/destination-detail.html?id=1&spot=0#att-name-0');
  assert.equal(getRecommendations({ db, place: area, interests: 'trong nhà' }).places[0].name, 'Bảo tàng Điêu khắc Chăm');
});

test('dữ liệu tuần chỉ tính thành viên khác nhau có tương tác thật trong tuần', t => {
  const db = catalogFixture(t);
  const addUser = db.prepare('INSERT INTO users (name,email,password) VALUES (?,?,?)');
  const addFavorite = db.prepare('INSERT INTO user_favorites (user_id,destination_id,created_at) VALUES (?,?,?)');
  const now = db.prepare("SELECT datetime('now','localtime') now, datetime('now','localtime','-21 days') old").get();
  for (let id = 1; id <= 4; id++) {
    addUser.run(`Fixture ${id}`, `fixture${id}@example.test`, 'fixture');
    addFavorite.run(id, 1, id <= 3 ? now.now : now.old);
    addFavorite.run(id, 2, id <= 3 ? now.now : now.old);
  }
  db.prepare('INSERT INTO reviews (user_id,destination_id,rating,content,is_approved,created_at) VALUES (1,1,5,?,1,?)').run('Fixture', now.now);
  const data = getRecommendations({ db });
  assert.equal(data.heading, 'Đang hot tuần này');
  assert.deepEqual(data.places.map(place => place.weeklyInteractions), [3, 3]);
});

test('ngày tương đối theo thời gian điểm đến và khoảng ngày tuyệt đối', () => {
  const now = new Date('2026-11-20T17:20:00Z');
  const zone = 'Asia/Ho_Chi_Minh';
  assert.deepEqual(parseForecastDates('hôm nay', zone, now), { startDate: '2026-11-21', endDate: '2026-11-21' });
  assert.deepEqual(parseForecastDates('ngày mai', zone, now), { startDate: '2026-11-22', endDate: '2026-11-22' });
  assert.deepEqual(parseForecastDates('cuối tuần này', zone, now), { startDate: '2026-11-21', endDate: '2026-11-22' });
  assert.deepEqual(parseForecastDates('3 ngày tới', zone, now), { startDate: '2026-11-21', endDate: '2026-11-23' });
  assert.deepEqual(parseForecastDates('7 ngày tới', zone, now), { startDate: '2026-11-21', endDate: '2026-11-27' });
  assert.deepEqual(parseForecastDates('từ 23/11 đến 25/11', zone, now), { startDate: '2026-11-23', endDate: '2026-11-25' });
});

function forecastFixture() {
  let now = new Date('2026-11-20T17:20:00Z');
  let fails = false;
  let calls = 0;
  const today = '2026-11-21';
  const place = { name: 'Đà Nẵng', latitude: 16.0544, longitude: 108.2022, timezone: 'Asia/Ho_Chi_Minh' };
  const time = Array.from({ length: 9 }, (_, i) => addDays(today, i));
  const getForecast = createForecastService({ clock: () => now, fetcher: async url => {
    ++calls;
    assert.equal(url.searchParams.get('latitude'), String(place.latitude));
    assert.equal(url.searchParams.get('timezone'), 'Asia/Ho_Chi_Minh');
    if (fails) throw new DOMException('Hết thời gian', 'TimeoutError');
    return new Response(JSON.stringify({ daily: {
      time, temperature_2m_min: time.map(() => 17), temperature_2m_max: time.map(() => 23),
      precipitation_probability_max: [null, 25], weather_code: time.map(() => 61)
    } }));
  } });
  return {
    today, place, getForecast, calls: () => calls,
    fail: () => { fails = true; },
    advance: minutes => { now = new Date(now.getTime() + minutes * 60_000); }
  };
}

test('1, 3, 7 ngày, ngày ngoài phạm vi thực tế, dùng chung cache', async () => {
  const fake = forecastFixture();
  for (const count of [1, 3, 7]) {
    const data = await fake.getForecast(fake.place, { startDate: fake.today, endDate: addDays(fake.today, count - 1) });
    assert.equal(data.status, 'ok');
    assert.equal(data.days.length, count);
    assert.equal(data.days[0].rainProbability, null);
    assert.equal(data.source.name, 'Open-Meteo');
  }
  assert.equal(fake.calls(), 1);
  const partial = await fake.getForecast(fake.place, { startDate: '2026-11-28', endDate: '2026-12-01' });
  assert.equal(partial.status, 'partial');
  assert.equal(partial.days.length, 2);
  const future = await fake.getForecast(fake.place, { startDate: '2027-01-01' });
  assert.equal(future.status, 'out_of_range');
  assert.equal(future.lastDate, '2026-11-29');
  assert.deepEqual(future.days, []);
});

test('hết thời gian trả dữ liệu cache có ghi thời điểm hoặc trạng thái thiếu dự báo', async () => {
  const fake = forecastFixture();
  const fresh = await fake.getForecast(fake.place);
  fake.fail();
  fake.advance(21);
  const stale = await fake.getForecast(fake.place);
  assert.equal(stale.stale, true);
  assert.equal(stale.fetchedAt, fresh.fetchedAt);
  assert.match(stale.message, /dữ liệu đã lưu/);
  fake.advance(181);
  const unavailable = await fake.getForecast(fake.place);
  assert.equal(unavailable.status, 'unavailable');
  assert.deepEqual(unavailable.days, []);
  assert.equal(unavailable.fetchedAt, null);
});
