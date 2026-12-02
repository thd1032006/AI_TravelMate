'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createTravelAssistant}=require('../backend/services/travel-assistant.service');
const {parseForecastDates}=require('../api/services/travel-weather');
const hanoi={id:'dest:1',name:'Hà Nội',timezone:'Asia/Ho_Chi_Minh',latitude:21,longitude:105.8};
const ninhBinh={id:'dest:2',name:'Ninh Bình',timezone:hanoi.timezone,latitude:20.25,longitude:105.97};
const trip={destination:hanoi.name,duration:2,days:[{day:1},{day:2}]};
const rainQuestion='Hà Nội chuẩn bị mưa rồi thì nên đổi du lịch chỗ khác k?';
function simulate(turn,forecast='light') {
  const calls=[],inputs=[];
  const engine=createTravelAssistant({
    provider:{generateJson:async({input})=>{inputs.push(input);return typeof turn==='function'?turn(input):turn;}},
    travelData:{
      lookupLocation:()=>({status:'not_found'}),
      catalog:()=>({destinations:[hanoi,ninhBinh]}),
      resolveLocation:q=>({place:/ninh b[iì]nh/i.test(q)?ninhBinh:hanoi}),
      getRecommendations:({place})=>({places:[{id:place.id,name:place.name,reason:'Danh mục kiểm thử'}]}),
      parseForecastDates:(q,tz)=>parseForecastDates(q,tz,new Date('2026-12-01T19:00:00Z')),
      getForecast:async(place,dates)=>{
        calls.push({tool:'forecast',place:place.name,dates});
        if(forecast==='timeout')throw Error('timeout');
        if(forecast==='range')return {place,status:'out_of_range',message:'Ngoài phạm vi dự báo',days:[]};
        return {place,status:'ok',days:(forecast==='heavy'?['2026-12-05','2026-12-06']:[dates.startDate || '2026-12-02']).map(date=>({date,description:forecast==='light'?'Mưa nhẹ':'Mưa to',rainProbability:70,precipitationHours:forecast==='heavy'?12:1}))};
      }
    },
    itinerary:{generate:async()=>{calls.push({tool:'generate'});return trip;},revise:async(target)=>{calls.push({tool:'revise',target});return {...trip,revision:{...target,after:[]}};}}
  });
  return {chat:(input)=>engine.chat(input),calls,inputs};
}
test('A/G · Tư vấn sau khi vừa chỉnh lịch, kể cả khi mô hình phân loại nhầm',async()=>{
  for(const q of [rainQuestion,'ha noi sap mua thi co dang di ko','Trời sắp mưa rồi, đi Hà Nội có ổn không, có nên đổi chỗ đc k?']){
    const s=simulate({intent:'revise',reply:'Mình sẽ chỉnh lịch.'});
    const before=JSON.stringify(trip);
    const result=await s.chat({message:q,history:[{role:'assistant',content:'Đề xuất đổi sáng ngày 2.'}],draft:trip,context:{pendingPlan:true}});
    assert.equal(result.intent,'advice');assert.deepEqual(result.actions,[]);assert.ok(!result.draft);
    assert.match(result.reply,/giữ chuyến đi/);assert.match(result.reply,/đổi ngày/);assert.match(result.reply,/ngày nào/);
    assert.deepEqual(s.calls.map(c=>c.tool),['forecast']);assert.equal(JSON.stringify(trip),before);
  }
});
test('B · Mai ở Hà Nội, sau đó tư vấn hoạt động chiều mai, giữ ngày địa phương',async()=>{
  const s=simulate(input=>input.message.includes('Hồ Tây')?{intent:'advice',reply:'Nếu mưa nhẹ, có thể đi Hồ Tây chiều mai khi tạnh, ghé quán trong nhà khi có mưa.'}:{intent:'forecast',reply:'Dự báo.'});
  const first=await s.chat({message:'Mai Hà Nội có mưa không?'});
  const next=await s.chat({message:'thế có nên đi Hồ Tây chiều mai ko?',context:first.context});
  assert.equal(s.calls[0].dates.startDate,'2026-12-03');assert.equal(s.calls[1].dates.startDate,'2026-12-03');
  assert.match(next.reply,/Hồ Tây/);assert.equal(next.weather.place.name,'Hà Nội');assert.ok(!next.draft);
});
test('C · So sánh có dữ liệu của hai nơi, sở thích thiên nhiên và cuối tuần',async()=>{
  const s=simulate({intent:'compare',choiceName:'Ninh Bình',choiceReason:'có thể ngắm núi và sông',option1:'Có thể kết hợp bảo tàng với đi dạo ven hồ.',option2:'Hợp với đi thuyền và ngắm núi.',preferences:{mustVisit:['Ba Vì']},reply:'So sánh hai nơi.'});
  const answer=await s.chat({message:'Hà Nội với Ninh Bình, cuối tuần nên đi đâu nếu thích thiên nhiên?'});
  assert.equal(answer.intent,'compare');assert.deepEqual(s.inputs[0].candidates.map(p=>p.name),['Hà Nội','Ninh Bình']);
  assert.deepEqual(answer.context.preferences.interests,['thiên nhiên']);assert.equal(answer.context.preferences.startDate,'2026-12-05');
  assert.match(answer.reply,/^Mình chọn Ninh Bình vì/);assert.equal(answer.context.preferences.mustVisit,undefined);assert.deepEqual(s.calls,[]);
  assert.match(answer.reply,/Hà Nội: .*bảo tàng/);assert.match(answer.reply,/Ninh Bình: .*đi thuyền/);
});
test('D · Tổng chi phí cho hai người, nơi xuất phát và một phương án thay thế',async()=>{
  const s=simulate({intent:'recommend',reply:'Có thể chọn một điểm gần Hà Nội và dành một phần ngân sách cho di chuyển.'});
  const first=await s.chat({message:'Mình có 2 triệu, đi 2 người từ Hà Nội thì nên đi đâu gần?'});
  const next=await s.chat({message:'có một chỗ nào yên tĩnh hơn k?',context:first.context});
  const {budget,budgetUnit,startingLocation,participants}=s.inputs.at(-1).preferences;
  assert.deepEqual([budget,budgetUnit,startingLocation,participants],[2000000,'total','Hà Nội',2]);
  assert.ok(next.places.length<=1);assert.deepEqual(next.actions,[]);
});
test('E · Chỉ lập khi được yêu cầu và chỉ đổi đúng buổi, ngày',async()=>{
  const s=simulate({intent:'reply',reply:'Chào bạn.'});
  const plan=await s.chat({message:'Lập lịch Hà Nội 2 ngày cho mình'});
  assert.ok(plan.draft); const revision=await s.chat({message:'đổi sáng ngày 2 sang hoạt động trong nhà',draft:plan.draft,context:plan.context});
  assert.equal(revision.draft.revision.day,2);assert.equal(revision.draft.revision.period,'morning');
  assert.deepEqual(s.calls.map(c=>c.tool),['generate','revise']);
});
test('F · Timeout, ngoài tầm, mưa nhiều ngày và chuyển nơi ở lượt sau',async()=>{
  for(const fixture of ['timeout','range','heavy']){
    const s=simulate(({message})=>message.includes('Ninh Bình')?{intent:'recommend',reply:'Có thể tham quan ở Ninh Bình.'}:{intent:'forecast',reply:'Dự báo.'},fixture);
    const first=await s.chat({message:'Cuối tuần này trời mưa thì có nên đổi ngày đi Hà Nội không?',draft:trip});
    assert.ok(!first.draft);assert.match(first.reply,/Nếu/);assert.doesNotMatch(first.reply,/mưa cả ngày/);
    if(fixture!=='heavy')assert.equal(first.weather.days.length,0);
    else {assert.equal(first.weather.days.length,2);assert.match(first.reply,/12 giờ/);}
    const next=await s.chat({message:'Ninh Bình có gì hay?',context:first.context});
    assert.equal(next.weather,null);assert.equal(next.place.name,'Ninh Bình');
  }
});

test('B/F · Lỗi dự báo Hồ Tây vẫn giữ hoạt động, thành phố và ngày',async()=>{
  const s=simulate({intent:'advice',reply:'Hãy cân nhắc thời tiết.',placeName:'Hồ Tây'},'timeout');
  const answer=await s.chat({message:'thế có nên đi Hồ Tây chiều mai ko?',context:{lastIntent:'forecast',destination:'Hà Nội',placeId:'dest:1'}});
  assert.equal(answer.place.name,'Hà Nội');assert.match(answer.reply,/đi Hồ Tây chiều mai/);
  assert.match(answer.reply,/Chưa xác minh/);assert.doesNotMatch(answer.reply,/định đi ngày nào/);
  assert.equal(s.calls[0].dates.startDate,'2026-12-03');assert.equal(answer.weather.status,'unavailable');
});
