'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const {requireIsolation,api,member,adminSession}=require('./community-test-client');
const {openLocalDatabase}=require('../database/db');
const S=require('../public/js/manual-schedule');
const M=require('../public/js/planner-model');
const {VIETNAM_AIRPORTS_22}=require('../backend/services/airports.service');
requireIsolation();
const a={id:'a',type:'other',manualActivity:true,title:'Bảo tàng',destination_name:'Huế',attachLocation:true,
  lat:16.41,lng:107.61,address:'1 Lê Lợi',start_time:'08:00',end_time:'10:00'};
const b={...a,id:'b',title:'Quán ăn',type:'food',lat:16.43,start_time:'10:20',end_time:'11:30'};
const flight={id:'f',title:'Đà Nẵng → Nội Bài',type:'other',isIntercityTransit:true,transportMode:'plane',
  departureTerminal:VIETNAM_AIRPORTS_22.find(x=>x.iata==='DAD'),arrivalTerminal:VIETNAM_AIRPORTS_22.find(x=>x.iata==='HAN'),
  start_time:'08:00',end_time:'10:00'};
const route=duration=>({status:'ok',distance:7000,duration});
const trip={manualSchedule:true,title:'Chuyến đi',destination:'Huế',destinations:[{name:'Huế'}],startingLocation:'Hà Nội',
  startDate:'2030-06-10',endDate:'2030-06-10',duration:1,intraCityTransportMode:'car',days:[{activities:[a,b]}]};

test('Đề xuất AI dùng đúng loại, tỉnh và giờ, không ghim chặng liên tỉnh',async()=>{
  const user=await member('Người dùng trợ lý');
  const days=M.manualDays([{destinations:['Huế'],activities:[
    {place:'Hà Nội → Huế',type:'transport',isIntercityTransit:true,transportMode:'plane',lat:21,lng:105,time:'07:00 - 09:00',
      departureTerminal:{name:'Nội Bài',lat:21.2,lng:105.8}},
    {place:'Điểm đề xuất',type:'culture',latitude:16.45,longitude:107.61,time:'10:00 – 11:00'},
    {place:'Ăn trưa tự chọn',type:'meal',time:'11:30',unverifiedVenue:true},
    {place:'Nhận phòng',type:'stay',time:'14:30 - 15:00'},
    {place:'Di chuyển nội thành',type:'di_chuyen',time:'16:00 - 16:30'}
  ]}],trip);
  const rows=days[0].activities;
  assert.deepEqual(rows.map(a=>a.type),['other','sightseeing','food','accommodation','other']);
  assert.deepEqual(rows.map(S.activityError),['','','','','']);
  assert.deepEqual(rows.map(S.point),[null,[16.45,107.61],null,null,null]);
  assert.equal(rows[0].intercityFrom,'Nội Bài');
  assert.ok(!rows[0].departureTerminal);
  const saved=await api('/trips',user,'POST',{...trip,days});
  assert.equal(saved.status,201,saved.error);
  const loaded=(await api('/trips/'+saved.data.id,user)).data;
  assert.equal(loaded.days[0].activities[1].destination_name,'Huế');
  assert.equal(loaded.days[0].activities[1].incomingRoute.scheduled,true);
  const provinces=['Thanh Hóa','Nghệ An','Hà Tĩnh','Khánh Hòa'];
  for(const [i,p] of provinces.slice(1).entries()) {
    const origin={...a,destination_name:provinces[i]},dest={...b,destination_name:p};
    assert.ok(S.pair(origin,dest,'car').missing);
    for(const mode of Object.keys(S.intercity)){
      const leg={...flight,transportMode:mode};
      assert.ok(!S.localPair(origin,leg) && !S.localPair(leg,dest));
    }
  }
});

test('Trợ lý trong lịch thủ công trả bản nháp có thể lưu qua API',async()=>{
  const user=await member('Người dùng bản nháp');
  const draft={...trip,destination:'Đà Nẵng',destinations:[{name:'Đà Nẵng'}],duration:3,
    endDate:'2030-06-12',days:[1,2,3].map(day=>({id:'d'+day,day,activities:[]}))};
  const reply=await api('/chat',user,'POST',{role:'planner',surface:'planner_inline',draft,
    message:'Tạo lịch đi từ Hà Nội đến Đà Nẵng 3 ngày 2 đêm cho 2 người'});
  assert.equal(reply.status,200,reply.error);
  assert.ok(reply.data.draft?.days?.length,reply.data.reply);
  const days=reply.data.draft.days;
  const rows=days.flatMap(d=>d.activities);
  assert.ok(rows.length && rows.every(a=>a.manualActivity && S.types.includes(a.type)));
  assert.ok(rows.some(a=>S.point(a)));
  const saved=await api('/trips',user,'POST',{...draft,days});
  assert.equal(saved.status,201,saved.error);
});

test('Đóng góp đúng danh mục, dùng lại trong AI, review, quản trị và chống trùng',async()=>{
  const user=await member('Người đóng góp'),admin=await adminSession();
  const post=data=>api('/places/contribute',user,'POST',data);
  const place={type:'sightseeing',name:'Bảo tàng Vườn Mưa',destination_name:'Huế',address:'25 Lê Lợi, Huế',
    lat:16.46671,lng:107.59442,tourismType:'HER',notes:'Riêng tư'};
  assert.equal((await api('/places/contribute',null,'POST',place)).status,401);
  for(const patch of [{type:'other'},{tourismType:''},{lat:200},{address:''},{image:'/uploads/unknown.png'},
    {name:'<b>Thử</b>'}]) assert.equal((await post({...place,...patch})).status,400);
  const search=async item=>(await api('/places/search?'+new URLSearchParams({
    q:item.name,activityType:item.type,destination:'Huế',scope:'day'
  }))).data;
  assert.equal((await search(place)).length,0);
  const results=await Promise.all([post(place),post(place)]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,201],JSON.stringify(results));
  const id=results[0].data.placeId;
  assert.equal(id,results[1].data.placeId);
  const [found]=await search(place);
  assert.equal(found.place_id,id);
  assert.deepEqual(S.point(found),S.point(place));
  assert.deepEqual(found.tourism_types,['HER']);
  assert.equal(found.image_url,null);
  assert.ok(!JSON.stringify(found).includes(place.notes));
  const food={...place,type:'food',name:'Quán Mưa Tháng Sáu',tourismType:null};
  const stay={...food,type:'accommodation',name:'Nhà Vườn Bên Sông'};
  for(const item of [food,stay]) {
    const saved=await post(item);
    assert.equal(saved.status,201,saved.error);
    assert.equal((await search(item))[0].place_id,saved.data.placeId);
  }
  const destId=found.destination_id;
  const venues=(await api('/culinary/venues?destinationId='+destId)).data;
  assert.ok(venues.some(v=>v.name===food.name));
  const detail=(await api('/destinations/'+destId)).data;
  assert.deepEqual(detail.candidatePlaces.find(p=>p.place_id===id).tourismTypes,['HER']);
  const notices=(await api('/notifications?channel=admin',admin)).data.filter(n=>n.message===place.name+' đã được thêm vào Huế.');
  assert.equal(notices.length,1);
  assert.ok(notices[0].link_url.includes(encodeURIComponent(id)+'#tab-attractions'));
  const review=await api('/reviews',user,'POST',{destinationId:destId,destination:'Huế',placeId:id,placeName:place.name,
    rating:5,title:'Vườn Mưa',content:'Một không gian yên tĩnh để tìm hiểu lịch sử và văn hóa Huế.',requestId:randomUUID()});
  assert.equal(review.status,201,review.error);
  const image='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  const upload=await api('/upload',user,'POST',{image});
  assert.equal(upload.status,200);
  const photoPlace={...place,name:'Phòng tranh Vườn Mưa',image:upload.url};
  assert.equal((await api('/places/contribute',await member('Khách xem ảnh'),'POST',photoPlace)).status,400);
  assert.equal((await post({...photoPlace,image:[upload.url]})).status,400);
  assert.equal((await post(photoPlace)).status,201);
  assert.equal((await search(photoPlace))[0].image_url,upload.url);
  const db=openLocalDatabase(process.env.TRAVEL_TRIP_DB_PATH);
  try {
    const {resolvePlannerDraft}=require('../api/routes/places.db');
    const proposal=await resolvePlannerDraft(db,{days:[{activities:[place,food,stay].map((p,i)=>({
      place:p.name,type:'sightseeing',time:(10+i*2)+':00',showOnMap:false
    }))}]},trip);
    assert.deepEqual(proposal.days[0].activities.map(a=>a.type),['sightseeing','food','accommodation']);
    assert.ok(proposal.days[0].activities.every(a=>a.placeId && S.point(a) && a.showOnMap));
    const pinned={...proposal.days[0].activities[0],placeId:null,lat:16.467};
    const followUp=await resolvePlannerDraft(db,{days:[{activities:[pinned]}]},trip);
    assert.equal(followUp.days[0].activities[0].lat,16.467);
    const save=await api('/trips',user,'POST',{...trip,...proposal});
    assert.equal(save.status,201,save.error);
  } finally { db.close(); }
  const renamed={name:'Bảo tàng Vườn Mưa Huế',address:'27 Lê Lợi, Huế',placeId:id,tourismTypes:['ECO']};
  const edit=await api('/admin/destinations/'+destId,admin,'PUT',{attractions:[...detail.attractions,renamed]});
  assert.equal(edit.status,200,edit.error);
  const [edited]=await search({...place,name:renamed.name});
  assert.equal(edited.place_id,id);
  assert.equal(edited.address,renamed.address);
  assert.deepEqual(edited.tourism_types,['ECO']);
  assert.deepEqual(S.point(edited),S.point(place));
});

test('Tính theo phút, làm tròn lên, hai sân bay và vượt ngày',()=>{
  assert.equal(S.evaluate(a,b,'car',route(1199.3)).earliest,'10:20');
  assert.equal(S.evaluate(a,b,'car',route(1200)).error,'');
  assert.match(S.evaluate(a,{...b,start_time:'10:19'},'car',route(1200)).error,/10:20/);
  assert.equal(S.pair(flight,b,'car').from.iata,'HAN');
  assert.equal(S.pair(a,flight,'car').to.iata,'DAD');
  assert.equal(S.evaluate(flight,b,'car',route(1800)).earliest,'10:30');
  for (const time of ['16:49','16:50']) {
    const state=S.evaluate({...a,end_time:'16:00'},{...flight,start_time:time},'car',route(3000));
    assert.equal(state.earliest,'16:50');
    assert.equal(!!state.error,time==='16:49');
  }
  assert.match(S.evaluate({...a,end_time:'23:52'},b,'car',route(1200)).error,/ngày sau/);
  assert.equal(S.evaluate(a,b,'car').pending,true);
});

test('Xóa và thay đổi vị trí, thứ tự hoặc phương tiện làm hết hiệu lực chuyển tiếp cũ',()=>{
  const list=[a,b,flight,{...a,id:'d'}];
  assert.deepEqual(S.remove(list,0).map(x=>x.start_time),['','','']);
  assert.deepEqual(S.remove(list,1).map(x=>x.start_time),['08:00','','08:00']);
  assert.deepEqual(S.remove(list,3),list.slice(0,-1));
  assert.deepEqual(S.remove([a],0),[]);
  const transfer={minutes:0,key:S.pair(a,b,'car').key};
  const day={activities:[a,{...b,transfer}]};
  assert.equal(S.reconcile([day],'foot')[0].activities[1].transfer,null);
  assert.equal(S.reconcile([{activities:[{...a,lat:10},day.activities[1]]}],'car')[0].activities[1].transfer,null);
  assert.equal(S.clearTime(flight).arrivalTerminal.iata,'HAN');
});

test('Máy chủ tính lại tuyến, kiểm tra cập nhật và đọc lại bản lưu',async()=>{
  const user=await member('Khách kiểm thử');
  for (const patch of [{startingLocation:''},{destinations:[]},{endDate:null},{intraCityTransportMode:'plane'}])
    assert.equal((await api('/trips',user,'POST',{...trip,...patch})).status,400);
  const forged={...b,start_time:'10:19',transfer:{minutes:0,key:S.pair(a,b,'car').key}};
  const bad=await api('/trips',user,'POST',{...trip,days:[{activities:[a,forged]}]});
  assert.match(bad.error,/10:20/);
  const created=await api('/trips',user,'POST',trip);
  assert.equal(created.status,201,created.error);
  const path='/trips/'+created.data.id;
  const saved=(await api(path,user)).data;
  assert.equal(saved.manualSchedule,true);
  assert.equal(saved.intraCityTransportMode,'car');
  assert.equal(saved.days[0].activities[1].address,b.address);
  assert.deepEqual(saved.days[0].activities[1].incomingRoute,
    {minutes:20,distance:7000,earliest:'10:20',manual:false,mode:'car'});
  const update=await api(path,user,'PUT',{manualSchedule:false,isAiGenerated:true,status:'upcoming',days:[{activities:[a,forged]}]});
  assert.equal(update.status,400);
  assert.equal((await api(path,user)).data.status,'planning');
  const old={title:'AI',destination:'Huế',isAiGenerated:true,days:[{activities:[{title:'Cũ',type:'specialty'}]}]};
  assert.equal((await api('/trips',user,'POST',old)).status,201);
  const rest={id:'rest',title:'Nghỉ',destination_name:'Huế',type:'other',start_time:'10:00',end_time:'11:00'};
  const flex={...trip,flexible:true,startDate:null,endDate:null,days:[{activities:[a,rest]}]};
  assert.equal((await api('/trips',user,'POST',flex)).status,400);
  rest.transfer={minutes:0,key:S.pair(a,rest,'car').key};
  const ok=await api('/trips',user,'POST',flex);
  assert.equal(ok.status,201,ok.error);
  assert.equal((await api('/trips/'+ok.data.id,user)).data.days[0].activities[1].transfer.minutes,0);
  const bike={...trip,intraCityTransportMode:'bike'};
  assert.equal((await api('/trips',user,'POST',bike)).status,400);
  const fallback={...b,transfer:{minutes:20,key:S.pair(a,b,'bike').key}};
  assert.equal((await api('/trips',user,'POST',{...bike,days:[{activities:[a,fallback]}]})).status,201);
});

test('Giao dịch chống trùng giữa trang, giữa tài khoản và theo bài gốc',async()=>{
  const owner=await member('Chủ bài'),other=await member('Khách khác'),admin=await adminSession();
  const content='Kinh nghiệm đi Huế trong một ngày cùng gia đình và tìm hiểu văn hóa địa phương.';
  const post={title:'Bài mới',content,category:'HER'};
  const retry={...post,content:content.toUpperCase().normalize('NFD').replaceAll(' ',' \r\n  '),title:'Khác',tags:['x']};
  const both=await Promise.all([api('/community',owner,'POST',post),api('/community',owner,'POST',retry)]);
  assert.deepEqual(both.map(r=>r.status).sort(),[201,409],JSON.stringify(both));
  const id=both.find(r=>r.status===201).data.id;
  assert.equal(both.find(r=>r.status===409).error,'Bạn đã chia sẻ nội dung này rồi.');
  assert.equal((await api('/community/'+id,owner,'PUT',post)).status,200);
  assert.equal((await api('/community',other,'POST',post)).status,201);
  const review={...post,rating:5,destination:'Huế',requestId:randomUUID()};
  const separate=await member('Người đánh giá');
  const created=await api('/reviews',separate,'POST',review);
  assert.equal(created.status,201,created.error);
  assert.equal((await api('/reviews',separate,'POST',review)).data.communityPostId,created.data.communityPostId);
  assert.equal((await api('/reviews',separate,'POST',{...review,requestId:randomUUID()})).status,409);
  assert.equal((await api('/community',separate,'POST',retry)).status,409);
  assert.equal((await api('/reviews',owner,'POST',review)).status,409);
  await api('/admin/community/'+id+'/approve',admin,'PATCH',{approved:true});
  assert.equal((await api('/community',owner,'POST',retry)).existingPostId,id);
  const share={...post,originalPostId:id,content:'Tôi chia sẻ lại.'};
  const shared=await api('/community',admin,'POST',share);
  assert.equal(shared.status,201,shared.error);
  assert.equal((await api('/community',admin,'POST',{...share,content:'Bài này khác.'})).status,409);
  assert.equal((await api('/community',owner,'POST',{...share,originalPostId:shared.data.id})).status,409);
  const db=openLocalDatabase(process.env.TRAVEL_TRIP_DB_PATH);
  try {
    assert.equal((await db.get('SELECT count(*) n FROM community_trips WHERE user_id=?',owner.id)).n,1);
    assert.equal((await db.get('SELECT count(*) n FROM reviews WHERE user_id=?',owner.id)).n,0);
  } finally {db.close();}
  const media={...post,content:'',images:['/images/a.jpg']};
  const second=await api('/community',owner,'POST',media);
  assert.equal(second.status,201);
  assert.equal((await api('/community/'+second.data.id,owner,'PUT',post)).status,409);
  assert.equal((await api('/community',owner,'POST',{...media,title:'Tên khác'})).status,409);
  assert.equal((await api('/community',owner,'POST',{...media,images:['/images/b.jpg']})).status,201);
});

test('Hai lần gửi cùng ảnh không tạo thêm ảnh, bài hoặc thông báo',async()=>{
  const user=await member('Tác giả ảnh');
  const image='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  const payload={title:'Chỉ có ảnh',category:'SEA',images:[image]};
  const db=openLocalDatabase(process.env.TRAVEL_TRIP_DB_PATH);
  try {
    const initial=await api('/community',user,'POST',payload);
    assert.equal(initial.status,201,initial.error);
    const counts=()=>db.get(`SELECT
      (SELECT count(*) FROM community_trips WHERE user_id=?) posts,
      (SELECT count(*) FROM uploaded_images WHERE user_id=?) images,
      (SELECT count(*) FROM notifications WHERE post_id=?) notices`,user.id,user.id,initial.data.id);
    const before=await counts();
    assert.equal(before.images,1);
    assert.ok(before.notices>0);
    const retry=await api('/community',user,'POST',{...payload,title:'Một tiêu đề mới'});
    assert.equal(retry.status,409,retry.error);
    assert.deepEqual(await counts(),before);
  } finally {db.close();}
});

test('Danh mục lọc đúng loại, không xem món ăn là quán có địa chỉ',async()=>{
  for (const activityType of ['food','sightseeing']) {
    const params=new URLSearchParams({activityType,destination:'Đà Nẵng',scope:'day'});
    const {data}=await api('/places/search?'+params);
    assert.ok(data.length);
    for (const p of data) {
      assert.match(p.destination_name,/Đà Nẵng/);
      assert.notEqual(p.entity_type,'specialty');
      assert.equal(['an_uong','ca_phe','restaurant'].includes(p.category),activityType==='food');
    }
  }
});
