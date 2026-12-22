'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,expect}=require('@playwright/test');
const {requireIsolation}=require('./community-test-client');
requireIsolation();
const captures='reports/travel-trip-2027/screenshots/';
test('Liên hệ và gọi lại giữ nền sáng trên điện thoại và máy tính',async t=>{
  fs.mkdirSync(captures,{recursive:true});
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const ctx=await browser.newContext({baseURL:'http://127.0.0.1:'+process.env.PORT,colorScheme:'dark',reducedMotion:'reduce'});
  await ctx.addInitScript(()=>{for(const key of ['traveltrip_theme_preference','travelmate_theme','theme'])localStorage.setItem(key,'dark');});
  const p=await ctx.newPage();
  p.setDefaultTimeout(7000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  for(const width of [320,345,390,768,1024,1440]){
    const mobile=width<=1024;
    await p.setViewportSize({width,height:width<390?660:860});
    await p.goto('/explore.html');
    await expect(p.locator('html')).toHaveCSS('color-scheme','light only');
    await expect(p.locator('[data-theme-switch],.theme-switch,.theme-switch-drawer')).toHaveCount(0);
    if(mobile) {
      await p.click('#mobile-menu-btn');
      await p.click('.tt-mobile-contact');
    } else await p.click('#hotline-button');
    const popup=p.locator('#hotline-popup');
    const form=p.locator('#hotline-callback-form');
    await expect(popup).toBeVisible();
    await expect(form).toBeHidden();
    await expect(popup).toHaveCSS('background-color','rgb(255, 255, 255)');
    await expect(p.locator('.hotline-working-hours strong')).toHaveCSS('color','rgb(122, 56, 9)');
    for(const mode of ['contact','form']){
      if(mode==='form') {
        await p.click('#hotline-toggle-callback');
        await expect(form).toBeVisible();
        await expect(p.locator('#hotline-cb-name')).toBeFocused();
        await expect(p.locator('#hotline-cb-msg')).toHaveCSS('background-color','rgb(255, 255, 255)');
      }
      assert.ok(await popup.evaluate(el=>{
        const b=el.getBoundingClientRect();
        return el.scrollWidth<=el.clientWidth+1 && b.x>=0 && b.right<=innerWidth+1 && b.top>=0 && b.bottom<=innerHeight+1;
      }),mode+' overflow '+width);
      if(process.env.TT_CONTRAST && width===390){
        const {AxeBuilder}=require('../reports/travel-trip-2027/build/node_modules/@axe-core/playwright');
        const audit=await new AxeBuilder({page:p}).include('#hotline-popup').withRules(['color-contrast','label','button-name']).analyze();
        assert.deepEqual(audit.violations.flatMap(rule=>rule.nodes.map(n=>n.target)),[]);
      }
      if([390,1440].includes(width))await popup.screenshot({path:captures+'support-'+mode+'-'+width+'.png',animations:'disabled'});
    }
    if(width===390) {
      await p.fill('#hotline-cb-name','Kiểm thử hỗ trợ');
      await p.fill('#hotline-cb-phone','0987654321');
      await p.fill('#hotline-cb-msg','Kiểm tra yêu cầu trong môi trường cô lập.');
      const sent=p.waitForResponse(r=>r.url().includes('/support/requests')&&r.request().method()==='POST');
      await p.click('#hotline-cb-submit');
      assert.ok((await sent).ok());
      await expect(p.locator('#hotline-cb-status')).toContainText(/tiếp nhận|thành công/i);
    }
    await p.click('#hotline-toggle-callback');
    await expect(form).toBeHidden();
    if(width===320)await p.keyboard.press('Escape');
    else await p.click('#hotline-close');
    await expect(popup).toBeHidden();
  }
  assert.deepEqual(errors,[]);
});
