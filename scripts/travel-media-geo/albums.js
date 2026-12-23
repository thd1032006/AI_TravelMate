const fs=require('node:fs'), path=require('node:path');
const folder=process.argv[2];
(async()=>{
 for(const id of process.argv.slice(3)){
  await require('node:timers/promises').setTimeout(900);
  const res=await fetch('https://ai-travelmate-pl1o.onrender.com/api/v1/places/'+encodeURIComponent(id)+'/images',{signal:AbortSignal.timeout(25000)});
  if(!res.ok){console.log(id,res.status);break;}
  const {data}=await res.json();
  if(!Array.isArray(data))throw Error('unknown album');
  console.log(id,data.length);
  fs.appendFileSync(path.join(folder,'albums.jsonl'),JSON.stringify({id,count:data.length,at:new Date()})+'\n');
 }
})();
