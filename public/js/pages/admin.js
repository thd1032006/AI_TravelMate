/**
 * Travel Trip - Super Admin & RBAC Dashboard Controller
 * - Loads live permissions from GET /api/admin/me/permissions (backend enforces on every request)
 * - Dedicated Admin Operational Notification Bell (channel=admin)
 * - Zero password or secret exposure anywhere
 * - Full CRUD & moderation across all Travel Trip operational entities
 */

document.addEventListener('DOMContentLoaded', async () => {
  'use strict';

  const currentUser = API.auth.getCurrentUser();
  if (!currentUser || currentUser.role !== 'admin' || currentUser.authPortal !== 'admin') {
    API.auth.clearClientState();
    window.location.href = '/admin-login.html?reauth=1';
    return;
  }

  function esc(val) {
    return String(val ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function fmtDateTime(raw) {
    if (!raw) return '—';
    const d = new Date(raw);
    return Number.isFinite(+d) ? d.toLocaleString('vi-VN') : String(raw);
  }

  function toastOk(msg) { window.toast?.success ? window.toast.success(msg) : window.appAlert?.(msg, 'success'); }
  function toastErr(msg) { window.toast?.error ? window.toast.error(msg) : window.appAlert?.(msg, 'error'); }
  function toastInfo(msg) { window.toast?.info ? window.toast.info(msg) : window.appAlert?.(msg, 'info'); }

  const PLACEHOLDER_IMG = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#E2E8F0"/><text x="160" y="106" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#64748B">Chưa có ảnh xác minh</text></svg>'
  );

  // ── 1. HYDRATE LIVE RBAC PERMISSIONS FROM BACKEND ──────────
  let myAccess = {
    isSuperAdmin: false,
    adminRole: 'custom_admin',
    permissions: [],
    catalog: [],
    presets: {}
  };

  try {
    myAccess = await API.admin.getMyPermissions();
    const roleBadge = document.getElementById('admin-role-badge');
    if (roleBadge) {
      roleBadge.textContent = myAccess.isSuperAdmin
        ? 'SUPER ADMIN'
        : (myAccess.presets?.[myAccess.adminRole]?.label || myAccess.adminRole || 'ADMIN');
    }
  } catch (err) {
    if (err.status === 401 || err.status === 403) {
      API.auth.clearClientState();
      window.location.href = '/admin-login.html?reauth=1';
      return;
    }
  }

  const hasPerm = p => myAccess.isSuperAdmin || (Array.isArray(myAccess.permissions) && myAccess.permissions.includes(p));

  const navItems = Array.from(document.querySelectorAll('.admin-nav-item'));
  const tabContents = Array.from(document.querySelectorAll('.admin-tab-content'));

  // Hide tabs caller does not have permission for (backend enforces independently too)
  navItems.forEach(btn => {
    const reqPerm = btn.dataset.perm;
    if (reqPerm && !hasPerm(reqPerm)) {
      btn.style.display = 'none';
      btn.setAttribute('aria-hidden', 'true');
    }
  });

  // ── 2. ADMIN OPERATIONAL NOTIFICATION BELL (channel=admin) ──
  const notifToggle = document.getElementById('admin-notif-toggle');
  const notifPanel = document.getElementById('admin-notif-panel');
  const notifBadge = document.getElementById('admin-notif-badge');
  const notifList = document.getElementById('admin-notif-list');
  const notifReadAll = document.getElementById('admin-notif-read-all');
  let notifGen = 0;

  async function loadAdminNotifications() {
    if (!notifList) return;
    const gen = ++notifGen;
    try {
      const res = await API.request('/notifications?channel=admin');
      if (gen !== notifGen) return;
      const items = Array.isArray(res?.data) ? res.data : [];
      const unread = Number(res?.unread || 0);
      if (notifBadge) notifBadge.textContent = unread > 0 ? String(unread) : '';
      if (notifToggle) notifToggle.setAttribute('aria-label', `Thông báo quản trị (${unread} chưa đọc)`);

      if (!items.length) {
        notifList.innerHTML = '<div style="padding:20px;text-align:center;font-size:13px;color:var(--color-text-tertiary);">Chưa có thông báo vận hành nào.</div>';
        return;
      }

      notifList.replaceChildren();
      for (const n of items) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'admin-notif-item';
        btn.dataset.unread = String(!n.read_at);
        const msgEl = document.createElement('span');
        msgEl.textContent = n.message;
        const meta = document.createElement('small');
        meta.textContent = `${n.read_at ? 'Đã đọc' : 'Mới'} · ${fmtDateTime(n.created_at)}`;
        btn.append(msgEl, meta);
        btn.addEventListener('click', async () => {
          try {
            await API.request(`/notifications/${n.id}/read?channel=admin`, { method: 'PATCH' });
            await loadAdminNotifications();
          } catch {}
          if (notifPanel) notifPanel.hidden = true;
          if (notifToggle) notifToggle.setAttribute('aria-expanded', 'false');
          const link = String(n.link_url || '');
          if (link.includes('#reports') || n.kind === 'report') {
            activateAdminTab('admin-tab-reports');
            window.location.hash = 'reports';
          } else if (link.includes('#support') || n.kind === 'support_request') {
            activateAdminTab('admin-tab-support');
            window.location.hash = 'support';
          } else if (link.includes('#community')) {
            activateAdminTab('admin-tab-community');
            window.location.hash = 'community';
          } else if (link.includes('#roles')) {
            activateAdminTab('admin-tab-roles');
            window.location.hash = 'roles';
          }
        });
        notifList.append(btn);
      }
    } catch {
      if (gen !== notifGen) return;
      notifList.innerHTML = '<div style="padding:16px;text-align:center;font-size:13px;color:var(--color-error);">Không tải được thông báo quản trị.</div>';
    }
  }

  notifToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    const nextHidden = !notifPanel.hidden;
    notifPanel.hidden = nextHidden;
    notifToggle.setAttribute('aria-expanded', String(!nextHidden));
    if (!nextHidden) loadAdminNotifications();
  });

  notifReadAll?.addEventListener('click', async () => {
    try {
      await API.request('/notifications/all/read?channel=admin', { method: 'PATCH' });
      await loadAdminNotifications();
      toastOk('Đã đánh dấu đọc tất cả thông báo quản trị.');
    } catch (err) {
      toastErr(err.message);
    }
  });

  document.addEventListener('click', (e) => {
    const wrap = document.getElementById('admin-notif-bell');
    if (wrap && !wrap.contains(e.target) && notifPanel && !notifPanel.hidden) {
      notifPanel.hidden = true;
      notifToggle?.setAttribute('aria-expanded', 'false');
    }
  });

  loadAdminNotifications();
  setInterval(() => { if (!document.hidden) loadAdminNotifications(); }, 30000);

  // ── 3. TAB NAVIGATION ──────────────────────────────────────
  const HASH_TO_TAB = {
    dashboard: 'admin-tab-dashboard',
    destinations: 'admin-tab-destinations',
    community: 'admin-tab-community',
    reports: 'admin-tab-reports',
    support: 'admin-tab-support',
    users: 'admin-tab-users',
    roles: 'admin-tab-roles',
    ai: 'admin-tab-ai'
  };

  function activateAdminTab(targetId) {
    const navBtn = navItems.find(n => n.dataset.tab === targetId);
    if (navBtn && navBtn.dataset.perm && !hasPerm(navBtn.dataset.perm)) {
      const firstAllowed = navItems.find(n => !n.dataset.perm || hasPerm(n.dataset.perm));
      if (firstAllowed) targetId = firstAllowed.dataset.tab;
      else return;
    }
    navItems.forEach(n => {
      const active = n.dataset.tab === targetId;
      n.classList.toggle('active', active);
      n.setAttribute('aria-pressed', String(active));
      if (active && window.matchMedia('(max-width: 1024px)').matches) n.scrollIntoView({block:'nearest',inline:'nearest'});
    });
    tabContents.forEach(c => {
      const active = c.id === targetId;
      c.style.display = active ? 'block' : 'none';
      c.classList.toggle('active', active);
    });

    if (targetId === 'admin-tab-dashboard') loadDashboardStats();
    else if (targetId === 'admin-tab-destinations') loadDestinations();
    else if (targetId === 'admin-tab-community') { loadCommunityPosts(); loadReviews(); }
    else if (targetId === 'admin-tab-reports') loadAdminReports();
    else if (targetId === 'admin-tab-support') loadSupportRequests();
    else if (targetId === 'admin-tab-users') loadUsers();
    else if (targetId === 'admin-tab-roles') loadRoles();
    else if (targetId === 'admin-tab-ai') { loadAiLogs(); }
  }
  window.jumpAdminTab = activateAdminTab;

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const targetId = item.dataset.tab;
      const hashKey = Object.entries(HASH_TO_TAB).find(([, v]) => v === targetId)?.[0];
      if (hashKey && location.hash !== '#' + hashKey) window.location.hash = hashKey;
      else activateAdminTab(targetId);
    });
  });

  function handleUrlHash() {
    const clean = (window.location.hash || '').replace(/^#/, '').split('?')[0].replace(/^admin-tab-/, '');
    const target = HASH_TO_TAB[clean] || 'admin-tab-dashboard';
    activateAdminTab(target);
  }
  window.addEventListener('hashchange', handleUrlHash);

  // ── 4. TAB 1: DASHBOARD STATS (REAL DB DATA ONLY) ──────────
  function renderStats(containerId, data, total) {
    const container = document.getElementById(containerId);
    container.replaceChildren();
    for (const [title, value] of data) {
      if (!Number.isFinite(value)) continue;
      const label = document.createElement('label');
      const count = document.createElement('strong');
      count.textContent = value.toLocaleString('vi-VN') + (total ? ' / ' + total.toLocaleString('vi-VN') : '');
      const bar = document.createElement('progress');
      bar.max = total || Math.max(1, ...data.map(([,n]) => Number(n) || 0));
      bar.value = value;
      label.append(title, count, bar);
      container.append(label);
    }
  }

  async function loadDashboardStats() {
    if (!hasPerm('dashboard.view')) return;
    try {
      const stats = await API.admin.getStats();
      document.getElementById('stats-status').textContent = '';
      renderStats('admin-coverage', [['Có ảnh xác minh', stats.verifiedImages], ['Có tọa độ xác minh', stats.verifiedCoords]], stats.totalPlaces);
      renderStats('admin-activity', [['Chuyến đi', stats.totalTrips], ['Bài đang hiển thị', stats.totalCommunityPosts], ['Đánh giá', stats.totalReviews]]);
      document.getElementById('stat-total-users').textContent = Number(stats.totalUsers || 0).toLocaleString('vi-VN');
      document.getElementById('stat-active-users').textContent = `${stats.activeUsers || 0} đang hoạt động · ${stats.totalAdmins || 0} quản trị viên`;
      document.getElementById('stat-total-destinations').textContent = `${stats.totalDestinations || 0} tỉnh`;
      document.getElementById('stat-verified-media').textContent = `${stats.verifiedImages || 0}/${stats.totalPlaces || 0} điểm có ảnh xác minh · ${stats.verifiedCoords || 0} có tọa độ`;
      document.getElementById('stat-pending-reports').textContent = Number(stats.pendingReports || 0).toLocaleString('vi-VN');
      document.getElementById('stat-community-posts').textContent = `${stats.totalCommunityPosts || 0} bài đang hiển thị · ${stats.hiddenOrRemovedPosts || 0} bài ẩn/gỡ`;
      document.getElementById('stat-open-support').textContent = Number(stats.openSupportRequests || 0).toLocaleString('vi-VN');
      document.getElementById('stat-total-trips-sub').textContent = `${stats.totalTrips || 0} chuyến đi · ${stats.totalChatLogs || 0} lượt chat AI`;

      const repBadge = document.getElementById('nav-badge-reports');
      if (repBadge) repBadge.textContent = stats.pendingReports > 0 ? String(stats.pendingReports) : '';
      const supBadge = document.getElementById('nav-badge-support');
      if (supBadge) supBadge.textContent = stats.openSupportRequests > 0 ? String(stats.openSupportRequests) : '';

      const repBox = document.getElementById('overview-pending-reports');
      if (repBox) {
        const list = stats.pendingReportsPreview || [];
        repBox.innerHTML = list.length
          ? list.map(r => `<div style="padding:8px 0;border-bottom:1px solid var(--color-border);"><strong>#${r.id}</strong> · ${esc(r.target_title || 'Bài viết')} — <span style="color:var(--color-error);">${esc(r.reason)}</span><div style="font-size:11.5px;color:var(--color-text-tertiary);">${esc(r.reporter_name || 'Thành viên')} · ${fmtDateTime(r.created_at)}</div></div>`).join('')
          : '<p style="margin:0;color:var(--color-text-tertiary);">Không có báo cáo nào đang chờ xử lý.</p>';
      }

      const supBox = document.getElementById('overview-open-support');
      if (supBox) {
        const list = stats.openSupportPreview || [];
        supBox.innerHTML = list.length
          ? list.map(s => `<div style="padding:8px 0;border-bottom:1px solid var(--color-border);"><strong>${esc(s.name)}</strong> (${esc(s.phone)}) — ${esc(s.message.slice(0, 70))}<div style="font-size:11.5px;color:var(--color-text-tertiary);">${esc(s.request_type)} · ${fmtDateTime(s.created_at)}</div></div>`).join('')
          : '<p style="margin:0;color:var(--color-text-tertiary);">Chưa có yêu cầu gọi lại / hỗ trợ nào đang mở.</p>';
      }

      const recentTbody = document.getElementById('recent-trips-tbody');
      if (recentTbody) {
        const trips = stats.recentTrips || [];
        recentTbody.innerHTML = trips.length
          ? trips.map(t => `
              <tr>
                <td><strong>${esc(t.title)}</strong></td>
                <td>${esc(t.destination)}</td>
                <td>${esc(t.user_name || 'Thành viên')}</td>
                <td>${Number(t.total_budget || 0).toLocaleString('vi-VN')} đ</td>
                <td><span class="badge-status ${t.status === 'upcoming' ? 'active' : 'pending'}">${esc(t.status)}</span></td>
                <td><span style="font-size:12px;color:var(--color-text-tertiary);">${t.created_at ? esc(t.created_at.split(' ')[0]) : ''}</span></td>
              </tr>`).join('')
          : '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--color-text-tertiary);">Chưa có chuyến đi nào.</td></tr>';
      }
    } catch (err) {
      document.getElementById('stats-status').textContent = 'Không thể cập nhật số liệu. Vui lòng thử lại.';
      document.querySelectorAll('.admin-stat-card span, #overview-pending-reports, #overview-open-support').forEach(el => {
        if (el.textContent.startsWith('Đang tải')) el.textContent = 'Chưa có dữ liệu';
      });
      const pending = document.getElementById('recent-trips-tbody');
      if (pending.textContent.includes('Đang tải')) pending.innerHTML = '<tr><td colspan="6">Chưa tải được chuyến đi.</td></tr>';
    }
  }
  document.getElementById('btn-refresh-dashboard')?.addEventListener('click', loadDashboardStats);

  // ── 5. TAB 2: 34 PROVINCES & ALIASES ───────────────────────
  let allAdminDestinations = [];

  async function ensureDestinationsLoaded() {
    if (!allAdminDestinations.length) {
      try { allAdminDestinations = await API.admin.getDestinations(); } catch {}
    }
    const sel1 = document.getElementById('admin-place-dest-filter');
    const sel2 = document.getElementById('edit-place-dest');
    if (sel1 && sel1.options.length <= 1 && allAdminDestinations.length) {
      for (const d of allAdminDestinations) sel1.add(new Option(`${d.name}`, String(d.id)));
    }
    if (sel2 && sel2.options.length === 0 && allAdminDestinations.length) {
      for (const d of allAdminDestinations) sel2.add(new Option(`${d.name}`, String(d.id)));
    }
  }

  async function loadDestinations() {
    const tbody = document.getElementById('destinations-tbody');
    if (!tbody) return;
    try {
      allAdminDestinations = await API.admin.getDestinations();
      await ensureDestinationsLoaded();
      filterAndRenderAdminDest();
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="6" style="color:var(--color-error);text-align:center;padding:24px;">${esc(err.message)}</td></tr>`;
    }
  }

  function filterAndRenderAdminDest() {
    const tbody = document.getElementById('destinations-tbody');
    if (!tbody) return;
    const q = (document.getElementById('admin-dest-search')?.value || '').toLowerCase().trim();
    const regionVal = document.getElementById('admin-dest-region-filter')?.value || 'all';
    const catVal = document.getElementById('admin-dest-cat-filter')?.value || 'all';

    let list = [...allAdminDestinations];
    if (regionVal !== 'all') list = list.filter(d => d.region && d.region.includes(regionVal));
    if (catVal !== 'all') list = list.filter(d => d.category && d.category.toLowerCase().includes(catVal.toLowerCase()));
    if (q) {
      list = list.filter(d => {
        const formers = Array.isArray(d.former_provinces) ? d.former_provinces.map(f => f.name || f).join(' ') : '';
        return `${d.name || ''} ${d.official_name || ''} ${d.location || ''} ${formers}`.toLowerCase().includes(q);
      });
    }

    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:28px;color:var(--color-text-tertiary);">Không tìm thấy tỉnh/thành phù hợp.</td></tr>';
      return;
    }

    tbody.innerHTML = list.map(d => {
      const regionName = (d.region || '').replace(/^Miền\s*/i, '').trim();
      const regionColors = { 'Bắc': 'north', 'Trung': 'central', 'Nam': 'south' };
      const regionColor = regionColors[regionName] || 'unknown';
      const regionText = regionColors[regionName] ? `Miền ${regionName}` : 'Chưa phân vùng';
      const isActive = d.is_active !== 0 && d.is_active !== false;
      const formers = Array.isArray(d.former_provinces) ? d.former_provinces.map(f => f.name || f).join(', ') : '';

      return `
        <tr>
          <td><strong>#${d.id}</strong></td>
          <td>
            <div style="font-weight:700;font-size:14px;">${esc(d.name)}</div>
            <div style="font-size:11.5px;color:var(--color-text-tertiary);margin-top:2px;">${formers ? `Gồm khu vực cũ: ${esc(formers)}` : esc(d.location || '')}</div>
          </td>
          <td><span class="admin-region-badge" data-region="${regionColor}">${regionText}</span></td>
          <td style="font-size:12.5px;"><strong>${d.verified_image_count || 0}/${d.place_count || 0}</strong> ảnh xác minh</td>
          <td>
            <button type="button" class="btn-action-xs" onclick="toggleDestinationStatus(${d.id}, ${isActive ? 0 : 1})"
              style="border-radius:999px;${isActive ? 'color:var(--color-success);border-color:var(--color-success);' : 'color:var(--color-text-secondary);'}">
              ${isActive ? '● Hiển thị' : '○ Đã ẩn'}
            </button>
          </td>
          <td style="text-align:right;white-space:nowrap;">
            <button type="button" class="btn-action-xs" onclick="editDestination(${d.id})">Sửa trang</button>
            <button type="button" class="btn-action-xs" style="color:var(--color-error);" onclick="deleteDestination(${d.id}, '${esc(d.name).replace(/'/g, "\\'")}')">Xóa</button>
          </td>
        </tr>`;
    }).join('');
  }

  window.toggleDestinationStatus = async (id, nextStatus) => {
    try {
      await API.admin.updateDestination(id, { is_active: nextStatus });
      const dest = allAdminDestinations.find(x => x.id === id);
      if (dest) dest.is_active = nextStatus;
      filterAndRenderAdminDest();
      toastOk(nextStatus === 1 ? 'Đã hiển thị tỉnh/thành trên website.' : 'Đã ẩn tỉnh/thành khỏi website.');
    } catch (err) { toastErr(err.message); }
  };
  document.getElementById('admin-dest-search')?.addEventListener('input', filterAndRenderAdminDest);
  document.getElementById('admin-dest-region-filter')?.addEventListener('change', filterAndRenderAdminDest);
  document.getElementById('admin-dest-cat-filter')?.addEventListener('change', filterAndRenderAdminDest);

  window.openAddDestinationModal = () => {
    document.getElementById('form-add-dest')?.reset();
    document.getElementById('dest-id').value = '';
    document.getElementById('modal-dest-title').textContent = 'Thêm điểm đến / Tỉnh thành mới';
    window.modal?.open('modal-add-destination');
  };
  window.editDestination = (id) => { window.location.href = `/destination-detail.html?id=${id}&edit=true`; };
  window.deleteDestination = async (id, name) => {
    if (!(await window.appConfirm(`Xác nhận xóa điểm đến "${name}"?`, { title: 'Xóa điểm đến', confirmText: 'Xóa', danger: true }))) return;
    try {
      await API.admin.deleteDestination(id);
      toastOk(`Đã xóa "${name}".`);
      loadDestinations();
    } catch (err) { toastErr(err.message); }
  };

  document.getElementById('btn-pick-dest-image')?.addEventListener('click', async () => {
    const inp = document.getElementById('dest-image');
    if (typeof window.openAdminImagePicker === 'function' && inp) {
      const picked = await window.openAdminImagePicker({ title: 'Chọn ảnh đại diện', currentUrl: inp.value.trim() });
      if (picked) inp.value = picked;
    }
  });
  document.getElementById('btn-pick-dest-banner')?.addEventListener('click', async () => {
    const inp = document.getElementById('dest-banner');
    if (typeof window.openAdminImagePicker === 'function' && inp) {
      const picked = await window.openAdminImagePicker({ title: 'Chọn ảnh Banner', currentUrl: inp.value.trim() });
      if (picked) inp.value = picked;
    }
  });

  document.getElementById('form-add-dest')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('dest-id')?.value.trim();
    const payload = {
      name: document.getElementById('dest-name')?.value.trim(),
      region: document.getElementById('dest-region')?.value,
      location: document.getElementById('dest-location')?.value.trim(),
      category: document.getElementById('dest-category')?.value,
      lat: parseFloat(document.getElementById('dest-lat')?.value) || null,
      lng: parseFloat(document.getElementById('dest-lng')?.value) || null,
      price_from: parseInt(document.getElementById('dest-price')?.value, 10) || 0,
      image_url: document.getElementById('dest-image')?.value.trim(),
      banner_url: document.getElementById('dest-banner')?.value.trim(),
      highlights: (document.getElementById('dest-highlights')?.value || '').split(',').map(s => s.trim()).filter(Boolean),
      cuisine: (document.getElementById('dest-cuisine')?.value || '').split(',').map(s => s.trim()).filter(Boolean),
      description: document.getElementById('dest-desc')?.value.trim(),
      overview: document.getElementById('dest-overview')?.value.trim(),
      travel_tips: document.getElementById('dest-tips')?.value.trim(),
      is_active: parseInt(document.getElementById('dest-active')?.value, 10)
    };
    try {
      if (id) await API.admin.updateDestination(id, payload);
      else await API.admin.addDestination(payload);
      toastOk('Đã lưu điểm đến thành công.');
      window.modal?.close('modal-add-destination');
      loadDestinations();
    } catch (err) { toastErr(err.message); }
  });

  // ── 7. TAB 4: COMMUNITY POSTS & REVIEWS MODERATION ─────────
  document.querySelectorAll('[data-comm-subtab]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-comm-subtab]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.dataset.commSubtab;
      document.getElementById('comm-subtab-posts').style.display = target === 'posts' ? 'block' : 'none';
      document.getElementById('comm-subtab-reviews').style.display = target === 'reviews' ? 'block' : 'none';
    });
  });

  let adminCommunityPosts = [];
  let postRequest = 0;
  async function loadCommunityPosts() {
    const tbody = document.getElementById('community-posts-tbody');
    if (!tbody || !hasPerm('community.moderate')) return;
    const request = ++postRequest;
    try {
      const rows = await API.admin.getCommunityPosts({
        status: document.getElementById('admin-comm-status-filter')?.value || 'all',
        search: document.getElementById('admin-comm-search')?.value.trim() || ''
      });
      if (request !== postRequest) return;
      adminCommunityPosts = rows;
      if (!adminCommunityPosts.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:28px;color:var(--color-text-tertiary);">Chưa có bài viết nào phù hợp.</td></tr>';
        return;
      }
      const statusBadge = s => {
        if (s === 'pending') return '<span class="badge-status pending">Chờ kiểm duyệt</span>';
        if (s === 'published') return '<span class="badge-status active">Hiển thị</span>';
        if (s === 'hidden') return '<span class="badge-status pending">Đang ẩn</span>';
        if (s === 'removed') return '<span class="badge-status" style="background:var(--color-error-soft);color:var(--color-error);">Đã gỡ (mềm)</span>';
        return '<span class="badge-status">Tác giả xóa</span>';
      };
      tbody.innerHTML = adminCommunityPosts.map(p => {
        const isOwnPost = Number(p.user_id) === Number(currentUser.id);
        const canEditOwn = isOwnPost && p.status !== 'deleted';
        const hasImgs = Array.isArray(p.images) ? p.images.length : (p.cover_image ? 1 : 0);
        return `
        <tr>
          <td>
            <div style="font-weight:700;font-size:13.5px;">${esc(p.title)}${hasImgs ? ` <span style="font-size:11px;font-weight:600;color:var(--color-primary);">(${hasImgs} ảnh)</span>` : ''}</div>
            <div style="font-size:11.5px;color:var(--color-text-tertiary);">${fmtDateTime(p.created_at)}${p.pending_reports ? ` · <strong style="color:var(--color-error);">${p.pending_reports} báo cáo chờ</strong>` : ''}</div>
          </td>
          <td><div style="font-size:13px;font-weight:600;">${esc(p.author_name)}</div><div style="font-size:11px;color:var(--color-text-tertiary);">${esc(p.author_email)}</div></td>
          <td style="font-size:12px;">${p.likes || 0} thích · ${p.comments_count || 0} bình luận</td>
          <td>${statusBadge(p.status)}</td>
          <td style="font-size:12px;color:var(--color-text-secondary);">${p.moderation_reason ? `${esc(p.moderation_reason)}${p.moderator_name ? ` (${esc(p.moderator_name)})` : ''}` : '—'}</td>
          <td style="text-align:right;white-space:nowrap;">
            <div style="display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap;">
              <button type="button" class="btn-action-xs" onclick="window.openAdminPreviewPost(${p.id})">Xem</button>
              ${canEditOwn ? `<button type="button" class="btn-action-xs" onclick="window.openAdminEditPost(${p.id})">Sửa</button>` : ''}
              ${p.status === 'pending' ? `
                <button type="button" class="btn-action-xs" style="color:var(--color-success);border-color:var(--color-success);" onclick="window.approveModerationPost(${p.id}, true)">Duyệt</button>
                <button type="button" class="btn-action-xs" style="color:var(--color-warning);border-color:var(--color-warning);" onclick="window.moderateCommunityPost(${p.id}, 'hide')">Ẩn bài</button>
                <button type="button" class="btn-action-xs" style="color:var(--color-error);border-color:var(--color-error);" onclick="window.deleteCommunityModPost(${p.id})">Gỡ bài</button>
              ` : p.status === 'published' ? `
                <button type="button" class="btn-action-xs" style="color:var(--color-warning);border-color:var(--color-warning);" onclick="window.moderateCommunityPost(${p.id}, 'hide')">Ẩn bài</button>
                <button type="button" class="btn-action-xs" style="color:var(--color-error);border-color:var(--color-error);" onclick="window.moderateCommunityPost(${p.id}, 'remove')">Gỡ bài</button>
              ` : p.status === 'hidden' ? `
                <button type="button" class="btn-action-xs" style="color:var(--color-success);border-color:var(--color-success);" onclick="window.moderateCommunityPost(${p.id}, 'restore')">Khôi phục</button>
                <button type="button" class="btn-action-xs" style="color:var(--color-error);border-color:var(--color-error);" onclick="window.moderateCommunityPost(${p.id}, 'remove')">Gỡ bài</button>
              ` : p.status === 'removed' ? `
                <button type="button" class="btn-action-xs" style="color:var(--color-success);border-color:var(--color-success);" onclick="window.moderateCommunityPost(${p.id}, 'restore')">Khôi phục</button>
              ` : ''}
            </div>
          </td>
        </tr>`;
      }).join('');
    } catch (err) {
      if (request !== postRequest) return;
      tbody.innerHTML = `<tr><td colspan="6" style="color:var(--color-error);text-align:center;">${esc(err.message)}</td></tr>`;
    }
  }

  let commSearchTimer;
  document.getElementById('admin-comm-search')?.addEventListener('input', () => { clearTimeout(commSearchTimer); commSearchTimer = setTimeout(loadCommunityPosts, 280); });
  document.getElementById('admin-comm-status-filter')?.addEventListener('change', loadCommunityPosts);

  let adminEditPostImages = [];

  function renderAdminEditPostImages() {
    const wrap = document.getElementById('admin-edit-post-image-wrap');
    const strip = document.getElementById('admin-edit-post-image-strip');
    const badge = document.getElementById('admin-edit-post-image-badge');
    const clearBtn = document.getElementById('btn-admin-edit-post-clear-imgs');
    if (!wrap || !strip) return;

    if (!adminEditPostImages.length) {
      wrap.style.display = 'none';
      strip.replaceChildren();
      if (badge) badge.textContent = '';
      if (clearBtn) clearBtn.style.display = 'none';
      return;
    }

    wrap.style.display = 'block';
    if (clearBtn) clearBtn.style.display = 'inline-flex';
    if (badge) badge.textContent = `${adminEditPostImages.length} ảnh (ảnh đầu tiên là ảnh bìa)`;

    strip.replaceChildren();
    adminEditPostImages.forEach((src, idx) => {
      const tile = document.createElement('div');
      tile.className = 'review-image-item';
      const img = document.createElement('img');
      img.src = src;
      img.alt = `Ảnh ${idx + 1}`;
      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'review-image-remove';
      rmBtn.style.opacity = '1';
      rmBtn.setAttribute('aria-label', 'Xóa ảnh');
      rmBtn.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
      rmBtn.addEventListener('click', () => {
        adminEditPostImages.splice(idx, 1);
        renderAdminEditPostImages();
      });
      tile.append(img, rmBtn);
      if (idx === 0) {
        const tag = document.createElement('span');
        tag.className = 'review-cover-tag';
        tag.textContent = 'Ảnh bìa';
        tile.append(tag);
      }
      strip.append(tile);
    });
  }

  document.getElementById('btn-admin-edit-post-upload')?.addEventListener('click', () => {
    document.getElementById('admin-edit-post-file-input')?.click();
  });

  document.getElementById('admin-edit-post-file-input')?.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    if (adminEditPostImages.length + files.length > 10) {
      toastErr('Tối đa 10 ảnh cho mỗi bài viết.');
      e.target.value = '';
      return;
    }
    const uploadBtn = document.getElementById('btn-admin-edit-post-upload');
    if (uploadBtn) uploadBtn.disabled = true;
    try {
      for (const file of files) {
        if (!file.type.startsWith('image/')) {
          toastErr(`"${file.name}" không phải tệp hình ảnh hợp lệ.`);
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          toastErr(`Ảnh "${file.name}" vượt quá 5MB.`);
          continue;
        }
        const base64Data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = ev => resolve(ev.target.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        const res = await API.upload.image(base64Data, file.name);
        if (res?.url) adminEditPostImages.push(res.url);
      }
      renderAdminEditPostImages();
    } catch (err) {
      toastErr(err.message || 'Không thể tải ảnh lên máy chủ.');
    } finally {
      e.target.value = '';
      if (uploadBtn) uploadBtn.disabled = false;
    }
  });

  document.getElementById('btn-admin-edit-post-pick')?.addEventListener('click', async () => {
    if (adminEditPostImages.length >= 10) {
      toastErr('Tối đa 10 ảnh cho mỗi bài viết.');
      return;
    }
    if (typeof window.openAdminImagePicker === 'function') {
      const picked = await window.openAdminImagePicker({
        title: 'Chọn hoặc thêm ảnh cho bài viết',
        currentUrl: adminEditPostImages[0] || ''
      });
      if (picked && !adminEditPostImages.includes(picked)) {
        adminEditPostImages.push(picked);
        renderAdminEditPostImages();
      }
    }
  });

  document.getElementById('btn-admin-edit-post-clear-imgs')?.addEventListener('click', () => {
    adminEditPostImages = [];
    renderAdminEditPostImages();
  });

  window.openAdminEditPost = (postId) => {
    const p = adminCommunityPosts.find(x => x.id === postId)
      || adminReviewsList.find(x => Number(x.community_post_id) === Number(postId));
    if (!p) return;
    if (Number(p.user_id) !== Number(currentUser.id)) {
      toastErr('Bạn chỉ có quyền kiểm duyệt hiển thị hoặc xóa bài viết của người khác, không được sửa nội dung bài viết của người khác.');
      return;
    }
    document.getElementById('admin-edit-post-id').value = p.community_post_id || p.id;
    document.getElementById('admin-edit-post-title').value = p.title || '';
    document.getElementById('admin-edit-post-content').value = p.content || p.description || '';
    adminEditPostImages = Array.isArray(p.images) && p.images.length
      ? [...p.images]
      : (p.cover_image ? [p.cover_image] : []);
    renderAdminEditPostImages();
    window.modal?.open('modal-admin-edit-post');
  };

  document.getElementById('form-admin-edit-post')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('admin-edit-post-id').value;
    try {
      await API.admin.updateCommunityPost(id, {
        title: document.getElementById('admin-edit-post-title').value.trim(),
        content: document.getElementById('admin-edit-post-content').value.trim(),
        images: adminEditPostImages,
        coverImage: adminEditPostImages[0] || null
      });
      toastOk('Đã cập nhật bài viết và hình ảnh.');
      window.modal?.close('modal-admin-edit-post');
      loadCommunityPosts();
      loadReviews();
    } catch (err) { toastErr(err.message); }
  });

  window.moderateCommunityPost = async (postId, action) => {
    let reason = '';
    if (action === 'hide' || action === 'remove') {
      const input = await window.appPrompt(
        action === 'hide' ? 'Nhập lý do tạm ẩn bài viết:' : 'Nhập lý do gỡ bài viết:',
        '',
        { title: action === 'hide' ? 'Tạm ẩn bài viết' : 'Gỡ bài viết', required: true, multiline: true, placeholder: 'Nhập lý do rõ ràng...' }
      );
      if (input === null) return;
      reason = input.trim();
      if (!reason) { toastErr('Vui lòng nhập lý do rõ ràng.'); return; }
    } else if (!(await window.appConfirm('Khôi phục bài viết này hiển thị lại trên cộng đồng?', { title: 'Khôi phục bài viết', confirmText: 'Khôi phục' }))) {
      return;
    }
    try {
      const res = await API.admin.updateCommunityPostStatus(postId, action, reason);
      toastOk(res.message || 'Đã cập nhật trạng thái bài viết.');
      loadCommunityPosts();
      loadReviews();
      loadDashboardStats();
    } catch (err) { toastErr(err.message); }
  };

  let adminReviewsList = [];
  let reviewRequest = 0;
  async function loadReviews() {
    const tbody = document.getElementById('reviews-tbody');
    if (!tbody || !hasPerm('community.moderate')) return;
    const request = ++reviewRequest;
    try {
      const rows = await API.admin.getReviews({
        status: document.getElementById('admin-rev-status-filter')?.value || 'all',
        search: document.getElementById('admin-rev-search')?.value.trim() || ''
      });
      if (request !== reviewRequest) return;
      adminReviewsList = rows;
      if (!adminReviewsList.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--color-text-tertiary);">Chưa có bài đánh giá nào phù hợp.</td></tr>';
        return;
      }
      const statusBadge = s => {
        if (s === 'pending') return '<span class="badge-status pending">Chờ kiểm duyệt</span>';
        if (s === 'published') return '<span class="badge-status active">Hiển thị</span>';
        if (s === 'hidden') return '<span class="badge-status pending">Đang ẩn</span>';
        if (s === 'removed') return '<span class="badge-status" style="background:var(--color-error-soft);color:var(--color-error);">Đã gỡ (mềm)</span>';
        return '<span class="badge-status">Tác giả xóa</span>';
      };
      tbody.innerHTML = adminReviewsList.map(r => {
        const postId = r.community_post_id;
        const isOwnPost = Number(r.user_id) === Number(currentUser.id);
        const canEditOwn = Boolean(postId) && isOwnPost && r.status !== 'deleted';
        const hasImgs = Array.isArray(r.images) ? r.images.length : (r.cover_image ? 1 : 0);
        const starsVal = r.rating ? Number(r.rating) + '/5' : 'Chưa chấm sao';
        const locLabel = r.post_type === 'trip'
          ? ['Chuyến đi', r.destination_name, r.duration && r.duration + ' ngày'].filter(Boolean).join(' · ')
          : ['Điểm đến', r.place_name, r.destination_name].filter(Boolean).join(' · ');
        const approveBtnHtml = r.id
          ? `<button type="button" class="btn-action-xs" style="color:var(--color-success);border-color:var(--color-success);" onclick="window.toggleReviewApprove(${r.id}, 1)">Duyệt</button>`
          : (postId ? `<button type="button" class="btn-action-xs" style="color:var(--color-success);border-color:var(--color-success);" onclick="window.approveModerationPost(${postId}, true)">Duyệt</button>` : '');
        const deleteCall = postId
          ? `window.moderateCommunityPost(${postId}, 'remove')`
          : (r.id ? `window.deleteAdminReview(${r.id})` : '');
        return `
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:2px;">
              <span style="display:inline-flex;align-items:center;gap:3px;padding:2px 8px;border-radius:999px;background:rgba(245,158,11,0.16);color:#d97706;font-size:11.5px;font-weight:700;"><i class="fa-solid fa-star" aria-hidden="true"></i> ${starsVal}</span>
              <span style="font-weight:700;font-size:13.5px;">${esc(r.title || 'Đánh giá trải nghiệm')}</span>
              ${hasImgs ? `<span style="font-size:11px;font-weight:600;color:var(--color-primary);">(${hasImgs} ảnh)</span>` : ''}
            </div>
            <div style="font-size:12px;color:var(--color-text-secondary);">${esc((r.content || '').slice(0, 100))}${r.content?.length > 100 ? '…' : ''}</div>
            <div style="font-size:11.5px;color:var(--color-text-tertiary);margin-top:2px;">${fmtDateTime(r.created_at)}</div>
          </td>
          <td><div style="font-size:13px;font-weight:600;">${esc(r.user_name)}</div><div style="font-size:11px;color:var(--color-text-tertiary);">${esc(r.user_email)}</div></td>
          <td style="font-size:12.5px;">${esc(locLabel)}</td>
          <td>${statusBadge(r.status)}</td>
          <td style="font-size:12px;color:var(--color-text-secondary);">${r.moderation_reason ? `${esc(r.moderation_reason)}${r.moderator_name ? ` (${esc(r.moderator_name)})` : ''}` : '—'}</td>
          <td style="text-align:right;white-space:nowrap;">
            <div style="display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap;">
              ${postId ? `<button type="button" class="btn-action-xs" onclick="window.openAdminPreviewPost(${postId})">Xem</button>` : ''}
              ${canEditOwn ? `<button type="button" class="btn-action-xs" onclick="window.openAdminEditPost(${postId})">Sửa</button>` : ''}
              ${r.status === 'pending' ? `
                ${approveBtnHtml}
                ${postId ? `<button type="button" class="btn-action-xs" style="color:var(--color-warning);border-color:var(--color-warning);" onclick="window.moderateCommunityPost(${postId}, 'hide')">Ẩn bài</button>` : ''}
                ${deleteCall ? `<button type="button" class="btn-action-xs" style="color:var(--color-error);border-color:var(--color-error);" onclick="${deleteCall}">Gỡ bài</button>` : ''}
              ` : r.status === 'published' ? `
                ${postId ? `<button type="button" class="btn-action-xs" style="color:var(--color-warning);border-color:var(--color-warning);" onclick="window.moderateCommunityPost(${postId}, 'hide')">Ẩn bài</button>` : (r.id ? `<button type="button" class="btn-action-xs" style="color:var(--color-warning);border-color:var(--color-warning);" onclick="window.toggleReviewApprove(${r.id}, 0)">Ẩn bài</button>` : '')}
                ${deleteCall ? `<button type="button" class="btn-action-xs" style="color:var(--color-error);border-color:var(--color-error);" onclick="${deleteCall}">Gỡ bài</button>` : ''}
              ` : (r.status === 'hidden' || r.status === 'removed') ? `
                ${postId ? `<button type="button" class="btn-action-xs" style="color:var(--color-success);border-color:var(--color-success);" onclick="window.moderateCommunityPost(${postId}, 'restore')">Khôi phục</button>` : (r.id ? `<button type="button" class="btn-action-xs" style="color:var(--color-success);border-color:var(--color-success);" onclick="window.toggleReviewApprove(${r.id}, 1)">Khôi phục</button>` : '')}
                ${r.status === 'hidden' && deleteCall ? `<button type="button" class="btn-action-xs" style="color:var(--color-error);border-color:var(--color-error);" onclick="${deleteCall}">Gỡ bài</button>` : ''}
              ` : ''}
            </div>
          </td>
        </tr>`;
      }).join('');
    } catch (err) {
      if (request !== reviewRequest) return;
      tbody.innerHTML = `<tr><td colspan="6" style="color:var(--color-error);text-align:center;">${esc(err.message)}</td></tr>`;
    }
  }
  let revSearchTimer;
  document.getElementById('admin-rev-search')?.addEventListener('input', () => { clearTimeout(revSearchTimer); revSearchTimer = setTimeout(loadReviews, 280); });
  document.getElementById('admin-rev-status-filter')?.addEventListener('change', loadReviews);
  window.toggleReviewApprove = async (id, approved) => {
    try { await API.admin.approveReview(id, Boolean(approved)); toastOk('Đã cập nhật đánh giá.'); loadReviews(); loadDashboardStats(); } catch (err) { toastErr(err.message); }
  };
  window.deleteAdminReview = async (id) => {
    const reasonInput = await window.appPrompt(
      'Nhập lý do xóa đánh giá (sẽ gửi thông báo tới người đăng):',
      '',
      { title: 'Xóa đánh giá', required: true, multiline: true, placeholder: 'Nhập lý do rõ ràng...' }
    );
    if (reasonInput === null) return;
    const reason = String(reasonInput).trim();
    if (!reason) { toastErr('Vui lòng nhập lý do xóa đánh giá.'); return; }
    try { await API.admin.deleteReview(id, reason); toastOk('Đã xóa đánh giá và gửi thông báo tới người đăng.'); loadReviews(); loadDashboardStats(); } catch (err) { toastErr(err.message); }
  };

  // ── 8. TAB 5: REPORTS MODERATION ───────────────────────────
  window.loadAdminReports = async () => {
    const tbody = document.getElementById('reports-tbody');
    if (!tbody || !hasPerm('reports.handle')) return;
    try {
      const status = document.getElementById('admin-report-status-filter')?.value || 'all';
      const reports = await API.admin.getReports(status);
      if (!reports.length) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--color-text-tertiary);">Không có báo cáo nào phù hợp.</td></tr>';
        return;
      }
      tbody.innerHTML = reports.map(r => {
        const isPending = r.status === 'pending';
        const snippet = String(r.target_content || r.target_description || '').slice(0, 140);
        return `
          <tr>
            <td><strong>#${r.id}</strong></td>
            <td><div style="font-weight:600;font-size:13px;">${esc(r.reporter_name || 'Thành viên')}</div><div style="font-size:11px;color:var(--color-text-tertiary);">${esc(r.reporter_email || '')}</div></td>
            <td style="max-width:280px;">
              <div style="font-weight:700;font-size:13px;">${esc(r.target_title || `Bài #${r.item_id}`)}</div>
              ${r.post_author_name ? `<div style="font-size:11px;color:var(--color-text-tertiary);">Tác giả: ${esc(r.post_author_name)} · Trạng thái bài: ${esc(r.target_status || 'N/A')}</div>` : ''}
              ${snippet ? `<div style="font-size:12px;color:var(--color-text-secondary);margin-top:4px;">${esc(snippet)}${snippet.length >= 140 ? '…' : ''}</div>` : ''}
              ${r.target_status === 'published' ? `<a href="/community.html?post=${r.item_id}&report=${r.id}" target="_blank" style="font-size:11.5px;">Mở bài viết ↗</a>` : ''}
            </td>
            <td style="font-size:12.5px;"><strong>${esc(r.reason)}</strong>${r.description ? `<div style="color:var(--color-text-secondary);margin-top:2px;">${esc(r.description)}</div>` : ''}</td>
            <td style="font-size:12px;color:var(--color-text-tertiary);">${fmtDateTime(r.created_at)}</td>
            <td style="font-size:12px;">
              ${isPending
                ? '<span class="badge-status pending">Chưa xử lý</span>'
                : `<span class="badge-status active">Đã xử lý (${esc(r.decision || 'resolved')})</span>
                   <div style="margin-top:3px;color:var(--color-text-secondary);">${esc(r.handler_name || 'Admin')} · ${fmtDateTime(r.handled_at)}</div>
                   ${r.handling_reason ? `<div style="color:var(--color-text-tertiary);">${esc(r.handling_reason)}</div>` : ''}`}
            </td>
            <td>
              ${isPending ? `
                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                  <button type="button" class="btn-action-xs" onclick="window.handleReportDecision(${r.id}, 'dismiss')">Không vi phạm</button>
                  <button type="button" class="btn-action-xs" style="color:var(--color-warning,#d97706);" onclick="window.handleReportDecision(${r.id}, 'hide')">Ẩn bài</button>
                  <button type="button" class="btn-action-xs" style="color:#ef4444;" onclick="window.handleReportDecision(${r.id}, 'delete')">Gỡ bài</button>
                </div>
              ` : '<span style="font-size:12px;color:var(--color-text-tertiary);">Hoàn tất</span>'}
            </td>
          </tr>`;
      }).join('');
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="7" style="color:var(--color-error);text-align:center;">${esc(err.message)}</td></tr>`;
    }
  };
  document.getElementById('admin-report-status-filter')?.addEventListener('change', window.loadAdminReports);

  window.handleReportDecision = async (reportId, action) => {
    let reason = '';
    if (action === 'hide' || action === 'delete') {
      const input = await window.appPrompt(
        action === 'hide' ? 'Nhập lý do tạm ẩn bài viết:' : 'Nhập lý do gỡ bài viết vi phạm:',
        '',
        { title: action === 'hide' ? 'Ẩn bài viết' : 'Gỡ bài viết vi phạm', required: true, multiline: true, placeholder: 'Nhập lý do xử lý...' }
      );
      if (input === null) return;
      reason = input.trim();
      if (!reason) { toastErr('Vui lòng nhập lý do xử lý.'); return; }
    } else if (!(await window.appConfirm('Xác nhận đánh dấu báo cáo này là không phát hiện vi phạm?', { title: 'Xử lý báo cáo', confirmText: 'Xác nhận' }))) {
      return;
    }
    try {
      await API.admin.resolveReport(reportId, action, reason);
      toastOk('Đã xử lý báo cáo vi phạm.');
      window.loadAdminReports();
      loadDashboardStats();
      loadAdminNotifications();
    } catch (err) { toastErr(err.message); }
  };

  // ── 9. TAB 6: SUPPORT & CALLBACK REQUESTS ──────────────────
  window.loadSupportRequests = async () => {
    const tbody = document.getElementById('support-tbody');
    if (!tbody || !hasPerm('support.manage')) return;
    try {
      const status = document.getElementById('admin-support-status-filter')?.value || 'all';
      const rows = await API.admin.getSupportRequests(status);
      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:28px;color:var(--color-text-tertiary);">Chưa có yêu cầu hỗ trợ / gọi lại nào.</td></tr>';
        return;
      }
      const typeMap = { callback: 'Gọi lại', support: 'Hỗ trợ', appeal: 'Khiếu nại' };
      const stMap = { new: 'Mới', in_progress: 'Đang xử lý', resolved: 'Đã xử lý', closed: 'Đã đóng' };
      tbody.innerHTML = rows.map(r => `
        <tr>
          <td><strong>#${r.id}</strong><div style="font-size:11px;color:var(--color-text-tertiary);">${fmtDateTime(r.created_at)}</div></td>
          <td>
            <div style="font-weight:700;font-size:13px;">${esc(r.name)}</div>
            <div style="font-size:12px;"><code>${esc(r.phone)}</code>${r.email ? ` · ${esc(r.email)}` : ''}</div>
            ${r.source_page ? `<div style="font-size:11px;color:var(--color-text-tertiary);">Từ trang: ${esc(r.source_page)}</div>` : ''}
          </td>
          <td><span class="badge">${typeMap[r.request_type] || esc(r.request_type)}</span></td>
          <td style="font-size:13px;max-width:280px;">${esc(r.message)}</td>
          <td>
            <span class="badge-status ${r.status === 'resolved' || r.status === 'closed' ? 'active' : 'pending'}">${stMap[r.status] || esc(r.status)}</span>
            ${r.handler_name ? `<div style="font-size:11px;color:var(--color-text-tertiary);margin-top:3px;">${esc(r.handler_name)}</div>` : ''}
          </td>
          <td>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <select class="form-input" id="sup-status-${r.id}" style="width:130px;padding:4px 8px;font-size:12px;">
                <option value="new" ${r.status === 'new' ? 'selected' : ''}>Mới</option>
                <option value="in_progress" ${r.status === 'in_progress' ? 'selected' : ''}>Đang xử lý</option>
                <option value="resolved" ${r.status === 'resolved' ? 'selected' : ''}>Đã xử lý</option>
                <option value="closed" ${r.status === 'closed' ? 'selected' : ''}>Đã đóng</option>
              </select>
              <input type="text" class="form-input" id="sup-note-${r.id}" value="${esc(r.admin_note || '')}" placeholder="Ghi chú xử lý..." style="width:160px;padding:4px 8px;font-size:12px;">
              <button type="button" class="btn-action-xs" onclick="window.saveSupportStatus(${r.id})">Lưu</button>
            </div>
          </td>
        </tr>`).join('');
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="6" style="color:var(--color-error);text-align:center;">${esc(err.message)}</td></tr>`;
    }
  };
  document.getElementById('admin-support-status-filter')?.addEventListener('change', window.loadSupportRequests);

  window.saveSupportStatus = async (id) => {
    const status = document.getElementById(`sup-status-${id}`)?.value;
    const adminNote = document.getElementById(`sup-note-${id}`)?.value.trim() || '';
    try {
      await API.admin.updateSupportRequest(id, { status, adminNote });
      toastOk('Đã cập nhật yêu cầu hỗ trợ.');
      window.loadSupportRequests();
      loadDashboardStats();
    } catch (err) { toastErr(err.message); }
  };

  // ── 10. TAB 7: USERS MANAGEMENT ────────────────────────────
  let allAdminUsers = [];
  const selectedUserIds = new Set();

  function isTestAccount(email) {
    if (!email) return false;
    const lower = email.toLowerCase();
    return ['test_security_', 'lock_test_', 'user_alpha_', 'user_beta_', 'flow_user_', 'pwd_change_', 't_valid'].some(p => lower.startsWith(p));
  }

  function updateBulkActionUI() {
    const all = document.getElementById('user-select-all');
    const visible = [...document.querySelectorAll('.user-select-chk:not(:disabled)')];
    const selected = visible.filter(row => row.checked).length;
    if (all) {
      all.disabled = visible.length === 0;
      all.checked = selected > 0 && selected === visible.length;
      all.indeterminate = selected > 0 && selected < visible.length;
    }
    const count = selectedUserIds.size;
    const badge = document.getElementById('user-selected-count');
    if (badge) badge.textContent = `Đã chọn: ${count}`;
    const delBtn = document.getElementById('btn-bulk-delete');
    if (delBtn) { delBtn.disabled = count === 0; delBtn.innerHTML = `<i class="fa-regular fa-trash-can" aria-hidden="true"></i> Xóa đã chọn (${count})`; }
    const lockBtn = document.getElementById('btn-bulk-lock');
    if (lockBtn) lockBtn.disabled = count === 0;
    const unlockBtn = document.getElementById('btn-bulk-unlock');
    if (unlockBtn) unlockBtn.disabled = count === 0;
  }

  let userPage = 0;
  const usersPerPage = 20;
  function renderUserPager(total) {
    const pager = document.getElementById('user-pages');
    const count = Math.ceil(total / usersPerPage);
    userPage = Math.max(0, Math.min(userPage, count - 1));
    pager.replaceChildren();
    if (count < 2) return;
    function pageButton(label, step, disabled) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.className = 'btn btn-secondary btn-sm';
      b.disabled = disabled;
      b.onclick = () => {
        userPage += step;
        filterAndRenderUsers();
        document.getElementById('users-tbody').closest('table').scrollIntoView({block:'start'});
      };
      return b;
    }
    pager.append(pageButton('Trước', -1, userPage === 0), 'Trang ' + (userPage + 1) + ' / ' + count,
      pageButton('Sau', 1, userPage + 1 === count));
  }

  function filterAndRenderUsers() {
    const tbody = document.getElementById('users-tbody');
    if (!tbody) return;
    const q = (document.getElementById('admin-user-search')?.value || '').toLowerCase().trim();
    const roleFilter = document.getElementById('admin-user-role-filter')?.value || 'all';
    const statusFilter = document.getElementById('admin-user-status-filter')?.value || 'all';
    const sortBy = document.getElementById('admin-user-sort')?.value || 'created_desc';
    const onlyTests = Boolean(document.getElementById('admin-user-only-tests')?.checked);

    let filtered = allAdminUsers.slice();
    if (q) filtered = filtered.filter(u => `${u.name || ''} ${u.email || ''} ${u.id}`.toLowerCase().includes(q));
    if (roleFilter !== 'all') filtered = filtered.filter(u => u.role === roleFilter);
    if (statusFilter !== 'all') filtered = filtered.filter(u => statusFilter === 'active' ? u.is_active === 1 : u.is_active === 0);
    if (onlyTests) filtered = filtered.filter(u => isTestAccount(u.email));

    filtered.sort((a, b) => {
      if (sortBy === 'name_asc') return String(a.name || '').localeCompare(String(b.name || ''), 'vi') || (a.id - b.id);
      if (sortBy === 'created_desc') return String(b.created_at || '').localeCompare(String(a.created_at || '')) || (b.id - a.id);
      return Number(a.id) - Number(b.id);
    });

    renderUserPager(filtered.length);
    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:32px;color:var(--color-text-secondary);">Không tìm thấy tài khoản phù hợp.</td></tr>';
      updateBulkActionUI();
      return;
    }

    const offset = userPage * usersPerPage;
    tbody.innerHTML = filtered.slice(offset, offset + usersPerPage).map((u, idx) => {
      const stt = offset + idx + 1;
      const isAdmin = u.role === 'admin';
      const isCurrent = u.id === currentUser.id;
      const isChecked = selectedUserIds.has(u.id);
      const roleLabel = isAdmin
        ? (u.is_super_admin ? 'Super Admin' : (myAccess.presets?.[u.admin_role]?.label || 'Admin phân quyền'))
        : 'User';
      const safeName = esc(JSON.stringify(u.name || ''));

      const pwdCellHtml = isAdmin
        ? '<span style="font-size:12px;color:var(--color-text-tertiary);">Bảo mật (Admin)</span>'
        : (u.plain_password
          ? `<code id="user-pwd-text-${u.id}" data-pwd="${esc(u.plain_password)}" data-shown="0" style="font-size:12.5px;font-weight:600;">••••••••</code>`
          : '<span style="font-size:12px;color:var(--color-text-tertiary);font-style:italic;">Chưa lưu MK cũ</span>');

      return `
        <tr data-user-id="${u.id}" data-stt="${stt}">
          <td style="text-align:center;">
            <input type="checkbox" class="user-select-chk" aria-label="Chọn tài khoản ${stt}" data-id="${u.id}" ${isChecked ? 'checked' : ''} ${isCurrent || u.is_super_admin ? 'disabled' : ''} onchange="window.toggleSelectUserRow(${u.id}, this.checked)">
          </td>
          <td class="user-stt-cell" title="ID hệ thống: #${u.id}"><strong>${stt}</strong></td>
          <td><div class="admin-member">${TravelPostReader.avatarMarkup(u.avatar, u.displayName || u.name, 34)}<span><strong>${esc(u.name)}</strong>${isCurrent ? ' <span style="font-size:11px;color:var(--color-primary);font-weight:700;white-space:nowrap;">(Bạn)</span>' : ''}</span></div></td>
          <td data-label="Email"><code>${esc(u.email)}</code></td>
          <td data-label="Mật khẩu">${pwdCellHtml}</td>
          <td data-label="Vai trò"><span class="badge" style="${isAdmin ? 'background:var(--color-error-soft);color:var(--color-error);' : 'background:var(--color-primary-soft);color:var(--color-primary-dark);'}">${esc(roleLabel)}</span></td>
          <td data-label="Chuyến đi"><strong>${u.trip_count || 0}</strong></td>
          <td data-label="Ngày tạo"><span style="font-size:12px;color:var(--color-text-tertiary);">${u.created_at ? esc(u.created_at.split(' ')[0]) : ''}</span></td>
          <td><span class="badge-status ${u.is_active ? 'active' : 'pending'}">${u.is_active ? 'Hoạt động' : 'Đã khóa'}</span></td>
          <td>
            <div class="admin-user-actions">
              ${!isAdmin ? `<button type="button" class="btn-action-xs" style="color:var(--color-primary-dark);border-color:var(--color-primary);" onclick="window.handleViewUserPwd(${u.id}, this)"><i class="fa-regular fa-eye" aria-hidden="true"></i> Xem mật khẩu</button>` : ''}
              ${(!isAdmin || isCurrent) ? `<button type="button" class="btn-action-xs" onclick="window.openUserPasswordModal(${u.id}, ${safeName})">Đổi mật khẩu</button>` : ''}
              ${!isCurrent ? `<button type="button" class="btn-action-xs" onclick="window.toggleStatus(${u.id}, ${u.is_active ? 0 : 1}, ${safeName})">${u.is_active ? 'Khóa' : 'Mở khóa'}</button>` : ''}
              ${!isAdmin && !isCurrent ? `<button type="button" class="btn-action-xs" style="color:var(--color-error);border-color:var(--color-error);" onclick="window.deleteUser(${u.id}, ${safeName})">Xóa</button>` : ''}
            </div>
          </td>
        </tr>`;
    }).join('');
    updateBulkActionUI();
  }

  async function loadUsers() {
    const tbody = document.getElementById('users-tbody');
    if (!tbody || !hasPerm('users.manage')) return;
    try {
      allAdminUsers = await API.admin.getUsers();
      filterAndRenderUsers();
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="10" style="color:var(--color-error);text-align:center;">${esc(err.message)}</td></tr>`;
    }
  }

  window.toggleSelectUserRow = (id, checked) => { checked ? selectedUserIds.add(id) : selectedUserIds.delete(id); updateBulkActionUI(); };
  document.getElementById('user-select-all')?.addEventListener('change', (e) => {
    document.querySelectorAll('.user-select-chk:not(:disabled)').forEach(cb => {
      cb.checked = e.target.checked;
      const id = parseInt(cb.dataset.id, 10);
      e.target.checked ? selectedUserIds.add(id) : selectedUserIds.delete(id);
    });
    updateBulkActionUI();
  });

  ['admin-user-search', 'admin-user-role-filter', 'admin-user-status-filter', 'admin-user-sort', 'admin-user-only-tests'].forEach(id => {
    document.getElementById(id)?.addEventListener(id === 'admin-user-search' ? 'input' : 'change', () => { userPage = 0; filterAndRenderUsers(); });
  });
  document.getElementById('btn-refresh-users')?.addEventListener('click', () => {
    loadUsers();
    loadDashboardStats();
  });

  window.handleViewUserPwd = (userId, btn) => {
    const u = allAdminUsers.find(x => x.id === userId);
    if (!u || u.role === 'admin') {
      toastErr('Bạn không có quyền xem mật khẩu của Quản trị viên khác.');
      return;
    }
    if (!u.plain_password) {
      toastInfo('Tài khoản này chưa lưu bản rõ mật khẩu cũ. Hãy bấm "Đổi mật khẩu" để đặt mật khẩu mới.');
      return;
    }
    const codeEl = document.getElementById(`user-pwd-text-${userId}`);
    if (!codeEl) return;
    const isShown = codeEl.dataset.shown === '1';
    if (isShown) {
      codeEl.textContent = '••••••••';
      codeEl.dataset.shown = '0';
      if (btn) btn.innerHTML = '<i class="fa-regular fa-eye" aria-hidden="true"></i> Xem mật khẩu';
    } else {
      codeEl.textContent = u.plain_password;
      codeEl.dataset.shown = '1';
      if (btn) btn.innerHTML = '<i class="fa-regular fa-eye-slash" aria-hidden="true"></i> Ẩn mật khẩu';
    }
  };

  function evaluateAdminNewPassword(pass) {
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

  function updateAdminPasswordStrength() {
    const newInp = document.getElementById('set-pwd-input');
    const bar = document.getElementById('admin-cp-strength-bar');
    const label = document.getElementById('admin-cp-strength-label');
    const cLen = document.getElementById('admin-cp-crit-len');
    const cLow = document.getElementById('admin-cp-crit-lower');
    const cUp = document.getElementById('admin-cp-crit-upper');
    const cSpec = document.getElementById('admin-cp-crit-special');
    if (!newInp || !bar || !label) return;

    const pass = newInp.value;
    const iconCheck = '<i class="fa-regular fa-circle-check" style="color:var(--color-success);" aria-hidden="true"></i>';
    const iconCross = '<i class="fa-regular fa-circle-xmark" style="color:var(--color-error);" aria-hidden="true"></i>';

    if (!pass) {
      bar.style.width = '0%';
      bar.style.background = 'var(--color-error)';
      label.textContent = 'Chưa nhập';
      label.style.color = 'var(--color-error)';
      if (cLen) cLen.innerHTML = `${iconCross} Ít nhất 8 ký tự`;
      if (cLow) cLow.innerHTML = `${iconCross} Có chữ thường (a-z)`;
      if (cUp) cUp.innerHTML = `${iconCross} Có chữ hoa (A-Z)`;
      if (cSpec) cSpec.innerHTML = `${iconCross} Có ký tự đặc biệt (!@#$)`;
      checkAdminPasswordMatch();
      return;
    }

    const { hasLen, hasLower, hasUpper, hasSpecial, score } = evaluateAdminNewPassword(pass);
    if (cLen) cLen.innerHTML = `${hasLen ? iconCheck : iconCross} Ít nhất 8 ký tự`;
    if (cLow) cLow.innerHTML = `${hasLower ? iconCheck : iconCross} Có chữ thường (a-z)`;
    if (cUp) cUp.innerHTML = `${hasUpper ? iconCheck : iconCross} Có chữ hoa (A-Z)`;
    if (cSpec) cSpec.innerHTML = `${hasSpecial ? iconCheck : iconCross} Có ký tự đặc biệt (!@#$)`;

    bar.style.width = `${score}%`;
    if (score < 50) {
      bar.style.background = 'var(--color-error)';
      label.textContent = 'Yếu';
      label.style.color = 'var(--color-error)';
    } else if (score < 75) {
      bar.style.background = '#ea580c';
      label.textContent = 'Trung bình';
      label.style.color = '#ea580c';
    } else if (score < 100) {
      bar.style.background = 'var(--color-warning)';
      label.textContent = 'Khá';
      label.style.color = 'var(--color-warning)';
    } else {
      bar.style.background = 'var(--color-success)';
      label.textContent = 'Mạnh & An toàn';
      label.style.color = 'var(--color-success)';
    }
    checkAdminPasswordMatch();
  }

  function checkAdminPasswordMatch() {
    const newInp = document.getElementById('set-pwd-input');
    const confInp = document.getElementById('set-pwd-confirm');
    const msgEl = document.getElementById('admin-cp-match-msg');
    if (!confInp || !msgEl) return;
    const pass = newInp?.value || '';
    const confirm = confInp.value;
    if (!confirm) {
      msgEl.style.display = 'none';
      return;
    }
    msgEl.style.display = 'block';
    if (pass === confirm) {
      msgEl.innerHTML = '<i class="fa-regular fa-circle-check" aria-hidden="true"></i> Mật khẩu xác nhận trùng khớp!';
      msgEl.style.color = 'var(--color-success)';
    } else {
      msgEl.innerHTML = '<i class="fa-regular fa-circle-xmark" aria-hidden="true"></i> Mật khẩu xác nhận không khớp!';
      msgEl.style.color = 'var(--color-error)';
    }
  }

  function bindEyeToggle(btnId, inputId) {
    document.getElementById(btnId)?.addEventListener('click', () => {
      const inp = document.getElementById(inputId);
      const btn = document.getElementById(btnId);
      if (!inp || !btn) return;
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      btn.innerHTML = show ? '<i class="fa-regular fa-eye-slash" aria-hidden="true"></i>' : '<i class="fa-regular fa-eye" aria-hidden="true"></i>';
      btn.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
    });
  }
  bindEyeToggle('btn-toggle-set-pwd-current', 'set-pwd-current');
  bindEyeToggle('btn-toggle-set-pwd', 'set-pwd-input');
  bindEyeToggle('btn-toggle-set-pwd-confirm', 'set-pwd-confirm');
  document.getElementById('set-pwd-input')?.addEventListener('input', updateAdminPasswordStrength);
  document.getElementById('set-pwd-confirm')?.addEventListener('input', checkAdminPasswordMatch);

  window.openUserPasswordModal = (id, name) => {
    const u = allAdminUsers.find(x => x.id === id);
    if (u && u.role === 'admin' && u.id !== currentUser.id) {
      toastErr('Bạn không có quyền đổi mật khẩu của Quản trị viên khác.');
      return;
    }
    const isSelf = Number(id) === Number(currentUser.id);
    document.getElementById('set-pwd-user-id').value = id;
    document.getElementById('modal-user-pwd-title').textContent = 'Đổi mật khẩu tài khoản';
    document.getElementById('set-pwd-user-summary').textContent = u ? `Tài khoản: ${u.name} (${u.email})` : `Tài khoản: ${name}`;

    const curInp = document.getElementById('set-pwd-current');
    const curHint = document.getElementById('set-pwd-current-hint');
    const newInp = document.getElementById('set-pwd-input');
    const confInp = document.getElementById('set-pwd-confirm');

    if (curInp) {
      curInp.type = 'password';
      curInp.value = (!isSelf && u?.plain_password) ? u.plain_password : '';
      curInp.required = isSelf;
      curInp.placeholder = (!isSelf && !u?.plain_password) ? 'Tài khoản cũ chưa lưu — có thể bỏ trống' : '••••••••';
    }
    if (curHint) {
      if (!isSelf && !u?.plain_password) {
        curHint.style.display = 'block';
        curHint.textContent = 'Tài khoản cũ chưa lưu mật khẩu hiện tại, có thể bỏ trống ô này để đặt mật khẩu mới.';
      } else {
        curHint.style.display = 'none';
        curHint.textContent = '';
      }
    }
    [
      ['btn-toggle-set-pwd-current', curInp],
      ['btn-toggle-set-pwd', newInp],
      ['btn-toggle-set-pwd-confirm', confInp]
    ].forEach(([btnId, el]) => {
      if (el) el.type = 'password';
      const btn = document.getElementById(btnId);
      if (btn) btn.innerHTML = '<i class="fa-regular fa-eye" aria-hidden="true"></i>';
    });
    if (newInp) newInp.value = '';
    if (confInp) confInp.value = '';
    updateAdminPasswordStrength();

    window.modal?.open('modal-set-user-password');
    setTimeout(() => (isSelf ? curInp : newInp)?.focus(), 60);
  };

  document.getElementById('form-set-user-password')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = Number(document.getElementById('set-pwd-user-id').value);
    const isSelf = id === Number(currentUser.id);
    const currentPassword = document.getElementById('set-pwd-current')?.value || '';
    const pwd = document.getElementById('set-pwd-input')?.value || '';
    const confirmPassword = document.getElementById('set-pwd-confirm')?.value || '';

    if (isSelf && !currentPassword) {
      toastErr('Vui lòng nhập mật khẩu hiện tại.');
      document.getElementById('set-pwd-current')?.focus();
      return;
    }
    const { hasLen, hasLower, hasUpper, hasSpecial } = evaluateAdminNewPassword(pwd);
    if (!hasLen || !hasLower || !hasUpper || !hasSpecial) {
      toastErr('Mật khẩu mới phải từ 8 ký tự, gồm chữ hoa, chữ thường và ký tự đặc biệt.');
      document.getElementById('set-pwd-input')?.focus();
      return;
    }
    if (pwd !== confirmPassword) {
      toastErr('Mật khẩu xác nhận không khớp!');
      document.getElementById('set-pwd-confirm')?.focus();
      return;
    }

    const saveBtn = document.getElementById('btn-save-user-pwd');
    if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Đang cập nhật...'; }
    try {
      const payload = { confirmPassword };
      if (isSelf) payload.currentPassword = currentPassword;
      const res = await API.admin.resetUserPassword(id, pwd, payload);
      if (res?.token) {
        currentUser.token = res.token;
        try {
          localStorage.setItem('travelmate_user', JSON.stringify(currentUser));
          localStorage.setItem('user', JSON.stringify(currentUser));
        } catch {}
      }
      toastOk(res.message || 'Đã cập nhật mật khẩu mới thành công!');
      window.modal?.close('modal-set-user-password');
      await loadUsers();
    } catch (err) {
      toastErr(err.message);
    } finally {
      if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = 'Cập nhật mật khẩu mới'; }
    }
  });

  window.promptResetPassword = (id, name) => window.openUserPasswordModal(id, name);

  window.toggleStatus = async (id, nextActive, name) => {
    const actionLabel = nextActive ? 'Mở khóa' : 'Khóa';
    if (!(await window.appConfirm(`${actionLabel} tài khoản "${name}"?`, { title: `${actionLabel} tài khoản`, confirmText: actionLabel, danger: !nextActive }))) return;
    try {
      const res = await API.admin.updateUserStatus(id, Boolean(nextActive));
      toastOk(res.message);
      loadUsers();
    } catch (err) { toastErr(err.message); }
  };

  window.deleteUser = async (id, name) => {
    if (!(await window.appConfirm(`Xác nhận xóa tài khoản "${name}"?`, { title: 'Xóa tài khoản', confirmText: 'Xóa', danger: true }))) return;
    try {
      const res = await API.admin.deleteUser(id);
      toastOk(res.message);
      loadUsers();
      loadDashboardStats();
    } catch (err) { toastErr(err.message); }
  };

  document.getElementById('form-add-user')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await API.admin.createUser({
        name: document.getElementById('new-user-name').value.trim(),
        email: document.getElementById('new-user-email').value.trim(),
        password: document.getElementById('new-user-password').value
      });
      toastOk(res.message || 'Đã tạo tài khoản thành công.');
      e.target.reset();
      window.modal?.close('modal-add-user');
      loadUsers();
      loadDashboardStats();
    } catch (err) { toastErr(err.message); }
  });

  document.getElementById('btn-bulk-delete')?.addEventListener('click', async () => {
    if (!selectedUserIds.size || !(await window.appConfirm(`Xóa ${selectedUserIds.size} tài khoản đã chọn?`, { title: 'Xóa hàng loạt', confirmText: 'Xóa', danger: true }))) return;
    try {
      const res = await API.admin.bulkDeleteUsers([...selectedUserIds]);
      toastOk(res.message);
      selectedUserIds.clear();
      loadUsers();
    } catch (err) { toastErr(err.message); }
  });
  document.getElementById('btn-clean-test-users')?.addEventListener('click', async () => {
    if (!(await window.appConfirm('Dọn dẹp toàn bộ tài khoản test tự động?', { title: 'Dọn tài khoản test', confirmText: 'Dọn dẹp', danger: true }))) return;
    try {
      const res = await API.admin.bulkDeleteUsers([], true);
      toastOk(res.message);
      selectedUserIds.clear();
      loadUsers();
    } catch (err) { toastErr(err.message); }
  });
  document.getElementById('btn-bulk-lock')?.addEventListener('click', async () => {
    if (!selectedUserIds.size || !(await window.appConfirm(`Khóa ${selectedUserIds.size} tài khoản đã chọn?`, { title: 'Khóa hàng loạt', confirmText: 'Khóa', danger: true }))) return;
    try { const res = await API.admin.bulkUpdateUserStatus([...selectedUserIds], false); toastInfo(res.message); selectedUserIds.clear(); loadUsers(); } catch (err) { toastErr(err.message); }
  });
  document.getElementById('btn-bulk-unlock')?.addEventListener('click', async () => {
    if (!selectedUserIds.size || !(await window.appConfirm(`Mở khóa ${selectedUserIds.size} tài khoản đã chọn?`, { title: 'Mở khóa hàng loạt', confirmText: 'Mở khóa' }))) return;
    try { const res = await API.admin.bulkUpdateUserStatus([...selectedUserIds], true); toastOk(res.message); selectedUserIds.clear(); loadUsers(); } catch (err) { toastErr(err.message); }
  });

  // ── 11. TAB 8: ROLES & PERMISSIONS (SUPER ADMIN RBAC) ──────
  let rbacData = { users: [], catalog: [], presets: {} };

  async function loadRoles() {
    const tbody = document.getElementById('roles-tbody');
    if (!tbody || !hasPerm('roles.manage')) return;
    try {
      rbacData = await API.admin.getRoles();
      const labelByPerm = Object.fromEntries((rbacData.catalog || []).map(p => [p.key, p.label]));
      tbody.innerHTML = (rbacData.users || []).map(u => {
        const roleLabel = u.role !== 'admin'
          ? 'User'
          : (rbacData.presets?.[u.adminRole]?.label || u.adminRole || 'Admin');
        const permChips = u.isSuperAdmin
          ? '<span class="badge-status active">Toàn quyền nghiệp vụ Travel Trip</span>'
          : u.permissions?.length
            ? u.permissions.map(k => `<span class="badge" style="display:inline-block;font-size:11px;margin:2px;padding:3px 9px;border-radius:999px;background:var(--color-primary-soft);color:var(--color-primary);">${esc(labelByPerm[k] || k)}</span>`).join('')
            : '<span style="font-size:12px;color:var(--color-text-tertiary);">Không có quyền quản trị</span>';
        return `
          <tr>
            <td><strong>${esc(u.name)}</strong> ${u.id === currentUser.id ? '<span style="font-size:10px;color:var(--color-primary);">(Bạn)</span>' : ''}<div style="font-size:11.5px;color:var(--color-text-tertiary);">${esc(u.email)}</div></td>
            <td><strong>${esc(roleLabel)}</strong></td>
            <td style="max-width:420px;">${permChips}</td>
            <td style="text-align:right;">
              <button type="button" class="btn btn-secondary btn-sm" onclick="window.openEditRoleModal(${u.id})">Cấu hình quyền</button>
            </td>
          </tr>`;
      }).join('');
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="4" style="color:var(--color-error);text-align:center;">${esc(err.message)}</td></tr>`;
    }
  }

  function renderRbacCheckboxes(selectedRole, checkedSet) {
    const section = document.getElementById('rbac-perms-section');
    const container = document.getElementById('rbac-perms-checkboxes');
    if (!section || !container) return;
    if (selectedRole === 'user') {
      section.style.display = 'none';
      return;
    }
    section.style.display = 'block';
    const isSuper = selectedRole === 'super_admin';
    container.innerHTML = (rbacData.catalog || []).map(p => {
      const checked = isSuper || checkedSet.has(p.key);
      const disabled = isSuper || p.key === 'roles.manage';
      return `
        <label class="admin-perm-chip" style="${disabled ? 'opacity:0.75;' : ''}">
          <input type="checkbox" name="rbac_perm" value="${esc(p.key)}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}>
          <span><strong>${esc(p.label)}</strong><div style="font-size:11px;color:var(--color-text-tertiary);">${esc(p.group)}</div></span>
        </label>`;
    }).join('');
  }

  document.getElementById('rbac-role-select')?.addEventListener('change', (e) => {
    const val = e.target.value;
    const presetPerms = rbacData.presets?.[val]?.permissions || [];
    renderRbacCheckboxes(val, new Set(presetPerms));
  });

  window.openEditRoleModal = (userId) => {
    const u = (rbacData.users || []).find(x => x.id === userId);
    if (!u) return;
    document.getElementById('rbac-user-id').value = u.id;
    document.getElementById('rbac-user-summary').textContent = `${u.name} (${u.email})`;
    const sel = document.getElementById('rbac-role-select');
    const currentVal = u.role !== 'admin' ? 'user' : (u.adminRole || 'super_admin');
    sel.value = currentVal;
    renderRbacCheckboxes(currentVal, new Set(u.permissions || []));
    window.modal?.open('modal-edit-role');
  };

  document.getElementById('form-edit-role')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const userId = Number(document.getElementById('rbac-user-id').value);
    const selected = document.getElementById('rbac-role-select').value;
    const perms = Array.from(document.querySelectorAll('input[name="rbac_perm"]:checked')).map(cb => cb.value);
    const payload = selected === 'user'
      ? { role: 'user', adminRole: null, permissions: [] }
      : { role: 'admin', adminRole: selected, permissions: perms };
    try {
      const res = await API.admin.updateUserPermissions(userId, payload);
      toastOk(res.message || 'Đã lưu phân quyền.');
      window.modal?.close('modal-edit-role');
      loadRoles();
      loadUsers();
    } catch (err) { toastErr(err.message); }
  });

  // ── 12. TAB 9: LỊCH SỬ CHAT AI ────────────────────────────
  async function loadAiLogs() {
    const tbody = document.getElementById('ai-logs-tbody');
    if (!tbody || !hasPerm('settings.manage')) return;
    try {
      const logs = await API.admin.getChatLogs();
      tbody.innerHTML = logs.length
        ? logs.map(l => `
            <tr>
              <td style="font-size:12px;color:var(--color-text-tertiary);">${fmtDateTime(l.created_at)}</td>
              <td>${esc(l.user_name || 'Thành viên')}</td>
              <td style="font-size:13px;max-width:260px;">${esc(l.message)}</td>
              <td style="font-size:13px;max-width:300px;color:var(--color-text-secondary);"><details><summary>Xem chi tiết</summary><div style="white-space:pre-wrap">${esc(l.reply)}</div></details></td>
            </tr>`).join('')
        : '<tr><td colspan="4" style="text-align:center;padding:24px;color:var(--color-text-tertiary);">Chưa có log chat AI.</td></tr>';
    } catch (err) { tbody.innerHTML = `<tr><td colspan="4" style="color:var(--color-error);">${esc(err.message)}</td></tr>`; }
  }

  window.approveModerationPost = async (id, approved = true) => {
    try {
      const res = await API.admin.approveCommunityPost(id, approved);
      toastOk(res?.message || 'Đã kiểm duyệt và hiển thị bài viết');
      loadCommunityPosts();
      loadReviews();
      loadDashboardStats();
      loadAdminNotifications();
    } catch (err) { toastErr(err.message || 'Lỗi thao tác'); }
  };

  window.deleteCommunityModPost = async (id, explicitReason = null) => {
    const reasonInput = explicitReason !== null
      ? explicitReason
      : await window.appPrompt(
          'Nhập lý do xóa/gỡ bài viết (sẽ gửi thông báo kèm lý do tới tác giả):',
          '',
          { title: 'Gỡ/xóa bài viết', required: true, multiline: true, placeholder: 'Nhập lý do rõ ràng...' }
        );
    if (reasonInput === null) return;
    const reason = String(reasonInput).trim();
    if (!reason) { toastErr('Vui lòng nhập lý do xóa/gỡ bài viết.'); return; }
    try {
      await API.admin.deleteCommunityPost(id, reason);
      toastOk('Đã gỡ bài viết và gửi thông báo kèm lý do tới tác giả.');
      window.modal?.close?.('modal-admin-preview-post');
      loadCommunityPosts();
      loadReviews();
      window.loadAdminReports();
      loadDashboardStats();
      loadAdminNotifications();
    } catch (err) { toastErr(err.message || 'Lỗi khi xóa bài viết'); }
  };

  window.openAdminPreviewPost = async (id) => {
    try {
      const post = await API.admin.getCommunityModerationDetail(id);
      if (!post) return;
      const isPending = post.status === 'pending';

      const statusBadge = document.getElementById('admin-preview-status-badge');
      if (statusBadge) {
        statusBadge.className = `badge-status ${isPending ? 'pending' : 'active'}`;
        statusBadge.textContent = isPending ? 'Chờ kiểm duyệt' : (post.status === 'published' ? 'Đã kiểm duyệt' : post.status);
      }
      const catBadge = document.getElementById('admin-preview-category-badge');
      if (catBadge) {
        catBadge.textContent = post.post_type === 'qa'
          ? 'Hỏi & Đáp'
          : (post.post_type === 'trip'
            ? window.TravelPostReader.tripLabel(post)
            : (post.post_type === 'review' ? 'Đánh giá trải nghiệm' : 'Cẩm nang trải nghiệm'));
      }
      const ratingSlot = document.getElementById('admin-preview-rating-slot');
      if (ratingSlot) {
        ratingSlot.innerHTML = post.rating != null && window.TravelPostReader?.formatRatingPillHtml
          ? window.TravelPostReader.formatRatingPillHtml(post.rating)
          : '';
      }

      document.getElementById('admin-preview-author').textContent = `${post.user_name || 'Ẩn danh'} (${post.user_email || ''})`;
      document.getElementById('admin-preview-meta').textContent = [
        post.destination_name,
        post.post_type === 'trip' && post.duration ? post.duration + ' ngày' : '',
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
        galleryEl.innerHTML = imgs.length ? `<img src="${esc(imgs[0])}" style="max-height:280px;width:100%;object-fit:cover;border-radius:12px;">` : '';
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
          const reason = reasonInput?.value?.trim() || '';
          if (!reason) {
            toastErr('Vui lòng nhập lý do xóa/gỡ bài viết trước khi thực hiện.');
            reasonInput?.focus();
            return;
          }
          await window.deleteCommunityModPost(post.id, reason);
        };
      }
      window.modal?.open?.('modal-admin-preview-post');
    } catch (err) { toastErr(err.message || 'Không tải được chi tiết bài viết'); }
  };

  // Initial route
  handleUrlHash();
});
