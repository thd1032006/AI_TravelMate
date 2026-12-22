'use strict';
const path=require('node:path');
const {chromium}=require('@playwright/test');
const fs=require('node:fs');
const {requireIsolation}=require('./community-test-client');
const {spawnSync}=require('node:child_process');
const folder=path.resolve('reports/travel-trip-2027');
requireIsolation();
for (const page of process.argv.slice(2)) {
  const [name,mode]=page.split('-');
  const cmd=path.join(folder,'build/node_modules/lighthouse/cli/index.js');
  const out=path.join(folder,'build/lh-'+page+'.json');
  const result=spawnSync(process.execPath,[cmd,'http://127.0.0.1:'+process.env.PORT+'/'+name+'.html','--output=json','--output-path='+out,'--quiet','--chrome-flags=--headless --disable-gpu --disable-extensions --no-first-run','--only-categories=performance,accessibility,best-practices,seo',...(mode==='desktop'?['--preset=desktop']:[])],{encoding:'utf8',timeout:130000,windowsHide:true,env:{...process.env,CHROME_PATH:chromium.executablePath()}});
  if (result.status !== 0 || !fs.existsSync(out)) { console.error('No report',result.status,result.stderr?.slice(-380)); process.exitCode=1;continue; }
  const r=JSON.parse(fs.readFileSync(out)), keys=['first-contentful-paint','largest-contentful-paint','cumulative-layout-shift','total-blocking-time','total-byte-weight'];
  const summary={version:r.lighthouseVersion,mode:r.configSettings.formFactor,page:name,when:r.fetchTime,
    scores:Object.fromEntries(Object.entries(r.categories).map(([k,v])=>[k,Math.round(v.score*100)])),
    metrics:Object.fromEntries(keys.map(k=>[k,r.audits[k]?.numericValue])),
    findings:Object.values(r.audits).filter(a=>a.score===0 && a.scoreDisplayMode==='binary').map(a=>a.id)};
  fs.writeFileSync(path.join(folder,'lh-'+page+'.json'),JSON.stringify(summary,null,2));console.log(summary);
}