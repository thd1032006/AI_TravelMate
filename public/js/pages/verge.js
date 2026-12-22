// Perspective geometry for wind-blown grass on the near side of the pass.
// The photograph and HTML stay independent of the vertex displacement.
import { WebGLRenderer, Scene, PerspectiveCamera, Mesh, BufferGeometry,
  Float32BufferAttribute, ShaderMaterial, DoubleSide, Vector2 } from '/vendor/scene/three.js';

export function createVerge(stage, canvas, gl) {
  const renderer = new WebGLRenderer({ canvas, context:gl, alpha:true, antialias:true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.35));
  renderer.setClearColor(0x000000,0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(45,1,.1,30);
  const pointer = new Vector2(), tilt = new Vector2();
  const time = {value:0};
  const layers = [];
  // Stable distribution on page restore.
  let seed = 17;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const depth of [4.8,3.4,2.1]) {
    const vertices = [], coords = [], indices = [];
    const height = 2 * Math.tan(Math.PI/8) * depth;
    for (let j=0; j<88; j++) {
      const x = rand()*.82;
      const y = -.53 - rand()*.044;
      const z = (rand()-.5)*.08;
      const length = (.06 + rand()*.16)*(1-.78*x);
      const yaw = (rand()-.48)*1.54;
      const lean = (rand()-.52)*.15;
      const base = vertices.length/3;
      const width = .0007 + rand()*.0026;
      for (let k=0;k<=9;k++) {
        const t=k/9, bend=lean*t*t;
        for (const side of [-1,1]) {
          const edge = width*(1-t)*side;
          vertices.push((x+bend+edge*Math.cos(yaw))*height, (y+length*t-.015*t*t)*height,(z+edge*Math.sin(yaw)+t*t*.033)*height);
          coords.push(side,t);
        }
        const v=base+2*k;
        if(k<9) indices.push(v,v+1,v+2,v+1,v+3,v+2);
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position',new Float32BufferAttribute(vertices,3));
    geometry.setAttribute('uv',new Float32BufferAttribute(coords,2));
    geometry.setIndex(indices);
    const material = new ShaderMaterial({
      uniforms:{time, distanceFactor:{value:depth/5}}, side:DoubleSide, transparent:true, depthWrite:false,
      vertexShader:`
        uniform float time;
        varying vec2 leaf;
        varying float light;
        void main() {
          vec3 p=position;
          leaf=uv;
          float phase=p.x*3.0+p.z*2.0;
          float wind=sin(time*1.28+phase)+0.4*sin(1.8*time-2.0*phase);
          p.x+=uv.y*uv.y*0.024*wind;
          light=0.5+0.5*sin(phase*7.0+wind*0.3);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);
        }`,
      fragmentShader:`
        uniform float distanceFactor;
        varying vec2 leaf;
        varying float light;
        void main(){
          float rim=smoothstep(.6,1.,leaf.x);
          vec3 stem=mix(vec3(.015,.048,.009),vec3(.2,.26,.017),light*leaf.y);
          vec3 sun=vec3(.96,.48,.08);
          gl_FragColor=vec4(mix(stem,sun,rim*.8*leaf.y),.62*distanceFactor+.21);
          #include <colorspace_fragment>
        }`
    });
    const grass = new Mesh(geometry,material);
    grass.position.z=-depth;
    grass.frustumCulled=false;
    scene.add(grass);
    layers.push({grass,height});
  }
  const resize = new ResizeObserver(() => {
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h) return;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    for(const {grass,height} of layers) grass.position.x=-height*camera.aspect*.52;
  });
  resize.observe(stage);
  const onPointer = e => pointer.set(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5);
  const center = () => pointer.set(0,0);
  window.addEventListener('pointermove',onPointer,{passive:true});
  document.documentElement.addEventListener('pointerleave',center);
  stage.append(canvas);
  let last, running=false;
  function frame(now) {
    const delta=last ? Math.min((now-last)*.001,.05) : 0;
    last=now;
    time.value+=delta;
    tilt.lerp(pointer,1-Math.exp(-delta*4));
    camera.position.set(.13*tilt.x,-.045*tilt.y,-.04*Math.sin(.22*time.value));
    renderer.render(scene,camera);
  }
  function run(visible) {
    if (running === visible) return;
    running=visible;
    last=0;
    canvas.classList.toggle('live',visible);
    renderer.setAnimationLoop(visible ? frame : null);
  }
  function dispose() {
    run(false);
    resize.disconnect();
    window.removeEventListener('pointermove',onPointer);
    document.documentElement.removeEventListener('pointerleave',center);
    for(const {grass} of layers) {grass.geometry.dispose();grass.material.dispose();}
    renderer.dispose();
    canvas.remove();
  }
  return {run,dispose};
}
