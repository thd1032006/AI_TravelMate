const {scenes,shuffle,key,image,first}=window.TravelScenes;
const timing={cycle:5000,fade:650,title:400,approach:5800,timeout:6000};
const $ = selector => document.querySelector(selector);
const stage = $('.voyage-stage');
const title = $('.hero-header-box');
const prompt = $('#voyage-prompt');
const form = $('.voyage-form');
const pause = $('#scene-pause');
const wide = matchMedia('(min-width: 841px) and (pointer:fine)');
const lite = navigator.connection?.saveData || navigator.hardwareConcurrency <= 2 || navigator.deviceMemory < 4;
let order=TravelScenes.order, index=-1, current=null, sequence=0, timer=null;
let paused=!!lite || TravelMotion.reduced, pending=false, preload=first;
let interactive=false, visible=true, disposed=false, verge, loading=false, failed=false, effects;
const broken=new Set();
stage.style.setProperty('--approach',timing.approach+'ms');

function canRun() {
  return visible && !document.hidden && !disposed && !paused && !form.matches(':focus-within');
}
function sync() {
  const running=canRun();
  if (!running) { clearTimeout(timer); timer=null; }
  else if (current && !pending && timer===null && scenes.length-broken.size>1) {
    timer=setTimeout(()=>advance(false),timing.cycle);
    const next=order[index+1];
    if (!lite && !TravelMotion.reduced && next && !broken.has(next.id) && preload?.dataset.id!==next.id) {
      preload=image(next,'low');
    }
  }
  stage.classList.toggle('moving',running && !TravelMotion.reduced && !lite);
  pause.setAttribute('aria-label',paused ? 'Phát trình chiếu' : 'Tạm dừng trình chiếu');
  pause.firstElementChild.className='fa-solid fa-'+(paused?'play':'pause');
  const useGL = interactive && running && !TravelMotion.reduced && current?.id==='ha-giang' && wide.matches && !lite;
  verge?.run(useGL);
  if (useGL && !verge && !failed && !loading) startVerge();
}

async function startVerge() {
  loading = true;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2',{alpha:true,antialias:true,failIfMajorPerformanceCaveat:true});
    if (!gl) { failed = true; return; }
    const {createVerge} = await import('./verge.js');
    if (disposed) return;
    verge = createVerge(stage,canvas,gl);
    canvas.addEventListener('webglcontextlost', () => {
      failed = true;
      verge?.dispose();
      verge = null;
    },{once:true});
    sync();
  } catch {
    failed = true; // The landscape remains usable without WebGL.
  } finally { loading=false; }
}
function render(scene,photo) {
  const old=stage.querySelector('.current');
  if (!current) {
    try { sessionStorage.setItem(key,scene.id); } catch {}
  }
  current=scene;
  photo.classList.add('current');
  stage.insertBefore(photo,stage.querySelector('canvas'));
  $('h1 span').textContent=scene.lead;
  $('h1 em').textContent=scene.italic;
  $('.voyage-pin span').textContent=scene.name;
  $('.voyage-pin').href=scene.href;
  prompt.placeholder='Ví dụ: '+scene.example+'…';
  $('.scene-count').textContent=(index+1)+' / '+scenes.length;
  for (const button of dots) button.setAttribute('aria-pressed',String(button.dataset.scene===scene.id));
  $('.voyage').classList.add('ready');
  if (!old) return;
  old.classList.remove('current');
  if (TravelMotion.reduced || lite) { old.remove(); return; }
  title.getAnimations().forEach(a=>a.cancel());
  title.animate([{opacity:.55},{opacity:1}],{duration:timing.title,easing:'ease-out'});
  const fade=photo.animate([{opacity:0},{opacity:1}],{duration:timing.fade,easing:'ease-out'});
  fade.finished.then(()=>old.remove(),()=>old.remove());
}

async function decode(photo) {
  let timeout;
  try {
    await Promise.race([photo.decode(),new Promise((_,reject)=>{
      timeout=setTimeout(reject,timing.timeout);
    })]);
  } finally { clearTimeout(timeout); }
}

async function advance(manual,requested=index+1) {
  const turn=++sequence;
  clearTimeout(timer);
  timer=null;
  pending=true;
  let round=order, next=requested;
  try {
    // At most the rest of this round and one full pass, even when every image fails.
    for (let count=0; count<scenes.length*2; count++,next++) {
      if (next>=round.length) {
        round=shuffle(current?.id);
        next=0;
      }
      const scene=round[next];
      if (current===scene) {
        if (manual) return;
        continue;
      }
      if (!manual && broken.has(scene.id)) continue;
      const photo=preload?.dataset.id===scene.id ? preload : image(scene,'auto');
      preload=null;
      try { await decode(photo); }
      catch {
        if (turn!==sequence) return;
        broken.add(scene.id);
        if (broken.size===scenes.length) break;
        if (manual) { toast.error('Chưa tải được ảnh. Hãy thử lại.'); return; }
        continue;
      }
      if (turn!==sequence || disposed || (current && !manual && !canRun())) return;
      broken.delete(scene.id);
      order=round;
      index=next;
      render(scene,photo);
      return;
    }
    paused=true;
    if (!current) $('.voyage').classList.add('ready');
  } finally {
    if (turn===sequence) { pending=false; sync(); }
  }
}

function choose(i) {
  paused=true;
  sync();
  advance(true,i);
}
$('.scene-control').hidden=false;
const dots=order.map(scene=>{
  const button=document.createElement('button');
  button.type='button';
  button.dataset.scene=scene.id;
  button.setAttribute('aria-label',scene.name);
  button.onclick=()=>choose(order.indexOf(scene));
  pause.before(button);
  return button;
});
$('#scene-prev').onclick=()=>choose((index+order.length-1)%order.length);
$('#scene-next').onclick=()=>choose((index+1)%order.length);
pause.onclick = () => {
  paused=!paused;
  if (!paused) {
    broken.clear();
    if (!current && !pending) advance(false);
  }
  sync();
};
form.addEventListener('focusin',sync);
form.addEventListener('focusout',() => queueMicrotask(sync));
form.onsubmit = e => {
  e.preventDefault();
  const note = prompt.value.trim() || current?.name || order[0].name;
  try { sessionStorage.setItem('traveltrip:planner-prompt',note); }
  catch { toast.error('Trình duyệt chặn lưu bản nháp. Bạn có thể mở Lập kế hoạch trên thanh điều hướng.'); return; }
  location.assign('/planner.html?new=1');
};
$('#voyage-advice').onclick = () => {
  if (window.TravelAssistant) TravelAssistant.open({ question: prompt.value.trim() });
  else toast.info('Trợ lý đang tải. Vui lòng thử lại sau vài giây.');
};
const observer = new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  document.body.classList.toggle('tt-intro',entry.intersectionRatio > .75);
  sync();
},{threshold:[0,.75]});
observer.observe($('.voyage'));
document.addEventListener('visibilitychange',sync);
wide.addEventListener('change',sync);
// Defer GPU work until the first pointer interaction on a suitable display.
window.addEventListener('pointermove',() => { interactive = true; sync(); }, {once:true,passive:true});
window.addEventListener('traveltrip:motion',() => {
  if (TravelMotion.reduced) {
    paused = true;
    effects?.revert(); effects = null;
    verge?.dispose(); verge = null;
  } else { startEffects(); }
  sync();
});
window.addEventListener('pagehide',() => {
  disposed=true;
  sequence++;
  pending=false;
  sync();
  observer.disconnect();
  verge?.dispose(); verge=null;
  effects?.revert(); effects=null;
});
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  disposed=false;
  if (!current) advance(false);
  observer.observe($('.voyage'));
  sync(); startEffects();
});
async function startEffects() {
  if (lite || TravelMotion.reduced || disposed || effects) return;
  try {
    const {gsap,ScrollTrigger} = await import('/vendor/scene/scroll.js');
    if (TravelMotion.reduced || disposed || effects) return;
    gsap.registerPlugin(ScrollTrigger);
    effects = gsap.context(() => {
      gsap.from('.home-story[data-province]',{y:24,opacity:.55,duration:.8,stagger:.09,
        ease:'power2.out',scrollTrigger:{trigger:'.home-stories',start:'top 92%',once:true}});
      gsap.fromTo('.home-map > img',{yPercent:-5,scale:1.12},{yPercent:5,ease:'none',
        scrollTrigger:{trigger:'.home-map',start:'top bottom',end:'bottom top',scrub:true}});
    });
  } catch { /* All links and sections render without animation. */ }
}
advance(false);
sync();
(window.requestIdleCallback || setTimeout)(startEffects);

async function loadStories() {
  const grid = $('#home-featured-trips-grid');
  try {
    const posts = await API.community.list({sort:'newest'});
    for (const post of (posts?.data || posts || []).slice(0,3)) {
      const card = document.createElement('a');
      card.className='home-story';
      card.href='/community.html?post='+encodeURIComponent(post.id);
      const image = post.coverImage || post.cover_image;
      if (image && /^(?:\/[^/]|https:\/\/)/i.test(image)) {
        const cover = new Image();
        cover.loading='lazy'; cover.alt=''; cover.width=840; cover.height=472;
        cover.onerror=()=>cover.remove();
        cover.src=image;
        card.append(cover);
      }
      const label = document.createElement('span');
      const heading = document.createElement('strong');
      heading.textContent=post.title;
      label.append(heading);
      if (/^\/api\/auth\/photos\/[\w.-]+$/.test(post.userAvatar)) {
        const wrap=document.createElement('span');
        wrap.className='tt-avatar';
        const avatar = new Image(36,36);
        avatar.alt=''; avatar.loading='lazy'; avatar.src=post.userAvatar;
        avatar.onerror=()=>wrap.remove();
        wrap.append(avatar);
        label.append(wrap);
      }
      label.append(post.userName || 'Thành viên Travel Trip');
      card.append(label);
      grid.append(card);
    }
    $('#home-community').hidden = !grid.childElementCount;
  } catch {
    const retry = document.createElement('button');
    retry.className='btn btn-secondary';
    retry.textContent='Tải lại bài viết';
    retry.onclick=()=>{grid.replaceChildren();loadStories();};
    grid.append(retry);
    $('#home-community').hidden = false;
  }
}
if (API.auth.getCurrentUser()) loadStories();
API.destinations.list({view:'names'}).then(items => {
  document.querySelectorAll('[data-province]').forEach(link => {
    const item = items.find(d => d.name === link.dataset.province && d.is_active !== 0);
    if (item) link.href='/destination-detail.html?id='+encodeURIComponent(item.id);
  });
}).catch(() => { /* Fall back to the normal explore search. */ });
fetch('/components/footer.html').then(r => r.ok ? r.text() : '').then(html => {
  $('#site-footer-container').innerHTML=html;
}).catch(()=>{});
