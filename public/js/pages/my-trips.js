/**
 * AI TravelMate - My Trips Management Script
 * Supports All, Upcoming, Planning, Completed and Favorite Destinations Tabs
 * Dual Planner CTA: "Tự lên lịch trình" & "Lên lịch trình với AI" for Planning & Favorites
 */

document.addEventListener('DOMContentLoaded', async () => {
  let allTrips = [];
  let allFavorites = [];
  const searchable = text => String(text ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd').trim();
  let currentStatus = 'all';
  let searchQuery = '';

  const gridEl = document.getElementById('my-trips-grid');
  const emptyEl = document.getElementById('my-trips-empty');
  const searchInput = document.getElementById('my-trips-search');
  const filterChips = document.querySelectorAll('#trips-status-filters .chip');

  const fallbackImg = window.ImageHandler?.PLACEHOLDER_SVG ||
    'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#E2E8F0"/><text x="320" y="190" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#64748B">Chưa có ảnh xác minh</text></svg>');

  const escapeText = value => String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);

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
      const [trips, favs] = await Promise.allSettled([API.trips.list(), API.favorites.list()]);
      const alert = document.getElementById('journeys-alert');
      alert.replaceChildren();
      alert.hidden = trips.status === 'fulfilled' && favs.status === 'fulfilled';
      if (!alert.hidden) {
        const retry = document.createElement('button');
        retry.className = 'btn btn-secondary';
        retry.textContent = 'Thử lại';
        retry.addEventListener('click', loadData);
        alert.append('Chưa tải được ' + (trips.status === 'rejected' ? 'chuyến đi' : 'điểm yêu thích') + '. ', retry);
      }
      const tripsRes = trips.value ?? allTrips;
      const favsRes = favs.value ?? allFavorites;
      allTrips = Array.isArray(tripsRes) ? tripsRes : (tripsRes?.data || []);
      allFavorites = Array.isArray(favsRes) ? favsRes : (favsRes?.data || []);

      updateBadgeCounts();
      applyFiltersAndRender();
    } catch (err) {
      console.error('Error loading my-trips data:', err);
      gridEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--color-error);">Lỗi tải chuyến đi: ${escapeText(err.message)}</div>`;
    }
  }

  // Update counts on filter tabs
  function updateBadgeCounts() {
    const ongoing = allTrips.filter(t => t.status === 'ongoing').length;
    document.getElementById('count-ongoing').textContent = ongoing;
    document.querySelector('[data-status="ongoing"]').hidden = !ongoing && currentStatus !== 'ongoing';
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
    filterChips.forEach(chip => chip.setAttribute('aria-pressed', String(chip.dataset.status === currentStatus)));
    if (currentStatus === 'favorite') {
      renderFavorites();
      return;
    }

    let filtered = [...allTrips];

    if (currentStatus !== 'all') {
      filtered = filtered.filter(t => t.status === currentStatus);
    }

    if (searchQuery.trim()) {
      const q = searchable(searchQuery);
      filtered = filtered.filter(t =>
        (t.title && searchable(t.title).includes(q)) ||
        (t.destination && searchable(t.destination).includes(q))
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
      const create = emptyEl.querySelector('a');
      if (create) {
        create.href = '/planner.html?new=1';
        create.textContent = 'Tạo chuyến đi mới';
      }
      if (emptyTitle) emptyTitle.textContent = currentStatus === 'planning' ? 'Chưa có chuyến đi đang lên kế hoạch' : 'Chưa có chuyến đi nào';
      if (emptyDesc) emptyDesc.textContent = currentStatus === 'planning'
        ? 'Hãy thêm điểm đến từ trang Khám phá hoặc tạo lịch trình mới để bắt đầu.'
        : 'Bắt đầu lên kế hoạch cho kỳ nghỉ sắp tới của bạn cùng sự trợ giúp từ AI.';
      return;
    }

    gridEl.style.display = 'grid';
    emptyEl.style.display = 'none';

    const statusBadgeMap = {
      ongoing: '<span class="badge badge-primary">Đang diễn ra</span>',
      upcoming: '<span class="badge badge-primary">Sắp khởi hành</span>',
      planning: '<span class="badge badge-accent" style="background:#f59e0b;color:#fff;">Đang lên kế hoạch</span>',
      completed: '<span class="badge badge-success">Đã hoàn thành</span>'
    };

    gridEl.innerHTML = list.map(t => {
      const duration = t.duration || t.days?.length;
      const spent = t.actualSpent !== undefined ? t.actualSpent : (t.expenses || []).reduce((s, e) => s + (e.amount || 0), 0);
      const first = t.destinations?.[0]?.name || t.destination?.split(' → ')[0];
      const cover = escapeText(t.coverImage?.startsWith('/uploads/') ? t.coverImage : window.journeyCover(first, t.coverImage || '/images/2027/road-sm.webp'));
      const estimated = (t.days || []).flatMap(day => day.activities || [])
        .filter(activity => !activity.costUnknown && (activity.estimatedCost ?? activity.estimated_cost_vnd) != null)
        .map(activity => Number(activity.estimatedCost ?? activity.estimated_cost_vnd));

      const isPlanning = !t.status || t.status === 'planning';
      const isUpcoming = t.status === 'upcoming' || t.status === 'ongoing';
      const isCompleted = t.status === 'completed';

      const primaryHref = isCompleted ? `/trip-detail.html?id=${t.id}&view=1` : `/trip-detail.html?id=${t.id}`;
      const primaryLabel = isPlanning ? 'Tiếp tục chỉnh sửa' : (isCompleted ? 'Xem lại' : 'Xem & Chỉnh sửa');

      const lifecycleBtn = isPlanning
        ? `<button class="btn btn-primary btn-sm" data-trip-action="start" onclick="startTripFromList(${t.id})" style="border-radius:12px;">Bắt đầu</button>`
        : (isUpcoming
          ? `<button class="btn btn-primary btn-sm" data-trip-action="complete" onclick="completeTripFromList(${t.id})" style="border-radius:12px;">Hoàn tất chuyến đi</button>`
          : `<button class="btn btn-primary btn-sm" data-trip-action="share" onclick="openShareTripModal(${t.id})" style="border-radius:12px;"><i class="fa-solid fa-share-nodes" aria-hidden="true"></i> Chia sẻ</button>`);

      const actionsHtml = `
        <div style="display:flex;gap:8px;margin-top:auto;padding-top:12px;border-top:1px solid var(--color-border);flex-wrap:wrap;">
          <a href="${primaryHref}" class="btn btn-secondary btn-sm" style="flex:1;border-radius:12px;text-align:center;justify-content:center;">
            ${primaryLabel}
          </a>
          ${lifecycleBtn}
          <button class="btn btn-secondary btn-sm" onclick="duplicateTrip(${t.id})" style="border-radius:12px;">Sao chép</button>
          <button class="btn btn-ghost btn-sm" onclick="deleteTrip(${t.id})" style="color:var(--color-error);border-radius:12px;">Xóa</button>
        </div>
      `;

      return `
        <article class="community-card reveal visible" style="border:1px solid var(--color-border);background:var(--color-surface);border-radius:24px;overflow:hidden;box-shadow:var(--shadow-sm);transition:all var(--transition-base);display:flex;flex-direction:column;">
          <div style="position:relative;height:200px;overflow:hidden;background:var(--color-surface-2);">
            <img src="${cover}" width="480" height="230" loading="lazy"
                 onerror="this.onerror=null; this.src='${fallbackImg}';"
                 alt="${escapeText(t.title)}"
                 style="width:100%;height:100%;object-fit:cover;display:block;transition:transform 0.4s ease;">
            <div style="position:absolute;top:12px;left:12px;display:flex;gap:6px;z-index:2;">
              ${statusBadgeMap[t.status] || '<span class="badge" style="background:#f59e0b;color:#fff;">Đang lên kế hoạch</span>'}
              <span class="badge" style="background:rgba(23,43,54,0.75);color:#fff;font-size:11px;border-radius:9999px;padding:4px 10px;backdrop-filter:blur(4px);">
                ${t.isPublic ? '<i class="fa-solid fa-globe" aria-hidden="true"></i> Công khai' : '<i class="fa-solid fa-lock" aria-hidden="true"></i> Riêng tư'}
              </span>
            </div>
          </div>

          <div style="padding:var(--space-6);display:flex;flex-direction:column;flex:1;">
            <h3 style="font-size:18px;font-weight:700;color:var(--color-text-primary);margin:0 0 8px;line-height:1.35;word-break:break-word;">
              ${escapeText(t.title)}
            </h3>

            <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 14px;word-break:break-word;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${escapeText(t.destination || 'Chưa đặt')}</span>
              <span>•</span>
              <span><i class="fa-regular fa-calendar-days" aria-hidden="true"></i> ${t.startDate ? window.formatDateVN(t.startDate) : 'Chưa xác định ngày'}</span>
              ${duration ? `<span>(${duration} ngày)</span>` : ''}
            </p>

            <div style="background:var(--color-surface-2);border-radius:16px;padding:12px 16px;margin-bottom:16px;font-size:13px;display:flex;justify-content:space-between;gap:8px;">
              <div>
                <span style="color:var(--color-text-tertiary);font-size:11px;display:block;margin-bottom:2px;">Dự toán:</span>
                <div style="font-weight:700;color:var(--color-text-primary);font-size:14px;">${estimated.length ? window.formatVND(estimated.reduce((sum, cost) => sum + cost, 0)) : 'Chưa nhập'}</div>
              </div>
              <div style="text-align:right;">
                <span style="color:var(--color-text-tertiary);font-size:11px;display:block;margin-bottom:2px;">Đã chi thực tế:</span>
                <div style="font-weight:700;color:var(--color-primary);font-size:14px;">${window.formatVND ? window.formatVND(spent) : (spent.toLocaleString('vi-VN') + ' đ')}</div>
              </div>
            </div>

            ${Number(t.totalBudget) > 0 ? `
              <div class="trip-spending">
                <label>Đã chi ${window.formatVND(spent)} / ${window.formatVND(t.totalBudget)}
                  <progress max="${Number(t.totalBudget)}" value="${Number(spent)}"></progress>
                </label>
              </div>` : ''}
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
      const q = searchable(searchQuery);
      list = list.filter(f =>
        (f.name && searchable(f.name).includes(q)) ||
        (f.location && searchable(f.location).includes(q)) ||
        (f.region && searchable(f.region).includes(q))
      );
    }

    if (list.length === 0) {
      gridEl.style.display = 'none';
      emptyEl.style.display = 'block';
      const emptyTitle = emptyEl.querySelector('h3');
      const emptyDesc = emptyEl.querySelector('p');
      const emptyBtn = emptyEl.querySelector('a');
      if (emptyTitle) emptyTitle.textContent = 'Chưa có điểm đến yêu thích nào';
      if (emptyDesc) emptyDesc.textContent = 'Bạn chưa lưu điểm đến nào vào danh sách yêu thích. Hãy nhấn biểu tượng trái tim ở trang Khám phá hoặc Chi tiết tỉnh thành để thêm vào đây!';
      if (emptyBtn) {
        emptyBtn.textContent = 'Khám phá 34 Tỉnh Thành ngay';
        emptyBtn.href = '/explore.html';
      }
      return;
    }

    gridEl.style.display = 'grid';
    emptyEl.style.display = 'none';

    gridEl.innerHTML = list.map(item => {
      const cover = escapeText(window.journeyCover(item.name, item.imageUrl || item.banner_url || fallbackImg));

      return `
        <article class="community-card reveal visible" style="border:1px solid var(--color-border);background:var(--color-surface);border-radius:24px;overflow:hidden;box-shadow:var(--shadow-sm);transition:all var(--transition-base);display:flex;flex-direction:column;">
          <div style="position:relative;height:200px;overflow:hidden;background:var(--color-surface-2);">
            <img src="${cover}" width="480" height="230" loading="lazy"
                 onerror="this.onerror=null; this.src='${fallbackImg}';"
                 alt="${escapeText(item.name)}"
                 style="width:100%;height:100%;object-fit:cover;display:block;transition:transform 0.4s ease;">

            <div style="position:absolute;top:12px;left:12px;display:flex;gap:6px;z-index:2;">
              <span class="badge" style="background:rgba(239,68,68,0.9);color:#fff;font-size:12px;border-radius:9999px;padding:4px 12px;font-weight:600;backdrop-filter:blur(4px);">
                <i class="fa-solid fa-heart" aria-hidden="true"></i> Yêu thích
              </span>
            </div>

            <!-- Heart toggle button -->
            <button onclick="removeFavoriteInTrips(event, ${item.id}, this.dataset.name)" data-name="${escapeText(item.name)}"
                    title="Xóa khỏi danh sách yêu thích"
                    aria-label="Xóa khỏi danh sách yêu thích"
                    style="position:absolute;top:12px;right:12px;background:rgba(255,255,255,0.92);color:#ef4444;border:none;border-radius:50%;width:34px;height:34px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:15px;box-shadow:0 2px 6px rgba(0,0,0,0.18);z-index:2;transition:transform 0.15s ease;">
              <i class="fa-solid fa-heart" aria-hidden="true"></i>
            </button>
          </div>

          <div style="padding:var(--space-6);display:flex;flex-direction:column;flex:1;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;">
              <h3 style="font-size:19px;font-weight:700;color:var(--color-text-primary);margin:0;line-height:1.35;word-break:break-word;">
                ${escapeText(item.name)}
              </h3>
            </div>

            <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 12px;display:flex;align-items:center;gap:6px;">
              <span><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${escapeText(item.location || (item.region ? (item.region.startsWith('Miền') ? item.region : 'Miền ' + item.region) : 'Việt Nam'))}</span>
            </p>

            <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 16px;line-height:1.55;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;flex:1;">
              ${escapeText(item.description || item.overview || 'Điểm đến du lịch hấp dẫn với nhiều trải nghiệm phong phú.')}
            </p>

            <!-- Dual Action Buttons: Tự lên lịch trình OR Lên lịch trình với AI -->
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:auto;padding-top:14px;border-top:1px solid var(--color-border);">
              <div style="display:flex;gap:8px;">
                <a href="/planner.html?destination=${encodeURIComponent(item.name)}&mode=manual"
                   class="btn btn-secondary btn-sm"
                   style="flex:1;border-radius:12px;text-align:center;justify-content:center;font-size:12.5px;font-weight:600;padding:8px 10px;">
                  <i class="fa-regular fa-pen-to-square" aria-hidden="true"></i> Tự lên lịch trình
                </a>
                <a href="/planner.html?destination=${encodeURIComponent(item.name)}&mode=ai"
                   class="btn btn-primary btn-sm"
                   style="flex:1;border-radius:12px;text-align:center;justify-content:center;font-size:12.5px;font-weight:600;padding:8px 10px;background:linear-gradient(135deg, #0d9488 0%, #0284c7 100%);">
                  <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> Lên lịch trình với AI
                </a>
              </div>
              <div style="text-align:center;padding-top:2px;">
                <a href="/destination-detail.html?id=${item.id}" style="font-size:12px;color:var(--color-primary);font-weight:600;text-decoration:none;">
                  Xem giới thiệu chi tiết ${escapeText(item.name)} &rarr;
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

  // Start Trip (planning -> upcoming)
  window.startTripFromList = async function (id) {
    try {
      const res = await API.trips.update(id, { status: 'upcoming' });
      if (res?.success === false) throw new Error(res.error || 'Không thể bắt đầu chuyến đi.');
      window.toast?.success?.('Chuyến đi đã chuyển sang “Sắp khởi hành”!');
      await loadData();
    } catch (err) {
      window.toast?.error?.('Lỗi cập nhật trạng thái: ' + (err?.message || err));
    }
  };

  // Complete Trip (upcoming -> completed)
  window.completeTripFromList = async function (id) {
    const confirmed = await window.appConfirm(
      'Xác nhận đánh dấu chuyến đi này là “Đã hoàn thành”? Sau khi hoàn thành bạn có thể chia sẻ lên Cộng đồng.',
      { title: 'Hoàn tất chuyến đi', confirmText: 'Hoàn tất chuyến đi' }
    );
    if (!confirmed) return;
    try {
      const res = await API.trips.update(id, { status: 'completed' });
      if (res?.success === false) throw new Error(res.error || 'Không thể hoàn tất chuyến đi.');
      window.toast?.success?.('Đã hoàn tất chuyến đi! Bạn có thể chia sẻ lên Cộng đồng.');
      await loadData();
    } catch (err) {
      window.toast?.error?.('Lỗi cập nhật trạng thái: ' + (err?.message || err));
    }
  };

  // Share Completed Trip to Community Modal
  let sharingTrip = null;
  let sharePhotoDataUrl = null;
  const shareModal = document.getElementById('my-trips-share-modal');
  const shareForm = document.getElementById('my-trips-share-form');
  const shareTitleInput = document.getElementById('my-trips-share-title');
  const shareCategorySelect = document.getElementById('my-trips-share-category');
  const shareContentInput = document.getElementById('my-trips-share-content');
  const shareMetaEl = document.getElementById('my-trips-share-meta');
  const sharePhotoInput = document.getElementById('my-trips-share-photo');
  const sharePhotoStatusEl = document.getElementById('my-trips-share-photo-status');
  const shareFeedbackEl = document.getElementById('my-trips-share-feedback');
  const shareSubmitBtn = document.getElementById('my-trips-share-submit');

  function inferTripCategory(trip) {
    const raw = [
      ...(Array.isArray(trip?.interests) ? trip.interests : []),
      trip?.travelStyle || ''
    ].join(' ').toLowerCase();
    if (/biển|đảo|sea/.test(raw)) return 'SEA';
    if (/núi|cao nguyên|trek|mou/.test(raw)) return 'MOU';
    if (/sinh thái|thiên nhiên|eco/.test(raw)) return 'ECO';
    if (/ẩm thực|chợ đêm|đô thị|urb/.test(raw)) return 'URB';
    if (/sông nước|miền quê|riv/.test(raw)) return 'RIV';
    if (/tâm linh|chùa|đền|spi/.test(raw)) return 'SPI';
    if (/làng nghề|thủ công|cra/.test(raw)) return 'CRA';
    return 'HER';
  }

  function buildTripDaySummary(trip) {
    const lines = [];
    const dur = trip?.duration || trip?.days?.length || 1;
    lines.push(`Hành trình: ${trip?.destination || trip?.title || 'Chuyến đi'} (${dur} ngày)`);
    lines.push('');
    for (const day of (trip?.days || [])) {
      const stops = (day.activities || [])
        .filter(a => !['food', 'an_uong', 'dining', 'restaurant', 'meal'].includes(String(a.type || '').toLowerCase()))
        .map(a => a.title || a.place)
        .filter(Boolean);
      lines.push(`Ngày ${day.day}: ${stops.length ? stops.join(' → ') : 'Tham quan & nghỉ ngơi tự do'}`);
    }
    lines.push('');
    lines.push('Cảm nhận & kinh nghiệm nổi bật của chuyến đi:');
    return lines.join('\n').trim();
  }

  window.openShareTripModal = async function (id) {
    if (!shareModal) return;
    sharePhotoDataUrl = null;
    if (sharePhotoInput) sharePhotoInput.value = '';
    if (sharePhotoStatusEl) sharePhotoStatusEl.textContent = '';
    if (shareFeedbackEl) { shareFeedbackEl.textContent = ''; shareFeedbackEl.style.color = 'var(--color-text-secondary)'; }

    let trip = allTrips.find(t => Number(t.id) === Number(id)) || null;
    try {
      const detail = await API.request('/trips/' + id);
      if (detail?.data) trip = detail.data;
    } catch { /* fallback to list summary */ }
    if (!trip) return;

    sharingTrip = trip;
    const dur = trip.duration || trip.days?.length || 1;
    if (shareMetaEl) shareMetaEl.textContent = `${trip.destination || ''} · ${dur} ngày`;
    if (shareTitleInput) shareTitleInput.value = trip.title || `Trải nghiệm ${trip.destination || 'chuyến đi'}`;
    if (shareCategorySelect) shareCategorySelect.value = inferTripCategory(trip);
    if (shareContentInput) shareContentInput.value = buildTripDaySummary(trip);
    shareModal.showModal?.();
  };

  document.getElementById('my-trips-share-close')?.addEventListener('click', () => shareModal?.close?.());
  document.getElementById('my-trips-share-cancel')?.addEventListener('click', () => shareModal?.close?.());
  sharePhotoInput?.addEventListener('change', () => {
    const file = sharePhotoInput.files?.[0];
    if (!file) {
      sharePhotoDataUrl = null;
      if (sharePhotoStatusEl) sharePhotoStatusEl.textContent = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      sharePhotoDataUrl = null;
      if (sharePhotoStatusEl) sharePhotoStatusEl.textContent = 'Ảnh tối đa 5 MB.';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      sharePhotoDataUrl = String(reader.result || '');
      if (sharePhotoStatusEl) sharePhotoStatusEl.textContent = `Đã chọn ảnh: ${file.name}`;
    };
    reader.readAsDataURL(file);
  });

  shareForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!sharingTrip) return;
    const titleVal = shareTitleInput?.value?.trim() || '';
    const categoryVal = shareCategorySelect?.value || 'HER';
    const contentVal = shareContentInput?.value?.trim() || '';
    if (!titleVal || contentVal.length < 10) {
      if (shareFeedbackEl) {
        shareFeedbackEl.textContent = 'Vui lòng nhập tiêu đề và nội dung chia sẻ (tối thiểu 10 ký tự).';
        shareFeedbackEl.style.color = 'var(--color-error)';
      }
      return;
    }
    if (shareSubmitBtn) shareSubmitBtn.disabled = true;
    if (shareFeedbackEl) {
      shareFeedbackEl.textContent = 'Đang đăng bài chia sẻ lên Cộng đồng…';
      shareFeedbackEl.style.color = 'var(--color-text-secondary)';
    }
    try {
      let imageUrlToPost = sharingTrip.coverImage || undefined;
      if (sharePhotoDataUrl) {
        const up = await API.upload.image(sharePhotoDataUrl);
        if (up?.success && up?.url) imageUrlToPost = up.url;
      }
      if (!sharingTrip.isPublic) {
        try {
          await API.trips.share(sharingTrip.id, true, sharingTrip.version);
        } catch {
          await API.trips.update(sharingTrip.id, { isPublic: true });
        }
      }
      const created = await API.community.create({
        postType: 'trip',
        tripId: sharingTrip.id,
        title: titleVal,
        category: categoryVal,
        content: contentVal,
        imageUrl: imageUrlToPost
      });
      if (!created?.success) throw new Error(created?.error || 'Không thể đăng bài chia sẻ.');
      shareModal?.close?.();
      window.toast?.success?.('Đã chia sẻ chuyến đi lên Cộng đồng thành công!');
      await loadData();
    } catch (err) {
      if (shareFeedbackEl) {
        shareFeedbackEl.textContent = err?.message || 'Chưa chia sẻ được chuyến đi.';
        shareFeedbackEl.style.color = 'var(--color-error)';
      }
    } finally {
      if (shareSubmitBtn) shareSubmitBtn.disabled = false;
    }
  });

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
    if (!(await window.appConfirm('Bạn có chắc chắn muốn xóa chuyến đi này không? Thao tác không thể hoàn tác.', { title: 'Xóa chuyến đi', confirmText: 'Xóa chuyến đi', danger: true }))) {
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
      urlParams.set('tab', currentStatus);
      history.replaceState(history.state, '', location.pathname + '?' + urlParams);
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
