/**
 * AI TravelMate - My Trips Management Script
 * Supports All, Upcoming, Planning, Completed and Favorite Destinations Tabs
 * Dual Planner CTA: "Tự lên lịch trình" & "Lên lịch trình với AI" for Planning & Favorites
 */

document.addEventListener('DOMContentLoaded', async () => {
  let allTrips = [];
  let allFavorites = [];
  let currentStatus = 'all';
  let searchQuery = '';

  const gridEl = document.getElementById('my-trips-grid');
  const emptyEl = document.getElementById('my-trips-empty');
  const searchInput = document.getElementById('my-trips-search');
  const filterChips = document.querySelectorAll('#trips-status-filters .chip');

  const fallbackImg = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80';

  // 1. Check if URL has ?tab=...
  const urlParams = new URLSearchParams(window.location.search);
  const initialTab = urlParams.get('tab') || urlParams.get('status');
  if (initialTab) {
    const matchChip = Array.from(filterChips).find(c => c.dataset.status === initialTab);
    if (matchChip) {
      filterChips.forEach(c => c.classList.remove('active'));
      matchChip.classList.add('active');
      currentStatus = initialTab;
    }
  }

  // 2. Load Trips and Favorites
  async function loadData() {
    try {
      const [tripsRes, favsRes] = await Promise.all([
        API.trips.list().catch(() => []),
        API.favorites.list().catch(() => [])
      ]);
      allTrips = Array.isArray(tripsRes) ? tripsRes : (tripsRes?.data || []);
      allFavorites = Array.isArray(favsRes) ? favsRes : (favsRes?.data || []);

      updateBadgeCounts();
      applyFiltersAndRender();
    } catch (err) {
      console.error('Error loading my-trips data:', err);
      gridEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--color-error);">Lỗi tải chuyến đi: ${err.message}</div>`;
    }
  }

  // Update counts on filter tabs
  function updateBadgeCounts() {
    const countAll = document.getElementById('count-all');
    const countUpcoming = document.getElementById('count-upcoming');
    const countPlanning = document.getElementById('count-planning');
    const countCompleted = document.getElementById('count-completed');
    const countFavorite = document.getElementById('count-favorite');

    if (countAll) countAll.textContent = allTrips.length;
    if (countUpcoming) countUpcoming.textContent = allTrips.filter(t => t.status === 'upcoming').length;
    if (countPlanning) countPlanning.textContent = allTrips.filter(t => t.status === 'planning').length;
    if (countCompleted) countCompleted.textContent = allTrips.filter(t => t.status === 'completed').length;
    if (countFavorite) countFavorite.textContent = allFavorites.length;
  }

  // 3. Filter & Render
  function applyFiltersAndRender() {
    if (currentStatus === 'favorite') {
      renderFavorites();
      return;
    }

    let filtered = [...allTrips];

    if (currentStatus !== 'all') {
      filtered = filtered.filter(t => t.status === currentStatus);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(t => 
        (t.title && t.title.toLowerCase().includes(q)) || 
        (t.destination && t.destination.toLowerCase().includes(q))
      );
    }

    renderTrips(filtered);
  }

  // 4. Render Normal Trips
  function renderTrips(list) {
    if (list.length === 0) {
      gridEl.style.display = 'none';
      emptyEl.style.display = 'block';
      const emptyTitle = emptyEl.querySelector('h3');
      const emptyDesc = emptyEl.querySelector('p');
      if (emptyTitle) emptyTitle.textContent = currentStatus === 'planning' ? 'Chưa có chuyến đi đang lên kế hoạch' : 'Chưa có chuyến đi nào';
      if (emptyDesc) emptyDesc.textContent = currentStatus === 'planning' 
        ? 'Hãy thêm điểm đến từ trang Khám phá hoặc tạo lịch trình mới để bắt đầu.' 
        : 'Bắt đầu lên kế hoạch cho kỳ nghỉ sắp tới của bạn cùng sự trợ giúp từ AI.';
      return;
    }

    gridEl.style.display = 'grid';
    emptyEl.style.display = 'none';

    const statusBadgeMap = {
      upcoming: '<span class="badge badge-primary">Sắp khởi hành</span>',
      planning: '<span class="badge badge-accent" style="background:#f59e0b;color:#fff;">Đang lên kế hoạch</span>',
      completed: '<span class="badge badge-success">Đã hoàn thành</span>'
    };

    gridEl.innerHTML = list.map(t => {
      const duration = t.duration || (t.days ? t.days.length : 3);
      const spent = t.actualSpent !== undefined ? t.actualSpent : (t.expenses || []).reduce((s, e) => s + (e.amount || 0), 0);
      const cover = t.coverImage || fallbackImg;
      const isPlanning = t.status === 'planning';
      const destName = t.destination || t.title || 'Việt Nam';

      // Action row: In planning status, provide the two explicit CTA buttons requested!
      let actionsHtml = '';
      if (isPlanning) {
        actionsHtml = `
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:auto;padding-top:14px;border-top:1px solid var(--color-border);">
            <div style="display:flex;gap:8px;">
              <a href="/planner.html?destination=${encodeURIComponent(destName)}&tripId=${t.id}&mode=manual" 
                 class="btn btn-secondary btn-sm" 
                 style="flex:1;border-radius:12px;text-align:center;justify-content:center;font-size:12.5px;font-weight:600;padding:8px 10px;">
                📝 Tự lên lịch trình
              </a>
              <a href="/planner.html?destination=${encodeURIComponent(destName)}&tripId=${t.id}&mode=ai" 
                 class="btn btn-primary btn-sm" 
                 style="flex:1;border-radius:12px;text-align:center;justify-content:center;font-size:12.5px;font-weight:600;padding:8px 10px;background:linear-gradient(135deg, #0d9488 0%, #0284c7 100%);">
                ✨ Lên lịch trình với AI
              </a>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding-top:4px;">
              <a href="/trip-detail.html?id=${t.id}" style="font-size:12px;color:var(--color-primary);font-weight:600;text-decoration:none;">
                Xem chi tiết hành trình &rarr;
              </a>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-ghost btn-sm" onclick="duplicateTrip(${t.id})" title="Nhân bản chuyến đi" style="font-size:12px;padding:4px 8px;border-radius:8px;">
                  Sao chép
                </button>
                <button class="btn btn-ghost btn-sm" onclick="deleteTrip(${t.id})" style="color:var(--color-error);font-size:12px;padding:4px 8px;border-radius:8px;" title="Xóa chuyến đi">
                  Xóa
                </button>
              </div>
            </div>
          </div>
        `;
      } else {
        actionsHtml = `
          <div style="display:flex;gap:8px;margin-top:auto;padding-top:12px;border-top:1px solid var(--color-border);flex-wrap:wrap;">
            <a href="/trip-detail.html?id=${t.id}" class="btn btn-primary btn-sm" style="flex:1;border-radius:12px;text-align:center;justify-content:center;font-weight:600;">
              Xem & Chỉnh sửa
            </a>
            <button class="btn btn-secondary btn-sm" onclick="duplicateTrip(${t.id})" title="Nhân bản chuyến đi" style="border-radius:12px;">
              Sao chép
            </button>
            <button class="btn btn-ghost btn-sm" onclick="deleteTrip(${t.id})" style="color:var(--color-error);border-radius:12px;" title="Xóa chuyến đi">
              Xóa
            </button>
          </div>
        `;
      }

      return `
        <article class="community-card reveal visible" style="border:1px solid var(--color-border);background:var(--color-surface);border-radius:24px;overflow:hidden;box-shadow:var(--shadow-sm);transition:all var(--transition-base);display:flex;flex-direction:column;">
          <div style="position:relative;height:200px;overflow:hidden;background:var(--color-surface-2);">
            <img src="${cover}" 
                 onerror="this.onerror=null; this.src='${fallbackImg}';" 
                 alt="${t.title}" 
                 style="width:100%;height:100%;object-fit:cover;display:block;transition:transform 0.4s ease;">
            <div style="position:absolute;top:12px;left:12px;display:flex;gap:6px;z-index:2;">
              ${statusBadgeMap[t.status] || '<span class="badge" style="background:#f59e0b;color:#fff;">Đang lên kế hoạch</span>'}
              <span class="badge" style="background:rgba(23,43,54,0.75);color:#fff;font-size:11px;border-radius:9999px;padding:4px 10px;backdrop-filter:blur(4px);">
                ${t.isPublic ? '🌐 Công khai' : '🔒 Riêng tư'}
              </span>
            </div>
          </div>

          <div style="padding:var(--space-6);display:flex;flex-direction:column;flex:1;">
            <h3 style="font-size:18px;font-weight:700;color:var(--color-text-primary);margin:0 0 8px;line-height:1.35;word-break:break-word;">
              ${t.title}
            </h3>
            
            <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 14px;word-break:break-word;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span>📍 ${t.destination || 'Chưa đặt'}</span>
              <span>•</span>
              <span>📅 ${window.formatDateVN ? window.formatDateVN(t.startDate) : (t.startDate || 'Chưa định')}</span>
              <span>(${duration} ngày)</span>
            </p>

            <div style="background:var(--color-surface-2);border-radius:16px;padding:12px 16px;margin-bottom:16px;font-size:13px;display:flex;justify-content:space-between;gap:8px;">
              <div>
                <span style="color:var(--color-text-tertiary);font-size:11px;display:block;margin-bottom:2px;">Dự toán:</span>
                <div style="font-weight:700;color:var(--color-text-primary);font-size:14px;">${window.formatVND ? window.formatVND(t.totalBudget) : (t.totalBudget ? t.totalBudget.toLocaleString('vi-VN') + ' đ' : '0 đ')}</div>
              </div>
              <div style="text-align:right;">
                <span style="color:var(--color-text-tertiary);font-size:11px;display:block;margin-bottom:2px;">Đã chi thực tế:</span>
                <div style="font-weight:700;color:var(--color-primary);font-size:14px;">${window.formatVND ? window.formatVND(spent) : (spent.toLocaleString('vi-VN') + ' đ')}</div>
              </div>
            </div>

            ${actionsHtml}
          </div>
        </article>
      `;
    }).join('');
  }

  // 5. Render Favorite Destinations Tab
  function renderFavorites() {
    let list = [...allFavorites];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(f => 
        (f.name && f.name.toLowerCase().includes(q)) || 
        (f.location && f.location.toLowerCase().includes(q)) ||
        (f.region && f.region.toLowerCase().includes(q))
      );
    }

    if (list.length === 0) {
      gridEl.style.display = 'none';
      emptyEl.style.display = 'block';
      const emptyTitle = emptyEl.querySelector('h3');
      const emptyDesc = emptyEl.querySelector('p');
      const emptyBtn = emptyEl.querySelector('a');
      if (emptyTitle) emptyTitle.textContent = 'Chưa có điểm đến yêu thích nào';
      if (emptyDesc) emptyDesc.textContent = 'Bạn chưa lưu điểm đến nào vào danh sách yêu thích. Hãy nhấn biểu tượng ❤️ ở trang Khám phá hoặc Chi tiết tỉnh thành để thêm vào đây!';
      if (emptyBtn) {
        emptyBtn.textContent = 'Khám phá 34 Tỉnh Thành ngay';
        emptyBtn.href = '/explore.html';
      }
      return;
    }

    gridEl.style.display = 'grid';
    emptyEl.style.display = 'none';

    gridEl.innerHTML = list.map(item => {
      const cover = item.imageUrl || item.banner_url || fallbackImg;
      const escapedName = (item.name || '').replace(/'/g, "\\'");

      return `
        <article class="community-card reveal visible" style="border:1px solid var(--color-border);background:var(--color-surface);border-radius:24px;overflow:hidden;box-shadow:var(--shadow-sm);transition:all var(--transition-base);display:flex;flex-direction:column;">
          <div style="position:relative;height:200px;overflow:hidden;background:var(--color-surface-2);">
            <img src="${cover}" 
                 onerror="this.onerror=null; this.src='${fallbackImg}';" 
                 alt="${item.name}" 
                 style="width:100%;height:100%;object-fit:cover;display:block;transition:transform 0.4s ease;">
            
            <div style="position:absolute;top:12px;left:12px;display:flex;gap:6px;z-index:2;">
              <span class="badge" style="background:rgba(239,68,68,0.9);color:#fff;font-size:12px;border-radius:9999px;padding:4px 12px;font-weight:600;backdrop-filter:blur(4px);">
                ❤️ Yêu thích
              </span>
            </div>

            <!-- Heart toggle button -->
            <button onclick="removeFavoriteInTrips(event, ${item.id}, '${escapedName}')" 
                    title="Xóa khỏi danh sách yêu thích"
                    style="position:absolute;top:12px;right:12px;background:rgba(255,255,255,0.92);border:none;border-radius:50%;width:34px;height:34px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:15px;box-shadow:0 2px 6px rgba(0,0,0,0.18);z-index:2;transition:transform 0.15s ease;">
              ❤️
            </button>
          </div>

          <div style="padding:var(--space-6);display:flex;flex-direction:column;flex:1;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;">
              <h3 style="font-size:19px;font-weight:700;color:var(--color-text-primary);margin:0;line-height:1.35;word-break:break-word;">
                ${item.name}
              </h3>
            </div>
            
            <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 12px;display:flex;align-items:center;gap:6px;">
              <span>📍 ${item.location || (item.region ? (item.region.startsWith('Miền') ? item.region : 'Miền ' + item.region) : 'Việt Nam')}</span>
            </p>

            <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 16px;line-height:1.55;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;flex:1;">
              ${item.description || item.overview || 'Điểm đến du lịch hấp dẫn với nhiều trải nghiệm phong phú.'}
            </p>

            <!-- Dual Action Buttons: Tự lên lịch trình OR Lên lịch trình với AI -->
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:auto;padding-top:14px;border-top:1px solid var(--color-border);">
              <div style="display:flex;gap:8px;">
                <a href="/planner.html?destination=${encodeURIComponent(item.name)}&mode=manual" 
                   class="btn btn-secondary btn-sm" 
                   style="flex:1;border-radius:12px;text-align:center;justify-content:center;font-size:12.5px;font-weight:600;padding:8px 10px;">
                  📝 Tự lên lịch trình
                </a>
                <a href="/planner.html?destination=${encodeURIComponent(item.name)}&mode=ai" 
                   class="btn btn-primary btn-sm" 
                   style="flex:1;border-radius:12px;text-align:center;justify-content:center;font-size:12.5px;font-weight:600;padding:8px 10px;background:linear-gradient(135deg, #0d9488 0%, #0284c7 100%);">
                  ✨ Lên lịch trình với AI
                </a>
              </div>
              <div style="text-align:center;padding-top:2px;">
                <a href="/destination-detail.html?id=${item.id}" style="font-size:12px;color:var(--color-primary);font-weight:600;text-decoration:none;">
                  Xem giới thiệu chi tiết ${item.name} &rarr;
                </a>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // Remove favorite directly from trips page
  window.removeFavoriteInTrips = async function (e, destId, name) {
    e.stopPropagation();
    try {
      await API.favorites.toggle(destId);
      allFavorites = allFavorites.filter(f => f.id !== destId);
      updateBadgeCounts();
      renderFavorites();
      window.toast?.info ? window.toast.info(`Đã xóa ${name} khỏi danh sách yêu thích`) : null;
    } catch (err) {
      window.toast?.error ? window.toast.error('Không thể xóa khỏi yêu thích: ' + err.message) : null;
    }
  };

  // Duplicate Trip Action
  window.duplicateTrip = async function (id) {
    try {
      await API.trips.duplicate(id);
      window.toast.success('Đã nhân bản chuyến đi thành công!');
      loadData();
    } catch (err) {
      window.toast.error('Lỗi nhân bản: ' + err.message);
    }
  };

  // Delete Trip Action
  window.deleteTrip = async function (id) {
    if (!confirm('Bạn có chắc chắn muốn xóa chuyến đi này không? Thao tác không thể hoàn tác.')) {
      return;
    }
    try {
      await API.trips.delete(id);
      window.toast.success('Đã xóa chuyến đi thành công');
      loadData();
    } catch (err) {
      window.toast.error('Lỗi khi xóa chuyến đi: ' + err.message);
    }
  };

  // Filter Chips Listeners
  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentStatus = chip.dataset.status;
      applyFiltersAndRender();
    });
  });

  // Search Input Listener
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      applyFiltersAndRender();
    });
  }

  // Initialize
  loadData();
});
