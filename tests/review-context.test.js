'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { requireIsolation, api, member, adminSession } = require('./community-test-client');
const { openLocalDatabase } = require('../database/db');
const { migrateCommunity } = require('../database/migrate-community');
const { province, tripProvinces } = require('../backend/services/review-destinations');
requireIsolation();

let admin, owner, other, db;
before(async () => {
  db = openLocalDatabase(process.env.TRAVEL_TRIP_DB_PATH);
  owner = await member('Du khách An');
  other = await member('Du khách Bình');
  admin = await adminSession();
});
after(() => db.close());

const body = 'Giữa thung lũng, dòng sông xanh ngọc và con đường quanh co tạo nên khung cảnh tuyệt đẹp.';
const name = 'Hẻm vực Tu Sản và Sông Nho Quế';
const place = {destinationId:3, placeName:name,placeId:'poi:3:2',rating:4,title:name,content:body};
const page = async (id,featured=false,offset=0,limit=60) => {
  const result = await api(`/places/explore-posts?destinationId=${id}&offset=${offset}&limit=${limit}${featured?'&minRating=4':''}`,other);
  assert.equal(result.status,200,result.error);
  return result;
};
async function membership(id, provinceId, rating, isPlace = true) {
  for (const featured of [false,true]) {
    const rows = (await page(provinceId,featured)).data.filter(p => p.id === id);
    const expected = featured ? Number(isPlace && rating >= 4) : Number(rating >= 1);
    assert.equal(rows.length,expected,JSON.stringify({id,provinceId,rating,isPlace,featured}));
    if (rows.length) {
      assert.equal(rows[0].rating,rating);
      assert.equal(rows[0].destination_id,provinceId);
    }
  }
}
const approve = id => api('/admin/community/'+id+'/approve',admin,'PATCH',{approved:true});

test('Tuyến đi, điểm đến thật, quay về, nhiều tỉnh, sao, quyền sao chép và gửi lặp',async()=>{
  const bn = province('Bắc Ninh').destinationId;
  for (const [startingLocation,names,returnToOrigin,ids] of [
    ['Bắc Ninh',['Tuyên Quang'],false,[3]],
    ['Tuyên Quang',['Hà Nội'],true,[1]],
    ['Tuyên Quang',['Hà Nội'],false,[1]],
    ['Bắc Ninh',['Tuyên Quang','Hà Nội','Hà Nội'],true,[3,1]],
    ['Bắc Ninh',['Bắc Ninh','Hà Giang'],true,[bn,3]]
  ]) {
    const created = await api('/trips',owner,'POST',{title:'Thử tuyến',destination:names.join(' → '),startingLocation,
      destinations:names.map(name=>({name})),returnToOrigin,endingLocation:startingLocation,
      isAiGenerated:returnToOrigin,notes:'ghi chú bí mật',status:'completed',duration:3});
    assert.equal(created.status,201,created.error);
    const trip = created.data;
    const context = (await api('/trips/'+trip.id,owner)).data.reviewContext;
    assert.deepEqual(context.destinations.map(d=>d.id),ids);
    for (const rating of [3,4]) {
      const draft = {postType:'trip',category:'HER',tripId:trip.id,title:'Huế',destinations:['Huế'],destinationId:bn,
        content:body,rating,allowCopy:rating===4,expectedVersion:trip.version,requestId:randomUUID()};
      const first = await api('/community',owner,'POST',draft);
      assert.equal(first.status,201,first.error);
      const {id} = first.data;
      assert.deepEqual(first.data.destinationIds,ids);
      assert.equal((await api('/community',owner,'POST',draft)).data.id,id);
      await membership(id,ids[0],0,false);
      assert.equal((await approve(id)).status,200);
      for (const provinceId of [bn,3,1]) await membership(id,provinceId,ids.includes(provinceId)?rating:0,false);
      if (rating === 4) {
        const sec = await api('/places/explore-sections?destinationId='+ids[0]+'&limit=12',other);
        assert.equal(sec.data.featured.items.some(p => p.id === id),false,'Trip review must not appear in featured places');
      }
      const detail = (await api('/community/'+id,other)).data;
      assert.equal(detail.canClone,rating===4);
      assert.ok(!JSON.stringify(detail).includes('bí mật'));
      assert.equal(detail.galleryCount,1);
      assert.equal(detail.imageCount,0);
      assert.equal(detail.coverImage,(await db.get('SELECT image_url FROM destinations WHERE id=?',ids[0])).image_url);
      assert.equal((await api('/admin/reviews',admin)).data.filter(r=>r.community_post_id===id).length,1);
      assert.equal((await api('/admin/community-posts',admin)).data.some(r=>r.id===id),false);
      assert.equal((await api('/reviews',other)).data.filter(r=>r.community_post_id===id).length,1);
    }
  }
});

test('Địa điểm, ảnh, tháng, độ dài, danh tính, kiểm duyệt và đổi sao',async()=>{
  const send = changes => api('/reviews',owner,'POST',{...place,...changes});
  for (const rating of [undefined,0,6,'4abc',true]) assert.equal((await send({rating})).status,400);
  for (const n of [49,2001]) assert.equal((await send({content:'a'.repeat(n)})).status,400);
  for (const n of [50,2000]) assert.equal((await send({content:'a'.repeat(n),visitMonth:'2026-01'})).status,201);
  assert.equal((await send({destinationId:1})).status,400);
  assert.equal((await send({tripId:1})).status,400);
  const png = 'data:image/png;base64,' + require('node:fs').readFileSync('public/images/2027/da-lat-sm.webp').toString('base64');
  assert.equal((await send({images:[png]})).status,400);
  const images = await Promise.all(Array.from({length:10},async (_,i) => 'data:image/png;base64,'+
    (await require('sharp')({create:{width:2,height:2,channels:3,background:{r:i*20,g:50,b:150}}}).png().toBuffer()).toString('base64')));
  const requestId = randomUUID();
  const result = await send({images,visitMonth:'2026-04',requestId});
  assert.equal(result.status,201,result.error);
  const {communityPostId:id,coverImage,images:urls} = result.data;
  assert.equal((await send({images,visitMonth:'2026-04',requestId})).data.communityPostId,id);
  assert.match(coverImage,/nho-que/);
  assert.ok(result.data.cover.attribution && result.data.cover.license);
  assert.equal(urls.length,10);
  assert.deepEqual(result.data.galleryImages,[coverImage,...urls]);
  const path = '/community/'+id;
  assert.equal((await api(path,other)).status,404);
  assert.equal((await api('/reviews',other,'POST',{...place,images:[urls[0]]})).status,400);
  assert.equal((await api('/reviews/'+result.data.id+'/helpful',other,'POST')).status,404);
  await approve(id);
  const mod = await api('/admin/community/'+id,admin);
  assert.deepEqual(mod.data.galleryImages,[coverImage,...urls]);
  await api(path+'/like',other,'POST');
  await api(path+'/comments',other,'POST',{content:'Cảm ơn bạn'});
  for (const rating of [5,3,4,1,3.99,4]) {
    assert.equal((await api(path,owner,'PUT',{rating})).status,200);
    await membership(id,3,rating);
    const row = (await page(3)).data.find(p=>p.id===id);
    assert.equal(row.likes,1);
    assert.equal(row.commentsCount,1);
    assert.equal(row.liked,true);
    assert.equal(row.visitMonth,'2026-04');
    assert.deepEqual(row.galleryImages,[coverImage,...urls]);
  }
  for (const action of ['hide','restore','remove','restore']) {
    const status = await api('/admin/community-posts/'+id+'/status',admin,'PATCH',{action,reason:'Kiểm tra'});
    assert.equal(status.status,200);
    const visible = action==='restore';
    await membership(id,3,visible?4:0);
    assert.equal((await api(path,other)).status,visible?200:404);
    assert.equal((await api('/reviews?destination_id=3',other)).data.some(p=>p.community_post_id===id),visible);
    assert.equal((await api('/community?post_type=review&search='+encodeURIComponent(name),other)).data.some(p=>p.id===id),visible);
  }
  assert.equal((await api(path,owner,'PUT',{images:[urls[1],urls[1],urls[0]]})).status,200);
  assert.deepEqual((await api(path,other)).data.galleryImages,[coverImage,urls[1],urls[0]]);
  assert.equal((await api(path,owner,'PUT',{images:[]})).status,200);
  assert.deepEqual((await api(path,other)).data.galleryImages,[coverImage]);
});

test('Chuyến mơ hồ cần xác nhận hợp lệ, chia sẻ 1 và 5 sao',async()=>{
  const {data:trip} = await api('/trips',owner,'POST',{title:'Đi chơi',destination:'Côn Sơn',status:'completed'});
  const {reviewContext} = (await api('/trips/'+trip.id,owner)).data;
  assert.equal(reviewContext.needsConfirmation,true);
  assert.ok(reviewContext.choices.length>1);
  const post = {tripId:trip.id,postType:'trip',title:'Chuyến đi',content:body,category:'HER',rating:5};
  assert.equal((await api('/community',owner,'POST',post)).status,400);
  assert.equal((await api('/community',owner,'POST',{...post,confirmDestinationId:3})).status,400);
  const confirmDestinationId = reviewContext.choices[0].id;
  for(const rating of [1,5]) {
    const result = await api('/community',owner,'POST',{...post,rating,confirmDestinationId});
    assert.equal(result.status,201,result.error);
    await approve(result.data.id);
    await membership(result.data.id,confirmDestinationId,rating,false);
  }
  const provinceOnlyReview = await api('/reviews',admin,'POST',{
    destinationId:1, rating:5, title:'Hà Nội bốn mùa',
    content:'Đánh giá tổng quan về trải nghiệm dạo phố tại thủ đô vào tiết trời mùa thu mát mẻ.'
  });
  assert.equal(provinceOnlyReview.status,201,provinceOnlyReview.error);
  const provPostId = provinceOnlyReview.data.communityPostId;
  assert.equal((await page(1,false)).data.some(p => p.id === provPostId),true);
  assert.equal((await page(1,true)).data.some(p => p.id === provPostId),false);
  const unratedTrip = await api('/community',admin,'POST',{
    postType:'trip', category:'ECO', destinations:['Hà Nội'],
    title:'Bắc Ninh → Hà Nội · Chia sẻ lịch trình',
    content:'Hành trình gợi ý di chuyển trong ngày từ Bắc Ninh sang Hà Nội.'
  });
  assert.equal(unratedTrip.status,201,unratedTrip.error);
  assert.equal((await page(1,false)).data.some(p => p.id === unratedTrip.data.id),true);
  assert.equal((await page(1,true)).data.some(p => p.id === unratedTrip.data.id),false);
});

test('Tạo từ Cộng đồng, một ảnh, trùng yêu cầu, sao sai và bài thường', async () => {
  const requestId = randomUUID();
  const photo = 'data:image/webp;base64,' + require('node:fs').readFileSync('public/images/2027/da-lat-sm.webp').toString('base64');
  const input = {...place,postType:'review',category:'RIV',destinations:['Tuyên Quang'],images:[photo],requestId};
  const post = await api('/community',owner,'POST',input);
  assert.equal(post.status,201,post.error);
  const {id} = post.data;
  assert.equal(post.data.galleryCount,2);
  assert.equal(post.data.imageCount,1);
  assert.equal((await api('/community',owner,'POST',input)).data.id,id);
  await approve(id);
  assert.deepEqual((await api('/community/'+id,other)).data.galleryImages,post.data.galleryImages);
  for (const rating of [undefined,6,-1]) {
    assert.equal((await api('/community',owner,'POST',{...input,rating})).status,400);
  }
  const blog = await api('/community',admin,'POST',{title:'Bài thường',category:'HER',content:body,postType:'blog'});
  assert.equal(blog.status,201);
  assert.equal((await api('/community/'+blog.data.id,admin,'PUT',{rating:4})).status,400);
  assert.equal((await api('/admin/reviews',admin)).data.some(r=>r.community_post_id===blog.data.id),false);
  const hidden = await api('/reviews',owner,'POST',{...place,images:Array(11).fill(photo)});
  assert.equal(hidden.status,400);
});

test('Dữ liệu cũ, địa điểm trùng tên, thứ tự thay đổi, bìa dự phòng và phân trang sau 60 bài',async()=>{
  assert.equal(province('Côn Sơn'),null);
  assert.equal(province('Huế',1),null);
  assert.equal(tripProvinces({destination:'Bắc Ninh',starting_location:'Bắc Ninh'}).destinations.length,0);
  for (const destinationId of [1,3]) {
    const {attractions} = await db.get('SELECT attractions FROM destinations WHERE id=?',destinationId);
    await db.run('UPDATE destinations SET attractions=? WHERE id=?',JSON.stringify([
      {name:'Bến xưa',image:'/images/ben-'+destinationId+'.jpg'}, {name:'Đồi vắng'}, ...JSON.parse(attractions).reverse()
    ]),destinationId);
    const lookup = async placeName => (await api('/reviews/cover?'+new URLSearchParams({destinationId,placeName}))).data.cover;
    assert.equal((await lookup('Bến xưa')).url,'/images/ben-'+destinationId+'.jpg');
    assert.equal((await lookup('Đồi vắng')).label,'Ảnh minh họa tỉnh/thành');
  }
  await db.run("UPDATE destinations SET banner_url='',image_url='' WHERE id=1");
  const fallback = await api('/reviews/cover?destinationId=1');
  assert.equal(fallback.data.cover.url,'/images/review-placeholder.svg');
  const old = await api('/reviews',admin,'POST',{...place,rating:5});
  assert.match(old.data.coverImage,/nho-que/);
  const trip = (await api('/trips',owner,'POST',{title:'Bài cũ',destination:'Hà Giang',startingLocation:'Bắc Ninh',status:'completed'})).data;
  const inserted = await db.run(`INSERT INTO community_trips(user_id,trip_id,post_type,title,content,destinations,rating,status,images_json,cover_image)
    VALUES(?,?,'trip','Bài cũ',?,'["Bắc Ninh"]',5,'published','["/uploads/second.png"]','/uploads/old.png')`,owner.id,trip.id,body);
  await migrateCommunity(db);
  await migrateCommunity(db);
  const legacy = (await api('/community/'+inserted.lastInsertRowid,other)).data;
  assert.equal(legacy.destinationId,3);
  assert.deepEqual(legacy.images,['/uploads/old.png','/uploads/second.png']);
  const postId = old.data.communityPostId;
  await db.run("UPDATE community_trips SET content=?,review_id=NULL,rating=NULL WHERE id=?", 'Tháng đi 09/2024\n\n'+body,postId);
  await migrateCommunity(db);
  const detail = (await api('/community/'+postId,admin)).data;
  assert.equal(detail.visitMonth,'2024-09');
  assert.equal(detail.content,body);
  assert.equal(detail.rating,5);
  assert.equal(detail.reviewId,old.data.id);
  assert.equal((await api('/community/'+postId,admin,'PUT',{content:body+'!'})).status,200);
  const updated = (await api('/community/'+postId,admin)).data;
  assert.equal(updated.visitMonth,'2024-09');
  assert.equal(updated.content,body+'!');
  assert.equal((await api('/admin/reviews',admin)).data.filter(r=>r.community_post_id===postId).length,1);
  const count = (await page(3)).total;
  const high = (await page(3,true)).total;
  await db.run(`WITH RECURSIVE seq(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM seq WHERE i<65)
    INSERT INTO community_trips(user_id,title,destinations,destination_id,post_type,status)
    SELECT ?,'Kinh nghiệm '||i,'["Tuyên Quang"]',3,'blog','published' FROM seq`,owner.id);
  const first = await page(3);
  assert.equal(first.total,count+65);
  assert.equal(first.data.length,60);
  assert.ok(first.data.every(p=>p.rating===null));
  assert.equal((await page(3,true)).total,high);
  for (const result of [await page(3,true),await page(3,false,60)])
    assert.ok(result.data.some(p=>p.id===old.data.communityPostId));
});
