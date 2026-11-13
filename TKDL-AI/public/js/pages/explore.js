/**
 * AI TravelMate - Explore Destinations Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  let allDestinations = [];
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
  const categoryChips = document.querySelectorAll('#category-chips .chip');

  // 1. Fetch all destinations
  async function loadDestinations() {
    try {
      allDestinations = await API.destinations.list();
      applyFiltersAndRender();

      // Check if URL specifies destId to auto-open modal
      const urlParams = new URLSearchParams(window.location.search);
      const destId = urlParams.get('destId');
      if (destId) {
        const target = allDestinations.find(d => d.id == destId);
        if (target) openDetailModal(target);
      }
    } catch (err) {
      cardsContainer.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--color-error);">Lỗi tải dữ liệu điểm đến: ${err.message}</div>`;
    }
  }

  // 2. Filter & Sort Logic
  function applyFiltersAndRender() {
    let filtered = [...allDestinations];

    // Category filter
    if (currentCategory !== 'all') {
      filtered = filtered.filter(d => d.category.toLowerCase().includes(currentCategory.toLowerCase()));
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(d => 
        d.name.toLowerCase().includes(q) || 
        d.location.toLowerCase().includes(q) || 
        d.description.toLowerCase().includes(q) ||
        (d.highlights || []).some(h => h.toLowerCase().includes(q))
      );
    }

    // Sorting
    if (currentSort === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    } else if (currentSort === 'reviews') {
      filtered.sort((a, b) => b.reviewCount - a.reviewCount);
    } else if (currentSort === 'name') {
      filtered.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    }

    renderGrid(filtered);
  }

  // 3. Render Cards
  function renderGrid(list) {
    if (list.length === 0) {
      cardsContainer.style.display = 'none';
      emptyState.style.display = 'block';
      countEl.textContent = 'Không tìm thấy kết quả';
    } else {
      cardsContainer.style.display = 'grid';
      emptyState.style.display = 'none';
      countEl.textContent = `Hiển thị ${list.length} điểm đến ấn tượng`;

      cardsContainer.innerHTML = list.map(d => `
        <article class="card-destination" style="background:var(--color-surface);border:1px solid var(--color-border);border-radius:26px;overflow:hidden;box-shadow:var(--shadow-sm);transition:all var(--transition-base);display:flex;flex-direction:column;">
          <div class="card-image" style="position:relative;overflow:hidden;aspect-ratio:16/10;border-top-left-radius:26px;border-top-right-radius:26px;">
            <img src="${d.imageUrl}" alt="${d.name}" loading="lazy" style="width:100%;height:100%;object-fit:cover;transition:transform 0.4s ease;">
            <span class="badge" style="position:absolute;top:12px;left:12px;background:rgba(23,43,54,0.75);color:#fff;backdrop-filter:blur(6px);font-size:12px;border-radius:9999px;padding:4px 12px;">
              ${d.category}
            </span>
            <button class="favorite-btn" onclick="toggleFavorite(event, ${d.id})" aria-label="Yêu thích" style="position:absolute;top:12px;right:12px;background:rgba(255,255,255,0.9);border:none;border-radius:50%;width:34px;height:34px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:16px;">
              🤍
            </button>
            <div style="position:absolute;bottom:12px;right:12px;background:rgba(255,255,255,0.92);padding:4px 10px;border-radius:9999px;font-size:12px;font-weight:700;color:var(--color-text-primary);box-shadow:0 2px 8px rgba(0,0,0,0.1);">
              ⭐ ${d.rating} (${d.reviewCount})
            </div>
          </div>
          <div style="padding:var(--space-5);display:flex;flex-direction:column;flex:1;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;">
              <h3 style="font-size:18px;font-weight:700;color:var(--color-text-primary);margin:0;word-break:break-word;">${d.name}</h3>
              <span style="font-size:13px;color:var(--color-primary);font-weight:700;white-space:nowrap;">Từ ${d.priceFrom}đ</span>
            </div>
            <p style="font-size:12px;color:var(--color-text-tertiary);margin:0 0 8px;">📍 ${d.location}</p>
            <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 14px;line-height:1.5;flex:1;word-break:break-word;overflow:visible;">
              ${d.description}
            </p>
            
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px;">
              ${(d.highlights || []).slice(0, 3).map(h => `<span style="font-size:11px;background:var(--color-surface-2);color:var(--color-text-secondary);padding:4px 10px;border-radius:9999px;">${h}</span>`).join('')}
            </div>

            <div style="display:flex;gap:8px;margin-top:auto;">
              <button class="btn btn-secondary btn-sm" onclick="openDetailById(${d.id})" style="flex:1;border-radius:14px;">
                Chi tiết
              </button>
              <a href="/planner.html?destination=${encodeURIComponent(d.name)}" class="btn btn-primary btn-sm" style="flex:1;border-radius:14px;">
                Lên lịch AI
              </a>
            </div>
          </div>
        </article>
      `).join('');
    }

    // Toggle clear filters button visibility
    const isFiltered = currentCategory !== 'all' || searchQuery.trim() !== '';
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
    document.getElementById('modal-dest-image').src = dest.imageUrl;
    document.getElementById('modal-dest-category').textContent = dest.category;
    document.getElementById('modal-dest-name').textContent = dest.name;
    document.getElementById('modal-dest-location').textContent = `📍 ${dest.location}`;
    document.getElementById('modal-dest-rating').textContent = `⭐ ${dest.rating} (${dest.reviewCount} đánh giá)`;
    document.getElementById('modal-dest-overview').textContent = dest.overview || dest.description;
    document.getElementById('modal-dest-tips').textContent = dest.travelTips || 'Nên chuẩn bị trang phục phù hợp với thời tiết tại địa phương.';
    document.getElementById('modal-dest-ai-tips').textContent = `Điểm đến này phù hợp nhất với hành trình 3 - 5 ngày. AI có thể tối ưu các hoạt động trải nghiệm theo mùa và phong cách của bạn.`;

    const highlightsList = document.getElementById('modal-dest-highlights');
    highlightsList.innerHTML = (dest.highlights || []).map(h => `<li>${h}</li>`).join('');

    const cuisineList = document.getElementById('modal-dest-cuisine');
    cuisineList.innerHTML = (dest.cuisine || ['Ẩm thực đặc sản địa phương', 'Các món ăn đường phố nổi tiếng']).map(c => `<li>${c}</li>`).join('');

    window.modal.open('dest-detail-modal');
  }

  // Handle "Lập lịch trình với điểm này" from modal
  const createTripBtn = document.getElementById('modal-create-trip-btn');
  if (createTripBtn) {
    createTripBtn.addEventListener('click', () => {
      if (activeModalDestination) {
        window.location.href = `/planner.html?destination=${encodeURIComponent(activeModalDestination.name)}`;
      }
    });
  }

  // Favorite toggle
  window.toggleFavorite = function (e, id) {
    e.stopPropagation();
    const btn = e.currentTarget;
    const isFav = btn.textContent.trim() === '❤️';
    btn.textContent = isFav ? '🤍' : '❤️';
    if (!isFav) {
      window.toast.success('Đã lưu điểm đến vào danh sách yêu thích!');
    } else {
      window.toast.info('Đã xóa khỏi danh sách yêu thích.');
    }
  };

  // 5. Event Listeners for Filters
  categoryChips.forEach(chip => {
    chip.addEventListener('click', () => {
      categoryChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentCategory = chip.dataset.category;
      applyFiltersAndRender();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      applyFiltersAndRender();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      applyFiltersAndRender();
    });
  }

  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', () => {
      currentCategory = 'all';
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      categoryChips.forEach(c => c.classList.toggle('active', c.dataset.category === 'all'));
      applyFiltersAndRender();
    });
  }

  const resetSearchBtn = document.getElementById('reset-search-btn');
  if (resetSearchBtn) {
    resetSearchBtn.addEventListener('click', () => {
      currentCategory = 'all';
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      categoryChips.forEach(c => c.classList.toggle('active', c.dataset.category === 'all'));
      applyFiltersAndRender();
    });
  }

  // Initial load
  loadDestinations();
});
