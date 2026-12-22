
'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  const $ = id => document.getElementById(id);
  const form = $('profile-info-form');
  const fields = $('profile-fields');
  const edit = $('edit-profile');
  const actions = form.querySelector('.profile-actions');
  const visibility = $('profile-public');
  const session = API.auth.getCurrentUser();
  let owner, dirty = false;
  if (!session) return;

  // Place support after account fields so touch targets never overlap. Dragging still works.
  const dock = document.querySelector('.profile-help-dock');
  function moveSupport() {
    const assistant = document.querySelector('.travel-assistant');
    const hotline = $('hotline-float');
    if (assistant && !dock.contains(assistant)) {
      dock.querySelector('strong').after(assistant);
      const launch = assistant.querySelector('.travel-assistant-launch');
      launch.addEventListener('pointermove', () => {
        if (launch.hasAttribute('data-dragging')) launch.classList.add('undocked');
      });
      assistant.querySelector('[data-act="reset"]')?.addEventListener('click', () => launch.classList.remove('undocked'));
    }
    if (hotline && !dock.contains(hotline)) dock.append(hotline);
    if (assistant && hotline) observer.disconnect();
  }
  const observer = new MutationObserver(moveSupport);
  observer.observe(document.body,{childList:true});
  moveSupport();

  function status(parent,text,failed=false) {
    const note = parent.querySelector('.pf-status');
    note.textContent = text;
    note.dataset.error = String(failed);
  }
  function syncSession(token) {
    const current = API.auth.getCurrentUser();
    if (!current || current.id !== owner.id) return;
    const name = owner.display_name || owner.name;
    const user = {
      ...current, name, avatar:owner.avatar || name[0].toUpperCase(), bio:owner.bio,
      preferences:{...current.preferences,interests:owner.interests,travelStyle:owner.travel_style},
      token:token || current.token
    };
    for (const key of ['travelmate_user','user']) localStorage.setItem(key,JSON.stringify(user));
    window.dispatchEvent(new CustomEvent('traveltrip:profile-updated',{detail:user}));
  }
  function refreshProfile(data,notify=true) {
    owner = data;
    window.renderProfileIdentity(data);
    $('prof-display-bio').textContent = data.bio || 'Bạn chưa thêm lời giới thiệu.';
    $('view-public').href = '/traveler.html?id='+data.id;
    $('view-public').hidden = !data.profile_public;
    visibility.checked = data.profile_public;
    if (notify) {
      syncSession();
      // No personal data travels over the notification channel.
      localStorage.setItem('traveltrip:profile-change', String(Date.now()));
    }
  }
  function saveInfo(changes) {
    return API.request('/auth/profile',{
      method:'PUT', headers:{ 'X-Profile-Owner': String(owner.id) }, body:JSON.stringify(changes)
    });
  }
  try {
    const {data} = await API.request('/auth/profile');
    if (data.id !== session.id) throw Error('Tài khoản đã thay đổi.');
    refreshProfile(data,false);
    syncSession();
  } catch {
    $('prof-display-name').textContent = 'Hồ sơ cá nhân';
    $('profile-load-error').hidden = false;
    $('retry-profile').onclick = () => location.reload();
    return;
  }
  $('admin-badge-notice').hidden = owner.role !== 'admin';
  $('change-cover').disabled = $('change-avatar').disabled = false;
  window.setupProfilePhotos(() => owner,refreshProfile);
  document.querySelector('.profile-layout').hidden = false;
  $('profile-logout').onclick = () => {
    if (dirty && !confirm('Đăng xuất và bỏ các thay đổi chưa lưu?')) return;
    dirty = false;
    API.auth.logout();
  };
  window.addEventListener('storage',event => {
    if (event.key && !['travelmate_user','traveltrip:profile-change'].includes(event.key)) return;
    if (API.auth.getCurrentUser()?.id !== owner.id) {
      dirty = false;
      location.reload();
    } else if (event.key === 'traveltrip:profile-change') {
      API.request('/auth/profile').then(({data})=>{
        if (data.id !== owner.id) return;
        refreshProfile(data,false);
        if (!dirty) resetInfo();
        else status(form,'Hồ sơ đã thay đổi trong tab khác. Chọn Khôi phục để lấy bản mới.',true);
      }).catch(() => window.appAlert?.('Chưa đồng bộ được hồ sơ. Hãy tải lại trang.','error'));
    }
  });
  window.addEventListener('beforeunload',event => {
    if (!dirty) return;
    event.preventDefault();
    event.returnValue = '';
  });

  const inputs = Array.from(fields.elements).filter(input => input.name);
  const interests = value => value.split(',').map(item=>item.trim()).filter(Boolean);
  function validate(input) {
    let error = '';
    const value = input.value.trim();
    if (input.name === 'name' && !value) error = 'Hãy nhập họ và tên.';
    if (input.name === 'phone' && value && !/^\+?\d{7,15}$/.test(value.replace(/[\s().-]/g,'')))
      error = 'Số điện thoại cần có từ 7 đến 15 chữ số.';
    if (input.name === 'birth_date' && (input.validity.rangeOverflow || input.validity.rangeUnderflow || input.validity.badInput))
      error = 'Ngày sinh không hợp lệ.';
    if (input.name === 'interests' && (interests(value).length > 20 || interests(value).some(i=>i.length>60)))
      error = 'Nhập tối đa 20 sở thích, mỗi mục tối đa 60 ký tự.';
    input.setCustomValidity(error);
    input.setAttribute('aria-invalid',String(Boolean(error)));
    input.parentElement.querySelector('small').textContent = error;
  }
  $('prof-birth_date').max = new Date().toISOString().slice(0,10);
  for (const unit of window.VietnamAdmin2025?.UNITS || []) $('province-list').append(new Option(unit.name,unit.name));
  function baseline(field) {
    return field.name === 'interests' ? owner.interests.join(', ') : owner[field.name] || '';
  }
  for (const input of inputs) {
    const note = document.createElement('small');
    note.setAttribute('role','status');
    input.parentElement.append(note);
    input.oninput = () => {
      validate(input);
      dirty = inputs.some(field=>field.value !== baseline(field));
      status(form,'');
    };
  }
  function resetInfo() {
    for (const input of inputs) {
      input.value = baseline(input);
      validate(input);
    }
    dirty = false;
    status(form,'');
  }
  function setEditing(enabled) {
    fields.disabled = !enabled;
    edit.hidden = enabled;
    actions.hidden = !enabled;
    resetInfo();
    if (enabled) $('prof-name').focus();
  }
  setEditing(false);
  edit.onclick = () => setEditing(true);
  $('reset-profile').onclick = resetInfo;
  $('cancel-profile').onclick = () => { setEditing(false); edit.focus(); };
  form.onsubmit = async event => {
    event.preventDefault();
    if (fields.disabled) return;
    const changes = Object.fromEntries(new FormData(form));
    delete changes.email;
    changes.interests = interests(changes.interests);
    fields.disabled = actions.inert = true;
    status(form,'Đang lưu thay đổi…');
    try {
      const {data} = await saveInfo(changes);
      refreshProfile(data);
      setEditing(false);
      status(form,'Đã lưu thay đổi.');
      window.appAlert?.('Đã cập nhật thông tin cá nhân.','success');
    } catch (err) {
      fields.disabled = false;
      status(form,err.status ? err.message : 'Không thể lưu. Kiểm tra kết nối rồi thử lại.',true);
    } finally { actions.inert = false; }
  };

  visibility.onchange = async () => {
    const panel = $('tab-privacy');
    visibility.disabled = true;
    status(panel,'Đang lưu…');
    try {
      const {data} = await saveInfo({profile_public:visibility.checked});
      refreshProfile(data);
      status(panel,visibility.checked ? 'Đã công khai hồ sơ.' : 'Đã chuyển hồ sơ sang chế độ riêng tư.');
    } catch {
      visibility.checked = owner.profile_public;
      status(panel,'Không thể cập nhật quyền riêng tư. Vui lòng thử lại.',true);
    } finally { visibility.disabled = false; }
  };

  const motion = $('profile-motion');
  const updateMotion = () => { motion.checked = Boolean(window.TravelMotion?.reduced); };
  updateMotion();
  motion.onchange = () => window.TravelMotion.setReduced(motion.checked);
  window.addEventListener('traveltrip:motion',updateMotion);

  function element(tag,text) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    return node;
  }
  function action(label,onClick) {
    const button = element('button',label);
    button.className = 'btn btn-secondary';
    button.onclick = onClick;
    return button;
  }
  async function populate(target,load) {
    target.textContent = 'Đang tải…';
    try {
      const data = await load();
      target.replaceChildren(...data);
    } catch {
      target.replaceChildren('Chưa thể tải dữ liệu. ',action('Thử lại',()=>populate(target,load)));
    }
  }
  function entry(url,title,info,cover) {
    const article = element('article');
    const link = element('a');
    link.href = url;
    if (cover) {
      const img = new Image();
      img.loading = 'lazy';
      img.alt = '';
      img.onerror = () => img.remove();
      img.src = cover;
      link.append(img);
    }
    const label = element('span',title);
    if (info) label.append(element('small',info));
    link.append(label);
    article.append(link);
    return article;
  }
  const tripCard = t => entry('/trip-detail.html?id='+t.id,t.title,
    [t.destination,t.startDate,t.totalBudget ? Number(t.totalBudget).toLocaleString('vi-VN')+' ₫' : ''].filter(Boolean).join(' · '),t.coverImage);
  const postCard = p => entry('/community.html?post='+p.id,p.title,`${p.likes} lượt thích · ${p.commentsCount} phản hồi`,p.coverImage);
  function loadFavorites() {
    return populate($('prof-favorites-list'),async () => {
      const favorites = await API.favorites.list();
      owner.favorite_count = favorites.length;
      if (!favorites.length) return ['Bạn chưa lưu địa điểm nào. Hãy mở Khám phá để chọn nơi muốn đến.'];
      return favorites.map(item => {
        const row = entry('/destination-detail.html?id='+item.id,item.name,item.location,item.imageUrl);
        row.append(action('Bỏ lưu', async event => {
          const button = event.currentTarget;
          button.disabled = true;
          try { await API.favorites.toggle(item.id); await loadFavorites(); }
          catch { button.disabled = false; window.appAlert?.('Không thể bỏ lưu. Hãy thử lại.','error'); }
        }));
        return row;
      });
    });
  }
  function loadInbox() {
    return populate($('profile-inbox'), async () => {
      const {data,unread} = await API.request('/notifications?channel=user');
      const mark = $('read-all');
      mark.hidden = !unread;
      mark.onclick = async () => {
        mark.disabled = true;
        try {
          await API.request('/notifications/all/read?channel=user',{method:'PATCH'});
          await loadInbox();
        } catch { window.appAlert?.('Không thể đánh dấu đã đọc.','error'); }
        finally { mark.disabled = false; }
      };
      return data.length ? data.map(item => {
        const row = element('article');
        const message = element('p',item.message);
        message.append(element('time',item.created_at));
        if (!item.read_at) row.className = 'unread';
        row.append(message);
        if (item.post_id) {
          const link = element('a','Xem bài viết');
          link.href = '/community.html?post='+item.post_id;
          row.append(link);
        }
        return row;
      }) : ['Chưa có thông báo.'];
    });
  }
  function loadOverview() {
    populate($('profile-stats'),async () => {
      const {stats} = await API.travelMap.get();
      return [
        ['Chuyến đi',owner.trip_count],['Tỉnh thành đã đến',stats.visitedCount+'/'+stats.totalProvinces],
        ['Bài đã đăng',owner.post_count],['Đánh giá đã duyệt',owner.review_count],['Điểm yêu thích',owner.favorite_count]
      ].map(([key,value])=>{
        const row = element('div');
        row.append(element('dt',key),element('dd',value));
        return row;
      });
    });
    populate($('profile-recent'),async () => {
      const [trips,posts] = await Promise.all([API.trips.list(),API.community.list({mine:1})]);
      const created = item => item.createdAt || item.created_at || '';
      return [...trips,...posts].sort((a,b)=>created(b).localeCompare(created(a))).slice(0,5)
        .map(item=>item.postType ? postCard(item) : tripCard(item))
        .concat(trips.length || posts.length ? [] : ['Những chuyến đi và bài viết mới sẽ xuất hiện ở đây.']);
    });
  }
  const loaders = {
    overview:loadOverview,
    favorites:loadFavorites,
    notifications:loadInbox,
    trips:()=>populate($('prof-trips-list'),async () => {
      const trips = await API.trips.list();
      return trips.length ? trips.map(tripCard) : ['Bạn chưa có chuyến đi nào. Hãy lập kế hoạch đầu tiên.'];
    }),
    posts:()=>populate($('prof-posts-list'),async () => {
      const posts = await API.community.list({mine:1});
      return posts.length ? posts.map(postCard) : ['Bạn chưa có bài viết nào được xuất bản.'];
    }),
    map:()=>populate($('prof-map-visited-tags'),async () => {
      const {stats,provinces} = await API.travelMap.get();
      const progress = element('progress');
      progress.value = stats.percentage;
      progress.max = 100;
      progress.setAttribute('aria-label','Tỷ lệ khám phá Việt Nam');
      return [
        element('p',`Đã đến ${stats.visitedCount}/${stats.totalProvinces} tỉnh thành (${stats.percentage}%). Muốn đến ${stats.planningCount} nơi.`),
        progress,...Object.values(provinces).filter(item=>item.status==='visited').map(item=>element('span',item.name))
      ];
    })
  };
  function showTab() {
    const requested = location.hash.slice(1);
    const panel = $('tab-'+requested) || $('tab-settings');
    for (const item of document.querySelectorAll('.prof-tab-content')) item.hidden = item !== panel;
    for (const link of document.querySelectorAll('.prof-tab-btn')) {
      if (link.dataset.tab === panel.id) {
        link.setAttribute('aria-current','page');
        if (matchMedia('(max-width:940px)').matches) link.parentElement.scrollLeft = link.offsetLeft-18;
      } else link.removeAttribute('aria-current');
    }
    loaders[panel.id.slice(4)]?.();
  }
  showTab();
  window.addEventListener('hashchange',showTab);

  // ── 8. ĐỔI MẬT KHẨU ────────────────────────────────────────
  const currentPassInput = document.getElementById('current-password');
  const newPassInput = document.getElementById('new-password');
  const confirmNewPassInput = document.getElementById('confirm-new-password');
  const cpStrengthBar = document.getElementById('cp-strength-bar');
  const cpStrengthLabel = document.getElementById('cp-strength-label');
  const cpCritLen = document.getElementById('cp-crit-len');
  const cpCritLower = document.getElementById('cp-crit-lower');
  const cpCritUpper = document.getElementById('cp-crit-upper');
  const cpCritSpecial = document.getElementById('cp-crit-special');
  const cpMatchMsg = document.getElementById('cp-match-msg');

  const setupToggle = (btnId, inputEl) => {
    const btn = document.getElementById(btnId);
    if (btn && inputEl) {
      btn.addEventListener('click', () => {
        const isPass = inputEl.type === 'password';
        inputEl.type = isPass ? 'text' : 'password';
        btn.innerHTML = isPass
          ? '<i class="fa-regular fa-eye-slash" aria-hidden="true"></i>'
          : '<i class="fa-regular fa-eye" aria-hidden="true"></i>';
        btn.setAttribute('aria-label', isPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
      });
    }
  };
  setupToggle('toggle-current-pass-btn', currentPassInput);
  setupToggle('toggle-new-pass-btn', newPassInput);
  setupToggle('toggle-confirm-pass-btn', confirmNewPassInput);

  function evaluateNewPassword(pass) {
    const hasLen = pass.length >= 8;
    const hasLower = /[a-z]/.test(pass);
    const hasUpper = /[A-Z]/.test(pass);
    const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(pass);

    let score = 0;
    if (hasLen) score += 25;
    if (hasLower) score += 25;
    if (hasUpper) score += 25;
    if (hasSpecial) score += 25;

    return { hasLen, hasLower, hasUpper, hasSpecial, score };
  }

  function updateChangePassStrength() {
    if (!newPassInput || !cpStrengthBar) return;
    const pass = newPassInput.value;
    const iconCheck = '<i class="fa-regular fa-circle-check" style="color:#10b981;" aria-hidden="true"></i>';
    const iconCross = '<i class="fa-regular fa-circle-xmark" style="color:#ef4444;" aria-hidden="true"></i>';
    if (!pass) {
      cpStrengthBar.style.width = '0%';
      cpStrengthBar.style.background = '#ef4444';
      cpStrengthLabel.textContent = 'Chưa nhập';
      cpStrengthLabel.style.color = '#ef4444';
      if (cpCritLen) cpCritLen.innerHTML = `${iconCross} Ít nhất 8 ký tự`;
      if (cpCritLower) cpCritLower.innerHTML = `${iconCross} Có chữ thường (a-z)`;
      if (cpCritUpper) cpCritUpper.innerHTML = `${iconCross} Có chữ hoa (A-Z)`;
      if (cpCritSpecial) cpCritSpecial.innerHTML = `${iconCross} Có ký tự đặc biệt (!@#$)`;
      return;
    }

    const { hasLen, hasLower, hasUpper, hasSpecial, score } = evaluateNewPassword(pass);

    if (cpCritLen) cpCritLen.innerHTML = `${hasLen ? iconCheck : iconCross} Ít nhất 8 ký tự`;
    if (cpCritLower) cpCritLower.innerHTML = `${hasLower ? iconCheck : iconCross} Có chữ thường (a-z)`;
    if (cpCritUpper) cpCritUpper.innerHTML = `${hasUpper ? iconCheck : iconCross} Có chữ hoa (A-Z)`;
    if (cpCritSpecial) cpCritSpecial.innerHTML = `${hasSpecial ? iconCheck : iconCross} Có ký tự đặc biệt (!@#$)`;

    cpStrengthBar.style.width = `${score}%`;

    if (score < 50) {
      cpStrengthBar.style.background = '#ef4444';
      cpStrengthLabel.textContent = 'Yếu';
      cpStrengthLabel.style.color = '#ef4444';
    } else if (score < 75) {
      cpStrengthBar.style.background = '#f97316';
      cpStrengthLabel.textContent = 'Trung bình';
      cpStrengthLabel.style.color = '#f97316';
    } else if (score < 100) {
      cpStrengthBar.style.background = '#eab308';
      cpStrengthLabel.textContent = 'Khá';
      cpStrengthLabel.style.color = '#ca8a04';
    } else {
      cpStrengthBar.style.background = '#10b981';
      cpStrengthLabel.textContent = 'Mạnh & An toàn';
      cpStrengthLabel.style.color = '#10b981';
    }

    checkChangePassMatch();
  }

  function checkChangePassMatch() {
    if (!confirmNewPassInput || !cpMatchMsg) return;
    const pass = newPassInput ? newPassInput.value : '';
    const confirm = confirmNewPassInput.value;

    if (!confirm) {
      cpMatchMsg.style.display = 'none';
      return;
    }

    cpMatchMsg.style.display = 'block';
    if (pass === confirm) {
      cpMatchMsg.innerHTML = '<i class="fa-regular fa-circle-check" aria-hidden="true"></i> Mật khẩu xác nhận trùng khớp!';
      cpMatchMsg.style.color = '#16a34a';
    } else {
      cpMatchMsg.innerHTML = '<i class="fa-regular fa-circle-xmark" aria-hidden="true"></i> Mật khẩu xác nhận không khớp!';
      cpMatchMsg.style.color = '#dc2626';
    }
  }

  if (newPassInput) newPassInput.addEventListener('input', updateChangePassStrength);
  if (confirmNewPassInput) confirmNewPassInput.addEventListener('input', checkChangePassMatch);

  const changePassForm = document.getElementById('change-password-form');
  if (changePassForm) {
    changePassForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const currentPassword = currentPassInput.value;
      const newPassword = newPassInput.value;
      const confirmPassword = confirmNewPassInput.value;
      const btn = document.getElementById('btn-submit-change-pass');

      if (!currentPassword || !newPassword) {
        window.appAlert?.('Vui lòng nhập mật khẩu hiện tại và mật khẩu mới', 'error');
        return;
      }

      if (newPassword !== confirmPassword) {
        window.appAlert?.('Mật khẩu xác nhận không khớp!', 'error');
        confirmNewPassInput.focus();
        return;
      }

      const { hasLen, hasLower, hasUpper, hasSpecial } = evaluateNewPassword(newPassword);
      if (!hasLen || !hasLower || !hasUpper || !hasSpecial) {
        window.appAlert?.('Mật khẩu mới chưa đạt yêu cầu bảo mật.', 'error');
        newPassInput.focus();
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Đang cập nhật...';

      try {
        const res = await API.auth.changePassword(currentPassword, newPassword, confirmPassword);
        if (res.token) syncSession(res.token);
        window.appAlert?.(res.message || 'Đổi mật khẩu thành công!', 'success');
        changePassForm.reset();
        checkChangePassMatch();
        updateChangePassStrength();
      } catch (err) {
        window.appAlert?.(err.message || 'Lỗi khi đổi mật khẩu', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Cập nhật mật khẩu mới';
      }
    });
  }

  // ── 9. XÓA TÀI KHOẢN (VÙNG NGUY HIỂM) ──────────────────────
  const modalDelete = document.getElementById('modal-delete-account');
  const btnOpenDelete = document.getElementById('btn-open-delete-modal');
  const btnCancelDelete = document.getElementById('btn-cancel-delete');
  const deletePassInput = document.getElementById('delete-confirm-password');
  const formDelete = document.getElementById('form-confirm-delete');
  const soleAdminBox = document.getElementById('sole-admin-warning-box');
  const transferSelect = document.getElementById('transfer-admin-select');

  let isSoleAdminUser = false;

  if (btnOpenDelete && modalDelete) {
    btnOpenDelete.addEventListener('click', async () => {
      deletePassInput.value = '';
      $('delete-error').textContent = '';
      modalDelete.showModal();

      const submit = $('btn-confirm-delete-submit');
      submit.disabled = false;
      if (owner.role === 'admin') {
        submit.disabled = true;
        try {
          const check = await API.auth.checkSoleAdmin();
          submit.disabled = false;
          if (check.isSoleAdmin) {
            isSoleAdminUser = true;
            soleAdminBox.style.display = 'block';
            
            const candidates = check.candidateUsers || [];
            if (candidates.length === 0) {
              transferSelect.innerHTML = '<option value="">Chưa có người dùng đủ điều kiện nhận quyền.</option>';
              submit.disabled = true;
            } else {
              transferSelect.innerHTML = '<option value="">Chọn người nhận quyền quản trị</option>';
              for (const u of candidates) transferSelect.add(new Option(u.name + ' (' + u.email + ')', u.id));
            }
          } else {
            isSoleAdminUser = false;
            soleAdminBox.style.display = 'none';
          }
        } catch (err) {
          $('delete-error').textContent = 'Chưa kiểm tra được quyền quản trị. Vui lòng thử lại.';
        }
      } else {
        isSoleAdminUser = false;
        soleAdminBox.style.display = 'none';
      }
    });
  }

  if (btnCancelDelete && modalDelete) {
    btnCancelDelete.addEventListener('click', () => {
      modalDelete.close();
    });
  }

  if (formDelete) {
    formDelete.addEventListener('submit', async (e) => {
      e.preventDefault();
      const password = deletePassInput.value;
      let transferToUserId = null;

      if (!password) {
        $('delete-error').textContent = 'Vui lòng nhập mật khẩu xác nhận.';
        return;
      }

      if (isSoleAdminUser) {
        transferToUserId = transferSelect.value ? parseInt(transferSelect.value) : null;
        if (!transferToUserId) {
          $('delete-error').textContent = 'Hãy chọn người nhận quyền quản trị.';
          transferSelect.focus();
          return;
        }
      }

      const submitBtn = document.getElementById('btn-confirm-delete-submit');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang xử lý xóa...';

      try {
        const res = await API.auth.deleteAccount(password, transferToUserId);
        window.appAlert?.(res.message || 'Đã xóa tài khoản thành công!', 'success');
        dirty = false;
        modalDelete.close();
        API.auth.clearClientState();
        setTimeout(() => {
          window.location.href = '/login.html';
        }, 1200);
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Tôi hiểu và muốn xóa tài khoản';
        $('delete-error').textContent = err.message || 'Không thể xóa tài khoản.';
      }
    });
  }


});
