/* global API */
/**
 * Shared renderer for the 4 curated discovery sections:
 * - Nổi bật
 * - Được quan tâm gần đây
 * - Sinh thái & thiên nhiên
 * - Ẩm thực địa phương
 * Shared across /explore.html and /destination-detail.html.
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
    try {
      const parsed = new URL(url, location.origin);
      return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : null;
    } catch {
      return null;
    }
  }

  function addPlaceToDay(item) {
    const payload = {
      id: item.place_id,
      name: item.name,
      area: item.address || item.former_area_note || item.destination_name,
      destinationId: item.destination_id,
      destinationName: item.destination_name,
      province: item.destination_name,
      latitude: item.lat,
      longitude: item.lng,
      reason: item.description,
      url: item.url
    };
    if (global.TravelAssistant?.addPlace) {
      global.TravelAssistant.addPlace(payload);
      return;
    }
    const user = global.API?.auth?.getCurrentUser?.();
    const scope = user?.id ? `user:${user.id}` : 'guest';
    try {
      sessionStorage.setItem('travel-trip:planner-handoff', JSON.stringify({
        scope,
        place: payload,
        day: 1,
        requestId: global.crypto?.randomUUID?.() || String(Date.now())
      }));
      const target = `/planner.html?draft=assistant&destination=${encodeURIComponent(item.destination_name || '')}`;
      location.assign(user && global.API?.auth?.getToken?.() ? target : `/login.html?redirect=${encodeURIComponent(target)}`);
    } catch {
      location.assign('/planner.html');
    }
  }

  function renderCard(item) {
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

    if (item.popularityBadge) {
      const pop = el('span', item.popularityBadge);
      pop.style.cssText = 'position:absolute;top:10px;left:10px;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:700;background:rgba(15,23,42,0.78);color:#fff;';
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

    if (item.confidenceLabel) {
      const conf = el('div', item.confidenceLabel);
      conf.style.cssText = 'font-size:11px;color:var(--color-text-tertiary);';
      body.append(conf);
    }

    const actions = el('div');
    actions.style.cssText = 'margin-top:auto;padding-top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;';
    const addBtn = el('button', '+ Thêm vào ngày…', 'btn btn-primary btn-sm');
    addBtn.type = 'button';
    addBtn.addEventListener('click', () => addPlaceToDay(item));
    actions.append(addBtn);

    // Hide call button completely when public venue phone is missing!
    if (item.phone && /^[+\d][\d\s.-]{6,20}$/.test(String(item.phone).trim())) {
      const call = el('a', '', 'btn btn-secondary btn-sm');
      call.innerHTML = '<i class="fa-solid fa-phone" aria-hidden="true"></i> ';
      call.append(document.createTextNode(item.phone));
      call.href = `tel:${String(item.phone).replace(/[^\d+]/g, '')}`;
      actions.append(call);
    }
    if (item.url && safeHref(item.url)) {
      const detail = el('a', 'Chi tiết', 'btn btn-ghost btn-sm');
      detail.href = safeHref(item.url);
      actions.append(detail);
    }

    body.append(actions);
    card.append(body);
    return card;
  }

  async function loadAndRender(container, { destinationId = null, formerCodes = null, limit = 4 } = {}) {
    if (!container || !global.API?.request) return;
    const params = new URLSearchParams({ limit: String(limit) });
    if (destinationId) params.set('destinationId', String(destinationId));
    if (formerCodes && formerCodes.length) params.set('formerCodes', Array.isArray(formerCodes) ? formerCodes.join(',') : String(formerCodes));

    try {
      const res = await global.API.request(`/places/explore-sections?${params.toString()}`);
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
        if (!sec || !Array.isArray(sec.items) || !sec.items.length) continue;
        const block = el('section');
        block.setAttribute('aria-label', sec.title);
        const head = el('div');
        head.style.cssText = 'display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px;gap:8px;flex-wrap:wrap;';
        const h3 = el('h3');
        if (icons[key]) h3.innerHTML = `<i class="${icons[key]}" aria-hidden="true"></i> `;
        h3.append(document.createTextNode(sec.title));
        h3.style.cssText = 'margin:0;font-size:19px;font-weight:800;color:var(--color-text-primary);';
        head.append(h3);
        block.append(head);

        const grid = el('div');
        grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill, minmax(250px, 1fr));gap:16px;';
        sec.items.forEach(item => grid.append(renderCard(item)));
        block.append(grid);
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

