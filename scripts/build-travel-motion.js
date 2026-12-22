'use strict';
// Optional refresh of committed browser bundles. Install esbuild in a separate tools folder.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const {buildSync} = require(require.resolve('esbuild',{paths:[root,path.join(root,'reports/travel-trip-2027/build')]}));
const out = path.join(root, 'public/vendor/scene');
fs.mkdirSync(out,{recursive:true});
for (const [name, contents] of Object.entries({
  'three': 'export {WebGLRenderer,Scene,PerspectiveCamera,Mesh,BufferGeometry,Float32BufferAttribute,ShaderMaterial,DoubleSide,Vector2} from "three";',
  'scroll': 'export {gsap} from "gsap"; export {ScrollTrigger} from "gsap/ScrollTrigger";'
})) {
  buildSync({ stdin:{ contents,resolveDir:root },outfile:path.join(out,name+'.js'),
    bundle:true,minify:true,legalComments:'inline',platform:'browser',format:'esm',target:'es2020' });
}
fs.copyFileSync(path.join(root,'node_modules/three/LICENSE'),path.join(out,'LICENSE-three.txt'));
