/**
 * Travel Trip - Home Page Script
 * Search Autocomplete, Destination Grid, Real Community Trips & Real News Articles
 */

document.addEventListener('DOMContentLoaded', async () => {
  // ── Helper: Loại bỏ dấu tiếng Việt để tìm kiếm thông minh ──
  function removeVietnameseTones(str) {
    if (!str) return '';
    str = str.toLowerCase();
    str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a');
    str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e');
    str = str.replace(/ì|í|ị|ỉ|ĩ/g, 'i');
    str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o');
    str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u');
    str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y');
    str = str.replace(/đ/g, 'd');
    str = str.replace(/\u0300|\u0301|\u0303|\u0309|\u0323/g, '');
    str = str.replace(/\u02C6|\u0306|\u031B/g, '');
    return str.trim();
  }

  // ── 1. Setup quick trip dates ──
  const startDateInput = document.getElementById('quick-start-date');
  const endDateInput = document.getElementById('quick-end-date');

  const todayStr = new Date().toISOString().split('T')[0];
  if (startDateInput) {
    startDateInput.min = todayStr;
  }
  if (endDateInput) {
    endDateInput.min = todayStr;
  }

  if (startDateInput && endDateInput) {
    startDateInput.addEventListener('change', () => {
      if (startDateInput.value) {
        endDateInput.min = startDateInput.value;
        if (endDateInput.value && new Date(endDateInput.value) < new Date(startDateInput.value)) {
          endDateInput.value = startDateInput.value;
        }
      }
    });
  }

  // ── 2. Autocomplete Điểm đến Việt Nam (dùng chung API danh mục 34 tỉnh/thành + địa điểm) ──
  const destInput = document.getElementById('quick-destination');
  const destDropdown = document.getElementById('dest-autocomplete-dropdown');
  let homeSuggestSeq = 0;
  let homeSuggestTimer = null;

  function escHome(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  async function renderSuggestions(query) {
    if (!destDropdown) return;
    const raw = String(query || '').trim();
    const cleanQuery = removeVietnameseTones(raw);

    if (!cleanQuery) {
      destDropdown.classList.remove('show');
      destDropdown.innerHTML = '';
      return;
    }

    const seq = ++homeSuggestSeq;
    try {
      const [destRes, placeRes] = await Promise.all([
        API.request(`/destinations?search=${encodeURIComponent(raw)}`),
        API.request(`/places/search?q=${encodeURIComponent(raw)}&scope=all&limit=6`)
      ]);
      if (seq !== homeSuggestSeq) return;

      const items = [];
      const seen = new Set();
      if (destRes?.scope?.isFormerOnly) {
        items.push({
          name: destRes.scope.formerProvince,
          subtitle: destRes.scope.note,
          icon: '<i class="fa-regular fa-map" aria-hidden="true"></i>',
          badge: destRes.scope.currentName
        });
        seen.add(removeVietnameseTones(destRes.scope.formerProvince));
      }
      for (const d of (destRes?.data || []).slice(0, 4)) {
        const key = removeVietnameseTones(d.name);
        if (seen.has(key)) continue;
        seen.add(key);
        items.push({
          name: d.name,
          subtitle: d.matchNote || `${d.official_name || d.name} • Miền ${d.region || 'Việt Nam'}`,
          icon: '<i class="fa-regular fa-map" aria-hidden="true"></i>',
          badge: d.admin_code ? `Mã ${d.admin_code}` : null
        });
      }
      for (const p of (placeRes?.data || []).slice(0, 6)) {
        const key = `${removeVietnameseTones(p.name)}:${p.destination_id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        items.push({
          name: p.name,
          subtitle: p.former_area_note || `${p.official_name || p.destination_name}`,
          icon: '<i class="fa-solid fa-location-dot" aria-hidden="true"></i>',
          badge: p.destination_name
        });
      }

      if (items.length === 0) {
        destDropdown.innerHTML = `
          <div style="padding:14px 18px; text-align:center; color:var(--color-text-tertiary); font-size:13px;">
            <i class="fa-regular fa-compass" aria-hidden="true"></i> Không tìm thấy địa danh phù hợp với “${escHome(raw)}”.
          </div>
        `;
        destDropdown.classList.add('show');
        return;
      }

      destDropdown.innerHTML = items.slice(0, 8).map((item, idx) => `
        <div class="autocomplete-item" data-index="${idx}" data-name="${escHome(item.name)}">
          <div class="autocomplete-item-icon">${item.icon || '<i class="fa-solid fa-location-dot" aria-hidden="true"></i>'}</div>
          <div class="autocomplete-item-info">
            <div class="autocomplete-item-title">${escHome(item.name)}</div>
            <div class="autocomplete-item-subtitle">${escHome(item.subtitle)}</div>
          </div>
          ${item.badge ? `<span class="autocomplete-item-badge">${escHome(item.badge)}</span>` : ''}
        </div>
      `).join('');

      destDropdown.classList.add('show');
      destDropdown.querySelectorAll('.autocomplete-item').forEach(el => {
        el.addEventListener('click', () => {
          if (destInput) destInput.value = el.dataset.name;
          destDropdown.classList.remove('show');
        });
      });
    } catch {
      if (seq !== homeSuggestSeq) return;
      destDropdown.innerHTML = `
        <div style="padding:14px 18px; text-align:center; color:#b91c1c; font-size:13px;">
          <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Dịch vụ tìm kiếm địa điểm đang gặp sự cố. Vui lòng thử lại.
        </div>
      `;
      destDropdown.classList.add('show');
    }
  }

  if (destInput && destDropdown) {
    destInput.addEventListener('input', () => {
      clearTimeout(homeSuggestTimer);
      homeSuggestTimer = setTimeout(() => renderSuggestions(destInput.value), 180);
    });

    document.addEventListener('click', (e) => {
      if (!destInput.contains(e.target) && !destDropdown.contains(e.target)) {
        destDropdown.classList.remove('show');
      }
    });

    destInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        destDropdown.classList.remove('show');
      } else if (e.key === 'Enter') {
        const firstItem = destDropdown.querySelector('.autocomplete-item');
        if (firstItem && destDropdown.classList.contains('show')) {
          e.preventDefault();
          destInput.value = firstItem.dataset.name;
          destDropdown.classList.remove('show');
        }
      }
    });

    // Setup interactive click for destination chips
    document.querySelectorAll('.chip-dest-quick').forEach(chip => {
      chip.addEventListener('click', (e) => {
        e.preventDefault();
        const dest = chip.dataset.dest || chip.textContent.trim();
        if (destInput) {
          destInput.value = dest;
          if (destDropdown) destDropdown.classList.remove('show');
          destInput.focus();
        }
      });
    });
  }

  // ── 3. Thu thập dữ liệu form và xử lý 2 nút: Tự tạo & Nhờ AI ──
  function collectFormData() {
    const destination = (destInput ? destInput.value : '').trim();
    const startDate = startDateInput ? startDateInput.value : '';
    const endDate = endDateInput ? endDateInput.value : '';
    const travelersEl = document.getElementById('quick-travelers');
    const budgetEl = document.getElementById('quick-budget');

    const travelers = travelersEl && travelersEl.value ? parseInt(travelersEl.value, 10) : 2;
    const budget = budgetEl && budgetEl.value ? parseInt(budgetEl.value, 10) : 5000000;

    return { destination, startDate, endDate, travelers, budget };
  }

  function handlePlanAction(mode) {
    const data = collectFormData();
    if (!data.destination) {
      if (window.toast) {
        window.toast.error('Vui lòng nhập điểm đến bạn muốn khám phá để tạo lịch trình!', 'Chưa chọn điểm đến');
      } else {
        alert('Vui lòng nhập điểm đến bạn muốn khám phá để tạo lịch trình!');
      }
      if (destInput) destInput.focus();
      return;
    }

    if (data.startDate && data.endDate && new Date(data.endDate) < new Date(data.startDate)) {
      if (window.toast) {
        window.toast.error('Ngày kết thúc chuyến đi không thể trước ngày khởi hành.', 'Thời gian chưa hợp lệ');
      } else {
        alert('Ngày kết thúc chuyến đi không thể trước ngày khởi hành.');
      }
      return;
    }

    const draft = { ...data, mode };
    const targetUrl = mode === 'self'
      ? `/planner.html?mode=manual&destination=${encodeURIComponent(data.destination)}`
      : `/planner.html?mode=ai&destination=${encodeURIComponent(data.destination)}`;

    if (!API.auth.getCurrentUser() || !API.auth.getToken()) {
      window.location.href = `/login.html?redirect=${encodeURIComponent(targetUrl)}`;
      return;
    }
    sessionStorage.setItem('travelmate_quick_draft', JSON.stringify(draft));
    window.location.href = targetUrl;
  }

  const btnSelfPlan = document.getElementById('btn-self-plan');
  if (btnSelfPlan) {
    btnSelfPlan.addEventListener('click', (e) => {
      e.preventDefault();
      handlePlanAction('self');
    });
  }

  const btnAiPlan = document.getElementById('btn-ai-plan');
  if (btnAiPlan) {
    btnAiPlan.addEventListener('click', (e) => {
      e.preventDefault();
      handlePlanAction('ai');
    });
  }

  // ── 4. Render Top Destinations (Từ SQLite Database) ──
  const destGrid = document.getElementById('home-destinations-grid');
  let homeFavIds = new Set();

  window.toggleHomeFavorite = async (e, id, name) => {
    e.stopPropagation();
    const btn = e.currentTarget;
    const user = API.auth.getCurrentUser();
    if (!user) {
      if (window.AuthGuard && typeof window.AuthGuard.showLoginModal === 'function') {
        window.AuthGuard.showLoginModal('Vui lòng đăng nhập để lưu điểm đến vào danh sách yêu thích!');
      } else {
        window.toast?.warning ? window.toast.warning('Vui lòng đăng nhập để lưu điểm đến yêu thích') : alert('Vui lòng đăng nhập!');
      }
      return;
    }

    try {
      btn.style.transform = 'scale(1.25)';
      const res = await API.favorites.toggle(id);
      setTimeout(() => { btn.style.transform = 'scale(1)'; }, 180);

      const isFav = res.favorited ?? res.isFavorite;
      if (isFav) {
        homeFavIds.add(Number(id));
        btn.innerHTML = '<i class="fa-solid fa-heart" style="color:var(--color-error,#ef4444);" aria-hidden="true"></i>';
        btn.classList.add('active');
        btn.setAttribute('title', 'Bỏ lưu yêu thích');
        window.toast?.success 
          ? window.toast.success(`Đã thêm ${name || 'điểm đến'} vào danh sách yêu thích`) 
          : alert(`Đã thêm ${name || 'điểm đến'} vào danh sách yêu thích`);
      } else {
        homeFavIds.delete(Number(id));
        btn.innerHTML = '<i class="fa-regular fa-heart" style="color:#475569;" aria-hidden="true"></i>';
        btn.classList.remove('active');
        btn.setAttribute('title', 'Lưu vào danh sách yêu thích');
        window.toast?.info 
          ? window.toast.info(`Đã xóa ${name || 'điểm đến'} khỏi danh sách yêu thích`) 
          : null;
      }
    } catch (err) {
      console.error('Error toggling favorite in home:', err);
      window.toast?.error ? window.toast.error('Không thể cập nhật danh sách yêu thích') : null;
    }
  };

  if (destGrid) {
    try {
      const [destinations, favs] = await Promise.all([
        API.destinations.list(),
        (API.auth.getCurrentUser() && API.auth.getToken()) ? API.favorites.list().catch(() => []) : Promise.resolve([])
      ]);
      homeFavIds = new Set((favs || []).map(f => Number(f.id)));
      
      const sorted = [...destinations].sort((a, b) => (b.rating || 0) - (a.rating || 0));
      const top6 = sorted.slice(0, 6);

      const neutralSvg = window.ImageHandler?.PLACEHOLDER_SVG ||
        'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#E2E8F0"/><text x="320" y="190" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#64748B">Chưa có ảnh xác minh</text></svg>');
      destGrid.innerHTML = top6.map(d => {
        const rawImg = d.imageUrl || d.banner_url || '';
        const bgImg = rawImg && !/images\.unsplash\.com/i.test(rawImg) ? rawImg : neutralSvg;
        const formattedPrice = Number(d.priceFrom || d.price_from || 350000).toLocaleString('vi-VN');
        const primaryType = (d.tourism_types && d.tourism_types.length > 0) ? (d.tourism_types.find(t => t.priority === 1) || d.tourism_types[0]) : null;
        const badgeIconHtml = primaryType
          ? (window.TOURISM_TYPES_CONFIG?.renderIconHtml
            ? window.TOURISM_TYPES_CONFIG.renderIconHtml(primaryType)
            : `<i class="${({ SEA: 'fa-solid fa-umbrella-beach', MOU: 'fa-solid fa-mountain-sun', ECO: 'fa-solid fa-leaf', HER: 'fa-solid fa-landmark', RIV: 'fa-solid fa-ferry', URB: 'fa-solid fa-city', SPI: 'fa-solid fa-vihara', CRA: 'fa-solid fa-palette' }[String(primaryType.code || '').toUpperCase()] || 'fa-regular fa-compass')}" aria-hidden="true"></i>`)
          : '';
        const badgeLabel = primaryType ? `${badgeIconHtml} ${escHome(primaryType.name)}` : escHome(d.category || 'Tỉnh thành');
        const isFav = homeFavIds.has(Number(d.id));
        const heartIcon = isFav
          ? '<i class="fa-solid fa-heart" style="color:var(--color-error,#ef4444);" aria-hidden="true"></i>'
          : '<i class="fa-regular fa-heart" style="color:#475569;" aria-hidden="true"></i>';
        const escapedName = (d.name || '').replace(/'/g, "\\'");

        return `
          <article class="card-destination" onclick="window.location.href='/destination-detail.html?id=${d.id}'" style="border-radius:20px;overflow:hidden;box-shadow:var(--shadow-sm);background:var(--color-bg-surface);border:1px solid var(--color-border);transition:transform 0.3s ease, box-shadow 0.3s ease;cursor:pointer;">
            <div class="card-image" style="position:relative;overflow:hidden;aspect-ratio:16/10;background:var(--color-bg-tertiary);">
              <img src="${bgImg}" alt="Cảnh quan ${escHome(d.name)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;transition:transform 0.5s ease;" onerror="this.onerror=null;this.src=window.ImageHandler?.PLACEHOLDER_SVG||'';">
              <span class="badge" style="position:absolute;top:12px;left:12px;background:rgba(11,18,32,0.85);color:#5EEAD4;backdrop-filter:blur(6px);font-size:12px;border-radius:9999px;padding:4px 12px;font-weight:600;">
                ${badgeLabel}
              </span>
              <button class="favorite-btn ${isFav ? 'active' : ''}" 
                      data-dest-id="${d.id}"
                      onclick="toggleHomeFavorite(event, ${d.id}, '${escapedName}')" 
                      aria-label="Yêu thích" 
                      title="${isFav ? 'Bỏ lưu yêu thích' : 'Lưu vào danh sách yêu thích'}"
                      style="position:absolute;top:12px;right:12px;background:rgba(255,255,255,0.92);color:#475569;border:none;border-radius:50%;width:34px;height:34px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:15px;box-shadow:0 2px 6px rgba(0,0,0,0.18);transition:all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);z-index:3;">
                ${heartIcon}
              </button>
            </div>
            <div style="padding:var(--space-5);">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <h3 style="font-size:18px;font-weight:700;color:var(--color-text-primary);margin:0;word-break:break-word;">
                  ${d.name}
                </h3>
                <span style="font-size:12px;color:var(--color-text-tertiary);font-weight:500;">
                  <i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${d.region ? (d.region.startsWith('Miền') ? d.region : `Miền ${d.region}`) : 'Việt Nam'}
                </span>
              </div>
              <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 12px;line-height:1.55;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
                ${d.description || d.overview || 'Khám phá văn hóa, cảnh sắc và danh lam thắng cảnh đặc sắc.'}
              </p>
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;justify-content:space-between;">
                <div style="display:flex;gap:4px;flex-wrap:wrap;">
                  ${(d.highlights || []).slice(0, 2).map(h => `
                    <span style="font-size:11px;background:var(--color-bg-tertiary);color:var(--color-text-secondary);padding:3px 9px;border-radius:9999px;">
                      <i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${escHome(h)}
                    </span>
                  `).join('')}
                </div>
                <span style="font-size:12px;color:var(--color-primary);font-weight:600;display:flex;align-items:center;gap:2px;">
                  Khám phá ngay &rarr;
                </span>
              </div>
            </div>
          </article>
        `;
      }).join('');

      if (window.initLucideIcons) window.initLucideIcons();
    } catch (err) {
      console.error('Error loading destinations for home:', err);
    }
  }

  // ── 5. Render Featured Trips (Lịch trình thực từ Database) ──
  const tripsGrid = document.getElementById('home-featured-trips-grid');
  if (tripsGrid) {
    try {
      const communityList = await API.community.list();
      const tripsToDisplay = (communityList && communityList.length > 0) ? communityList.slice(0, 3) : [];

      if (tripsToDisplay.length === 0) {
        tripsGrid.innerHTML = `
          <div style="grid-column: 1 / -1; text-align:center; padding:32px; color:var(--color-text-secondary);">
            Chưa có lịch trình cộng đồng nào được chia sẻ. Bạn hãy là người đầu tiên tạo và chia sẻ hành trình nhé!
          </div>
        `;
      } else {
        tripsGrid.innerHTML = tripsToDisplay.map(t => {
          const coverImg = t.coverImage || t.cover_image;
          const author = t.userName || t.user_name || 'Thành viên Travel Trip';
          const avatarLetter = (author[0] || 'U').toUpperCase();
          const durationText = t.duration ? `${t.duration} ngày` : 'Chưa rõ thời lượng';
          const budgetText = t.totalBudget ? `${Number(t.totalBudget).toLocaleString('vi-VN')} đ` : 'Chưa cung cấp';
          const tagList = Array.isArray(t.tags) ? t.tags : [];

          return `
            <article class="card" style="border-radius:20px;overflow:hidden;box-shadow:var(--shadow-sm);background:var(--color-bg-surface);border:1px solid var(--color-border);display:flex;flex-direction:column;">
              <div style="position:relative;overflow:hidden;aspect-ratio:16/10;background:var(--color-bg-tertiary);">
                ${coverImg ? `<img src="${escHome(coverImg)}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;" onerror="this.hidden=true">` : ''}
                <span class="badge" style="position:absolute;top:12px;left:12px;background:rgba(11,18,32,0.8);color:#5EEAD4;font-size:12px;font-weight:600;padding:4px 12px;border-radius:999px;">
                  ${escHome(t.title.includes(' - ') ? t.title.split(' - ')[0] : 'Việt Nam')} • ${durationText}
                </span>
                <div style="position:absolute;bottom:12px;right:12px;background:var(--color-bg-surface);padding:4px 10px;border-radius:9999px;font-size:12px;font-weight:700;color:var(--color-text-primary);">
                  <i class="fa-solid fa-heart" style="color:var(--color-error,#ef4444);" aria-hidden="true"></i> ${t.likes || 0} lượt thích
                </div>
              </div>
              <div style="padding:20px;display:flex;flex-direction:column;flex:1;">
                <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">
                  <div style="width:34px;height:34px;border-radius:50%;background:var(--color-primary);color:var(--color-text-on-primary);display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:14px;">
                    ${escHome(avatarLetter)}
                  </div>
                  <div>
                    <div style="font-size:13px;font-weight:700;color:var(--color-text-primary);">${escHome(author)}</div>
                    <div style="font-size:11px;color:var(--color-text-tertiary);">Cộng đồng Travel Trip</div>
                  </div>
                </div>
                <h3 style="font-size:16px;font-weight:700;color:var(--color-text-primary);margin:0 0 8px;line-height:1.4;word-break:break-word;">
                  ${escHome(t.title)}
                </h3>
                <div style="margin-bottom:12px;font-size:13px;color:var(--color-text-secondary);">
                  Dự toán chi phí: <strong style="color:var(--color-primary);font-weight:700;">${budgetText}</strong>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px;">
                  ${tagList.slice(0, 3).map(h => `<span style="font-size:11px;background:var(--color-bg-tertiary);color:var(--color-text-secondary);padding:3px 9px;border-radius:9999px;"><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> ${escHome(h)}</span>`).join('')}
                </div>
                <div style="display:flex;gap:8px;margin-top:auto;">
                  <a href="/community.html?post=${t.id}" class="btn btn-secondary btn-sm">Xem bài viết</a>
                </div>
              </div>
            </article>
          `;
        }).join('');
      }

      if (window.initLucideIcons) window.initLucideIcons();
    } catch (err) {
      tripsGrid.textContent='Không tải được bài viết cộng đồng. ';
      const retry=document.createElement('button'); retry.textContent='Thử lại'; retry.onclick=()=>location.reload(); tripsGrid.append(retry);
    }
  }

  // ── 6. Render Real News Articles (Từ SQLite Database) ──
  const newsGrid = document.getElementById('home-news-grid');
  if (newsGrid) {
    try {
      const res = await API.request('/news');
      const newsList = (res && res.data) ? res.data.slice(0, 4) : [];

      if (newsList.length === 0) {
        newsGrid.innerHTML = `
          <div style="grid-column: 1 / -1; text-align:center; padding:32px; color:var(--color-text-secondary);">
            Chưa có bài viết cẩm nang nào.
          </div>
        `;
      } else {
        newsGrid.innerHTML = newsList.map(n => {
          const rawNewsImg = n.image_url || '';
          const img = rawNewsImg && !/images\.unsplash\.com/i.test(rawNewsImg) ? rawNewsImg : (window.ImageHandler?.PLACEHOLDER_SVG || '/images/hero/ha-long.jpg');
          return `
            <article class="card" style="border-radius:18px;overflow:hidden;box-shadow:var(--shadow-sm);background:var(--color-bg-surface);border:1px solid var(--color-border);display:flex;flex-direction:column;">
              <div style="aspect-ratio:16/9;overflow:hidden;background:var(--color-bg-tertiary);">
                <img src="${img}" alt="${n.title}" loading="lazy" style="width:100%;height:100%;object-fit:cover;transition:transform 0.3s ease;">
              </div>
              <div style="padding:18px;display:flex;flex-direction:column;flex:1;">
                <span style="font-size:11px;font-weight:700;color:var(--color-primary);text-transform:uppercase;margin-bottom:6px;">
                  ${n.category || 'Cẩm nang'}
                </span>
                <h3 style="font-size:16px;font-weight:700;color:var(--color-text-primary);margin:0 0 8px;line-height:1.4;">
                  ${n.title}
                </h3>
                <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 14px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
                  ${n.summary || 'Thông tin hữu ích và kinh nghiệm thực tế cho chuyến đi của bạn.'}
                </p>
                <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--color-text-tertiary);border-top:1px solid var(--color-border);padding-top:12px;">
                  <span>${n.author || 'Ban biên tập'}</span>
                  <a href="/news.html?slug=${n.slug}" style="color:var(--color-primary);font-weight:600;text-decoration:none;">Đọc tiếp &rarr;</a>
                </div>
              </div>
            </article>
          `;
        }).join('');
      }
    } catch (err) {
      console.error('Error loading news for home:', err);
    }
  }
});
