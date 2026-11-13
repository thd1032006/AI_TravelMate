/**
 * AI TravelMate - Community Feed Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  const gridEl = document.getElementById('community-feed-grid');
  const searchInput = document.getElementById('community-search');
  let communityList = [];

  async function loadCommunity() {
    try {
      communityList = await API.community.list();
      renderFeed(communityList);
    } catch (err) {
      gridEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--color-error);">Lỗi tải cộng đồng: ${err.message}</div>`;
    }
  }

  function renderFeed(list) {
    if (!list || list.length === 0) {
      gridEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--color-text-secondary);">Chưa có chuyến đi công khai nào. Hãy là người đầu tiên chia sẻ!</div>`;
      return;
    }

    gridEl.innerHTML = list.map(item => `
      <article class="community-card reveal visible" style="border-radius:26px;overflow:hidden;">
        <div style="position:relative;height:220px;overflow:hidden;border-top-left-radius:26px;border-top-right-radius:26px;">
          <img class="community-card-img" src="${item.coverImage}" alt="${item.title}" loading="lazy">
          <span class="badge badge-primary" style="position:absolute;top:12px;left:12px;backdrop-filter:blur(6px);border-radius:9999px;padding:4px 12px;">
            ${item.duration} ngày • ${window.formatVND(item.totalBudget)}
          </span>
        </div>

        <div class="community-card-body">
          <div class="community-author">
            <div class="author-avatar">${item.userAvatar || 'U'}</div>
            <div>
              <div style="font-size:14px;font-weight:700;color:var(--color-text-primary);">${item.userName}</div>
              <div style="font-size:11px;color:var(--color-text-tertiary);">Chia sẻ ngày ${window.formatDateVN(item.createdAt)}</div>
            </div>
          </div>

          <h3 class="community-card-title" style="word-break:break-word;">${item.title}</h3>
          
          <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px;">
            ${(item.destinations || []).map(d => `<span style="font-size:11px;background:var(--color-primary-soft);color:var(--color-primary);padding:3px 10px;border-radius:9999px;font-weight:600;">📍 ${d}</span>`).join('')}
          </div>

          <p class="community-card-desc" style="word-break:break-word;overflow:visible;white-space:normal;">${item.description || 'Hành trình tuyệt vời cùng nhiều kỷ niệm đáng nhớ.'}</p>

          <div style="display:flex;gap:8px;margin-top:auto;margin-bottom:16px;">
            <button class="btn btn-secondary btn-sm" onclick="copyTrip(${item.id})" style="flex:1;border-radius:14px;">
              📑 Sao chép lịch trình
            </button>
            <a href="/planner.html?destination=${encodeURIComponent(item.destinations ? item.destinations[0] : 'Đà Lạt')}" class="btn btn-primary btn-sm" style="flex:1;border-radius:14px;">
              ⚡ Tùy chỉnh với AI
            </a>
          </div>

          <div class="community-meta-row">
            <div class="community-stats">
              <span class="stat-pill" style="cursor:pointer;" onclick="likeTrip(event, ${item.id})">
                ❤️ <span class="like-count">${item.likes || 120}</span>
              </span>
              <span class="stat-pill">
                👁️ ${item.views || 450} lượt xem
              </span>
            </div>
            <span style="color:var(--color-text-tertiary);">Đã xác minh</span>
          </div>
        </div>
      </article>
    `).join('');
  }

  // Like Trip
  window.likeTrip = function (e, id) {
    e.stopPropagation();
    const countEl = e.currentTarget.querySelector('.like-count');
    const current = parseInt(countEl.textContent, 10);
    countEl.textContent = current + 1;
    window.toast.success('Đã thả tim cho lịch trình này! ❤️');
  };

  // Copy Trip
  window.copyTrip = function (id) {
    const trip = communityList.find(t => t.id === id);
    window.toast.success(`Đã sao chép "${trip ? trip.title : 'lịch trình'}" thành bản nháp của bạn!`);
    setTimeout(() => {
      window.location.href = '/my-trips.html';
    }, 800);
  };

  // Search input
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      const filtered = communityList.filter(item => 
        item.title.toLowerCase().includes(q) ||
        (item.destinations || []).some(d => d.toLowerCase().includes(q)) ||
        (item.userName && item.userName.toLowerCase().includes(q))
      );
      renderFeed(filtered);
    });
  }

  loadCommunity();
});
