const scenes = [
  ['ha-giang','Đi chậm','miền Bắc.','Hà Giang',76,'Hà Giang 4 ngày, 2 người, 6 triệu'],
  ['sa-pa','Men theo','mùa lúa.','Sa Pa',77,'Sa Pa 3 ngày, ở homestay'],
  ['ninh-binh','Xuôi dòng','non nước.','Ninh Bình',56,'Ninh Bình cuối tuần, đi thuyền'],
  ['ha-long','Giữa ngàn','đảo đá.','Vịnh Hạ Long',36,'Hạ Long 2 ngày cùng gia đình'],
  ['hoi-an','Hẹn nhau','phố cổ.','Hội An',55,'Hội An 3 ngày, thích ẩm thực'],
  ['da-lat','Đón sớm','trên đồi.','Đà Lạt',40,'Đà Lạt 4 ngày, thích săn mây'],
  ['phu-quoc','Theo nắng','ra khơi.','Phú Quốc',45,'Phú Quốc 3 ngày, nghỉ dưỡng']
];
const $ = selector => document.querySelector(selector);
const stage = $('.voyage-stage');
const title = $('.hero-header-box');
const prompt = $('#voyage-prompt');
const form = $('.voyage-form');
const pause = $('#scene-pause');
const wide = matchMedia('(min-width: 841px) and (pointer:fine)');
const lite = navigator.connection?.saveData || navigator.hardwareConcurrency <= 2 || navigator.deviceMemory < 4;
let index = 0, sequence = 0, timer, paused = !!lite || TravelMotion.reduced;
let interactive = false;
let visible = true, disposed = false, verge, loading = false, failed = false, effects;

function canRun() {
  return visible && !document.hidden && !disposed && !paused && !form.matches(':focus-within');
}
function sync() {
  clearTimeout(timer);
  const running = canRun();
  stage.classList.toggle('moving',running && !TravelMotion.reduced && !lite);
  pause.setAttribute('aria-label',paused ? 'Phát trình chiếu' : 'Tạm dừng trình chiếu');
  pause.firstElementChild.className = 'fa-solid fa-' + (paused ? 'play' : 'pause');
  if (running) timer = setTimeout(() => selectScene((index + 1) % scenes.length), 12500);
  const useGL = interactive && running && !TravelMotion.reduced && index === 0 && wide.matches && !lite;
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
    failed = true; // The first image is an independent HTML poster.
  } finally { loading=false; }
}
async function selectScene(next) {
  const turn = ++sequence;
  clearTimeout(timer);
  if (next === index) return sync();
  const [id, lead, italic, locationName, focus, example] = scenes[next];
  const photo = new Image();
  photo.alt = '';
  photo.className = 'landscape';
  photo.sizes = '100vw';
  const path = '/images/2027/' + id;
  photo.srcset = path + '-sm.webp 840w, ' + path + '.webp ' + (id==='hoi-an'?1280:1672) + 'w';
  photo.src = path + '.webp';
  photo.style.objectPosition = focus + '% center';
  try { await photo.decode(); } catch {
    if (turn === sequence) { paused = true; toast.error('Chưa tải được ảnh. Hãy thử lại.'); sync(); }
    return;
  }
  if (turn !== sequence || disposed) return;
  const old = stage.querySelector('.current');
  stage.insertBefore(photo,stage.querySelector('canvas'));
  index = next;
  $('h1 span').textContent = lead;
  $('h1 em').textContent = italic;
  $('.voyage-pin span').textContent = locationName;
  $('.voyage-pin').href = '/explore.html?q=' + encodeURIComponent(locationName);
  prompt.placeholder = 'Ví dụ: ' + example + '…';
  document.querySelectorAll('[data-scene]').forEach((button,i) => button.setAttribute('aria-pressed',String(i===next)));
  if (!TravelMotion.reduced) title.animate([{opacity:.15,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:550,easing:'ease-out'});
  old.style.transform = getComputedStyle(old).transform;
  old.classList.remove('current');
  photo.classList.add('current');
  if (TravelMotion.reduced) old.remove();
  else {
    photo.animate([{opacity:0},{opacity:1}],{duration:950,easing:'ease-out'});
    old.style.opacity='1';
    old.style.animationPlayState='paused';
    setTimeout(() => old.remove(),1000);
  }
  sync();
}
document.querySelectorAll('[data-scene]').forEach(button => {
  button.onclick = () => { paused = true; selectScene(Number(button.dataset.scene)); };
});
pause.onclick = () => { paused = !paused; sync(); };
form.addEventListener('focusin',sync);
form.addEventListener('focusout',() => queueMicrotask(sync));
form.onsubmit = e => {
  e.preventDefault();
  const note = prompt.value.trim() || scenes[index][3];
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
  } else { paused=!!lite; startEffects(); }
  sync();
});
window.addEventListener('pagehide',() => {
  disposed=true;
  sequence++;
  sync();
  observer.disconnect();
  verge?.dispose(); verge=null;
  effects?.revert(); effects=null;
});
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  disposed=false;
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
