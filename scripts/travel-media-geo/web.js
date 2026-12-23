'use strict';
const fs=require('node:fs'),path=require('node:path'),wait=require('node:timers/promises').setTimeout;
const folder=path.join(process.argv[2],'web');
fs.mkdirSync(folder,{recursive:true});
const base='https://ai-travelmate-pl1o.onrender.com/api/v1/';
async function get(url){
 for(let i=0;i<2;i++){
  await wait(650*(i+1));
  try{
   const res=await fetch(base+url,{signal:AbortSignal.timeout(16000),redirect:'error'});
   if([403,429].includes(res.status))process.exit(2);
   if(res.ok)return (await res.json()).data;
  }catch{}
 }
 throw Error(url);
}
(async()=>{
 for(const id of (process.argv.length>3 ? process.argv.slice(3).map(Number) : [...new Set([3,8,33,...Array.from({length:34},(_,i)=>i+1)])])){
  const f=path.join(folder,id+'.json');
  if(fs.existsSync(f) && process.argv.length===3)continue;
  try{
   const {name,attractions,cuisine,candidatePlaces}=await get('destinations/'+id);
   const search=[];
   for(let p=1;p<=10;p++){
    const items=await get('places/search?includeCuisine=true&destination='+id+'&page='+p+'&limit=100');
    search.push(...items);
    if(items.length<100)break;
   }
   fs.writeFileSync(f,JSON.stringify({id,name,attractions,cuisine,candidatePlaces,search,at:new Date()}));
   console.log(id,candidatePlaces.length,search.length);
  }catch(e){console.log('unavailable',id,e.message)}
 }
})();
