'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const {member,api,requireIsolation}=require('./community-test-client');
requireIsolation();
const baseURL='http://127.0.0.1:'+process.env.PORT;
test('Trang chủ, tìm kiếm, điều hướng di động và chuyển yêu cầu qua đăng nhập',async t=>{
  const list=(await api('/destinations?view=names')).data;
  assert.equal(list.length,34);
  assert.deepEqual(Object.keys(list[0]).sort(),['id','is_active','name']);
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({baseURL,viewport:{width:1366,height:800}});
  page.setDefaultTimeout(9000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    localStorage.setItem('traveltrip_theme_preference','dark');
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...rest) {
      if (type==='webgl2') return null;
      return original.call(this,type,...rest);
    };
  });
  await page.goto('/');
  await page.mouse.move(230,262);
  const dots=page.locator('[data-scene]');
  const count=await dots.count();
  assert.equal(count,await page.evaluate(()=>TravelScenes.scenes.length));
  for (let i=1;i<=count;i++) {
    const dot=dots.nth(i%count);
    await dot.click();
    await expect(page.locator('.voyage-pin span')).toHaveText(await dot.getAttribute('aria-label'));
    await expect(page.locator('.landscape.current')).toBeVisible();
  }
  assert.equal(await page.locator('.voyage-stage canvas').count(),0);
  await page.emulateMedia({colorScheme:'dark'});
  await page.evaluate(()=>TravelMotion.setReduced(true));
  await expect(page.locator('html')).toHaveCSS('color-scheme','light only');
  await expect(page.locator('[data-theme],.theme-switch,.theme-switch-drawer')).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-motion','reduced');
  await page.click('#site-search');
  await page.fill('.tt-search input','Ninh Bình');
  await page.press('.tt-search input','Enter');
  await page.waitForURL('**/explore.html?q=*');
  await expect(page.locator('#explore-cards-container')).toContainText('Ninh Bình');
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await page.click('#mobile-menu-btn');
  await page.click('.tt-mobile-contact');
  await expect(page.locator('#hotline-popup')).toBeVisible();
  await page.keyboard.press('Escape');
  const user=await member('Khách thử');
  await page.fill('#voyage-prompt','Từ Ninh Bình đi Hà Nội 2 ngày, 3 người, 6 triệu.');
  await page.click('.voyage-form [type=submit]');
  await page.fill('#login-email',user.email);
  await page.fill('#login-password',user.password);
  await page.click('#login-submit-btn');
  await expect(page.locator('#primary-destination')).toHaveValue('Hà Nội',{timeout:12000});
  await expect(page.locator('#start-location')).toHaveValue('Ninh Bình');
  await expect(page.locator('#group-size')).toHaveValue('3');
  await expect(page.locator('#group-budget')).toHaveValue('6000000');
  assert.deepEqual(errors,[]);
});
test('WebGL2 trên máy phù hợp và dừng khi giảm chuyển động',async t=>{
  const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  t.after(()=>browser.close());
  const page=await browser.newPage({baseURL,viewport:{width:1366,height:800}});
  await page.addInitScript(()=>{
    Object.defineProperties(navigator,{hardwareConcurrency:{value:8},deviceMemory:{value:8}});
  });
  await page.goto('/');
  if (!await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true}))) return t.skip('No WebGL2');
  if (await current(page)!=='ha-giang') {
    await page.locator('[data-scene="ha-giang"]').click();
    await expect(page.locator('.landscape.current')).toHaveAttribute('data-id','ha-giang');
    await page.click('#scene-pause');
  }
  await page.mouse.move(201,311);
  await expect(page.locator('.voyage-stage canvas.live')).toBeVisible({timeout:12000});
  await page.evaluate(()=>TravelMotion.setReduced(true));
  await expect(page.locator('.voyage-stage canvas')).toHaveCount(0);
});

test('Khách đăng nhập lại thấy nháp tư vấn trong đúng thẻ, không tự gửi',async t=>{
  const user=await member('Người hỏi đường');
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({baseURL});
  const text='Mùa nào đẹp ở Hà Giang?';
  await page.goto('/');
  await page.waitForFunction(()=>!!window.TravelAssistant);
  await page.fill('#voyage-prompt',text);
  await page.click('#voyage-advice');
  await page.fill('#login-email',user.email);
  assert.ok(!decodeURIComponent(page.url()).includes(text));
  await page.fill('#login-password',user.password);
  await page.click('#login-submit-btn');
  await expect(page.locator('.travel-assistant-compose input')).toHaveValue(text,{timeout:12000});
  await expect(page.locator('.travel-assistant-panel')).toBeVisible();
  await expect(page.locator('.travel-assistant-log [data-role=user]')).toHaveCount(0);
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('traveltrip:advice-draft')),null);
});

const capture=async(p,name)=>{
  if(process.env.TRAVEL_QA_CAPTURES) await p.screenshot({path:process.env.TRAVEL_QA_CAPTURES+'/after11-'+name+'.jpg'});
};
const current=p=>p.locator('.landscape.current').getAttribute('data-id',{timeout:3000});
async function slidePage(t,options={}) {
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const p=await browser.newPage({baseURL,viewport:{width:1366,height:768},...options});
  p.setDefaultTimeout(8000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400) console.log('HTTP',r.status(),new URL(r.url()).pathname);});
  p.on('console',m=>{if(m.type()==='error') console.log('Console',m.text().slice(0,100));});
  t.after(()=>assert.deepEqual(errors,[]));
  await p.addInitScript(()=>{
    Object.defineProperties(navigator,{hardwareConcurrency:{value:8},deviceMemory:{value:8}});
    let state=123;
    Math.random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
    window.framesSeen=[];
    new MutationObserver(()=>{
      const img=document.querySelector('.landscape.current');
      if(!img || framesSeen.at(-1)?.id===img.dataset.id) return;
      const s=TravelScenes.scenes.find(s=>s.id===img.dataset.id);
      framesSeen.push({id:s.id,time:performance.now(),ok:
        img.naturalWidth>0 && img.getAttribute('src')===s.src && img.srcset===s.srcset &&
        document.querySelector('h1 span').textContent===s.lead && document.querySelector('h1 em').textContent===s.italic &&
        document.querySelector('.voyage-pin span').textContent===s.name && document.querySelector('.voyage-pin').getAttribute('href')===s.href &&
        document.querySelector('#voyage-prompt').placeholder.includes(s.example) &&
        document.querySelector('[data-scene][aria-pressed=true]')?.dataset.scene===s.id});
    }).observe(document,{subtree:true,childList:true});
  });
  return p;
}
async function freeze(p) {
  await p.clock.install({time:new Date('2027-03-01T12:00:00Z')});
  await p.clock.pauseAt(new Date('2027-03-01T12:00:01Z'));
}
test('Hai lượt đủ cảnh, đồng bộ khung đầu, F5, AI, tạm dừng và khôi phục',async t=>{
  const p=await slidePage(t);
  await freeze(p);
  await p.goto('/');
  const initial=await current(p);
  const ids=await p.evaluate(()=>TravelScenes.scenes.map(s=>s.id));
  assert.ok(ids.length>=12 && ids.length<=16);
  const order=[initial];
  for(let i=1;i<ids.length*2;i++) {
    await p.clock.fastForward(5000);
    await expect.poll(()=>current(p)).not.toBe(order.at(-1));
    order.push(await current(p));
  }
  console.log('Hai lượt',JSON.stringify(order));
  for(const round of [order.slice(0,ids.length),order.slice(ids.length)]) assert.deepEqual([...round].sort(),[...ids].sort());
  assert.notEqual(order[ids.length-1],order[ids.length]);
  assert.ok(await p.evaluate(()=>framesSeen.length===TravelScenes.scenes.length*2 && framesSeen.every(f=>f.ok)));
  await p.reload();
  const second=await current(p);
  assert.notEqual(initial,second);
  console.log('F5',initial,second);
  await capture(p,'reload');
  await p.fill('#voyage-prompt','Chuyến đi của tôi');
  await p.clock.fastForward(11000);
  assert.equal(await current(p),second);
  await p.evaluate(()=>document.activeElement.blur());
  await p.evaluate(()=>document.querySelector('#scene-pause').click());
  await p.clock.fastForward(11000);
  assert.equal(await current(p),second);
  await p.evaluate(()=>{
    document.querySelector('#scene-pause').click();
    window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
    window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
  });
  await p.clock.fastForward(4000);
  await p.evaluate(()=>window.dispatchEvent(new PointerEvent('pointermove')));
  await p.clock.fastForward(1000);
  await expect.poll(()=>current(p)).not.toBe(second);
  assert.equal(await p.inputValue('#voyage-prompt'),'Chuyến đi của tôi');
  assert.ok(await p.evaluate(()=>framesSeen.length===2 && framesSeen.every(f=>f.ok)));
  const name=await p.textContent('.voyage-pin span');
  await p.fill('#voyage-prompt','');
  await p.evaluate(()=>document.querySelector('.voyage-form').requestSubmit());
  await p.waitForURL(/login/);
  assert.equal(await p.evaluate(()=>sessionStorage.getItem('traveltrip:planner-prompt')),name);
});

test('Chu kỳ thật, tải ảnh có chọn lọc, menu desktop và di động',async t=>{
  const p=await slidePage(t);
  const requests=[];
  p.on('request',r=>{if(/\/images\/2027\/[^/]+\.webp/.test(r.url()))requests.push(new URL(r.url()).pathname)});
  await p.goto('/');
  await current(p);
  await p.waitForTimeout(900);
  await capture(p,'home');
  const expected=await p.evaluate(()=>TravelScenes.order.slice(0,2).map(s=>s.src));
  console.log('Network',requests);
  const hero=requests.filter(s=>!s.endsWith('-sm.webp') && !s.includes('road.'));
  const mapPoster=await p.locator('.home-map img').evaluate(img=>new URL(img.currentSrc).pathname);
  assert.equal(hero[0],expected[0]);
  assert.deepEqual([...hero].sort(),[...new Set([...expected,mapPoster])].sort());
  if(!expected.some(s=>s.includes('ha-giang')))assert.ok(!requests.some(s=>s.includes('ha-giang')));
  await p.locator('#main-nav .explore-menu-toggle').hover();
  const links=p.locator('#main-nav .mega-menu a');
  await expect(links.first()).toBeVisible();
  const labels=['Tất cả điểm đến','Thời tiết du lịch','Tin tức du lịch'];
  async function checkMenu(items) {
    assert.deepEqual(await items.allTextContents(),labels);
    await expect(items.locator('img')).toHaveCount(0);
    const icons=['fa-map-location-dot','fa-cloud-sun','fa-newspaper'];
    for (const [index,icon] of icons.entries()) {
      await expect(items.nth(index).locator(`.${icon}[aria-hidden="true"]`)).toBeVisible();
    }
  }
  await checkMenu(links);
  await capture(p,'menu');
  await p.keyboard.press('Escape');
  await expect(p.locator('#main-nav .explore-menu-toggle')).toBeFocused();
  await expect(p.locator('#main-nav .explore-menu-toggle')).toHaveAttribute('aria-expanded','false');
  await p.waitForFunction(()=>framesSeen.length>=3,null,{timeout:13500});
  const frames=await p.evaluate(()=>framesSeen);
  console.log('Khung thật',frames);
  assert.ok(frames.every((f,i)=>f.ok && (!i || Math.abs(f.time-frames[i-1].time-5000)<500)));
  const anim=await p.evaluate(()=>[...document.getAnimations()].filter(a=>a.effect.target.matches('.current,.hero-header-box')).map(a=>a.effect.getTiming().duration));
  console.log('Animation',anim);
  for(const ms of [400,650,5800]) assert.ok(anim.includes(ms));
  await p.waitForTimeout(800);
  await expect(p.locator('.landscape')).toHaveCount(1);
  for(const [width,height] of [[360,800],[390,844],[768,1024],[1366,768],[1920,1080],[1093,614],[911,512]]) {
    await p.setViewportSize({width,height});
    assert.ok(await p.evaluate(()=>{
      const box=sel=>document.querySelector(sel).getBoundingClientRect();
      const form=box('.voyage-form'),control=box('.scene-control');
      return document.documentElement.scrollWidth<=innerWidth && form.right<=innerWidth && form.bottom<=innerHeight+1 && (control.right<=form.left || control.bottom<=form.top);
    }),String(width));
  }
  await p.setViewportSize({width:390,height:844});
  await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  const previous=await current(p);
  await p.click('#scene-next');
  await expect.poll(()=>current(p)).not.toBe(previous);
  await p.waitForTimeout(800);
  await capture(p,'mobile');
  await p.click('#mobile-menu-btn');
  const toggle=p.locator('.mobile-nav .explore-menu-toggle');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded','true');
  await checkMenu(p.locator('.mobile-nav .mega-menu a'));
  await p.locator('.mobile-nav .mega-menu a').nth(1).click();
  await expect(p.locator('#travel-data-location')).toHaveValue('');
});

test('Ảnh lỗi hoặc chậm, phản hồi cũ, tab ẩn và ngoài màn hình',async t=>{
  const p=await slidePage(t);
  await freeze(p);
  await p.addInitScript(()=>{
    const original=HTMLImageElement.prototype.decode;
    window.slow=[];
    HTMLImageElement.prototype.decode=function(){
      if (this.dataset.id===TravelScenes.order[1].id) return Promise.reject(Error('Ảnh thử bị hỏng'));
      if (this.dataset.id===TravelScenes.order[3].id) return new Promise(resolve=>slow.push(resolve));
      return original.call(this);
    };
  });
  await p.goto('/');
  const ids=await p.evaluate(()=>TravelScenes.order.map(s=>s.id));
  assert.equal(await current(p),ids[0]);
  await p.clock.fastForward(5000);
  await expect.poll(()=>current(p)).toBe(ids[2]);
  await p.clock.fastForward(5000);
  assert.equal(await current(p),ids[2]);
  await p.clock.fastForward(6001);
  await expect.poll(()=>current(p)).toBe(ids[4]);
  await p.evaluate(()=>{
    Object.defineProperty(document,'hidden',{value:true,configurable:true});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await p.clock.fastForward(11000);
  assert.equal(await current(p),ids[4]);
  await p.evaluate(()=>{
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
    window.scrollTo({top:document.body.scrollHeight,behavior:'instant'});
  });
  await expect(p.locator('.voyage-stage')).not.toHaveClass(/moving/);
  await p.clock.fastForward(11000);
  assert.equal(await current(p),ids[4]);
  await p.evaluate(()=>{
    const buttons=document.querySelectorAll('[data-scene]');
    buttons[3].click();buttons[5].click();
  });
  await expect.poll(()=>current(p)).toBe(ids[5]);
  await p.evaluate(()=>slow.forEach(done=>done()));
  assert.equal(await current(p),ids[5]);
});
test('Tiết kiệm dữ liệu, sessionStorage bị chặn và vẫn chọn được ảnh',async t=>{
  const p=await slidePage(t);
  await p.addInitScript(()=>{
    Object.defineProperty(navigator,'connection',{value:{saveData:true}});
    for (const storage of ['sessionStorage','localStorage']) Object.defineProperty(window,storage,{get(){throw new Error('Chặn lưu');}});
  });
  await freeze(p);
  await p.goto('/');
  const id=await current(p);
  await p.clock.fastForward(15000);
  assert.equal(await current(p),id);
  await p.evaluate(()=>document.querySelectorAll('[data-scene]')[1].click());
  await expect.poll(()=>current(p)).not.toBe(id);
  await expect(p.locator('.voyage-stage')).not.toHaveClass(/moving/);
});
test('Khi cả album lỗi không lặp vô hạn, tắt JS vẫn có ảnh và liên kết',async t=>{
  const p=await slidePage(t);
  await p.addInitScript(()=>{
    window.attempts=0;
    HTMLImageElement.prototype.decode=function(){window.attempts++;return Promise.reject(Error('Offline'));};
  });
  await p.goto('/');
  await expect(p.locator('.voyage')).toHaveClass(/ready/);
  assert.equal(await p.evaluate(()=>attempts),await p.locator('[data-scene]').count());
  await expect(p.locator('#scene-pause')).toHaveAttribute('aria-label','Phát trình chiếu');
  const plain=await p.context().browser().newPage({baseURL,javaScriptEnabled:false});
  await plain.goto('/');
  await expect(plain.locator('.voyage img')).toBeVisible();
  await expect(plain.locator('.voyage-pin')).toBeVisible();
  await expect(plain.locator('.scene-control')).toBeHidden();
});
