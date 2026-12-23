'use strict';

// node tests/isolated-server.js --test tests/journeys-2027.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { chromium, expect } = require('@playwright/test');
const { requireIsolation } = require('./community-test-client');
requireIsolation();

test('Khám phá dùng chung truy vấn gợi ý và kết quả, bỏ phản hồi cũ khi gõ tiếp', async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const baseURL = 'http://127.0.0.1:' + process.env.PORT;
  const page = await browser.newPage({ baseURL });
  const requests = [];
  let release;
  const slowResponse = new Promise(resolve => { release = resolve; });
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== baseURL) return route.abort();
    const places = url.pathname.endsWith('/places/search');
    const query = url.searchParams.get(places ? 'q' : 'search');
    if (query && (places || url.pathname.endsWith('/destinations'))) {
      requests.push([places ? 'places' : 'cards', query]);
      if (places && query === 'nha trang') await slowResponse;
    }
    return route.continue();
  });
  await page.goto('/explore.html', { waitUntil:'domcontentloaded' });
  await expect(page.locator('#explore-cards-container .scenic-card')).toHaveCount(34);
  const input = page.locator('#dest-search-input');
  const dropdown = page.locator('#dest-search-suggestions');
  await input.pressSequentially('nha trang', { delay: 30 });
  await expect.poll(() => requests.length).toBeGreaterThanOrEqual(2);
  await input.press('Enter');
  release();
  await expect(page.locator('#results-count')).toContainText('nha trang');
  await expect(dropdown).toBeHidden();
  assert.deepEqual(requests, [['places', 'nha trang'], ['cards', 'nha trang']]);

  const pending = page.waitForRequest(r => r.url().includes('/places/search?q=dalat'));
  const cancelled = page.waitForEvent('requestfailed', r => r.url().includes('/places/search?q=dalat'));
  const delayed = new Promise(resolve => { release = resolve; });
  await page.route('**/places/search?q=dalat&*', async route => {
    await delayed;
    await route.continue();
  });
  await input.fill('dalat');
  await pending;
  await input.fill('ha giang');
  release();
  await cancelled;
  await expect(dropdown).toContainText('Hà Giang');
  await input.press('Enter');
  await expect(page.locator('#results-count')).toContainText('ha giang');
  await expect(page.locator('#explore-cards-container')).toContainText('Tuyên Quang');
  await expect(dropdown).toBeHidden();
  await input.fill('');
  await expect(page.locator('#explore-cards-container .scenic-card')).toHaveCount(34);
});

test('Discovery, private map, AI handoff and round trip through the saved itinerary editor', async () => {
  const browser = await chromium.launch();
  const baseURL = 'http://127.0.0.1:' + process.env.PORT;
  const page = await browser.newPage({ baseURL, viewport:{ width:1366, height:830 } });
  const errors = [];
  const overflow = [];
  const go = path => page.goto(path, {waitUntil:'domcontentloaded'});
  const check = async name => {
    await page.waitForTimeout(260);
    const sizes = process.env.JOURNEY_CAPTURE ? [1366, 320, 360, 375, 390, 430, 768, 1024, 1440, 1920, 1366] : [320, 1366];
    for (const width of sizes) {
      await page.setViewportSize({ width, height:830 });
      await page.waitForTimeout(130);
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (extra > 1) overflow.push([name,width,extra]);
      if (process.env.JOURNEY_CAPTURE && [390,1366].includes(width)) {
        await page.screenshot({path:'reports/travel-trip-2027/qa-journeys/' + name + '-' + width + '.jpg',quality:80});
      }
    }
    console.log(name, await page.title());
  };
  page.setDefaultTimeout(14000);
  page.on('pageerror', err => errors.push(err.message));
  page.on('response', r => { if (r.url().startsWith(baseURL) && r.status() >= 400) console.log(r.status(), new URL(r.url()).pathname); });
  await page.route('**/*', r => r.request().url().startsWith(baseURL) || !r.request().url().startsWith('http') ? r.continue() : r.abort());
  try {
    const password = randomUUID()+'!Aa1';
    const response = await page.request.post('/api/v1/auth/register',{data:{
      name:'Khách du lịch', email:randomUUID()+'@example.test', password, confirmPassword:password
    }});
    assert.equal(response.status(),201);
    await go('/explore.html');
    await page.evaluate(user => localStorage.setItem('travelmate_user',JSON.stringify(user)),(await response.json()).user);
    await go('/explore.html');
    const cards = page.locator('#explore-cards-container .scenic-card');
    await expect(cards).toHaveCount(34);
    await check('explore');
    await page.click('[data-region="Bắc"]');
    await page.click('[data-experience="ECO"]');
    await expect(page.locator('#discover-interest')).toHaveValue('ECO');
    assert.ok(await cards.count() < 34);
    await page.click('#clear-filters-btn');
    const search = page.locator('#dest-search-input');
    await search.click();
    await expect(search).toHaveCSS('outline-style', 'none');
    await expect(search).toHaveCSS('box-shadow', 'none');
    await expect(page.locator('#discover-form')).toHaveCSS('outline-style', 'solid');
    await search.fill('ha giang');
    await page.press('#dest-search-input','Enter');
    await expect(page.locator('#results-count')).toContainText('ha giang');
    const card = cards.filter({hasText:'Tuyên Quang'});
    await expect(card).toBeVisible();
    await card.locator('.favorite-btn').click();
    await expect(card.locator('.favorite-btn')).toHaveAttribute('aria-pressed','true');
    await card.locator('a.scenic-link').click();
    await expect(page.locator('#province-banner-name')).toHaveText('Tuyên Quang');
    await check('detail');
    await page.locator('#nearby-panel').scrollIntoViewIfNeeded();
    await expect(page.locator('#nearby-links a')).toHaveCount(4);
    await go('/hot-destinations');
    await expect(page.locator('#featured-journeys a')).toHaveCount(3);
    await check('featured');
    await go('/my-travel-map.html');
    await expect(page.locator('.province-list-item')).toHaveCount(34);
    await page.fill('#sidebar-search-input','ha giang');
    await page.click('#sidebar-item-VN-07');
    await page.click('#modal-btn-visited');
    await page.click('#modal-btn-save');
    await expect(page.locator('#stat-visited')).toHaveText('1');
    await page.reload();
    await expect(page.locator('#stat-visited')).toHaveText('1');
    await expect(page.locator('.atlas-island')).toHaveCount(2);
    assert.equal(await page.evaluate(()=>MyTravelMap.provinceLayers['VN-07'].options.fillColor),'#77cb97');
    await page.evaluate(()=>MyTravelMap.map.setView([22.54,105],9,{animate:false}));
    await expect(page.locator('.atlas-pin.visited')).toHaveCount(1);
    await expect(page.locator('.atlas-island')).toHaveCount(2);
    await page.click('#atlas-sidebar');
    await expect(page.locator('#atlas-panel')).toBeHidden();
    await page.click('#atlas-sidebar');
    await check('map');
    await page.click('#atlas-expand');
    await expect(page.locator('.atlas')).toHaveClass(/is-full/);
    await page.click('#atlas-expand');
    await expect(page.locator('.atlas')).not.toHaveClass(/is-full/);
    await page.evaluate(() => sessionStorage.setItem('traveltrip:planner-prompt','Từ Hà Nội đi Hà Giang 4 ngày, 3 người, 6 triệu, thích săn mây.'));
    await go('/planner.html?new=1');
    await expect(page.locator('#primary-destination')).toHaveValue('Tuyên Quang');
    await expect(page.locator('#start-location')).toHaveValue('Hà Nội');
    await expect(page.locator('#group-size')).toHaveValue('3');
    await expect(page.locator('#group-budget')).toHaveValue('6000000');
    await expect(page.locator('#trip-duration')).toHaveValue('4');
    assert.equal(await page.evaluate(() => sessionStorage.getItem('traveltrip:planner-prompt')),null);
    await check('planner');
    await page.click('#planner-options summary');
    await check('options');
    await page.click('#planner-options summary');
    await page.fill('#planner-custom-notes','Từ Ninh Bình đi Hà Nội 2 ngày, 3 người, 6 triệu.');
    await page.click('#planner-prefill');
    await expect(page.locator('#primary-destination')).toHaveValue('Hà Nội');
    await page.click('#generate-ai-btn');
    await expect(page.locator('#planner-apply')).toBeVisible({ timeout:50000 });
    const created = page.waitForResponse(r => r.url().endsWith('/trips') && r.request().method() === 'POST');
    await page.click('#planner-apply');
    const receipt = await created;
    assert.equal(receipt.status(),201);
    const { id } = (await receipt.json()).data;
    await go('/my-trips.html');
    await expect(page.locator('#count-all')).toHaveText('1');
    await expect(page.locator('#count-favorite')).toHaveText('1');
    await check('trips');
    await page.click('#my-trips-grid a[href*="trip-detail.html"]');
    await expect(page.locator('#planner-title')).toBeVisible();
    await expect(page.locator('#planner-meta')).toContainText('3 người');
    assert.equal(new URL(page.url()).searchParams.get('id'),String(id));
    await expect(page.locator('.planner-activity').first()).toBeVisible();
    await check('timeline');
    await page.setViewportSize({ width:390, height:830 });
    await page.click('#planner-map-tab');
    await expect(page.locator('#planner-map-canvas')).toBeVisible();
    await page.click('#planner-timeline-tab');
    await expect(page.locator('.planner-activity').first()).toBeVisible();
    assert.deepEqual(overflow,[]);
    assert.deepEqual(errors,[]);
  } catch(error) {
    console.log('URL',page.url(),'JS errors',errors,'Overflow',overflow,
      await page.locator('#planner-form-status').allTextContents());
    throw error;
  } finally {
    await browser.close();
  }
});

const { anchor, mainland, project, contains } = require('../scripts/build-province-anchors');
const { member, api } = require('./community-test-client');
const fs = require('node:fs');
const features = JSON.parse(fs.readFileSync('public/vietnam-provinces.geojson')).features;
const shot = async (page,name) => {
  if (process.env.TRAVEL_QA_CAPTURES) await page.screenshot({path:process.env.TRAVEL_QA_CAPTURES+'/after11-'+name+'.jpg'});
};

test('34 điểm trên phần chính, đảo thứ tự, đa giác lõm và lỗ',()=>{
  const data = {};
  require('node:vm').runInNewContext(fs.readFileSync('public/js/province-anchors.js','utf8'), {window:data});
  assert.equal(Object.keys(data.provinceAnchors).length,34);
  for (const {geometry,properties} of features) {
    const expected = data.provinceAnchors[properties.map_code];
    assert.ok(contains(mainland(geometry),project(expected.point)));
    const reversed = geometry.type==='Polygon' ? geometry : {...geometry,coordinates:geometry.coordinates.slice().reverse()};
    assert.deepEqual(anchor(reversed),JSON.parse(JSON.stringify(expected)));
    console.log(properties.Name,expected.point,expected.radius);
  }
  const hole = [[1,1],[1,4],[4,4],[4,1],[1,1]];
  const outer = [[0,0],[5,0],[5,5],[3,5],[3,4.5],[0,4.5],[0,0]];
  const concave = {type:'Polygon',coordinates:[outer,hole]};
  const result = anchor(concave).point;
  assert.ok(contains(mainland(concave),project(result)));
  assert.ok(result[0]<1 || result[0]>4 || result[1]<1 || result[1]>4);
  const larger = [[10,0],[14,0],[14,4],[10,4],[10,0]];
  assert.ok(anchor({type:'MultiPolygon',coordinates:[[outer,hole],[larger]]}).point[0]>=10);
});

test('Ghim theo zoom, neo đúng, không chồng, chọn đúng tỉnh sau F5',async t=>{
  const user = await member('Ngọc Anh');
  for (const [i,f] of features.entries()) {
    const r=await api('/travel-map',user,'POST',{province_code:f.properties.map_code,status:i%2?'planning':'visited'});
    assert.equal(r.success,true);
  }
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const baseURL='http://127.0.0.1:'+process.env.PORT;
  const p=await browser.newPage({baseURL,viewport:{width:1366,height:768}});
  await p.context().addCookies([{name:'traveltrip_session',value:user.token,url:baseURL}]);
  await p.addInitScript(u=>localStorage.setItem('travelmate_user',JSON.stringify(u)),user);
  await p.goto('/my-travel-map.html');
  const ready=async()=>{
    await expect(p.locator('.atlas-island')).toHaveCount(2);
    await expect(p.locator('#stat-visited')).toHaveText('17');
    await expect(p.locator('#stat-planning')).toHaveText('17');
    await p.waitForTimeout(350);
  };
  await ready();
  await shot(p,'atlas');
  const check=async (zoom,code)=>{
    const result=await p.evaluate(async ({zoom,code})=>{
      const {map,markers} = MyTravelMap;
      const [lng,lat]=provinceAnchors[code].point;
      if(zoom) map.setView([lat,lng],zoom,{animate:false});
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      const frame=map.getContainer().getBoundingClientRect();
      const boxes=[], ids=[];
      let pairs=0,delta=0;
      for(const marker of markers.getLayers()){
        const el=marker.getElement().querySelector('svg').getBoundingClientRect();
        const pt=map.latLngToContainerPoint(marker.getLatLng());
        delta=Math.max(delta, Math.hypot(el.x+el.width/2-frame.x-pt.x,el.bottom-frame.y-pt.y));
        for(const b of boxes) if(el.left<b.right&&el.right>b.left&&el.top<b.bottom&&el.bottom>b.top) pairs++;
        boxes.push(el);ids.push(marker.options.code);
      }
      return {zoom:map.getZoom(),ids,pairs,delta,dom:document.querySelectorAll('.atlas-pin').length};
    },{zoom,code});
    assert.equal(result.pairs,0); assert.ok(result.delta<=2,JSON.stringify(result));
    assert.equal(result.dom,new Set(result.ids).size);
    if(zoom<=5) assert.equal(result.dom,0);
    if(zoom===9) assert.ok(result.ids.includes(code));
    return result;
  };
  for (const z of [0,5,7,9]) {
    console.log('Bắc Bộ',await check(z,'VN-HN'));
    if(z===7) await shot(p,'north');
  }
  for (const f of features) {
    const code=f.properties.map_code;
    const res=await check(9,code);
    console.log('Zoom 9',code,res.dom,res.pairs,res.delta);
    const pin=p.locator('.atlas-pin[title^="'+f.properties.Name+' ·"]');
    await pin.click({timeout:3000});
    await expect(p.locator('#modal-province-name')).toHaveText(f.properties.official_name);
    await p.keyboard.press('Escape');
  }
  const a=await check(7,'VN-HN');
  await p.reload();await ready();assert.deepEqual(await check(7,'VN-HN'),a);
});

test('Thẻ tỉnh giữ màu sáng, tương phản trên ảnh, Tab, lọc và chạm',async t=>{
  const browser=await chromium.launch();t.after(()=>browser.close());
  const p=await browser.newPage({baseURL:'http://127.0.0.1:'+process.env.PORT,viewport:{width:1366,height:768},hasTouch:true});
  await p.goto('/explore.html');
  const sharp=require('sharp');
  for (const name of ['Quảng Ninh','Đà Nẵng','Ninh Bình','Tuyên Quang','Hà Nội']) {
    const link=p.locator('#explore-cards-container .scenic-link').filter({has:p.getByRole('heading',{name,exact:true,includeHidden:true})});
    const title=link.locator('h3');
    await p.mouse.move(2,2);
    await link.scrollIntoViewIfNeeded();
    await link.locator('img').evaluate(img=>img.decode());
    await expect(title).toHaveCSS('color','rgb(255, 255, 255)');
    if(name==='Quảng Ninh') await shot(p,'normal');
    await link.hover();
    await expect(title).toHaveCSS('color','rgb(255, 227, 154)');
    await p.waitForTimeout(600);
    await expect(link.locator('p')).toHaveCSS('color','rgb(255, 249, 239)');
    if(name==='Quảng Ninh') await shot(p,'hover');
    // Sample the brightest background pixel within each text line without changing layout.
    const rects=await link.evaluate(el=>[...el.querySelectorAll('h3,p')].map(node=>{
      const r=document.createRange();r.selectNodeContents(node);
      const rect=r.getBoundingClientRect();
      node.style.opacity='0';
      return [rect.x,rect.y,rect.right,rect.bottom];
    }));
    const {data,info}=await sharp(await p.screenshot()).removeAlpha().raw().toBuffer({resolveWithObject:true});
    await link.evaluate(el=>el.querySelectorAll('h3,p').forEach(n=>n.style.opacity=''));
    const luminance=rgb=>rgb.reduce((sum,c,i)=>sum+[.2126,.7152,.0722][i]*(c<11?c/3294.6:((c/255+.055)/1.055)**2.4),0);
    const ratios=rects.map(([x,y,r,b],i)=>{
      assert.ok(y>=0 && b<=info.height);
      let max=0;
      for(let j=Math.floor(y);j<b;j++)for(let k=Math.floor(x);k<r;k++){
        const offset=(j*info.width+k)*3;
        max=Math.max(max,luminance(Array.from(data.subarray(offset,offset+3))));
      }
      return (luminance(i?[255,249,239]:[255,227,154])+.05)/(max+.05);
    });
    console.log(name,'contrast',ratios);
    assert.ok(ratios[0]>=3 && ratios[1]>=4.5);
    await p.mouse.move(2,2);
    await expect(title).toHaveCSS('color','rgb(255, 255, 255)');
    await link.locator('..').locator('.favorite-btn').focus();
    await p.keyboard.press('Shift+Tab');
    await expect(link).toBeFocused();
    await expect(title).toHaveCSS('color','rgb(255, 227, 154)');
    await p.keyboard.press('Tab');
  }
  await p.setViewportSize({width:360,height:800});
  await p.fill('#dest-search-input','ha giang');await p.press('#dest-search-input','Enter');
  await expect(p.locator('#results-count')).toContainText('ha giang');
  const label=p.locator('#explore-cards-container h3').filter({hasText:'Tuyên Quang'});
  await expect(label).toHaveCSS('color','rgb(255, 255, 255)');
  await label.tap();await expect(p.locator('#province-banner-name')).toHaveText('Tuyên Quang');
});
