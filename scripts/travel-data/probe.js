'use strict';
// Only URLs from the public catalog, only approved providers. Never follow redirects or download photos.
const fs = require('node:fs');
const { setTimeout: wait } = require('node:timers/promises');
const { createHash } = require('node:crypto');
const [input, output, budget='50'] = process.argv.slice(2);
const digest = url => createHash('sha256').update(url).digest('hex');
const done = new Set(fs.existsSync(output) ? fs.readFileSync(output,'utf8').split('\n').filter(Boolean).map(line=>JSON.parse(line).hash) : []);
const hosts = new Set(['thumb.wikimedia.org','upload.wikimedia.org','live.staticflickr.com','canthotourism.vn','mythainguyen.vn','mytuyenquang.vn','vinhlongtourist.vn','bentreriverside.com','banhcanhtrangbang.vn','hmongvillage.com.vn','www.flchotelsresorts.com','help.jollibee.com.vn','nongthon.vietnamtourism.gov.vn']);
async function run(){
  let remaining = Number(budget);
  const paused = new Set();
  for (const raw of new Set(fs.readFileSync(input,'utf8').split(/\r?\n/).filter(Boolean))) {
    const url = new URL(raw);
    const hash = digest(raw);
    if (done.has(hash) || paused.has(url.host) || url.protocol!=='https:' || url.username || url.password || url.port ||
        !(hosts.has(url.host) || /^[a-z]+\.muongthanh\.com$/.test(url.host))) continue;
    let status, mime;
    for(let attempt=0;attempt<2;attempt++){
      if (!(remaining-->0)) return;
      await wait(700*(attempt+1));
      try {
        const response = await fetch(url,{method:'HEAD',redirect:'manual',signal:AbortSignal.timeout(7000),
          headers:{'user-agent':'TravelTripCatalog/1.0 (+https://github.com/thd1032006/AI_TravelMate)'}});
        status=response.status;
        mime=response.headers.get('content-type')?.split(';')[0];
        if (status===429 || status===403) paused.add(url.host);
        if (status<500) break;
      } catch { status='network'; }
    }
    fs.appendFileSync(output, JSON.stringify({hash,status,mime,at:new Date().toISOString()})+'\n');
  }
}
run().catch(e=>{console.error(e.message);process.exitCode=1});
