'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const { chromium,expect }=require('@playwright/test');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {randomUUID}=require('node:crypto');
const {requireIsolation}=require('./community-test-client');
requireIsolation();
const root='http://127.0.0.1:'+process.env.PORT;
const captures=fs.mkdtempSync(path.join(os.tmpdir(),'traveltrip-browser-'));
const password='Qa-Travel-'+randomUUID()+'!';
let browser,A,B,admin,post,report,ownerEmail;
const pageErrors=[],network=new Map(),httpErrors=new Map(),consoleErrors=new Map();
function count(map,key){map.set(key,(map.get(key)||0)+1);}
async function pageFor(mobile=false) {
  const ctx=await browser.newContext({baseURL:root,viewport:mobile?{width:390,height:844}:{width:1366,height:900},hasTouch:mobile,colorScheme:mobile?'dark':'light'});
  const p=await ctx.newPage();p.setDefaultTimeout(15000);p.setDefaultNavigationTimeout(45000);
  p.on('pageerror',e=>pageErrors.push(p.url().split('?')[0]+' '+e.message));
  p.on('requestfailed',r=>count(network,new URL(r.url()).host+' '+r.failure()?.errorText));
  p.on('response',r=>{if(r.status()>=400)count(httpErrors,r.status()+' '+new URL(r.url()).pathname);});
  p.on('console',m=>{if(m.type()==='error')count(consoleErrors,m.text().slice(0,130));});
  p.on('dialog',d=>d.accept());
  return p;
}
const go=(p,url)=>p.goto(url,{waitUntil:'domcontentloaded'});
async function register(p,name) {
  const email=randomUUID()+'@example.test';
  await go(p,'/register.html?redirect=/community.html');
  await p.locator('#reg-name').fill(name);await p.locator('#reg-email').fill(email);
  await p.locator('#reg-password').fill(password);await p.locator('#reg-confirm-password').fill(password);
  await p.locator('#reg-terms').check();await p.locator('#register-submit-btn').click();
  await expect(p).toHaveURL(url=>url.pathname==='/community.html');return email;
}
async function createPost(title) {
  await go(A,'/community.html');await A.locator('#btn-open-create-post').click();
  await A.locator('#post-input-title').fill(title);
  await A.locator('#post-input-category').selectOption('HER');
  await A.locator('#post-input-content').fill('Nội dung từ giao diện người dùng. ' + title);
  await A.locator('#form-create-post [type=submit]').click();
  await expect(A.locator('body')).toContainText('Bài viết chờ được phê duyệt');
  await go(admin,'/admin-dashboard.html#community');
  if(/admin-login/.test(admin.url())){
    await admin.locator('#admin-email').fill(process.env.TRAVEL_TEST_ADMIN);
    await admin.locator('#admin-password').fill(process.env.TRAVEL_TEST_PASSWORD);
    await admin.locator('#submit-btn').click();
    await expect(admin).toHaveURL(/admin-dashboard/);
    await go(admin,'/admin-dashboard.html#community');
  }
  await admin.locator('[data-comm-subtab="posts"]').click();
  const row=admin.locator('#community-posts-tbody tr').filter({hasText:title});
  await expect(row).toBeVisible();
  await expect(row).toContainText('Chờ kiểm duyệt');
  await row.getByRole('button',{name:'Xem'}).click();
  await expect(admin.locator('#modal-admin-preview-post')).toBeVisible();
  await admin.locator('#btn-close-admin-preview').click();
  await expect(admin.locator('#modal-admin-preview-post')).toBeHidden();
  await row.getByRole('button',{name:'Duyệt',exact:true}).click();
  await expect(row).toContainText('Hiển thị');
  await go(A,'/community.html');
  const card=A.locator('.post-card').filter({hasText:title});await expect(card).toBeVisible();
  await expect(card).toContainText('Tôi');
  return Number(await card.getAttribute('data-id'));
}
async function sendReport(id) {
  await go(B,'/community.html?post='+id);await B.locator('#reader-btn-report').click();
  await B.locator('#report-note').fill('Kiểm tra nội dung chi tiết');await B.locator('#form-report-post [type=submit]').click();
  await expect(B.locator('#modal-report-post')).toBeHidden();
}
async function inbox(p) {
  await go(p,'/community.html');await p.locator('.notification-bell > button').click();return p.locator('.notice-list');
}
test.before(async()=>{
  const installed='C:/Program Files/Google/Chrome/Application/chrome.exe';
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN || (fs.existsSync(installed)?installed:undefined),headless:true});
  A=await pageFor(); B=await pageFor(true);admin=await pageFor();
});
test.after(async()=>{
  await browser?.close();
  console.log('Ảnh kiểm thử:',captures);
  console.log('Request thất bại:',Object.fromEntries(network),'HTTP:',Object.fromEntries(httpErrors),'Console:',Object.fromEntries(consoleErrors));
  assert.deepEqual(pageErrors,[]);
});
test('Đăng ký hai tài khoản, đăng nhập admin và bảng tin trống',async()=>{
  ownerEmail=await register(A,'An kiểm thử');await register(B,'Bình kiểm thử');
  await expect(A.locator('#community-empty-box')).toBeVisible();
  await go(admin,'/admin-dashboard.html');await expect(admin).toHaveURL(/admin-login/);
  await admin.locator('#admin-email').fill(process.env.TRAVEL_TEST_ADMIN);
  await admin.locator('#admin-password').fill(process.env.TRAVEL_TEST_PASSWORD);await admin.locator('#submit-btn').click();
  await expect(admin).toHaveURL(/admin-dashboard/);
});
test('A đăng bài, B bình luận, A trả lời, B đổi/gỡ cảm xúc và mở chuông sau reload',async()=>{
  post=await createPost('Chuyến đi thảo luận');
  await go(B,'/community.html?post='+post);
  await B.locator('#comment-input-content').fill('Hỏi tác giả về đường đi');
  await B.locator('#btn-submit-comment').click();
  await expect(B.locator('.discussion-comment')).toHaveCount(1);
  await go(A,'/community.html?post='+post);
  await A.getByRole('button',{name:'Trả lời',exact:true}).click();
  await A.getByLabel('Trả lời Bình kiểm thử').fill('Đi theo đường ven hồ');
  await A.locator('.discussion-comment form').getByRole('button',{name:'Gửi',exact:true}).click();
  await expect(A.locator('.comment-children > article')).toContainText('Đi theo đường ven hồ');
  await go(B,'/community.html?post='+post);
  const nested=B.locator('.comment-children > article');
  await expect(nested.locator('.discussion-actions button')).toHaveCount(2);
  await expect(nested.getByRole('button',{name:/Yêu thích 0/})).toBeVisible();
  await nested.getByRole('button',{name:/Yêu thích 0/}).click();
  await expect(nested.getByRole('button',{name:/Yêu thích 1/})).toHaveAttribute('aria-pressed','true');
  await B.screenshot({path:path.join(captures,'mobile-discussion.png')});
  await nested.getByRole('button',{name:/Yêu thích 1/}).click();
  await expect(nested.getByRole('button',{name:/Yêu thích 0/})).toHaveAttribute('aria-pressed','false');
  await B.locator('#reader-btn-like').click();await expect(B.locator('#reader-likes-count')).toHaveText('1');
  const list=await inbox(A);await expect(list).toContainText('thả cảm xúc');await expect(list).toContainText('đã bình luận');
  await A.locator('[data-read-all]').click();await expect(A.locator('.notification-bell > button')).toHaveAttribute('aria-label','Thông báo (0 chưa đọc)');
  await A.reload({waitUntil:'domcontentloaded'});await expect(A.locator('.notification-bell > button')).toHaveAttribute('aria-label','Thông báo (0 chưa đọc)');
  const bList=await inbox(B);await bList.getByRole('button',{name:/trả lời bình luận/}).click();
  await expect(B).toHaveURL(/#comment-\d+/);await expect(B.locator('.comment-children > article')).toContainText('Đi theo đường ven hồ');
});
for (const action of ['dismiss','delete']) test('Admin xét bài tại popup: '+action,async()=>{
  const id=action==='dismiss'?post:await createPost('Bài xét xoá');
  if (action==='delete') {
    await go(A,'/community.html?post='+id);
    await A.locator('#comment-input-content').fill('Tác giả mở thảo luận'); await A.locator('#btn-submit-comment').click();
    await expect(A.locator('.discussion-comment')).toHaveCount(1);
    await go(B,'/community.html?post='+id);
    await B.getByRole('button',{name:'Trả lời',exact:true}).click();
    await B.getByLabel('Trả lời An kiểm thử').fill('Bình phản hồi tại đây');
    await B.locator('.discussion-comment form [type=submit]').click();
    await expect(B.locator('.comment-children > article')).toContainText('Bình phản hồi');
    await B.locator('#reader-comments-list > article > .discussion-actions').getByRole('button',{name:/Yêu thích 0/}).click();
    await B.locator('#reader-btn-like').click();await expect(B.locator('#reader-likes-count')).toHaveText('1');
    await A.reload({waitUntil:'domcontentloaded'});await expect(A.locator('#reader-comments-list')).toContainText('Yêu thích 1');
  }
  await sendReport(id);
  await go(admin,'/admin-dashboard.html#reports');
  await admin.locator('[data-tab=admin-tab-reports]').click();
  const title=action==='dismiss'?'Chuyến đi thảo luận':'Bài xét xoá';
  const row=admin.locator('#reports-tbody tr').filter({hasText:title});
  await expect(row).toContainText('Chưa xử lý');
  const reportHref=await row.locator('a[href*="/community.html?post="]').getAttribute('href');
  assert.ok(reportHref,'Báo cáo phải có liên kết mở bài viết để kiểm duyệt');
  await go(admin,reportHref);
  await expect(admin.locator('#reader-post-title')).toHaveText(title);
  await expect(admin.locator('#reader-moderation')).toContainText('Kiểm tra nội dung chi tiết');
  await expect(admin.locator('#reader-comments-count')).toHaveText('2');
  await expect(admin.locator('#reader-likes-count')).toHaveText('1');
  if (action==='dismiss') {
    await admin.getByRole('button',{name:'Duyệt bài viết – Không phát hiện vi phạm'}).click();
  } else {
    await admin.getByLabel('Lý do xoá bài viết').fill('Quảng cáo không phù hợp');
    await admin.getByRole('button',{name:'Xoá bài viết',exact:true}).click();
    await admin.getByRole('dialog').getByRole('button',{name:'Xóa bài viết',exact:true}).click();
  }
  await expect(admin).toHaveURL(/#reports$/);await expect(row).toContainText('Đã xử lý');
  await expect(row).toContainText(action==='dismiss'?'dismiss':'delete');
  await admin.screenshot({path:path.join(captures,'admin-'+action+'.png')});
  const result=await inbox(B);await expect(result).toContainText(action==='dismiss'?'chưa phát hiện vi phạm':'Quảng cáo không phù hợp');
  await go(A,'/community.html?post='+id);
  if(action==='delete'){
    await expect(A.locator('#community-reader-status')).toContainText('không còn hiển thị');
    const bellList=await inbox(A);
    await expect(bellList).toContainText('Quảng cáo không phù hợp');
    await expect(A.locator('.notice-item[data-level="warning"] .notice-badge-warning').first()).toHaveText('Bài đã bị gỡ');
  } else await expect(A.locator('#reader-post-title')).toHaveText(title);
});
test('Trợ lý mở lại đúng cuộc thoại, tư vấn độc lập và chỉnh sửa chuyến đi trên Lập kế hoạch',async()=>{
  await go(A,'/community.html');await A.locator('.travel-assistant-launch').click();
  const panel=A.locator('#travel-assistant-panel');
  async function ask(q) {
    const response=A.waitForResponse(r=>r.url().endsWith('/api/v1/chat') && r.request().method()==='POST');
    await panel.getByRole('textbox').fill(q);await panel.locator('form [type=submit]').click();
    const data=(await (await response).json()).data;assert.ok(data?.reply,q);
    await expect(panel.locator('[data-role=assistant]').last()).toHaveText(data.reply);
    return data;
  }
  await ask('Hà Nội có nên đi cuối tuần không?');
  await ask('Hà Nội chuẩn bị mưa rồi thì nên đổi du lịch chỗ khác k?');
  await expect(panel.getByRole('button',{name:'Áp dụng',exact:true})).toHaveCount(0);
  await panel.getByRole('button',{name:'Thu nhỏ hội thoại',exact:true}).click();await A.locator('.travel-assistant-launch').click();
  await expect(panel.locator('[data-role=user]')).toHaveCount(2);
  await A.screenshot({path:path.join(captures,'desktop-chat.png')});
  // Tạo chuyến đi trực tiếp trên /planner.html (khung #planner-inline-chat ẩn khi ở form tạo mới)
  await go(A,'/planner.html');
  assert.equal(await A.locator('#planner-inline-chat').isVisible(), false, 'Khung chat nội tuyến #planner-inline-chat ẩn khi ở form tạo mới');
  await A.locator('#start-location').fill('Đà Nẵng');
  await A.locator('#primary-destination').fill('Hà Nội');
  await A.locator('#start-date').fill('2026-12-20');
  await A.locator('#end-date').fill('2026-12-21');
  await A.locator('#manual-create-btn').click();
  await A.locator('#planner-workspace').waitFor({ state: 'visible' });
  await A.locator('#planner-day-tabs button', { hasText: 'Ngày 2' }).click();
  await A.locator('#planner-days button', { hasText: '+ Thêm hoạt động' }).first().click();
  await A.locator('#activity-type').selectOption('sightseeing');
  await A.locator('#activity-place-search').fill('Hồ Hoàn Kiếm');
  await A.locator('#activity-results button').first().click();
  await A.locator('#activity-start').fill('09:00');
  await A.locator('#activity-end').fill('11:00');
  await A.locator('#activity-save-btn').click();
  const [saveTripRes] = await Promise.all([
    A.waitForResponse(r => /\/api\/(?:v1\/)?trips$/.test(new URL(r.url()).pathname) && r.request().method() === 'POST'),
    A.locator('#planner-save').click()
  ]);
  assert.equal(saveTripRes.status(), 201);
  const tripId = (await saveTripRes.json()).data.id;
  const saved=()=>A.evaluate(async id=>(await API.request('/trips/'+id)).data,tripId);
  const before=await saved();
  const quickBtn = A.locator('#planner-days button', { hasText: 'Chỉnh nhanh' }).first();
  await quickBtn.waitFor({ state: 'visible' });
  await quickBtn.click();
  const quickPlaceInput = A.locator('#planner-days .planner-inline-editor input[aria-label="Tên địa điểm hoặc hoạt động"]');
  await quickPlaceInput.fill('Bảo tàng Dân tộc học (chỉnh tay)');
  await A.locator('#planner-days .planner-inline-editor button', { hasText: /Lưu thay đổi|Lưu/ }).first().click();
  await A.locator('#planner-save').click();
  await expect.poll(async()=>JSON.stringify((await saved()).days)).not.toBe(JSON.stringify(before.days));
  const after=await saved();assert.deepEqual(after.days[0],before.days[0]);
  await A.reload({waitUntil:'domcontentloaded'});assert.deepEqual((await saved()).days,after.days);
  await go(B,'/community.html');await B.locator('.travel-assistant-launch').click();
  await expect(B.locator('.travel-assistant-log [data-role=user]')).toHaveCount(0);
  await B.locator('.travel-assistant-compose input').fill('Mai Hà Nội có mưa không?');await B.locator('.travel-assistant-compose button').click();
  await expect(B.locator('.travel-assistant-card')).toContainText('Xác suất mưa');
  await B.screenshot({path:path.join(captures,'mobile-chat.png')});
  await B.locator('[data-act=clear]').click();
  await B.getByRole('dialog').getByRole('button',{name:'Xóa lịch sử',exact:true}).click();
  await expect(B.locator('.travel-assistant-log [data-role=user]')).toHaveCount(0);
});
test('Bố cục sáng/tối ở hai kích thước, mất mạng và thử lại chat',async()=>{
  await go(B,'/community.html');
  const launch=B.locator('.travel-assistant-launch');
  await launch.click();await B.locator('.travel-assistant-compose input').fill('Mai Hà Nội có mưa không?');
  await B.context().setOffline(true);await B.locator('.travel-assistant-compose button').click();
  await expect(B.locator('[data-act=retry]')).toBeVisible();
  await B.context().setOffline(false);await B.locator('[data-act=retry]').click();
  await expect(B.locator('.travel-assistant-card')).toContainText('Xác suất mưa');
  for(const [w,h] of [[390,844],[1366,900]]) for(const theme of ['dark','light']){
    await B.setViewportSize({width:w,height:h});await B.emulateMedia({colorScheme:theme});
    await expect(B.locator('html')).toHaveCSS('color-scheme','light only');
    await expect(B.locator('.travel-assistant-compose input')).toBeInViewport();
    await expect(B.locator('.travel-assistant-log [data-role=assistant]').last()).toBeInViewport();
    await B.screenshot({path:path.join(captures,'chat-'+w+'-'+theme+'.png')});
  }
  await go(admin,'/admin-dashboard.html#reports');await admin.setViewportSize({width:390,height:844});
  await admin.emulateMedia({colorScheme:'dark'});await admin.locator('#reports-tbody').scrollIntoViewIfNeeded();
  assert.ok(await admin.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Bảng admin làm tràn trang');
  await admin.screenshot({path:path.join(captures,'mobile-admin.png')});
  await go(B,'/community.html');const notices=await inbox(B);await expect(notices).toContainText('Kết quả báo cáo');
  await B.setViewportSize({width:390,height:844});await expect(B.locator('.notification-panel')).toBeInViewport();
  await B.screenshot({path:path.join(captures,'mobile-inbox.png')});
});
test('Tìm kiếm điểm đến và gửi đánh giá bằng biểu mẫu',async()=>{
  await go(A,'/explore.html');await A.locator('#dest-search-input').fill('Hà Nội');
  await expect(A.locator('#dest-search-suggestions')).toContainText('Hà Nội');
  await go(A,'/review.html');await A.locator('[data-rating="4"]').click();
  await A.locator('#review-title').fill('Trải nghiệm đi bộ');await A.locator('#review-destination').fill('Hà Nội');
  await A.locator('#review-content').fill('Chuyến đi bộ quanh hồ rất dễ chịu. Nhóm mình dành buổi sáng để tham quan và thưởng thức đồ ăn địa phương.');
  await A.locator('#review-form [type=submit]').click();
  await expect(A.locator('#review-success-message')).toBeVisible();
  await expect(A.locator('#review-success-message')).toContainText('Bài viết chờ được phê duyệt');
  await expect(A.locator('#recent-reviews-grid')).not.toContainText('Trải nghiệm đi bộ');
  await go(admin,'/admin-dashboard.html#community');
  await admin.locator('[data-comm-subtab="reviews"]').click();
  const revRow=admin.locator('#reviews-tbody tr').filter({hasText:'Trải nghiệm đi bộ'});
  await expect(revRow).toBeVisible();
  await revRow.getByRole('button',{name:'Duyệt',exact:true}).click();
  await expect(revRow).toContainText('Hiển thị');
  await go(A,'/review.html');
  await expect(A.locator('#recent-reviews-grid')).toContainText('Trải nghiệm đi bộ');
  await expect(A.locator('#recent-reviews-grid')).toContainText('Tôi');
});
test('Trang công khai, trang cá nhân, kế hoạch, bản đồ, thời tiết và lỗi tải lại',async()=>{
  for (const url of ['/','/explore.html','/destination-detail.html?id=1','/hot-destinations.html','/planner.html','/my-trips.html','/my-travel-map.html','/weather.html?placeId=dest:1','/profile.html','/review.html']) {
    const response=await go(A,url);assert.equal(response.status(),200,url); await expect(A.locator('body')).toBeVisible();
  }
  assert.equal((await go(A,'/news.html')).status(),404,'/news.html đã bị loại bỏ');
  await A.route(/\/api\/v1\/community(?:\?|$)/,route=>route.fulfill({status:503,contentType:'application/json',body:'{"error":"Tạm thời gián đoạn"}'}));
  await go(A,'/community.html');await expect(A.locator('#community-posts-grid')).toContainText('Không thể tải');
  await A.unroute(/\/api\/v1\/community(?:\?|$)/);await A.locator('#community-posts-grid button').click(); await expect(A.locator('.post-card')).toHaveCount(2);
  await A.locator('#user-menu-btn').click();await A.locator('#logout-btn').click();await expect(A).toHaveURL(url=>url.pathname==='/');
  assert.equal(await A.evaluate(()=>localStorage.getItem('travelmate_user')),null);
  await go(A,'/login.html?redirect=/community.html');await A.locator('#login-email').fill(ownerEmail);await A.locator('#login-password').fill(password);
  await A.locator('#login-form [type=submit]').click();await expect(A).toHaveURL(url=>url.pathname==='/community.html');
});
test('Phiên hết hạn và đổi người trong cùng trình duyệt',async()=>{
  const expired=await pageFor();
  await register(expired,'Tài khoản tạm');
  await expired.evaluate(()=>API.request('/auth/logout',{method:'POST'}));
  await expired.reload({waitUntil:'domcontentloaded'});await expect(expired).toHaveURL(/login.html/);
  await expired.locator('#login-email').fill(ownerEmail);await expired.locator('#login-password').fill(password);
  await expired.locator('#login-form [type=submit]').click();await expect(expired).toHaveURL(url=>url.pathname==='/community.html');
  const notices=await inbox(expired);await expect(notices).toContainText('Quảng cáo không phù hợp');
  await expired.locator('.notification-bell > button').click();await expired.locator('.travel-assistant-launch').click();
  await expect(expired.locator('.travel-assistant-log [data-role=assistant]')).toHaveCount(0);
  await expired.context().close();
});
