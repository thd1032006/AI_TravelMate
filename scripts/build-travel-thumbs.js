'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');

async function run() {
  const src = path.resolve(__dirname,'../public/images/places');
  const dir = path.resolve(src,'../2027/cards');
  await fs.mkdir(dir,{recursive:true});
  await sharp(path.join(dir,'../sa-pa.webp')).resize({width:640}).webp({quality:66})
    .toFile(path.join(dir,'sa-pa.webp'));
  for (const file of await fs.readdir(src)) {
    if (!/^[a-z]+-cover\.jpg$/.test(file)) continue;
    await sharp(path.join(src,file)).autoOrient().resize({width:720,withoutEnlargement:true})
      .webp({quality:76}).toFile(path.join(dir,file.replace('.jpg','.webp')));
  }
}
run().catch(err=>{ console.error(err); process.exitCode=1; });
