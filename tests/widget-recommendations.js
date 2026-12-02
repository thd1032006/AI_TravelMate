'use strict';
const { chromium, expect } = require('@playwright/test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
require('./community-test-client').requireIsolation();

async function run() {
  const installed = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || (fs.existsSync(installed) ? installed : undefined) });
  try {
    const page = await browser.newPage({baseURL: 'http://127.0.0.1:'+process.env.PORT});
    page.on('dialog',dialog=>dialog.accept());
    await page.goto('/register.html?redirect=/community.html',{waitUntil:'domcontentloaded'});
    const password=randomUUID()+'Aa!';
    await page.locator('#reg-name').fill('Kiểm thử gợi ý');
    await page.locator('#reg-email').fill(randomUUID()+'@example.test');
    await page.locator('#reg-password').fill(password);
    await page.locator('#reg-confirm-password').fill(password);
    await page.locator('#reg-terms').check();
    await page.locator('#register-submit-btn').click();
    await page.waitForURL(u=>u.pathname==='/community.html',{waitUntil:'domcontentloaded'});
    await expect(page.locator('#community-empty-box')).toBeVisible();
    await page.locator('.travel-assistant-launch').click();
    const panel=page.locator('#travel-assistant-panel');
    async function ask(message) {
      await panel.getByRole('textbox').fill(message);
      const [res]=await Promise.all([
        page.waitForResponse(r=>r.url().endsWith('/api/v1/chat') && r.request().method()==='POST',{timeout:90000}),
        panel.locator('form [type=submit]').click()
      ]);
      const body=await res.json();
      assert.ok(body.data?.reply,JSON.stringify(body));
      const bubble=panel.locator('[data-role=assistant]').last();
      await expect(bubble).toHaveText(body.data.reply);
      const titles=await bubble.evaluate(el=>{
        const titles=[];
        for(let next=el.nextElementSibling;next && !next.dataset.role;next=next.nextElementSibling){
          const title=next.querySelector('h3');
          if(title && title.getBoundingClientRect().height>0)titles.push(title.textContent);
        }
        return titles;
      });
      const data=body.data;
      const history=res.request().postDataJSON().history;
      const lastAssistant=history.filter(m=>m.role==='assistant').at(-1);
      if (lastAssistant && res.request().postDataJSON().context.recommendations?.lastPlaces?.length) {
        assert.deepEqual(lastAssistant.cards,res.request().postDataJSON().context.recommendations.lastPlaces);
      }
      console.log(JSON.stringify({message,reply:await bubble.innerText(),titles,regions:data.places.map(p=>p.destinationName),
        requestContext:res.request().postDataJSON().context,intent:data.intent,place:data.place?.name}));
      return {data,titles};
    }
    const clear=async()=>{await panel.locator('[data-act=clear]').click();await expect(panel.locator('[data-role=assistant]')).toHaveCount(0);};
    for(const q of ['tôi muốn đi du lịch gợi ý địa điểm','tỉnh thành khác','gợi ý'])await ask(q);
    if(process.argv.includes('--trace'))return;
    await clear();
    const general=await ask('gợi ý địa điểm du lịch');
    assert.equal(new Set(general.data.places.map(p=>p.destinationId)).size,3);
    for(const region of ['Hà Nội','Ninh Bình']){
      await clear();
      const first=await ask('Muốn tham quan '+region);
      assert.ok(first.titles.length && first.data.places.every(p=>p.destinationName===region));
      const changed=await ask('tỉnh thành khác');
      const more=await ask('gợi ý');
      for(const turn of [changed,more]){
        assert.ok(turn.titles.length && turn.data.places.every(p=>p.destinationName!==region));
        assert.deepEqual(turn.titles,turn.data.places.map(p=>p.name));
        for(const title of turn.titles)assert.ok(turn.data.reply.includes(title));
      }
      assert.ok(more.titles.every(title=>!changed.titles.includes(title)));
    }
    await clear();
    const hanoi=await ask('Muốn tham quan Hà Nội');
    const other=await ask('chỗ khác ở Hà Nội');
    assert.ok(other.titles.length && other.data.places.every(p=>p.destinationName==='Hà Nội' && !hanoi.titles.includes(p.name)));
    await clear();
    const sea=await ask('Muốn đi biển'),excluded=new Set(sea.data.places.map(p=>p.destinationId));
    assert.ok(sea.titles.length && sea.titles.every(title=>!/^biển (hồ|mây|giới)/iu.test(title)));
    for(const q of ['đổi tỉnh đi','gửi đi']){
      const turn=await ask(q);
      assert.ok(turn.titles.length && turn.data.places.every(p=>!excluded.has(p.destinationId)));
      assert.ok(turn.data.context.recommendations.interests.includes('biển'));
    }
    const back=await ask('Thôi quay lại Hà Nội');
    assert.equal(back.data.context.destination,'Hà Nội');
    await clear();
    assert.equal(new Set((await ask('gợi ý địa điểm du lịch')).data.places.map(p=>p.destinationId)).size,3);
    await clear();
    const origin=await ask('Mình ở Hà Nội, muốn đi biển');
    assert.equal(origin.data.context.startingLocation,'Hà Nội');
    assert.ok(origin.titles.length && origin.data.places.every(p=>p.destinationName!=='Hà Nội'));
    await clear();
    const scarce=await ask('Gợi ý đi biển ở Cao Bằng');
    assert.equal(scarce.titles.length,0);
    assert.match(scarce.data.reply,/mở rộng phạm vi/);
    await clear();
    await page.goto('/weather.html?placeId=dest:1',{waitUntil:'domcontentloaded'});
    await page.locator('.travel-assistant-launch').click();
    const afterWeather=await ask('gợi ý địa điểm du lịch');
    assert.equal(afterWeather.data.context.destination,null);
    assert.equal(new Set(afterWeather.data.places.map(p=>p.destinationId)).size,3);
  }finally{await browser.close();}
}
run().catch(err=>{console.error(err);process.exitCode=1;});
