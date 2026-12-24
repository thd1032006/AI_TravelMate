'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { openLocalDatabase } = require('../database/db');
const { migrateCommunity,preview } = require('../database/migrate-community');
const { requireIsolation,api,member,adminSession } = require('./community-test-client');
requireIsolation();

test('Bản sao đã dọn đúng fixture, migration chạy lại và tài khoản khoá giữ bài',async()=>{
  const db=openLocalDatabase(process.env.TRAVEL_TRIP_DB_PATH);
  try {
    assert.equal((await preview(db)).postCount,0);
    assert.deepEqual(await migrateCommunity(db),{posts:[],reports:[],postCount:0,reportCount:0});
    const a=await member('Tác giả'); const admin=await adminSession();
    const missingCat = await api('/community', a, 'POST', { title: 'Thiếu chủ đề', content: 'Kiểm tra Mục 4' });
    assert.equal(missingCat.status, 400);
    const created=(await api('/community',a,'POST',{title:'Hành trình thật',content:'Của người dùng',category:'HER'}));
    assert.equal(created.status,201);assert.equal(created.data.status,'pending');
    const post=created.data.id;
    assert.equal((await api('/community/'+post)).status,404,'Bài user chờ duyệt chưa hiển thị công khai');
    assert.ok((await api('/notifications?channel=admin',admin)).data.some(n=>n.kind==='pending_post' && n.post_id===post),'Admin nhận thông báo bài chờ phê duyệt');
    assert.equal((await api('/admin/community/'+post+'/approve',admin,'PATCH',{approved:true})).status,200);
    assert.ok((await api('/notifications',a)).data.some(n=>n.kind==='post_approved' && n.post_id===post),'User nhận thông báo khi được duyệt');
    await api('/admin/users/'+a.id+'/status',admin,'PATCH',{isActive:false});
    assert.equal((await api('/community/'+post)).status,200);
    await api('/admin/users/'+a.id+'/status',admin,'PATCH',{isActive:true});
    const login=(await api('/auth/user/login',null,'POST',{email:a.email,password:a.password})).user;
    assert.equal((await api('/auth/delete-account',login,'DELETE',{password:a.password})).status,200);
    for(const path of ['', '/comments']) assert.equal((await api('/community/'+post+path)).status,404);
    assert.ok(!(await api('/community?search='+encodeURIComponent('Hành trình thật'))).data.some(p=>p.id===post));
    assert.equal((await api('/auth/me',login)).status,401);
    assert.equal((await db.pragma('foreign_key_check')).length,0);
  } finally { db.close(); }
});
test('Nhánh trả lời, retry, cảm xúc đồng thời và quyền theo phiên',async()=>{
  const a=await member('An'),b=await member('Bình'),c=await member('Chi'),admin=await adminSession();
  const post=(await api('/community',a,'POST',{title:'Nhánh thảo luận',content:'Nội dung',category:'HER'})).data.id;
  const other=(await api('/community',b,'POST',{title:'Bài khác',category:'SEA'})).data.id;
  await api('/admin/community/'+post+'/approve',admin,'PATCH',{approved:true});
  await api('/admin/community/'+other+'/approve',admin,'PATCH',{approved:true});
  await api('/notifications/all/read',a,'PATCH');
  const comments='/community/'+post+'/comments';
  const first=(await api(comments,a,'POST',{content:'A hỏi',userId:b.id})).data;
  assert.equal(first.userId,a.id);
  const body={content:'B trả lời',parentId:first.id,requestKey:randomUUID()};
  const both=await Promise.all([api(comments,b,'POST',body),api(comments,b,'POST',body)]);
  assert.equal(both[0].data.id,both[1].data.id);
  assert.equal((await api('/community/'+other+'/comments',b,'POST',body)).status,404);
  assert.equal((await api('/community/'+other+'/comments/'+first.id,b,'DELETE')).status,404);
  assert.equal((await api(comments+'/'+first.id,b,'DELETE')).status,403);
  assert.equal((await api(comments+'/'+both[0].data.id,a,'DELETE')).status,403);
  assert.equal((await api(comments+'/'+both[0].data.id,await adminSession(),'DELETE')).status,403);
  assert.equal((await api(comments+'/'+first.id+'/hide',b,'PATCH',{hidden:true})).status,403);
  assert.equal((await api(comments+'/'+first.id+'/hide',a,'PATCH',{hidden:true})).status,400);
  const react=comments+'/'+first.id+'/reaction';
  for(const [who,kind] of [[b,'like'],[b,'love']])assert.equal((await api(react,who,'PUT',{kind,userId:a.id})).status,200);
  await Promise.all([api(react,b,'PUT',{kind:'love'}),api(react,c,'PUT',{kind:'thanks'})]);
  let rows=(await api(comments,b)).data; assert.equal(rows.length,2); assert.equal(rows[1].parentId,first.id);
  assert.equal(rows[0].myReaction,'love');assert.deepEqual(rows[0].reactions,{love:1,thanks:1});
  assert.equal((await api(react,b,'PUT',{kind:null})).status,200);
  assert.equal((await api(comments,b)).data[0].reactionCount,1);
  assert.equal((await api(comments+'/'+both[0].data.id+'/hide',a,'PATCH',{hidden:true})).status,200);
  assert.equal((await api(comments,c)).data.length,1);
  assert.equal((await api(comments)).data.length,1);
  const authorRows=(await api(comments,a)).data;
  assert.equal(authorRows.length,2);
  assert.equal(authorRows[1].isHidden,true);
  assert.equal((await api(comments+'/'+both[0].data.id+'/hide',a,'PATCH',{hidden:false})).status,200);
  assert.equal((await api(comments,c)).data.length,2);
  assert.equal((await api(comments+'/'+both[0].data.id,b,'DELETE')).status,200);
  assert.equal((await api(comments,c)).data.length,1);
  const inbox=await api('/notifications',a); assert.equal(inbox.unread,3);
  const id=inbox.data[0].id;
  assert.equal((await api('/notifications/'+id+'/read',b,'PATCH')).status,404);
  assert.equal((await api('/notifications/all/read',a,'PATCH')).status,200);
  assert.equal((await api('/notifications',a)).unread,0);
});
test('Nhiều báo cáo, một quyết định, lịch sử và kết quả đúng người',async()=>{
  const a=await member('Tác giả'),b=await member('Người B'),c=await member('Người C'),admin=await adminSession();
  const post=(await api('/community',a,'POST',{title:'Bài kiểm duyệt',category:'HER'})).data.id;
  await api('/admin/community/'+post+'/approve',admin,'PATCH',{approved:true});
  await api('/notifications/all/read',a,'PATCH');
  const p='/community/'+post, body={reason:'Spam',description:'Lặp lại',requestKey:randomUUID()};
  const [one,two]=await Promise.all([api(p+'/report',b,'POST',body),api(p+'/report',b,'POST',body)]);
  assert.equal(one.data.id,two.data.id);
  const another=(await api(p+'/report',c,'POST',{reason:'Sai thông tin'})).data.id;
  const handle=id=>'/admin/reports/'+id+'/resolve';
  assert.equal((await api(handle(one.data.id),b,'PATCH',{action:'dismiss'})).status,403);
  assert.equal((await api(handle(one.data.id),admin,'PATCH',{action:'dismiss'})).status,200);
  assert.equal((await api('/admin/reports',admin)).data.find(r=>r.id===another).status,'pending');
  assert.equal((await api(p)).status,200);
  const third=(await api(p+'/report',b,'POST',{reason:'Lý do khác'})).data.id;
  assert.equal((await api(handle(another),admin,'PATCH',{action:'delete'})).status,400);
  const otherAdmin=(await api('/auth/admin/login',null,'POST',{email:'second-'+process.env.TRAVEL_TEST_ADMIN,password:process.env.TRAVEL_TEST_PASSWORD})).user;
  const [del]=await Promise.all([admin,otherAdmin].map(who=>api(handle(another),who,'PATCH',{action:'delete',reason:'Quảng cáo trái phép'})));
  assert.equal(del.status,200);assert.equal((await api(handle(another),admin,'PATCH',{action:'dismiss'})).status,409);
  const reports=(await api('/admin/reports',admin)).data;
  for(const id of [another,third]){const r=reports.find(x=>x.id===id);assert.equal(r.decision,'delete');assert.ok(r.handled_at && r.handled_by && r.handling_reason);}
  const author=(await api('/notifications',a)).data;
  const unreadAuthor=author.filter(n=>!n.read_at);
  assert.equal(unreadAuthor.length,1);assert.match(unreadAuthor[0].message,/Quảng cáo trái phép/);assert.equal(unreadAuthor[0].level,'warning');assert.doesNotMatch(unreadAuthor[0].message,/Người B|Người C/);
  assert.equal(unreadAuthor[0].post_id,null);assert.equal((await api('/notifications',c)).data.length,1);
  for(const suffix of ['/like','/comments','/report','/clone'])assert.equal((await api(p+suffix,b,'POST',{content:'x',reason:'x'})).status,404);
  assert.equal((await api('/notifications/system',admin,'POST',{userId:a.id,message:'Cập nhật hệ thống'})).status,200);
  assert.equal((await api('/notifications',a)).data[0].kind,'system');
});
test('Migration dữ liệu cũ, bảo toàn bài gần giống và chạy seed hai lần',async ()=>{
  const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'traveltrip-seed-test-'));
  const filename=path.join(dir,'seed.db'), db=openLocalDatabase(filename);
  try {
    await db.exec(fs.readFileSync(path.join(__dirname,'../database/schema.sql'),'utf8'));
    const uid=(await db.run('INSERT INTO users(name,email,password) VALUES(?,?,?)', 'Fixture','demo@travelmate.vn','test')).lastInsertRowid;
    const title='Kinh nghiệm phượt Hà Giang mùa hoa tam giác mạch';
    const insert="INSERT INTO community_trips(user_id,title,content,destinations,post_type,category) VALUES(?,?,?,'[\"Hà Giang\"]','blog','mountain')";
    const id=(await db.run(insert, uid,title,'Chuyến đi 3 ngày 2 đêm rất đáng nhớ với khung cảnh núi đá vôi hùng vĩ...')).lastInsertRowid;
    const real=(await db.run(insert, uid,title,'Một chia sẻ khác, có người viết.')).lastInsertRowid;
    const rid=(await db.run("INSERT INTO content_reports(reporter_id,item_type,item_id,reason) VALUES(?,'trip',?,?)", uid,id,'Nghi vấn quảng cáo không phù hợp')).lastInsertRowid;
    const impact=(await preview(db));assert.deepEqual(impact.posts,[id]);assert.deepEqual(impact.reports,[rid]);assert.deepEqual(await migrateCommunity(db),impact);
    assert.equal((await migrateCommunity(db)).postCount,0);
    for(let i=0;i<2;i++)execFileSync(process.execPath,['database/seed.js'],{env:{...process.env,TRAVEL_TRIP_DB_PATH:filename},stdio:'pipe'});
    assert.deepEqual(await db.all('SELECT id FROM published_community'),[{id:real}]);
    assert.equal((await db.get('SELECT count(*) n FROM content_reports WHERE is_fixture=0')).n,0);
  }finally{db.close();await require('./release-sqlite')();fs.rmSync(dir,{recursive:true,force:true,maxRetries:5});}
});

test('Ảnh tải lên lưu trong SQLite và tự xoá khỏi database khi xoá hoặc thay đổi ảnh bài viết', async () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const pngBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  const author = await member('Chủ bài viết');
  const root = 'http://127.0.0.1:' + process.env.PORT;
  const db = openLocalDatabase(process.env.TRAVEL_TRIP_DB_PATH);

  try {
    const up1 = await api('/upload', author, 'POST', { image: pngBase64, filename: 'cover1.png' });
    assert.equal(up1.status, 200);
    assert.match(up1.url, /^\/uploads\/img_/);

    // Must be stored in SQLite uploaded_images, NOT on disk in public/uploads
    const diskPath = path.join(__dirname, '..', 'public', 'uploads', up1.filename);
    assert.equal(fs.existsSync(diskPath), false);
    const dbRow1 = await db.get('SELECT filename, mime_type, size_bytes, length(data) AS len FROM uploaded_images WHERE filename = ?', up1.filename);
    assert.ok(dbRow1, 'Ảnh phải được lưu trong bảng uploaded_images');
    assert.equal(dbRow1.mime_type, 'image/png');
    assert.ok(dbRow1.len > 0);

    // Served over HTTP from SQLite
    const served1 = await fetch(root + up1.url);
    assert.equal(served1.status, 200);
    assert.equal(served1.headers.get('content-type'), 'image/png');

    // Create post with cover image, then replace cover image -> old image deleted from DB
    const post1 = (await api('/community', author, 'POST', { title: 'Bài có ảnh bìa', content: 'Nội dung', category: 'HER', coverImage: up1.url })).data.id;
    const up2 = await api('/upload', author, 'POST', { image: pngBase64, filename: 'cover2.png' });
    assert.equal(up2.status, 200);

    const upd = await api('/community/' + post1, author, 'PUT', { coverImage: up2.url });
    assert.equal(upd.status, 200);
    assert.equal(await db.get('SELECT 1 FROM uploaded_images WHERE filename = ?', up1.filename), undefined);
    assert.equal((await fetch(root + up1.url)).status, 404);
    assert.ok(await db.get('SELECT 1 FROM uploaded_images WHERE filename = ?', up2.filename));

    // Delete post -> cover image up2 is automatically deleted from SQLite
    const del = await api('/community/' + post1, author, 'DELETE');
    assert.equal(del.status, 200);
    assert.equal(await db.get('SELECT 1 FROM uploaded_images WHERE filename = ?', up2.filename), undefined);
    assert.equal((await fetch(root + up2.url)).status, 404);

    // Shared image used by 2 active posts stays until the last post referencing it is deleted
    const up3 = await api('/upload', author, 'POST', { image: pngBase64, filename: 'shared.png' });
    const postA = (await api('/community', author, 'POST', { title: 'Bài A', content: 'A', category: 'HER', coverImage: up3.url })).data.id;
    const postB = (await api('/community', author, 'POST', { title: 'Bài B', content: 'B', category: 'SEA', coverImage: up3.url })).data.id;
    await api('/community/' + postA, author, 'DELETE');
    assert.ok(await db.get('SELECT 1 FROM uploaded_images WHERE filename = ?', up3.filename), 'Ảnh vẫn phải còn khi Bài B còn dùng');
    await api('/community/' + postB, author, 'DELETE');
    assert.equal(await db.get('SELECT 1 FROM uploaded_images WHERE filename = ?', up3.filename), undefined, 'Ảnh phải bị xoá sau khi Bài B cũng bị xoá');
  } finally {
    db.close();
  }
});

test('Quy trình review -> Explore/Cộng đồng, phê duyệt theo role, quan tâm gần đây và cảnh báo xoá bài', async () => {
  const u1 = await member('Khách một');
  const u2 = await member('Khách hai');
  const admin = await adminSession();
  const pngA = 'data:image/png;base64,' + Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64').toString('base64');
  const pngB = 'data:image/png;base64,' + Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64').toString('base64');

  // Trạng thái rỗng ban đầu không có bài viết giả ở Nổi bật / Quan tâm gần đây
  const initialSec = await api('/places/explore-sections?destinationId=1', u1);
  assert.equal(initialSec.status, 200);
  assert.equal(initialSec.data.featured.items.length, 0);
  assert.equal(initialSec.data.trending.items.length, 0);

  // Admin đăng review 5 sao với nhiều ảnh -> tự động duyệt, bìa địa điểm tách riêng
  const adminRev = await api('/reviews', admin, 'POST', {
    destinationId: 1,
    placeName: 'Văn Miếu Quốc Tử Giám',
    rating: 5,
    title: 'Văn Miếu cuối tuần rất yên bình',
    content: 'Không gian cổ kính và nhiều cây xanh, thích hợp để đi bộ vào buổi sáng.',
    images: [pngA, pngB]
  });
  assert.equal(adminRev.status, 201);
  assert.equal(adminRev.moderationStatus, 'published');
  assert.equal(adminRev.requiresApproval, false);
  assert.equal(adminRev.data.images.length, 2);
  assert.ok(adminRev.data.coverImage);
  assert.deepEqual(adminRev.data.galleryImages,[adminRev.data.coverImage,...adminRev.data.images]);

  const afterAdminSec = await api('/places/explore-sections?destinationId=1', u2);
  assert.ok(afterAdminSec.data.featured.items.some(p => p.id === adminRev.data.communityPostId), 'Bài 5 sao của Admin hiển thị ngay trong Nổi bật');
  assert.equal(afterAdminSec.data.trending.items.length, 0, 'Chưa tương tác nên Được quan tâm gần đây vẫn trống');

  const hnPosts = await api('/places/explore-posts?destinationId=1&minRating=4', u2);
  const adminExploreItem = hnPosts.data.find(p => p.id === adminRev.data.communityPostId);
  assert.ok(adminExploreItem);
  assert.equal(adminExploreItem.images.length, 2);
  assert.equal(adminExploreItem.coverImage, adminRev.data.coverImage);

  const commFeedU1 = await api('/community?post_type=review', u1);
  const matchedReview = commFeedU1.data.find(p => p.id === adminRev.data.communityPostId);
  assert.ok(matchedReview, 'Review hiển thị trong Cộng đồng dưới mục Đánh giá trải nghiệm');
  assert.equal(matchedReview.postType, 'review');
  assert.equal(matchedReview.rating, 5);
  assert.equal(matchedReview.images.length, 2);

  const allFeedU1 = await api('/community', u1);
  const matchedInAll = allFeedU1.data.find(p => p.id === adminRev.data.communityPostId);
  assert.ok(matchedInAll, 'Review đồng thời hiển thị trong Tất cả bài viết');

  // User thường đăng review 4 sao -> chờ phê duyệt, báo chuông Admin
  const userRev = await api('/reviews', u1, 'POST', {
    destinationId: 2,
    placeName: 'Thác Bản Giốc',
    rating: 4,
    title: 'Thác Bản Giốc mùa nước lớn',
    content: 'Cảnh quan hùng vĩ và mát mẻ, đường xuống thác thuận tiện cho cả gia đình.',
    images: [pngA]
  });
  assert.equal(userRev.status, 201);
  assert.equal(userRev.moderationStatus, 'pending');
  assert.equal(userRev.requiresApproval, true);

  const beforeApproveCb = await api('/places/explore-posts?destinationId=2&minRating=4', u2);
  assert.ok(!beforeApproveCb.data.some(p => p.id === userRev.data.communityPostId), 'Bài user chờ duyệt chưa được lộ trên Khám phá');
  const adminNotices = await api('/notifications?channel=admin', admin);
  assert.ok(adminNotices.data.some(n => n.kind === 'pending_post' && n.post_id === userRev.data.communityPostId), 'Admin nhận thông báo phê duyệt bài review của User');

  // Admin duyệt qua /admin/community/:id/approve -> báo User & hiển thị công khai + isMine
  const approved = await api(`/admin/community/${userRev.data.communityPostId}/approve`, admin, 'PATCH', { approved: true });
  assert.equal(approved.status, 200);
  assert.ok((await api('/notifications', u1)).data.some(n => n.kind === 'post_approved' && n.post_id === userRev.data.communityPostId), 'User nhận thông báo khi bài được duyệt');

  const cbU1 = await api('/places/explore-posts?destinationId=2&minRating=4', u1);
  const cbU2 = await api('/places/explore-posts?destinationId=2&minRating=4', u2);
  assert.equal(cbU1.data.find(p => p.id === userRev.data.communityPostId).isMine, true);
  assert.equal(cbU2.data.find(p => p.id === userRev.data.communityPostId).isMine, false);

  // User u2 thả cảm xúc + bình luận bài Hà Nội -> Được quan tâm gần đây chỉ hiện cho u2
  await api(`/community/${adminRev.data.communityPostId}/like`, u2, 'POST');
  await api(`/community/${adminRev.data.communityPostId}/comments`, u2, 'POST', { content: 'Địa điểm này đi sáng sớm rất đẹp!' });
  const trendingU2 = await api('/places/explore-sections', u2);
  const trendingU1 = await api('/places/explore-sections', u1);
  assert.ok(trendingU2.data.trending.items.some(p => p.id === adminRev.data.communityPostId), 'Quan tâm gần đây hiển thị tỉnh/bài u2 vừa tương tác');
  assert.equal(trendingU1.data.trending.items.length, 0, 'u1 chưa tương tác nên Quan tâm gần đây không hiện bài giả');

  // Admin xóa bài vi phạm qua /admin/community/:id -> tác giả nhận thông báo level: warning
  const delPost = await api(`/admin/community/${userRev.data.communityPostId}`, admin, 'DELETE', { reason: 'Vi phạm quy định cộng đồng' });
  assert.equal(delPost.status, 200);
  const u1Notices = (await api('/notifications', u1)).data;
  const warnNotice = u1Notices.find(n => n.kind === 'post_removed');
  assert.ok(warnNotice);
  assert.equal(warnNotice.level, 'warning');
  assert.match(warnNotice.message, /Vi phạm quy định cộng đồng/);
  assert.equal((await api('/reviews?destination_id=2')).data.some(r => r.id === userRev.data.id), false, 'Review liên kết bị xóa theo bài viết');
});
