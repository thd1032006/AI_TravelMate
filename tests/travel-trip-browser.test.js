'use strict';
// node --expose-gc tests/isolated-server.js --test tests/travel-trip-browser.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium, expect } = require('@playwright/test');
const { api, member, adminSession, requireIsolation } = require('./community-test-client');
const { openLocalDatabase } = require('../database/db');
const { ADMIN_UNITS_34 } = require('../database/vietnam-admin-2025');
const fs = require('node:fs');
requireIsolation();
let browser, a, b, admin, db;
const baseURL = 'http://127.0.0.1:' + process.env.PORT;
const errors = [], http = new Set(), consoleErrors = new Set();
const sizes = [[360,800],[390,844],[768,1024],[1366,768],[1920,1080],[1093,614],[911,512]];
test.before(async () => {
  browser = await chromium.launch({ executablePath: process.env.CHROME_BIN ||
    (fs.existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : undefined) });
  a = await member('Mai Phương');
  b = await member('Bình Minh');
  admin = await adminSession();
  db = openLocalDatabase(process.env.TRAVEL_TRIP_DB_PATH);
});
test.after(async () => {
  db.close();
  await browser.close();
  console.log('HTTP', [...http], 'Console', [...consoleErrors]);
  assert.deepEqual(errors, []);
  assert.ok(![...http].some(s=>/^500 /.test(s)));
});
async function page(user=a) {
  const ctx = await browser.newContext({ baseURL, viewport:{width:1366,height:768},hasTouch:true,
    geolocation:{latitude:21.03,longitude:105.85},permissions:['geolocation'] });
  await ctx.addCookies([{name:'traveltrip_session',value:user.token,url:baseURL}]);
  await ctx.addInitScript(u=>localStorage.setItem('travelmate_user',JSON.stringify(u)),user);
  const p=await ctx.newPage();
  p.setDefaultTimeout(6000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{ if(r.status()>=400) http.add(r.status()+' '+new URL(r.url()).pathname); });
  p.on('console',m=>{if(m.type()==='error') consoleErrors.add(m.text().slice(0,90));});
  return p;
}
const go=(p,path)=>p.goto(path,{waitUntil:'domcontentloaded'});
const confirm=p=>p.click('.app-dialog-footer .btn-primary');
const button=(row,name)=>row.getByRole('button',{name,exact:true});
async function responsive(p,selector) {
  const metrics=[];
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const info=await p.evaluate(selector=>{
      const el=document.querySelector(selector), rect=el.getBoundingClientRect();
      const delta=el.open ? Math.max(Math.abs(rect.x+rect.width/2-innerWidth/2),Math.abs(rect.y+rect.height/2-innerHeight/2)) : 0;
      const buttons=el.open ? [...el.querySelectorAll('button')].map(b=>b.getBoundingClientRect()) : [];
      return [innerWidth,document.documentElement.scrollWidth-innerWidth,delta,buttons.every(b=>b.bottom<=innerHeight&&b.top>=0&&b.left>=0&&b.right<=innerWidth)];
    },selector);
    metrics.push(info);
  }
  console.log(selector, JSON.stringify(metrics));
  assert.ok(metrics.every(([,overflow,delta,ok])=>overflow<=0 && delta<=2 && ok));
  await p.setViewportSize({width:1366,height:768});
}

test('Thời tiết trống, ngày, đổi nhanh, xóa, tải lại, không tìm thấy và mất mạng',async()=>{
  const p=await page();
  let calls=0;
  const pattern='**/travel-data/weather?*';
  p.on('request',r=>{if(r.url().includes('/travel-data/weather?')) calls++;});
  const input=p.locator('#travel-data-location');
  for (const path of ['/weather.html','/weather.html?days=3','/weather.html?startDate=2027-04-11','/weather.html?q=%20']){
    await go(p,path);
    await expect(input).toHaveValue('');
    await expect(input).toHaveAttribute('placeholder','Nhập tỉnh thành');
    await expect(p.locator('#travel-data-status')).toContainText('Nhập tỉnh thành');
    await input.fill('   ');await input.press('Enter');
    if(path.includes('startDate')) await expect(p.locator('#travel-data-start')).toHaveValue('2027-04-11');
    assert.equal(calls,0);
  }
  await responsive(p,'#travel-data-form');
  await go(p,'/weather.html?q=Hà%20Nội&days=3');
  await expect(p.locator('#travel-data-results')).toBeVisible();
  assert.equal(await p.locator('#travel-data-source,[data-location]').count(),0);
  const linked=new URL(p.url());
  assert.ok(linked.searchParams.get('placeId'));
  assert.equal(linked.searchParams.get('days'),'3');
  await p.reload({waitUntil:'domcontentloaded'});
  await expect(input).toHaveValue(/Hà Nội/);
  await p.route(pattern,async route=>{
    if(new URL(route.request().url()).searchParams.get('q')==='Chậm'){
      await new Promise(r=>setTimeout(r,650));
      return route.fulfill({json:{success:true,data:{status:'not_found'}}}).catch(()=>{});
    }
    return route.continue();
  });
  const search=async q=>{await input.fill(q);await input.press('Enter');};
  await search('Chậm');await search('Đà Lạt');
  await expect(p.locator('#travel-data-heading')).toContainText('Đà Lạt');
  await search('Chậm');await input.clear();
  await p.waitForTimeout(750);
  await expect(p.locator('#travel-data-results')).toBeHidden();
  assert.ok(!/placeId=|[?&]q=/.test(p.url()));
  await search('zzzzzzzzzzqqqqq');
  await expect(p.locator('#travel-data-status')).toHaveText(/Chưa tìm thấy|gợi ý/);
  const choices=p.locator('#travel-data-choices button');
  for(const status of ['ambiguous','suggestions']){
    await p.route(pattern,r=>r.fulfill({json:{success:true,data:{status,choices:[
      {id:linked.searchParams.get('placeId'),name:'Hà Nội',area:'Miền Bắc'},
      {id:'dest:2',name:'Cao Bằng',area:'Miền Bắc'}
    ]}}}),{times:1});
    await search('Tên trùng '+status);
    await expect(choices).toHaveCount(2);
    await choices.first().click();
    await expect(p.locator('#travel-data-heading')).toContainText('Hà Nội');
    await expect(input).toHaveValue('Hà Nội');
    assert.equal(new URL(p.url()).searchParams.get('placeId'),linked.searchParams.get('placeId'));
  }
  await p.context().setOffline(true);
  await search('Đà Nẵng');
  await expect(p.locator('#travel-data-form button')).toBeEnabled();
  await expect(p.locator('#travel-data-status')).not.toHaveText(/Đang lấy dự báo/);
  await expect(p.locator('#travel-data-results')).toBeHidden();
  await p.context().close();
});

test('Bản đồ 5 + 1, bộ lọc, Leaflet và chuyển bố cục',async()=>{
  const p=await page();
  for(const [i,u] of ADMIN_UNITS_34.slice(0,6).entries()) {
    const r=await api('/travel-map',a,'POST',{province_code:u.mapCode,status:i===5?'planning':'visited'});
    assert.equal(r.success,true,r.error);
  }
  await go(p,'/my-travel-map.html');
  await expect(p.locator('#stat-percentage')).toHaveText('15%');
  for(const id of ['stat-remaining','count-pill-unmarked']) await expect(p.locator('#'+id)).toHaveText('28');
  await responsive(p,'#atlas-panel');
  const distances=await p.evaluate(()=>{
    const panel=document.querySelector('#atlas-panel').getBoundingClientRect();
    const map=document.querySelector('.map-card-wrapper').getBoundingClientRect();
    return [panel.left, map.left-panel.right];
  });
  assert.ok(Math.abs(distances[0]-distances[1])<1 && distances[0]>30);
  await p.click('[data-filter=unmarked]');
  await expect(p.locator('.province-list-item')).toHaveCount(28);
  await p.click('#atlas-sidebar');await expect(p.locator('#atlas-panel')).toBeHidden();
  await p.click('#atlas-sidebar');await p.click('#atlas-expand');await p.click('#atlas-expand');
  await p.click('#atlas-locate');
  await p.waitForFunction(()=>!!MyTravelMap.locationMarker);
  assert.equal(await p.evaluate(()=>MyTravelMap.locationMarker.getLatLng().lat),21.03);
  await p.locator('.leaflet-control-zoom-in').click();
  await p.locator('.province-list-item').last().click();
  await expect(p.locator('#province-detail-modal')).toBeVisible();
  await p.context().close();
});

test('Tìm kiếm một viền, gõ tiếng Việt, Tab, xóa, blur và xem ảnh',async()=>{
  const p=await page();
  await go(p,'/community.html');
  const input=p.locator('#community-search');
  const rect=await input.boundingBox();
  await input.click();
  await input.fill('Đà Lạt và những con đường '.repeat(10));
  await input.press('Tab');await p.keyboard.press('Shift+Tab');
  await expect(input).toBeFocused();
  await expect(input).toHaveCSS('outline-width','0px');
  await expect(input).toHaveCSS('box-shadow','none');
  await expect(p.locator('.community-search-wrap')).toHaveCSS('outline-width','3px');
  assert.equal((await input.boundingBox()).height,rect.height);
  await input.clear();await input.blur();
  await p.click('.community-filters summary');
  await p.click('[data-category=SEA]');
  await expect(p.locator('[data-category=SEA]')).toHaveClass(/active/);
  await p.selectOption('#community-sort','comments');
  await expect(p.locator('#community-sort')).toHaveValue('comments');
  await responsive(p,'#community-search');
  await p.evaluate(()=>{
    const box=document.createElement('div');
    document.body.append(box);
    TravelPostReader.renderHorizontalGallery(box,['/images/2027/da-lat.webp','/images/2027/sa-pa.webp','/images/qa-fail.jpg']);
  });
  const slide=p.locator('.tt-gallery-slide').first();
  await slide.press('Space');
  await expect(p.locator('.tt-photo img')).toHaveCSS('object-fit','contain');
  await p.click('[data-do=in]');await expect(p.locator('[data-do=reset]')).toHaveText('150%');
  await p.keyboard.press('ArrowRight');
  await expect(p.locator('[data-do=reset]')).toHaveText('100%');
  await p.keyboard.press('ArrowRight');
  await expect(p.locator('.tt-photo [role=status]')).toBeVisible();
  await p.keyboard.press('Escape');await expect(slide).toBeFocused();
  await slide.click();await p.click('[data-do=close]');await expect(slide).toBeFocused();
  await p.context().close();
});

for (const from of ['my-trips','planner']) test(from+' • A hoàn tất 43 ngày → 4 sao → Admin → B',async()=>{
  const p=await page(), mod=await page(admin), reader=await page(b);
  const title='Hành trình 43 ngày từ '+from;
  const result=await api('/trips',a,'POST',{destination:'Hà Nội',title,duration:43,status:'upcoming',startDate:'2027-02-01',
    days:[{day:1,activities:[{time:'09:00',place:'Hồ Tây',type:'sightseeing'}]}]});
  assert.equal(result.status,201,result.error);
  const tripId=result.data.id, prefix='#'+from+'-share-', dialog=p.locator(prefix+'modal');
  await go(p,from==='planner'?'/planner.html?id='+tripId:'/my-trips.html?tab=upcoming');
  await p.click(from==='planner'?'#planner-complete':'[data-trip-action=complete]');
  await confirm(p);
  await expect(dialog).toBeVisible();
  await p.click(prefix+'cancel');
  assert.equal((await api('/trips/'+tripId,a)).data.status,'completed');
  await go(p,from==='planner'?'/planner.html?id='+tripId:'/my-trips.html?tab=completed');
  if (from==='planner') await p.click('#planner-share-community');
  else await p.click('[data-trip-action=share]');
  await expect(dialog).toBeVisible();
  await expect(p.locator(prefix+'content')).toHaveValue(/Ngày 43/);
  await responsive(p,prefix+'modal');
  await p.click(prefix+'submit');
  await expect(p.locator(prefix+'feedback')).toContainText('chọn');
  await p.getByRole('radio',{name:'3 sao'}).check();
  await p.keyboard.press('ArrowRight');
  await expect(dialog.locator('output')).toHaveText('4/5 sao');
  await p.check(prefix+'copy');
  if(process.env.TRAVEL_QA_CAPTURES) await p.screenshot({path:process.env.TRAVEL_QA_CAPTURES+'/'+from+'-rating.png'});
  await p.setInputFiles(prefix+'photo','public/images/2027/da-lat-sm.webp');
  if (from==='my-trips') {
    await p.route('**/api/v1/upload',r=>r.fulfill({status:400,json:{error:'Ảnh lỗi'}}),{times:1});
    await p.click(prefix+'submit');await expect(dialog).toContainText('Ảnh lỗi');
    await p.route('**/api/v1/community',r=>r.abort(),{times:1});
    await p.click(prefix+'submit');await expect(p.locator(prefix+'submit')).toBeEnabled();
    await expect(dialog.locator('output')).toHaveText('4/5 sao');
    assert.equal((await api('/trips/'+tripId,a)).data.isPublic,false);
  }
  const response=p.waitForResponse(r=>r.url().endsWith('/community') && r.request().method()==='POST');
  await p.locator(prefix+'submit').evaluate(btn=>{btn.click();btn.click();});
  const post=await (await response).json();
  assert.equal(post.success,true,post.error);
  await expect(p.locator('body')).toContainText('Bài viết chờ được phê duyệt');
  const id=post.data.id,path='/community/'+id;
  assert.equal(post.data.duration,43);
  assert.equal(post.data.rating,4);
  assert.equal((await api(path,b)).status,404);
  await go(mod,'/admin-dashboard.html#community');
  await mod.click('[data-comm-subtab=reviews]');
  await mod.fill('#admin-rev-search',title);
  await mod.selectOption('#admin-rev-status-filter','pending');
  const row=mod.locator('#reviews-tbody tr').filter({hasText:title});
  await expect(row).toHaveCount(1);
  await expect(row).toContainText('4/5');
  await expect(row).toContainText('43 ngày');
  if(process.env.TRAVEL_QA_CAPTURES) await mod.screenshot({path:process.env.TRAVEL_QA_CAPTURES+'/'+from+'-pending.png'});
  await button(row,'Xem').click();
  await expect(mod.locator('#admin-preview-gallery .tt-gallery-slide')).toHaveCount(2);
  await mod.locator('#admin-preview-gallery .tt-gallery-slide').first().click();
  await mod.keyboard.press('Escape');
  await expect(mod.locator('#modal-admin-preview-post')).toBeVisible();
  await mod.click('#btn-close-admin-preview');
  await button(row,'Duyệt').click();
  await expect(row).toHaveCount(0);
  await mod.selectOption('#admin-rev-status-filter','all');
  await expect(row).toContainText('Hiển thị');
  await go(p,'/community.html');
  const own=p.locator('.post-card[data-id="'+id+'"]');
  await own.getByRole('button',{name:'Sửa bài'}).click();
  await p.fill('#post-input-title',title+' đã sửa');
  await p.click('#btn-submit-post');
  await expect(own).toContainText('đã sửa');
  await p.reload({waitUntil:'domcontentloaded'});
  await expect(own).toContainText('đã sửa');
  await expect(own).toContainText('Đánh giá · Lịch trình');
  await p.evaluate(postId=>window.TravelPostReader.open(postId),id);
  await expect(p.locator('#tt-pr-badges')).toContainText('Đánh giá · Lịch trình');
  await expect(p.locator('#tt-pr-rating-slot')).toContainText('4.0/5');
  await go(reader,'/community.html?post='+id);
  await expect(reader.locator('#reader-post-type-badge')).toContainText('Đánh giá · Lịch trình');
  await expect(reader.locator('.post-card[data-id="'+id+'"]')).toContainText('Đánh giá');
  if(process.env.TRAVEL_QA_CAPTURES) {
    await reader.locator('#reader-cover-box img').first().evaluate(img=>img.decode());
    await reader.screenshot({animations:'disabled',path:process.env.TRAVEL_QA_CAPTURES+'/'+from+'-reader.png'});
  }
  await reader.fill('#comment-input-content','Bình luận đang soạn');
  const opener=reader.locator('#reader-cover-box .tt-gallery-slide').first();
  await opener.press('Enter');
  await expect(reader.locator('[data-do=next]')).toBeVisible();
  await reader.click('[data-do=in]');
  await reader.keyboard.press('Escape');
  await expect(opener).toBeFocused();
  await expect(reader.locator('#comment-input-content')).toHaveValue('Bình luận đang soạn');
  const copying=reader.waitForResponse(r=>r.url().endsWith(path+'/clone') && r.request().method()==='POST');
  await reader.click('#reader-btn-clone');
  const copied=await copying;
  assert.equal(copied.status(),200);
  const copy=await copied.json();
  const itinerary=(await api('/trips/'+copy.data.tripId,b)).data;
  assert.equal(itinerary.duration,43);
  assert.equal(Date.parse(itinerary.endDate)-Date.parse(itinerary.startDate),42*86400000);
  await expect(reader).toHaveURL(/my-trips\.html/);
  await reader.reload({waitUntil:'domcontentloaded'});
  await expect(reader.locator('body')).toContainText('[Bản sao] '+title+' đã sửa');
  for(const [label,state,visible] of [['Ẩn bài','Đang ẩn',false],['Khôi phục','Hiển thị',true],['Gỡ bài','Đã gỡ',false]]){
    await button(row,label).click();
    if(!visible) await mod.fill('.app-dialog-input','Kiểm duyệt thử');
    await confirm(mod);
    await expect(row).toContainText(state);
    assert.equal((await api(path,b)).status,visible?200:404);
    assert.equal((await api(path+'/clone',b,'POST')).status,visible?200:404);
  }
  await mod.reload({waitUntil:'domcontentloaded'});
  await mod.click('[data-comm-subtab=reviews]');
  await expect(row).toContainText('Đã gỡ');
  await Promise.all([p,mod,reader].map(q=>q.context().close()));
});

async function dashboard(tab) {
  const p=await page(admin);
  await go(p,'/admin-dashboard.html');
  await p.click('[data-tab=admin-tab-'+tab+']');
  return p;
}

test('Admin • tổng quan, danh sách, chi tiết chat và lưu yêu cầu',async()=>{
  await db.run("INSERT INTO ai_chat_logs(user_id,message,reply) VALUES(?,?,?)",a.id,'Đi đâu cuối tuần?', 'Hà Nội '.repeat(30)+'Hồ Tây');
  await db.run("INSERT INTO support_requests(name,phone,message) VALUES('An QA','0900000000','Hỏi về lịch trình')");
  const p=await dashboard('dashboard');
  await expect(p.locator('#stat-total-destinations')).toContainText('34');
  await expect(p.locator('#admin-activity progress')).toHaveCount(3);
  await p.click('[data-tab=admin-tab-ai]');
  await p.click('#ai-logs-tbody summary');
  await expect(p.locator('#ai-logs-tbody details div')).toContainText('Hồ Tây');
  await p.click('[data-tab=admin-tab-support]');
  const row=p.locator('#support-tbody tr').filter({hasText:'An QA'});
  await row.locator('select').selectOption('resolved');
  await row.locator('input').fill('Đã gọi lại');
  await button(row,'Lưu').click();
  await expect(row.locator('.badge-status')).toHaveText('Đã xử lý');
  await p.reload({waitUntil:'domcontentloaded'});
  await p.click('[data-tab=admin-tab-support]');
  await p.selectOption('#admin-support-status-filter','resolved');
  await expect(row.locator('input')).toHaveValue('Đã gọi lại');
  await p.context().close();
});
test('Admin • tìm bí danh, sửa trang tỉnh và đọc lại',async()=>{
  const p=await dashboard('destinations');
  await expect(p.locator('#destinations-tbody tr')).toHaveCount(34);
  await p.fill('#admin-dest-search','Hải Dương');
  const row=p.locator('#destinations-tbody tr').filter({hasText:'Hải Phòng'});
  await button(row,'Sửa trang').click();
  const intro=p.locator('#intro-overview-text');
  await expect(intro).toHaveAttribute('contenteditable','true');
  await intro.fill('Thành phố cảng • nội dung thử nghiệm');
  await p.click('#sticky-btn-save');
  await expect(p.locator('body')).toContainText('Đã lưu tất cả thay đổi');
  await p.reload({waitUntil:'domcontentloaded'});
  await expect(intro).toContainText('nội dung thử nghiệm');
  await p.context().close();
});
test('Admin • khóa và mở tài khoản, quyền thực tế qua phiên mới',async()=>{
  const fixture=await member('Trà kiểm thử');
  const p=await dashboard('users');
  await p.fill('#admin-user-search',fixture.email);
  const row=p.locator('#users-tbody tr').filter({hasText:fixture.email});
  await button(row,'Khóa').click();await p.keyboard.press('Escape');
  await expect(button(row,'Khóa')).toBeVisible();
  await button(row,'Khóa').click();await confirm(p);
  await expect(button(row,'Mở khóa')).toBeVisible();
  assert.equal((await api('/auth/me',fixture)).status,401);
  await button(row,'Mở khóa').click();await confirm(p);
  await expect(button(row,'Khóa')).toBeVisible();
  await p.click('[data-tab=admin-tab-roles]');
  const role=p.locator('#roles-tbody tr').filter({hasText:fixture.email});
  await button(role,'Cấu hình quyền').click();
  await p.selectOption('#rbac-role-select','support_agent');
  await p.click('#form-edit-role [type=submit]');
  await expect(p.locator('#modal-edit-role')).toBeHidden();
  const session=(await api('/auth/admin/login',null,'POST',{email:fixture.email,password:fixture.password})).user;
  assert.ok(session);
  assert.equal((await api('/admin/reviews',session)).status,403);
  assert.equal((await api('/admin/support-requests',session)).status,200);
  await p.context().close();
});
test('Admin • kiểm duyệt, bảng cuộn, lọc, lỗi và xử lý báo cáo',async()=>{
  const title='Bài kiểm thử '+ 'đường ven biển '.repeat(6);
  const post=await api('/community',a,'POST',{title,postType:'blog',category:'SEA',content:'Gió biển vào buổi sớm'});
  const p=await dashboard('community');
  const row=p.locator('#community-posts-tbody tr').filter({hasText:'Bài kiểm thử'});
  await expect(row).toContainText('Chờ kiểm duyệt');
  const pads=await row.locator('td').evaluateAll(cells=>cells.map(c=>getComputedStyle(c).padding));
  assert.deepEqual(pads,Array(6).fill('13px 14px'));
  await expect(row.locator('td').last().locator('div')).toHaveCSS('gap','8px');
  await responsive(p,'#community-posts-tbody');
  await p.setViewportSize({width:360,height:800});
  await button(row,'Xem').click();
  await p.click('#btn-close-admin-preview');
  await button(row,'Duyệt').click();await expect(row).toContainText('Hiển thị');
  await p.fill('#admin-comm-search','zzzz1234');
  await expect(p.locator('#community-posts-tbody')).toContainText('Chưa có');
  await p.route('**/admin/community-posts?*',r=>r.fulfill({status:503,json:{error:'Lỗi thử'}}),{times:1});
  await p.fill('#admin-comm-search','Bài kiểm thử');
  await expect(p.locator('#community-posts-tbody')).toContainText('Lỗi thử');
  await p.selectOption('#admin-comm-status-filter','published');
  await expect(row).toHaveCount(1);
  const report=await api('/community/'+post.data.id+'/report',b,'POST',{reason:'Sai thông tin'});
  assert.equal(report.success,true,report.error);
  await p.click('[data-tab=admin-tab-reports]');
  const reportRow=p.locator('#reports-tbody tr').filter({hasText:'Sai thông tin'});
  await button(reportRow,'Không vi phạm').click();
  await confirm(p);
  await expect.poll(async()=> db.get('SELECT status, decision FROM content_reports WHERE id=?',report.data.id)).toEqual({status:'resolved',decision:'dismiss'});
  await p.context().close();
});

test('Ảnh dọc, toàn cảnh, chụm hai ngón, kéo, vuốt và đóng khi chạm nền',async()=>{
  const p=await page();
  await p.setViewportSize({width:390,height:844});
  await go(p,'/community.html');
  await p.route('**/images/test-*.svg',r=>{
    const portrait=r.request().url().includes('portrait');
    const width=portrait?500:2400,height=portrait?1400:400;
    return r.fulfill({contentType:'image/svg+xml',body:`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#083528" stroke="orange" stroke-width="12"/></svg>`});
  });
  await p.evaluate(()=>{
    const box=document.createElement('div');
    document.body.append(box);
    TravelPostReader.renderHorizontalGallery(box,['/images/test-portrait.svg','/images/test-wide.svg']);
  });
  await p.locator('.tt-gallery-slide').first().tap();
  const image=p.locator('.tt-photo img');
  await expect.poll(()=>image.evaluate(i=>i.naturalHeight)).toBe(1400);
  const rect=await image.boundingBox();
  assert.ok(rect.height<=844 && rect.width<=390);
  const cdp=await p.context().newCDPSession(p);
  const touch=(type,...points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))});
  await touch('touchStart',[170,350],[210,350]);
  await touch('touchMove',[100,350],[280,350]);
  await touch('touchEnd');
  await expect(p.locator('[data-do=reset]')).not.toHaveText('100%');
  const before=await image.boundingBox();
  await touch('touchStart',[180,400]);await touch('touchMove',[180,280]);await touch('touchEnd');
  await expect.poll(async()=> (await image.boundingBox()).y).toBeLessThan(before.y);
  await p.click('[data-do=reset]');
  await touch('touchStart',[240,380]);await touch('touchMove',[80,380]);await touch('touchEnd');
  await expect(image).toHaveAttribute('src',/test-wide/);
  await expect.poll(()=>image.evaluate(i=>i.naturalWidth)).toBe(2400);
  assert.ok((await image.boundingBox()).width<=390);
  await p.touchscreen.tap(30,80);
  await expect(p.locator('.tt-photo')).toHaveCount(0);
  await p.context().close();
});

test('Đổi chuyến xóa sao và ảnh, chuyến đã hủy không có hành động đánh giá',async()=>{
  const user=await member('Vân Anh'), p=await page(user);
  for (const [title,status] of [['Chuyến đã hủy','cancelled'],['Chuyến thứ nhất','completed'],['Chuyến thứ hai','completed']]){
    const result=await api('/trips',user,'POST',{title,status,destination:'Hà Nội'});
    assert.equal(result.status,201);
  }
  await go(p,'/my-trips.html');
  const share=p.locator('[data-trip-action=share]');
  await expect(share).toHaveCount(2);
  await share.first().click();
  const radio=p.getByRole('radio',{name:'5 sao'});
  await radio.check();
  await p.setInputFiles('#my-trips-share-photo','public/images/2027/da-lat-sm.webp');
  await p.keyboard.press('Escape');
  await share.last().click();
  await expect(radio).not.toBeChecked();
  await expect(p.locator('#my-trips-share-photo')).toHaveValue('');
  await p.click('#my-trips-share-close');
  await p.context().close();
});

test('Admin • tải chậm, phân biệt đánh giá điểm đến, duyệt và kiểm tra sau F5',async()=>{
  const title='Ban mai bên thác Bản Giốc';
  const review=await api('/reviews',b,'POST',{destinationId:2,placeName:'Thác Bản Giốc',rating:3,title,
    content:'Thác nước rất đẹp vào mùa thu, có thể ngắm toàn cảnh từ trên cao.',images:[]});
  assert.equal(review.status,201,review.error);
  const p=await page(admin);
  let release;
  const gate=new Promise(resolve=>{release=resolve;});
  await p.route('**/admin/reviews?*',async route=>{await gate;await route.continue();},{times:1});
  await go(p,'/admin-dashboard.html#community');
  await p.click('[data-comm-subtab=reviews]');
  try { await expect(p.locator('#reviews-tbody')).toContainText('Đang tải'); }
  finally { release(); }
  const row=p.locator('#reviews-tbody tr').filter({hasText:title});
  await expect(row).toHaveCount(1);
  await expect(row).toContainText('Điểm đến');
  await expect(row).toContainText('3/5');
  await expect(row).toContainText('Chờ kiểm duyệt');
  await expect(button(row,'Sửa')).toHaveCount(0);
  await button(row,'Duyệt').click();
  await expect(row).toContainText('Hiển thị');
  await p.reload({waitUntil:'domcontentloaded'});
  await p.click('[data-comm-subtab=reviews]');
  await expect(row).toContainText('Hiển thị');
  await p.fill('#admin-rev-search','zzzzzzzzz');
  await expect(p.locator('#reviews-tbody')).toContainText('Chưa có bài đánh giá');
  await p.context().close();
});
