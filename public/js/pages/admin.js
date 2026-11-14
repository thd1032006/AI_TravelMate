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

  if (!currentUser || currentUser.role !== 'admin') {
    if (deniedEl) deniedEl.style.display = 'flex';
    if (rootEl) rootEl.style.display = 'none';

    // Xử lý nút đăng nhập admin
    document.getElementById('btn-login-admin')?.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('travelmate_user');
      window.location.href = '/login.html';
    });
    return;
  }

  // Nếu là Admin, hiển thị giao diện quản trị
  if (deniedEl) deniedEl.style.display = 'none';
  if (rootEl) rootEl.style.display = 'block';
  if (adminNameEl) adminNameEl.textContent = currentUser.name || 'Admin';

  // ── 2. Chuyển đổi các Tab quản trị ────────────────────────
  const navItems = document.querySelectorAll('.admin-nav-item');
  const tabContents = document.querySelectorAll('.admin-tab-content');

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navItems.forEach(n => n.classList.remove('active'));
      tabContents.forEach(c => {
        c.style.display = 'none';
        c.classList.remove('active');
      });

      item.classList.add('active');
      const targetId = item.dataset.tab;
      const targetContent = document.getElementById(targetId);
      if (targetContent) {
        targetContent.style.display = 'block';
        targetContent.classList.add('active');

        // Tải dữ liệu tương ứng khi bấm vào tab
        if (targetId === 'admin-tab-dashboard') loadDashboardStats();
        else if (targetId === 'admin-tab-destinations') loadDestinations();
        else if (targetId === 'admin-tab-users') loadUsers();
        else if (targetId === 'admin-tab-ai') loadAiLogs();
        else if (targetId === 'admin-tab-community') loadReviews();
      }
    });
  });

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

  // ── 4. TAB 2: DESTINATIONS MANAGEMENT (63 TỈNH THÀNH) ───────
  let allAdminDestinations = [];

  async function loadDestinations() {
    const destTbody = document.getElementById('destinations-tbody') || document.getElementById('admin-dest-tbody');
    if (!destTbody) return;

    try {
      allAdminDestinations = await API.destinations.list();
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
      destTbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:32px;color:var(--color-text-tertiary);">Không tìm thấy điểm đến nào phù hợp</td></tr>`;
      return;
    }

    destTbody.innerHTML = list.map(d => {
      const regionText = d.region ? (d.region.startsWith('Miền') ? d.region : `Miền ${d.region}`) : 'Miền Bắc';
      const isActive = d.is_active !== 0;

      return `
        <tr>
          <td><strong style="color:var(--color-text-secondary);">#${d.id}</strong></td>
          <td>
            <div style="font-weight:700;color:var(--color-text-primary);font-size:14px;">${d.name}</div>
            <div style="font-size:11px;color:var(--color-text-tertiary);margin-top:2px;">📍 ${d.location || ''}</div>
          </td>
          <td><span class="badge" style="background:#e0f2fe;color:#0369a1;font-size:11px;font-weight:600;">${regionText}</span></td>
          <td><span class="badge" style="font-size:11px;">${d.category || 'Du lịch'}</span></td>
          <td>⭐ ${d.rating || 4.8} <span style="color:var(--color-text-tertiary);font-size:11px;">(${d.reviewCount || d.review_count || 0})</span></td>
          <td><strong style="color:var(--color-primary);">${Number(d.priceFrom || d.price_from || 0).toLocaleString('vi-VN')} đ</strong></td>
          <td>
            ${isActive 
              ? '<span style="color:#16a34a;font-weight:600;font-size:12px;display:inline-flex;align-items:center;gap:4px;">● Hiển thị</span>' 
              : '<span style="color:#94a3b8;font-weight:600;font-size:12px;display:inline-flex;align-items:center;gap:4px;">○ Đã ẩn</span>'}
          </td>
          <td style="text-align:right;white-space:nowrap;">
            <button class="btn-action-xs" style="background:#e0f2fe;color:#0369a1;border-color:#bae6fd;margin-right:6px;" onclick="editDestination(${d.id})">
              ✏️ Sửa
            </button>
            <button class="btn-action-xs" style="background:#fee2e2;color:#b91c1c;border-color:#fca5a5;" onclick="deleteDestination(${d.id}, '${d.name.replace(/'/g, "\\'")}')">
              🗑️ Xóa
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  // Filter & Search input events
  document.getElementById('admin-dest-search')?.addEventListener('input', () => filterAndRenderAdminDest());
  document.getElementById('admin-dest-region-filter')?.addEventListener('change', () => filterAndRenderAdminDest());
  document.getElementById('admin-dest-cat-filter')?.addEventListener('change', () => filterAndRenderAdminDest());

  // Mở modal thêm mới
  window.openAddDestinationModal = () => {
    const form = document.getElementById('form-add-dest');
    if (form) form.reset();
    document.getElementById('dest-id').value = '';
    document.getElementById('modal-dest-title').textContent = '➕ Thêm điểm đến / Tỉnh thành mới';
    document.getElementById('dest-price').value = '800000';
    document.getElementById('dest-active').value = '1';
    if (window.modal) window.modal.open('modal-add-destination');
  };

  // Mở modal chỉnh sửa
  window.editDestination = (id) => {
    const d = allAdminDestinations.find(item => item.id == id);
    if (!d) return;

    document.getElementById('dest-id').value = d.id;
    document.getElementById('modal-dest-title').textContent = `✏️ Chỉnh sửa: ${d.name} (#${d.id})`;
    document.getElementById('dest-name').value = d.name || '';
    document.getElementById('dest-region').value = d.region ? d.region.replace(/^Miền\s+/i, '').trim() : 'Bắc';
    document.getElementById('dest-location').value = d.location || '';
    document.getElementById('dest-category').value = d.category || 'Văn hóa & Lịch sử';
    document.getElementById('dest-lat').value = d.lat || '';
    document.getElementById('dest-lng').value = d.lng || '';
    document.getElementById('dest-price').value = d.priceFrom || d.price_from || 0;
    document.getElementById('dest-image').value = d.imageUrl || d.image_url || '';
    document.getElementById('dest-banner').value = d.banner_url || d.bannerUrl || '';
    document.getElementById('dest-highlights').value = Array.isArray(d.highlights) ? d.highlights.join(', ') : (d.highlights || '');
    document.getElementById('dest-cuisine').value = Array.isArray(d.cuisine) ? d.cuisine.join(', ') : (d.cuisine || '');
    document.getElementById('dest-desc').value = d.description || '';
    document.getElementById('dest-overview').value = d.overview || '';
    document.getElementById('dest-tips').value = d.travelTips || d.travel_tips || '';
    document.getElementById('dest-active').value = d.is_active !== undefined ? d.is_active : '1';

    if (window.modal) window.modal.open('modal-add-destination');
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
        submitBtn.textContent = '💾 Lưu thông tin điểm đến';
      }
    }
  });

  // ── 5. TAB 3: USERS & ROLE MANAGEMENT ─────────────────────
  async function loadUsers() {
    const usersTbody = document.getElementById('users-tbody') || document.getElementById('admin-users-tbody');
    if (!usersTbody) return;

    try {
      const users = await API.admin.getUsers();
      usersTbody.innerHTML = users.map(u => {
        const isAdmin = u.role === 'admin';
        const isCurrent = u.id === currentUser.id;

        return `
          <tr>
            <td>#${u.id}</td>
            <td><strong>${u.name}</strong> ${isCurrent ? '<span style="font-size:10px;color:var(--color-primary);">(Bạn)</span>' : ''}</td>
            <td><code>${u.email}</code></td>
            <td>
              ${isAdmin 
                ? '<span class="badge" style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;font-weight:700;">👑 Admin</span>'
                : '<span class="badge" style="background:#e0f2fe;color:#0369a1;border:1px solid #bae6fd;font-weight:700;">👤 User</span>'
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
                          onclick="updateRole(${u.id}, 'user', '${u.name}')" ${isCurrent ? 'disabled title="Không thể tự hạ quyền của chính mình"' : ''}>
                    👤 Chuyển thành User
                  </button>
                ` : `
                  <button class="btn-action-xs" style="background:#fee2e2;color:#b91c1c;border-color:#fca5a5;" 
                          onclick="updateRole(${u.id}, 'admin', '${u.name}')">
                    👑 Cấp quyền Admin
                  </button>
                `}

                ${!isCurrent ? `
                  <button class="btn-action-xs" style="background:#f8fafc;color:#64748b;border-color:#e2e8f0;" 
                          onclick="toggleStatus(${u.id}, ${u.is_active ? 0 : 1}, '${u.name}')">
                    ${u.is_active ? '🔒 Khóa' : '🔓 Mở khóa'}
                  </button>
                ` : ''}

                <!-- Nút Xóa tài khoản theo phân quyền: Admin xóa User, cấm xóa Admin khác -->
                ${isAdmin && !isCurrent ? `
                  <button class="btn-action-xs" style="background:#f1f5f9;color:#94a3b8;border-color:#e2e8f0;cursor:not-allowed;" 
                          onclick="alert('⛔ Quy định hệ thống: Quản trị viên không thể xóa tài khoản của Quản trị viên khác!')" 
                          title="Không thể xóa Quản trị viên khác">
                    🚫 Cấm xóa Admin
                  </button>
                ` : ''}

                ${!isAdmin ? `
                  <button class="btn-action-xs" style="background:#fee2e2;color:#b91c1c;border-color:#fca5a5;" 
                          onclick="deleteUser(${u.id}, '${u.name}')">
                    🗑️ Xóa User
                  </button>
                ` : ''}

                ${isCurrent ? `
                  <a href="/profile.html#danger-zone" class="btn-action-xs" style="background:#fee2e2;color:#b91c1c;border-color:#fca5a5;text-decoration:none;">
                    ⚙️ Xóa tài khoản của tôi
                  </a>
                ` : ''}
              </div>
            </td>
          </tr>
        `;
      }).join('');
    } catch (err) {
      usersTbody.innerHTML = `<tr><td colspan="8" style="color:var(--color-error);text-align:center;">Lỗi tải người dùng: ${err.message}</td></tr>`;
    }
  }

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
      loadUsers();
      loadDashboardStats();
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
    const role = (form.querySelector('[name="role"]') || document.getElementById('new-user-role'))?.value;

    try {
      await API.admin.createUser({ name, email, password, role });
      window.toast.success(`Đã tạo thành công tài khoản ${role === 'admin' ? '👑 Admin' : '👤 User'} cho ${name}!`);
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

  // ── 7. TAB 5: REVIEWS MODERATION ──────────────────────────
  async function loadReviews() {
    const reviewsTbody = document.getElementById('reviews-tbody') || document.getElementById('admin-reviews-tbody');
    if (!reviewsTbody) return;

    try {
      const reviews = await API.admin.getReviews();
      if (!reviews || reviews.length === 0) {
        reviewsTbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--color-text-secondary);padding:24px;">Không có đánh giá nào trong hệ thống.</td></tr>`;
        return;
      }

      reviewsTbody.innerHTML = reviews.map(r => `
        <tr>
          <td><strong>${r.user_name || 'Ẩn danh'}</strong><br><span style="font-size:11px;color:var(--color-text-secondary);">${r.user_email || ''}</span></td>
          <td><span class="badge" style="font-size:11px;">${r.destination_name || 'Điểm đến'}</span></td>
          <td><span style="color:#f59e0b;font-weight:700;">⭐ ${r.rating} / 5</span></td>
          <td style="max-width:260px;font-size:13px;">${r.content}</td>
          <td>
            <span class="badge-status ${r.is_approved ? 'active' : 'pending'}">
              ${r.is_approved ? 'Đã duyệt' : 'Đang ẩn'}
            </span>
          </td>
          <td>
            <div style="display:flex;gap:6px;">
              <button class="btn-action-xs" style="background:#f1f5f9;color:#334155;border-color:#cbd5e1;" 
                      onclick="toggleApproveReview(${r.id}, ${r.is_approved ? 0 : 1})">
                ${r.is_approved ? '👁️ Ẩn' : '✓ Duyệt'}
              </button>
              <button class="btn-action-xs" style="background:#fee2e2;color:#b91c1c;border-color:#fca5a5;" 
                      onclick="deleteReviewItem(${r.id})">
                🗑️ Xóa
              </button>
            </div>
          </td>
        </tr>
      `).join('');
    } catch (err) {
      reviewsTbody.innerHTML = `<tr><td colspan="6" style="color:var(--color-error);text-align:center;">Lỗi tải đánh giá: ${err.message}</td></tr>`;
    }
  }

  window.toggleApproveReview = async (id, newApproveStatus) => {
    try {
      await API.admin.approveReview(id, newApproveStatus);
      window.toast.info(newApproveStatus ? 'Đã phê duyệt đánh giá công khai' : 'Đã ẩn đánh giá');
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

  // Khởi động nạp dữ liệu cho tất cả các tab
  loadDashboardStats();
  loadDestinations();
  loadUsers();
  loadAiLogs();
  loadReviews();
});
