/* global API */
/**
 * Shared renderer for curated discovery sections:
 * - Nổi bật (approved posts/reviews >= 4 stars, NO fake content)
 * - Được quan tâm gần đây (posts matching user's recent reactions/comments, NO fake content)
 * - Sinh thái & thiên nhiên
 * - Ẩm thực địa phương
 * Reference-only: NO itinerary scheduling buttons on Explore cards; double-click reads full post.
 */
(function (global) {
  'use strict';

  const NEUTRAL_PLACEHOLDER_SVG =
    'data:image/svg+xml;charset=UTF-8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" fill="none">' +
      '<rect width="640" height="360" fill="#E2E8F0"/>' +
      '<path d="M180 250l85-95 70 72 52-55 93 78H180z" fill="#CBD5E1"/>' +
      '<circle cx="240" cy="122" r="24" fill="#CBD5E1"/>' +
      '<text x="320" y="305" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="16" font-weight="600" fill="#64748B">Chưa có ảnh xác minh</text>' +
      '</svg>'
    );

  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function safeHref(url) {
    if (!url) return null;
    if (typeof url === 'string' && (url.startsWith('/uploads/') || url.startsWith('/images/') || url.startsWith('/'))) {
      return url;
    }
    try {
      const parsed = new URL(url, location.origin);
      return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : null;
    } catch {
      return null;
    }
  }

  function authorLabel(item) {
    if (global.TravelPostReader?.displayAuthorName) {
      return global.TravelPostReader.displayAuthorName(item.userId, item.userName);
    }
    return item.isMine ? 'Tôi' : (item.userName || 'Thành viên');
  }

  function renderPostCard(item, { onUpdated } = {}) {
    const card = el('article', null, 'tt-curated-card tt-post-card');
    card.dataset.postId = String(item.id || item.communityPostId || '');
    card.title = 'Nhấp đúp để xem bài viết chi tiết';
    card.style.cssText = 'display:flex;flex-direction:column;border-radius:16px;overflow:hidden;background:var(--color-surface);border:1px solid var(--color-border);box-shadow:var(--shadow-sm);cursor:pointer;transition:transform 0.2s ease,border-color 0.2s ease;';

    const coverUrl = safeHref(item.coverImage || item.image_url);
    if (coverUrl) {
      const figure = el('div');
      figure.style.cssText = 'position:relative;aspect-ratio:16/10;background:var(--color-surface-2);overflow:hidden;';
      const img = document.createElement('img');
      global.ReviewMedia?.bind(img,item);
      img.src = coverUrl;
      img.alt = item.title || item.name || 'Cẩm nang trải nghiệm';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
      img.addEventListener('error', () => { figure.style.display = 'none'; }, { once: true });
      figure.append(img);

      const catBadge = el('span', item.categoryLabel || 'Cẩm nang trải nghiệm');
      catBadge.style.cssText = 'position:absolute;top:10px;left:10px;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;background:rgba(15,118,110,0.88);color:#fff;backdrop-filter:blur(4px);';
      figure.append(catBadge);

      const imgCount = item.galleryCount ?? item.images?.length ?? 0;
      if (imgCount > 1) {
        const cntBadge = el('span');
        cntBadge.innerHTML = `<i class="fa-regular fa-images" aria-hidden="true"></i> ${imgCount}`;
        cntBadge.style.cssText = 'position:absolute;bottom:8px;right:8px;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:rgba(15,23,42,0.82);color:#fff;';
        figure.append(cntBadge);
      }
      card.append(figure);
    }

    const body = el('div');
    body.style.cssText = 'padding:14px;display:flex;flex-direction:column;gap:6px;flex:1;';

    const locRow = el('div');
    locRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;';
    const locTag = el('span', [item.placeName, item.destination_name].filter(Boolean).join(' · ') || 'Việt Nam');
    locTag.style.cssText = 'font-size:11.5px;font-weight:600;color:var(--color-primary);';
    locRow.append(locTag);
    if (!coverUrl) {
      const catMini = el('span', 'Cẩm nang trải nghiệm');
      catMini.style.cssText = 'font-size:10.5px;font-weight:700;padding:2px 8px;border-radius:999px;background:var(--color-primary-soft);color:var(--color-primary);';
      locRow.append(catMini);
    }
    body.append(locRow);

    const title = el('h4', item.title || item.name);
    title.style.cssText = 'margin:0;font-size:15.5px;font-weight:700;color:var(--color-text-primary);line-height:1.38;';
    body.append(title);

    if (item.rating) {
      const ratingWrap = el('div');
      ratingWrap.innerHTML = global.TravelPostReader?.formatRatingPillHtml?.(item.rating) || '';
      if (ratingWrap.innerHTML) body.append(ratingWrap);
    }

    const snippet = item.description || item.content || '';
    if (snippet) {
      const desc = el('p', snippet.length > 125 ? `${snippet.slice(0, 125).trimEnd()}…` : snippet);
      desc.style.cssText = 'margin:0;font-size:13px;color:var(--color-text-secondary);line-height:1.5;';
      body.append(desc);
    }

    const footer = el('div');
    footer.style.cssText = 'margin-top:auto;padding-top:10px;border-top:1px solid var(--color-border);display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;color:var(--color-text-secondary);';
    const author = authorLabel(item);
    const metaLeft = el('span');
    metaLeft.innerHTML = `<strong style="color:var(--color-text-primary);">${author.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}</strong> · <i class="fa-regular fa-heart" aria-hidden="true"></i> ${item.likes || 0} · <i class="fa-regular fa-comment" aria-hidden="true"></i> ${item.commentsCount || 0}`;
    if (Number(item.userId) > 0) {
      const link = el('a');
      link.href = '/traveler.html?id=' + Number(item.userId);
      link.setAttribute('aria-label', 'Xem hồ sơ ' + author);
      const avatar = item.userAvatar || item.user_avatar || '';
      if (/^\/api\/auth\/photos\/[a-f0-9-]+\.webp$/i.test(avatar)) {
        const img = el('img');
        img.src = avatar;
        img.alt = '';
        img.width = img.height = 24;
        img.loading = 'lazy';
        img.style.cssText = 'border-radius:50%;vertical-align:middle;display:inline;margin-right:5px';
        link.append(img);
      }
      link.append(metaLeft.querySelector('strong'));
      metaLeft.prepend(link);
    }
    const readHint = el('button', 'Xem bài viết', 'btn btn-ghost btn-sm');
    readHint.type = 'button';
    readHint.style.cssText = 'padding:3px 9px;font-size:12px;color:var(--color-primary);';
    const openPost = () => {
      const postId = item.id || item.communityPostId;
      if (!postId) return;
      if (global.TravelPostReader?.open) {
        global.TravelPostReader.open(postId, { showRating: true, onUpdated });
      } else {
        location.assign(`/community.html?post=${postId}`);
      }
    };
    readHint.addEventListener('click', e => {
      e.stopPropagation();
      openPost();
    });
    card.addEventListener('dblclick', e => {
      if (e.target.closest('a, button')) return;
      openPost();
    });

    footer.append(metaLeft, readHint);
    body.append(footer);
    card.append(body);
    return card;
  }

  function renderCard(item, options = {}) {
    if (item?.entity_type === 'post') {
      return renderPostCard(item, options);
    }

    const card = el('article', null, 'tt-curated-card');
    card.style.cssText = 'display:flex;flex-direction:column;border-radius:16px;overflow:hidden;background:var(--color-surface);border:1px solid var(--color-border);box-shadow:var(--shadow-sm);';

    const figure = el('div');
    figure.style.cssText = 'position:relative;aspect-ratio:16/10;background:var(--color-surface-2);overflow:hidden;';
    const img = document.createElement('img');
    const validImgUrl = item.image_url && !/images\.unsplash\.com/i.test(item.image_url) ? safeHref(item.image_url) : null;
    img.src = validImgUrl || NEUTRAL_PLACEHOLDER_SVG;
    img.alt = validImgUrl
      ? `Ảnh thực tế ${item.name || 'địa điểm du lịch'}${item.destination_name ? ` tại ${item.destination_name}` : ''}`
      : `Chưa có ảnh xác minh cho ${item.name || 'địa điểm du lịch'}`;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
    img.addEventListener('error', () => { img.src = NEUTRAL_PLACEHOLDER_SVG; }, { once: true });
    figure.append(img);

    if (item.featured_tourism_type?.name || item.popularityBadge) {
      const pop = el('span', null);
      if (item.featured_tourism_type?.name) {
        if (item.featured_tourism_type.icon && String(item.featured_tourism_type.icon).startsWith('fa-')) {
          pop.innerHTML = `<i class="${item.featured_tourism_type.icon}" aria-hidden="true"></i> `;
        }
        pop.append(document.createTextNode(item.featured_tourism_type.name));
      } else {
        pop.textContent = item.popularityBadge;
      }
      pop.style.cssText = 'position:absolute;top:10px;left:10px;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;background:rgba(15,23,42,0.82);color:#fff;display:inline-flex;align-items:center;gap:5px;';
      figure.append(pop);
    }
    if (validImgUrl && item.image_attribution) {
      const attr = el('span', item.image_license ? `Ảnh: ${item.image_license}` : 'Ảnh đã xác minh');
      attr.title = item.image_attribution;
      attr.style.cssText = 'position:absolute;bottom:6px;right:8px;padding:2px 7px;border-radius:6px;font-size:10px;background:rgba(15,23,42,0.72);color:#e2e8f0;';
      figure.append(attr);
    } else if (!validImgUrl) {
      const missingTag = el('span', 'Chưa có ảnh xác minh');
      missingTag.style.cssText = 'position:absolute;bottom:6px;right:8px;padding:2px 7px;border-radius:6px;font-size:10px;background:rgba(15,23,42,0.68);color:#e2e8f0;';
      figure.append(missingTag);
    }
    card.append(figure);

    const body = el('div');
    body.style.cssText = 'padding:14px;display:flex;flex-direction:column;gap:6px;flex:1;';

    const regionTag = item.former_province
      ? `Khu vực ${item.former_province} trước sáp nhập · ${item.destination_name || ''}`
      : (item.official_name || item.destination_name || '');
    if (regionTag) {
      const tagEl = el('div', regionTag);
      tagEl.style.cssText = 'font-size:11.5px;font-weight:600;color:var(--color-primary);';
      body.append(tagEl);
    }

    const title = el('h4', item.name);
    title.style.cssText = 'margin:0;font-size:15px;font-weight:700;color:var(--color-text-primary);line-height:1.35;';
    body.append(title);

    if (item.description) {
      const desc = el('p', item.description.length > 130 ? `${item.description.slice(0, 130).trimEnd()}…` : item.description);
      desc.style.cssText = 'margin:0;font-size:13px;color:var(--color-text-secondary);line-height:1.5;';
      body.append(desc);
    }

    if (item.address) {
      const addr = el('div');
      addr.innerHTML = '<i class="fa-solid fa-location-dot" aria-hidden="true"></i> ';
      addr.append(document.createTextNode(item.address));
      addr.style.cssText = 'font-size:12px;color:var(--color-text-tertiary);';
      body.append(addr);
    }

    const actions = el('div');
    actions.style.cssText = 'margin-top:auto;padding-top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;';

    if (item.phone && /^[+\d][\d\s.-]{6,20}$/.test(String(item.phone).trim())) {
      const call = el('a', '', 'btn btn-secondary btn-sm');
      call.innerHTML = '<i class="fa-solid fa-phone" aria-hidden="true"></i> ';
      call.append(document.createTextNode(item.phone));
      call.href = `tel:${String(item.phone).replace(/[^\d+]/g, '')}`;
      actions.append(call);
    }
    if (item.url && safeHref(item.url)) {
      const detail = el('a', 'Chi tiết', 'btn btn-secondary btn-sm');
      detail.href = safeHref(item.url);
      actions.append(detail);
      card.addEventListener('dblclick', e => {
        if (e.target.closest('a, button')) return;
        location.assign(safeHref(item.url));
      });
    }

    body.append(actions);
    card.append(body);
    return card;
  }

  function renderEmptyBox(text = 'Chưa có bài viết nào') {
    const box = el('div', null, 'tt-empty-posts-box');
    const p = el('p', text);
    p.style.cssText = 'font-size:14px;font-weight:500;';
    box.append(p);
    return box;
  }

  async function loadAndRender(container, {
    destinationId = null,
    formerCodes = null,
    limit = 4,
    enableFeaturedRefresh = false,
    showFeaturedTypeFilter = false
  } = {}) {
    if (!container || !global.API?.request) return;

    function buildParams(tourismType = 'all', refresh = false) {
      const params = new URLSearchParams({ limit: String(limit) });
      if (destinationId) params.set('destinationId', String(destinationId));
      if (formerCodes && formerCodes.length) params.set('formerCodes', Array.isArray(formerCodes) ? formerCodes.join(',') : String(formerCodes));
      if (tourismType && tourismType !== 'all') params.set('tourismType', tourismType);
      if (refresh) params.set('_t', String(Date.now()));
      return params;
    }

    let activeFeaturedType = 'all';
    const sectionSlots = {};

    function populateSectionSlot(key, sec) {
      const slot = sectionSlots[key];
      if (!slot || !sec) return;
      slot.replaceChildren();
      if (Array.isArray(sec.items) && sec.items.length > 0) {
        const grid = el('div');
        grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill, minmax(250px, 1fr));gap:16px;';
        sec.items.forEach(item => grid.append(renderCard(item, { onUpdated: reloadAllSections, showRating: false })));
        slot.append(grid);
      } else {
        slot.append(renderEmptyBox('Chưa có bài viết nào'));
      }
    }

    async function reloadAllSections() {
      const selectEl = container.querySelector('#featured-tourism-type-select');
      activeFeaturedType = selectEl ? selectEl.value : activeFeaturedType;
      const refreshBtns = [...container.querySelectorAll('#btn-refresh-featured, #btn-refresh-trending')];
      refreshBtns.forEach(btn => {
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-rotate fa-spin" aria-hidden="true"></i> Đang tải...';
      });
      try {
        const nextRes = await global.API.request(`/places/explore-sections?${buildParams(activeFeaturedType, true).toString()}`);
        const nextData = nextRes?.data;
        if (nextData) {
          populateSectionSlot('featured', nextData.featured);
          populateSectionSlot('trending', nextData.trending);
        }
      } catch {
        // retain current UI on transient network error
      } finally {
        refreshBtns.forEach(btn => {
          btn.disabled = false;
          btn.innerHTML = '<i class="fa-solid fa-rotate" aria-hidden="true"></i> Làm mới';
        });
      }
    }

    try {
      const res = await global.API.request(`/places/explore-sections?${buildParams(activeFeaturedType, enableFeaturedRefresh).toString()}`);
      const sections = res?.data;
      if (!sections) return;

      const wrapper = el('div');
      wrapper.style.cssText = 'display:flex;flex-direction:column;gap:28px;margin-top:32px;';
      const order = ['featured', 'trending', 'eco', 'culinary'];
      const icons = {
        featured: 'fa-regular fa-star',
        trending: 'fa-solid fa-fire',
        eco: 'fa-solid fa-leaf',
        culinary: 'fa-solid fa-utensils'
      };

      for (const key of order) {
        const sec = sections[key];
        const alwaysShow = key === 'featured' || key === 'trending';
        if (!sec || !Array.isArray(sec.items) || (!sec.items.length && !alwaysShow)) continue;

        const block = el('section');
        block.setAttribute('aria-label', sec.title);
        const head = el('div');
        head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:12px;flex-wrap:wrap;';
        const titleWrap = el('div');
        titleWrap.style.cssText = 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;';
        const h3 = el('h3');
        if (icons[key]) h3.innerHTML = `<i class="${icons[key]}" aria-hidden="true"></i> `;
        h3.append(document.createTextNode(sec.title));
        h3.style.cssText = 'margin:0;font-size:19px;font-weight:800;color:var(--color-text-primary);';
        titleWrap.append(h3);

        if (key === 'featured') {
          const hint = el('span', 'Đánh giá địa điểm từ 4 sao · Nhấp đúp để xem');
          hint.style.cssText = 'font-size:12px;font-weight:600;color:var(--color-text-tertiary);';
          titleWrap.append(hint);
        } else if (key === 'trending') {
          const hint = el('span', 'Theo tương tác gần đây của bạn · Nhấp đúp để xem');
          hint.style.cssText = 'font-size:12px;font-weight:600;color:var(--color-text-tertiary);';
          titleWrap.append(hint);
        }
        head.append(titleWrap);

        if (key === 'featured' && enableFeaturedRefresh) {
          const controls = el('div');
          controls.style.cssText = 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;';

          if (showFeaturedTypeFilter && global.TOURISM_TYPES_CONFIG?.TYPES) {
            const select = el('select', null, 'form-select');
            select.id = 'featured-tourism-type-select';
            select.setAttribute('aria-label', 'Lọc theo loại hình');
            select.style.cssText = 'font-size:12.5px;height:34px;padding:4px 28px 4px 12px;border-radius:9999px;width:auto;';
            const allOpt = el('option', 'Tất cả loại hình');
            allOpt.value = 'all';
            select.append(allOpt);
            for (const t of global.TOURISM_TYPES_CONFIG.TYPES) {
              const opt = el('option', t.name);
              opt.value = t.code;
              select.append(opt);
            }
            select.addEventListener('change', reloadAllSections);
            controls.append(select);
          }

          const refreshBtn = el('button', null, 'btn btn-secondary btn-sm');
          refreshBtn.type = 'button';
          refreshBtn.id = 'btn-refresh-featured';
          refreshBtn.style.cssText = 'display:inline-flex;align-items:center;gap:6px;border-radius:9999px;font-weight:600;padding:6px 14px;';
          refreshBtn.innerHTML = '<i class="fa-solid fa-rotate" aria-hidden="true"></i> Làm mới';
          refreshBtn.addEventListener('click', reloadAllSections);
          controls.append(refreshBtn);
          head.append(controls);
        } else if (key === 'trending' && enableFeaturedRefresh) {
          const refreshTrendingBtn = el('button', null, 'btn btn-secondary btn-sm');
          refreshTrendingBtn.type = 'button';
          refreshTrendingBtn.id = 'btn-refresh-trending';
          refreshTrendingBtn.style.cssText = 'display:inline-flex;align-items:center;gap:6px;border-radius:9999px;font-weight:600;padding:6px 14px;';
          refreshTrendingBtn.innerHTML = '<i class="fa-solid fa-rotate" aria-hidden="true"></i> Làm mới';
          refreshTrendingBtn.addEventListener('click', reloadAllSections);
          head.append(refreshTrendingBtn);
        }

        const slot = el('div');
        if (key === 'featured') slot.id = 'featured-curated-grid';
        if (key === 'trending') slot.id = 'trending-curated-grid';
        sectionSlots[key] = slot;
        populateSectionSlot(key, sec);

        block.append(head, slot);
        wrapper.append(block);
      }

      container.replaceChildren(wrapper);
      container.hidden = !wrapper.children.length;
    } catch {
      container.hidden = true;
    }
  }

  global.TravelExploreSections = { loadAndRender, renderCard, NEUTRAL_PLACEHOLDER_SVG };
})(typeof window !== 'undefined' ? window : globalThis);
