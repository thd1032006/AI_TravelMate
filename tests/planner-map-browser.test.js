'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { existsSync, mkdirSync, readFileSync } = require('node:fs');
const { resolve, sep } = require('node:path');
const { chromium } = require('playwright');
// Trích OSRM routing.openstreetmap.de, dữ liệu © OpenStreetMap contributors.
// https://www.openstreetmap.org/copyright
const vinh = require('./fixtures/vinh-osrm.json');

const days = [
  [['Quảng trường Hồ Chí Minh',18.6797,105.6889], ['Thành cổ Vinh',18.6694,105.6761],
    ['Bảo tàng Xô Viết Nghệ Tĩnh',18.6725,105.6797]],
  [['Điểm di tích Mai Hắc Đế và Chùa Đại Tuệ',18.6989,105.5022], ['Khu di tích Kim Liên',18.6742,105.5561],
    ['Làng Hoàng Trù',18.6761,105.5681]],
  [['Biển Cửa Lò',18.81667,105.71667], ['Đảo Lan Châu',18.8178,105.7244],
    ['VinWonders Cửa Hội',18.7658,105.7478], ['Đảo Ngư',18.8031,105.7717]]
].map((items,i) => ({
  day:i+1, id:'d'+(i+1), activities:items.map(([title,lat,lng],j) => ({
    title, lat, lng, id:i+'-'+j, type:'sightseeing', coord_status:'verified', ferry_required:0
  }))
}));

const publicDir = resolve(__dirname, '../public');
const reports = process.env.MAP_REPORT_DIR || resolve(__dirname, '../reports/planner-map');
const baseline = process.env.MAP_BASELINE === '1';
let browser;
before(async () => {
  const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ||
    (existsSync(chrome) ? chrome : undefined) });
  mkdirSync(reports, {recursive:true});
});
after(async () => browser?.close());

function response(points, offsets = [], walk = false) {
  const coords = points.map(([lat,lng],i) => [lng,lat-(offsets[i] || 0)/111195]);
  if (walk) coords[1] = coords[0];
  return { code:'Ok', waypoints:coords.map((location,i) => ({location, distance:offsets[i] || 0})),
    routes:[{ legs:coords.slice(1).map(() => ({distance:walk ? 0 : 7100,duration:walk ? 0 : 600})),
      geometry:{ type:'LineString', coordinates:coords } }] };
}

const {gate,pier,island,crossing,plan} = require('./fixtures/planner-access');
const {snaps} = require('./fixtures/nghe-an-approaches.json');
async function planner(mobile, t, retryCase = false, scenario = '') {
  const data = structuredClone(days);
  if (scenario === 'real') {
    data[2].activities[1].placeId = 'poi:16:att:4';
    data[2].activities[3].placeId = 'poi:16:att:5';
  }
  if (['pier','ship'].includes(scenario)) data[2].activities = plan[0].activities;
  const page = await browser.newPage({
    viewport: mobile ? {width:412,height:890} : {width:1520,height:1100},
    hasTouch:mobile, isMobile:mobile
  });
  t.after(() => page.close());
  page.setDefaultTimeout(20000);
  const requests = [], errors = [];
  page.on('pageerror', err => { errors.push(err.message); console.error(err.message); });
  await page.addInitScript(plan => {
    localStorage.setItem('travelmate_user', JSON.stringify({ id:1, token:'offline' }));
    localStorage.setItem('travel-trip:ai-state-version', 'v2.0-fresh');
    localStorage.setItem('travel-trip:editor:user:1:local:test', JSON.stringify({plan}));
  }, {title:'Nghệ An', destination:'Nghệ An', intraCityTransportMode:'car',
    days:retryCase ? [days[0],{...days[1],activities:days[1].activities.slice(0,1)}] : data});
  await page.route('**/*', route => {
    const req = route.request();
    const { hostname, pathname } = new URL(req.url());
    if (hostname === 'tile.openstreetmap.org') return route.fulfill({
      contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#edf1ee"/></svg>'
    });
    if (hostname === 'routing.openstreetmap.de') {
      requests.push(req.url());
      const points = pathname.split('/').at(-1).split(';').map(p => p.split(',').map(Number).reverse());
      const index = [18.81667,18.8200463,18.7658].indexOf(points[0][0]);
      const json = (scenario === 'real' || scenario === 'legacy' && points.length === 2 && !pathname.includes('routed-foot') &&
        (points[0][0] === 18.8200463 || points[1][0] === 18.8200463 || points[1][0] === 18.7723425)) && index >= 0 ? snaps[index] :
        pathname.includes('routed-foot') ? response(points, [], !['pier','ship'].includes(scenario)) :
        points[0][0] === days[0].activities[0].lat ? vinh :
        response(points,points.length === 4 || scenario === 'legacy' ? [9.2,414.7,8.5,3643.1] : []);
      if (['pier','ship'].includes(scenario) && pathname.includes('routed-foot')) {
        json.routes[0].legs[0] = {distance:400,duration:240};
      }
      return route.fulfill({json});
    }
    if (hostname !== 'localhost') return route.abort();
    if (pathname === '/api/travel-data/directions') {
      requests.push(req.url());
      if (retryCase) return route.fulfill({status:503, body:''});
      return route.fulfill({ json:{ data:{status:'fallback_osrm',mode:req.postDataJSON().mode} } });
    }
    if (pathname.startsWith('/api/')) return route.fulfill({json:{success:true,data:[]}});
    const path = resolve(publicDir, '.'+pathname);
    if (!path.startsWith(publicDir+sep) || !existsSync(path)) return route.fulfill({status:404});
    if (!mobile && pathname === '/css/07-pages/planner-map.css') {
      return route.fulfill({contentType:'text/css',body:readFileSync(path,'utf8')+
        '\n#planner-map-canvas { width:682px; height:544px }'});
    }
    if (pathname === '/js/planner-map.js') {
      const probe = [
        ['pier','ship'].includes(scenario) ? 'window.TravelAccess = TravelAccess.compile(' + JSON.stringify(scenario === 'ship' ?
          {entries:[gate,pier,island],crossings:[crossing]} : {
          entries:[gate,{...gate,id:'gate2',name:'Cổng phụ',point:[18.817,105.722]},pier]
        }) + ')' : '',
        'L.Map.addInitHook(function(){window.testMap=this})',
        'const createMap = TravelPlannerMap.create',
        'TravelPlannerMap.create = options => {',
        '  const notify=options.onRoutesUpdated',
        '  options.onRoutesUpdated=(legs,mode)=>{window.legs=Array.from(legs.values());notify(legs,mode)}',
        '  return window.controller=createMap(options)',
        '}'
      ].join('\n');
      return route.fulfill({contentType:'application/javascript', body:readFileSync(path,'utf8')+'\n'+probe});
    }
    return route.fulfill({path});
  });
  await page.goto('http://localhost/planner.html?local=test');
  if (mobile) await page.locator('#planner-map-tab').tap();
  await page.waitForFunction(n => window.testMap && window.legs?.length === n &&
    legs.every(l => l.kind !== 'pending' && !l.checking),retryCase ? 2 : 7);
  return {page,requests,errors};
}

async function measure(page, stage, stroke = '#a51b52', index = 0) {
  const panel = page.locator('.planner-map-panel');
  await panel.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'start'}));
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await panel.screenshot({path:resolve(reports, (baseline?'before-':'after-')+stage+'.png')});
  const info = await page.evaluate(({stroke,index}) => {
    const path = document.querySelectorAll('path[fill="none"][stroke="'+stroke+'"]')[index];
    const pins = Array.from(document.querySelectorAll('.planner-map-marker-chips, .planner-map-position, .planner-map-ship, path[fill="#fff"]'), el => el.getBoundingClientRect());
    const box = testMap.getContainer().getBoundingClientRect();
    const length = path.getTotalLength();
    const ctm = path.getScreenCTM();
    let visible = 0;
    for (let i=0; i<200; i++) {
      const {x,y} = path.getPointAtLength(length*(i+.5)/200).matrixTransform(ctm);
      if (x < box.left || x > box.right || y < box.top || y > box.bottom) continue;
      if (!pins.some(r => {
        const cx = Math.max(r.left+r.height/2,Math.min(x,r.right-r.height/2));
        return Math.hypot(x-cx,y-r.top-r.height/2) <= r.height/2;
      })) visible++;
    }
    return { size:testMap.getSize(), width:testMap.getContainer().clientWidth, zoom:testMap.getZoom(),
      length:Math.round(length), visible, states:legs.map(l => l.kind) };
  },{stroke,index});
  console.log(stage, JSON.stringify(info));
  return info;
}

for (const mobile of [false,true]) test('Nghệ An · '+(mobile?'mobile':'desktop'), async t => {
  const {page,requests,errors} = await planner(mobile,t);
  const device = mobile ? 'mobile' : 'desktop';
  const overview = await measure(page,device+'-overview');
  assert.deepEqual(overview.states,['routed','routed','routed','routed','offroad','offroad','tooFar']);
  const group = page.locator('.planner-map-route-day');
  const first = group.first();
  const focus = first.getByText('Xem tuyến',{exact:true});
  const count = requests.length;
  if (baseline) {
    if (!mobile) {
      await page.locator('#planner-map-canvas').evaluate(el => el.style.width='390px');
      await page.waitForTimeout(150);
      await measure(page,device+'-resize');
      await page.locator('#planner-map-canvas').evaluate(el => el.style.width='682px');
      await page.locator('[data-planner-day="d1"]').click();
      await measure(page,device+'-filter');
    }
    return;
  }
  assert.ok(overview.visible > 80);
  assert.equal(overview.width,overview.size.x);
  assert.equal(requests.filter(url => url.includes('routed-foot')).length,2);
  assert.match(await page.locator('.planner-leg-summary').first().textContent(),/Ô tô · 2,6 km · khoảng 3 phút/);
  assert.match(await first.innerText(),/2\/2 chặng đủ tuyến/);
  assert.match(await group.nth(2).innerText(),/0\/3 chặng đủ tuyến.*2 chặng cần kiểm tra lối vào.*1 chặng cách đường hơn 1 km/s);
  assert.equal(await group.nth(2).getByText('Xem tuyến').count(),0);
  assert.equal(await page.locator('path[stroke="#17569e"]').count(),0);
  await (mobile ? focus.tap() : focus.click());
  const detail = await measure(page,device+'-focus');
  assert.ok(detail.visible > 160 && detail.zoom > overview.zoom);
  assert.equal(await page.locator('.planner-map-marker[title^="Ngày 1,"]').count(),3);
  assert.equal(await page.locator('path[stroke="#146349"]').count(),1);
  assert.match(await first.innerText(), /2,6 km.*793 m/s);
  assert.deepEqual(await page.evaluate(() => legs.slice(0,2).map(l => l.durationSeconds)),[205,138.2]);
  await page.locator('#planner-map-fit-btn').click();
  assert.equal(await page.evaluate(() => testMap.getZoom()),overview.zoom);
  assert.equal(requests.length,count);
  const cluster = page.locator('.planner-map-marker.is-cluster').filter({hasText:'123'}).first();
  if (mobile) await cluster.tap();
  else await cluster.press('Enter');
  const choices = page.locator('.planner-map-popup-choice');
  await choices.first().waitFor();
  assert.equal(await choices.count(),3);
  if (mobile) await choices.nth(1).tap();
  else {
    assert.ok(await choices.first().evaluate(el => el === document.activeElement));
    await choices.nth(1).click();
  }
  assert.equal(await page.locator('[data-activity-id="0-1"][data-selected]').count(),1);
  if (mobile) await page.locator('#planner-map-tab').tap();
  await page.locator('#planner-map-fit-btn').click();
  const before = await page.evaluate(() => {
    window.trackedMap = testMap;
    window.trackedPath = document.querySelector('path[stroke="#a51b52"]');
    testMap.zoomIn(1,{animate:false});
    testMap.panBy([26,17],{animate:false});
    return {zoom:testMap.getZoom(),point:testMap.getCenter()};
  });
  if (mobile) {
    await page.locator('#planner-timeline-tab').tap();
    await page.setViewportSize({width:780,height:412});
    await page.locator('#planner-map-tab').tap();
  } else {
    await page.locator('#planner-map-canvas').evaluate(el => el.style.width='390px');
  }
  await page.waitForFunction(old => testMap.getSize().x !== old &&
    testMap.getSize().x === testMap.getContainer().clientWidth &&
    testMap.getSize().y === testMap.getContainer().clientHeight,overview.width);
  const resized = await page.evaluate(({zoom,point}) => ({
    width:testMap.getSize().x, same:testMap === trackedMap && trackedPath.isConnected,
    shift:testMap.project(point,zoom).distanceTo(testMap.project(testMap.getCenter(),zoom)),
    zoom:testMap.getZoom()
  }),before);
  console.log(device+'-resize',resized);
  assert.ok(resized.shift < 2 && resized.same && resized.zoom === before.zoom);
  if (!mobile) assert.equal(resized.width,388);
  assert.equal(requests.length,count);
  if (mobile) await page.locator('#planner-timeline-tab').tap();
  await page.locator('[data-planner-day="d1"]').click();
  if (mobile) await page.locator('#planner-map-tab').tap();
  await page.locator('#planner-map-fit-btn').click();
  assert.equal(await group.count(),1);
  assert.equal(await page.locator('path[stroke="#146349"]').count(),0);
  assert.equal(await page.locator('path[stroke="#a51b52"]').count(),1);
  assert.equal(requests.length,count);
  if (mobile) await page.locator('#planner-timeline-tab').tap();
  await page.locator('[data-planner-day="all"]').click();
  if (mobile) await page.locator('#planner-map-tab').tap();
  await page.waitForFunction(() => legs.length === 7 && legs.every(l => l.kind !== 'pending'));
  assert.deepEqual(await page.evaluate(() => legs.map(l=>l.kind)),overview.states);
  assert.equal(await page.locator('path[stroke="#a51b52"]').count(),1);
  assert.equal(await page.locator('path[stroke="#146349"]').count(),1);
  assert.equal(requests.filter(url=>url.includes('routed-car') && url.includes('105.6889')).length,1);
  assert.deepEqual(errors,[]);
});

test('Tự phục hồi tuyến sau lỗi 503 trên bản đồ mà không tải lại trang',async t=>{
  const {page,requests,errors}=await planner(false,t,true);
  await page.waitForFunction(()=>legs.every(l=>l.kind==='routed'));
  assert.equal(await page.locator('path[stroke="#a51b52"]').count(),1);
  assert.equal(requests.length,2);
  assert.match(requests[1],/routed-car/);
  assert.deepEqual(errors,[]);
});

test('Mở lại lịch xe máy: xếp hàng, tự thử lỗi tạm thời và thử riêng đoạn còn thiếu',async t=>{
  const {page,errors}=await planner(false,t,true);
  const activities=Array.from({length:7},(_,i)=>({
    id:'m'+i,title:'Điểm '+i,place:'Điểm '+i,manualActivity:true,type:'sightseeing',
    destination_name:'Nghệ An',lat:18.67+i/1000,lng:105.68+i/1000,
    start_time:(10+i)+':00',end_time:(10+i)+':20'
  }));
  const calls=new Map();
  let active=0, peak=0;
  await page.route('**/travel-data/transfer',async route=>{
    const {from,to,mode}=route.request().postDataJSON();
    assert.equal(mode,'motorbike');
    const index=Math.round((from.lat-18.67)*1000);
    const count=(calls.get(index)||0)+1;
    calls.set(index,count);
    peak=Math.max(peak,++active);
    await new Promise(resolve=>setTimeout(resolve,60));
    active--;
    if (!index && count===1) return route.fulfill({status:503,json:{success:false}});
    if (index===2 && count===1) return route.fulfill({json:{data:{status:'unavailable',reason:'Kiểm tra vị trí.'}}});
    await route.fulfill({json:{data:{status:'ok',duration:300,distance:800,path:[[from.lat,from.lng],[to.lat,to.lng]]}}});
  });
  await page.evaluate(activities=>{
    const plan={title:'Đi xe máy',destination:'Nghệ An',manualSchedule:true,intraCityTransportMode:'motorbike',
      days:[{id:'day',day:1,activities}]};
    localStorage.setItem('travel-trip:editor:user:1:local:motor',JSON.stringify({plan}));
  },activities);
  await page.goto('http://localhost/planner.html?local=motor');
  const lines=page.locator('#planner-map-canvas path[stroke="#a51b52"]');
  await lines.nth(4).waitFor({state:'attached',timeout:6500});
  assert.ok(peak<=2);
  assert.equal(calls.get(0),2);
  const retry=page.locator('#planner-map-routes').getByRole('button',{name:/Thử tính lại tuyến/});
  await retry.click();
  await lines.nth(5).waitFor({state:'attached'});
  assert.equal(await retry.count(),0);
  assert.deepEqual([...calls.values()].sort(),[1,1,1,1,2,2]);
  assert.deepEqual(errors,[]);
});

test('Thử lại, đổi ảnh, đổi ngày và đổi nhanh phương tiện trong trang planner', {skip:baseline}, async t => {
  const {page,errors,requests} = await planner(false,t,true);
  assert.equal(requests.length,1);
  const line = page.locator('path[stroke="#a51b52"]');
  const mode = page.locator('#planner-transport-mode');
  const summary = page.locator('.planner-leg-summary').first();
  await page.evaluate(fixture => {
    const original = window.fetch;
    window.queue = [];
    window.fetch = (url, opts) => {
      if (url !== '/api/travel-data/directions') return original(url,opts);
      const {mode,points} = JSON.parse(opts.body);
      // Deliberately allow late completion after abort.
      return new Promise(resolve => {
        queue.push({mode,points,signal:opts.signal,finish:duration => {
          const path = fixture.routes[0].geometry.coordinates.map(([lng,lat]) => [lat,lng]);
          if (points.length === 2) path.splice(11);
          const legs = points.slice(1).map((end,i) => ({
            distance:fixture.routes[0].legs[i].distance, duration, start:points[i], end
          }));
          resolve(Response.json({data:{status:'ok',provider:mode==='motorbike'?'valhalla':'google_directions',
            mode,path,legs,waypoints:fixture.waypoints}}));
        }, fail:()=>resolve(new Response('',{status:503}))});
      });
    };
    window.photo = name => {
      const plan = structuredClone(TravelTripPlanner.getDraft());
      plan.days[0].activities[0].imageUrl = '/images/'+name+'.jpg';
      controller.update(plan.days,'all','car');
    };
  },vinh);
  await page.getByRole('button',{name:'Thử lại chặng 1 đến 2'}).click();
  assert.deepEqual(await page.evaluate(() => {
    photo('one');
    testMap.panBy([60,10],{animate:false});
    window.userCenter = testMap.getCenter();
    return [queue.length,queue[0].signal.aborted];
  }),[1,false]);
  await page.evaluate(()=>queue[0].finish(205));
  await line.waitFor({state:'attached'});
  assert.match(await summary.textContent(),/Ô tô · 2,6 km · khoảng 3 phút/);
  assert.ok(await page.evaluate(() => {
    const original = document.querySelector('path[stroke="#a51b52"]');
    photo('two');
    return original.isConnected && legs[0].kind === 'routed' && queue.length === 1 &&
      testMap.getCenter().equals(userCenter);
  }));
  await page.locator('[data-planner-day="d2"]').click();
  assert.equal(await line.count(),0);
  await page.locator('[data-planner-day="all"]').click();
  await page.evaluate(()=>queue[1].fail());
  await page.waitForFunction(()=>legs[1].kind === 'unavailable');
  assert.equal(await line.count(),1);
  assert.match(await summary.textContent(),/Ô tô · 2,6 km/);
  await page.getByRole('button',{name:'Thử lại chặng 2 đến 3'}).click();
  await mode.selectOption('foot');
  await mode.selectOption('motorbike');
  assert.equal(await line.count(),0);
  assert.deepEqual(await page.evaluate(()=>queue.slice(2).map(q=>[q.mode,q.signal.aborted])),
    [['car',true],['foot',true],['motorbike',false]]);
  await page.evaluate(()=>queue[4].finish(360));
  await page.waitForFunction(()=>legs.every(l=>l.kind==='routed'));
  await page.evaluate(()=>queue[3].finish(1800));
  await page.evaluate(()=>queue[2].finish(60));
  assert.equal(await mode.inputValue(),'motorbike');
  assert.equal(await line.count(),1);
  assert.match(await summary.textContent(),/Xe máy · 2,6 km · khoảng 6 phút/);
  assert.deepEqual(await page.evaluate(()=>legs.map(l=>[l.mode,l.durationSeconds])),
    [['motorbike',360],['motorbike',360]]);

  // Add a stop to the confirmed group, then remove it and reverse the first pair.
  await page.evaluate(() => TravelTripPlanner.addPlace({
    name:'Điểm mới',place_id:'new',lat:18.679,lng:105.69,coord_status:'verified'
  },1));
  await page.locator('#activity-save-btn').click();
  await page.waitForFunction(()=>queue.length === 6);
  assert.deepEqual(await page.evaluate(()=>queue[5].points),[[18.6725,105.6797],[18.679,105.69]]);
  assert.equal(await line.count(),1);
  await page.evaluate(()=>queue[5].fail());
  await page.waitForFunction(()=>legs[2]?.kind === 'unavailable');
  assert.deepEqual(await page.evaluate(()=>legs.map(l=>l.durationSeconds)),[360,360,null]);
  await page.evaluate(()=>{ window.appConfirm=async()=>true; });
  await page.locator('.planner-activity').filter({hasText:'Điểm mới'}).getByText('Xóa',{exact:true}).click();
  await page.waitForFunction(()=>legs.length === 2);
  assert.equal(await line.count(),1);
  assert.equal(await page.evaluate(()=>queue.length),6);
  await page.locator('[data-activity-id="0-0"] button[aria-label$=" xuống"]').click();
  await page.waitForFunction(()=>queue.length === 7);
  assert.equal(await line.count(),0);
  assert.deepEqual(await page.evaluate(()=>queue[6].points.slice(0,2)),[[18.6694,105.6761],[18.6797,105.6889]]);
  await page.evaluate(()=>queue[6].fail());
  await page.waitForFunction(()=>legs.every(l=>l.kind==='unavailable'));
  assert.doesNotMatch(await summary.textContent(),/phút| km/);
  assert.deepEqual(errors,[]);
});

for (const scenario of ['real','pier']) for (const mobile of [false,true]) {
  test('Các đoạn tiếp cận · '+scenario+' · '+(mobile?'mobile':'desktop'),async t=>{
    const {page,requests,errors} = await planner(mobile,t,false,scenario);
    const group = page.locator('.planner-map-route-day').last();
    const leg = group.locator('.planner-map-legs li').last();
    const count = requests.length;
    const stage = (mobile?'mobile':'desktop')+'-'+scenario;
    const overview = await measure(page,stage+'-overview');
    const expected = scenario === 'real' ? ['partial','partial','partial'] : ['routed','routed','partial'];
    assert.deepEqual(overview.states.slice(4),expected);
    assert.ok(overview.visible>80);
    assert.match(await group.innerText(),scenario==='real' ? /0\/3 chặng đủ tuyến · 3 có một phần/ : /2\/3 chặng đủ tuyến · 1 có một phần/);
    assert.equal(await page.locator('path[stroke="#0077cd"]').count(),0);
    const road = page.locator('path[stroke="#17569e"][fill="none"]:not([stroke-dasharray])');
    assert.equal(await road.count(),3);
    const note = await leg.innerText();
    assert.match(note,scenario==='real' ? /Đường Bình Minh.*cáp treo/is : /Đã có đường đến bến · Chưa xác minh tuyến tàu/);
    assert.equal(await page.evaluate(()=>legs.at(-1).durationSeconds),null);
    if (scenario==='real') {
      assert.deepEqual(await page.evaluate(()=>legs.slice(-3).map(l=>l.parts[0].distance)),[712.2,7877.2,1287.6]);
      assert.deepEqual(await page.evaluate(()=>legs.slice(-3).map(l=>l.durationSeconds)),[null,null,null]);
      assert.equal(await group.locator('select').count(),0);
    } else {
      assert.equal(await page.locator('path[stroke="#17569e"][stroke-dasharray]').count(),2);
    }
    await leg.getByText('Xem đoạn đã có').click();
    const close = await measure(page,stage+'-focus','#17569e',scenario==='real'?2:4);
    assert.ok(close.visible > 130 && close.zoom > overview.zoom);
    assert.equal(requests.length,count);
    console.log(stage,'requests',count,'after focus',requests.length);
    await leg.getByText('Báo sai vị trí').click();
    await page.locator('#hotline-cb-msg').waitFor({state:'visible'});
    assert.equal(await page.locator('#hotline-cb-type').inputValue(),'support');
    if (scenario==='real') assert.match(await page.locator('#hotline-cb-msg').inputValue(),/poi:16:att:5/);
    await page.locator('#hotline-close').click();
    if (scenario==='pier' && !mobile) {
      await group.locator('select').first().selectOption('gate2');
      await page.waitForFunction(()=>TravelTripPlanner.getDraft().days[2].activities[1].accessChoice?.in==='gate2');
      await page.locator('#planner-undo').click();
      assert.ok(await page.evaluate(()=>!TravelTripPlanner.getDraft().days[2].activities[1].accessChoice?.in));
    }
    assert.deepEqual(errors,[]);
  });
}

test('Lịch cũ không mã giữ khoảng trống cho đến khi người dùng chọn đúng điểm danh mục',async t=>{
  const {page,errors} = await planner(false,t,false,'legacy');
  const group = page.locator('.planner-map-route-day').last();
  assert.deepEqual(await page.evaluate(()=>legs.slice(-3).map(l=>l.kind)),['offroad','offroad','tooFar']);
  const match = group.getByText('Dùng điểm danh mục · Đảo Ngư');
  await match.click();
  await page.waitForFunction(()=>legs.at(-1).kind==='partial');
  assert.equal(await page.evaluate(()=>TravelTripPlanner.getDraft().days[2].activities[3].placeId),'poi:16:att:5');
  assert.equal(await page.evaluate(()=>legs.at(-1).durationSeconds),null);
  await page.locator('#planner-undo').click();
  await page.waitForFunction(()=>legs.at(-1).kind==='tooFar');
  assert.ok(await page.evaluate(()=>!TravelTripPlanner.getDraft().days[2].activities[3].placeId));
  assert.deepEqual(errors,[]);
});

test('Tàu có nguồn giả lập, đúng lớp và đúng thứ tự trên timeline',async t=>{
  const {page,errors} = await planner(false,t,false,'ship');
  assert.deepEqual(await page.evaluate(()=>legs.at(-1).parts.map(p=>p.mode)),['car','ferry','foot']);
  assert.equal(await page.locator('path[stroke="#0077cd"]').count(),1);
  assert.equal(await page.locator('.planner-map-ship').count(),1);
  assert.match(await page.locator('.planner-leg-summary').last().innerText(),/Ô tô \+ Tàu\/phà \+ Đi bộ/);
  assert.match(await page.locator('.planner-map-route-day').last().innerText(),/3\/3 chặng đủ tuyến/);
  await page.locator('.planner-map-route-day').last().getByText('Xem tuyến',{exact:true}).click();
  await measure(page,'desktop-ship','#0077cd');
  assert.deepEqual(errors,[]);
});
