'use strict';
// node --expose-gc tests/isolated-server.js --test tests/travel-trip-http.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { member, api, requireIsolation, adminSession } = require('./community-test-client');
const { openLocalDatabase } = require('../database/db');
const { migrateTripPlanner } = require('../database/migrate-trip-planner');
const { randomUUID } = require('node:crypto');
requireIsolation();

test('Migration mới, cũ và chạy lại', async () => {
  const db = openLocalDatabase(process.env.TRAVEL_TRIP_DB_PATH + '.migration');
  try {
    await migrateTripPlanner(db);
    await db.exec('CREATE TABLE trips(id INTEGER PRIMARY KEY); INSERT INTO trips DEFAULT VALUES');
    for (let i=0; i<2; i++) await migrateTripPlanner(db);
    assert.equal((await db.pragma('table_info(trips)')).filter(c => c.name === 'version').length, 1);
    assert.equal((await db.get('SELECT version FROM trips')).version, 1);
    await db.run('UPDATE trips SET version=9');
    await migrateTripPlanner(db);
    assert.equal((await db.get('SELECT version FROM trips')).version, 9);
  } finally { db.close(); }
});

test('Phiên, khách, quyền và chuyển hướng trang', async () => {
  const a = await member('An Phiên'), admin = await adminSession();
  const page = (url,user) => fetch('http://127.0.0.1:'+process.env.PORT+url,{
    redirect:'manual', headers:user ? {cookie:'traveltrip_session='+user.token} : {}
  });
  for (const url of ['/auth/me','/notifications']) {
    assert.equal((await api(url,a)).status,200);
    assert.equal((await api(url)).status,401);
  }
  assert.equal((await page('/admin-dashboard.html',admin)).status,200);
  assert.equal((await page('/admin-dashboard.html',a)).status,403);
  assert.match((await page('/admin-dashboard.html')).headers.get('location'),/^\/admin-login/);
  assert.equal((await api('/admin/reviews',a)).status,403);
  assert.equal((await page('/planner.html',a)).status,200);
  const db=openLocalDatabase(process.env.TRAVEL_TRIP_DB_PATH);
  await db.run("UPDATE sessions SET expires_at='2000-01-01 00:00:00' WHERE user_id=?",a.id);
  db.close();
  for (const user of [a,null]) {
    assert.equal((await api('/auth/me',user)).status,401);
    assert.equal((await api('/community',user)).status,200);
    assert.match((await page('/planner.html',user)).headers.get('location'),/^\/login/);
  }
});

test('Đánh giá 43 ngày, quyền sở hữu, ảnh, phiên bản, thử lại, kiểm duyệt và bản sao', async () => {
  const a=await member('Hà An'), b=await member('Hà Bình'), admin=await adminSession();
  const db=openLocalDatabase(process.env.TRAVEL_TRIP_DB_PATH);
  try {
    const {data:trip}=await api('/trips',a,'POST',{destination:'Hà Nội',destinationId:1,title:'Hành trình Hà Nội',
      duration:43,notes:'bí mật',days:[{day:1,activities:[{place:'Hồ Tây',time:'09:00',notes:'bí mật'}]}]});
    const draft={postType:'trip',tripId:trip.id,rating:4,category:'HER',duration:1,destinations:['Huế'],
      title:'Trải nghiệm',content:'Chuyến đi đáng nhớ',requestId:randomUUID(),allowCopy:true,expectedVersion:trip.version};
    const send = (changes={},user=a) => api('/community',user,'POST',{...draft,...changes});
    assert.equal((await send()).status,400);
    assert.equal((await send({},b)).status,404);
    const done=await api('/trips/'+trip.id,a,'PUT',{status:'completed',expectedVersion:trip.version});
    assert.equal((await send()).status,409);
    draft.expectedVersion=done.data.version;
    const invalid=[0,6,3.5,'4',true,null,{},[]];
    for(const rating of [...invalid,undefined]) assert.equal((await send({rating})).status,400);
    for(const changes of [{content:'   '},{content:42},{images:['/uploads/missing.png']},{imageUrl:'javascript:x'},{allowCopy:'yes'}]) {
      assert.equal((await send(changes)).status,400);
    }
    const before=await db.get('SELECT rating,review_count FROM destinations WHERE id=1');
    const first=await send();
    assert.equal(first.status,201,first.error);
    const id=first.data.id, path='/community/'+id;
    assert.equal(first.data.duration,43);
    assert.deepEqual(first.data.destinations,['Hà Nội']);
    assert.equal(first.requiresApproval,true);
    assert.equal((await send()).data.id,id);
    assert.equal((await api(path,b,'PUT',{rating:5})).status,403);
    for(const rating of invalid) assert.equal((await api(path,a,'PUT',{rating})).status,400);
    assert.equal((await api(path,a,'PUT',{images:['invalid']})).status,400);
    assert.equal((await api(path,a,'PUT',{rating:3})).status,200);
    assert.equal((await api(path,a,'PUT',{rating:4})).status,200);
    const blocked=async()=>{
      assert.equal((await api(path,b)).status,404);
      assert.equal((await api(path+'/clone',b,'POST')).status,404);
    };
    await blocked();
    const rows=(await api('/admin/reviews?status=pending',admin)).data.filter(r=>r.community_post_id===id);
    assert.equal(rows.length,1);
    assert.equal(rows[0].rating,4);
    assert.equal(rows[0].review_id,null);
    for(let i=0;i<2;i++) assert.equal((await api('/admin'+path+'/approve',admin,'PATCH',{approved:true})).status,200);
    assert.equal((await api('/trips/'+trip.id,b)).status,404);
    const notices=(await api('/notifications',a)).data;
    assert.equal(notices.filter(n=>n.kind==='post_approved' && n.post_id===id).length,1);
    const pending=(await api('/notifications?channel=admin',admin)).data;
    assert.equal(pending.filter(n=>n.kind==='pending_post' && n.post_id===id).length,1);
    for(const type of ['review','trip']) assert.ok((await api('/community?post_type='+type,b)).data.some(p=>p.id===id));
    const copy=await api(path+'/clone',b,'POST');
    assert.equal(copy.status,200,copy.error);
    const cloned=(await api('/trips/'+copy.data.tripId,b)).data;
    assert.equal(cloned.duration,43);
    assert.equal(cloned.days[0].activities[0].place,'Hồ Tây');
    assert.equal(JSON.stringify(cloned).includes('bí mật'),false);
    assert.equal((Date.parse(cloned.endDate)-Date.parse(cloned.startDate))/86400000,42);
    assert.deepEqual(await db.get('SELECT rating,review_count FROM destinations WHERE id=1'),before);
    for(const action of ['hide','restore','remove']){
      const result=await api('/admin/community-posts/'+id+'/status',admin,'PATCH',{action,reason:'Kiểm tra chính sách'});
      assert.equal(result.status,200,result.error);
      if(action==='restore') assert.equal((await api(path,b)).status,200);
      else await blocked();
    }
    const noCopy=await send({requestId:randomUUID(),allowCopy:false});
    assert.equal(noCopy.status,201);
    await api('/admin/community/'+noCopy.data.id+'/approve',admin,'PATCH',{approved:true});
    assert.equal((await api('/community/'+noCopy.data.id+'/clone',b,'POST')).status,404);
    assert.equal((await db.get('SELECT is_public FROM trips WHERE id=?',trip.id)).is_public,0);
  } finally { db.close(); }
});

test('Quản trị viên đăng trực tiếp, lưu sửa đúng quyền và bài cũ không có sao',async()=>{
  const admin=await adminSession(), other=await member('Hoa Mai');
  const created=await api('/trips',admin,'POST',{title:'Đường ven hồ',duration:2,destination:'Hà Nội',status:'completed'});
  assert.equal(created.status,201,created.error);
  const tripId=created.data.id;
  const post=await api('/community',admin,'POST',{title:'Buổi sáng ở Hồ Tây',category:'ECO',content:'Trải nghiệm ven hồ',postType:'trip',tripId,rating:4});
  assert.equal(post.moderationStatus,'published');
  const edit='/admin/community-posts/'+post.data.id;
  assert.equal((await api(edit,other,'PUT',{rating:3})).status,403);
  assert.equal((await api(edit,admin,'PUT',{rating:3.5})).status,400);
  assert.equal((await api(edit,admin,'PUT',{rating:3})).status,200);
  assert.equal((await api('/community/'+post.data.id,other)).data.rating,3);
  const db=openLocalDatabase(process.env.TRAVEL_TRIP_DB_PATH);
  try {
    const legacy=await db.run("INSERT INTO community_trips(user_id,title,post_type,trip_id,category,destinations) VALUES(?,?,'trip',?,'HER','[]')",admin.id,'Bài cũ',tripId);
    const path='/community/'+legacy.lastInsertRowid;
    assert.equal((await api(path,admin,'PUT',{title:'Lịch trình cũ'})).status,200);
    assert.equal((await api(path,other)).data.rating,null);
  } finally { db.close(); }
});

test('Express 4 chuyển lỗi đọc quyền bất đồng bộ đúng một lần',async t=>{
  const failure=new Error('Không đọc được quyền');
  t.mock.method(require('../backend/services/auth.service'),'validateSession',async()=>({
    user:{id:1,role:'admin'},authPortal:'admin'
  }));
  t.mock.method(require('../backend/services/rbac.service'),'getUserAccess',async()=>{throw failure;});
  const {requireAdmin,requirePermission,requireAnyPermission}=require('../backend/middleware/auth.middleware');
  for(const guard of [requireAdmin,requirePermission('support.manage'),requireAnyPermission(['support.manage'])]){
    const errors=[];
    await guard({headers:{authorization:'Bearer fixture'}},{},error=>errors.push(error));
    assert.deepEqual(errors,[failure]);
  }
  await require('../database/db').close();
});

test('Trang chủ • từng ảnh đúng cỡ, đúng liên kết tỉnh hoặc bí danh',async()=>{
  const album={};
  const fs=require('node:fs'), sharp=require('sharp');
  require('node:vm').runInNewContext(fs.readFileSync('public/js/pages/home-scenes.js','utf8'),
    {window:album,Image:class{dataset={};style={};}});
  const covered=new Set();
  for(const scene of album.TravelScenes.scenes) {
    assert.ok(!covered.has(scene.id));
    covered.add(scene.id);
    for(const size of scene.srcset.split(', ')) {
      const [src,w]=size.split(' ');
      const response=await fetch('http://127.0.0.1:'+process.env.PORT+src);
      assert.equal(response.status,200,src);
      assert.equal(response.headers.get('content-type'),'image/webp');
      const info=await sharp(Buffer.from(await response.arrayBuffer())).metadata();
      assert.equal(info.width+'w',w);
    }
    const target=new URL(scene.href,'http://localhost');
    assert.equal(target.pathname,'/explore.html');
    const query=target.searchParams.get('q');
    const hits=await api('/destinations?view=cards&search='+encodeURIComponent(query));
    const province=query==='Hà Giang'?'Tuyên Quang':query;
    assert.ok(hits.data.some(d=>d.name===province),scene.id+' → '+province);
    console.log(scene.name,'→',province);
  }
});
