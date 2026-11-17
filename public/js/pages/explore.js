/**
 * AI TravelMate - Explore Destinations Script (Chuẩn hóa 34 Tỉnh Thành & 6 Loại hình du lịch)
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

  const cardsContainer = document.getElementById('explore-cards-container');
  const countEl = document.getElementById('results-count');
  const emptyState = document.getElementById('empty-state');
  const searchInput = document.getElementById('dest-search-input');
  const suggestionsBox = document.getElementById('dest-search-suggestions');
  const sortSelect = document.getElementById('dest-sort-select');
  const clearFiltersBtn = document.getElementById('clear-filters-btn');
  const regionChips = document.querySelectorAll('#region-chips .chip');
  const categoryChips = document.querySelectorAll('#category-chips .chip');

  // Bản đồ tên & icon 6 loại hình du lịch chuẩn hóa
  const TOURISM_TYPES = {
    'SEA': { code: 'SEA', name: 'Biển & Hải đảo', icon: '🏖️' },
    'MOU': { code: 'MOU', name: 'Núi & Cao nguyên', icon: '🏔️' },
    'ECO': { code: 'ECO', name: 'Khám phá & Sinh thái', icon: '🌿' },
    'HER': { code: 'HER', name: 'Di sản & Văn hóa', icon: '🏛️' },
    'RIV': { code: 'RIV', name: 'Sông nước & Miệt vườn', icon: '🚤' },
    'URB': { code: 'URB', name: 'Đô thị & Giải trí', icon: '🏙️' }
  };

  // Helper chuẩn hóa tiếng Việt
  function normText(str) {
    if (!str) return '';
    if (window.StringUtils && window.StringUtils.removeVietnameseTones) {
      return window.StringUtils.removeVietnameseTones(str).trim();
    }
    return str.toLowerCase().trim();
  }

  // 1. Fetch all destinations & user favorites
  async function loadDestinations() {
    try {
      const [destList, favList] = await Promise.all([
        API.destinations.list(),
        API.favorites.list().catch(() => [])
      ]);
      allDestinations = destList || [];
      favoriteIds = new Set((favList || []).map(f => Number(f.id)));
      
      // Parse tourism_types nếu chưa parse
      allDestinations.forEach(d => {
        if (typeof d.tourism_types === 'string') {
          try { d.tourism_types = JSON.parse(d.tourism_types); } catch { d.tourism_types = []; }
        } else if (!Array.isArray(d.tourism_types)) {
          d.tourism_types = [];
        }
      });

      applyFiltersAndRender();

      // Check if URL specifies destId, region, or category
      const urlParams = new URLSearchParams(window.location.search);
      const destId = urlParams.get('destId');
      const regParam = urlParams.get('region');
      const catParam = urlParams.get('category');
      
      let changed = false;
      if (regParam) {
        regionChips.forEach(c => {
          const rVal = c.getAttribute('data-region');
          if (rVal === regParam || (rVal && regParam.includes(rVal))) {
            c.classList.add('active');
            currentRegion = rVal;
            changed = true;
          } else {
            c.classList.remove('active');
          }
        });
      }

      if (catParam) {
        let resolvedCode = catParam;
        const lowerCat = catParam.toLowerCase();
        if (lowerCat.includes('biển') || lowerCat.includes('đảo') || lowerCat === 'sea') resolvedCode = 'SEA';
        else if (lowerCat.includes('núi') || lowerCat.includes('cao nguyên') || lowerCat === 'mou') resolvedCode = 'MOU';
        else if (lowerCat.includes('sinh thái') || lowerCat.includes('khám phá') || lowerCat === 'eco') resolvedCode = 'ECO';
        else if (lowerCat.includes('văn hóa') || lowerCat.includes('lịch sử') || lowerCat.includes('di sản') || lowerCat === 'her') resolvedCode = 'HER';
        else if (lowerCat.includes('sông') || lowerCat.includes('miệt vườn') || lowerCat === 'riv') resolvedCode = 'RIV';
        else if (lowerCat.includes('đô thị') || lowerCat.includes('giải trí') || lowerCat === 'urb') resolvedCode = 'URB';

        categoryChips.forEach(c => {
          const cVal = c.getAttribute('data-category');
          if (cVal === resolvedCode || cVal.toLowerCase() === lowerCat) {
            c.classList.add('active');
            currentCategory = cVal;
            changed = true;
          } else {
            c.classList.remove('active');
          }
        });
      }

      if (changed) {
        applyFiltersAndRender();
      }

      if (destId) {
        const target = allDestinations.find(d => d.id == destId);
        if (target) openDetailModal(target);
      }
    } catch (err) {
      cardsContainer.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--color-error);">Lỗi tải dữ liệu điểm đến: ${err.message}</div>`;
    }
  }

  // Tính điểm khớp tìm kiếm chính xác (loại bỏ bug mô tả chứa "Hà Nội" nhưng là Lào Cai)
  function getSearchScore(d, rawQ) {
    if (!rawQ) return 1;
    const q = normText(rawQ);
    if (!q) return 1;

    const name = normText(d.name);
    // 1. Tên trùng hoàn toàn
    if (name === q) return 1000;
    // 2. Tên bắt đầu bằng từ khóa
    if (name.startsWith(q)) return 800;
    // 3. Tên chứa từ khóa
    if (name.includes(q)) return 600;

    // 4. Danh thắng nổi bật (highlights)
    const highlights = d.highlights || [];
    for (const h of highlights) {
      const normH = normText(h);
      if (normH === q) return 400;
      if (normH.startsWith(q)) return 350;
      if (normH.includes(q)) return 300;
    }

    // 5. Địa điểm (location)
    const loc = normText(d.location);
    if (loc.includes(q)) return 200;

    // KHÔNG TÌM KIẾM TRONG d.description để tránh trả về nhầm tỉnh khác (ví dụ: Lào Cai có nhắc Hà Nội)
    return 0;
  }

  // 2. Filter & Sort Logic
  function applyFiltersAndRender() {
    let filtered = allDestinations.filter(d => d.is_active !== 0 && d.is_active !== false);

    // Bộ lọc 1: Vùng miền (Bắc, Trung, Nam)
    if (currentRegion !== 'all') {
      const regLower = currentRegion.toLowerCase();
      filtered = filtered.filter(d => {
        if (!d.region) return false;
        const dReg = d.region.toLowerCase();
        return dReg === regLower || dReg.includes(regLower) || (regLower === 'bắc' && dReg.includes('bac'));
      });
    }

    // Bộ lọc 2: 6 Loại hình du lịch chuẩn hóa (SEA, MOU, ECO, HER, RIV, URB)
    if (currentCategory !== 'all') {
      const targetCode = currentCategory.toUpperCase();
      filtered = filtered.filter(d => {
        const types = d.tourism_types || [];
        return types.some(t => t.code === targetCode);
      });
    }

    // Bộ lọc 3: Tìm kiếm chính xác (không tìm vào mô tả tổng quát)
    const rawSearch = searchQuery.trim();
    if (rawSearch) {
      filtered = filtered.map(d => ({
        dest: d,
        score: getSearchScore(d, rawSearch)
      }))
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(item => item.dest);
    }

    // Sắp xếp theo Loại hình (Ưu tiên Chính - Priority 1 trước, Phụ - Priority 2 sau)
    if (currentCategory !== 'all') {
      const targetCode = currentCategory.toUpperCase();
      filtered.sort((a, b) => {
        const aType = (a.tourism_types || []).find(t => t.code === targetCode);
        const bType = (b.tourism_types || []).find(t => t.code === targetCode);
        const aPriority = aType ? aType.priority : 99;
        const bPriority = bType ? bType.priority : 99;
        if (aPriority !== bPriority) {
          return aPriority - bPriority; // Priority 1 đứng trước Priority 2
        }
        // Trong cùng nhóm priority thì áp dụng sort hiện tại
        return applySubSort(a, b);
      });
    } else if (!rawSearch) {
      filtered.sort(applySubSort);
    }

    renderGrid(filtered);
  }

  function applySubSort(a, b) {
    if (currentSort === 'name-asc' || currentSort === 'name') {
      return a.name.localeCompare(b.name, 'vi');
    } else if (currentSort === 'name-desc') {
      return b.name.localeCompare(a.name, 'vi');
    } else if (currentSort === 'price-asc') {
      return (a.priceFrom || a.price_from || 0) - (b.priceFrom || b.price_from || 0);
    } else if (currentSort === 'price-desc') {
      return (b.priceFrom || b.price_from || 0) - (a.priceFrom || a.price_from || 0);
    } else {
      return (a.id || 0) - (b.id || 0);
    }
  }

  // 3. Render Cards
  function renderGrid(list) {
    if (list.length === 0) {
      cardsContainer.style.display = 'none';
      emptyState.style.display = 'block';
      countEl.textContent = 'Không tìm thấy kết quả phù hợp';
    } else {
      cardsContainer.style.display = 'grid';
      emptyState.style.display = 'none';
      countEl.innerHTML = `Hiển thị <strong>${list.length}</strong> điểm đến ấn tượng tại Việt Nam`;

      cardsContainer.innerHTML = list.map(d => {
        const bgImg = d.imageUrl || d.image_url || 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80';
        const regionText = d.region ? (d.region === 'Bắc' ? 'Miền Bắc' : (d.region === 'Trung' ? 'Miền Trung' : 'Miền Nam')) : '';

        // Badge loại hình du lịch
        let badgeLabel = '';
        let badgeBg = 'rgba(15,23,42,0.85)';
        if (currentCategory !== 'all') {
          const matchType = (d.tourism_types || []).find(t => t.code === currentCategory.toUpperCase());
          if (matchType) {
            const isPrimary = matchType.priority === 1;
            badgeLabel = `${matchType.icon} ${matchType.name} • ${isPrimary ? 'Thế mạnh chính' : 'Tiềm năng'}`;
            badgeBg = isPrimary ? 'rgba(8, 145, 178, 0.92)' : 'rgba(71, 85, 105, 0.88)';
          }
        }
        if (!badgeLabel) {
          badgeLabel = regionText ? `${regionText} • ${d.category || 'Du lịch'}` : (d.category || 'Điểm đến');
        }

        // Tags các loại hình thế mạnh của tỉnh
        const primaryTypes = (d.tourism_types || []).filter(t => t.priority === 1);
        const displayTypes = primaryTypes.length > 0 ? primaryTypes : (d.tourism_types || []);
        const isFav = favoriteIds.has(Number(d.id));
        const heartChar = isFav ? '❤️' : '🤍';
        const escapedName = (d.name || '').replace(/'/g, "\\'");

        return `
          <article class="card-destination" style="background:var(--color-surface);border:1px solid var(--color-border);border-radius:24px;overflow:hidden;box-shadow:var(--shadow-sm);transition:all 0.3s ease;display:flex;flex-direction:column;">
            <div class="card-image" style="position:relative;overflow:hidden;aspect-ratio:16/10;background:var(--color-surface-2);">
              <img src="${bgImg}" alt="${d.name}" loading="lazy" style="width:100%;height:100%;object-fit:cover;transition:transform 0.5s ease;" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80';">
              <span class="badge" style="position:absolute;top:12px;left:12px;background:${badgeBg};color:#fff;backdrop-filter:blur(6px);font-size:12px;border-radius:9999px;padding:4px 12px;font-weight:600;">
                ${badgeLabel}
              </span>
              <button class="favorite-btn ${isFav ? 'active' : ''}" 
                      data-dest-id="${d.id}"
                      onclick="toggleFavorite(event, ${d.id}, '${escapedName}')" 
                      aria-label="Yêu thích" 
                      title="${isFav ? 'Bỏ lưu yêu thích' : 'Lưu vào danh sách yêu thích'}"
                      style="position:absolute;top:12px;right:12px;background:rgba(255,255,255,0.92);border:none;border-radius:50%;width:36px;height:36px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:16px;box-shadow:0 2px 8px rgba(0,0,0,0.18);transition:all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);">
                ${heartChar}
              </button>
            </div>

            <div style="padding:22px;display:flex;flex-direction:column;flex:1;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;gap:8px;">
                <h3 style="font-size:20px;font-weight:800;color:var(--color-text-primary);margin:0;word-break:break-word;">
                  ${d.name}
                </h3>
              </div>
              <p style="font-size:12px;color:var(--color-text-tertiary);margin:0 0 10px;display:flex;align-items:center;gap:4px;">
                <span>📍</span> <span>${d.location}</span>
              </p>
              <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 12px;line-height:1.55;flex:1;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
                ${d.description || d.overview || ''}
              </p>
              
              <!-- Loại hình du lịch đặc trưng -->
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
                ${displayTypes.map(t => `
                  <span style="font-size:11px;font-weight:600;background:rgba(8, 145, 178, 0.08);color:var(--color-primary);padding:3px 8px;border-radius:8px;border:1px solid rgba(8, 145, 178, 0.2);">
                    ${t.icon} ${t.name}
                  </span>
                `).join('')}
              </div>

              <!-- Danh lam nổi bật -->
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:18px;">
                ${(d.highlights || []).slice(0, 3).map(h => `
                  <span style="font-size:11px;background:var(--color-surface-2);color:var(--color-text-secondary);padding:3px 9px;border-radius:9999px;">
                    ✨ ${h}
                  </span>
                `).join('')}
              </div>

              <div style="display:flex;gap:8px;margin-top:auto;">
                <a href="/destination-detail.html?id=${d.id}" class="btn btn-secondary btn-sm" style="flex:1;border-radius:14px;text-align:center;text-decoration:none;font-weight:600;">
                  Khám phá tỉnh
                </a>
                <a href="/planner.html?destination=${encodeURIComponent(d.name)}" class="btn btn-primary btn-sm" style="flex:1;border-radius:14px;text-align:center;text-decoration:none;font-weight:600;">
                  Lên lịch AI
                </a>
              </div>
            </div>
          </article>
        `;
      }).join('');
    }

    // Toggle clear filters button visibility
    const isFiltered = currentRegion !== 'all' || currentCategory !== 'all' || searchQuery.trim() !== '';
    if (clearFiltersBtn) {
      clearFiltersBtn.style.display = isFiltered ? 'inline-block' : 'none';
    }
  }

  // 4. Autocomplete Suggestions Box
  function renderSuggestions(query) {
    if (!suggestionsBox) return;
    const cleanQ = normText(query);

    let suggestions = [];
    const seen = new Set();

    if (!cleanQ) {
      // Khi ô tìm kiếm rỗng, gợi ý các tỉnh thành và điểm đến tiêu biểu
      const topList = allDestinations.slice(0, 6);
      topList.forEach(d => {
        suggestions.push({
          name: d.name,
          subtitle: `Tỉnh / Thành phố • Miền ${d.region}`,
          icon: (d.tourism_types && d.tourism_types[0] ? d.tourism_types[0].icon : '📍'),
          badge: d.region ? `Miền ${d.region}` : null
        });
        seen.add(d.name.toLowerCase());
      });
    } else {
      // 1. Tìm trong 34 tỉnh thành trước (Ưu tiên cao nhất)
      allDestinations.forEach(d => {
        const normName = normText(d.name);
        if (normName.includes(cleanQ)) {
          suggestions.push({
            name: d.name,
            subtitle: `Tỉnh / Thành phố • Miền ${d.region}`,
            icon: (d.tourism_types && d.tourism_types[0] ? d.tourism_types[0].icon : '📍'),
            badge: 'Tỉnh thành',
            score: normName === cleanQ ? 100 : (normName.startsWith(cleanQ) ? 80 : 60)
          });
          seen.add(d.name.toLowerCase());
        }
      });

      // 2. Tìm trong danh thắng/highlights của các tỉnh
      allDestinations.forEach(d => {
        (d.highlights || []).forEach(h => {
          const normH = normText(h);
          if (normH.includes(cleanQ) && !seen.has(h.toLowerCase())) {
            suggestions.push({
              name: h,
              subtitle: `Danh lam thắng cảnh • ${d.name}`,
              icon: '✨',
              badge: d.name,
              score: normH === cleanQ ? 70 : (normH.startsWith(cleanQ) ? 50 : 30)
            });
            seen.add(h.toLowerCase());
          }
        });
      });

      // 3. Tìm bổ trợ từ window.VIETNAM_DESTINATIONS nếu có
      if (window.VIETNAM_DESTINATIONS && Array.isArray(window.VIETNAM_DESTINATIONS)) {
        window.VIETNAM_DESTINATIONS.forEach(item => {
          const normItem = normText(item.name);
          if (normItem.includes(cleanQ) && !seen.has(item.name.toLowerCase())) {
            suggestions.push({
              name: item.name,
              subtitle: `Điểm du lịch • ${item.province || item.region || 'Việt Nam'}`,
              icon: item.icon || '📍',
              badge: item.hot ? '🔥 Nổi bật' : null,
              score: normItem === cleanQ ? 65 : (normItem.startsWith(cleanQ) ? 45 : 25)
            });
            seen.add(item.name.toLowerCase());
          }
        });
      }

      // Sắp xếp theo score
      suggestions.sort((a, b) => (b.score || 0) - (a.score || 0));
      suggestions = suggestions.slice(0, 7);
    }

    if (suggestions.length === 0) {
      suggestionsBox.innerHTML = `
        <div style="padding:14px 18px; text-align:center; color:var(--color-text-tertiary); font-size:13px;">
          🇻🇳 Không tìm thấy gợi ý phù hợp.<br><span style="font-size:12px;">Bạn vẫn có thể nhấn Enter để tìm kiếm.</span>
        </div>
      `;
      suggestionsBox.classList.add('show');
      return;
    }

    activeSuggestionIdx = -1;
    suggestionsBox.innerHTML = suggestions.map((item, idx) => `
      <div class="autocomplete-item" data-index="${idx}" data-name="${item.name}">
        <div class="autocomplete-item-icon">${item.icon || '📍'}</div>
        <div class="autocomplete-item-info">
          <div class="autocomplete-item-title">${item.name}</div>
          <div class="autocomplete-item-subtitle">${item.subtitle}</div>
        </div>
        ${item.badge ? `<span class="autocomplete-item-badge">${item.badge}</span>` : ''}
      </div>
    `).join('');

    suggestionsBox.classList.add('show');

    // Click handler for suggestion items
    suggestionsBox.querySelectorAll('.autocomplete-item').forEach(el => {
      el.addEventListener('click', () => {
        selectSuggestion(el.dataset.name);
      });
    });
  }

  function selectSuggestion(name) {
    if (!name) return;
    if (searchInput) searchInput.value = name;
    searchQuery = name;
    closeSuggestions();
    applyFiltersAndRender();
  }

  function closeSuggestions() {
    if (suggestionsBox) {
      suggestionsBox.classList.remove('show');
      activeSuggestionIdx = -1;
    }
  }

  // 5. Setup Search Input & Autocomplete Events
  if (searchInput && suggestionsBox) {
    let debounceTimer;

    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      const val = e.target.value;
      debounceTimer = setTimeout(() => {
        searchQuery = val;
        applyFiltersAndRender();
        renderSuggestions(val);
      }, 150);
    });

    searchInput.addEventListener('focus', () => {
      renderSuggestions(searchInput.value);
    });

    // Bấm phím mũi tên / Enter / Escape
    searchInput.addEventListener('keydown', (e) => {
      const items = suggestionsBox.querySelectorAll('.autocomplete-item');
      if (e.key === 'ArrowDown') {
        if (!suggestionsBox.classList.contains('show')) {
          renderSuggestions(searchInput.value);
          return;
        }
        e.preventDefault();
        activeSuggestionIdx = (activeSuggestionIdx + 1) % items.length;
        items.forEach((it, idx) => it.classList.toggle('active', idx === activeSuggestionIdx));
      } else if (e.key === 'ArrowUp') {
        if (!suggestionsBox.classList.contains('show')) return;
        e.preventDefault();
        activeSuggestionIdx = (activeSuggestionIdx - 1 + items.length) % items.length;
        items.forEach((it, idx) => it.classList.toggle('active', idx === activeSuggestionIdx));
      } else if (e.key === 'Enter') {
        if (suggestionsBox.classList.contains('show')) {
          const activeItem = suggestionsBox.querySelector('.autocomplete-item.active') || items[0];
          if (activeItem) {
            e.preventDefault();
            selectSuggestion(activeItem.dataset.name);
            return;
          }
        }
        closeSuggestions();
        searchQuery = searchInput.value;
        applyFiltersAndRender();
      } else if (e.key === 'Escape') {
        closeSuggestions();
      }
    });

    // Click bên ngoài thì đóng dropdown
    document.addEventListener('click', (e) => {
      if (!searchInput.contains(e.target) && !suggestionsBox.contains(e.target)) {
        closeSuggestions();
      }
    });
  }

  // 6. Setup Sort & Filter Chips
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      applyFiltersAndRender();
    });
  }

  // Listener cho Bộ lọc 1: Vùng miền
  regionChips.forEach(chip => {
    chip.addEventListener('click', () => {
      regionChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentRegion = chip.getAttribute('data-region');
      applyFiltersAndRender();
    });
  });

  // Listener cho Bộ lọc 2: 6 Loại hình du lịch
  categoryChips.forEach(chip => {
    chip.addEventListener('click', () => {
      categoryChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentCategory = chip.getAttribute('data-category');
      applyFiltersAndRender();
    });
  });

  function resetAllFilters() {
    currentRegion = 'all';
    currentCategory = 'all';
    searchQuery = '';
    if (searchInput) searchInput.value = '';
    closeSuggestions();
    regionChips.forEach(c => {
      c.classList.toggle('active', c.getAttribute('data-region') === 'all');
    });
    categoryChips.forEach(c => {
      c.classList.toggle('active', c.getAttribute('data-category') === 'all');
    });
    applyFiltersAndRender();
  }

  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', resetAllFilters);
  }

  const resetBtn = document.getElementById('reset-search-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', resetAllFilters);
  }

  // 7. Detail Modal
  window.openDetailById = function (id) {
    const dest = allDestinations.find(d => d.id === id);
    if (dest) openDetailModal(dest);
  };

  function openDetailModal(dest) {
    activeModalDestination = dest;
    const modalImg = document.getElementById('modal-dest-image');
    if (modalImg) {
      modalImg.src = dest.imageUrl || dest.image_url;
      modalImg.onerror = () => { modalImg.src = 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80'; };
    }
    
    // Hiển thị danh sách loại hình du lịch
    const typeNames = (dest.tourism_types || []).map(t => `${t.icon} ${t.name}`).join(' • ');
    document.getElementById('modal-dest-category').textContent = typeNames || dest.category || 'Du lịch Việt Nam';
    document.getElementById('modal-dest-name').textContent = dest.name;
    document.getElementById('modal-dest-location').textContent = `📍 ${dest.location}`;
    document.getElementById('modal-dest-rating').textContent = dest.region ? `Miền ${dest.region}` : 'Việt Nam';
    document.getElementById('modal-dest-overview').textContent = dest.overview || dest.description;
    document.getElementById('modal-dest-tips').textContent = dest.travelTips || dest.travel_tips || 'Nên chuẩn bị trang phục phù hợp với thời tiết tại địa phương.';
    document.getElementById('modal-dest-ai-tips').textContent = `Điểm đến này phù hợp nhất với hành trình 3 - 5 ngày. AI có thể tối ưu các hoạt động trải nghiệm theo mùa và phong cách của bạn.`;

    const highlightsList = document.getElementById('modal-dest-highlights');
    if (highlightsList) {
      highlightsList.innerHTML = (dest.highlights || []).map(h => `<li>${h}</li>`).join('');
    }

    const cuisineList = document.getElementById('modal-dest-cuisine');
    if (cuisineList) {
      cuisineList.innerHTML = (dest.cuisine || ['Ẩm thực đặc sản địa phương', 'Các món ăn đường phố nổi tiếng']).map(c => `<li>${c}</li>`).join('');
    }

    window.modal?.open ? window.modal.open('dest-detail-modal') : null;
  }

  window.toggleFavorite = async (e, id, name) => {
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
        favoriteIds.add(Number(id));
        btn.textContent = '❤️';
        btn.classList.add('active');
        btn.setAttribute('title', 'Bỏ lưu yêu thích');
        window.toast?.success 
          ? window.toast.success(`Đã thêm ${name || 'điểm đến'} vào danh sách yêu thích`) 
          : alert(`Đã thêm ${name || 'điểm đến'} vào danh sách yêu thích`);
      } else {
        favoriteIds.delete(Number(id));
        btn.textContent = '🤍';
        btn.classList.remove('active');
        btn.setAttribute('title', 'Lưu vào danh sách yêu thích');
        window.toast?.info 
          ? window.toast.info(`Đã xóa ${name || 'điểm đến'} khỏi danh sách yêu thích`) 
          : null;
      }

      // Sync other matching buttons on screen
      document.querySelectorAll(`.favorite-btn[data-dest-id="${id}"]`).forEach(b => {
        if (b !== btn) {
          b.textContent = isFav ? '❤️' : '🤍';
          b.classList.toggle('active', isFav);
          b.setAttribute('title', isFav ? 'Bỏ lưu yêu thích' : 'Lưu vào danh sách yêu thích');
        }
      });
    } catch (err) {
      console.error('Error toggling favorite:', err);
      window.toast?.error ? window.toast.error('Không thể cập nhật danh sách yêu thích') : null;
    }
  };

  // Initial load
  loadDestinations();
});
