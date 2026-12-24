'use strict';
// Run after catalog.py. No dotenv, outbound traffic, auth, posts or live providers.
const path = require('node:path'), fs = require('node:fs'), os = require('node:os');
const assert = require('node:assert/strict');
const express = require('express');
const {chromium} = require('playwright');
const root = fs.realpathSync(process.argv[2]), out = path.resolve(process.argv[3]);
assert.equal(path.dirname(root), fs.realpathSync(os.tmpdir()));
assert.match(path.basename(root), /^trip-audit-/);
const file = path.join(root, 'qa-'+Date.now()+'.db');
Object.assign(process.env,{TURSO_DATABASE_URL:'',TURSO_AUTH_TOKEN:'',TRAVEL_TRIP_DB_PATH:file,
  GOOGLE_PLACES_API_KEY:'',GEMINI_API_KEY:'',TRAVEL_TRIP_TEST_MOCK:'1'});
const dbm = require('../../database/db');
const nativeFetch = global.fetch;
global.fetch = async (url,...args)=>{
  if(new URL(url).hostname!=='127.0.0.1') throw Error('Offline QA');
  return nativeFetch(url,...args);
};
require('../../tests/travel-ai-mock');
const {createItineraryService}=require('../../backend/services/itinerary.service');
async function planner() {
  const scenarios=[
    {destinations:['Cần Thơ'],duration:1,scopeMode:'subset',formerCodes:['94'],notes:'Gia đình có trẻ em, ngày mưa',startDate:new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date())},
    {destinations:['Tuyên Quang'],duration:3,startingLocation:'Bắc Ninh',returnToOrigin:true,mustVisit:['Hẻm vực Tu Sản'],notes:'Ăn món địa phương'},
    {destinations:['Cần Thơ','Vĩnh Long'],duration:5,startingLocation:'Hồ Chí Minh',notes:'Ăn chay',budgetTier:'Tiết kiệm',startDate:'2027-04-30'},
    {destinations:['Quảng Ngãi'],duration:3,mustVisit:['Đảo Lý Sơn'],transport:'Ô tô'},
    {destinations:['Cần Thơ'],duration:1,scopeMode:'subset',formerCodes:['93'],mustVisit:['Khu di tích Chiến thắng Tầm Vu']},
    {destinations:['Tây Ninh'],duration:1,notes:'Ăn chay, tiết kiệm'}
  ];
  const report=[];
  for(const test of scenarios) {
    const evidence={test};
    const provider={async generateJson({input}){
      evidence.candidates=input.candidate_places;
      evidence.meals=input.culinary;
      evidence.forecast=!!input.forecast;
      const days=input.dates.map((date,i)=>{
        const destination=test.destinations[Math.floor(i*test.destinations.length/test.duration)];
        const candidates=input.candidate_places.filter(p=>p.destinationName===destination);
        const must=candidates.find(p=>test.mustVisit?.some(s=>p.name.includes(s)));
        const preferred = test.formerCodes?.includes('94') ? 'Chùa Som Rong' :
          destination==='Tuyên Quang' ? ['Tu Sản','Dinh thự họ Vương','Phố cổ Đồng Văn'][i] : null;
        const stop=(i===0 && must) || (preferred && candidates.find(p=>p.name.includes(preferred))) || candidates[i%candidates.length] || input.candidate_places[0];
        const venue=input.culinary.find(l=>l.destinationName===destination)?.venues[0];
        return {day:i+1,date,destinations:[destination],title:destination,activities:[
          {time:'09:00 - 10:00',place:stop.name,placeId:stop.id,description:stop.name,type:'sightseeing',estimatedCost:null,transport:'Ô tô'},
          {time:'12:00 - 13:00',place:venue?.name || 'Quán thử không có trong danh mục',description:'Ăn trưa',type:'food',estimatedCost:null,transport:'Đi bộ'}
        ]};
      });
      return {days,assumptions:[],budgetSuggestions:[]};
    }};
    try {
      const result=await createItineraryService({provider,placesAdapter:{isConfigured:()=>false}}).generate({...test,participants:2});
      if (process.argv.includes('--media') && test.formerCodes?.includes('94')) {
        const {tripFields,tripDays} = require('../../api/services/trip-planner.db');
        const row=tripFields({title:'Kiểm tra Sóc Trăng',destination:'Cần Thơ',days:result.days});
        const db=dbm.getDb();
        await db.run('CREATE TEMP TABLE verify_calendar(days TEXT)');
        await db.run('INSERT INTO verify_calendar VALUES (?)',row.days);
        const reopened=tripDays({...row,...await db.get('SELECT days FROM verify_calendar')});
        const venue=reopened[0].activities.find(a=>a.placeId==='venue:tt:a-khanh');
        assert(venue?.menuVerified && venue.showOnMap && venue.lat===9.602906 && venue.place_id===venue.placeId,JSON.stringify(venue));
        console.log('Saved day roundtrip',venue.placeId);
      }
      evidence.output=result.days.map(d=>d.activities.map(a=>({time:a.time,name:a.place,id:a.placeId,type:a.type,cost:a.estimatedCost,meal:a.mainDish,dishes:a.recommendedDishes,hours:a.opening_hours,lat:a.lat,lng:a.lng,unverified:a.unverifiedVenue,show:a.showOnMap,access:a.accessUnknown,location:a.locationStatus,menu:a.menuVerified,address:a.address})));
      evidence.notes=result.assumptions;
      evidence.ending=result.endingLocation;
      evidence.warnings=result.scheduleWarnings;
      evidence.total=result.estimatedTotal;
    } catch(e) { evidence.error=e.validationReason || e.message; }
    report.push(evidence);
    console.log(test.destinations,test.duration,evidence.candidates?.length,evidence.error || evidence.output.length);
  }
  fs.writeFileSync(path.join(out,'mock.json'),JSON.stringify(report,null,2));
  for (const s of report) {
    assert.equal(s.output?.length,s.test.duration,s.error);
    assert(!JSON.stringify(s.output).includes('Quán thử'));
    if (s.test.notes?.includes('chay')) assert(s.output.flat().filter(a=>a.type==='food').every(a=>!a.dishes?.length));
    if (s.test.returnToOrigin) assert.equal(s.ending, s.test.startingLocation);
  }
  assert(report[0].output.flat().some(a=>a.id==='venue:tt:a-khanh' && a.meal==='Bánh xèo Sóc Trăng'));
  assert(report[1].output.flat().some(a=>a.name.includes('Tu Sản')));
  assert(report[3].notes.some(s=>s.includes('phà')));
  assert(report[4].output.flat().some(a=>a.name.includes('Tầm Vu') && a.lat===9.913092));
}
async function main(){
  const input=dbm.openLocalDatabase(path.join(root,'work.db'),{readonly:true,fileMustExist:true});
  try { await input.backup(file); } finally { input.close(); }
  for(let i=0;i<2;i++){
    const t=dbm.getDatabaseTarget();
    assert(!t.isTurso && t.label===file && fs.realpathSync(file)===file);
    await dbm.initSchema();
    if(i===0)await dbm.close();
  }
  const db=dbm.getDb();
  const changes=fs.readFileSync(path.join(out,'changes.jsonl'),'utf8').trim().split('\n').map(s=>JSON.parse(s));
  for(const c of changes){
    assert(['regional_specialties','dining_venues','specialty_venues','candidate_places'].includes(c.table));
    assert(Object.keys(c.key).every(k=>['specialty_id','venue_id','place_id'].includes(k)));
    const row=await db.get('SELECT * FROM '+c.table+' WHERE '+Object.keys(c.key).map(k=>k+'=?').join(' AND '),...Object.values(c.key));
    for(const [k,v] of Object.entries(c.after))assert.equal(row[k],v,k);
    assert(row);
  }
  console.log('Restart OK',changes.length);
  // Validate published location references only. Never export text, user IDs or review IDs.
  const {resolvePlace} = require('../../backend/services/review-media.service');
  const references = {};
  for (const [table,scope] of [['reviews','is_approved=1'],['community_trips',"status='published'"]]) {
    const rows = await db.all('SELECT destination_id destinationId, place_name placeName, place_id placeId FROM '+table+' WHERE '+scope+' AND place_id IS NOT NULL');
    const totals={total:rows.length, resolved:0, exactPhoto:0};
    for(const row of rows){
      try{
        const item=await resolvePlace(db,row);
        if (item.placeId) totals.resolved++;
        if (item.cover?.label==='Ảnh địa điểm') totals.exactPhoto++;
      } catch { /* counted as unresolved */ }
    }
    references[table]=totals;
  }
  fs.writeFileSync(path.join(out,'references.json'),JSON.stringify(references,null,2));
  console.log(references);
  await planner();
  const app = express();
  app.use((req,res,next)=>req.method==='GET'?next():res.sendStatus(405));
  app.get('/uploads/:filename',require('../../api/routes/upload').serveUploadedImage);
  for(const route of ['places','destinations','culinary','reviews','travel-data'])
    app.use('/api/v1/'+route,require('../../api/routes/'+route+'.db'));
  app.use(express.static(path.join(__dirname,'../../public')));
  const server=app.listen(0,'127.0.0.1');
  await require('node:events').once(server,'listening');
  const base='http://127.0.0.1:'+server.address().port;
  let browser;
  try {
    async function get(url) {
      const res=await fetch(base+'/api/v1/'+url);
      assert.equal(res.status,200,url);
      return (await res.json()).data;
    }
    for(const q of ['Sủi dìn Hải Phòng','sui din hai phong']){
      const rows=await get('places/explore-suggestions?destinations=12&kind=cuisine&q='+encodeURIComponent(q));
      assert(rows.some(r=>r.name==='Sủi dìn Hải Phòng'&&r.desc));
    }
    assert.equal((await get('places/poi:8:att:1')).lat,null);
    assert.equal((await get('places/poi:3:att:17')).lat,null);
    const old=await get('places/explore-suggestions?destinations=Ha%20Giang&q=xin%20man');
    assert(old.some(p=>p.name.includes('Nấm Dẩn')));
    assert(!(await get('places/explore-suggestions?destinations=Ha%20Giang&q=na%20hang')).some(p=>p.name.includes('Na Hang')));
    const spot=(await get('places/search?q=tam%20vu&destination=Hau%20Giang&formerCodes=93&tourismTypes=HER'))[0];
    assert.equal(spot.lat,9.913092);
    assert.equal((await get('places/'+spot.place_id)).lng,105.69942);
    assert((await get('places/'+spot.place_id+'/images')).length);
    const cover=(await get('reviews/cover?destinationId=33&placeName='+encodeURIComponent(spot.name)+'&placeId='+spot.place_id)).cover;
    console.log('Tầm Vu',spot.place_id,cover.label);
    const v=await get('culinary/recommend?destination=Soc%20Trang&mealSlot=lunch&dietary=chay');
    assert.deepEqual(v.venues.map(x=>x.venueId),['venue:tt:thien-tam']);
    assert.equal(v.venues[0].pricePerPersonVnd,null);
    const reach = [];
    let venues=0,specs=0;
    const areas = await db.all("select current_destination_id id,old_code code from admin_unit_mappings");
    for(const {id,code} of [...Array.from({length:34},(_,i)=>({id:i+1,code:''})),...areas]){
      const filter = code ? '&formerCodes='+code : '';
      const expected=await db.all("SELECT place_id FROM candidate_places WHERE is_active=1 AND destination_id=? AND (?='' OR former_province_code=?)",id,code,code);
      const found=new Set();
      for(let page=1;page<50;page++){
        const records=await get('places/search?destination='+id+filter+'&includeCuisine=true&limit=100&page='+page);
        for (const row of records) found.add(row.place_id);
        if(records.length<100) break;
      }
      const missing=expected.map(r=>r.place_id).filter(key=>!found.has(key));
      const dining={};
      for(const [table,endpoint] of [['dining_venues','venues'],['regional_specialties','specialties']]){
        const sql="SELECT count(*) n FROM "+table+" WHERE is_active=1 AND destination_id=? AND (?='' OR former_province_code=?)";
        const items=await get('culinary/'+endpoint+'?destinationId='+id+filter);
        const key = endpoint==='venues' ? 'venue' : 'specialty';
        const ids = new Set(items.map(item=>item[key+'Id']));
        const expectedIds = await db.all(sql.replace('count(*) n',key+'_id AS id'),id,code,code);
        dining[endpoint]={expected:expectedIds.length,actual:items.length,missing:expectedIds.filter(x=>!ids.has(x.id)).map(x=>x.id)};
      }
      reach.push({id,code,expected:expected.length,missing,...dining});
    }
    fs.writeFileSync(path.join(out,'reachability.json'),JSON.stringify(reach,null,2));
    for (const r of reach) {
      assert.deepEqual(r.missing,[]);
      for (const v of [r.venues,r.specialties]) {
        assert.equal(v.expected,v.actual);
        assert.deepEqual(v.missing,[]);
      }
    }
    console.log('Catalog API OK',reach.length);
    const hits=[];
    for (const change of changes.filter(c=>['regional_specialties','dining_venues'].includes(c.table))) {
      const id = Object.values(change.key)[0];
      const q = change.after.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
      const rows = await get('places/search?dining=true&limit=100&destination='+change.after.destination_id+'&q='+encodeURIComponent(q));
      hits.push({id,rank:rows.findIndex(p=>p.place_id===id)+1});
    }
    fs.writeFileSync(path.join(out,'search.json'),JSON.stringify(hits,null,2));
    console.log('No name match',hits.filter(x=>!x.rank));
    for(let i=1;i<=34;i++){
      const a=await get('culinary/venues?destinationId='+i);
      const b=await get('culinary/specialties?destinationId='+i);
      assert(a.length && b.length);
      venues+=a.length;specs+=b.length;
    }
    console.log({venues,specs});
    for(const r of await db.all("SELECT url FROM place_images WHERE status='active' AND url LIKE '/%'")){
      const res=await fetch(base+r.url);
      assert.equal(res.status,200);
      assert(res.headers.get('content-type').startsWith('image/'));
      await res.arrayBuffer();
    }
    browser=await chromium.launch({channel:'chrome',headless:true});
    if (process.argv.includes('--media')) await require('../travel-media-geo/browser')({browser,base,get,out,db});
    for(const width of [1366,390]){
      const page=await browser.newPage({viewport:{width,height:844},isMobile:width===390,hasTouch:width===390});
      page.setDefaultTimeout(12000);
      await page.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
      await page.goto(base+'/explore.html',{waitUntil:'domcontentloaded'});
      await page.fill('#dest-search-input','banh xeo a khanh');
      const hit=page.locator('#explore-search-scope-banner a').filter({hasText:'Bánh xèo A Khánh'}).first();
      await hit.click();
      await page.waitForURL(/destination-detail/);
      const card=page.locator('#dining-results details').filter({hasText:'A Khánh'});
      await card.locator('summary').waitFor({state:'attached'});
      await page.locator('[data-target="#sec-cuisine"]').first().evaluate(b=>b.click());
      await page.selectOption('#dining-slot','lunch');
      await card.scrollIntoViewIfNeeded();
      assert.match(await card.innerText(),/616 QL1A/);
      assert.match(await card.innerText(),/Bánh xèo Sóc Trăng/);
      assert.match(await card.locator('a').first().getAttribute('href'),/9.602906%2C105.960186/);
      await card.locator('a').first().click();
      await page.locator('.local-dining').scrollIntoViewIfNeeded();
      await page.locator('.local-dining').screenshot({path:path.join(out,'dining-'+width+'.png')});
      await page.selectOption('#dining-area','Hậu Giang');
      assert.equal(await page.locator('#dining-results details').count(),0);
      await page.selectOption('#dining-area','Sóc Trăng');
      await page.check('#dining-veg');
      assert.equal(await page.locator('#dining-results details').count(),1);
      assert(await page.locator('.local-dining').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await page.close();
      console.log('Browser OK',width);
    }
  } finally {await browser?.close();server.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>dbm.close());
