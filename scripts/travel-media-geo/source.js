const fs=require('node:fs'),path=require('node:path');
(async()=>{for(const [i,title] of process.argv.slice(3).entries()){
 const url='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(title.replaceAll(' ','_'));
 const res=await fetch(url,{headers:{'User-Agent':'TravelTripCatalog/1.0 (+https://github.com/thd1032006/AI_TravelMate)'},signal:AbortSignal.timeout(16000)});
 const s=await res.text();
 const img=s.match(/class="fullImageLink"[^>]*><a href="([^"]+)/)?.[1];
 const text=s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
 console.log(title,res.status,img,text.slice(text.indexOf('Original file'),text.indexOf('Original file')+970),text.match(/https:\/\/creativecommons.org\/licenses\/[^ "]+/g)?.slice(0,2));
 fs.writeFileSync(path.join(process.argv[2],'source'+i+'.json'),JSON.stringify({title,url,img,text}));
 if(res.status===429)break;
 await require('node:timers/promises').setTimeout(1100);
}})();
