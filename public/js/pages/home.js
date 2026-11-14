/**
 * AI TravelMate - Home Page Script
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

  // ── 1. Setup quick trip dates (Để TRỐNG ban đầu theo yêu cầu) ──
  const startDateInput = document.getElementById('quick-start-date');
  const endDateInput = document.getElementById('quick-end-date');

  const todayStr = new Date().toISOString().split('T')[0];
  if (startDateInput) {
    startDateInput.min = todayStr;
    startDateInput.value = ''; // Để trống ban đầu
  }
  if (endDateInput) {
    endDateInput.min = todayStr;
    endDateInput.value = ''; // Để trống ban đầu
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

  // ── 2. Autocomplete Điểm đến Việt Nam (Google Style) ──
  const destInput = document.getElementById('quick-destination');
  const destDropdown = document.getElementById('dest-autocomplete-dropdown');
  const destinationsList = window.VIETNAM_DESTINATIONS || [];

  function renderSuggestions(query) {
    if (!destDropdown) return;
    const cleanQuery = removeVietnameseTones(query);

    let matches = [];
    if (!cleanQuery) {
      // Khi vừa click vào input hoặc chưa gõ: hiển thị top điểm đến Hot tại Việt Nam
      matches = destinationsList.filter(d => d.hot).slice(0, 8);
    } else {
      // Lọc các điểm đến & tỉnh thành tại Việt Nam
      matches = destinationsList.filter(d => {
        const cleanName = removeVietnameseTones(d.name);
        const cleanProv = removeVietnameseTones(d.province);
        return cleanName.includes(cleanQuery) || cleanProv.includes(cleanQuery);
      }).slice(0, 8);
    }

    if (matches.length === 0) {
      destDropdown.innerHTML = `
        <div style="padding:14px 18px; text-align:center; color:#94a3b8; font-size:13px;">
          🇻🇳 Không tìm thấy địa danh phù hợp tại Việt Nam.<br><span style="font-size:12px;">Bạn có thể gõ trực tiếp tên địa điểm mong muốn.</span>
        </div>
      `;
      destDropdown.classList.add('show');
      return;
    }

    destDropdown.innerHTML = matches.map((item, idx) => `
      <div class="autocomplete-item" data-index="${idx}" data-name="${item.name}">
        <div class="autocomplete-item-icon">${item.icon || '📍'}</div>
        <div class="autocomplete-item-info">
          <div class="autocomplete-item-title">${item.name}</div>
          <div class="autocomplete-item-subtitle">${item.province ? item.province + ' • ' : ''}${item.region || 'Việt Nam'}</div>
        </div>
        ${item.hot ? '<span class="autocomplete-item-badge">🔥 Nổi bật</span>' : ''}
      </div>
    `).join('');

    destDropdown.classList.add('show');

    // Click event cho từng item
    destDropdown.querySelectorAll('.autocomplete-item').forEach(el => {
      el.addEventListener('click', () => {
        const selectedName = el.dataset.name;
        if (destInput) {
          destInput.value = selectedName;
        }
        destDropdown.classList.remove('show');
      });
    });
  }

  if (destInput && destDropdown) {
    destInput.addEventListener('focus', () => {
      renderSuggestions(destInput.value);
    });

    destInput.addEventListener('input', () => {
      renderSuggestions(destInput.value);
    });

    // Đóng dropdown khi click ra ngoài
    document.addEventListener('click', (e) => {
      if (!destInput.contains(e.target) && !destDropdown.contains(e.target)) {
        destDropdown.classList.remove('show');
      }
    });

    // Bắt phím Escape hoặc Enter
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
  }

  // ── 3. Thu thập dữ liệu form và Xử lý 2 nút: Tự tạo & Nhờ AI ──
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
    // 1. Kiểm tra đăng nhập bắt buộc
    if (typeof window.AuthGuard !== 'undefined' && !window.AuthGuard.isLoggedIn()) {
      const promptText = mode === 'self'
        ? 'Bạn cần đăng nhập tài khoản để tự thiết lập lịch trình cá nhân hóa và đồng bộ với bản đồ du lịch!'
        : 'Bạn cần đăng nhập tài khoản để AI TravelMate tạo và lưu trữ kế hoạch du lịch thông minh cho bạn!';
      window.AuthGuard.showLoginModal(promptText);
      return;
    }

    // 2. Validate dữ liệu
    const data = collectFormData();
    if (!data.destination) {
      if (window.toast) window.toast.error('Vui lòng nhập hoặc chọn điểm đến tại Việt Nam');
      else alert('Vui lòng nhập hoặc chọn điểm đến tại Việt Nam');
      if (destInput) destInput.focus();
      return;
    }

    if (data.startDate && data.endDate && new Date(data.endDate) < new Date(data.startDate)) {
      if (window.toast) window.toast.error('Ngày kết thúc không được trước ngày bắt đầu');
      else alert('Ngày kết thúc không được trước ngày bắt đầu');
      return;
    }

    // 3. Lưu vào sessionStorage để truyền sang trang Planner
    const draft = {
      ...data,
      mode: mode // 'self' hoặc 'ai'
    };
    sessionStorage.setItem('travelmate_quick_draft', JSON.stringify(draft));

    // 4. Chuyển hướng đến Planner với mode tương ứng
    if (mode === 'self') {
      if (window.toast) window.toast.success(`Đang mở giao diện tự thiết lập lịch trình cho ${data.destination}...`);
      setTimeout(() => {
        window.location.href = `/planner.html?mode=manual&destination=${encodeURIComponent(data.destination)}`;
      }, 350);
    } else {
      if (window.toast) window.toast.success(`Trợ lý AI đang thiết kế lịch trình tối ưu cho ${data.destination}...`);
      setTimeout(() => {
        window.location.href = `/planner.html?mode=ai&destination=${encodeURIComponent(data.destination)}`;
      }, 350);
    }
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

  // 3. Render Top Destinations (Khám phá vẻ đẹp Việt Nam)
  const destGrid = document.getElementById('home-destinations-grid');
  if (destGrid) {
    try {
      const destinations = await API.destinations.list();
      
      // Ưu tiên hiển thị Bắc Ninh, Đà Lạt, Hội An, Phú Quốc, Hà Nội...
      const sorted = [...destinations].sort((a, b) => {
        if (a.name === 'Bắc Ninh') return -1;
        if (b.name === 'Bắc Ninh') return 1;
        return (b.rating || 0) - (a.rating || 0);
      });

      const top6 = sorted.slice(0, 6);

      destGrid.innerHTML = top6.map(d => {
        const bgImg = d.imageUrl || d.banner_url || 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80';
        const formattedPrice = Number(d.priceFrom || d.price_from || 350000).toLocaleString('vi-VN');

        return `
          <article class="card-destination reveal visible" onclick="window.location.href='/destination-detail.html?id=${d.id}'" style="cursor:pointer;border-radius:24px;overflow:hidden;box-shadow:var(--shadow-sm);transition:transform 0.3s ease, box-shadow 0.3s ease;">
            <div class="card-image" style="position:relative;overflow:hidden;aspect-ratio:16/10;border-top-left-radius:24px;border-top-right-radius:24px;background:#f1f5f9;">
              <img src="${bgImg}" alt="${d.name}" loading="lazy" style="width:100%;height:100%;object-fit:cover;transition:transform 0.5s ease;" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80';">
              <span class="badge" style="position:absolute;top:12px;left:12px;background:rgba(23,43,54,0.8);color:#fff;backdrop-filter:blur(6px);font-size:12px;border-radius:9999px;padding:4px 12px;font-weight:600;">
                ${d.category || 'Tỉnh thành'}
              </span>
              <div style="position:absolute;bottom:12px;right:12px;background:rgba(255,255,255,0.95);padding:4px 10px;border-radius:9999px;font-size:12px;font-weight:700;color:var(--color-text-primary);display:flex;align-items:center;gap:3px;box-shadow:0 2px 8px rgba(0,0,0,0.15);">
                ⭐ ${d.rating || 4.8}
              </div>
            </div>
            <div style="padding:var(--space-5);background:#ffffff;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;">
                <h3 style="font-size:18px;font-weight:700;color:var(--color-text-primary);margin:0;word-break:break-word;">
                  ${d.name}
                </h3>
                <span style="font-size:12px;color:var(--color-primary);font-weight:700;white-space:nowrap;">
                  Từ ${formattedPrice}đ
                </span>
              </div>
              <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 12px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
                ${d.description || d.overview || 'Khám phá văn hóa, cảnh sắc và danh lam thắng cảnh đặc sắc.'}
              </p>
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;justify-content:space-between;">
                <div style="display:flex;gap:4px;flex-wrap:wrap;">
                  ${(d.highlights || []).slice(0, 2).map(h => `
                    <span style="font-size:11px;background:var(--color-surface-2);color:var(--color-text-secondary);padding:3px 9px;border-radius:9999px;">
                      📍 ${h}
                    </span>
                  `).join('')}
                </div>
                <span style="font-size:12px;color:var(--color-primary);font-weight:600;display:flex;align-items:center;gap:2px;">
                  Chi tiết &rarr;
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

  // 4. Render Featured Trips (Lịch trình mẫu & Nổi bật)
  const tripsGrid = document.getElementById('home-featured-trips-grid');
  if (tripsGrid) {
    try {
      let communityList = [];
      try {
        communityList = await API.community.list();
      } catch (e) {
        communityList = [];
      }

      // Nếu có bài viết từ database thì map, nếu chưa có thì dùng bộ chuẩn bị sẵn
      const tripsToDisplay = (communityList && communityList.length > 0) ? communityList.slice(0, 3) : [
        {
          id: 1,
          title: 'Khám phá Đà Lạt 4N3Đ - Thành phố ngàn hoa',
          destination: 'Đà Lạt',
          duration: 4,
          total_budget: 4500000,
          cover_image: 'https://images.unsplash.com/photo-1573407781507-82536b4c2746?w=800&q=80',
          author_name: 'Lê Hoàng',
          likes: 342,
          tags: ['Săn mây Cầu Đất', 'Máng trượt Datanla', 'Hồ Xuân Hương']
        },
        {
          id: 2,
          title: 'Hội An - Hoài niệm Phố Cổ & Ẩm thực xứ Quảng',
          destination: 'Hội An',
          duration: 3,
          total_budget: 3800000,
          cover_image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80',
          author_name: 'Trần Thảo',
          likes: 289,
          tags: ['Chùa Cầu', 'Thả đèn sông Hoài', 'Biển An Bàng']
        },
        {
          id: 3,
          title: 'Bắc Ninh 2N1Đ - Cái nôi Kinh Bắc & Đền chùa cổ kính',
          destination: 'Bắc Ninh',
          duration: 2,
          total_budget: 1800000,
          cover_image: 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&q=80',
          author_name: 'Bùi Thị Hải Trang',
          likes: 412,
          tags: ['Chùa Phật Tích', 'Đền Bà Chúa Kho', 'Quan họ']
        }
      ];

      tripsGrid.innerHTML = tripsToDisplay.map(t => {
        const coverImg = t.cover_image || t.image || 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80';
        const author = t.author_name || t.author || 'Thành viên cộng đồng';
        const avatarLetter = author[0].toUpperCase();
        const durationText = t.duration ? `${t.duration} ngày` : '3 ngày';
        const budgetText = t.total_budget ? `${Number(t.total_budget).toLocaleString('vi-VN')} đ` : (t.budget || '3.500.000 đ');
        const tagList = Array.isArray(t.tags) ? t.tags : (typeof t.tags === 'string' ? JSON.parse(t.tags || '[]') : (t.highlights || []));

        return `
          <article class="community-card reveal visible" style="border-radius:24px;overflow:hidden;box-shadow:var(--shadow-sm);transition:transform 0.3s ease;">
            <div style="position:relative;overflow:hidden;aspect-ratio:16/10;background:#f1f5f9;">
              <img class="community-card-img" src="${coverImg}" alt="${t.title}" loading="lazy" style="width:100%;height:100%;object-fit:cover;" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80';">
              <span class="badge badge-primary" style="position:absolute;top:12px;left:12px;background:rgba(8,145,178,0.9);color:#fff;backdrop-filter:blur(6px);font-size:12px;font-weight:600;">
                ${t.destination || 'Việt Nam'} • ${durationText}
              </span>
              <div style="position:absolute;bottom:12px;right:12px;background:rgba(255,255,255,0.92);padding:4px 10px;border-radius:9999px;font-size:12px;font-weight:700;color:var(--color-text-primary);">
                ❤️ ${t.likes || 120} lượt thích
              </div>
            </div>
            <div class="community-card-body" style="padding:20px;background:#ffffff;display:flex;flex-direction:column;flex:1;">
              <div class="community-author" style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">
                <div class="author-avatar" style="width:34px;height:34px;border-radius:50%;background:var(--color-primary);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:14px;">
                  ${avatarLetter}
                </div>
                <div>
                  <div style="font-size:13px;font-weight:700;color:var(--color-text-primary);">${author}</div>
                  <div style="font-size:11px;color:var(--color-text-tertiary);">Chia sẻ từ Cộng đồng AI TravelMate</div>
                </div>
              </div>
              <h3 class="community-card-title" style="font-size:16px;font-weight:700;color:var(--color-text-primary);margin:0 0 8px;line-height:1.4;word-break:break-word;">
                ${t.title}
              </h3>
              <div style="margin-bottom:12px;font-size:13px;color:var(--color-text-secondary);">
                Dự toán chi phí: <strong style="color:var(--color-primary);font-weight:700;">${budgetText}</strong>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px;">
                ${tagList.slice(0, 3).map(h => `<span style="font-size:11px;background:var(--color-surface-2);color:var(--color-text-secondary);padding:3px 9px;border-radius:9999px;">✨ ${h}</span>`).join('')}
              </div>
              <div style="display:flex;gap:8px;margin-top:auto;">
                <a href="/trip-detail.html?id=${t.id}" class="btn btn-secondary btn-sm" style="flex:1;border-radius:14px;text-align:center;">Xem lịch trình</a>
                <a href="/planner.html?copyTrip=${t.id}" class="btn btn-primary btn-sm" style="flex:1;border-radius:14px;text-align:center;">Sao chép bằng AI</a>
              </div>
            </div>
          </article>
        `;
      }).join('');

      if (window.initLucideIcons) window.initLucideIcons();
    } catch (err) {
      console.error('Error loading featured trips:', err);
    }
  }
});
