'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const {member,requireIsolation,api,adminSession}=require('./community-test-client');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
requireIsolation();
const installed='C:/Program Files/Google/Chrome/Application/chrome.exe';
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'tt-manual-'));
console.log(folder);
test('Áp dụng lịch AI trong bản thủ công, ghim điểm mới và mở thông báo quản trị',async t=>{
  const user=await member('Người lập lịch kết hợp');
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN || (fs.existsSync(installed)?installed:undefined)});
  t.after(()=>browser.close());
  const page=await browser.newPage({baseURL:'http://127.0.0.1:'+process.env.PORT,viewport:{width:1366,height:900}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**/*',r=>r.abort());
  page.setDefaultTimeout(12000);
  const $=id=>page.locator('#'+id);
  try {
    await page.goto('/login.html',{waitUntil:'domcontentloaded'});
    await page.evaluate(({email,password})=>API.auth.login(email,password),user);
    await page.goto('/planner.html?new=1');
    await $('start-location').fill('Đà Nẵng');
    await $('primary-destination').fill('Hồ Chí Minh');
    await $('start-date').fill('2030-06-10');
    await $('end-date').fill('2030-06-10');
    await $('manual-create-btn').click();
    await page.route('**/chat',r=>r.fulfill({json:{success:true,data:{reply:'Gợi ý một ngày',draft:{
      days:[{day:1,destinations:['Hồ Chí Minh'],activities:[
        {type:'transport',isIntercityTransit:true,transportMode:'plane',place:'Đà Nẵng → Tân Sơn Nhất',time:'07:00 - 09:00'},
        {type:'sightseeing',place:'Dinh Độc Lập',time:'10:00 - 11:00',latitude:10.7769,longitude:106.6953},
        {type:'food',place:'Bữa trưa',time:'11:30 - 12:30',lat:10.782,lng:106.69,locationStatus:'verified',showOnMap:false},
        {type:'stay',place:'Nhận phòng',time:'13:00 - 13:30',lat:10.792,lng:106.7},
        {type:'transport',place:'Di chuyển nội thành',time:'14:00 - 14:30'}
      ]}]
    }}}}));
    await $('planner-inline-chat-input').fill('Lập lịch giúp mình');
    await $('planner-inline-chat-send').click();
    await $('planner-inline-chat-proposal').getByText('Áp dụng',{exact:true}).click();
    const cards=$('planner-days').locator('.planner-activity');
    await expect(cards).toHaveCount(5);
    await expect(cards.first().locator('.planner-stop-number')).toBeDisabled();
    await expect(cards.nth(1).locator('.planner-stop-number')).toHaveText('2');
    await expect(cards.locator('.fa-utensils')).toHaveCount(1);
    await expect(cards.nth(3).locator('.fa-bed')).toHaveCount(1);
    await expect(cards.last().locator('.fa-shapes')).toHaveCount(1);
    await expect($('planner-map-canvas').locator('.planner-map-marker-chip')).toHaveCount(3);
    await expect($('planner-days').locator('.has-error,.planner-warning')).toHaveCount(0);
    await expect(cards.first()).toBeInViewport();
    await page.screenshot({path:path.join(folder,'ai-applied.png')});
    await cards.nth(1).getByRole('button',{name:'Sửa',exact:true}).click();
    await expect($('activity-province-select')).toHaveValue('Hồ Chí Minh');
    await $('activity-start').fill('10:10');
    await $('activity-save-btn').click();
    await expect($('planner-activity')).toBeHidden();
    const saving=page.waitForResponse(r=>r.request().method()==='POST' && r.url().endsWith('/trips'));
    await $('planner-save').click();
    const res=await saving;
    assert.equal(res.status(),201,await res.text());
    await expect(page).toHaveURL(/\?id=/);
    await page.reload();
    await $('planner-day-tabs').getByText('Ngày 1').first().click();
    await expect(cards.nth(1)).toContainText('10:10');
    await page.getByRole('button',{name:'+ Thêm hoạt động'}).first().click();
    await $('activity-type').selectOption('sightseeing');
    const name='Vườn thử nghiệm Sài Gòn';
    await $('activity-place-search').fill(name);
    await $('activity-address').fill('21 Lê Duẩn, TP. Hồ Chí Minh');
    await expect($('manual-tourism')).toBeVisible();
    // Verify Loại hình du lịch select is horizontally aligned with Địa chỉ cụ thể input (Requirement 1).
    const [addrBox, tourBox] = await Promise.all([
      $('activity-address').boundingBox(),
      $('manual-tourism').boundingBox()
    ]);
    assert.ok(addrBox && tourBox, 'Missing alignment bounding boxes');
    assert.ok(Math.abs(addrBox.y - tourBox.y) <= 2, `Misaligned Y: addr=${addrBox.y}, tour=${tourBox.y}`);
    assert.ok(Math.abs(addrBox.height - tourBox.height) <= 2, `Misaligned H: addr=${addrBox.height}, tour=${tourBox.height}`);
    await $('manual-tourism').selectOption('ECO');
    const fields=$('manual-location').locator('input');
    await fields.first().fill('10.7826');
    await fields.last().fill('106.7009');
    await $('manual-location').getByText('Xác nhận ghim',{exact:true}).click();
    await $('activity-start').fill('15:30');
    await $('activity-end').fill('16:30');
    const created=page.waitForResponse(r=>r.url().endsWith('/places/contribute'));
    await $('activity-save-btn').click();
    const reply=await created;
    assert.equal(reply.status(),201,await reply.text());
    await expect(cards).toHaveCount(6);
    const updated=page.waitForResponse(r=>r.request().method()==='PUT' && /\/trips\/\d+$/.test(r.url()));
    await $('planner-save').click();
    assert.equal((await updated).status(),200);
    const notices=await api('/notifications?channel=admin',await adminSession());
    const notice=notices.data.find(n=>n.message.startsWith(name));
    assert.ok(notice?.link_url);

    // Regular user must NOT see pending sightseeing attraction before admin approval.
    await page.goto(notice.link_url);
    const card=page.locator('.attraction-card').filter({hasText:name});
    await expect(card).toHaveCount(0);

    // Admin signs in via admin portal, opens the notification target link, and approves the pending attraction.
    const adminCtx=await browser.newContext({baseURL:'http://127.0.0.1:'+process.env.PORT,viewport:{width:1366,height:900}});
    const adminPage=await adminCtx.newPage();
    adminPage.on('pageerror',e=>errors.push(e.message));
    await adminPage.route('https://**/*',r=>r.abort());
    await adminPage.goto('/admin-login.html');
    await adminPage.evaluate(([email,password])=>API.auth.adminLogin(email,password),
      [process.env.TRAVEL_TEST_ADMIN,process.env.TRAVEL_TEST_PASSWORD]);
    await adminPage.goto(notice.link_url);
    const adminCard=adminPage.locator('.attraction-card').filter({hasText:name});
    await expect(adminCard).toBeInViewport();
    await expect(adminCard).toContainText('Chờ phê duyệt');
    await expect(adminCard.getByRole('button',{name:'Chỉnh sửa'})).toBeVisible();
    await expect(adminCard.getByRole('button',{name:'Xóa'})).toBeVisible();
    const appResp=adminPage.waitForResponse(r=>r.request().method()==='POST' && r.url().includes('/approve'));
    await adminCard.getByRole('button',{name:'Duyệt địa điểm'}).click();
    assert.equal((await appResp).status(),200);
    await expect(adminCard).not.toContainText('Chờ phê duyệt');
    await expect(adminCard.getByText('Viết review')).toBeVisible();
    await adminCtx.close();

    // After approval, regular user sees the public attraction with category badge and Viết review link.
    await page.reload();
    await expect(card).toBeInViewport();
    await expect(card.locator('img')).toHaveCount(0);
    await expect(card).toContainText('Khám phá & Sinh thái');
    await expect(card.getByText('Viết review')).toBeVisible();
    await page.screenshot({path:path.join(folder,'new-spot.png')});
    assert.deepEqual(errors,[]);
  } catch(e) {
    console.error(errors,await $('activity-feedback').textContent({timeout:500}).catch(()=>''));
    await page.screenshot({path:path.join(folder,'ai-error.png')});
    throw e;
  }
});

test('Quy trình duyệt/sửa/xóa quán ăn có ảnh và lưu trú ẩn chỉ gợi ý lập lịch',async t=>{
  const user=await member('Người đóng góp ẩm thực & lưu trú');
  const admin=await adminSession();
  const samplePng=path.join(folder,'tiny.png');
  fs.writeFileSync(samplePng,Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64'));
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN || (fs.existsSync(installed)?installed:undefined)});
  t.after(()=>browser.close());
  const errors=[];
  const userCtx=await browser.newContext({baseURL:'http://127.0.0.1:'+process.env.PORT,viewport:{width:1366,height:900}});
  const adminCtx=await browser.newContext({baseURL:'http://127.0.0.1:'+process.env.PORT,viewport:{width:1366,height:900}});
  const page=await userCtx.newPage();
  const adminPage=await adminCtx.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  adminPage.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**/*',r=>r.abort());
  await adminPage.route('https://**/*',r=>r.abort());
  await page.route('**/travel-data/transfer',r=>r.fulfill({json:{success:true,data:{status:'ok',duration:600,distance:1200,path:[]}}}));
  page.setDefaultTimeout(12000);
  adminPage.setDefaultTimeout(12000);
  const $=id=>page.locator('#'+id);

  // 1. User adds a pending food venue (with photo) and a pending accommodation in Manual Planner.
  await page.goto('/login.html',{waitUntil:'domcontentloaded'});
  await page.evaluate(({email,password})=>API.auth.login(email,password),user);
  await page.goto('/planner.html?new=1');
  await $('start-location').fill('Hà Nội');
  await $('primary-destination').fill('Bắc Ninh');
  await $('start-date').fill('2030-07-10');
  await $('end-date').fill('2030-07-10');
  await $('manual-create-btn').click();

  const foodName='Quán Bún Đậu Kinh Bắc Mới';
  const foodEditedName='Quán Bún Đậu Kinh Bắc (Chuẩn)';
  await page.getByRole('button',{name:'+ Thêm hoạt động'}).first().click();
  await $('activity-type').selectOption('food');
  await $('activity-place-search').fill(foodName);
  await $('activity-address').fill('12 Nguyễn Trãi, Bắc Ninh');
  const locFood=$('manual-location').locator('input');
  await locFood.first().fill('21.1861');
  await locFood.last().fill('106.0763');
  await $('manual-location').getByText('Xác nhận ghim',{exact:true}).click();
  await $('activity-start').fill('11:30');
  await $('activity-end').fill('12:30');
  const upResp=page.waitForResponse(r=>r.url().endsWith('/upload'));
  await $('activity-image').setInputFiles(samplePng);
  assert.equal((await upResp).status(),200);
  const foodContrib=page.waitForResponse(r=>r.url().endsWith('/places/contribute'));
  await $('activity-save-btn').click();
  assert.equal((await foodContrib).status(),201);
  await expect($('planner-activity')).toBeHidden();

  const stayName='Homestay Làng Quan Họ Bí Mật';
  await page.getByRole('button',{name:'+ Thêm hoạt động'}).first().click();
  await $('activity-type').selectOption('accommodation');
  await $('activity-place-search').fill(stayName);
  await $('activity-address').fill('55 Kinh Dương Vương, Bắc Ninh');
  const locStay=$('manual-location').locator('input');
  await locStay.first().fill('21.1820');
  await locStay.last().fill('106.0710');
  const stayRoute=page.waitForResponse(r=>r.url().includes('/travel-data/transfer'));
  await $('manual-location').getByText('Xác nhận ghim',{exact:true}).click();
  await stayRoute;
  await $('activity-start').fill('14:00');
  await $('activity-end').fill('15:00');
  const stayContrib=page.waitForResponse(r=>r.url().endsWith('/places/contribute'));
  await $('activity-save-btn').click();
  assert.equal((await stayContrib).status(),201);
  await expect($('planner-activity')).toBeHidden();

  // Also add one extra food venue to test Admin Delete with mandatory Reason.
  const trashFood='Quán Sẽ Bị Xóa Bắc Ninh';
  await page.getByRole('button',{name:'+ Thêm hoạt động'}).first().click();
  await $('activity-type').selectOption('food');
  await $('activity-place-search').fill(trashFood);
  await $('activity-address').fill('99 Đường Xóa, Bắc Ninh');
  const locTrash=$('manual-location').locator('input');
  await locTrash.first().fill('21.1890');
  await locTrash.last().fill('106.0790');
  const trashRoute=page.waitForResponse(r=>r.url().includes('/travel-data/transfer'));
  await $('manual-location').getByText('Xác nhận ghim',{exact:true}).click();
  await trashRoute;
  await $('activity-start').fill('19:00');
  await $('activity-end').fill('20:00');
  const trashContrib=page.waitForResponse(r=>r.url().endsWith('/places/contribute'));
  await $('activity-save-btn').click();
  assert.equal((await trashContrib).status(),201);
  await expect($('planner-activity')).toBeHidden();

  const adminNotices=(await api('/notifications?channel=admin',admin)).data;
  const foodNotice=adminNotices.find(n=>n.message.startsWith(foodName));
  const trashNotice=adminNotices.find(n=>n.message.startsWith(trashFood));
  const stayNotice=adminNotices.find(n=>n.message.startsWith(stayName));
  assert.ok(foodNotice && trashNotice && stayNotice);

  // 2. Public user must NOT see pending food venue or accommodation on destination-detail.
  await page.goto(foodNotice.link_url);
  await expect(page.locator('#dining-results details').filter({hasText:foodName})).toHaveCount(0);
  await expect(page.locator('#admin-pending-stays-panel')).toHaveCount(0);

  // 3. Admin opens food link -> sees pending badge + photo + Edit/Delete/Approve controls.
  await adminPage.goto('/admin-login.html');
  await adminPage.evaluate(([email,password])=>API.auth.adminLogin(email,password),
    [process.env.TRAVEL_TEST_ADMIN,process.env.TRAVEL_TEST_PASSWORD]);
  await adminPage.goto(foodNotice.link_url);
  const foodCard=adminPage.locator('#dining-results details').filter({hasText:foodName});
  await expect(foodCard).toBeVisible();
  await expect(foodCard).toContainText('Chờ phê duyệt');
  await expect(foodCard.locator('img')).toHaveCount(1);
  // Admin edits food venue before approving.
  await foodCard.getByRole('button',{name:'Chỉnh sửa'}).click();
  await adminPage.locator('#pp-edit-name').fill(foodEditedName);
  const editResp=adminPage.waitForResponse(r=>r.request().method()==='PUT' && r.url().includes('/planner-places/'));
  await adminPage.locator('#pp-edit-submit').click();
  assert.equal((await editResp).status(),200);
  const editedCard=adminPage.locator('#dining-results details').filter({hasText:foodEditedName});
  await expect(editedCard).toBeVisible();
  const appFoodResp=adminPage.waitForResponse(r=>r.request().method()==='POST' && r.url().includes('/approve'));
  await editedCard.getByRole('button',{name:'Duyệt địa điểm'}).click();
  assert.equal((await appFoodResp).status(),200);
  await expect(editedCard).not.toContainText('Chờ phê duyệt');

  // Admin deletes trashFood via reason box -> verify contributor notification.
  const trashCard=adminPage.locator('#dining-results details').filter({hasText:trashFood});
  await trashCard.getByRole('button',{name:'Xóa'}).click();
  await adminPage.locator('.app-dialog-input').fill('Địa chỉ quán không tồn tại thực tế');
  const delResp=adminPage.waitForResponse(r=>r.request().method()==='DELETE' && r.url().includes('/planner-places/'));
  await adminPage.locator('.app-dialog-footer button[type="submit"]').click();
  assert.equal((await delResp).status(),200);
  await expect(trashCard).toHaveCount(0);

  // 4. Admin opens stay link -> sees #admin-pending-stays-panel, approves stay, regular user STILL never sees it on web!
  await adminPage.goto(stayNotice.link_url);
  const stayCard=adminPage.locator('#admin-pending-stays-panel .admin-pending-stay-card').filter({hasText:stayName});
  await expect(stayCard).toBeVisible();
  await expect(stayCard).toContainText('Chờ phê duyệt');
  const appStayResp=adminPage.waitForResponse(r=>r.request().method()==='POST' && r.url().includes('/approve'));
  await stayCard.getByRole('button',{name:'Duyệt địa điểm'}).click();
  assert.equal((await appStayResp).status(),200);
  await expect(stayCard).toContainText('Đã duyệt');

  // Regular user now sees approved food + photo in Ăn ở đâu?, NEVER sees accommodation anywhere in destination content!
  await page.reload();
  const pubFoodCard=page.locator('#dining-results details').filter({hasText:foodEditedName});
  await expect(pubFoodCard).toBeVisible();
  await expect(pubFoodCard.locator('img')).toHaveCount(1);
  await expect(page.locator('#admin-pending-stays-panel')).toHaveCount(0);
  const leakedStayDom = await page.evaluate((target) => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && node.nodeValue.includes(target) && !node.parentElement?.closest('.notification-bell')) {
        return node.parentElement?.outerHTML || node.nodeValue;
      }
    }
    return null;
  }, stayName);
  assert.equal(leakedStayDom, null);
  // Notification bell shows the contributor's approval & deletion notices (with reason box).
  await expect(page.locator('.notification-bell .notice-item').filter({hasText:stayName})).toHaveCount(1);
  await expect(page.locator('.notification-bell .notice-moderation-reason').filter({hasText:'Địa chỉ quán không tồn tại thực tế'})).toHaveCount(1);
  await adminCtx.close();
  await userCtx.close();

  const userNotifs=(await api('/notifications?channel=user',user)).data;
  assert.ok(userNotifs.some(n=>n.kind==='planner_place_approved' && n.message.includes(foodEditedName)));
  assert.ok(userNotifs.some(n=>n.kind==='planner_place_approved' && n.message.includes(stayName) && !n.link_url));
  assert.ok(userNotifs.some(n=>n.kind==='planner_place_deleted' && n.message.includes('Địa chỉ quán không tồn tại thực tế')));
  assert.deepEqual(errors,[]);
});

for (const width of [1366,390]) test('Tạo, sửa, lưu và mở lại trên trình duyệt '+width,async t=>{
  const user=await member('Người lập lịch');
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN || (fs.existsSync(installed)?installed:undefined)});
  t.after(()=>browser.close());
  const page=await browser.newPage({baseURL:'http://127.0.0.1:'+process.env.PORT,viewport:{width,height:844},hasTouch:width<500});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
  await page.route('https://**/*',route=>route.abort());
  page.setDefaultTimeout(5000);
  const $=id=>page.locator('#'+id);
  const shot=tag=>page.screenshot({path:path.join(folder,width+'-'+tag+'.png')});
  try {
    await page.goto('/login.html');
    await page.evaluate(({email,password})=>API.auth.login(email,password),user);
    await page.goto('/planner.html?new=1');
    await $('manual-create-btn').click();
    await expect($('planner-form-status')).toContainText('xuất phát');
    await $('start-location').fill('Hà Nội');
    await $('primary-destination').fill('Huế');
    await $('manual-create-btn').click();
    await expect($('planner-form-status')).toContainText('ngày đi');
    await $('start-date').fill('2030-06-10');
    await $('end-date').fill('2030-06-10');
    await $('trip-intracity-transport').evaluate(field=>{field.value='';});
    await $('manual-create-btn').click();
    await expect($('planner-form-status')).toContainText('nội tỉnh');
    await page.locator('[data-intracity="car"]').click();
    await $('undecided-dates').check();
    await $('trip-duration').fill('2');
    await $('manual-create-btn').click();
    await $('manual-back').click();
    await expect($('primary-destination')).toHaveValue(/Huế/);
    await expect($('trip-duration')).toHaveValue('2');
    await $('planner-return').click();
    const dialog=$('planner-activity');
    async function add(kind) {
      await page.getByRole('button',{name:'+ Thêm hoạt động'}).first().click();
      await expect($('activity-type')).toHaveValue('');
      await $('activity-type').selectOption(kind);
    }
    async function save(from,to) {
      if (from) await $('activity-start').fill(from);
      await $('activity-end').fill(to);
      await $('activity-save-btn').click();
      await expect(dialog).not.toBeVisible({timeout:1500});
    }
    async function location(name,lat) {
      await $('activity-place-search').fill(name);
      await $('activity-address').fill('12 Nguyễn Du');
      const fields=$('manual-location').locator('input');
      await fields.first().fill(lat);
      await fields.last().fill('108.23');
      await $('manual-location').getByText('Xác nhận ghim',{exact:true}).click();
    }
    await add('sightseeing');
    await expect($('activity-type').locator('option')).toHaveCount(5);
    await expect($('activity-unknown-end')).toBeHidden();
    let release;
    const holding=new Promise(resolve=>{release=resolve;});
    await page.route('**/places/search?*',async r=>{
      if (new URL(r.request().url()).searchParams.get('q')!=='chậm') return r.continue();
      await holding;
      await r.fulfill({json:{success:true,data:[{name:'Kết quả cũ'}]}});
    });
    const slow=page.waitForRequest(r=>r.url().includes('places/search?') && new URL(r.url()).searchParams.get('q')==='chậm');
    await $('activity-place-search').fill('chậm');
    await slow;
    await $('activity-province-select').selectOption('+');
    await $('manual-add-province').selectOption({label:'Đà Nẵng'});
    await $('activity-place-search').fill('Bảo tàng');
    await $('activity-results').locator('button').first().waitFor();
    release();
    await $('activity-results').locator('button').first().click();
    await expect($('activity-selected-name')).toContainText(/Bảo tàng/i);
    if (await $('manual-location').locator('input').count()) {
      await $('manual-location').locator('input').first().fill('16.05');
      await $('manual-location').locator('input').last().fill('108.21');
      await $('manual-location').getByText('Xác nhận ghim',{exact:true}).click();
    }
    const cover=await $('activity-image-preview').getAttribute('src');
    assert.ok(cover);
    await $('activity-image').setInputFiles('public/images/2027/ha-noi-sm.webp');
    await expect($('activity-upload-status')).toContainText('Đã tải ảnh');
    await $('activity-remove-image-btn').click();
    await expect($('activity-image-preview')).toHaveAttribute('src',cover);
    await shot('place');
    await save('08:00','10:00');
    await add('food');
    await $('activity-province-select').selectOption({label:'Đà Nẵng'});
    await location('Quán thử nghiệm','16.07');
    await expect($('activity-start')).toHaveValue('10:20');
    await $('activity-start').fill('10:19');
    await $('activity-end').fill('11:00');
    await $('activity-save-btn').click();
    await expect($('activity-feedback')).toContainText('10:20');
    await save('10:20','11:00');
    await add('other');
    await $('activity-name').fill('Nghỉ tự do');
    await $('manual-before').fill('0');
    await expect($('activity-start')).toHaveValue('11:00');
    await save(null,'12:00');
    await add('accommodation');
    await location('Khách sạn thử nghiệm','16.09');
    await $('manual-before').fill('15');
    await expect($('activity-start')).toHaveValue('12:15');
    await save(null,'13:00');
    await add('other');
    await $('manual-transit').focus();
    await page.keyboard.press('Space');
    await $('manual-mode').selectOption('plane');
    await $('manual-ends').locator('select').first().selectOption('DAD');
    await $('manual-ends').locator('select').last().selectOption('HAN');
    await expect($('activity-start')).toHaveValue('13:20');
    await save(null,'15:00');
    await expect($('planner-days')).toContainText('đường chim bay');
    const cards=$('planner-days').locator('.planner-activity');
    for (const [i,kind] of ['sightseeing','food','other','accommodation','other'].entries()) {
      await cards.nth(i).getByRole('button',{name:'Sửa',exact:true}).click();
      await expect($('activity-type')).toHaveValue(kind);
      await $('activity-notes').fill('Ghi chú '+i);
      await $('activity-save-btn').click();
      await expect(dialog).toBeHidden({timeout:1500});
    }
    const response=page.waitForResponse(r=>r.request().method()==='POST' && r.url().endsWith('/trips'));
    await $('planner-save').click();
    const res=await response;
    assert.equal(res.status(),201,await res.text());
    await expect(page).toHaveURL(/\?id=/);
    await page.reload();
    await $('planner-day-tabs').getByText('Ngày 1',{exact:false}).first().click();
    await expect(cards).toHaveCount(5);
    await expect(cards.first().locator('.planner-activity-image')).toHaveAttribute('src',cover);
    await expect(cards.last()).toContainText('Nội Bài');
    await expect(cards.last()).toContainText('Ghi chú 4');
    await shot('timeline');
    if (width>500) {
      let releaseFoot;
      const waiting = new Promise(resolve=>{releaseFoot=resolve;});
      await page.route('**/travel-data/transfer',async r=>{
        const {mode}=r.request().postDataJSON();
        if (mode!=='foot') return r.continue();
        await waiting;
        await r.fulfill({json:{success:true,data:{status:'ok',duration:3600,distance:9000,path:[]}}});
      });
      const pending=page.waitForRequest(r=>r.url().endsWith('/transfer') && r.postDataJSON().mode==='foot');
      await $('planner-transport-mode').selectOption('foot');
      await pending;
      await expect($('planner-days').locator('.manual-leg').first()).toContainText('Đang tính');
      await $('planner-transport-mode').selectOption('car');
      releaseFoot();
      await expect($('planner-days').locator('.manual-leg').first()).toContainText('10:20');
      await $('planner-undo').click();
      await $('planner-undo').click();
      await expect($('planner-days').locator('.manual-leg').first()).toContainText('10:20');
    }
    await cards.nth(1).getByText('Chỉnh nhanh').click();
    const quick=$('planner-days').locator('.planner-inline-editor');
    await quick.getByLabel('Giờ bắt đầu').fill('10:19');
    await quick.getByText('Lưu thay đổi').click();
    await expect(quick).toContainText('10:20');
    await quick.getByText('Hủy').click();
    await cards.nth(1).getByText('Chèn trước').click();
    await $('activity-type').selectOption('other');
    await $('activity-name').fill('Nghỉ giữa giờ');
    await $('manual-before').fill('10');
    await $('manual-after').fill('10');
    await $('activity-end').fill('10:15');
    await $('activity-save-btn').click();
    await expect($('activity-feedback')).toContainText('10:25');
    await $('manual-before').fill('5');
    await save(null,'10:10');
    await expect(cards).toHaveCount(6);
    await cards.nth(1).getByText('↑').click();
    await expect(cards.first()).toContainText('Chưa đặt giờ');
    await $('planner-save').click();
    await expect($('planner-save-status')).toContainText('Nhập giờ');
    await cards.first().getByRole('button',{name:'Sửa',exact:true}).click();
    await save('07:00','07:30');
    await cards.nth(1).getByRole('button',{name:'Sửa',exact:true}).click();
    await $('manual-before').fill('5');
    await expect($('activity-start')).toHaveValue('07:35');
    await save(null,'09:50');
    await expect(cards.first()).toContainText('07:00');
    // The AI editor exposes the same four choices, including for a legacy specialty.
    await $('manual-back').click();
    await page.route('**/trips/ai-generate',r=>{
      const input=r.request().postDataJSON();
      assert.ok(!input.manualSchedule);
      return r.fulfill({json:{success:true,data:{days:Array.from({length:input.duration},(_,i)=>({
        day:i+1,activities:[{time:'08:00',place:'Đặc sản Huế',type:'specialty'}]
      }))}}});
    });
    await $('generate-ai-btn').click();
    await $('planner-apply').click();
    await cards.first().getByRole('button',{name:'Sửa',exact:true}).click();
    await expect($('activity-type')).toHaveValue('other');
    await expect($('activity-type').locator('option')).toHaveCount(4);
    await expect($('activity-legacy-switch')).toBeVisible();
    await expect($('activity-unknown-end')).toBeVisible();
    await expect($('manual-location')).toBeHidden();
    await expect($('manual-timing')).toBeHidden();
    await $('activity-mode-catalog').click();
    await expect($('activity-place-search')).toBeVisible();
    await expect($('activity-search-head')).toContainText('Tìm địa điểm trong danh mục');
    assert.deepEqual(errors,[]);
  } catch(e) {
    console.error(await $('activity-feedback').textContent().catch(()=>''),await $('planner-save-status').textContent().catch(()=>''));
    await shot('error');
    throw e;
  }
});

test('Bài trùng giữ nội dung đang soạn và mở được bài cũ, chia sẻ thiết bị không ghi bài',async t=>{
  const user=await member('Người chia sẻ');
  const content='Chuyến đi gia đình ở Huế có nhiều điểm đến thú vị.';
  const post=await api('/community',user,'POST',{title:'Bài đầu',category:'HER',content});
  const id=post.data.id;
  assert.equal((await api('/admin/community/'+id+'/approve',await adminSession(),'PATCH',{approved:true})).status,200);
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN || (fs.existsSync(installed)?installed:undefined)});
  t.after(()=>browser.close());
  const page=await browser.newPage({baseURL:'http://127.0.0.1:'+process.env.PORT,viewport:{width:390,height:844}});
  page.setDefaultTimeout(6000);
  await page.goto('/login.html');
  await page.evaluate(({email,password})=>API.auth.login(email,password),user);
  await page.goto('/community.html');
  let posts=0;
  page.on('request',r=>{if (r.url().endsWith('/community') && r.method()==='POST') posts++;});
  await page.evaluate(()=>Object.defineProperty(navigator,'share',{value:async data=>{window.shared=data.url;}}));
  await page.locator('[data-share="'+id+'"]').click();
  assert.ok(await page.evaluate(id=>window.shared.endsWith('?post='+id),id));
  assert.equal(posts,0);
  await page.locator('#btn-open-create-post').click();
  await page.locator('#post-input-title').fill('Tiêu đề khác');
  await page.locator('#post-input-category').selectOption('SEA');
  await page.locator('#post-input-content').fill(content.toUpperCase());
  await page.locator('#form-create-post [type=submit]').click();
  await expect(page.locator('#post-form-status')).toContainText('Bạn đã chia sẻ nội dung này rồi.');
  await expect(page.locator('#post-input-content')).toHaveValue(content.toUpperCase());
  await expect(page.locator('#post-form-status a')).toHaveAttribute('href','/community.html?post='+id);
});
