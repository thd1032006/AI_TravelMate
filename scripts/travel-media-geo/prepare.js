// Only after checking subject, license, existing references and empty public album.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
(async()=>{
 const dir=fs.realpathSync(process.argv[2]);
 if(path.dirname(dir)!==fs.realpathSync(require('node:os').tmpdir())||!path.basename(dir).startsWith('trip-audit-'))throw Error('Temporary staging only');
 for(const n of process.argv.slice(3)){
  if(!/^\d+$/.test(n))throw Error('Index');
  const {img}=JSON.parse(fs.readFileSync(path.join(dir,'source'+n+'.json')));
  const url=img.split('?')[0];
  if(!url.startsWith('https://upload.wikimedia.org/wikipedia/commons/'))throw Error('Origin');
  const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(30000),headers:{'User-Agent':'TravelTripCatalog/1.0 (+https://github.com/thd1032006/AI_TravelMate)'}});
  if(!res.ok||res.headers.get('content-type')!=='image/jpeg'||Number(res.headers.get('content-length'))>12000000)throw Error(res.status);
  let size=0;const chunks=[];
  for await(const chunk of res.body){size+=chunk.length;if(size>12000000)throw Error('Limit');chunks.push(chunk)}
  const data=Buffer.concat(chunks);
  const source=sharp(data,{limitInputPixels:30000000,failOn:'warning'}).rotate();
  const meta=await source.metadata();
  if(meta.format!=='jpeg')throw Error('format');
  for(const width of [600,1440]){
   const buffer=await source.clone().resize({width,withoutEnlargement:true}).jpeg({quality:88}).toBuffer();
   fs.writeFileSync(path.join(dir,n+'-'+width+'.jpg'),buffer,{flag:'wx'});
  }
  console.log(n,size,meta.width,meta.height,require('node:crypto').createHash('sha256').update(data).digest('hex'));
  await require('node:timers/promises').setTimeout(1200);
 }
})();
