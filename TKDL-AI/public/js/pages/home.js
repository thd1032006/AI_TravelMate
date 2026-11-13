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

  // 3. Render Top Destinations
  const destGrid = document.getElementById('home-destinations-grid');
  if (destGrid) {
    try {
      const destinations = await API.destinations.list();
      const top6 = destinations.slice(0, 6);

      destGrid.innerHTML = top6.map(d => `
        <article class="card-destination reveal" onclick="window.location.href='/explore.html?destId=${d.id}'" style="cursor:pointer;border-radius:24px;overflow:hidden;">
          <div class="card-image" style="position:relative;overflow:hidden;aspect-ratio:16/10;border-top-left-radius:24px;border-top-right-radius:24px;">
            <img src="${d.imageUrl}" alt="${d.name}" loading="lazy" style="width:100%;height:100%;object-fit:cover;transition:transform 0.5s ease;">
            <span class="badge" style="position:absolute;top:12px;left:12px;background:rgba(23,43,54,0.75);color:#fff;backdrop-filter:blur(6px);font-size:12px;border-radius:9999px;padding:4px 12px;">
              ${d.category}
            </span>
            <div style="position:absolute;bottom:12px;right:12px;background:rgba(255,255,255,0.92);padding:4px 10px;border-radius:9999px;font-size:12px;font-weight:700;color:var(--color-text-primary);display:flex;align-items:center;gap:3px;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
              ⭐ ${d.rating}
            </div>
          </div>
          <div style="padding:var(--space-5);">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;">
              <h3 style="font-size:18px;font-weight:700;color:var(--color-text-primary);margin:0;word-break:break-word;">${d.name}</h3>
              <span style="font-size:12px;color:var(--color-primary);font-weight:600;white-space:nowrap;">Từ ${d.priceFrom}đ</span>
            </div>
            <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 12px;line-height:1.5;word-break:break-word;overflow:visible;">${d.description}</p>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${(d.highlights || []).slice(0, 2).map(h => `<span style="font-size:11px;background:var(--color-surface-2);color:var(--color-text-secondary);padding:4px 10px;border-radius:9999px;">📍 ${h}</span>`).join('')}
            </div>
          </div>
        </article>
      `).join('');

      if (window.initLucideIcons) window.initLucideIcons();
    } catch (err) {
      console.error('Error loading destinations for home:', err);
    }
  }

  // 4. Render Featured Trips
  const tripsGrid = document.getElementById('home-featured-trips-grid');
  if (tripsGrid) {
    try {
      const trips = [
        {
          id: 1,
          title: 'Khám phá Đà Lạt 4N3Đ - Thành phố ngàn hoa',
          destination: 'Đà Lạt',
          days: 4,
          budget: '4.500.000 đ',
          image: 'https://images.unsplash.com/photo-1573407781507-82536b4c2746?w=800&q=80',
          author: 'Lê Hoàng',
          avatar: 'H',
          likes: 342,
          highlights: ['Săn mây Cầu Đất', 'Máng trượt Datanla', 'Hồ Xuân Hương']
        },
        {
          id: 2,
          title: 'Hội An - Hoài niệm Phố Cổ & Ẩm thực xứ Quảng',
          destination: 'Hội An',
          days: 3,
          budget: '3.800.000 đ',
          image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80',
          author: 'Trần Thảo',
          avatar: 'T',
          likes: 289,
          highlights: ['Chùa Cầu', 'Thả đèn sông Hoài', 'Biển An Bàng']
        },
        {
          id: 3,
          title: 'Phú Quốc 5N4Đ - Thiên đường biển đảo ngọc',
          destination: 'Phú Quốc',
          days: 5,
          budget: '8.500.000 đ',
          image: 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=800&q=80',
          author: 'Nguyễn Minh',
          avatar: 'N',
          likes: 512,
          highlights: ['Bãi Sao', 'Cáp treo Hòn Thơm', 'Sunset Town']
        }
      ];

      tripsGrid.innerHTML = trips.map(t => `
        <article class="community-card reveal">
          <div style="position:relative;overflow:hidden;">
            <img class="community-card-img" src="${t.image}" alt="${t.title}" loading="lazy">
            <span class="badge badge-primary" style="position:absolute;top:12px;left:12px;">${t.destination} • ${t.days} ngày</span>
          </div>
          <div class="community-card-body">
            <div class="community-author">
              <div class="author-avatar">${t.avatar}</div>
              <div>
                <div style="font-size:13px;font-weight:600;color:var(--color-text-primary);">${t.author}</div>
                <div style="font-size:11px;color:var(--color-text-tertiary);">Đã kiểm chứng bởi AI TravelMate</div>
              </div>
            </div>
            <h3 class="community-card-title" style="word-break:break-word;">${t.title}</h3>
            <div style="margin-bottom:12px;font-size:12px;color:var(--color-text-secondary);">
              Dự toán chi phí: <strong style="color:var(--color-primary);">${t.budget}</strong>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px;">
              ${t.highlights.map(h => `<span style="font-size:11px;background:var(--color-surface-2);color:var(--color-text-secondary);padding:3px 10px;border-radius:9999px;">✨ ${h}</span>`).join('')}
            </div>
            <div style="display:flex;gap:8px;margin-top:auto;">
              <a href="/trip-detail.html?id=${t.id}" class="btn btn-secondary btn-sm" style="flex:1;border-radius:14px;">Xem lịch trình</a>
              <a href="/planner.html?copyTrip=${t.id}" class="btn btn-primary btn-sm" style="flex:1;border-radius:14px;">Tùy chỉnh bằng AI</a>
            </div>
          </div>
        </article>
      `).join('');

      if (window.initLucideIcons) window.initLucideIcons();
    } catch (err) {
      console.error('Error loading featured trips:', err);
    }
  }
});
