/**
 * AI TravelMate - Admin Panel Logic
 * Quản lý toàn bộ chức năng Quản trị viên (Admin)
 */

document.addEventListener('DOMContentLoaded', async () => {
  // ── 1. Kiểm tra phân quyền truy cập (Access Control) ────────
  const currentUser = API.auth.getCurrentUser();
  const deniedEl = document.getElementById('admin-access-denied');
  const rootEl = document.getElementById('admin-app-root');
  const adminNameEl = document.getElementById('admin-current-name');

  if (!currentUser || currentUser.role !== 'admin' || currentUser.authPortal !== 'admin') {
    if (deniedEl) deniedEl.style.display = 'flex';
    if (rootEl) rootEl.style.display = 'none';

    // Redirect to dedicated admin login portal for re-authentication
    const loginBtn = document.getElementById('btn-login-admin');
    if (loginBtn) {
      loginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        API.auth.clearClientState();
        window.location.href = '/admin-login.html?reauth=1';
      });
    } else {
      window.location.href = '/admin-login.html?reauth=1';
    }
    return;
  }

  // Nếu là Admin, hiển thị giao diện quản trị
  if (deniedEl) deniedEl.style.display = 'none';
  if (rootEl) rootEl.style.display = 'block';
  if (adminNameEl) adminNameEl.textContent = currentUser.name || 'Admin';

  // ── 2. Chuyển đổi các Tab quản trị ────────────────────────
  const navItems = document.querySelectorAll('.admin-nav-item');
  const tabContents = document.querySelectorAll('.admin-tab-content');

  function activateAdminTab(targetId) {
    navItems.forEach(n => {
      if (n.dataset.tab === targetId) n.classList.add('active');
      else n.classList.remove('active');
    });
    tabContents.forEach(c => {
      if (c.id === targetId) {
        c.style.display = 'block';
        c.classList.add('active');
      } else {
        c.style.display = 'none';
        c.classList.remove('active');
      }
    });

    // Tải dữ liệu tương ứng khi bấm vào tab
    if (targetId === 'admin-tab-dashboard') loadDashboardStats();
    else if (targetId === 'admin-tab-destinations') loadDestinations();
    else if (targetId === 'admin-tab-users') loadUsers();
    else if (targetId === 'admin-tab-ai') loadAiLogs();
    else if (targetId === 'admin-tab-community') loadReviews();
    else if (targetId === 'admin-tab-reports') loadAdminReports();
  }

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const targetId = item.dataset.tab;
      activateAdminTab(targetId);
      if (window.innerWidth > 900 && window.scrollY > 0) {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      if (targetId === 'admin-tab-destinations') window.location.hash = 'destinations';
      else if (targetId === 'admin-tab-dashboard') window.location.hash = 'dashboard';
      else if (targetId === 'admin-tab-users') window.location.hash = 'users';
      else if (targetId === 'admin-tab-ai') window.location.hash = 'ai';
      else if (targetId === 'admin-tab-community') window.location.hash = 'community';
      else if (targetId === 'admin-tab-reports') window.location.hash = 'reports';
    });
  });

  // Tự động chuyển tab khi URL có Hash (ví dụ: /admin-dashboard.html#destinations)
  function handleUrlHash() {
    const hash = window.location.hash;
    if (hash === '#destinations' || hash === '#admin-tab-destinations') {
      activateAdminTab('admin-tab-destinations');
    } else if (hash === '#users' || hash === '#admin-tab-users') {
      activateAdminTab('admin-tab-users');
    } else if (hash === '#ai' || hash === '#admin-tab-ai') {
      activateAdminTab('admin-tab-ai');
    } else if (hash === '#community' || hash === '#admin-tab-community') {
      activateAdminTab('admin-tab-community');
    } else if (hash === '#reports' || hash === '#admin-tab-reports') {
      activateAdminTab('admin-tab-reports');
    }
  }

  window.addEventListener('hashchange', handleUrlHash);

  // ── 3. TAB 1: DASHBOARD STATS ─────────────────────────────
  async function loadDashboardStats() {
    try {
      const stats = await API.admin.getStats();
      
      document.getElementById('stat-total-users').textContent = Number(stats.totalUsers || 0).toLocaleString('vi-VN');
      document.getElementById('stat-active-users').textContent = `${stats.activeUsers || 0} đang hoạt động`;
      document.getElementById('stat-total-trips').textContent = Number(stats.totalTrips || 0).toLocaleString('vi-VN');
      document.getElementById('stat-total-destinations').textContent = Number(stats.totalDestinations || 0).toLocaleString('vi-VN');
      document.getElementById('stat-total-ai').textContent = Number(stats.totalChatLogs || 0).toLocaleString('vi-VN');

      // Bảng các chuyến đi mới tạo
      const recentTbody = document.getElementById('recent-trips-tbody') || document.getElementById('admin-recent-trips-tbody');
      if (recentTbody && stats.recentTrips) {
        recentTbody.innerHTML = stats.recentTrips.map(t => `
          <tr>
            <td><strong>${t.title}</strong></td>
            <td>${t.destination}</td>
            <td>${t.user_name || 'Khách'}</td>
            <td>${Number(t.total_budget || 0).toLocaleString('vi-VN')} đ</td>
            <td><span class="badge-status ${t.status === 'upcoming' ? 'active' : 'pending'}">${t.status}</span></td>
            <td><span style="font-size:12px;color:var(--color-text-tertiary);">${t.created_at ? t.created_at.split(' ')[0] : ''}</span></td>
          </tr>
        `).join('');
      }
    } catch (err) {
      console.warn('Lỗi tải stats:', err);
    }
  }

  // ── 4. TAB 2: DESTINATIONS MANAGEMENT (34 TỈNH THÀNH) ───────
  let allAdminDestinations = [];

  async function loadDestinations() {
    const destTbody = document.getElementById('destinations-tbody') || document.getElementById('admin-dest-tbody');
    if (!destTbody) return;

    try {
      if (API.admin && API.admin.getDestinations) {
        allAdminDestinations = await API.admin.getDestinations();
      } else {
        allAdminDestinations = await API.destinations.list({ include_inactive: 1, all: 1 });
      }
      filterAndRenderAdminDest();
    } catch (err) {
      destTbody.innerHTML = `<tr><td colspan="8" style="color:var(--color-error);text-align:center;padding:24px;">Lỗi tải điểm đến: ${err.message}</td></tr>`;
    }
  }

  function filterAndRenderAdminDest() {
    const destTbody = document.getElementById('destinations-tbody') || document.getElementById('admin-dest-tbody');
    if (!destTbody) return;

    const searchVal = (document.getElementById('admin-dest-search')?.value || '').toLowerCase().trim();
    const regionVal = document.getElementById('admin-dest-region-filter')?.value || 'all';
    const catVal = document.getElementById('admin-dest-cat-filter')?.value || 'all';

    let list = [...allAdminDestinations];

    if (regionVal !== 'all') {
      list = list.filter(d => (d.region === regionVal) || (d.region && d.region.includes(regionVal)));
    }

    if (catVal !== 'all') {
      const cLower = catVal.toLowerCase();
      list = list.filter(d => d.category && d.category.toLowerCase().includes(cLower));
    }

    if (searchVal) {
      list = list.filter(d => 
        (d.name && d.name.toLowerCase().includes(searchVal)) ||
        (d.location && d.location.toLowerCase().includes(searchVal)) ||
        (d.description && d.description.toLowerCase().includes(searchVal))
      );
    }

    if (list.length === 0) {
      destTbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:32px;color:var(--color-text-tertiary);">Không tìm thấy điểm đến nào phù hợp</td></tr>`;
      return;
    }

    destTbody.innerHTML = list.map(d => {
      const regionName = (d.region || '').replace(/^Miền\s*/i, '').trim();
      const regionColors = { 'Bắc': 'north', 'Trung': 'central', 'Nam': 'south' };
      const regionColor = regionColors[regionName] || 'unknown';
      const regionText = regionColors[regionName] ? `Miền ${regionName}` : 'Chưa phân vùng';
      const isActive = d.is_active !== 0 && d.is_active !== false;

      return `
        <tr>
          <td><strong style="color:var(--color-text-secondary);">#${d.id}</strong></td>
          <td>
            <div style="font-weight:700;color:var(--color-text-primary);font-size:14px;">${d.name}</div>
            <div style="font-size:11px;color:var(--color-text-tertiary);margin-top:2px;"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${d.location || ''}</div>
          </td>
          <td><span class="admin-region-badge" data-region="${regionColor}">${regionText}</span></td>
          <td><span class="badge" style="font-size:11px;">${d.category || 'Du lịch'}</span></td>
          <td>
            <button class="status-toggle-btn ${isActive ? 'is-active' : 'is-hidden'}" 
                    onclick="toggleDestinationStatus(${d.id}, ${isActive ? 0 : 1})" 
                    title="${isActive ? 'Đang hiển thị trên website - Bấm để ẨN tỉnh này' : 'Đang ẩn khỏi website - Bấm để HIỂN THỊ lại'}"
                    style="cursor:pointer;border-radius:20px;padding:5px 12px;font-size:12px;font-weight:600;display:inline-flex;align-items:center;gap:6px;transition:all 0.2s;border:1px solid ${isActive ? 'rgba(34,197,94,0.35)' : 'rgba(148,163,184,0.35)'};background:${isActive ? 'rgba(34,197,94,0.12)' : 'rgba(148,163,184,0.12)'};color:${isActive ? '#16a34a' : '#94a3b8'};">
              <span style="font-size:10px;">${isActive ? '●' : '○'}</span>
              <span>${isActive ? 'Hiển thị' : 'Đã ẩn'}</span>
            </button>
          </td>
          <td style="text-align:right;white-space:nowrap;">
            <button class="btn-action-xs" style="background:#e0f2fe;color:#0369a1;border-color:#bae6fd;margin-right:6px;" onclick="editDestination(${d.id})">
              <i class="fa-regular fa-pen-to-square" aria-hidden="true"></i> Sửa trực tiếp
            </button>
            <button class="btn-action-xs" style="background:#fee2e2;color:#b91c1c;border-color:#fca5a5;" onclick="deleteDestination(${d.id}, '${d.name.replace(/'/g, "\\'")}')">
              <i class="fa-regular fa-trash-can" aria-hidden="true"></i> Xóa
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  // Chuyển đổi trạng thái Hiển thị / Ẩn của Tỉnh thành
  window.toggleDestinationStatus = async (id, nextStatus) => {
    try {
      await API.admin.updateDestination(id, { is_active: nextStatus });
      const dest = allAdminDestinations.find(x => x.id === id);
      if (dest) dest.is_active = nextStatus;
      filterAndRenderAdminDest();
      const msg = nextStatus === 1 ? 'Đã cho phép hiển thị tỉnh thành này trên website!' : 'Đã ẩn tỉnh thành này khỏi website!';
      if (window.toast && window.toast.success) {
        window.toast.success(msg);
      } else {
        alert(msg);
      }
    } catch (err) {
      if (window.toast && window.toast.error) {
        window.toast.error(err.message || 'Lỗi khi cập nhật trạng thái');
      } else {
        alert(err.message || 'Lỗi khi cập nhật trạng thái');
      }
    }
  };

  // Filter & Search input events
  document.getElementById('admin-dest-search')?.addEventListener('input', () => filterAndRenderAdminDest());
  document.getElementById('admin-dest-region-filter')?.addEventListener('change', () => filterAndRenderAdminDest());
  document.getElementById('admin-dest-cat-filter')?.addEventListener('change', () => filterAndRenderAdminDest());

  // Mở modal thêm mới
  window.openAddDestinationModal = () => {
    const form = document.getElementById('form-add-dest');
    if (form) form.reset();
    document.getElementById('dest-id').value = '';
    document.getElementById('modal-dest-title').textContent = 'Thêm điểm đến / Tỉnh thành mới';
    document.getElementById('dest-price').value = '800000';
    document.getElementById('dest-active').value = '1';
    
    if (window.modal && window.modal.open) {
      window.modal.open('modal-add-destination');
    } else {
      const modal = document.getElementById('modal-add-destination');
      if (modal) {
        modal.classList.add('active', 'open');
        modal.style.display = 'flex';
      }
    }
  };

  // Mở trang chỉnh sửa trực tiếp (WYSIWYG Live Editor) trên web theo yêu cầu Admin
  window.editDestination = (id) => {
    window.location.href = `/destination-detail.html?id=${id}&edit=true`;
  };

  window.deleteDestination = async (id, name) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa điểm đến "${name}" khỏi hệ thống?\n\nLưu ý: Dữ liệu này sẽ được xóa khỏi Database.`)) return;
    try {
      await API.admin.deleteDestination(id);
      window.toast.success(`Đã xóa điểm đến "${name}" thành công!`);
      loadDestinations();
      loadDashboardStats();
    } catch (err) {
      window.toast.error(err.message || 'Không thể xóa điểm đến');
    }
  };

  // Nút chọn ảnh từ máy / thư viện cho modal Điểm đến
  document.getElementById('btn-pick-dest-image')?.addEventListener('click', async () => {
    const inp = document.getElementById('dest-image');
    if (typeof window.openAdminImagePicker !== 'function' || !inp) return;
    const picked = await window.openAdminImagePicker({
      title: 'Chọn ảnh đại diện cho tỉnh/thành',
      currentUrl: inp.value.trim()
    });
    if (picked) inp.value = picked;
  });

  document.getElementById('btn-pick-dest-banner')?.addEventListener('click', async () => {
    const inp = document.getElementById('dest-banner');
    if (typeof window.openAdminImagePicker !== 'function' || !inp) return;
    const picked = await window.openAdminImagePicker({
      title: 'Chọn ảnh Banner lớn cho tỉnh/thành',
      currentUrl: inp.value.trim()
    });
    if (picked) inp.value = picked;
  });

  // Xử lý lưu form Thêm / Sửa
  document.getElementById('form-add-dest')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('dest-id')?.value.trim();
    const name = document.getElementById('dest-name')?.value.trim();
    const region = document.getElementById('dest-region')?.value;
    const location = document.getElementById('dest-location')?.value.trim();
    const category = document.getElementById('dest-category')?.value;
    const lat = parseFloat(document.getElementById('dest-lat')?.value) || null;
    const lng = parseFloat(document.getElementById('dest-lng')?.value) || null;
    const price_from = parseInt(document.getElementById('dest-price')?.value) || 0;
    const image_url = document.getElementById('dest-image')?.value.trim();
    const banner_url = document.getElementById('dest-banner')?.value.trim();
    const highlightsInput = document.getElementById('dest-highlights')?.value.trim();
    const cuisineInput = document.getElementById('dest-cuisine')?.value.trim();
    const description = document.getElementById('dest-desc')?.value.trim();
    const overview = document.getElementById('dest-overview')?.value.trim();
    const travel_tips = document.getElementById('dest-tips')?.value.trim();
    const is_active = parseInt(document.getElementById('dest-active')?.value) || 1;

    const highlights = highlightsInput ? highlightsInput.split(',').map(s => s.trim()).filter(Boolean) : [];
    const cuisine = cuisineInput ? cuisineInput.split(',').map(s => s.trim()).filter(Boolean) : [];

    const payload = {
      name, region, location, category, lat, lng, price_from,
      image_url, banner_url, highlights, cuisine, description,
      overview, travel_tips, is_active
    };

    const submitBtn = document.getElementById('btn-save-destination');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang lưu...';
    }

    try {
      if (id) {
        // Cập nhật điểm đến đã có
        await API.admin.updateDestination(id, payload);
        window.toast.success(`Đã cập nhật thông tin "${name}" thành công!`);
      } else {
        // Thêm mới
        await API.admin.addDestination(payload);
        window.toast.success(`Đã thêm mới điểm đến "${name}" vào hệ thống!`);
      }

      if (window.modal) window.modal.close('modal-add-destination');
      loadDestinations();
      loadDashboardStats();
    } catch (err) {
      window.toast.error(err.message || 'Lỗi khi lưu điểm đến');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-regular fa-floppy-disk" aria-hidden="true"></i> Lưu thông tin điểm đến';
      }
    }
  });

  // ── 5. TAB 3: USERS & PASSWORD & SELECTION MANAGEMENT ────
  let allAdminUsers = [];
  const selectedUserIds = new Set();
  const revealedPasswords = new Set();

  function isTestAccount(email) {
    if (!email) return false;
    const lower = email.toLowerCase();
    return lower.startsWith('test_security_') ||
           lower.startsWith('lock_test_') ||
           lower.startsWith('user_alpha_') ||
           lower.startsWith('user_beta_') ||
           lower.startsWith('flow_user_') ||
           lower.startsWith('pwd_change_') ||
           lower.startsWith('t_valid');
  }

  function updateBulkActionUI() {
    const count = selectedUserIds.size;
    const countBadge = document.getElementById('user-selected-count');
    if (countBadge) countBadge.textContent = `Đã chọn: ${count}`;

    const bulkDelBtn = document.getElementById('btn-bulk-delete');
    if (bulkDelBtn) {
      bulkDelBtn.disabled = count === 0;
      bulkDelBtn.innerHTML = `<i class="fa-regular fa-trash-can" aria-hidden="true"></i> Xóa đã chọn (${count})`;
    }

    const bulkLockBtn = document.getElementById('btn-bulk-lock');
    if (bulkLockBtn) bulkLockBtn.disabled = count === 0;

    const bulkUnlockBtn = document.getElementById('btn-bulk-unlock');
    if (bulkUnlockBtn) bulkUnlockBtn.disabled = count === 0;

    // Update master checkbox state
    const masterChk = document.getElementById('user-select-all');
    if (masterChk) {
      const visibleCheckboxes = document.querySelectorAll('.user-select-chk');
      if (visibleCheckboxes.length > 0) {
        const allChecked = Array.from(visibleCheckboxes).every(cb => cb.checked);
        const someChecked = Array.from(visibleCheckboxes).some(cb => cb.checked);
        masterChk.checked = allChecked;
        masterChk.indeterminate = someChecked && !allChecked;
      } else {
        masterChk.checked = false;
        masterChk.indeterminate = false;
      }
    }
  }

  function filterAndRenderUsers() {
    const usersTbody = document.getElementById('users-tbody') || document.getElementById('admin-users-tbody');
    if (!usersTbody) return;

    const searchQ = (document.getElementById('admin-user-search')?.value || '').toLowerCase().trim();
    const roleFilter = document.getElementById('admin-user-role-filter')?.value || 'all';
    const statusFilter = document.getElementById('admin-user-status-filter')?.value || 'all';
    const sortBy = document.getElementById('admin-user-sort')?.value || 'id_asc';
    const onlyTests = Boolean(document.getElementById('admin-user-only-tests')?.checked);

    let filtered = allAdminUsers.slice();

    if (searchQ) {
      filtered = filtered.filter(u => 
        (u.name && u.name.toLowerCase().includes(searchQ)) ||
        (u.email && u.email.toLowerCase().includes(searchQ)) ||
        String(u.id).includes(searchQ)
      );
    }

    if (roleFilter !== 'all') {
      filtered = filtered.filter(u => u.role === roleFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(u => statusFilter === 'active' ? u.is_active === 1 : u.is_active === 0);
    }

    if (onlyTests) {
      filtered = filtered.filter(u => isTestAccount(u.email));
    }

    // Default sort by real users.id ASC; STT is computed sequentially from 1 over the displayed list
    filtered.sort((a, b) => {
      if (sortBy === 'name_asc') {
        const cmp = String(a.name || '').localeCompare(String(b.name || ''), 'vi');
        return cmp !== 0 ? cmp : (Number(a.id) - Number(b.id));
      }
      if (sortBy === 'created_desc') {
        const cmp = String(b.created_at || '').localeCompare(String(a.created_at || ''));
        return cmp !== 0 ? cmp : (Number(b.id) - Number(a.id));
      }
      return Number(a.id) - Number(b.id);
    });

    if (filtered.length === 0) {
      usersTbody.innerHTML = `<tr><td colspan="10" style="text-align:center;padding:36px;color:var(--color-text-secondary);">Không tìm thấy tài khoản phù hợp với điều kiện lọc.</td></tr>`;
      updateBulkActionUI();
      return;
    }

    const pageOffset = 0; // Supports pagination offset if enabled in the future
    usersTbody.innerHTML = filtered.map((u, idx) => {
      const stt = pageOffset + idx + 1;
      const isAdmin = u.role === 'admin';
      const isCurrent = u.id === currentUser.id;
      const isChecked = selectedUserIds.has(u.id);
      const isTest = isTestAccount(u.email);
      const isRevealed = revealedPasswords.has(u.id);

      const safeName = (u.name || '').replace(/'/g, "\\'");

      return `
        <tr data-user-id="${u.id}" data-stt="${stt}" style="background:${isChecked ? 'rgba(15,118,110,0.06)' : 'transparent'};">
          <td style="text-align:center;">
            <input type="checkbox" class="user-select-chk" data-id="${u.id}" 
                   ${isChecked ? 'checked' : ''} 
                   ${isCurrent ? 'disabled title="Không thể chọn chính mình để xóa"' : ''}
                   onchange="window.toggleSelectUserRow(${u.id}, this.checked)"
                   style="width:16px;height:16px;cursor:pointer;">
          </td>
          <td class="user-stt-cell" title="ID hệ thống: #${u.id}"><strong>${stt}</strong></td>
          <td>
            <strong>${u.name}</strong> 
            ${isCurrent ? '<span style="font-size:10px;color:var(--color-primary);font-weight:700;">(Bạn)</span>' : ''}
            ${isTest ? '<span class="badge" style="font-size:10px;background:#fef3c7;color:#92400e;margin-left:4px;">Test</span>' : ''}
          </td>
          <td><code>${u.email}</code></td>
          <td>
            <div style="display:flex;align-items:center;gap:6px;">
              <span id="pwd-disp-${u.id}" style="font-family:monospace;font-size:12px;background:var(--color-surface-elevated,#f1f5f9);padding:4px 8px;border-radius:6px;border:1px solid var(--color-border,#cbd5e1);letter-spacing:${isRevealed ? 'normal' : '2px'};user-select:all;">
                ${u.plain_password ? '••••••••' : 'Chưa lưu mật khẩu'}
              </span>
              <button type="button" class="btn-action-xs" title="${u.plain_password ? (isRevealed ? 'Ẩn mật khẩu' : 'Xem mật khẩu') : 'Tài khoản này chưa có bản mật khẩu được lưu'}" aria-label="${isRevealed ? 'Ẩn mật khẩu' : 'Xem mật khẩu'}" aria-pressed="${isRevealed}" data-password-toggle="${u.id}" ${u.plain_password ? '' : 'disabled'}>
                <i class="fa-regular ${isRevealed ? 'fa-eye-slash' : 'fa-eye'}" aria-hidden="true"></i>
              </button>
              ${u.plain_password ? `
                <button type="button" class="btn-action-xs" title="Sao chép mật khẩu" aria-label="Sao chép mật khẩu" data-password-copy="${u.id}">
                  <i class="fa-regular fa-copy" aria-hidden="true"></i>
                </button>
              ` : ''}
              <button class="btn-action-xs" style="color:var(--color-primary);" title="Đặt lại mật khẩu mới" aria-label="Đặt lại mật khẩu mới" onclick="window.promptResetPassword(${u.id}, '${safeName}')">
                <i class="fa-regular fa-pen-to-square" aria-hidden="true"></i>
              </button>
            </div>
            ${u.plain_password && u.password_matches_login === false ? '<small style="display:block;margin-top:5px;color:var(--color-warning);" title="Bản đã lưu không khớp mật khẩu đăng nhập hiện tại">Bản lưu cũ</small>' : ''}
          </td>
          <td>
            ${isAdmin 
              ? '<span class="badge" style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;font-weight:700;"><i class="fa-solid fa-crown" aria-hidden="true"></i> Admin</span>'
              : '<span class="badge" style="background:#e0f2fe;color:#0369a1;border:1px solid #bae6fd;font-weight:700;"><i class="fa-regular fa-user" aria-hidden="true"></i> User</span>'
            }
          </td>
          <td><strong>${u.trip_count || 0}</strong> chuyến</td>
          <td><span style="font-size:12px;color:var(--color-text-tertiary);">${u.created_at ? u.created_at.split(' ')[0] : ''}</span></td>
          <td>
            <span class="badge-status ${u.is_active ? 'active' : 'pending'}">
              ${u.is_active ? 'Hoạt động' : 'Đã khóa'}
            </span>
          </td>
          <td>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${isAdmin ? `
                <button class="btn-action-xs" style="background:#f1f5f9;color:#475569;border-color:#cbd5e1;" 
                        onclick="updateRole(${u.id}, 'user', '${safeName}')" ${isCurrent ? 'disabled title="Không thể tự hạ quyền của chính mình"' : ''}>
                  <i class="fa-regular fa-user" aria-hidden="true"></i> User
                </button>
              ` : `
                <button class="btn-action-xs" style="background:#fee2e2;color:#b91c1c;border-color:#fca5a5;" 
                        onclick="updateRole(${u.id}, 'admin', '${safeName}')">
                  <i class="fa-solid fa-crown" aria-hidden="true"></i> Admin
                </button>
              `}

              ${!isCurrent ? `
                <button class="btn-action-xs" style="background:#f8fafc;color:#64748b;border-color:#e2e8f0;" 
                        onclick="toggleStatus(${u.id}, ${u.is_active ? 0 : 1}, '${safeName}')">
                  ${u.is_active ? '<i class="fa-solid fa-lock" aria-hidden="true"></i> Khóa' : '<i class="fa-solid fa-unlock" aria-hidden="true"></i> Mở'}
                </button>
              ` : ''}

              ${!isAdmin && !isCurrent ? `
                <button class="btn-action-xs" style="background:#fee2e2;color:#b91c1c;border-color:#fca5a5;" 
                        onclick="deleteUser(${u.id}, '${safeName}')">
                  <i class="fa-regular fa-trash-can" aria-hidden="true"></i> Xóa
                </button>
              ` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    filtered.forEach(user => syncPasswordCell(user.id));
    updateBulkActionUI();
  }

  async function loadUsers() {
    const usersTbody = document.getElementById('users-tbody') || document.getElementById('admin-users-tbody');
    if (!usersTbody) return;

    try {
      allAdminUsers = await API.admin.getUsers();
      filterAndRenderUsers();
    } catch (err) {
      usersTbody.innerHTML = `<tr><td colspan="10" style="color:var(--color-error);text-align:center;">Lỗi tải người dùng: ${err.message}</td></tr>`;
    }
  }

  // Row selection handler
  window.toggleSelectUserRow = (id, checked) => {
    if (checked) {
      selectedUserIds.add(id);
    } else {
      selectedUserIds.delete(id);
    }
    updateBulkActionUI();
  };

  // Master select all handler
  document.getElementById('user-select-all')?.addEventListener('change', (e) => {
    const isChecked = e.target.checked;
    const checkboxes = document.querySelectorAll('.user-select-chk:not(:disabled)');
    checkboxes.forEach(cb => {
      const id = parseInt(cb.dataset.id, 10);
      cb.checked = isChecked;
      if (isChecked) {
        selectedUserIds.add(id);
      } else {
        selectedUserIds.delete(id);
      }
    });
    updateBulkActionUI();
  });

  function syncPasswordCell(id) {
    const user = allAdminUsers.find(item => item.id === id);
    const value = document.getElementById(`pwd-disp-${id}`);
    if (!user || !value) return;
    const isRevealed = Boolean(user.plain_password && revealedPasswords.has(id));
    value.textContent = user.plain_password
      ? (isRevealed ? user.plain_password : '••••••••')
      : 'Chưa lưu mật khẩu';
    value.style.letterSpacing = isRevealed || !user.plain_password ? 'normal' : '2px';
    const button = document.querySelector(`[data-password-toggle="${id}"]`);
    if (button) {
      button.setAttribute('aria-pressed', String(isRevealed));
      button.setAttribute('aria-label', isRevealed ? 'Ẩn mật khẩu' : 'Xem mật khẩu');
      button.innerHTML = `<i class="fa-regular ${isRevealed ? 'fa-eye-slash' : 'fa-eye'}" aria-hidden="true"></i>`;
      if (user.plain_password) button.title = isRevealed ? 'Ẩn mật khẩu' : 'Xem mật khẩu';
    }
  }

  const passwordTable = document.getElementById('users-tbody') || document.getElementById('admin-users-tbody');
  passwordTable?.addEventListener('click', event => {
    const toggle = event.target.closest('[data-password-toggle]');
    const copy = event.target.closest('[data-password-copy]');
    if (toggle) window.toggleRevealPassword(Number(toggle.dataset.passwordToggle));
    if (copy) window.copyAccountPassword(Number(copy.dataset.passwordCopy));
  });

  // Toggle reveal password
  window.toggleRevealPassword = (id) => {
    if (!allAdminUsers.find(user => user.id === id)?.plain_password) return;
    if (revealedPasswords.has(id)) {
      revealedPasswords.delete(id);
    } else {
      revealedPasswords.add(id);
    }
    syncPasswordCell(id);
  };

  // Copy password
  window.copyAccountPassword = (id) => {
    const pwd = allAdminUsers.find(user => user.id === id)?.plain_password;
    if (!pwd) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(pwd).then(() => {
        window.toast ? window.toast.success('Đã sao chép mật khẩu!') : alert('Đã sao chép mật khẩu!');
      }).catch(() => {
        prompt('Mật khẩu tài khoản:', pwd);
      });
    } else {
      prompt('Mật khẩu tài khoản:', pwd);
    }
  };

  // Reset password prompt
  window.promptResetPassword = async (id, name) => {
    const newPwd = prompt(`Nhập mật khẩu mới cho tài khoản "${name}":`, 'Password@123');
    if (!newPwd || !newPwd.trim()) return;

    if (newPwd.trim().length < 6) {
      window.toast ? window.toast.error('Mật khẩu mới phải có ít nhất 6 ký tự!') : alert('Mật khẩu phải từ 6 ký tự!');
      return;
    }

    try {
      const res = await API.admin.resetUserPassword(id, newPwd.trim());
      window.toast ? window.toast.success(res.message || 'Đã cập nhật mật khẩu thành công!') : alert('Đã cập nhật mật khẩu!');
      const u = allAdminUsers.find(x => x.id === id);
      if (u) {
        u.plain_password = newPwd.trim();
        u.password_matches_login = true;
        revealedPasswords.add(id);
      }
      filterAndRenderUsers();
    } catch (err) {
      window.toast ? window.toast.error(err.message || 'Lỗi khi đổi mật khẩu') : alert(err.message);
    }
  };

  // Bulk Delete
  document.getElementById('btn-bulk-delete')?.addEventListener('click', async () => {
    const count = selectedUserIds.size;
    if (count === 0) return;

    if (!confirm(`CẢNH BÁO: Bạn có chắc chắn muốn xóa vĩnh viễn ${count} tài khoản người dùng đã chọn?\nThao tác này không thể hoàn tác!`)) {
      return;
    }

    try {
      const res = await API.admin.bulkDeleteUsers(Array.from(selectedUserIds));
      window.toast ? window.toast.success(res.message || `Đã xóa thành công ${res.count} tài khoản!`) : alert(res.message);
      selectedUserIds.clear();
      await loadUsers();
      if (typeof loadDashboardStats === 'function') loadDashboardStats();
    } catch (err) {
      window.toast ? window.toast.error(err.message || 'Lỗi xóa hàng loạt') : alert(err.message);
    }
  });

  // Clean Test Users
  document.getElementById('btn-clean-test-users')?.addEventListener('click', async () => {
    if (!confirm('Bạn có chắc chắn muốn xóa sạch toàn bộ tài khoản thử nghiệm (test_*, user_alpha_*, etc.) sinh tự động khỏi hệ thống?')) {
      return;
    }

    try {
      const res = await API.admin.bulkDeleteUsers([], true);
      window.toast ? window.toast.success(res.message || 'Đã dọn dẹp các tài khoản test!') : alert(res.message);
      selectedUserIds.clear();
      await loadUsers();
      if (typeof loadDashboardStats === 'function') loadDashboardStats();
    } catch (err) {
      window.toast ? window.toast.error(err.message || 'Lỗi khi dọn dẹp tài khoản test') : alert(err.message);
    }
  });

  // Bulk Lock
  document.getElementById('btn-bulk-lock')?.addEventListener('click', async () => {
    const count = selectedUserIds.size;
    if (count === 0) return;
    if (!confirm(`Bạn có chắc muốn KHÓA ${count} tài khoản đã chọn?`)) return;

    try {
      const res = await API.admin.bulkUpdateUserStatus(Array.from(selectedUserIds), false);
      window.toast ? window.toast.info(res.message) : alert(res.message);
      selectedUserIds.clear();
      await loadUsers();
    } catch (err) {
      window.toast ? window.toast.error(err.message || 'Lỗi khi khóa') : alert(err.message);
    }
  });

  // Bulk Unlock
  document.getElementById('btn-bulk-unlock')?.addEventListener('click', async () => {
    const count = selectedUserIds.size;
    if (count === 0) return;
    if (!confirm(`Bạn có chắc muốn MỞ KHÓA ${count} tài khoản đã chọn?`)) return;

    try {
      const res = await API.admin.bulkUpdateUserStatus(Array.from(selectedUserIds), true);
      window.toast ? window.toast.success(res.message) : alert(res.message);
      selectedUserIds.clear();
      await loadUsers();
    } catch (err) {
      window.toast ? window.toast.error(err.message || 'Lỗi khi mở khóa') : alert(err.message);
    }
  });

  // Filter & sort input listeners
  document.getElementById('admin-user-search')?.addEventListener('input', () => filterAndRenderUsers());
  document.getElementById('admin-user-role-filter')?.addEventListener('change', () => filterAndRenderUsers());
  document.getElementById('admin-user-status-filter')?.addEventListener('change', () => filterAndRenderUsers());
  document.getElementById('admin-user-sort')?.addEventListener('change', () => filterAndRenderUsers());
  document.getElementById('admin-user-only-tests')?.addEventListener('change', () => filterAndRenderUsers());

  window.updateRole = async (id, newRole, name) => {
    const roleText = newRole === 'admin' ? 'Quản trị viên (Admin)' : 'Người dùng thông thường (User)';
    if (!confirm(`Bạn có chắc chắn muốn cấp vai trò "${roleText}" cho ${name}?`)) return;

    try {
      await API.admin.updateUserRole(id, newRole);
      window.toast.success(`Đã cập nhật vai trò của ${name} thành ${roleText}!`);
      loadUsers();
    } catch (err) {
      window.toast.error(err.message || 'Không thể đổi vai trò');
    }
  };

  window.toggleStatus = async (id, newStatus, name) => {
    try {
      await API.admin.updateUserStatus(id, newStatus);
      window.toast.info(`Đã ${newStatus ? 'kích hoạt' : 'khóa'} tài khoản ${name}`);
      loadUsers();
    } catch (err) {
      window.toast.error(err.message || 'Thao tác thất bại');
    }
  };

  window.deleteUser = async (id, name) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa vĩnh viễn tài khoản "${name}" khỏi hệ thống? Dữ liệu chuyến đi và đánh giá của tài khoản này sẽ bị xóa.`)) return;
    try {
      const res = await API.admin.deleteUser(id);
      window.toast.success(res.message || `Đã xóa tài khoản "${name}" thành công!`);
      selectedUserIds.delete(id);
      loadUsers();
      if (typeof loadDashboardStats === 'function') loadDashboardStats();
    } catch (err) {
      window.toast.error(err.message || 'Không thể xóa người dùng');
    }
  };

  // Modal Tạo User mới
  const userModal = document.getElementById('modal-add-user');
  document.getElementById('btn-open-add-user')?.addEventListener('click', () => {
    userModal?.classList.add('active');
  });
  document.getElementById('btn-close-user-modal')?.addEventListener('click', () => {
    userModal?.classList.remove('active');
  });
  document.getElementById('btn-cancel-user-modal')?.addEventListener('click', () => {
    userModal?.classList.remove('active');
  });

  document.getElementById('form-add-user')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const name = (form.querySelector('[name="name"]') || document.getElementById('new-user-name'))?.value.trim();
    const email = (form.querySelector('[name="email"]') || document.getElementById('new-user-email'))?.value.trim();
    const password = (form.querySelector('[name="password"]') || document.getElementById('new-user-password'))?.value;

    try {
      await API.admin.createUser({ name, email, password });
      window.toast.success(`Đã tạo thành công tài khoản User cho ${name}!`);
      if (window.modal) window.modal.close('modal-add-user');
      userModal?.classList.remove('active');
      form.reset();
      loadUsers();
      loadDashboardStats();
    } catch (err) {
      window.toast.error(err.message || 'Lỗi khi tạo người dùng');
    }
  });

  // ── 6. TAB 4: AI CHAT LOGS ────────────────────────────────
  async function loadAiLogs() {
    const aiTbody = document.getElementById('ai-logs-tbody') || document.getElementById('admin-ai-logs-tbody');
    if (!aiTbody) return;

    try {
      const logs = await API.admin.getChatLogs();
      if (!logs || logs.length === 0) {
        aiTbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--color-text-secondary);padding:24px;">Chưa có lượt tương tác chat AI nào được ghi nhận.</td></tr>`;
        return;
      }

      aiTbody.innerHTML = logs.map(l => `
        <tr>
          <td><span style="font-size:11px;color:var(--color-text-tertiary);">${l.created_at || ''}</span></td>
          <td><strong>${l.user_name || 'Khách ẩn danh'}</strong><br><span style="font-size:11px;color:var(--color-text-secondary);">${l.user_email || ''}</span></td>
          <td style="max-width:280px;font-size:13px;color:var(--color-text-primary);">${l.message}</td>
          <td style="max-width:320px;font-size:12px;color:var(--color-text-secondary);white-space:pre-wrap;">${l.reply}</td>
        </tr>
      `).join('');
    } catch (err) {
      aiTbody.innerHTML = `<tr><td colspan="4" style="color:var(--color-error);text-align:center;">Lỗi tải chat logs: ${err.message}</td></tr>`;
    }
  }

  // ── 7. TAB 5: COMMUNITY MODERATION (BÀI VIẾT & ĐÁNH GIÁ) ──
  function escHtml(v) {
    return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function modPostCategoryLabel(p) {
    if (p.post_type === 'qa') return 'Hỏi & Đáp';
    if (p.post_type === 'trip') return 'Lịch trình';
    return 'Cẩm nang trải nghiệm';
  }

  let activePreviewPostId = null;

  async function loadReviews() {
    const reviewsTbody = document.getElementById('reviews-tbody') || document.getElementById('admin-reviews-tbody');
    if (!reviewsTbody) return;
    const filterEl = document.getElementById('community-mod-filter');
    const filterStatus = filterEl ? filterEl.value : 'all';

    try {
      const posts = await API.admin.getCommunityModeration(filterStatus);
      if (!posts || posts.length === 0) {
        reviewsTbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--color-text-secondary);padding:24px;">Không có bài viết nào trong mục kiểm duyệt.</td></tr>`;
        return;
      }

      reviewsTbody.innerHTML = posts.map(p => {
        const isPending = p.status === 'pending';
        const isAdminPost = p.user_role === 'admin';
        const placeSub = p.place_name ? `<div style="font-size:11.5px;color:var(--color-primary);margin-top:2px;">${escHtml(p.place_name)}</div>` : '';
        const catBadge = `<span class="badge" style="font-size:11px;background:var(--color-surface-2);color:var(--color-text-primary);border:1px solid var(--color-border);">${modPostCategoryLabel(p)}</span>`;
        const ratingHtml = p.rating != null ? `<div style="color:#f59e0b;font-weight:700;font-size:12.5px;margin-top:4px;"><i class="fa-solid fa-star" aria-hidden="true"></i> ${p.rating} / 5</div>` : '';
        const titleHtml = p.title ? `<div style="font-weight:700;color:var(--color-text-primary);margin-bottom:3px;">${escHtml(p.title)}</div>` : '';
        const snippet = String(p.content || p.description || '').slice(0, 140);
        const statusBtn = isPending
          ? `<button type="button" class="badge-status pending" style="border:1px solid rgba(245,158,11,0.45);cursor:pointer;" title="Nhấn để kiểm duyệt và hiển thị" onclick="approveModerationPost(${p.id}, true)">Chờ kiểm duyệt</button>`
          : `<span class="badge-status active">Đã kiểm duyệt</span>`;

        return `
          <tr data-community-id="${p.id}">
            <td>
              <strong>${escHtml(p.user_name || 'Ẩn danh')}</strong>
              ${isAdminPost ? '<span class="badge badge-primary" style="font-size:10px;padding:2px 6px;margin-left:4px;">Admin</span>' : ''}
              <br><span style="font-size:11px;color:var(--color-text-secondary);">${escHtml(p.user_email || '')}</span>
            </td>
            <td>
              <span class="badge" style="font-size:11px;">${escHtml(p.destination_name || 'Việt Nam')}</span>
              ${placeSub}
            </td>
            <td>${catBadge}${ratingHtml}</td>
            <td style="max-width:280px;font-size:13px;">${titleHtml}<div style="color:var(--color-text-secondary);">${escHtml(snippet)}${String(p.content || '').length > 140 ? '…' : ''}</div></td>
            <td>${statusBtn}</td>
            <td>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="btn-action-xs" onclick="openAdminPreviewPost(${p.id})">
                  <i class="fa-regular fa-eye" aria-hidden="true"></i> Xem
                </button>
                <button type="button" class="btn-action-xs" style="background:#fee2e2;color:#b91c1c;border-color:#fca5a5;" onclick="deleteCommunityModPost(${p.id})">
                  <i class="fa-regular fa-trash-can" aria-hidden="true"></i> Xóa
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
    } catch (err) {
      reviewsTbody.innerHTML = `<tr><td colspan="6" style="color:var(--color-error);text-align:center;">Lỗi tải danh sách kiểm duyệt: ${escHtml(err.message)}</td></tr>`;
    }
  }

  window.approveModerationPost = async (id, approved = true) => {
    try {
      const res = await API.admin.approveCommunityPost(id, approved);
      window.toast?.success?.(res?.message || 'Đã kiểm duyệt và hiển thị bài viết');
      await loadReviews();
    } catch (err) {
      window.toast?.error?.(err.message || 'Lỗi thao tác');
    }
  };

  window.deleteCommunityModPost = async (id, explicitReason = null) => {
    const reasonInput = explicitReason !== null
      ? explicitReason
      : prompt('Nhập lý do xóa bài viết vi phạm (sẽ gửi cảnh báo Warning tới người đăng):', 'Nội dung vi phạm tiêu chuẩn cộng đồng');
    if (reasonInput === null) return;
    const reason = String(reasonInput).trim() || 'Nội dung vi phạm tiêu chuẩn cộng đồng';
    try {
      await API.admin.deleteCommunityPost(id, reason);
      window.toast?.success?.('Đã xóa bài viết vi phạm và gửi cảnh báo Warning tới tác giả.');
      window.modal?.close?.('modal-admin-preview-post');
      await Promise.all([loadReviews(), loadAdminReports()]);
    } catch (err) {
      window.toast?.error?.(err.message || 'Lỗi khi xóa bài viết');
    }
  };

  window.openAdminPreviewPost = async (id) => {
    try {
      const post = await API.admin.getCommunityModerationDetail(id);
      if (!post) return;
      activePreviewPostId = post.id;
      const isPending = post.status === 'pending';

      const statusBadge = document.getElementById('admin-preview-status-badge');
      if (statusBadge) {
        statusBadge.className = `badge-status ${isPending ? 'pending' : 'active'}`;
        statusBadge.textContent = isPending ? 'Chờ kiểm duyệt' : 'Đã kiểm duyệt';
      }
      const catBadge = document.getElementById('admin-preview-category-badge');
      if (catBadge) catBadge.textContent = modPostCategoryLabel(post);

      const ratingSlot = document.getElementById('admin-preview-rating-slot');
      if (ratingSlot) {
        ratingSlot.innerHTML = post.rating != null && window.TravelPostReader?.formatRatingPillHtml
          ? window.TravelPostReader.formatRatingPillHtml(post.rating)
          : '';
      }

      document.getElementById('admin-preview-author').textContent = `${post.user_name || 'Ẩn danh'} (${post.user_email || ''})`;
      document.getElementById('admin-preview-meta').textContent = [
        post.destination_name,
        post.place_name,
        post.created_at ? new Date(post.created_at).toLocaleString('vi-VN') : ''
      ].filter(Boolean).join(' · ');
      document.getElementById('admin-preview-title').textContent = post.title || '';
      document.getElementById('admin-preview-content').textContent = post.content || post.description || '';

      const galleryEl = document.getElementById('admin-preview-gallery');
      const imgs = Array.isArray(post.images) && post.images.length
        ? post.images
        : (post.cover_image ? [post.cover_image] : []);
      if (window.TravelPostReader?.renderHorizontalGallery) {
        window.TravelPostReader.renderHorizontalGallery(galleryEl, imgs, post.title);
      } else if (galleryEl) {
        galleryEl.innerHTML = imgs.length ? `<img src="${escHtml(imgs[0])}" style="max-height:280px;width:100%;object-fit:cover;border-radius:12px;">` : '';
      }

      const reasonInput = document.getElementById('admin-preview-delete-reason');
      if (reasonInput) reasonInput.value = '';
      const approveBtn = document.getElementById('btn-admin-preview-approve');
      if (approveBtn) {
        approveBtn.style.display = isPending ? 'inline-flex' : 'none';
        approveBtn.onclick = async () => {
          await window.approveModerationPost(post.id, true);
          window.modal?.close?.('modal-admin-preview-post');
        };
      }
      const delBtn = document.getElementById('btn-admin-preview-delete');
      if (delBtn) {
        delBtn.onclick = async () => {
          const reason = reasonInput?.value?.trim() || 'Nội dung vi phạm tiêu chuẩn cộng đồng';
          await window.deleteCommunityModPost(post.id, reason);
        };
      }
      window.modal?.open?.('modal-admin-preview-post');
    } catch (err) {
      window.toast?.error?.(err.message || 'Không tải được chi tiết bài viết');
    }
  };

  document.getElementById('community-mod-filter')?.addEventListener('change', loadReviews);
  document.getElementById('btn-reload-community-mod')?.addEventListener('click', loadReviews);
  document.getElementById('btn-switch-to-reports')?.addEventListener('click', () => {
    activateAdminTab('admin-tab-reports');
    window.location.hash = 'reports';
  });

  window.toggleApproveReview = async (id, newApproveStatus) => {
    try {
      await API.admin.approveReview(id, newApproveStatus);
      window.toast.info(newApproveStatus ? 'Đã phê duyệt đánh giá công khai' : 'Đã chuyển về chờ kiểm duyệt');
      loadReviews();
    } catch (err) {
      window.toast.error(err.message || 'Lỗi thao tác');
    }
  };

  window.deleteReviewItem = async (id) => {
    if (!confirm('Bạn có chắc chắn muốn xóa vĩnh viễn đánh giá này?')) return;
    try {
      await API.admin.deleteReview(id);
      window.toast.success('Đã xóa đánh giá');
      loadReviews();
    } catch (err) {
      window.toast.error(err.message || 'Lỗi khi xóa');
    }
  };

  // ── 7. TAB 6: REPORTS MODERATION ─────────────────────────
  async function loadAdminReports() {
    const reportsTbody = document.getElementById('reports-tbody');
    if (!reportsTbody) return;

    try {
      const reports = await API.admin.getReports();
      const pendingBadge = document.getElementById('pending-reports-count');
      if (pendingBadge) pendingBadge.textContent = String((reports || []).filter(r => r.status === 'pending').length);
      if (!reports || reports.length === 0) {
        reportsTbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:32px;color:var(--color-text-secondary);">Chưa có báo cáo vi phạm nào.</td></tr>`;
        return;
      }

      reportsTbody.replaceChildren();
      for (const r of reports) {
        const tr=document.createElement('tr');
        const cell=value=>{ const td=tr.insertCell(); td.textContent=value || ''; return td; };
        const link=label=>{ const a=document.createElement('a'); a.textContent=label; a.href='/community.html?post='+r.item_id+'&report='+r.id; return a; };
        cell('#'+r.id); cell(r.reporter_name || 'Tài khoản đã xoá');
        const title=r.target_title || 'Bài #'+r.item_id;
        const available=r.target_status==='published';
        const target=cell(); if (available) target.append(link(title)); else target.textContent=title+' · Bài không còn hiển thị';
        cell([r.reason,r.description].filter(Boolean).join(' · '));
        cell(new Date(r.created_at).toLocaleString('vi-VN'));
        cell(r.status==='pending'?'Chưa xử lý':'Đã xử lý');
        const action=cell();
        if (r.status==='pending' && available) action.append(link('Xem và xử lý'));
        else if (r.status==='pending') {
          const close=document.createElement('button'); close.textContent='Ghi nhận bài đã gỡ';
          close.onclick=async()=>{try {await API.admin.resolveReport(r.id,'dismiss');await loadAdminReports();} catch(e){window.toast?.error(e.message);}};
          action.append(close);
        } else {
          const label={delete:'Xoá bài viết',dismiss:'Duyệt bài viết',removed:'Bài đã được gỡ'}[r.decision] || 'Đã xử lý trước khi lưu chi tiết';
          action.append(label);
          const detail=document.createElement('small'); detail.style.display='block';
          detail.textContent=[r.handler_name || (r.handled_by && '#'+r.handled_by),r.handled_at,r.handling_reason].filter(Boolean).join(' · ');
          action.append(detail);
        }
        reportsTbody.append(tr);
      }
    } catch (err) {
      reportsTbody.innerHTML = `<tr><td colspan="7" style="color:var(--color-error);text-align:center;">Lỗi tải báo cáo: ${err.message}</td></tr>`;
    }
  }

  window.loadAdminReports = loadAdminReports;

  // Khởi động nạp dữ liệu cho tất cả các tab
  loadDashboardStats();
  loadDestinations();
  loadUsers();
  loadAiLogs();
  loadReviews();
  loadAdminReports();

  // Kích hoạt tab theo URL hash nếu có (ví dụ #destinations)
  if (window.location.hash) {
    handleUrlHash();
  }
});
