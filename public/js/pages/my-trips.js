/**
 * AI TravelMate - My Trips Management Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  let allTrips = [];
  let currentStatus = 'all';
  let searchQuery = '';

  const gridEl = document.getElementById('my-trips-grid');
  const emptyEl = document.getElementById('my-trips-empty');
  const searchInput = document.getElementById('my-trips-search');
  const filterChips = document.querySelectorAll('#trips-status-filters .chip');

  // 1. Load Trips
  async function loadTrips() {
    try {
      allTrips = await API.trips.list();
      applyFiltersAndRender();
    } catch (err) {
      gridEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--color-error);">Lỗi tải chuyến đi: ${err.message}</div>`;
    }
  }

  // 2. Filter & Render
  function applyFiltersAndRender() {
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

  function renderTrips(list) {
    if (list.length === 0) {
      gridEl.style.display = 'none';
      emptyEl.style.display = 'block';
      return;
    }

    gridEl.style.display = 'grid';
    emptyEl.style.display = 'none';

    const statusBadgeMap = {
      upcoming: '<span class="badge badge-primary">Sắp khởi hành</span>',
      planning: '<span class="badge badge-accent">Đang lên kế hoạch</span>',
      completed: '<span class="badge badge-success">Đã hoàn thành</span>'
    };

    gridEl.innerHTML = list.map(t => {
      const duration = t.duration || (t.days ? t.days.length : 3);
      const spent = (t.expenses || []).reduce((s, e) => s + (e.amount || 0), 0);

      return `
        <article class="community-card reveal visible" style="border:1px solid var(--color-border);background:var(--color-surface);border-radius:26px;overflow:hidden;box-shadow:var(--shadow-sm);transition:all var(--transition-base);display:flex;flex-direction:column;">
          <div style="position:relative;height:200px;overflow:hidden;border-top-left-radius:26px;border-top-right-radius:26px;">
            <img src="${t.coverImage || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80'}" alt="${t.title}" style="width:100%;height:100%;object-fit:cover;">
            <div style="position:absolute;top:12px;left:12px;display:flex;gap:6px;">
              ${statusBadgeMap[t.status] || '<span class="badge">Lên kế hoạch</span>'}
              <span class="badge" style="background:rgba(23,43,54,0.75);color:#fff;font-size:11px;border-radius:9999px;padding:4px 10px;">
                ${t.isPublic ? '🌐 Công khai' : '🔒 Riêng tư'}
              </span>
            </div>
          </div>

          <div style="padding:var(--space-6);display:flex;flex-direction:column;flex:1;">
            <h3 style="font-size:18px;font-weight:700;color:var(--color-text-primary);margin:0 0 6px;line-height:1.3;word-break:break-word;">
              ${t.title}
            </h3>
            
            <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 12px;word-break:break-word;">
              📍 ${t.destination} • 📅 ${window.formatDateVN(t.startDate)} (${duration} ngày)
            </p>

            <div style="background:var(--color-surface-2);border-radius:18px;padding:12px 16px;margin-bottom:16px;font-size:13px;display:flex;justify-content:space-between;gap:8px;">
              <div>
                <span style="color:var(--color-text-tertiary);font-size:11px;">Dự toán:</span>
                <div style="font-weight:700;color:var(--color-text-primary);">${window.formatVND(t.totalBudget)}</div>
              </div>
              <div style="text-align:right;">
                <span style="color:var(--color-text-tertiary);font-size:11px;">Đã chi thực tế:</span>
                <div style="font-weight:700;color:var(--color-primary);">${window.formatVND(spent)}</div>
              </div>
            </div>

            <!-- Actions Row -->
            <div style="display:flex;gap:8px;margin-top:auto;padding-top:12px;border-top:1px solid var(--color-border);flex-wrap:wrap;">
              <a href="/trip-detail.html?id=${t.id}" class="btn btn-primary btn-sm" style="flex:1;border-radius:14px;">
                Xem & Chỉnh sửa
              </a>
              <button class="btn btn-secondary btn-sm" onclick="duplicateTrip(${t.id})" title="Nhân bản chuyến đi" style="border-radius:14px;">
                Sao chép
              </button>
              <button class="btn btn-ghost btn-sm" onclick="deleteTrip(${t.id})" style="color:var(--color-error);border-radius:14px;" title="Xóa chuyến đi">
                Xóa
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // Duplicate Trip Action
  window.duplicateTrip = async function (id) {
    try {
      const res = await API.trips.duplicate(id);
      window.toast.success('Đã nhân bản chuyến đi thành công!');
      loadTrips();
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
      loadTrips();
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
  loadTrips();
});
