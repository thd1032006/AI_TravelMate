/**
 * AI TravelMate - Home Page Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Setup quick trip dates (Default: tomorrow -> 4 days later)
  const startDateInput = document.getElementById('quick-start-date');
  const endDateInput = document.getElementById('quick-end-date');

  const today = new Date();
  const startDefault = new Date(today);
  startDefault.setDate(today.getDate() + 7);
  const endDefault = new Date(startDefault);
  endDefault.setDate(startDefault.getDate() + 3);

  if (startDateInput) {
    startDateInput.min = today.toISOString().split('T')[0];
    startDateInput.value = startDefault.toISOString().split('T')[0];
  }
  if (endDateInput) {
    endDateInput.min = startDefault.toISOString().split('T')[0];
    endDateInput.value = endDefault.toISOString().split('T')[0];
  }

  if (startDateInput && endDateInput) {
    startDateInput.addEventListener('change', () => {
      endDateInput.min = startDateInput.value;
      if (new Date(endDateInput.value) <= new Date(startDateInput.value)) {
        const next = new Date(startDateInput.value);
        next.setDate(next.getDate() + 3);
        endDateInput.value = next.toISOString().split('T')[0];
      }
    });
  }

  // 2. Handle quick trip form submission
  const quickForm = document.getElementById('hero-quick-form');
  if (quickForm) {
    quickForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const destination = document.getElementById('quick-destination').value.trim();
      const startDate = document.getElementById('quick-start-date').value;
      const endDate = document.getElementById('quick-end-date').value;
      const travelers = document.getElementById('quick-travelers').value;
      const budget = document.getElementById('quick-budget').value;

      if (!destination) {
        window.toast.error('Vui lòng nhập điểm đến mong muốn');
        return;
      }

      if (new Date(endDate) < new Date(startDate)) {
        window.toast.error('Ngày kết thúc không được trước ngày bắt đầu');
        return;
      }

      // Save to sessionStorage so Planner page seamlessly receives it
      const quickDraft = {
        destination,
        startDate,
        endDate,
        travelers: parseInt(travelers, 10),
        budget: parseInt(budget, 10)
      };
      sessionStorage.setItem('travelmate_quick_draft', JSON.stringify(quickDraft));

      window.toast.success(`Đang chuyển dữ liệu đến bộ lập lịch AI cho ${destination}...`);
      setTimeout(() => {
        window.location.href = `/planner.html?destination=${encodeURIComponent(destination)}`;
      }, 400);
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
