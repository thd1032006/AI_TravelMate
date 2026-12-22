require('./community-test-client').requireIsolation();
const {chromium} = require('playwright');
(async()=>{ const b=await chromium.launch();try{
const p=await b.newPage({viewport:{width:1366,height:800}});
await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:')||!r.request().url().startsWith('http')?r.continue():r.abort());
p.on('pageerror',e=>console.log(e.message));
for (const f of ['index','explore','login','register','weather','news']){
await p.goto('http://127.0.0.1:'+process.env.PORT+'/'+f+'.html');await p.waitForTimeout(500);
console.log(p.url(),await p.title());await p.screenshot({path:'reports/travel-trip-2027/baseline/'+f+'.jpg',quality:78})}
}finally{await b.close()}})()