const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const out=path.join(process.argv[2],'snap.json');
 const points=JSON.parse(fs.readFileSync(path.join(__dirname,'changes.json'),'utf8')).filter(x=>x.kind==='point');
 const results=fs.existsSync(out)?JSON.parse(fs.readFileSync(out)):{};
 for(const p of points.slice(0,5)){
  if(results[p.id])continue;
  await require('node:timers/promises').setTimeout(2600);
  const url='https://routing.openstreetmap.de/routed-car/nearest/v1/driving/'+p.lng+','+p.lat+'?number=1';
  const res=await fetch(url,{signal:AbortSignal.timeout(12000),headers:{'User-Agent':'TravelTripCatalog/1.0 (+https://github.com/thd1032006/AI_TravelMate)'}});
  if(!res.ok){console.log(res.status);break}
  const {distance,location,name}=(await res.json()).waypoints[0];
  results[p.id]={distance,location,name,url};console.log(p.id,distance,name);
  fs.writeFileSync(out,JSON.stringify(results,null,2));
 }
})();
