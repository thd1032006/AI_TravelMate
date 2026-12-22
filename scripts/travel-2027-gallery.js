'use strict';
// Generate a local, standalone index. Never enumerate arbitrary files or include server logs.
const fs = require('node:fs');
const path = require('node:path');
const folder = path.resolve(__dirname,'../reports/travel-trip-2027');
const pages = {
  index:'Trang chủ', explore:'Khám phá', 'hot-destinations':'Điểm đến nổi bật',
  'destination-detail':'Cẩm nang điểm đến', 'my-travel-map':'Bản đồ du lịch cá nhân',
  planner:'Lập kế hoạch', 'trip-detail':'Chi tiết lịch trình', 'my-trips':'Chuyến đi của tôi',
  community:'Cộng đồng', review:'Viết đánh giá', news:'Tin tức', weather:'Thời tiết',
  login:'Đăng nhập',register:'Đăng ký',profile:'Hồ sơ',
  'admin-login':'Đăng nhập quản trị','admin-dashboard':'Quản trị','404':'Trang không tìm thấy'
};
const more = {
  'support-contact-390.png':'Liên hệ hỗ trợ','support-form-390.png':'Yêu cầu gọi lại',
  'planner-map-mobile.jpg':'Bản đồ lịch trình trên điện thoại',
  'profile-owner-desktop.png':'Hồ sơ có ảnh bìa','profile-owner-mobile.png':'Hồ sơ trên điện thoại',
  'profile-owner-reduced.png':'Hồ sơ khi thiết bị bật chế độ tối','profile-crop.png':'Cắt ảnh đại diện',
  'profile-cover.png':'Chỉnh ảnh bìa','profile-public.png':'Hồ sơ công khai'
};
function card(file,name) {
  const src = 'screenshots/'+file;
  if (!fs.existsSync(path.join(folder,src))) throw new Error('Thiếu ảnh '+file);
  return '<a href="'+src+'" target="_blank" rel="noopener"><span>'+name+' ↗</span><img src="'+src+'" loading="lazy" alt="'+name+'"></a>';
}
const sets = ['desktop','mobile','more'].map((mode,i)=>{
  const items=i===2 ? Object.entries(more).map(([file,title])=>card(file,title)) :
    Object.entries(pages).map(([slug,title],n)=>card(slug+'-'+mode+'.jpg', String(n+1).padStart(2,'0')+' · '+title));
  return '<section id="'+mode+'" '+(i?'hidden':'')+'>'+items.join('\n')+'</section>';
});
fs.writeFileSync(path.join(folder,'gallery.html'),`<!doctype html>
<html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Travel Trip 2027 · 18 màn hình</title>
<style>
*{box-sizing:border-box}body{background:#fbf8ef;color:#06352a;margin:0;font:16px/1.5 system-ui,sans-serif}
header{padding:36px 5vw;background:#073628;color:white}header b{letter-spacing:.15em;color:#ffd28b}
h1{font:italic clamp(2rem,4vw,4rem) Georgia;margin:12px 0}p{max-width:75ch;margin:4px 0}
nav{padding:14px 5vw;position:sticky;top:0;background:#fbf8ef;display:flex;gap:8px;flex-wrap:wrap;box-shadow:0 4px 20px #07362809}
button{font:inherit;cursor:pointer;background:none;color:inherit;border-radius:30px;padding:9px 15px;border:1px solid #b8c6b9}
button[aria-pressed=true]{background:#073628;color:white}a{color:inherit;text-decoration:none;display:block;min-width:0;font-weight:650}
section:not([hidden]){display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,480px),1fr));gap:28px;padding:22px 5vw 8vh}
#mobile{grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}
img{width:100%;height:auto;display:block;border-radius:14px;margin-top:10px;border:1px solid #c8d4c9}
#desktop img{aspect-ratio:1440/900}#mobile img{aspect-ratio:390/844}#more img{max-height:75vh;object-fit:contain;object-position:top left;border:none}
a:focus-visible,button:focus-visible{outline:3px solid #bf4900;outline-offset:3px}
</style><header><b>TRAVEL TRIP · 2027</b><h1>18 màn hình, một hành trình</h1>
<p>Ảnh chụp từ Chromium với tài khoản và lịch trình kiểm thử riêng. Chọn ảnh để mở bản đầy đủ trong thẻ mới.</p></header>
<nav aria-label="Chọn bộ ảnh"><button aria-pressed="true" aria-controls="desktop">Máy tính · 1440</button>
<button aria-pressed="false" aria-controls="mobile">Điện thoại · 390</button>
<button aria-pressed="false" aria-controls="more">Hỗ trợ, bản đồ và hồ sơ</button></nav>
${sets.join('\n')}
<script>
const buttons=document.querySelectorAll('button');
for(const b of buttons)b.onclick=()=>{
  for(const item of buttons){
    item.setAttribute('aria-pressed',String(item===b));
    document.getElementById(item.getAttribute('aria-controls')).hidden=item!==b;
  }
  scrollTo(0,0);
};
</script></html>`);
