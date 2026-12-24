'use strict';
const assert=require('node:assert/strict');
const changes=require('./changes.json');
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({browser,base,get,out,db}){
 const results=[];
 const vacant=await db.all("SELECT c.place_id,c.destination_id FROM candidate_places c WHERE c.is_active AND c.image_url IS NULL AND EXISTS (SELECT 1 FROM place_images i WHERE i.place_id=c.place_id AND i.status='active' AND i.is_verified_location AND NOT i.is_illustration)");
 const fetched=new Map();
 for(const x of vacant){
   if(!fetched.has(x.destination_id)) fetched.set(x.destination_id,await get('places/search?destination='+x.destination_id+'&includeCuisine=true&limit=100'));
   const record=fetched.get(x.destination_id).find(p=>p.place_id===x.place_id);
   assert(record?.image_url && (await get('places/'+x.place_id+'/images')).some(i=>i.url===record.image_url),x.place_id);
 }
 console.log('Reused photos',vacant.length);
 for(const p of changes){
  const row=await get('places/'+p.id);
  const found=(await get('places/search?destination='+p.did+'&q='+encodeURIComponent(p.name))).find(a=>a.place_id===p.id);
  assert(found,p.id);
  if(p.kind==='point'){
    assert.equal(found.lat,p.lat);
    assert.equal(row.lng,p.lng);
    results.push({id:p.id,lat:found.lat,lng:row.lng});
    continue;
  }
  assert.equal(found.image_url,p.url);
  assert.equal(row.image_url,p.url);
  const album=await get('places/'+p.id+'/images');
  assert.equal(album.length,1);
  assert.equal(album[0].url,p.url);
  const {cover}=await get('reviews/cover?destinationId='+p.did+'&placeId='+p.id+'&placeName='+encodeURIComponent(p.name));
  assert.equal(cover.url,p.url);
  for(const width of [1366,390]){
    const page=await browser.newPage({viewport:{width,height:850},isMobile:width===390,hasTouch:width===390});
    page.setDefaultTimeout(6000);
    await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
    await page.goto(base+'/destination-detail.html?id='+p.did,{waitUntil:'domcontentloaded'});
    const img=page.locator('img.attraction-img[src="'+p.url+'"]').first();
    await img.waitFor({state:'attached'});
    await page.locator('[data-tab="tab-attractions"]').first().evaluate(b=>b.click());
    const data=await img.evaluate(async el=>{
      await el.decode();
      return {width:el.naturalWidth,height:el.naturalHeight,alt:el.alt,fit:getComputedStyle(el).objectFit,src:el.getAttribute('src'),credit:el.parentElement.querySelector('a')?.href};
    });
    assert.equal(data.width,p.width);
    assert.equal(data.height,p.height);
    assert(data.credit?.startsWith('https://commons.wikimedia.org/'));
    await img.scrollIntoViewIfNeeded();
    await img.screenshot({path:path.join(out,p.url.split('/').at(-1)+'-'+width+'.png')});
    results.push({id:p.id,viewport:width,...data});
    console.log(p.id,width,data.fit);
    await page.close();
  }
 }
 fs.writeFileSync(path.join(out,'ui.json'),JSON.stringify(results,null,2));
};
