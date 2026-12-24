'use strict';
const test = require('node:test');
const fs = require('node:fs');
const { chromium, expect } = require('@playwright/test');
const { member, requireIsolation, api, adminSession } = require('./community-test-client');
requireIsolation();

test('Bìa địa điểm trên máy tính và điện thoại', async () => {
  const user = await member('Du khách thử nghiệm');
  const admin = await adminSession();
  const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const executablePath = process.env.CHROME_BIN ||
    (!fs.existsSync(chromium.executablePath()) && fs.existsSync(chromePath) ? chromePath : undefined);
  const browser = await chromium.launch({
    executablePath,
    args:['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']
  });
  try {
    for (const width of [1366,390]) {
      const page = await browser.newPage({baseURL:'http://127.0.0.1:'+process.env.PORT,
        viewport:{width,height:900}, hasTouch:width===390});
      page.setDefaultTimeout(8500);
      await page.goto('/destination-detail.html?id=3#tab-attractions',{waitUntil:'domcontentloaded'});
      const link = page.locator('.attraction-card').filter({hasText:'Hẻm vực Tu Sản và Sông Nho Quế'}).first().locator('a[href*="review.html"]');
      await expect(link).toHaveCount(1);
      await page.goto(await link.getAttribute('href'),{waitUntil:'domcontentloaded'});
      await page.fill('#login-email',user.email);
      await page.fill('#login-password',user.password);
      await page.click('#login-submit-btn');
      await expect(page.locator('#review-place-name')).toHaveValue(/Nho Quế/);
      await page.locator('#review-date').fill('2026-10');
      await expect(page.locator('#review-cover')).toContainText('Ảnh địa điểm');
      await expect(page.locator('#review-cover img')).toHaveAttribute('src',/nho-que/);
      await page.locator('#review-cover img').evaluate(img=>img.decode());
      await expect(page.locator('#char-counter')).toHaveText('0 / 2000 ký tự');
      await page.locator('#review-date').blur();
      await page.evaluate(() => window.scrollTo(0,0));
      if (process.env.REVIEW_CAPTURE) {
        await page.locator('.review-stage').screenshot({path:'reports/reviews/'+process.env.REVIEW_CAPTURE+'-'+width+'.png'});
      }
      await page.locator('#review-date').fill('');
      await expect(page.locator('#char-counter')).toHaveText('0 / 2000 ký tự');
      await page.locator('#review-date').fill('2026-10');
      if (width === 390) {
        await page.click('#camera-btn');
        await page.waitForFunction(() => document.querySelector('#camera-video').videoWidth > 0);
        await page.click('#capture-btn');
        await expect(page.locator('#image-preview img')).toHaveCount(1);
        const photos = await Promise.all(Array.from({length:9}, async (_,i) => ({
          name:'anh-'+i+'.png',mimeType:'image/png',
          buffer:await require('sharp')({create:{width:25,height:25,channels:3,background:{r:20*i,g:100,b:30}}}).png().toBuffer()
        })));
        await page.setInputFiles('#file-input',photos);
        await expect(page.locator('#author-count')).toHaveText('10 / 10');
        await page.click('[data-rating="4"]');
        await page.fill('#review-title','Cuối tuần trên sông Nho Quế');
        await page.fill('#review-content','Đường xuống sông dốc, bạn nên đi sớm để có thời gian nghỉ trước khi lên thuyền.');
        const posted = page.waitForResponse(r => r.url().endsWith('/reviews') && r.request().method()==='POST');
        await page.click('#submit-btn');
        const result = await (await posted).json();
        expect(result.success,result.error).toBe(true);
        expect(result.data.galleryCount).toBe(11);
        const id = result.data.communityPostId;
        expect((await api('/admin/community/'+id+'/approve',admin,'PATCH',{approved:true})).status).toBe(200);
        await page.route('**/tuyenquang-deo-ma-pi-leng-nho-que.jpg',r=>r.abort());
        await page.reload({waitUntil:'domcontentloaded'});
        await expect(page.locator('#review-cover')).toContainText('Ảnh minh họa tỉnh/thành');
        await page.goto('/destination-detail.html?id=3',{waitUntil:'domcontentloaded'});
        for (const tab of ['articles','featured-places']) {
          await page.click('#mobile-sidebar-toggle');
          await page.click('[data-tab="tab-'+tab+'"]');
          const card = page.locator('#tab-'+tab+' [data-post-id="'+id+'"].article-card');
          await expect(card).toContainText('Cuối tuần trên sông Nho Quế');
          await expect(card).toContainText('11');
          await expect(card.locator('img.article-img')).toHaveAttribute('src',/tuyenquang-cover/);
        }
        await page.click('.btn-open-province-post[data-post-id="'+id+'"]');
        await expect(page.locator('#tt-pr-meta')).toContainText('Tháng đi 10/2026');
        const slides = page.locator('#tt-pr-gallery .tt-gallery-slide');
        await expect(slides).toHaveCount(11);
        await slides.first().tap();
        await page.locator('.tt-photo [data-do=prev]').tap();
        await expect(page.locator('.tt-photo output')).toHaveText('11/11');
        await expect(page.locator('.tt-photo img')).toHaveAttribute('src',result.data.images.at(-1));
        await page.locator('.tt-photo img').evaluate(img => img.decode());
        await page.locator('.tt-photo [data-do=close]').tap();
        await page.goto('/community.html?tab=review',{waitUntil:'domcontentloaded'});
        await page.locator('.post-card[data-id="'+id+'"] [aria-label="Sửa bài"]').click();
        const remove = page.locator('#post-image-preview-strip .review-image-remove');
        await expect(remove).toHaveCount(10);
        for (let i=0;i<10;i++) await remove.first().click();
        const saved = page.waitForResponse(r=>r.url().endsWith('/community/'+id) && r.request().method()==='PUT');
        await page.click('#btn-submit-post');
        expect((await saved).status()).toBe(200);
        await page.reload({waitUntil:'domcontentloaded'});
        const detail = (await api('/community/'+id,user)).data;
        expect(detail.galleryImages).toEqual([result.data.coverImage]);
        expect(detail.visitMonth).toBe('2026-10');
        const db = require('../database/db').openLocalDatabase(process.env.TRAVEL_TRIP_DB_PATH);
        try {
          await db.run(`WITH RECURSIVE seq(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM seq WHERE i<65)
            INSERT INTO community_trips(user_id,title,destinations,destination_id,post_type,status)
              SELECT ?,'Bài mới '||i,'["Tuyên Quang"]',3,'blog','published' FROM seq`,user.id);
        } finally { db.close(); }
        await page.goto('/destination-detail.html?id=3',{waitUntil:'domcontentloaded'});
        await expect(page.locator('#nav-badge-featured-places')).toHaveText('1');
        await expect(page.locator('#nav-badge-articles')).toHaveText('66');
        await page.click('#mobile-sidebar-toggle');
        await page.click('[data-tab="tab-articles"]');
        const more = page.locator('#tab-articles [data-more-posts]');
        for (let i=1;i<=5;i++) {
          await more.click();
          await expect(page.locator('.province-article-card')).toHaveCount(Math.min(66,12*(i+1)));
        }
        await expect(more).toHaveCount(0);
        await expect(page.locator('.province-article-card[data-post-id="'+id+'"]')).toHaveCount(1);
      }
      await page.close();
    }

    // Verify trip itineraries stay only in Kinh nghiệm du khách, while specific-place reviews >= 4★ also show in Địa điểm nổi bật
    const tripRes = await api('/trips',admin,'POST',{
      title:'Bắc Ninh → Hà Nội · 3 ngày 2 đêm',
      startingLocation:'Bắc Ninh',
      destination:'Hà Nội',
      destinations:[{name:'Hà Nội'}],
      status:'completed',
      duration:3
    });
    expect(tripRes.status).toBe(201);
    const tripPost = await api('/community',admin,'POST',{
      postType:'trip',
      tripId:tripRes.data.id,
      expectedVersion:tripRes.data.version,
      category:'ECO',
      title:'Bắc Ninh → Hà Nội · 3 ngày 2 đêm',
      content:'Hành trình từ Bắc Ninh đến Hà Nội với nhiều điểm tham quan thú vị.',
      rating:5
    });
    expect(tripPost.status).toBe(201);

    const lowPlaceRev = await api('/reviews',admin,'POST',{
      destinationId:1,
      placeName:'Hồ Hoàn Kiếm và Đền Ngọc Sơn',
      rating:3,
      title:'Hồ Hoàn Kiếm cuối tuần hơi đông',
      content:'Không gian quanh hồ đẹp nhưng cuối tuần buổi tối rất đông khách tham quan.'
    });
    expect(lowPlaceRev.status).toBe(201);

    const highPlaceRev = await api('/reviews',admin,'POST',{
      destinationId:1,
      placeName:'Hồ Hoàn Kiếm và Đền Ngọc Sơn',
      rating:5,
      title:'Hồ Hoàn Kiếm sáng sớm tuyệt đẹp',
      content:'Đi dạo quanh hồ lúc sáng sớm rất yên bình, không khí trong lành dễ chịu.'
    });
    expect(highPlaceRev.status).toBe(201);

    const desktopPage = await browser.newPage({baseURL:'http://127.0.0.1:'+process.env.PORT, viewport:{width:1366,height:900}});
    desktopPage.setDefaultTimeout(8500);
    await desktopPage.goto('/destination-detail.html?id=1',{waitUntil:'domcontentloaded'});
    await expect(desktopPage.locator('#nav-badge-featured-places')).toHaveText('1');
    await expect(desktopPage.locator('#nav-badge-articles')).toHaveText('3');

    await desktopPage.click('[data-tab="tab-featured-places"]');
    await expect(desktopPage.locator('#featured-places-list-container .article-card[data-post-id="'+highPlaceRev.data.communityPostId+'"]')).toHaveCount(1);
    await expect(desktopPage.locator('#featured-places-list-container .article-card[data-post-id="'+lowPlaceRev.data.communityPostId+'"]')).toHaveCount(0);
    await expect(desktopPage.locator('#featured-places-list-container .article-card[data-post-id="'+tripPost.data.id+'"]')).toHaveCount(0);

    await desktopPage.click('[data-tab="tab-articles"]');
    await expect(desktopPage.locator('#articles-list-container .province-article-card[data-post-id="'+highPlaceRev.data.communityPostId+'"]')).toHaveCount(1);
    await expect(desktopPage.locator('#articles-list-container .province-article-card[data-post-id="'+lowPlaceRev.data.communityPostId+'"]')).toHaveCount(1);
    await expect(desktopPage.locator('#articles-list-container .province-article-card[data-post-id="'+tripPost.data.id+'"]')).toHaveCount(1);
    await desktopPage.close();
  } finally { await browser.close(); }
});
