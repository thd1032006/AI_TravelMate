'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const root = path.resolve(__dirname,'../public');
const read = file=>fs.readFileSync(path.join(root,file),'utf8');
const init = read('js/header-init.js');
function openPage(getItem) {
  const context = {document:{documentElement:{dataset:{}}},window:{},localStorage:{getItem}};
  vm.runInNewContext(init,context);
  return context;
}

test('Mọi trang giao diện khai báo nền sáng trước khi khởi tạo thanh điều hướng',()=>{
  const pages=fs.readdirSync(root).filter(f=>f.endsWith('.html') && read(f).includes('/css/main.css'));
  assert.ok(pages.length>=18);
  for(const file of pages) {
    const page=read(file);
    assert.match(page,/<meta name="color-scheme" content="only light">[\s\S]*header-init\.js/,file);
    assert.doesNotMatch(page,/theme-switcher|theme-toggle|data-theme|profile-theme/,file);
  }
});
test('CSS trang không nạp lại chế độ tối hoặc điều khiển màu',()=>{
  const main=read('css/main.css');
  assert.doesNotMatch(main,/theme-toggle|dark-mode-fixes/);
  assert.match(read('css/01-settings/travel-2027.css'),/color-scheme:\s*only light/);
  assert.doesNotMatch(init,/matchMedia|ThemeSwitcher|themechange|colorScheme|data-theme/);
});
test('Không đọc tùy chọn màu cũ hoặc thay đổi dữ liệu đăng nhập',()=>{
  const keys=[];
  const tab=openPage(key=>{keys.push(key);return key.includes('theme')?'dark':null;});
  assert.deepEqual(keys,['travelmate_user','user']);
  assert.equal(tab.document.documentElement.dataset.auth,'guest');
  assert.equal(tab.document.documentElement.dataset.theme,undefined);
});
test('Giữ khởi tạo tài khoản và thông báo của người dùng cũ',()=>{
  const tab=openPage(key=>key==='travelmate_user'?'{"id":22,"name":"Hạ"}':null);
  assert.equal(tab.window.__TT_PREHYDRATE_USER.name,'Hạ');
  assert.equal(tab.document.documentElement.dataset.auth,'user');
  assert.match(init,/notification-bell/);
});
test('Khởi tạo trang khách ngay cả khi bộ nhớ trình duyệt bị khóa',()=>{
  const tab=openPage(()=>{throw Error('Storage unavailable');});
  assert.equal(tab.document.documentElement.dataset.auth,'guest');
});
test('Hồ sơ vẫn có thể giảm chuyển động mà không có tùy chọn màu',()=>{
  assert.match(read('profile.html'),/id="profile-motion"/);
  assert.match(read('js/pages/profile.js'),/TravelMotion\.setReduced/);
  assert.doesNotMatch(read('js/pages/profile.js'),/ThemeSwitcher|profile-theme/);
});
