'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const { requireIsolation, api, member, adminSession } = require('./community-test-client');
const base = 'http://127.0.0.1:' + process.env.PORT;

test('Migration hồ sơ chạy hai lần và giữ nguyên dữ liệu tài khoản cũ', async () => {
  requireIsolation();
  const { dirname, join } = require('node:path');
  const { openLocalDatabase } = require('../database/db');
  const migrate = require('../database/migrate-profile-2027');
  const db = openLocalDatabase(join(dirname(process.env.TRAVEL_TRIP_DB_PATH),'profile-upgrade.db'));
  try {
    await db.exec("CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, avatar TEXT, bio TEXT); INSERT INTO users VALUES (12,'Hạ','H','Núi rừng');");
    await migrate(db);
    await migrate(db);
    const user = await db.get('SELECT * FROM users WHERE id=12');
    assert.equal(user.name,'Hạ');
    assert.equal(user.avatar,'H');
    assert.equal(user.bio,'Núi rừng');
    assert.equal(user.display_name,null);
    assert.equal(user.profile_public,0);
    assert.equal(user.cover_position,50);
  } finally {
    db.close();
  }
});

test('Hồ sơ cá nhân chỉ có thể chỉnh sửa bởi chủ sở hữu, hồ sơ công khai chỉ gồm các trường cho phép',async () => {
  requireIsolation();
  const owner = await member('Chủ hồ sơ');
  const other = await member('Khách');
  const route = '/auth/profiles/' + owner.id;
  assert.equal((await api('/auth/profile')).status,401);
  assert.equal((await api(route,other)).status,404);
  const staleTab = await fetch(base+'/api/auth/profile',{
    method:'PUT',
    headers:{'Content-Type':'application/json','X-Profile-Owner':String(other.id),Authorization:'Bearer '+owner.token},
    body:JSON.stringify({name:'Tài khoản khác'})
  });
  assert.equal(staleTab.status,409);
  assert.equal((await api('/auth/profile',owner)).data.name,owner.name);
  const payload = {
    id:other.id, role:'admin', email:other.email, avatar:'/unexpected', cover_image:'/unexpected',
    name:'Tên đầy đủ', display_name:'Đường xa', bio:'Yêu thiên nhiên', phone:'0901234567', gender:'Khác',
    birth_date:'1990-01-12', city:'Hà Nội', address:'Địa chỉ riêng', interests:['Biển','Đi bộ'],
    favorite_destinations:'Đà Lạt', travel_style:'Tự túc'
  };
  const saved = await api('/auth/profile',owner,'PUT',payload);
  assert.equal(saved.status,200);
  for(const key of ['name','display_name','bio','phone','gender','birth_date','city','address','interests','favorite_destinations','travel_style'])
    assert.deepEqual(saved.data[key],payload[key]);
  assert.equal(saved.data.email,owner.email);
  assert.equal(saved.data.role,'user');
  assert.equal(saved.data.avatar,null);
  assert.equal(saved.data.cover_image,null);
  assert.equal((await api('/auth/profile',other)).data.name,other.name);
  assert.equal((await api('/auth/me',owner)).data.name,payload.display_name);
  assert.equal((await api('/auth/profile',owner,'PUT',{birth_date:'2024-02-30'})).status,400);
  assert.equal((await api('/auth/profile',owner,'PUT',{profile_public:'false'})).status,400);
  assert.equal((await api('/auth/profile',owner,'PUT',{profile_public:true})).status,200);
  const publicInfo = await api(route);
  assert.deepEqual(Object.keys(publicInfo.data).sort(),['id','name','avatar','cover_image','cover_position','bio','interests','travel_style'].sort());
  assert.equal(publicInfo.data.name,payload.display_name);
  assert.equal((await api('/auth/profile',owner,'PUT',{profile_public:false})).status,200);
  assert.equal((await api(route)).status,404);
});

test('Ảnh bìa riêng tư, cắt ảnh, WebP không EXIF, chặn sai định dạng và tải lên quá giới hạn, đổi và gỡ ảnh',async () => {
  requireIsolation();
  const owner = await member('Tài khoản ảnh');
  const other = await member('Tài khoản khác');
  const file = await sharp({create:{width:520,height:310,channels:3,background:'#0b321d'}}).withMetadata({orientation:6}).jpeg().toBuffer();
  const image = 'data:image/jpeg;base64,' + file.toString('base64');
  const payload = {image,crop:{x:48,y:18,zoom:1.5},position:38};
  const read = (path,who) => fetch(base+path,{headers:who?{Authorization:'Bearer '+who.token}:{}});
  for(const kind of ['avatar','cover']) {
    const route = '/auth/profile/'+kind;
    const prop = kind==='avatar'?'avatar':'cover_image';
    assert.equal((await api(route,null,'PUT',payload)).status,401);
    const first = await api(route,owner,'PUT',payload);
    assert.equal(first.status,200);
    const path = first.data[prop];
    assert.match(path,/^\/api\/auth\/photos\/[\da-f-]+\.webp$/);
    assert.equal((await read(path,other)).status,kind==='avatar'?200:404);
    const res = await read(path,owner);
    assert.match(res.headers.get('cache-control'),/no-store/);
    assert.equal(res.status,200);
    const metadata = await sharp(Buffer.from(await res.arrayBuffer())).metadata();
    assert.equal(metadata.exif,undefined);
    assert.equal(metadata.format,'webp');
    assert.deepEqual([metadata.width,metadata.height],kind==='avatar'?[512,512]:[1920,640]);
    if (kind==='cover') {
      assert.equal(first.data.cover_position,38);
      await api('/auth/profile',owner,'PUT',{profile_public:true});
      assert.equal((await read(path)).status,200);
      await api('/auth/profile',owner,'PUT',{profile_public:false});
      assert.equal((await read(path)).status,404);
    } else {
      const users = await api('/admin/users',await adminSession());
      assert.equal(users.data.find(u=>u.id===owner.id).avatar,path);
    }
    for(const invalid of ['data:image/svg+xml;base64,PHN2Zy8+','data:image/png;base64,AAAA',image.replace('jpeg','webp')])
      assert.equal((await api(route,owner,'PUT',{image:invalid})).status,400);
    assert.equal((await api(route,owner,'PUT',{image:'data:image/png;base64,'+'A'.repeat(7_000_000)})).status,413);
    assert.equal((await api(route,owner,'PUT',{image,crop:{x:101,y:50,zoom:1}})).status,400);
    await api(route,other,'DELETE',{id:owner.id});
    assert.equal((await api('/auth/profile',owner)).data[prop],path);
    const next = await api(route,owner,'PUT',payload);
    assert.notEqual(next.data[prop],path);
    assert.equal((await read(path,owner)).status,404);
    const removed = await api(route,owner,'DELETE');
    assert.equal(removed.data[prop],null);
    assert.equal((await read(next.data[prop],owner)).status,404);
  }
});

test('Tên và ảnh đại diện trên bài đã duyệt, đánh giá, bình luận và danh sách đã lưu',async () => {
  requireIsolation();
  const owner = await member('Tác giả thử nghiệm');
  const reader = await member('Người đọc');
  const admin = await adminSession();
  const review = await api('/reviews',owner,'POST',{
    destinationId:1, title:'Dạo phố', rating:4, content:'Lối đi ven hồ, buổi chiều mát mẻ, phù hợp cho một chuyến đi ngắn.'
  });
  assert.equal(review.status,201);
  const post = review.data.communityPostId;
  assert.equal((await api('/admin/community/'+post+'/approve',admin,'PATCH',{approved:true})).status,200);
  const comments = '/community/'+post+'/comments';
  assert.equal((await api(comments,owner,'POST',{content:'Cảm ơn bạn đã đọc bài.'})).status,201);
  assert.equal((await api('/community/'+post+'/save',reader,'POST')).saved,true);
  assert.ok(!(await api('/community?saved=1',owner)).data.some(item => item.id===post));
  assert.equal((await api('/auth/profile',owner,'PUT',{display_name:'Nắng'})).status,200);
  const source = await sharp({create:{width:100,height:100,channels:3,background:'#825333'}}).png().toBuffer();
  const photo = await api('/auth/profile/avatar',owner,'PUT',{image:'data:image/png;base64,'+source.toString('base64')});
  assert.equal(photo.status,200);
  const avatar = photo.data.avatar;
  const saved = (await api('/community?saved=1',reader)).data.find(item=>item.id===post);
  assert.equal(saved.saved,true);
  const comment = (await api(comments,reader)).data[0];
  const place = (await api('/places/explore-posts?destinationId=1',reader)).data.find(item=>item.id===post);
  for (const item of [saved,comment,place]) {
    assert.equal(item.userAvatar,avatar);
    assert.equal(item.userName,'Nắng');
  }
  const result = (await api('/reviews?destination_id=1',reader)).data.find(item=>item.id===review.data.id);
  assert.equal(result.user_avatar,avatar);
  assert.equal(result.user_name,'Nắng');
  assert.equal((await api('/auth/profiles/'+owner.id,reader)).status,404);
});
