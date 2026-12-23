'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { chromium } = require('playwright');
const path = require('node:path');

test('Lịch mới không nhận lịch sử, đề xuất hoặc phản hồi đến muộn từ lịch đã hủy', async t => {
  const app = express();
  app.use(express.static(path.join(__dirname, '../public')));
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  t.after(() => browser.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const page = await browser.newPage();
  page.setDefaultTimeout(6000);
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/js/auth-guard.js') return route.fulfill({contentType:'application/javascript',body:''});
    if (url.origin !== base) return route.abort();
    if (url.pathname.startsWith('/api/')) return route.fulfill({json:{success:true,data:[]}});
    return route.continue();
  });
  await page.goto(base+'/planner.html', {waitUntil:'domcontentloaded'});
  await page.evaluate(() => {
    window.chats = [];
    window.replies = [];
    API.trips.generateItinerary = async input => {
      const name = input.destinations[0].name;
      return {data:{...input, destination:name, days:[{id:'day-1',day:1,destinations:[name],activities:[]}]}};
    };
    const request = API.request;
    API.request = (url,opts) => {
      if (url !== '/chat') return request.call(API,url,opts);
      window.chats.push(JSON.parse(opts.body));
      return new Promise((resolve,reject) => window.replies.push({resolve,reject}));
    };
  });
  async function generate(name) {
    await page.fill('#start-location','Hà Nội');
    await page.fill('#primary-destination',name);
    await page.fill('#start-date','2027-08-01');
    await page.fill('#end-date','2027-08-01');
    await page.click('#generate-ai-btn');
    await page.waitForSelector('#planner-inline-chat-input');
  }
  const input = page.locator('#planner-inline-chat-input');
  const log = page.locator('#planner-inline-chat-log');
  async function send(text) {
    await input.fill(text);
    await page.click('#planner-inline-chat-send');
  }
  await generate('Hồ Chí Minh');
  await send('Đi đâu ở TP.HCM?');
  await page.evaluate(() => window.replies[0].resolve({data:{reply:'Dinh Độc Lập',draft:window.chats[0].draft}}));
  await page.waitForSelector('#planner-inline-chat-proposal');
  await send('Gợi ý thêm');
  assert.equal((await page.evaluate(() => window.chats[1].history)).length,3);
  await page.click('#planner-back');
  await generate('Đà Nẵng');
  assert.equal(await log.locator('.planner-chat-msg').count(),0);
  assert.equal(await input.isEnabled(),true);
  assert.equal(await page.isVisible('#planner-inline-chat-proposal'),false);
  await send('Ăn gì ở Đà Nẵng?');
  const chat = await page.evaluate(() => window.chats[2]);
  assert.equal(chat.draft.destination,'Đà Nẵng');
  assert.deepEqual(chat.history,[{role:'user',content:chat.message}]);
  await page.evaluate(() => window.replies[1].resolve({data:{reply:'Chợ Bến Thành',draft:window.chats[1].draft}}));
  assert.equal(await input.isDisabled(),true);
  assert.equal(await page.isVisible('#planner-inline-chat-proposal'),false);
  assert.doesNotMatch(await log.innerText(),/Bến Thành|Độc Lập/);
  await page.evaluate(() => window.replies[2].resolve({data:{reply:'Mì Quảng'}}));
  await send('Câu hỏi còn chờ');
  await page.click('#planner-back');
  await generate('Đà Nẵng');
  await page.evaluate(() => window.replies[3].reject(new Error('Lỗi từ lịch cũ')));
  assert.equal(await input.inputValue(),'');
  assert.equal(await page.locator('#planner-inline-chat-status').innerText(),'');
  await input.fill('Tin chưa gửi');
  await page.click('#planner-back');
  await generate('Đà Nẵng');
  assert.equal(await input.inputValue(),'');
  assert.equal(await log.locator('.planner-chat-msg').count(),0);
});
