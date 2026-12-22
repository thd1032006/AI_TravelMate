'use strict';
// Manual smoke test with real providers. Uses generated accounts and a private SQLite backup.
require('dotenv').config({path:'.env.local'});require('dotenv').config();
const fs=require('node:fs'), os=require('node:os'),path=require('node:path');
const {once}=require('node:events'),{randomUUID}=require('node:crypto');
const { openLocalDatabase } = require('../database/db'),express=require('express');
const fetchActual=global.fetch, observed=[];
global.fetch=async(resource,options)=>{
  const host=new URL(resource).hostname;
  try {const response=await fetchActual(resource,options);observed.push({host,status:response.status});return response;}
  catch(e){observed.push({host,error:e.cause?.code || e.name});throw e;}
};
(async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'traveltrip-smoke-'));
  let server, db;
  try {
    process.env.TRAVEL_TRIP_DB_PATH=path.join(dir,'smoke.db');
    const source=openLocalDatabase(path.join(__dirname,'../database/travelmate.db'),{readonly:true});
    try {await source.backup(process.env.TRAVEL_TRIP_DB_PATH);}finally{source.close();}
    db=require('../database/db');await db.initSchema();
    const app=express();app.use(express.json());app.use('/auth',require('../api/routes/auth.db').router);app.post('/chat',require('../api/routes/chat.db'));
    server=app.listen(0,'127.0.0.1');await once(server,'listening');
    const url='http://127.0.0.1:'+server.address().port;
    const send=(route,body,token)=>fetchActual(url+route,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)}).then(r=>r.json());
    const {user}=await send('/auth/register',{name:'QA',email:randomUUID()+'@example.test',password:randomUUID()+'Qa!'});
    const count=async ()=>(await db.getDb().get('SELECT count(*) n FROM trips WHERE user_id=?', user.id)).n;
    const before=await count(), message='Hà Nội chuẩn bị mưa rồi thì nên đổi du lịch chỗ khác k?';
    const result=await send('/chat',{message,context:{pendingPlan:true},draft:{destination:'Hà Nội',duration:2,days:[{},{}]},
      history:[{role:'assistant',content:'Mình đề xuất đổi sáng ngày 2.'}]},user.token);
    console.log(JSON.stringify({message,reply:result.data?.reply,intent:result.data?.intent,weather:result.data?.weather?.status,
      draft:Boolean(result.data?.draft),before,after:await count(),providers:observed,error:result.error},null,2));
    const scenarios=[
      ['B','Mai Hà Nội có mưa không?','thế có nên đi Hồ Tây chiều mai ko?'],
      ['C','Hà Nội với Ninh Bình, cuối tuần nên đi đâu nếu thích thiên nhiên?'],
      ['D','Mình có 2 triệu, đi 2 người từ Hà Nội thì nên đi đâu gần?','có chỗ nào yên tĩnh hơn k?']
    ];
    for (const [label,...questions] of scenarios) {
      const history=[];let context={};
      for (const question of questions) {
        const start=observed.length;
        const turn=await send('/chat',{message:question,context,history},user.token);
        const data=turn.data;
        console.log(JSON.stringify({label,question,intent:data?.intent,reply:data?.reply,preferences:data?.context?.preferences,
          providers:observed.slice(start),error:turn.error}));
        if(!data || data.draft || await count()!==before) {process.exitCode=1;break;}
        context=data.context;
        history.push({role:'user',content:question},{role:'assistant',content:data.reply});
      }
    }
    if (!result.success || result.data?.draft || before!==await count() || !['api.open-meteo.com','generativelanguage.googleapis.com'].every(h=>observed.some(x=>x.host===h && x.status===200))) process.exitCode=1;
  } finally { if(server){server.close();await once(server,'close');} db?.close();fs.rmSync(dir,{recursive:true,force:true,maxRetries:5}); }
})().catch(e=>{console.error(e.message);process.exitCode=1;});
