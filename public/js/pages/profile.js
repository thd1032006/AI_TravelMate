/**
 * Travel Trip - Profile & Account Settings Logic
 * Quản lý Thông tin cá nhân, Chuyến đi, Địa điểm yêu thích,
 * Bản đồ du lịch, Bài viết cộng đồng và Đổi mật khẩu bảo mật.
 */

document.addEventListener('DOMContentLoaded', async () => {
  let currentUser = null;
  try {
    currentUser = JSON.parse(localStorage.getItem('user') || 'null');
    if (!currentUser && API?.auth?.getCurrentUser) {
      currentUser = API.auth.getCurrentUser();
    }
  } catch (e) {
    currentUser = null;
  }

  if (!currentUser) {
    window.location.href = '/login.html?redirect=/profile.html';
    return;
  }

  // ── 1. RENDER THÔNG TIN TỔNG QUAN ──────────────────────────
  const profAvatar = document.getElementById('prof-avatar-badge');
  const profDisplayName = document.getElementById('prof-display-name');
  const profRoleBadge = document.getElementById('prof-role-badge');
  const profDisplayEmail = document.getElementById('prof-display-email');
  const profDisplayBio = document.getElementById('prof-display-bio');
  const profNameInput = document.getElementById('prof-name');
  const profEmailInput = document.getElementById('prof-email');
  const profBioInput = document.getElementById('prof-bio');
  const adminBadgeNotice = document.getElementById('admin-badge-notice');
  const menuAdminLink = document.getElementById('menu-admin-link');

  const isAdmin = currentUser.role === 'admin';

  if (profAvatar) profAvatar.textContent = (currentUser.name || 'U')[0].toUpperCase();
  if (profDisplayName) profDisplayName.textContent = currentUser.name || 'Thành viên Travel Trip';
  if (profDisplayEmail) profDisplayEmail.textContent = currentUser.email || '';
  if (profDisplayBio && currentUser.bio) profDisplayBio.textContent = currentUser.bio;
  if (profNameInput) profNameInput.value = currentUser.name || '';
  if (profEmailInput) profEmailInput.value = currentUser.email || '';
  if (profBioInput) profBioInput.value = currentUser.bio || '';

  if (profRoleBadge) {
    if (isAdmin) {
      profRoleBadge.className = 'profile-header-badge badge-admin';
      profRoleBadge.innerHTML = '<i class="fa-solid fa-crown" aria-hidden="true"></i> Quản trị viên (Admin)';
      if (adminBadgeNotice) adminBadgeNotice.style.display = 'block';
      if (menuAdminLink) menuAdminLink.style.display = 'block';
    } else {
      profRoleBadge.className = 'profile-header-badge badge-user';
      profRoleBadge.innerHTML = '<i class="fa-regular fa-user" aria-hidden="true"></i> Thành viên';
      if (adminBadgeNotice) adminBadgeNotice.style.display = 'none';
      if (menuAdminLink) menuAdminLink.style.display = 'none';
    }
  }

  // ── 2. TAB NAVIGATION ──────────────────────────────────────
  const tabButtons = document.querySelectorAll('.prof-tab-btn');
  const tabContents = document.querySelectorAll('.prof-tab-content');

  window.switchProfileTab = function(tabId) {
    tabButtons.forEach(btn => {
      if (btn.getAttribute('data-tab') === tabId) btn.classList.add('active');
      else btn.classList.remove('active');
    });

    tabContents.forEach(c => {
      if (c.id === tabId) c.classList.add('active');
      else c.classList.remove('active');
    });
  };

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');
      switchProfileTab(tabId);
    });
  });

  // ── 3. TAB 1: CHUYẾN ĐI CỦA TÔI ────────────────────────────
  async function loadUserTrips() {
    const listEl = document.getElementById('prof-trips-list');
    const cntEl = document.getElementById('tab-cnt-trips');
    if (!listEl) return;

    try {
      const res = await API.trips.list();
      const trips = Array.isArray(res) ? res : (res?.data || []);
      if (cntEl) cntEl.textContent = trips.length;

      if (trips.length === 0) {
        listEl.innerHTML = `
          <div style="grid-column:1/-1;text-align:center;padding:48px 20px;background:var(--color-surface-2);border-radius:18px;border:1px dashed var(--color-border);">
            <div style="font-size:36px;margin-bottom:8px;color:var(--color-primary);"><i class="fa-regular fa-map" aria-hidden="true"></i></div>
            <h3 style="font-size:16px;font-weight:700;margin:0 0 6px;color:var(--color-text-primary);">Chưa có chuyến đi nào</h3>
            <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 16px;">Hãy tạo chuyến đi đầu tiên cùng AI Travel Planner để lên lịch chi tiết.</p>
            <a href="/planner.html" class="btn btn-primary btn-sm" style="border-radius:12px;">+ Tạo chuyến đi ngay</a>
          </div>
        `;
        return;
      }

      listEl.innerHTML = trips.map(t => {
        const budget = t.total_budget || t.totalBudget || 0;
        const formattedBudget = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(budget);

        return `
          <div class="trip-card-item">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:10px;">
              <span class="badge badge-primary" style="font-size:11px;"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${t.destination || 'Việt Nam'}</span>
              <span style="font-size:11px;color:var(--color-text-secondary);">${t.start_date || t.startDate || 'Chưa định ngày'}</span>
            </div>
            <h3 style="font-size:17px;font-weight:700;margin:0 0 8px;color:var(--color-text-primary);line-height:1.4;">
              ${t.title || 'Chuyến đi khám phá'}
            </h3>
            <div style="font-size:13px;color:var(--color-text-secondary);margin-bottom:16px;">
              Dự toán: <strong style="color:var(--color-primary);">${formattedBudget}</strong>
            </div>
            <div style="display:flex;gap:8px;justify-content:flex-end;">
              <a href="/my-trips.html?id=${t.id}" class="btn btn-secondary btn-sm" style="border-radius:10px;font-size:12px;">
                Xem chi tiết &rsaquo;
              </a>
            </div>
          </div>
        `;
      }).join('');
    } catch (err) {
      listEl.innerHTML = `<p style="grid-column:1/-1;color:var(--color-error);font-size:13px;">Lỗi tải danh sách chuyến đi</p>`;
    }
  }

  // ── 4. TAB 2: ĐỊA ĐIỂM YÊU THÍCH ───────────────────────────
  async function loadUserFavorites() {
    const listEl = document.getElementById('prof-favorites-list');
    const cntEl = document.getElementById('tab-cnt-favs');
    if (!listEl) return;

    try {
      const res = await API.favorites.list();
      const favs = Array.isArray(res) ? res : (res?.data || []);
      if (cntEl) cntEl.textContent = favs.length;

      if (favs.length === 0) {
        listEl.innerHTML = `
          <div style="grid-column:1/-1;text-align:center;padding:48px 20px;background:var(--color-surface-2);border-radius:18px;border:1px dashed var(--color-border);">
            <div style="font-size:36px;margin-bottom:8px;color:var(--color-error,#ef4444);"><i class="fa-regular fa-heart" aria-hidden="true"></i></div>
            <h3 style="font-size:16px;font-weight:700;margin:0 0 6px;color:var(--color-text-primary);">Chưa lưu địa điểm nào</h3>
            <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 16px;">Khi xem chi tiết bất kỳ tỉnh thành hay điểm tham quan nào, hãy bấm nút "Lưu yêu thích" để xem lại tại đây.</p>
            <a href="/explore.html" class="btn btn-secondary btn-sm" style="border-radius:12px;">Khám phá điểm đến</a>
          </div>
        `;
        return;
      }

      listEl.innerHTML = favs.map(f => {
        const rawCover = f.imageUrl || f.bannerUrl || '';
        const cover = rawCover && !/images\.unsplash\.com/i.test(rawCover) ? rawCover : (window.ImageHandler?.PLACEHOLDER_SVG || '');
        return `
          <div class="fav-card-item" id="fav-item-${f.id}">
            <div style="height:150px;overflow:hidden;position:relative;">
              <img src="${cover}" alt="${f.name}" style="width:100%;height:100%;object-fit:cover;">
              <span class="badge" style="position:absolute;top:10px;left:10px;background:rgba(0,0,0,0.6);color:#fff;backdrop-filter:blur(6px);font-size:11px;">
                ${f.region ? (f.region.startsWith('Miền') ? f.region : `Miền ${f.region}`) : 'Việt Nam'}
              </span>
            </div>
            <div style="padding:16px;display:flex;flex-direction:column;flex:1;">
              <h3 style="font-size:16px;font-weight:700;margin:0 0 6px;color:var(--color-text-primary);">
                <a href="/destination-detail.html?id=${f.id}" style="color:inherit;text-decoration:none;">${f.name}</a>
              </h3>
              <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 14px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
                ${f.overview || f.description || 'Điểm đến du lịch hấp dẫn tại Việt Nam.'}
              </p>
              <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;">
                <a href="/destination-detail.html?id=${f.id}" class="btn btn-primary btn-sm" style="border-radius:10px;font-size:12px;padding:4px 12px;">
                  Xem trang &rsaquo;
                </a>
                <button onclick="removeFavorite(${f.id})" style="background:none;border:none;color:#ef4444;font-size:13px;cursor:pointer;padding:4px;" title="Bỏ lưu">
                  <i class="fa-solid fa-xmark" aria-hidden="true"></i> Bỏ lưu
                </button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    } catch (err) {
      listEl.innerHTML = `<p style="grid-column:1/-1;color:var(--color-error);font-size:13px;">Lỗi tải danh sách yêu thích</p>`;
    }
  }

  window.removeFavorite = async function(destId) {
    try {
      await API.favorites.toggle(destId);
      window.toast?.success ? window.toast.success('Đã bỏ lưu địa điểm') : null;
      loadUserFavorites();
    } catch (err) {
      window.toast?.error ? window.toast.error('Lỗi khi bỏ lưu') : null;
    }
  };

  // ── 5. TAB 3: BẢN ĐỒ CÁ NHÂN SNAPSHOT ──────────────────────
  async function loadUserMapSnapshot() {
    const snapVisited = document.getElementById('map-snap-visited');
    const snapPlanning = document.getElementById('map-snap-planning');
    const snapPercent = document.getElementById('map-snap-percent');
    const tagsContainer = document.getElementById('prof-map-visited-tags');

    try {
      const res = await API.travelMap.get();
      const mapData = res?.data || { provinces: {} };
      const provs = mapData.provinces || {};

      let visitedCount = 0;
      let planningCount = 0;
      const visitedNames = [];

      Object.entries(provs).forEach(([name, info]) => {
        if (info.status === 'visited') {
          visitedCount++;
          visitedNames.push(name);
        } else if (info.status === 'planning') {
          planningCount++;
        }
      });

      const percent = Math.min(100, Math.round((visitedCount / 63) * 100));

      if (snapVisited) snapVisited.textContent = visitedCount;
      if (snapPlanning) snapPlanning.textContent = planningCount;
      if (snapPercent) snapPercent.textContent = `${percent}%`;

      if (tagsContainer) {
        if (visitedNames.length > 0) {
          tagsContainer.innerHTML = visitedNames.map(name => `
            <span class="badge" style="background:rgba(16,185,129,0.12);color:#10b981;border:1px solid rgba(16,185,129,0.3);padding:6px 14px;border-radius:999px;font-size:12px;font-weight:700;">
              <i class="fa-solid fa-check" aria-hidden="true"></i> ${name}
            </span>
          `).join('');
        } else {
          tagsContainer.innerHTML = `<span style="font-size:13px;color:var(--color-text-secondary);font-style:italic;">Chưa có tỉnh thành nào được đánh dấu đã đến. Hãy vào My Travel Map để bắt đầu check-in!</span>`;
        }
      }
    } catch (err) {
      console.debug('Error loading map snapshot:', err);
    }
  }

  // ── 6. TAB 4: BÀI VIẾT CỦA TÔI ────────────────────────────
  function safeText(value) {
    return String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  async function loadUserPosts() {
    const listEl = document.getElementById('prof-posts-list');
    const cntEl = document.getElementById('tab-cnt-posts');
    if (!listEl) return;

    try {
      const res = await API.community.list();
      const allPosts = Array.isArray(res) ? res : (res?.data || []);
      const myPosts = allPosts.filter(p => p.userId === currentUser.id);

      if (cntEl) cntEl.textContent = myPosts.length;

      if (myPosts.length === 0) {
        listEl.innerHTML = `
          <div style="grid-column:1/-1;text-align:center;padding:48px 20px;background:var(--color-surface-2);border-radius:18px;border:1px dashed var(--color-border);">
            <div style="font-size:36px;margin-bottom:8px;color:var(--color-primary);"><i class="fa-regular fa-pen-to-square" aria-hidden="true"></i></div>
            <h3 style="font-size:16px;font-weight:700;margin:0 0 6px;color:var(--color-text-primary);">Chưa đăng bài viết nào</h3>
            <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 16px;">Bạn có thể chia sẻ cẩm nang, kinh nghiệm thực tế hoặc đặt câu hỏi cho cộng đồng.</p>
            <a href="/community.html" class="btn btn-primary btn-sm" style="border-radius:12px;">+ Tạo bài viết mới</a>
          </div>
        `;
        return;
      }

      listEl.innerHTML = myPosts.map(p => {
        const cover = p.coverImage;
        return `
          <div class="trip-card-item">
            <div style="height:140px;border-radius:12px;overflow:hidden;margin-bottom:12px;">
              ${cover ? `<img src="${safeText(cover)}" alt="" style="width:100%;height:100%;object-fit:cover;" onerror="this.hidden=true">` : ''}
            </div>
            <h3 style="font-size:16px;font-weight:700;margin:0 0 8px;color:var(--color-text-primary);line-height:1.4;">
              ${safeText(p.title)}
            </h3>
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--color-text-secondary);margin-bottom:12px;">
              <span><i class="fa-regular fa-heart" aria-hidden="true"></i> ${p.likes || 0} lượt thích</span>
              <span><i class="fa-regular fa-comment" aria-hidden="true"></i> ${p.commentsCount || 0} phản hồi</span>
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <a href="/community.html?post=${p.id}" class="btn btn-secondary btn-sm" style="border-radius:10px;font-size:12px;">
                Xem trên cộng đồng &rsaquo;
              </a>
            </div>
          </div>
        `;
      }).join('');
    } catch (err) {
      listEl.innerHTML = `<p style="grid-column:1/-1;color:var(--color-error);font-size:13px;">Lỗi tải bài viết của bạn <button type="button">Thử lại</button></p>`;
      listEl.querySelector('button').onclick=loadUserPosts;
    }
  }

  // ── 7. CẬP NHẬT HỒ SƠ ──────────────────────────────────────
  const profileForm = document.getElementById('profile-info-form');
  if (profileForm) {
    profileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = profNameInput.value.trim();
      const bio = profBioInput.value.trim();
      const saveBtn = document.getElementById('btn-save-profile');

      if (!name) {
        window.toast?.error ? window.toast.error('Họ và tên không được để trống') : alert('Họ và tên không được để trống');
        return;
      }

      saveBtn.disabled = true;
      saveBtn.textContent = 'Đang lưu...';

      try {
        await API.request('/auth/profile', {
          method: 'PUT',
          body: JSON.stringify({ name, bio })
        });
        
        currentUser.name = name;
        currentUser.bio = bio;
        localStorage.setItem('user', JSON.stringify(currentUser));
        localStorage.setItem('travelmate_user', JSON.stringify(currentUser));

        if (profDisplayName) profDisplayName.textContent = name;
        if (profAvatar) profAvatar.textContent = name[0].toUpperCase();
        if (profDisplayBio) profDisplayBio.textContent = bio || 'Thành viên Travel Trip';

        window.toast?.success ? window.toast.success('Đã cập nhật thông tin hồ sơ thành công!') : alert('Đã lưu thành công!');
      } catch (err) {
        window.toast?.error ? window.toast.error(err.message || 'Lỗi khi cập nhật hồ sơ') : alert('Lỗi cập nhật');
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Lưu thông tin hồ sơ';
      }
    });
  }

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
        window.toast?.error ? window.toast.error('Vui lòng nhập mật khẩu hiện tại và mật khẩu mới') : alert('Thiếu thông tin');
        return;
      }

      if (newPassword !== confirmPassword) {
        window.toast?.error ? window.toast.error('Mật khẩu xác nhận không khớp!') : alert('Không khớp');
        confirmNewPassInput.focus();
        return;
      }

      const { hasLen, hasLower, hasUpper, hasSpecial } = evaluateNewPassword(newPassword);
      if (!hasLen || !hasLower || !hasUpper || !hasSpecial) {
        window.toast?.error ? window.toast.error('Mật khẩu mới chưa đạt yêu cầu bảo mật.') : alert('Mật khẩu chưa đủ mạnh');
        newPassInput.focus();
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Đang cập nhật...';

      try {
        const res = await API.auth.changePassword(currentPassword, newPassword, confirmPassword);
        window.toast?.success ? window.toast.success(res.message || 'Đổi mật khẩu thành công!') : alert('Đổi mật khẩu thành công!');
        changePassForm.reset();
        updateChangePassStrength();
      } catch (err) {
        window.toast?.error ? window.toast.error(err.message || 'Lỗi khi đổi mật khẩu') : alert(err.message);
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
      modalDelete.classList.add('active');

      if (isAdmin) {
        try {
          const check = await API.auth.checkSoleAdmin();
          if (check.isSoleAdmin) {
            isSoleAdminUser = true;
            soleAdminBox.style.display = 'block';
            
            const candidates = check.candidateUsers || [];
            if (candidates.length === 0) {
              transferSelect.innerHTML = '<option value="">Không có Người dùng nào khả dụng để chuyển quyền!</option>';
            } else {
              transferSelect.innerHTML = '<option value="">-- Vui lòng chọn Người dùng nhận quyền Admin --</option>' +
                candidates.map(u => `<option value="${u.id}">${u.name} (${u.email})</option>`).join('');
            }
          } else {
            isSoleAdminUser = false;
            soleAdminBox.style.display = 'none';
          }
        } catch (err) {
          console.warn('Sole admin check error:', err);
        }
      } else {
        isSoleAdminUser = false;
        soleAdminBox.style.display = 'none';
      }
    });
  }

  if (btnCancelDelete && modalDelete) {
    btnCancelDelete.addEventListener('click', () => {
      modalDelete.classList.remove('active');
    });
  }

  if (formDelete) {
    formDelete.addEventListener('submit', async (e) => {
      e.preventDefault();
      const password = deletePassInput.value;
      let transferToUserId = null;

      if (!password) {
        window.toast?.error ? window.toast.error('Vui lòng nhập mật khẩu xác nhận') : alert('Vui lòng nhập mật khẩu');
        return;
      }

      if (isSoleAdminUser) {
        transferToUserId = transferSelect.value ? parseInt(transferSelect.value) : null;
        if (!transferToUserId) {
          window.toast?.error ? window.toast.error('Bạn là Quản trị viên duy nhất. Vui lòng chọn Người dùng nhận quyền Admin!') : alert('Chọn Admin thay thế');
          transferSelect.focus();
          return;
        }
      }

      const submitBtn = document.getElementById('btn-confirm-delete-submit');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang xử lý xóa...';

      try {
        const res = await API.auth.deleteAccount(password, transferToUserId);
        window.toast?.success ? window.toast.success(res.message || 'Đã xóa tài khoản thành công!') : alert('Đã xóa tài khoản');
        localStorage.removeItem('user');
        localStorage.removeItem('travelmate_user');
        setTimeout(() => {
          window.location.href = '/login.html';
        }, 1200);
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Tôi hiểu và muốn xóa tài khoản';
        window.toast?.error ? window.toast.error(err.message || 'Không thể xóa tài khoản') : alert(err.message);
      }
    });
  }

  // Load all initial tabs data
  loadUserTrips();
  loadUserFavorites();
  loadUserMapSnapshot();
  loadUserPosts();
});
