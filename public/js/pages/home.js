/**
 * Travel Trip - Home Page Script
 * Real Community Featured Trips
 */

document.addEventListener('DOMContentLoaded', async () => {
  function escHome(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));
  }

  const CATEGORY_LABELS = {
    SEA: 'Biển & Hải đảo',
    MOU: 'Núi & Cao nguyên',
    ECO: 'Khám phá & Sinh thái',
    HER: 'Di sản & Văn hóa',
    RIV: 'Sông nước & Miệt vườn',
    URB: 'Đô thị & Giải trí',
    SPI: 'Tâm linh & Tín ngưỡng',
    CRA: 'Làng nghề & Trải nghiệm',
    beach: 'Biển & Hải đảo',
    mountain: 'Núi & Cao nguyên',
    culture: 'Di sản & Văn hóa',
    food: 'Đô thị & Ẩm thực',
    general: 'Cẩm nang cộng đồng'
  };

  function getCategoryLabel(cat) {
    return CATEGORY_LABELS[cat] || (cat ? String(cat) : 'Cẩm nang cộng đồng');
  }

  // ── 1. Render Featured Community Trips (Lịch trình thực từ Database) ──
  const tripsGrid = document.getElementById('home-featured-trips-grid');
  let allPublishedPosts = [];
  if (tripsGrid) {
    try {
      const communityList = await API.community.list({ sort: 'newest' });
      allPublishedPosts = Array.isArray(communityList) ? communityList : (communityList?.data || []);
      const tripFirst = [
        ...allPublishedPosts.filter(p => p.postType === 'trip'),
        ...allPublishedPosts.filter(p => p.postType !== 'trip')
      ];
      const tripsToDisplay = tripFirst.slice(0, 3);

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
                ${coverImg ? `<img src="${escHome(coverImg)}" alt="${escHome(t.title)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;" onerror="this.hidden=true">` : ''}
                <span class="badge" style="position:absolute;top:12px;left:12px;background:rgba(11,18,32,0.8);color:#5EEAD4;font-size:12px;font-weight:600;padding:4px 12px;border-radius:999px;">
                  ${escHome(t.title.includes(' - ') ? t.title.split(' - ')[0] : getCategoryLabel(t.category))} • ${durationText}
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
      tripsGrid.textContent = 'Không tải được bài viết cộng đồng. ';
      const retry = document.createElement('button');
      retry.textContent = 'Thử lại';
      retry.onclick = () => location.reload();
      tripsGrid.append(retry);
    }
  }
});
