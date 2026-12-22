/* global API */
(() => {
  'use strict';
  const feature = document.querySelector('#news-focus');
  const list = document.querySelector('#news-list');
  const filters = document.querySelector('#news-categories');
  const status = document.querySelector('#news-status');
  const search = document.querySelector('#news-search');
  const reader = document.querySelector('#news-reader');
  const params = new URLSearchParams(location.search);
  const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'long' });
  const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('đ', 'd');
  const categoryName = item => !item.category || item.category === 'general' ? 'Tổng hợp' : item.category;
  let active = params.get('category') || '';
  let items = [];
  search.value = params.get('q') || '';

  function node(tag, text, className) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  function photo(item, large = false) {
    const img = node('img');
    img.width = large ? 1200 : 240;
    img.height = large ? 730 : 180;
    img.alt = '';
    if (large) img.fetchPriority = 'high';
    else img.loading = 'lazy';
    img.addEventListener('error', () => { img.hidden = true; }, { once: true });
    const scene = /^\/images\/hero\/(ha-long|da-lat|phu-quoc|hoi-an)\.jpg$/.exec(item.image_url || '')?.[1];
    if (scene) {
      const width = scene === 'hoi-an' ? 1280 : 1672;
      img.srcset = '/images/2027/' + scene + '-sm.webp 840w, /images/2027/' + scene + '.webp ' + width + 'w';
      img.sizes = large ? '(max-width: 900px) 100vw, 64vw' : '180px';
      img.src = '/images/2027/' + scene + '.webp';
    } else if (/^(?:\/images\/|\/uploads\/|https:\/\/)/i.test(item.image_url || '')) img.src = item.image_url;
    else img.hidden = true;
    return img;
  }

  function meta(item) {
    const line = node('span', '', 'news-date');
    const date = new Date(item.published_at || item.created_at || '');
    if (Number.isFinite(date.getTime())) {
      const icon = node('i', '', 'fa-regular fa-calendar-days');
      icon.setAttribute('aria-hidden', 'true');
      line.append(icon, dateFormat.format(date));
    }
    return line;
  }

  function setParam(key, value) {
    if (value) params.set(key, value);
    else params.delete(key);
    history.replaceState(null, '', location.pathname + (params.size ? '?' + params : ''));
  }

  function open(item) {
    const article = reader.querySelector('article');
    const content = item.content?.trim();
    article.replaceChildren(photo(item, true), node('span', categoryName(item), 'news-category'),
      node('h2', item.title), meta(item));
    if (item.author) article.append(node('p', item.author, 'news-byline'));
    if (item.summary) article.append(node('p', item.summary, 'news-summary'));
    if (content && content !== item.summary) article.append(node('p', content, 'news-copy'));
    setParam('article', item.slug);
    reader.showModal();
    reader.scrollTop = 0;
    if (item.slug) API.request('/news/' + encodeURIComponent(item.slug)).catch(() => {});
  }

  function render() {
    for (const button of filters.children) button.setAttribute('aria-pressed', String(button.value === active));
    const term = normalize(search.value.trim());
    const [lead, ...rest] = items.filter(item => (!active || categoryName(item) === active) &&
      normalize([item.title, item.summary, categoryName(item)].join(' ')).includes(term));
    status.textContent = !items.length ? 'Chưa có tin đã xuất bản.' : lead ? '' : 'Không tìm thấy bài phù hợp. Hãy đổi chủ đề hoặc từ khóa.';
    feature.replaceChildren();
    list.replaceChildren();
    list.parentElement.hidden = !rest.length;
    feature.hidden = !lead;
    if (!lead) return;
    const detail = node('button', lead.content?.trim() ? 'Đọc bài viết' : 'Xem bản tin', 'btn btn-primary');
    const icon = node('i', '', 'fa-solid fa-arrow-right');
    icon.setAttribute('aria-hidden', 'true');
    detail.append(icon);
    detail.onclick = () => open(lead);
    const text = node('div', '', 'news-caption');
    const bottom = node('div', '', 'news-caption-bottom');
    bottom.append(meta(lead), detail);
    text.append(node('span', categoryName(lead), 'news-category'), node('h2', lead.title));
    if (lead.summary) text.append(node('p', lead.summary));
    text.append(bottom);
    feature.append(photo(lead, true), text);
    rest.forEach(item => {
      const button = node('button');
      const info = node('span');
      info.append(node('strong', item.title), meta(item));
      button.append(photo(item), info);
      button.onclick = () => open(item);
      list.append(button);
    });
  }

  async function load() {
    status.textContent = 'Đang tải bản tin…';
    try {
      items = (await API.request('/news?limit=100')).data;
      const categories = new Set(['', ...items.map(categoryName)]);
      if (!categories.has(active)) active = '';
      filters.replaceChildren();
      categories.forEach(value => {
        const button = node('button', value || 'Tất cả');
        button.value = value;
        button.onclick = () => {
          active = value;
          setParam('category', active);
          render();
        };
        filters.append(button);
      });
      render();
      const requested = items.find(item => item.slug === params.get('article'));
      if (requested) open(requested);
    } catch {
      status.textContent = 'Chưa tải được bản tin. ';
      const retry = node('button', 'Thử lại', 'btn btn-secondary');
      retry.onclick = load;
      status.append(retry);
    }
  }

  search.addEventListener('input', () => {
    setParam('q', search.value.trim());
    render();
  });
  reader.addEventListener('close', () => setParam('article', ''));
  load();
})();
