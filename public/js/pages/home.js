/**
 * Travel Trip - Home Page Script
 * Real Community Featured Trips & Real Community Travel Guides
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

  function getPostTypeLabel(postType) {
    if (postType === 'qa') return 'Hỏi đáp (Q&A)';
    if (postType === 'trip') return 'Lịch trình';
    return 'Cẩm nang trải nghiệm';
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

  // ── 2. Render Real Community Travel Guides (Bài viết cẩm nang thực từ Cộng đồng) ──
  const newsGrid = document.getElementById('home-news-grid');
  if (newsGrid) {
    try {
      const blogRes = await API.community.list({ post_type: 'blog', sort: 'newest' });
      const blogPosts = Array.isArray(blogRes) ? blogRes : (blogRes?.data || []);

      // Ưu tiên tối đa 4 bài Cẩm nang (blog); nếu ít hơn 4, bổ sung thêm bài đã xuất bản thực từ cộng đồng
      const combined = [];
      const seenIds = new Set();
      for (const p of blogPosts) {
        if (!p || seenIds.has(p.id)) continue;
        seenIds.add(p.id);
        combined.push(p);
        if (combined.length >= 4) break;
      }
      if (combined.length < 4) {
        const fallbackList = allPublishedPosts.length
          ? allPublishedPosts
          : await API.community.list({ sort: 'newest' }).then(r => (Array.isArray(r) ? r : (r?.data || []))).catch(() => []);
        for (const p of fallbackList) {
          if (!p || seenIds.has(p.id)) continue;
          seenIds.add(p.id);
          combined.push(p);
          if (combined.length >= 4) break;
        }
      }

      if (combined.length === 0) {
        newsGrid.innerHTML = `
          <div style="grid-column: 1 / -1; text-align:center; padding:40px 24px; background:var(--color-bg-base); border:1px dashed var(--color-border); border-radius:20px; color:var(--color-text-secondary);">
            <div style="font-size:32px;margin-bottom:10px;color:var(--color-primary);"><i class="fa-solid fa-book-open" aria-hidden="true"></i></div>
            <p style="margin:0 0 14px;font-size:15px;">Chưa có bài viết cẩm nang nào từ cộng đồng. Hãy chia sẻ kinh nghiệm chuyến đi đầu tiên của bạn!</p>
            <a href="/community.html?tab=blog" class="btn btn-primary btn-sm" style="border-radius:12px;">Đến trang Cộng đồng đăng bài &rarr;</a>
          </div>
        `;
      } else {
        const placeholderImg = window.ImageHandler?.PLACEHOLDER_SVG || '/images/hero/ha-long.jpg';
        newsGrid.innerHTML = combined.map(p => {
          const rawImg = p.coverImage || (Array.isArray(p.images) ? p.images[0] : '') || '';
          const img = rawImg && !/images\.unsplash\.com/i.test(rawImg) ? rawImg : placeholderImg;
          const postUrl = `/community.html?post=${encodeURIComponent(p.id)}`;
          const topicLabel = getCategoryLabel(p.category);
          const typeLabel = getPostTypeLabel(p.postType);
          const summaryText = (p.description || p.content || 'Kinh nghiệm du lịch thực tế được cộng đồng Travel Trip chia sẻ.').trim();
          const authorName = p.userName || 'Thành viên Travel Trip';
          const dateText = p.createdAt ? new Date(p.createdAt).toLocaleDateString('vi-VN') : 'Gần đây';

          return `
            <article class="card home-guide-card" onclick="window.location.href='${postUrl}'" style="border-radius:18px;overflow:hidden;box-shadow:var(--shadow-sm);background:var(--color-bg-base);border:1px solid var(--color-border);display:flex;flex-direction:column;cursor:pointer;transition:transform 0.25s ease, box-shadow 0.25s ease;">
              <div style="position:relative;aspect-ratio:16/9;overflow:hidden;background:var(--color-bg-tertiary);">
                <img src="${escHome(img)}" alt="${escHome(p.title)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;transition:transform 0.3s ease;" onerror="this.onerror=null;this.src='${escHome(placeholderImg)}';">
                <span class="badge" style="position:absolute;top:10px;left:10px;background:rgba(15,118,110,0.9);color:#fff;font-size:11px;font-weight:700;padding:3px 10px;border-radius:999px;">
                  ${escHome(typeLabel)}
                </span>
              </div>
              <div style="padding:18px;display:flex;flex-direction:column;flex:1;">
                <span style="font-size:11px;font-weight:700;color:var(--color-primary);text-transform:uppercase;margin-bottom:6px;">
                  ${escHome(topicLabel)}
                </span>
                <h3 style="font-size:16px;font-weight:700;color:var(--color-text-primary);margin:0 0 8px;line-height:1.4;word-break:break-word;">
                  ${escHome(p.title)}
                </h3>
                <p style="font-size:13px;color:var(--color-text-secondary);margin:0 0 14px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
                  ${escHome(summaryText)}
                </p>
                <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;color:var(--color-text-tertiary);border-top:1px solid var(--color-border);padding-top:12px;">
                  <span>${escHome(authorName)} · ${escHome(dateText)} · <i class="fa-solid fa-heart" style="color:var(--color-error,#ef4444);" aria-hidden="true"></i> ${Number(p.likes || 0)}</span>
                  <a href="${postUrl}" onclick="event.stopPropagation();" style="color:var(--color-primary);font-weight:600;text-decoration:none;white-space:nowrap;">Đọc tiếp &rarr;</a>
                </div>
              </div>
            </article>
          `;
        }).join('');
      }
    } catch (err) {
      console.error('Error loading community guides for home:', err);
      newsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align:center; padding:32px; color:var(--color-text-secondary);">
          Không tải được cẩm nang cộng đồng. <a href="/community.html?tab=blog" style="color:var(--color-primary);font-weight:600;">Xem trên trang Cộng đồng &rarr;</a>
        </div>
      `;
    }
  }
});
