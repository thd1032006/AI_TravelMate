(function () {
  'use strict';
  function spotKey(value) {
    return String(value || '').normalize('NFD').replace(/\p{Mark}/gu,'')
      .replace(/[đĐ]/g,'d').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  }
  // The attraction card and the review API select the same verified photograph.
  function matchAttraction(places, name, id) {
    const key = spotKey(name);
    const parts = String(name || '').split(/\s*[–—]\s*|\s+-\s+|,\s*|\s+và\s+|\s*&\s*|\(|\)/i)
      .map(spotKey).filter(p => p.length >= 4);
    const exact = places.filter(p => spotKey(p.name) === key);
    const related = places.filter(p => p.image_verified && parts.includes(spotKey(p.name)));
    return exact.find(p => p.place_id === id && p.image_verified)
      || exact.find(p => p.image_verified)
      || related.find(p => p.place_id === id)
      || related[0] || exact.find(p => p.place_id === id) || exact[0];
  }

  function gallery(post) {
    return [...new Set([post.coverImage || post.cover_image, ...(post.images || [])].filter(Boolean))];
  }
  if (typeof module !== 'undefined') {
    module.exports = { gallery, spotKey, matchAttraction };
    return;
  }
  const neutral = '/images/review-placeholder.svg';
  const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function label(cover) {
    const license = cover.attribution?.includes(cover.license) ? '' : cover.license;
    return [cover.label, cover.attribution, license].filter(Boolean).join(' · ');
  }
  function caption(post) {
    const c = post.cover;
    if (!c) return '';
    const text = escape(label(c));
    return `<small data-cover-label style="display:block;overflow-wrap:anywhere;margin:4px 0">${/^https?:\/\//i.test(c.source)
      ? `<a target="_blank" rel="noopener noreferrer" href="${escape(c.source)}">${text}</a>` : text}</small>`;
  }
  function attrs(post) {
    if (!post.cover) return '';
    return `data-review-cover="${escape(post.cover.provinceImage || '')}" title="${escape(label(post.cover))}"`;
  }
  function bind(img, post) {
    if (!post.cover) return;
    img.dataset.reviewCover = post.cover.provinceImage || '';
    img.title = label(post.cover);
  }
  document.addEventListener('error', event => {
    const img = event.target;
    if (!img.matches?.('img[data-review-cover]')) return;
    const province = img.dataset.reviewCover;
    const src = img.getAttribute('src');
    const fallback = province && src !== province ? province : neutral;
    delete img.dataset.reviewCover;
    if (fallback !== neutral) img.dataset.reviewCover = '';
    img.title = fallback === neutral ? 'Ảnh minh họa' : 'Ảnh minh họa tỉnh/thành';
    const caption = img.closest('[data-cover-wrap]')?.querySelector('[data-cover-label]');
    if (caption) caption.textContent = img.title;
    if (src !== fallback) {
      event.stopImmediatePropagation();
      img.src = fallback;
    }
  },true);
  function month(post) {
    return post.visitMonth ? 'Tháng đi ' + post.visitMonth.split('-').reverse().join('/') : '';
  }
  window.ReviewMedia = { spotKey, matchAttraction, gallery, attrs, bind, caption, month };
})();
