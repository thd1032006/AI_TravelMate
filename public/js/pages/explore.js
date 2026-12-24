/**
 * Travel Trip - Explore Destinations Script (34 tỉnh/thành sau sắp xếp 2025 & tìm kiếm hợp nhất)
 */

document.addEventListener('DOMContentLoaded', async () => {
  let allDestinations = [];
  let favoriteIds = new Set();
  let currentRegion = 'all';
  let currentCategory = 'all';
  let searchQuery = '';
  let currentSort = 'popular';
  let activeModalDestination = null;
  let activeSuggestionIdx = -1;
  let searchSeq = 0;
  let filterTimer;
  const interest = document.getElementById('discover-interest');
  const experiences = document.querySelectorAll('[data-experience]');
  for (const { code, name } of window.TOURISM_TYPES_CONFIG.TYPES) interest.add(new Option(name, code));
  interest.addEventListener('change', () => {
    currentCategory = interest.value;
    applyFiltersAndRender();
  });
  experiences.forEach(chip => chip.addEventListener('click', () => {
    currentCategory = currentCategory === chip.dataset.experience ? 'all' : chip.dataset.experience;
    applyFiltersAndRender();
  }));

  const cardsContainer = document.getElementById('explore-cards-container');
  const countEl = document.getElementById('results-count');
  const emptyState = document.getElementById('empty-state');
  const searchInput = document.getElementById('dest-search-input');
  const suggestionsBox = document.getElementById('dest-search-suggestions');
  const sortSelect = document.getElementById('dest-sort-select');
  const clearFiltersBtn = document.getElementById('clear-filters-btn');
  const regionChips = document.querySelectorAll('#region-chips .chip');

  // Tạo thanh thông báo ngữ cảnh tìm kiếm / kết quả điểm tham quan động (ngay trên lưới tỉnh)
  let scopeBanner = document.getElementById('explore-search-scope-banner');
  if (!scopeBanner && cardsContainer && cardsContainer.parentNode) {
    scopeBanner = document.createElement('div');
    scopeBanner.id = 'explore-search-scope-banner';
    scopeBanner.style.cssText = 'display:none;margin-bottom:20px;';
    cardsContainer.parentNode.insertBefore(scopeBanner, cardsContainer);
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function normText(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  function plannerHref(destName, formerCodes = []) {
    const params = new URLSearchParams({ destination: destName });
    if (Array.isArray(formerCodes) && formerCodes.length) params.set('formerCodes', formerCodes.join(','));
    const target = `/planner.html?${params.toString()}`;
    const user = API.auth.getCurrentUser();
    return user && API.auth.getToken() ? target : `/login.html?redirect=${encodeURIComponent(target)}`;
  }

  // 1. Fetch all 34 destinations & user favorites
  async function loadDestinations() {
    try {
      const user = API.auth.getCurrentUser();
      const [destList, favList] = await Promise.all([
        API.destinations.list({view:'cards'}),
        user && API.auth.getToken() ? API.favorites.list().catch(() => []) : Promise.resolve([])
      ]);
      allDestinations = destList || [];
      favoriteIds = new Set((favList || []).map(f => Number(f.id)));

      allDestinations.forEach(d => {
        if (typeof d.tourism_types === 'string') {
          try { d.tourism_types = JSON.parse(d.tourism_types); } catch { d.tourism_types = []; }
        } else if (!Array.isArray(d.tourism_types)) {
          d.tourism_types = [];
        }
        if (typeof d.former_provinces === 'string') {
          try { d.former_provinces = JSON.parse(d.former_provinces); } catch { d.former_provinces = []; }
        } else if (!Array.isArray(d.former_provinces)) {
          d.former_provinces = [];
        }
      });

      const urlParams = new URLSearchParams(window.location.search);
      const destId = urlParams.get('destId');
      if (['name-asc', 'name-desc'].includes(urlParams.get('sort'))) currentSort = sortSelect.value = urlParams.get('sort');
      const regParam = urlParams.get('region');
      const catParam = urlParams.get('category');
      const qParam = urlParams.get('search') || urlParams.get('q');

      if (regParam) {
        regionChips.forEach(c => {
          const rVal = c.getAttribute('data-region');
          if (rVal === regParam || (rVal && regParam.includes(rVal))) {
            c.classList.add('active');
            currentRegion = rVal;
          } else {
            c.classList.remove('active');
          }
        });
      }

      if (catParam) {
        const resolved = window.TOURISM_TYPES_CONFIG?.normalizeCode(catParam) || '';
        if (resolved) currentCategory = resolved;
        else {
          const lowerCat = catParam.toLowerCase();
          if (lowerCat.includes('biển') || lowerCat.includes('đảo') || lowerCat === 'sea') currentCategory = 'SEA';
          else if (lowerCat.includes('núi') || lowerCat.includes('cao nguyên') || lowerCat === 'mou') currentCategory = 'MOU';
          else if (lowerCat.includes('sinh thái') || lowerCat.includes('khám phá') || lowerCat === 'eco') currentCategory = 'ECO';
          else if (lowerCat.includes('văn hóa') || lowerCat.includes('lịch sử') || lowerCat.includes('di sản') || lowerCat === 'her') currentCategory = 'HER';
          else if (lowerCat.includes('sông') || lowerCat.includes('miệt vườn') || lowerCat === 'riv') currentCategory = 'RIV';
          else if (lowerCat.includes('đô thị') || lowerCat.includes('giải trí') || lowerCat === 'urb') currentCategory = 'URB';
          else if (lowerCat.includes('tâm linh') || lowerCat.includes('tín ngưỡng') || lowerCat === 'spi') currentCategory = 'SPI';
          else if (lowerCat.includes('làng nghề') || lowerCat.includes('trải nghiệm') || lowerCat === 'cra') currentCategory = 'CRA';
        }
      }

      if (qParam && !searchSeq) {
        searchQuery = qParam;
        if (searchInput) searchInput.value = qParam;
      }

      await applyFiltersAndRender();

      if (destId) {
        const target = allDestinations.find(d => d.id == destId);
        if (target) openDetailModal(target);
      }
    } catch (err) {
      renderSearchError(err.message || 'Không thể tải danh mục điểm đến');
    }
  }

  function renderSearchError(message) {
    if (scopeBanner) scopeBanner.style.display = 'none';
    if (emptyState) emptyState.style.display = 'none';
    if (countEl) countEl.textContent = 'Dịch vụ tìm kiếm đang gặp sự cố';
    if (cardsContainer) {
      cardsContainer.style.display = 'block';
      cardsContainer.innerHTML = `
        <div style="text-align:center;padding:40px 24px;background:var(--color-surface);border:1px solid var(--color-border);border-radius:20px;">
          <div style="font-size:36px;margin-bottom:10px;color:var(--color-warning,#d97706);"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i></div>
          <h3 style="margin:0 0 8px;color:var(--color-text-primary);">Dịch vụ tìm kiếm đang gặp lỗi</h3>
          <p style="margin:0 0 16px;color:var(--color-text-secondary);font-size:14px;">${escapeHtml(message)}</p>
          <button type="button" class="btn btn-primary btn-sm" id="btn-retry-explore-search">Thử lại</button>
        </div>
      `;
      document.getElementById('btn-retry-explore-search')?.addEventListener('click', () => applyFiltersAndRender());
    }
  }

  function typeIconHtml(type) {
    if (window.TOURISM_TYPES_CONFIG?.renderIconHtml) {
      return window.TOURISM_TYPES_CONFIG.renderIconHtml(type);
    }
    const code = String(type?.code || '').toUpperCase();
    const icons = {
      SEA: 'fa-solid fa-umbrella-beach',
      MOU: 'fa-solid fa-mountain-sun',
      ECO: 'fa-solid fa-leaf',
      HER: 'fa-solid fa-landmark',
      RIV: 'fa-solid fa-ferry',
      URB: 'fa-solid fa-city',
      SPI: 'fa-solid fa-vihara',
      CRA: 'fa-solid fa-palette'
    };
    return `<i class="${icons[code] || 'fa-regular fa-compass'}" aria-hidden="true"></i>`;
  }

  function renderScopeAndSpotsBanner(scope, matchedPlaces, query) {
    if (!scopeBanner) return;
    if (!query && currentCategory === 'all') {
      scopeBanner.style.display = 'none';
      scopeBanner.innerHTML = '';
      return;
    }

    const parts = [];
    if (currentCategory !== 'all') {
      const catMeta = window.TOURISM_TYPES_CONFIG?.getType(currentCategory);
      const catLabel = catMeta ? catMeta.name : currentCategory;
      parts.push(`
        <div style="padding:12px 16px;border-radius:14px;background:rgba(13,148,136,0.08);border:1px solid rgba(13,148,136,0.28);color:var(--color-text-primary);font-size:13.5px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:${(scope?.note || matchedPlaces?.length) ? '12px' : '0'};">
          <div>
            <strong>${typeIconHtml(catMeta || { code: currentCategory })} Đang lọc tỉnh/thành theo sở thích: ${escapeHtml(catLabel)}</strong>
            <span style="color:var(--color-text-secondary);margin-left:6px;">· Nhấn “Khám phá tỉnh” để xem từng địa điểm thuộc loại hình này.</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" onclick="window.__exploreClearCategory && window.__exploreClearCategory()" style="border-radius:10px;">Xem tất cả 34 tỉnh ✕</button>
        </div>
      `);
    }
    if (!query && parts.length === 0) {
      scopeBanner.style.display = 'none';
      scopeBanner.innerHTML = '';
      return;
    }
    if (!query && parts.length > 0) {
      scopeBanner.innerHTML = parts.join('');
      scopeBanner.style.display = 'block';
      return;
    }
    if (!scope && (!matchedPlaces || !matchedPlaces.length)) {
      if (parts.length) {
        scopeBanner.innerHTML = parts.join('');
        scopeBanner.style.display = 'block';
      } else {
        scopeBanner.style.display = 'none';
        scopeBanner.innerHTML = '';
      }
      return;
    }
    if (scope?.note) {
      const planScopedLink = scope.currentName
        ? `<a href="${escapeHtml(plannerHref(scope.currentName, scope.isFormerOnly ? (scope.formerCodes || []) : []))}" class="btn btn-primary btn-sm" style="border-radius:10px;text-decoration:none;"><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> Lập lịch AI ${scope.isFormerOnly && scope.formerProvince ? `(${escapeHtml(scope.formerProvince)} trước sáp nhập)` : escapeHtml(scope.currentName)}</a>`
        : '';
      parts.push(`
        <div style="padding:12px 16px;border-radius:14px;background:rgba(13,148,136,0.08);border:1px solid rgba(13,148,136,0.28);color:var(--color-text-primary);font-size:13.5px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:${matchedPlaces.length ? '14px' : '0'};">
          <div>
            <strong><i class="fa-regular fa-map" aria-hidden="true"></i> Ngữ cảnh hành chính 2025:</strong> ${escapeHtml(scope.note)}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${planScopedLink}
            ${scope.destinationId ? `<a href="/destination-detail.html?id=${scope.destinationId}" class="btn btn-secondary btn-sm" style="border-radius:10px;text-decoration:none;">Mở trang ${escapeHtml(scope.currentName)}</a>` : ''}
          </div>
        </div>
      `);
    }

    if (matchedPlaces.length) {
      const placeholderImg = window.ImageHandler?.PLACEHOLDER_SVG ||
        'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#E2E8F0"/><text x="320" y="190" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#64748B">Chưa có ảnh xác minh</text></svg>');
      const spotCards = matchedPlaces.slice(0, 8).map(p => {
        const sub = [
          p.former_area_note || (p.former_province ? `Khu vực ${p.former_province}` : ''),
          p.official_name || p.destination_name
        ].filter(Boolean).join(' • ');
        const coordBadge = p.entity_type === 'specialty' ? 'Đặc sản địa phương' : p.coord_status === 'verified'
          ? '<span style="font-size:11px;color:#059669;font-weight:600;"><i class="fa-solid fa-check" aria-hidden="true"></i> Đã xác minh tọa độ</span>'
          : '<span style="font-size:11px;color:var(--color-text-tertiary);">Chưa có tọa độ chi tiết</span>';
        const validSpotImg = p.image_url && !/images\.unsplash\.com/i.test(p.image_url) ? p.image_url : '';
        const spotThumb = validSpotImg || placeholderImg;
        const spotAlt = validSpotImg && p.image_verified ? `Ảnh thực tế ${p.name} tại ${p.destination_name || ''}` : `Chưa có ảnh xác minh cho ${p.name}`;
        return `
          <a href="${escapeHtml(p.url || `/destination-detail.html?id=${p.destination_id}`)}" style="display:flex;flex-direction:column;border-radius:14px;background:var(--color-surface);border:1px solid var(--color-border);text-decoration:none;color:inherit;transition:border-color 0.2s;overflow:hidden;">
            <div style="aspect-ratio:16/9;background:var(--color-surface-2);overflow:hidden;position:relative;">
              <img src="${escapeHtml(spotThumb)}" alt="${escapeHtml(spotAlt)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;" onerror="this.onerror=null;this.src='${placeholderImg}';">
              ${validSpotImg && p.image_license ? `<span style="position:absolute;bottom:6px;right:6px;padding:2px 6px;border-radius:6px;font-size:10px;background:rgba(15,23,42,0.72);color:#e2e8f0;" title="${escapeHtml(p.image_attribution || '')}">Ảnh: ${escapeHtml(p.image_license)}</span>` : (!validSpotImg ? `<span style="position:absolute;bottom:6px;right:6px;padding:2px 6px;border-radius:6px;font-size:10px;background:rgba(15,23,42,0.68);color:#e2e8f0;">Chưa có ảnh xác minh</span>` : '')}
            </div>
            <div style="display:flex;flex-direction:column;gap:4px;padding:12px 14px;">
              <div style="font-size:14px;font-weight:700;color:var(--color-text-primary);"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${escapeHtml(p.name)}</div>
              <div style="font-size:12px;color:var(--color-text-secondary);">${escapeHtml(sub)}</div>
              ${p.address ? `<div style="font-size:11.5px;color:var(--color-text-tertiary);">${escapeHtml(p.address)}</div>` : ''}
              <div style="margin-top:2px;">${coordBadge}</div>
            </div>
          </a>
        `;
      }).join('');

      parts.push(`
        <div style="padding:16px;border-radius:16px;background:var(--color-surface-2);border:1px solid var(--color-border);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:14px;color:var(--color-text-primary);">Địa điểm phù hợp với “${escapeHtml(query)}” (${matchedPlaces.length} kết quả hàng đầu)</strong>
            <span style="font-size:12px;color:var(--color-text-tertiary);">Tìm trên toàn bộ danh mục 34 tỉnh/thành (hỗ trợ tên cũ & mới)</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;">
            ${spotCards}
          </div>
        </div>
      `);
    }

    scopeBanner.innerHTML = parts.join('');
    scopeBanner.style.display = 'block';
  }

  // Share a pending lookup (or its recent response) between typing and Enter.
  // Keep just the latest request per endpoint, never a backlog of prefixes.
  function latestLookup() {
    let current;
    function cancel() {
      current?.controller.abort();
      current = null;
    }
    function get(url) {
      if (current?.url === url && current.until > Date.now()) return current.promise;
      cancel();
      const entry = { url, controller: new AbortController(), until: Infinity };
      current = entry;
      entry.promise = API.request(url, { signal: entry.controller.signal }).then(response => {
        entry.until = Date.now() + 5000;
        return response;
      }, error => {
        if (current === entry) current = null;
        throw error;
      });
      return entry.promise;
    }
    return { get, cancel };
  }

  const placeLookup = latestLookup();
  const destinationLookup = latestLookup();
  const findPlaces = query => placeLookup.get(`/places/search?q=${encodeURIComponent(query)}&scope=all&dining=true&limit=12`);

  // 2. Filter & Sort Logic (Server-backed when search query is entered so full catalog is searched!)
  async function applyFiltersAndRender() {
    clearTimeout(filterTimer);
    const seq = ++searchSeq;
    regionChips.forEach(chip => chip.setAttribute('aria-pressed', String(chip.dataset.region === currentRegion)));
    experiences.forEach(chip => {
      const active = chip.dataset.experience === currentCategory;
      chip.setAttribute('aria-pressed', String(active));
      chip.classList.toggle('active', active);
    });
    interest.value = currentCategory;
    const url = new URL(location.href);
    url.searchParams.delete('search');
    for (const [key, value] of Object.entries({ region: currentRegion, category: currentCategory, q: searchQuery.trim(), sort: currentSort })) {
      if (!value || (key !== 'q' && (value === 'all' || value === 'popular'))) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    history.replaceState(history.state, '', url);
    const rawSearch = searchQuery.trim();

    let list = [];
    let scopeMeta = null;
    let matchedPlaces = [];

    if (rawSearch) {
      try {
        const destParams = new URLSearchParams({ search: rawSearch, view:'cards' });
        if (currentRegion !== 'all') destParams.set('region', currentRegion);
        if (currentCategory !== 'all') destParams.set('category', currentCategory);

        const [destRes, placesRes] = await Promise.all([
          destinationLookup.get(`/destinations?${destParams.toString()}`),
          findPlaces(rawSearch)
        ]);
        if (seq !== searchSeq) return;
        list = Array.isArray(destRes?.data) ? [...destRes.data] : [];
        scopeMeta = placesRes?.scope || destRes?.scope || null;
        matchedPlaces = Array.isArray(placesRes?.data) ? placesRes.data : [];
      } catch (err) {
        if (seq !== searchSeq) return;
        renderSearchError(err.message || 'Không thể kết nối máy chủ tìm kiếm.');
        return;
      }
    } else {
      destinationLookup.cancel();
      placeLookup.cancel();
      list = allDestinations.filter(d => d.is_active !== 0 && d.is_active !== false);

      if (currentRegion !== 'all') {
        const regLower = currentRegion.toLowerCase();
        list = list.filter(d => {
          if (!d.region) return false;
          const dReg = d.region.toLowerCase();
          return dReg === regLower || dReg.includes(regLower) || (regLower === 'bắc' && dReg.includes('bac'));
        });
      }

      if (currentCategory !== 'all') {
        const targetCode = currentCategory.toUpperCase();
        list = list.filter(d => (d.tourism_types || []).some(t => t.code === targetCode));
      }
    }

    // Sắp xếp theo Loại hình nếu đang chọn loại hình
    if (currentSort !== 'popular') list.sort(applySubSort);
    else if (currentCategory !== 'all' && !rawSearch) {
      const targetCode = currentCategory.toUpperCase();
      list.sort((a, b) => {
        const aType = (a.tourism_types || []).find(t => t.code === targetCode);
        const bType = (b.tourism_types || []).find(t => t.code === targetCode);
        const aPriority = aType ? aType.priority : 99;
        const bPriority = bType ? bType.priority : 99;
        if (aPriority !== bPriority) return aPriority - bPriority;
        return applySubSort(a, b);
      });
    } else if (!rawSearch) {
      list.sort(applySubSort);
    }

    renderScopeAndSpotsBanner(scopeMeta, matchedPlaces, rawSearch);
    renderGrid(list, rawSearch, matchedPlaces.length);
  }

  function applySubSort(a, b) {
    if (currentSort === 'name-asc' || currentSort === 'name') return a.name.localeCompare(b.name, 'vi');
    if (currentSort === 'name-desc') return b.name.localeCompare(a.name, 'vi');
    if (currentSort === 'price-asc') return (a.priceFrom || a.price_from || 0) - (b.priceFrom || b.price_from || 0);
    if (currentSort === 'price-desc') return (b.priceFrom || b.price_from || 0) - (a.priceFrom || a.price_from || 0);
    return (a.id || 0) - (b.id || 0);
  }

  // 3. Render Cards
  function renderGrid(list, rawSearch = '', spotMatchCount = 0) {
    if (list.length === 0) {
      cardsContainer.style.display = 'none';
      emptyState.style.display = spotMatchCount > 0 ? 'none' : 'block';
      countEl.textContent = spotMatchCount > 0
        ? `Tìm thấy ${spotMatchCount} địa điểm phù hợp`
        : (rawSearch ? `Không tìm thấy điểm đến nào khớp với “${rawSearch}”` : 'Không tìm thấy kết quả phù hợp');
    } else {
      cardsContainer.style.display = 'grid';
      emptyState.style.display = 'none';
      countEl.innerHTML = rawSearch
        ? `Tìm thấy <strong>${list.length}</strong> tỉnh/thành phù hợp với “${escapeHtml(rawSearch)}”`
        : `Hiển thị <strong>${list.length}</strong> tỉnh/thành phố Việt Nam`;

      const neutralSvg = window.ImageHandler?.PLACEHOLDER_SVG ||
        'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#E2E8F0"/><text x="320" y="190" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#64748B">Chưa có ảnh xác minh</text></svg>');
      // Editorial lead images are grouped first, without changing API search relevance.
      if (!rawSearch && currentSort === 'popular' && currentCategory === 'all') {
        const lead = ['Quảng Ninh', 'Đà Nẵng', 'Ninh Bình', 'Tuyên Quang', 'Lào Cai', 'An Giang'];
        const index = d => lead.includes(d.name) ? lead.indexOf(d.name) : lead.length;
        list.sort((a,b) => index(a) - index(b));
      }
      cardsContainer.innerHTML = list.map((d,index) => {
        const rawBg = d.imageUrl || d.image_url || '';
        const bgImg = window.journeyCover(d.name, rawBg && !/images\.unsplash\.com/i.test(rawBg) ? rawBg : neutralSvg);
        const localCard = bgImg.match(/^\/images\/places\/([a-z]+-cover)\.jpg$/);
        const responsive = localCard ? 'srcset="/images/2027/cards/' + localCard[1] + '.webp 720w"'
          : bgImg.startsWith('/images/2027/')
          ? 'srcset="' + bgImg.replace('.webp','-sm.webp') + ' 840w, ' + bgImg + ' 1672w" sizes="(max-width:560px) 100vw, (max-width:1000px) 50vw, 33vw"' : '';
        const rawReg = String(d.region || '').replace(/^Miền\s+/i, '').trim();
        const regionText = rawReg ? (rawReg === 'Bắc' ? 'Miền Bắc' : (rawReg === 'Trung' ? 'Miền Trung' : (rawReg === 'Nam' ? 'Miền Nam' : d.region))) : '';

        const isFav = favoriteIds.has(Number(d.id));
        const highlight = d.highlights?.find?.(h => typeof h === 'string' && h.length <= 42);
        const detailHref = `/destination-detail.html?id=${d.id}${currentCategory !== 'all' ? `&type=${encodeURIComponent(currentCategory)}#tab-attractions` : ''}`;

        return `
          <article class="card-destination scenic-card" data-dest-id="${d.id}" data-dest-url="${detailHref}">
            <a href="${detailHref}" class="scenic-link">
              <img src="${escapeHtml(bgImg)}" ${responsive} alt="" width="600" height="390" loading="${index < 1 ? 'eager' : 'lazy'}" onerror="this.onerror=null;this.removeAttribute('srcset');this.src=window.ImageHandler.PLACEHOLDER_SVG;">
              <div class="scenic-label">
                <h3>${escapeHtml(d.name)}</h3>
                <p><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${escapeHtml(d.matchNote || highlight || regionText)}</p>
              </div>
            </a>
            <button class="favorite-btn ${isFav ? 'active' : ''}" data-dest-id="${d.id}"
              aria-label="Yêu thích ${escapeHtml(d.name)}" aria-pressed="${isFav}"
              title="${isFav ? 'Bỏ lưu yêu thích' : 'Lưu vào danh sách yêu thích'}">
              <i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-heart" aria-hidden="true"></i>
            </button>
            <a class="scenic-plan" href="${plannerHref(d.name)}" aria-label="Lên lịch AI tại ${escapeHtml(d.name)}" title="Lên lịch AI">
              <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i>
            </a>
          </article>
        `;
      }).join('');
    }

    const isFiltered = currentRegion !== 'all' || currentCategory !== 'all' || searchQuery.trim() !== '';
    if (clearFiltersBtn) {
      clearFiltersBtn.style.display = isFiltered ? 'inline-flex' : 'none';
    }

    cardsContainer.querySelectorAll('.favorite-btn').forEach(button => {
      const id = Number(button.dataset.destId);
      button.addEventListener('click', event => toggleFavorite(event, id, list.find(d => Number(d.id) === id)?.name));
    });
  }

  // 4. Recent Search History (max 5, auto-evict oldest, X delete) & Autocomplete Suggestions
  const MAX_SEARCH_HISTORY = 5;

  function searchHistoryKey() {
    const user = API.auth.getCurrentUser();
    return `traveltrip:explore:recent_searches:${user?.id ? `user:${user.id}` : 'guest'}`;
  }

  function readSearchHistory() {
    try {
      const parsed = JSON.parse(localStorage.getItem(searchHistoryKey()) || '[]');
      return Array.isArray(parsed) ? parsed.slice(0, MAX_SEARCH_HISTORY) : [];
    } catch {
      return [];
    }
  }

  function saveSearchHistory(list) {
    try {
      localStorage.setItem(searchHistoryKey(), JSON.stringify(list.slice(0, MAX_SEARCH_HISTORY)));
    } catch {}
  }

  function addSearchHistory(query, subtitle = '') {
    const clean = String(query || '').trim();
    if (!clean) return;
    const norm = normText(clean);
    const existing = readSearchHistory().filter(item => normText(item.query) !== norm);
    const next = [{ query: clean, subtitle: subtitle || 'Tìm kiếm gần đây', savedAt: Date.now() }, ...existing]
      .slice(0, MAX_SEARCH_HISTORY);
    saveSearchHistory(next);
  }

  function removeSearchHistory(query) {
    const norm = normText(query);
    const next = readSearchHistory().filter(item => normText(item.query) !== norm);
    saveSearchHistory(next);
  }

  let suggestionSeq = 0;
  let placesDebounceTimer = null;

  function renderSuggestionDropdownList(suggestions, emptyHtml) {
    if (!suggestionsBox) return;
    if (!suggestions.length) {
      suggestionsBox.innerHTML = emptyHtml;
      suggestionsBox.classList.add('show');
      activeSuggestionIdx = -1;
      return;
    }

    activeSuggestionIdx = -1;
    suggestionsBox.innerHTML = suggestions.map((item, idx) => `
      <div class="autocomplete-item" data-index="${idx}" data-name="${escapeHtml(item.name)}" data-subtitle="${escapeHtml(item.subtitle || '')}">
        <div class="autocomplete-item-info">
          <div class="autocomplete-item-title">${escapeHtml(item.name)}</div>
          <div class="autocomplete-item-subtitle">${escapeHtml(item.subtitle)}</div>
        </div>
        ${item.badge ? `<span class="autocomplete-item-badge">${escapeHtml(item.badge)}</span>` : ''}
      </div>
    `).join('');

    suggestionsBox.classList.add('show');
    suggestionsBox.querySelectorAll('.autocomplete-item').forEach(el => {
      el.addEventListener('click', () => selectSuggestion(el.dataset.name, el.dataset.subtitle));
    });
  }

  function buildLocalSuggestions(cleanQ) {
    const suggestions = [];
    const seen = new Set();

    // Match 34 provinces & former province names first (exact prefix matches prioritized)
    const starts = [];
    const contains = [];
    allDestinations.forEach(d => {
      const normName = normText(d.name);
      const formers = Array.isArray(d.former_provinces) ? d.former_provinces : [];
      const matchedFormer = formers.find(f => normText(f).includes(cleanQ) && normText(f) !== normName);
      if (normName.includes(cleanQ)) {
        const item = {
          name: d.name,
          subtitle: formers.length > 1 ? `Gồm ${formers.join(', ')} trước đây` : `Tỉnh / Thành phố • Miền ${d.region}`,
          badge: d.region ? `Miền ${d.region}` : null
        };
        if (normName.startsWith(cleanQ)) starts.push(item);
        else contains.push(item);
        seen.add(`dest:${d.id}`);
      } else if (matchedFormer) {
        contains.push({
          name: matchedFormer,
          subtitle: `Khu vực ${matchedFormer} trước đây · nay thuộc ${d.official_name || d.name}`,
          badge: d.name
        });
        seen.add(`former:${normText(matchedFormer)}`);
      }
    });

    suggestions.push(...starts, ...contains);
    return { suggestions, seen };
  }

  function mergeRemotePlaceSuggestions(localSuggestions, seen, remotePlaces) {
    const merged = [...localSuggestions];
    for (const p of (remotePlaces || [])) {
      const key = `place:${p.place_id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push({
        name: p.name,
        subtitle: p.former_area_note || `${p.official_name || p.destination_name}`,
        badge: p.destination_name
      });
    }
    return merged.slice(0, 8);
  }

  async function renderSuggestions(query) {
    if (!suggestionsBox) return;
    const seq = ++suggestionSeq;
    clearTimeout(placesDebounceTimer);
    const cleanQ = normText(query);

    if (!cleanQ) {
      const history = readSearchHistory();
      activeSuggestionIdx = -1;
      if (history.length === 0) {
        suggestionsBox.innerHTML = `
          <div class="autocomplete-history-header"><span>Tìm kiếm gần đây</span></div>
          <div style="padding:12px 16px; text-align:center; color:var(--color-text-tertiary); font-size:13px;">
            Chưa có lịch sử tìm kiếm gần đây. Nhập tên tỉnh thành hoặc địa danh để tìm kiếm.
          </div>
        `;
        suggestionsBox.classList.add('show');
        return;
      }

      suggestionsBox.innerHTML = `
        <div class="autocomplete-history-header">
          <span>Tìm kiếm gần đây (${history.length}/${MAX_SEARCH_HISTORY})</span>
        </div>
      ` + history.map((item, idx) => `
        <div class="autocomplete-item autocomplete-history-item" data-index="${idx}" data-name="${escapeHtml(item.query)}">
          <div class="autocomplete-item-info">
            <div class="autocomplete-item-title">${escapeHtml(item.query)}</div>
            <div class="autocomplete-item-subtitle">${escapeHtml(item.subtitle || 'Tìm kiếm gần đây')}</div>
          </div>
          <button type="button" class="autocomplete-delete-btn" data-delete-history="${escapeHtml(item.query)}" aria-label="Xóa khỏi lịch sử">&times;</button>
        </div>
      `).join('');

      suggestionsBox.classList.add('show');

      suggestionsBox.querySelectorAll('.autocomplete-delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          removeSearchHistory(btn.getAttribute('data-delete-history'));
          renderSuggestions('');
        });
      });

      suggestionsBox.querySelectorAll('.autocomplete-item').forEach(el => {
        el.addEventListener('click', () => selectSuggestion(el.dataset.name));
      });
      return;
    }

    // 1. Render synchronous province / former-province matches immediately (0ms)
    const { suggestions: localSuggestions, seen } = buildLocalSuggestions(cleanQ);
    const immediateList = localSuggestions.slice(0, 8);
    renderSuggestionDropdownList(
      immediateList,
      `<div style="padding:14px 18px; text-align:center; color:var(--color-text-tertiary); font-size:13px;">
        <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> Đang tìm gợi ý cho “${escapeHtml(query)}”...
      </div>`
    );

    // 2. Fetch remote published places cleanly without blocking instant suggestions
    const trimmedQ = query.trim();
    placesDebounceTimer = setTimeout(async () => {
      if (seq !== suggestionSeq) return;
      try {
        const res = await findPlaces(trimmedQ);
        if (seq !== suggestionSeq || activeSuggestionIdx !== -1) return;
        const remotePlaces = Array.isArray(res?.data) ? res.data.slice(0, 6) : [];
        const finalSuggestions = mergeRemotePlaceSuggestions(localSuggestions, new Set(seen), remotePlaces);
        renderSuggestionDropdownList(
          finalSuggestions,
          `<div style="padding:14px 18px; text-align:center; color:var(--color-text-tertiary); font-size:13px;">
            <i class="fa-regular fa-compass" aria-hidden="true"></i> Không tìm thấy gợi ý phù hợp với “${escapeHtml(trimmedQ)}”.
          </div>`
        );
      } catch {
        if (seq !== suggestionSeq) return;
        if (localSuggestions.length > 0) return;
        renderSuggestionDropdownList(
          [],
          `<div style="padding:14px 18px; text-align:center; color:#b91c1c; font-size:13px;">
            <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Dịch vụ gợi ý tìm kiếm đang gặp sự cố. Bạn có thể nhấn Enter để thử lại.
          </div>`
        );
      }
    }, 160);
  }

  function selectSuggestion(name, subtitle = '') {
    if (!name) return;
    clearTimeout(filterTimer);
    if (searchInput) searchInput.value = name;
    searchQuery = name;
    addSearchHistory(name, subtitle);
    closeSuggestions();
    applyFiltersAndRender();
  }

  function closeSuggestions() {
    clearTimeout(placesDebounceTimer);
    suggestionSeq++;
    if (suggestionsBox) {
      suggestionsBox.classList.remove('show');
      activeSuggestionIdx = -1;
    }
  }

  // 5. Setup Search Input & Autocomplete Events
  if (searchInput && suggestionsBox) {
    document.getElementById('discover-form').addEventListener('submit', event => {
      event.preventDefault();
      clearTimeout(filterTimer);
      closeSuggestions();
      searchQuery = searchInput.value;
      if (searchQuery.trim()) addSearchHistory(searchQuery.trim());
      applyFiltersAndRender();
    });
    searchInput.addEventListener('input', (e) => {
      const val = e.target.value;
      searchSeq++;
      destinationLookup.cancel();
      placeLookup.cancel();
      clearTimeout(filterTimer);
      searchQuery = val;
      renderSuggestions(val);
      if (val.trim()) filterTimer = setTimeout(applyFiltersAndRender, 240);
      else applyFiltersAndRender();
    });

    searchInput.addEventListener('focus', () => renderSuggestions(searchInput.value));

    searchInput.addEventListener('keydown', (e) => {
      const items = suggestionsBox.querySelectorAll('.autocomplete-item');
      if (e.key === 'ArrowDown') {
        if (!suggestionsBox.classList.contains('show')) { renderSuggestions(searchInput.value); return; }
        if (!items.length) return;
        e.preventDefault();
        activeSuggestionIdx = (activeSuggestionIdx + 1) % items.length;
        items.forEach((it, idx) => it.classList.toggle('active', idx === activeSuggestionIdx));
      } else if (e.key === 'ArrowUp') {
        if (!suggestionsBox.classList.contains('show') || !items.length) return;
        e.preventDefault();
        activeSuggestionIdx = (activeSuggestionIdx - 1 + items.length) % items.length;
        items.forEach((it, idx) => it.classList.toggle('active', idx === activeSuggestionIdx));
      } else if (e.key === 'Enter') {
        if (suggestionsBox.classList.contains('show')) {
          const activeItem = suggestionsBox.querySelector('.autocomplete-item.active');
          if (activeItem) {
            e.preventDefault();
            selectSuggestion(activeItem.dataset.name, activeItem.dataset.subtitle || '');
            return;
          }
        }
        closeSuggestions();
      } else if (e.key === 'Escape') {
        closeSuggestions();
      }
    });

    document.addEventListener('click', (e) => {
      if (!searchInput.contains(e.target) && !suggestionsBox.contains(e.target)) closeSuggestions();
    });
  }

  // 6. Setup Sort & Filter Chips
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      applyFiltersAndRender();
    });
  }

  regionChips.forEach(chip => {
    chip.addEventListener('click', () => {
      regionChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentRegion = chip.getAttribute('data-region');
      applyFiltersAndRender();
    });
  });

  window.__exploreClearCategory = () => {
    currentCategory = 'all';
    applyFiltersAndRender();
  };

  function resetAllFilters() {
    clearTimeout(filterTimer);
    currentRegion = 'all';
    currentCategory = 'all';
    searchQuery = '';
    if (searchInput) searchInput.value = '';
    closeSuggestions();
    regionChips.forEach(c => c.classList.toggle('active', c.getAttribute('data-region') === 'all'));
    applyFiltersAndRender();
  }

  clearFiltersBtn?.addEventListener('click', resetAllFilters);
  document.getElementById('reset-search-btn')?.addEventListener('click', resetAllFilters);

  // 7. Detail Modal
  window.openDetailById = function (id) {
    const dest = allDestinations.find(d => d.id === id);
    if (dest) openDetailModal(dest);
  };

  cardsContainer?.addEventListener('dblclick', (e) => {
    if (e.target.closest('a, button')) return;
    const card = e.target.closest('.card-destination[data-dest-url]');
    if (!card) return;
    if (searchQuery.trim()) addSearchHistory(searchQuery.trim());
    window.location.assign(card.getAttribute('data-dest-url'));
  });

  async function openDetailModal(item) {
    activeModalDestination = item;
    let dest;
    try { dest = await API.destinations.getById(item.id); }
    catch { window.toast?.error('Chưa tải được thông tin điểm đến. Vui lòng thử lại.'); return; }
    if (activeModalDestination !== item) return;
    document.getElementById('modal-create-trip-btn').href = plannerHref(dest.name);
    const modalImg = document.getElementById('modal-dest-image');
    if (modalImg) {
      const safeModalImg = (dest.imageUrl || dest.image_url || '').trim();
      modalImg.src = safeModalImg && !/images\.unsplash\.com/i.test(safeModalImg) ? safeModalImg : (window.ImageHandler?.PLACEHOLDER_SVG || '');
      modalImg.onerror = () => { modalImg.src = window.ImageHandler?.PLACEHOLDER_SVG || ''; };
    }
    document.getElementById('modal-dest-category').textContent = dest.region ? `Miền ${dest.region}` : 'Việt Nam';
    document.getElementById('modal-dest-name').textContent = dest.official_name || dest.name;
    document.getElementById('modal-dest-location').innerHTML = `<i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${escapeHtml(dest.location || '')}`;
    document.getElementById('modal-dest-rating').textContent = dest.region ? `Miền ${dest.region}` : 'Việt Nam';
    document.getElementById('modal-dest-overview').textContent = dest.overview || dest.description;
    document.getElementById('modal-dest-tips').textContent = dest.travelTips || dest.travel_tips || 'Nên chuẩn bị trang phục phù hợp với thời tiết tại địa phương.';
    document.getElementById('modal-dest-ai-tips').textContent = 'Chọn số ngày và sở thích khi lên lịch để nhận gợi ý phù hợp.';

    const highlightsList = document.getElementById('modal-dest-highlights');
    if (highlightsList) highlightsList.innerHTML = (dest.highlights || []).map(h => `<li>${escapeHtml(h)}</li>`).join('');
    const cuisineList = document.getElementById('modal-dest-cuisine');
    if (cuisineList) cuisineList.innerHTML = (dest.cuisine || ['Ẩm thực đặc sản địa phương']).map(c => `<li>${escapeHtml(c)}</li>`).join('');
    window.modal?.open ? window.modal.open('dest-detail-modal') : null;
  }

  window.toggleFavorite = async (e, id, name) => {
    e.stopPropagation();
    const btn = e.currentTarget;
    const user = API.auth.getCurrentUser();
    if (!user || !API.auth.getToken()) {
      const target = `${window.location.pathname}${window.location.search}`;
      window.location.assign(`/login.html?redirect=${encodeURIComponent(target)}`);
      return;
    }

    try {
      btn.disabled = true;
      const res = await API.favorites.toggle(id);
      btn.setAttribute('aria-pressed', String(Boolean(res.favorited ?? res.isFavorite)));
      const isFav = res.favorited ?? res.isFavorite;
      if (isFav) {
        favoriteIds.add(Number(id));
        btn.innerHTML = '<i class="fa-solid fa-heart" style="color:var(--color-error,#ef4444);" aria-hidden="true"></i>';
        btn.classList.add('active');
        btn.setAttribute('title', 'Bỏ lưu yêu thích');
        window.toast?.success?.(`Đã thêm ${name || 'điểm đến'} vào danh sách yêu thích`);
      } else {
        favoriteIds.delete(Number(id));
        btn.innerHTML = '<i class="fa-regular fa-heart" style="color:#475569;" aria-hidden="true"></i>';
        btn.classList.remove('active');
        btn.setAttribute('title', 'Lưu vào danh sách yêu thích');
        window.toast?.info?.(`Đã xóa ${name || 'điểm đến'} khỏi danh sách yêu thích`);
      }
      document.querySelectorAll(`.favorite-btn[data-dest-id="${id}"]`).forEach(b => {
        if (b !== btn) {
          b.innerHTML = isFav
            ? '<i class="fa-solid fa-heart" style="color:var(--color-error,#ef4444);" aria-hidden="true"></i>'
            : '<i class="fa-regular fa-heart" style="color:#475569;" aria-hidden="true"></i>';
          b.classList.toggle('active', isFav);
          b.setAttribute('aria-pressed', String(Boolean(isFav)));
          b.title = btn.title;
        }
      });
    } catch (err) {
      console.error('Error toggling favorite:', err);
      window.toast?.error?.('Không thể cập nhật danh sách yêu thích');
    } finally { btn.disabled = false; }
  };

  loadDestinations();
  const curatedHost = document.getElementById('explore-curated-sections');
  if (curatedHost && window.TravelExploreSections?.loadAndRender) {
    window.TravelExploreSections.loadAndRender(curatedHost, {
      limit: 4,
      enableFeaturedRefresh: true,
      showFeaturedTypeFilter: true
    });
  }
});
