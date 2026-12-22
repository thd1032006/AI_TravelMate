'use strict';
// Run with node --expose-gc tests/isolated-server.js tests/travel-2027-gallery.cjs
const { chromium } = require('@playwright/test');
const { member, adminSession, requireIsolation, api } = require('./community-test-client');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const folder='reports/travel-trip-2027/';
const shots=folder+'screenshots/';
const baseURL='http://127.0.0.1:'+process.env.PORT;
const widths=[1440,1366,1024,768,430,390,375,360,320,1920];
const report={widths,pages:[],issues:[],external:new Set()};
const contrast={};
requireIsolation();
async function seed() {
  const user=await member('Minh An'), admin=await adminSession();
  const places=['Ninh Bình','Quảng Ninh','Đà Nẵng'];
  let trip;
  for (const [i,name] of places.entries()) {
    const body={title:['Một vòng Ninh Bình','Cuối tuần ở Hạ Long','Dạo phố Hội An'][i],destination:name,
      destinations:[name],startingLocation:'Hà Nội',endingLocation:'Hà Nội',returnToOrigin:true,
      startDate:'2027-0'+(i+3)+'-18',endDate:'2027-0'+(i+3)+'-19',budget:3000000,budgetUnit:'per_person',totalBudget:6000000,
      participants:2,requestId:randomUUID(),days:[{activities:[]},{activities:[]}]};
    if (!i) {
      for (const [idx,place] of ['Tràng An','Hang Múa','Bái Đính','Tam Cốc'].entries()) {
        const search=await api('/places/search?q='+encodeURIComponent(place)+'&destination='+encodeURIComponent(name),user);
        const rec=search.data?.[0];
        if(!rec)continue;
        body.days[idx>>1].activities.push({place:rec.name,placeId:rec.place_id,start_time:idx%2?'14:00':'08:00',end_time:idx%2?'16:30':'10:30',lat:rec.lat,lng:rec.lng});
      }
    }
    const saved=await api('/trips',user,'POST',body);
    assert.ok(saved.data?.id, saved.error);
    trip ||= saved.data.id;
  }
  await api('/travel-map',user,'POST',{provinces:{'Hà Giang':{status:'visited',visitedAt:'2025-11-03'},'Đà Nẵng':{status:'planning'},'Lào Cai':{status:'visited',visitedAt:'2025-09-16'}}});
  const post=await api('/community',user,'POST',{title:'Sớm mai trên phố Hội',content:'Hội An thật yên tĩnh lúc sáng sớm. Mình dành buổi chiều đi bộ dọc sông Hoài và ở lại tới khi phố lên đèn.',postType:'blog',category:'HER',destinations:['Đà Nẵng'],coverImage:'/images/hero/hoi-an.jpg'});
  assert.ok(post.data?.id,post.error);
  await api('/admin/community/'+post.data.id+'/approve',admin,'PATCH',{approved:true});
  return {user,trip};
}
async function run(){
  fs.mkdirSync(shots,{recursive:true});
  const {user,trip}=await seed();
  const browser=await chromium.launch();
  try{
    const pages=[];
    for (const role of ['guest','user','admin']) {
      const context=await browser.newContext({baseURL,colorScheme:'dark',reducedMotion:'reduce',viewport:{width:1440,height:900}});
      await context.addInitScript(()=>{ localStorage.setItem('traveltrip_theme_preference','dark'); });
      const page=await context.newPage();
      page.setDefaultTimeout(16000);
      if(role!=='guest') {
        await page.goto('/login.html',{waitUntil:'domcontentloaded'});
        await page.evaluate(async ([role,email,pw])=>{
          if(role==='user')await API.auth.login(email,pw);
          else await API.auth.adminLogin(email,pw);
        },[role,role==='user'?user.email:process.env.TRAVEL_TEST_ADMIN,role==='user'?user.password:process.env.TRAVEL_TEST_PASSWORD]);
      }
      let current;
      page.on('pageerror',e=>report.issues.push([current,'js',e.message.slice(0,150)]));
      page.on('response',r=>{
        if(r.status()>=400 && r.url().startsWith(baseURL))report.issues.push([current,r.status(),new URL(r.url()).pathname]);
      });
      page.on('requestfailed',r=>{
        if(r.url().startsWith('https://'))report.external.add(new URL(r.url()).hostname);
        else if(!/ABORTED/.test(r.failure()?.errorText))report.issues.push([current,r.failure()?.errorText,new URL(r.url()).pathname]);
      });
      pages.push(async (name,path,selector)=>{
        current=name;
        await page.setViewportSize({width:1440,height:900});
        const response=await page.goto(path,{waitUntil:'domcontentloaded'});
        assert.equal(response.status(),200);
        assert.equal(new URL(page.url()).pathname,path.split('?')[0]);
        await page.locator(selector||'h1').first().waitFor({state:'attached'});
        await page.evaluate(()=>document.fonts.ready);
        await page.waitForTimeout(520);
        await page.waitForFunction(()=>getComputedStyle(document.documentElement).colorScheme.includes('light'),null,{timeout:2400});
        assert.equal(await page.locator('[data-theme], [data-theme-switch], #theme-toggle, #profile-theme').count(),0);
        if (process.env.TT_CONTRAST) {
          const {AxeBuilder}=require('../reports/travel-trip-2027/build/node_modules/@axe-core/playwright');
          const audit=await new AxeBuilder({page}).withRules(['color-contrast']).analyze();
          contrast[name]=audit.violations.flatMap(rule=>rule.nodes.map(n=>({selector:n.target[0],message:n.any[0]?.message})));
          console.log('contrast',name,contrast[name].length);
          fs.writeFileSync(folder+(process.env.TT_CAPTURE?'contrast-subset':'contrast')+'.json',JSON.stringify(contrast,null,2));
        }
        const result={name,widths:[]};
        for (const width of widths) {
          const screen=width===1440?'desktop':width===390?'mobile':null;
          await page.setViewportSize({width,height:width<768?844:900});
          await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
          if(screen)await page.waitForTimeout(230);
          const dimensions=await page.evaluate(()=>{
            const fails=[...document.images].filter(el=>el.currentSrc && el.complete && !el.naturalWidth && !!el.getClientRects().length).map(el=>new URL(el.src).pathname);
            return {overflow:document.documentElement.scrollWidth-innerWidth,fails,fonts:document.fonts.check('700 18px Manrope','Đi chậm')};
          });
          if(dimensions.overflow>1||dimensions.fails.length||!dimensions.fonts) report.issues.push([name,width,dimensions]);
          result.widths.push(width);
          if(screen)await page.screenshot({path:shots+name+'-'+screen+'.jpg',quality:87,animations:'disabled',timeout:16000});
        }
        if (name === 'trip-detail') {
          await page.setViewportSize({width:390,height:844});
          await page.click('#planner-map-tab');
          await page.locator('#planner-map-canvas').waitFor({state:'visible'});
          await page.locator('#planner-map-tab').evaluate(tab=>tab.scrollIntoView({block:'start',behavior:'instant'}));
          await page.evaluate(()=>window.scrollBy(0,-82));
          await page.waitForTimeout(2500);
          await page.screenshot({path:shots+'planner-map-mobile.jpg',quality:90,animations:'disabled'});
          await page.click('#planner-timeline-tab');
        }
        report.pages.push(result);
        console.log(name,report.issues.length);
      });
    }
    const targets=[
      [0,'index','/'],[0,'login','/login.html'],[0,'register','/register.html'],[0,'explore','/explore.html'],
      [0,'hot-destinations','/hot-destinations','.scenic-link'],[0,'destination-detail','/destination-detail.html?id=3'],
      [0,'news','/news.html','#news-focus h2'],[0,'weather','/weather.html','.tw-daily-row'],
      [0,'admin-login','/admin-login.html'],[0,'404','/404.html'],
      [1,'my-travel-map','/my-travel-map.html','.leaflet-container'],[1,'planner','/planner.html?new=1','#planner-custom-notes'],
      [1,'community','/community.html','.post-card'],[1,'my-trips','/my-trips.html'],
      [1,'trip-detail','/trip-detail.html?id='+trip,'#planner-title'],[1,'review','/review.html?destinationName=H%E1%BA%A1%20Long','#review-location'],
      [1,'profile','/profile.html','#edit-profile'],[2,'admin-dashboard','/admin-dashboard.html','#admin-coverage progress']
    ];
    for(const [i,...args] of targets) {
      if(process.env.TT_CAPTURE && !process.env.TT_CAPTURE.split(',').includes(args[0]))continue;
      try { await pages[i](...args); }
      catch(err) {console.error(args[0],err.message.slice(0,200));report.issues.push([args[0],err.message.slice(0,200)]);}
    }
  } finally {
    await browser.close();
    report.external=[...report.external];
    fs.writeFileSync(folder+(process.env.TT_CAPTURE?'subset':'audit')+'.json',JSON.stringify(report,null,2));
    console.log(JSON.stringify({issues:report.issues.slice(0,15),external:report.external}));
    if(report.issues.length)process.exitCode=1;
  }
}
run().catch(e=>{console.error(e);process.exitCode=1});
