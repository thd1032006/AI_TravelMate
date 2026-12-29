'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { openLocalDatabase } = require('../database/db');
const { resolveLocation, getRecommendations } = require('../api/services/travel-data');
const { addDays, parseForecastDates, createForecastService } = require('../api/services/travel-weather');

async function catalogFixture(t) {
  const db = openLocalDatabase(':memory:');
  t.after(() => db.close());
  await db.exec(readFileSync(path.join(__dirname, '../database/schema.sql'), 'utf8'));
  const insert = `INSERT INTO destinations (name, location, category, lat, lng, attractions, review_count)
    VALUES (?, ?, ?, ?, ?, ?, 900)`;
  await db.run(insert, 'Đà Nẵng', 'Đà Nẵng, Việt Nam', 'Biển', 16.0544, 108.2022, JSON.stringify([
    { name: 'Bãi biển Mỹ Khê', desc: 'Bãi cát ven biển.', address: 'Đà Nẵng' },
    { name: 'Bảo tàng Điêu khắc Chăm', desc: 'Phòng trưng bày điêu khắc.', address: 'Đà Nẵng' },
    { name: 'Đền Mẫu', desc: 'Công trình tín ngưỡng.', latitude: 15.9, longitude: 108.2 }
  ]));
  await db.run(insert, 'Quảng Ngãi', 'Quảng Ngãi, Việt Nam', 'Biển', 15.12, 108.8, JSON.stringify([{ name: 'Đền Mẫu' }]));
  await db.exec("INSERT OR IGNORE INTO tourism_types (code,name,icon) VALUES ('SEA','Biển và hải đảo','waves'); INSERT INTO destination_tourism_types (destination_id,tourism_type_code) VALUES (1,'SEA'),(2,'SEA');");
  return db;
}

test('Tìm kiếm đồng thời dùng chung danh mục, tách ẩm thực và làm mới sau cập nhật', async t => {
  const { searchPublishedPlaces } = require('../api/routes/places.db');
  const { invalidateSearchIndex } = require('../backend/services/search-index');
  const db = await catalogFixture(t);
  const read = db.all.bind(db);
  let scans = 0;
  db.all = (sql, ...args) => {
    if (/FROM candidate_places/i.test(sql)) scans++;
    return read(sql, ...args);
  };
  const search = (q, options) => searchPublishedPlaces(db, { q, ...options });
  const [first, second] = await Promise.all([search('my khe'), search('Đền Mẫu')]);
  assert.equal(first.data[0].name, 'Bãi biển Mỹ Khê');
  assert.equal(second.total, 2);
  first.data[0].name = 'Thay đổi từ bên gọi';
  assert.equal((await search('Mỹ Khê')).data[0].name, 'Bãi biển Mỹ Khê');
  assert.equal(scans, 1);
  await search('my khe', { includeCuisine: true });
  assert.equal(scans, 2);
  await db.run('UPDATE destinations SET is_active = 0 WHERE id = 1');
  invalidateSearchIndex(db);
  assert.deepEqual((await search('Đền Mẫu')).data.map(p => p.destination_id), [2]);
  assert.equal(scans, 3);
});

test('địa điểm cụ thể, tên trùng và địa điểm theo ngữ cảnh', async t => {
  const db = await catalogFixture(t);
  const area = await resolveLocation('Mình đi Đà Nẵng', { db });
  assert.equal(area.status, 'resolved');
  assert.equal(area.place.kind, 'destination');
  assert.equal((await resolveLocation('Ở đó 3 ngày tới có mưa không?', { contextPlace: area.place, db })).place.id, area.place.id);
  assert.equal((await resolveLocation('Nha Sam nơi chưa có dữ liệu', { contextPlace: area.place, db })).status, 'not_found');
  assert.equal((await resolveLocation('Bãi biển Mỹ Khê', { db })).status, 'ambiguous');
  const beach = (await resolveLocation('Bãi biển Mỹ Khê, Đà Nẵng', { db, exact: true })).place;
  assert.equal(beach.name, 'Bãi biển Mỹ Khê');
  assert.equal(beach.approximate, false);
  assert.notEqual(beach.latitude, area.place.latitude);
  assert.equal((await resolveLocation('Đền Mẫu', { db })).status, 'ambiguous');
  const temple = (await resolveLocation('Đền Mẫu', { db, contextPlace: area.place })).place;
  assert.equal(temple.latitude, 15.9);
  const approximation = (await resolveLocation('Đền Mẫu ở Quảng Ngãi', { db })).place;
  assert.equal(approximation.approximate, true);
  assert.match(approximation.coordinateLabel, /Quảng Ngãi/);
});

test('gợi ý cụ thể theo sở thích và không suy diễn số phổ biến có sẵn trong danh mục', async t => {
  const db = await catalogFixture(t);
  const recommendations = await getRecommendations({ db });
  assert.equal(recommendations.heading, 'Gợi ý phù hợp');
  assert.ok(recommendations.places.every(place => place.weeklyInteractions === undefined));
  const area = (await resolveLocation('Đà Nẵng', { db })).place;
  const beach = (await getRecommendations({ db, place: area, interests: ['biển'] })).places[0];
  assert.equal(beach.name, 'Bãi biển Mỹ Khê');
  assert.equal(beach.url, '/destination-detail.html?id=1&spot=0#att-name-0');
  assert.equal((await getRecommendations({ db, place: area, interests: 'trong nhà' })).places[0].name, 'Bảo tàng Điêu khắc Chăm');
});

test('dữ liệu tuần chỉ tính thành viên khác nhau có tương tác thật trong tuần', async t => {
  const db = await catalogFixture(t);
  const addUser = 'INSERT INTO users (name,email,password) VALUES (?,?,?)';
  const addFavorite = 'INSERT INTO user_favorites (user_id,destination_id,created_at) VALUES (?,?,?)';
  const now = await db.get("SELECT datetime('now','localtime') now, datetime('now','localtime','-21 days') old");
  for (let id = 1; id <= 4; id++) {
    await db.run(addUser, `Fixture ${id}`, `fixture${id}@example.test`, 'fixture');
    await db.run(addFavorite, id, 1, id <= 3 ? now.now : now.old);
    await db.run(addFavorite, id, 2, id <= 3 ? now.now : now.old);
  }
  await db.run('INSERT INTO reviews (user_id,destination_id,rating,content,is_approved,created_at) VALUES (1,1,5,?,1,?)', 'Fixture', now.now);
  const data = await getRecommendations({ db });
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

test('Không dùng UV, tầm nhìn hoặc nhiệt độ cao của ngày mai cho giờ hiện tại bị thiếu', async () => {
  const today = '2026-12-31';
  const tomorrow = '2027-01-01';
  const forecast = createForecastService({
    clock: () => new Date('2026-12-31T16:45:00Z'),
    fetcher: async () => Response.json({
      current: { time: today + 'T23:45', temperature_2m: 17 },
      daily: { time: [tomorrow], temperature_2m_max: [25] },
      hourly: { time: [tomorrow + 'T00:00'], visibility: [8000], uv_index: [0] }
    })
  });
  const result = await forecast({ latitude: 21.03, longitude: 105.85 }, { startDate: today, endDate: tomorrow });
  assert.equal(result.status, 'partial');
  assert.equal(result.current.high, null);
  assert.equal(result.current.visibility, null);
  assert.equal(result.current.uvIndex, null);
  assert.equal(result.hourlyByDate[tomorrow][0].visibility, 8000);
  assert.equal(result.hourlyByDate[tomorrow][0].uvIndex, 0);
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

test('Đặc sản chỉ có trong bảng riêng và lọc vùng cũ trước khi giới hạn', async t => {
  const db = await catalogFixture(t);
  const {getExploreSuggestions} = require('../api/routes/places.db');
  await db.exec(`
    INSERT INTO destinations (id,name,location,category) VALUES (3,'Tuyên Quang','Tuyên Quang','Núi');
    ALTER TABLE candidate_places ADD COLUMN open_status TEXT DEFAULT 'unknown';
    CREATE TABLE regional_specialties(specialty_id TEXT,name TEXT,former_province_code TEXT,origin_story TEXT,destination_id INTEGER,is_active INTEGER);
    CREATE TABLE dining_venues(venue_id TEXT,name TEXT,address TEXT,former_province_code TEXT,destination_id INTEGER,is_active INTEGER,open_status TEXT);
    INSERT INTO regional_specialties VALUES ('one','Phở Tráng Kìm','02','Nguồn riêng',3,1),('two','Cá Na Hang','08','Vùng khác',3,1);
    INSERT INTO dining_venues VALUES ('closed','Quán tạm nghỉ','A','02',3,1,'temp_closed');
  `);
  const result = await getExploreSuggestions(db,{destinations:'Ha Giang',kind:'cuisine',q:'pho trang kim'});
  assert.deepEqual(result.data.map(p=>[p.specialtyId,p.desc]),[['one','Nguồn riêng']]);
  assert.equal((await getExploreSuggestions(db,{destinations:'Hà Giang',kind:'cuisine'})).total,1);
  await db.exec('ALTER TABLE regional_specialties RENAME COLUMN origin_story TO missing_column');
  await assert.rejects(getExploreSuggestions(db,{destinations:'Ha Giang'}),/origin_story/);
});

test('Giờ phục vụ qua nửa đêm thuộc ngày bắt đầu ca', () => {
  const {isVenueOpenAt} = require('../backend/services/culinary.service');
  const venue = {hours_json:'[{"days":[6],"open":"18:00","close":"02:00"}]'};
  assert(isVenueOpenAt(venue,'01:00',0));
  assert(!isVenueOpenAt(venue,'01:00',6));
  assert(!isVenueOpenAt(venue,'02:00',0));
});

test('ID điểm JSON giữ nguyên sau khi thay thứ tự, không tự gán ghim theo chỉ số cũ', async t => {
  const db = await catalogFixture(t);
  const {buildCatalog} = require('../api/services/travel-data');
  const rows = await db.all('SELECT * FROM destinations');
  const first = buildCatalog(rows,[]).attractions.find(p=>p.name==='Đền Mẫu' && p.destinationId===1);
  rows[0].attractions = JSON.stringify(JSON.parse(rows[0].attractions).reverse());
  const next = buildCatalog(rows,[]).attractions.find(p=>p.id===first.id);
  assert.equal(next.name,first.name);
  assert.equal(next.latitude,15.9);
  assert.equal((await resolveLocation('Đền Mẫu',{db,placeId:'poi:1:0'})).status,'not_found');
});

test('Ghim Đảo Lớn không được dùng lại cho Đảo Bé',()=>{
  const {disputedPoint}=require('../backend/services/coordinate-review');
  assert.equal(disputedPoint(22,15.38091,109.117459,'Đảo Bé Lý Sơn (Xã đảo An Bình)'),true);
  assert.equal(disputedPoint(22,15.38091,109.117459,'Đảo Lý Sơn'),false);
});

test('Giữ bằng chứng tiếp cận từ danh mục khi tạo, lưu và mở lại lịch', async t => {
  const {buildCatalog} = require('../api/services/travel-data');
  const {searchPublishedPlaces} = require('../api/routes/places.db');
  const {createItineraryService} = require('../backend/services/itinerary.service');
  const {tripFields,tripDays} = require('../api/services/trip-planner.db');
  const gate = {lat:18.68,lng:105.67,verified:true};
  const names = ['Bảo tàng mẫu','Khu tham quan mẫu'];
  const rows = [{id:16,name:'Nghệ An',category:'Di sản',description:'Danh mục mẫu',
    lat:18.67,lng:105.68,attractions:JSON.stringify([{name:names[0]}])}];
  const candidates = names.map((name,i) => ({name,place_id:'poi:fixture:'+i,destination_id:16,
    lat:18.67+i*.01,lng:105.69,coord_status:'verified',ferry_required:i,
    access_point:i ? null : JSON.stringify(gate),access_unknown:i===0}));
  const db = {
    all:async sql => sql.includes('SELECT c.* FROM candidate_places') ? candidates :
      sql.includes('FROM destinations WHERE is_active') ? rows : [],
    get:async () => null
  };
  t.mock.method(require('../database/db'),'getDb',()=>db);
  const {attractions,destinations} = buildCatalog(rows,candidates);
  const result = await searchPublishedPlaces(db,{q:names[0]});
  assert.deepEqual(result.data[0].accessPoint,gate);
  assert.equal(result.data[0].accessUnknown,true);
  assert.equal(attractions.find(p => p.id === candidates[1].place_id).ferryRequired,true);
  const service = createItineraryService({
    travelData:{
      resolveLocation:async()=>({status:'resolved',place:destinations[0]}),
      getRecommendations:async()=>({places:attractions}),getForecast:async()=>null
    },
    provider:{generateJson:async()=>({assumptions:[],budgetSuggestions:[],days:[
      {day:1,date:'2035-07-10',title:'Nghệ An',destinations:['Nghệ An'],
        activities:candidates.map((p,i)=>({time:i?'14:00':'09:00',type:'sightseeing',place:p.name,placeId:p.place_id}))}
    ]})}
  });
  const plan = await service.generate({destination:'Nghệ An',startingLocation:'Nghệ An',duration:1,
    startDate:'2035-07-10',participants:2,budget:3000000});
  const saved = tripFields({...plan,title:'Nghệ An'});
  const stops = tripDays(saved)[0].activities;
  const a = stops.find(p=>p.placeId===candidates[0].place_id);
  const b = stops.find(p=>p.placeId===candidates[1].place_id);
  assert.deepEqual(a.accessPoint,gate);
  assert.equal(a.accessUnknown,true);
  assert.equal(a.coord_status,'verified');
  assert.equal(b.ferry_required,true);
  assert.equal(b.ferryRequired,true);
});

test('Mã lối vào đúng địa điểm qua danh mục và lưu/mở, bỏ mã của chi nhánh khác',()=>{
  const {buildCatalog} = require('../api/services/travel-data');
  const {tripFields,tripDays} = require('../api/services/trip-planner.db');
  const place = {place_id:'poi:16:att:4',name:'Đảo Lan Châu',lat:18.8178,lng:105.7244,
    destination_id:16,coord_status:'verified',ferry_required:0};
  const cat = buildCatalog([{id:16,name:'Nghệ An',category:'Du lịch',attractions:'[]'}],[place]);
  assert.deepEqual(cat.attractions[0].accessPointIds,['lan-chau-west']);
  const save = a=>tripDays(tripFields({title:'Mẫu',destination:'Nghệ An',duration:1,days:[{day:1,activities:[a]}]}))[0].activities[0];
  const first = save({...place,title:place.name,accessPointIds:['fake'],accessChoice:{in:'lan-chau-west',out:'fake'}});
  assert.deepEqual(first.accessPointIds,['lan-chau-west']);
  assert.deepEqual(first.accessChoice,{in:'lan-chau-west'});
  const other = save({...first,place_id:'other'});
  assert.deepEqual(other.accessChoice,{});
  assert.deepEqual(other.accessPointIds,[]);
});

test('Google 429 và 503 giữ Retry-After và dừng trước OSRM', async t=>{
  const router = require('../api/routes/travel-data.db');
  const handler = router.stack.find(layer=>layer.route?.path==='/directions').route.stack[0].handle;
  const old = process.env.GOOGLE_MAPS_API_KEY;
  process.env.GOOGLE_MAPS_API_KEY='offline';
  t.after(()=>{ if (old === undefined) delete process.env.GOOGLE_MAPS_API_KEY; else process.env.GOOGLE_MAPS_API_KEY=old; });
  for (const status of [429,503]) {
    const mock = t.mock.method(globalThis,'fetch',async()=>new Response('',{status,headers:{'Retry-After':'90'}}));
    const res = {set(k,v){this[k]=v;},status(n){this.code=n;return this;},json(body){this.body=body;}};
    await handler({body:{mode:'car',points:[[18.7,105.7],[18.8,105.8]]}},res,err=>{throw err;});
    mock.mock.restore();
    assert.equal(res.code,status);
    assert.equal(res['Retry-After'],'90');
    assert.equal(res.body.data.status,'unavailable');
  }
});

test('Tuyến thủ công phân biệt lỗi tạm thời, thiếu đường và thời hạn chờ của dịch vụ',async t=>{
  const {routePair}=require('../api/services/manual-routing');
  for (const key of ['GOOGLE_MAPS_API_KEY','GOOGLE_PLACES_API_KEY']) {
    const previous=process.env[key];
    process.env[key]='';
    t.after(()=>{ if (previous===undefined) delete process.env[key]; else process.env[key]=previous; });
  }
  const from={lat:16.4,lng:107.5},to={lat:16.42,lng:107.51};
  const load=()=>routePair(from,to,'car');
  const replies=[
    new Response('',{status:503}),
    Response.json({code:'NoRoute'},{status:400}),
    new Response('',{status:429,headers:{'Retry-After':'75'}}),
    Response.json({routes:[{geometry:{coordinates:[[107.5,16.4],[107.51,16.42]]},legs:[{distance:4000,duration:600}]}]})
  ];
  let now=1000000;
  t.mock.method(Date,'now',()=>now);
  const network=t.mock.method(globalThis,'fetch',async()=>replies.shift());
  assert.equal((await load()).retryable,true);
  assert.ok(!(await load()).retryable);
  assert.equal((await load()).retryAfter,75);
  now+=74000;
  assert.equal((await load()).retryAfter,1);
  assert.equal(network.mock.callCount(),3);
  now+=2000;
  assert.equal((await load()).status,'ok');
  assert.equal((await load()).status,'ok');
  assert.equal(network.mock.callCount(),4);
});
