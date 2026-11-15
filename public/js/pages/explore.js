/**
 * AI TravelMate - Explore Destinations Script (Gody.vn style)
 */

document.addEventListener('DOMContentLoaded', async () => {
  let allDestinations = [];
  let currentRegion = 'all';
  let currentCategory = 'all';
  let searchQuery = '';
  let currentSort = 'popular';
  let activeModalDestination = null;

  const cardsContainer = document.getElementById('explore-cards-container');
  const countEl = document.getElementById('results-count');
  const emptyState = document.getElementById('empty-state');
  const searchInput = document.getElementById('dest-search-input');
  const sortSelect = document.getElementById('dest-sort-select');
  const clearFiltersBtn = document.getElementById('clear-filters-btn');
  const regionChips = document.querySelectorAll('#region-chips .chip');
  const categoryChips = document.querySelectorAll('#category-chips .chip');

  // 1. Fetch all destinations
  async function loadDestinations() {
    try {
      allDestinations = await API.destinations.list();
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
        categoryChips.forEach(c => {
          if (c.getAttribute('data-category') === catParam) {
            c.classList.add('active');
            currentCategory = catParam;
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

  // 2. Filter & Sort Logic (Hỗ trợ độc lập hoặc kết hợp cả 2 bộ lọc)
  function applyFiltersAndRender() {
    let filtered = [...allDestinations];

    // Bộ lọc 1: Vùng miền (Bắc, Trung, Nam)
    if (currentRegion !== 'all') {
      const regLower = currentRegion.toLowerCase();
      filtered = filtered.filter(d => {
        if (!d.region) return false;
        const dReg = d.region.toLowerCase();
        return dReg === regLower || dReg.includes(regLower) || (regLower === 'bắc' && dReg.includes('bac'));
      });
    }

    // Bộ lọc 2: Loại hình / Trải nghiệm
    if (currentCategory !== 'all') {
      const catLower = currentCategory.toLowerCase();
      filtered = filtered.filter(d => {
        const dCat = (d.category || '').toLowerCase();
        const dDesc = (d.description || '').toLowerCase();
        const dName = (d.name || '').toLowerCase();

        if (catLower.includes('biển') || catLower.includes('đảo')) {
          return dCat.includes('biển') || dCat.includes('đảo');
        }
        if (catLower.includes('văn hóa') || catLower.includes('lịch sử')) {
          return dCat.includes('văn hóa') || dCat.includes('lịch sử');
        }
        if (catLower.includes('thiên nhiên') || catLower.includes('núi')) {
          return dCat.includes('thiên nhiên') || dCat.includes('núi') || dCat.includes('trekking');
        }
        if (catLower.includes('nghỉ dưỡng') || catLower.includes('check-in')) {
          return dCat.includes('nghỉ dưỡng') || dCat.includes('check-in');
        }
        if (catLower.includes('ẩm thực') || catLower.includes('đô thị')) {
          return dCat.includes('ẩm thực') || dCat.includes('đô thị');
        }

        return dCat.includes(catLower) || dDesc.includes(catLower) || dName.includes(catLower);
      });
    }

    // Search query filter (Vietnamese-aware search - có dấu/không dấu)
    if (searchQuery.trim()) {
      const q = searchQuery.trim();
      filtered = filtered.filter(d => {
        // Use Vietnamese search utility if available
        if (window.StringUtils && window.StringUtils.vietnameseSearch) {
          return window.StringUtils.vietnameseSearch(d.name, q) || 
                 window.StringUtils.vietnameseSearch(d.location, q) ||
                 (d.description && window.StringUtils.vietnameseSearch(d.description, q)) ||
                 (d.highlights || []).some(h => window.StringUtils.vietnameseSearch(h, q));
        }
        // Fallback to regular search
        const qLower = q.toLowerCase();
        return d.name.toLowerCase().includes(qLower) || 
               d.location.toLowerCase().includes(qLower) || 
               (d.description && d.description.toLowerCase().includes(qLower)) ||
               (d.highlights || []).some(h => h.toLowerCase().includes(qLower));
      });
    }

    // Sorting
    if (currentSort === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    } else if (currentSort === 'reviews') {
      filtered.sort((a, b) => (b.reviewCount || b.review_count || 0) - (a.reviewCount || a.review_count || 0));
    } else if (currentSort === 'name') {
      filtered.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    } else {
      // Default: Phổ biến nhất (Rating cao & nhiều review)
      filtered.sort((a, b) => ((b.rating || 0) * 1000 + (b.reviewCount || 0)) - ((a.rating || 0) * 1000 + (a.reviewCount || 0)));
    }

    renderGrid(filtered);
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
        const formattedPrice = Number(d.priceFrom || d.price_from || 0).toLocaleString('vi-VN');
        const regionText = d.region ? (d.region === 'Bắc' ? 'Miền Bắc' : (d.region === 'Trung' ? 'Miền Trung' : 'Miền Nam')) : '';
        const badgeLabel = regionText ? `${regionText} • ${d.category || 'Du lịch'}` : (d.category || 'Điểm đến');
        const reviewCountText = Number(d.reviewCount || d.review_count || 500).toLocaleString('vi-VN');

        return `
          <article class="card-destination" style="background:#ffffff;border:1px solid var(--color-border);border-radius:24px;overflow:hidden;box-shadow:var(--shadow-sm);transition:all 0.3s ease;display:flex;flex-direction:column;">
            <div class="card-image" style="position:relative;overflow:hidden;aspect-ratio:16/10;background:#f1f5f9;">
              <img src="${bgImg}" alt="${d.name}" loading="lazy" style="width:100%;height:100%;object-fit:cover;transition:transform 0.5s ease;" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80';">
              <span class="badge" style="position:absolute;top:12px;left:12px;background:rgba(15,23,42,0.82);color:#fff;backdrop-filter:blur(6px);font-size:12px;border-radius:9999px;padding:4px 12px;font-weight:600;">
                ${badgeLabel}
              </span>
              <button class="favorite-btn" onclick="toggleFavorite(event, ${d.id})" aria-label="Yêu thích" style="position:absolute;top:12px;right:12px;background:rgba(255,255,255,0.92);border:none;border-radius:50%;width:34px;height:34px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:15px;box-shadow:0 2px 6px rgba(0,0,0,0.15);">
                🤍
              </button>
              <div style="position:absolute;bottom:12px;right:12px;background:rgba(255,255,255,0.95);padding:4px 12px;border-radius:9999px;font-size:12px;font-weight:700;color:var(--color-text-primary);box-shadow:0 2px 8px rgba(0,0,0,0.12);display:flex;align-items:center;gap:4px;">
                <span style="color:#f59e0b;">⭐ ${d.rating || 4.8}</span>
                <span style="color:#64748b;font-weight:500;">(${reviewCountText})</span>
              </div>
            </div>

            <div style="padding:22px;display:flex;flex-direction:column;flex:1;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;gap:8px;">
                <h3 style="font-size:20px;font-weight:800;color:var(--color-text-primary);margin:0;word-break:break-word;">
                  ${d.name}
                </h3>
                <span style="font-size:13px;color:var(--color-primary);font-weight:700;white-space:nowrap;background:var(--color-primary-soft);padding:3px 8px;border-radius:8px;">
                  Từ ${formattedPrice} đ
                </span>
              </div>
              <p style="font-size:12px;color:var(--color-text-tertiary);margin:0 0 10px;display:flex;align-items:center;gap:4px;">
                <span>📍</span> <span>${d.location}</span>
              </p>
              <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 14px;line-height:1.55;flex:1;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
                ${d.description || d.overview || ''}
              </p>
              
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

  // 4. Detail Modal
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
    document.getElementById('modal-dest-category').textContent = dest.category;
    document.getElementById('modal-dest-name').textContent = dest.name;
    document.getElementById('modal-dest-location').textContent = `📍 ${dest.location}`;
    document.getElementById('modal-dest-rating').textContent = `⭐ ${dest.rating} (${dest.reviewCount || dest.review_count || 0} đánh giá)`;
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

  // 5. Setup Event Listeners
  if (searchInput) {
    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        searchQuery = e.target.value;
        applyFiltersAndRender();
      }, 250);
    });
  }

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

  // Listener cho Bộ lọc 2: Loại hình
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

  window.toggleFavorite = (e, id) => {
    e.stopPropagation();
    const btn = e.currentTarget;
    const isFav = btn.textContent.includes('❤️');
    btn.textContent = isFav ? '🤍' : '❤️';
    window.toast?.info ? window.toast.info(isFav ? 'Đã bỏ lưu điểm đến' : 'Đã thêm vào danh sách yêu thích!') : null;
  };

  // Initial load
  loadDestinations();
});
