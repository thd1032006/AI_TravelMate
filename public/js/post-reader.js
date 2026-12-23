/* global API */
(function (global) {
  'use strict';

  function esc(val) {
    return String(val ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function safeImgUrl(url) {
    if (typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/images/')) return trimmed;
    try {
      const parsed = new URL(trimmed, location.origin);
      return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : '';
    } catch {
      return '';
    }
  }

  function displayAuthorName(userId, fallbackName) {
    const me = global.API?.auth?.getCurrentUser?.();
    if (me && userId != null && Number(me.id) === Number(userId)) {
      return 'Tôi';
    }
    return fallbackName || 'Thành viên';
  }

  function avatarMarkup(url, name, size = 36) {
    const src = safeImgUrl(url);
    const hasPhoto = /^(?:\/api\/auth\/photos\/[a-z0-9-]+\.webp$|\/uploads\/|\/images\/|https?:\/\/)/i.test(url || '');
    const initial = Array.from(String(name || 'U').trim())[0]?.toUpperCase() || 'U';
    const dimension = Math.min(64, Math.max(24, Number(size) || 36));
    return `<span class="tt-author-photo" style="display:inline-grid;vertical-align:middle;place-items:center;width:${dimension}px;height:${dimension}px;flex:none;border-radius:50%;overflow:hidden;background:#12513c;color:#fff;font-size:14px;font-weight:700">
      <span aria-hidden="true" style="grid-area:1/1">${esc(initial)}</span>
      ${hasPhoto && src ? `<img alt="" src="${esc(src)}" width="${dimension}" height="${dimension}" loading="lazy" style="grid-area:1/1;width:100%;height:100%;object-fit:cover" onerror="this.remove()">` : ''}
    </span>`;
  }

  function authorLink(userId, name, avatar, size) {
    const label = esc(displayAuthorName(userId, name));
    const inside = avatarMarkup(avatar, name, size) + '<strong style="overflow-wrap:anywhere">' + label + '</strong>';
    if (!(Number(userId) > 0)) return inside;
    return `<a href="/traveler.html?id=${Number(userId)}" style="display:inline-flex;align-items:center;gap:9px;color:inherit;min-width:0">${inside}</a>`;
  }

  function formatRatingPillHtml(rating) {
    const r = Number(rating);
    if (!Number.isFinite(r) || r <= 0) return '';
    const full = Math.floor(r);
    const display = Number.isInteger(r) ? r.toFixed(1) : String(r);
    let stars = '';
    for (let i = 0; i < 5; i++) {
      stars += `<i class="${i < full ? 'fa-solid' : 'fa-regular'} fa-star" aria-hidden="true"></i>`;
    }
    return `<span class="tt-rating-pill" title="${display} sao">${stars} <span>${display}/5</span></span>`;
  }

  function tripLabel(post) {
    return Number(post.rating) >= 1 && Number(post.rating) <= 5 ? 'Đánh giá · Lịch trình' : 'Lịch trình';
  }

  function showPhoto(list, index, opener, title, post) {
    const dialog = document.createElement('dialog');
    dialog.className = 'tt-photo';
    dialog.setAttribute('aria-label', 'Xem ảnh bài viết');
    dialog.innerHTML = `
      <div class="tt-photo-stage"><img draggable="false"><p role="status" hidden>Không tải được ảnh.</p></div>
      <div class="tt-photo-controls">
        <button aria-label="Ảnh trước" data-do="prev">‹</button>
        <output aria-live="polite"></output>
        <button aria-label="Ảnh sau" data-do="next">›</button>
        <button aria-label="Thu nhỏ" data-do="out">−</button>
        <button aria-label="Đặt lại" data-do="reset"></button>
        <button aria-label="Phóng to" data-do="in">+</button>
        <button aria-label="Đóng ảnh" data-do="close" autofocus>×</button>
      </div>`;
    const stage = dialog.firstElementChild;
    const img = stage.querySelector('img');
    const control = name => dialog.querySelector('[data-do="' + name + '"]');
    const points = new Map();
    let scale, x, y, start, pinching, moved;
    function draw(level, dx = x, dy = y) {
      scale = Math.max(1, Math.min(level, 6));
      const clamp = (offset, size) => {
        const limit = Math.max(0, size / 2);
        return Math.min(limit, Math.max(-limit, offset));
      };
      x = clamp(dx, img.clientWidth * scale - stage.clientWidth);
      y = clamp(dy, img.clientHeight * scale - stage.clientHeight);
      img.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
      img.style.cursor = scale > 1 ? 'grab' : 'zoom-in';
      control('reset').textContent = Math.round(scale * 100) + '%';
      control('out').disabled = scale === 1;
      control('in').disabled = scale === 6;
    }
    function select(delta) {
      index = (index + delta + list.length) % list.length;
      stage.lastElementChild.hidden = true;
      img.hidden = false;
      img.alt = title + ' · ' + (index + 1);
      delete img.dataset.reviewCover;
      img.title = '';
      if (!index && post) ReviewMedia.bind(img,post);
      img.src = list[index];
      dialog.querySelector('output').value = (index + 1) + '/' + list.length;
      draw(1, 0, 0);
    }
    img.onerror = () => { img.hidden = true; stage.lastElementChild.hidden = false; };
    control('prev').hidden = control('next').hidden = dialog.querySelector('output').hidden = list.length === 1;
    control('prev').onclick = () => select(-1);
    control('next').onclick = () => select(1);
    control('reset').onclick = () => draw(1);
    control('in').onclick = () => draw(scale * 1.5);
    control('out').onclick = () => draw(scale / 1.5);
    control('close').onclick = () => dialog.close();
    dialog.onkeydown = event => {
      event.stopPropagation();
      if (event.key === 'Escape') { event.preventDefault(); dialog.close(); }
      else if (event.key === 'ArrowLeft' && list.length > 1) select(-1);
      else if (event.key === 'ArrowRight' && list.length > 1) select(1);
    };
    function distance() {
      const [a,b] = points.values();
      return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    }
    stage.onpointerdown = event => {
      stage.setPointerCapture(event.pointerId);
      points.set(event.pointerId, event);
      if (points.size === 1) {
        start = event;
        pinching = moved = false;
      } else pinching = true;
    };
    stage.onpointermove = event => {
      const last = points.get(event.pointerId);
      if (!last) return;
      const before = points.size === 2 && distance();
      points.set(event.pointerId, event);
      if (before) draw(scale * distance() / before);
      else if (scale > 1) draw(scale, x + event.clientX - last.clientX, y + event.clientY - last.clientY);
      if (Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) > 6) moved = true;
    };
    stage.onpointercancel = event => points.delete(event.pointerId);
    stage.onpointerup = event => {
      if (!points.delete(event.pointerId) || pinching) return;
      const dx = event.clientX - start.clientX;
      const dy = event.clientY - start.clientY;
      if (scale === 1 && list.length > 1 && Math.abs(dx) > Math.max(50, Math.abs(dy))) select(dx < 0 ? 1 : -1);
      else if (!moved && start.target === stage) dialog.close();
      else if (!moved && start.target === img && scale === 1) draw(2);
    };
    dialog.onclose = () => {
      dialog.remove();
      opener.focus({ preventScroll:true });
    };
    document.body.append(dialog);
    dialog.showModal();
    select(0);
  }

  function renderHorizontalGallery(containerEl, rawImages, altPrefix = 'Ảnh bài viết', post = null) {
    if (!containerEl) return;
    const list = (Array.isArray(rawImages) ? rawImages : [rawImages])
      .map(item => typeof item === 'string' ? item : (item?.url || item?.src || ''))
      .map(safeImgUrl)
      .filter(Boolean);

    containerEl.replaceChildren();
    if (!list.length) {
      containerEl.hidden = true;
      containerEl.style.display = 'none';
      return;
    }

    containerEl.hidden = false;
    containerEl.style.display = 'block';
    containerEl.className = 'tt-gallery-strip-wrap';

    const strip = document.createElement('div');
    strip.className = 'tt-gallery-strip';
    strip.dataset.count = String(list.length);

    list.forEach((src, idx) => {
      const slide = document.createElement('button');
      slide.type = 'button';
      slide.setAttribute('aria-label', 'Xem ảnh ' + (idx + 1) + ' / ' + list.length);
      let origin;
      slide.onpointerdown = event => { origin = event; };
      slide.onclick = event => {
        event.stopPropagation();
        if (event.detail && origin && Math.hypot(event.clientX - origin.clientX, event.clientY - origin.clientY) > 6) return;
        showPhoto(list, idx, slide, altPrefix, post);
      };
      slide.className = 'tt-gallery-slide';
      const img = document.createElement('img');
      if (!idx && post) ReviewMedia.bind(img,post);
      img.src = src;
      img.alt = `${altPrefix} (${idx + 1}/${list.length})`;
      img.loading = idx === 0 ? 'eager' : 'lazy';
      img.draggable = false;
      img.onerror = () => { slide.textContent = 'Không tải được ảnh ' + (idx + 1); };
      slide.append(img);
      strip.append(slide);
    });

    containerEl.append(strip);
    if (post?.cover) {
      containerEl.dataset.coverWrap = '';
      containerEl.insertAdjacentHTML('beforeend',ReviewMedia.caption(post));
    }

    if (list.length > 1) {
      const counter = document.createElement('span');
      counter.className = 'tt-gallery-counter';
      counter.textContent = `1 / ${list.length}`;

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'tt-gallery-nav prev';
      prevBtn.setAttribute('aria-label', 'Ảnh trước');
      prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left" aria-hidden="true"></i>';

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'tt-gallery-nav next';
      nextBtn.setAttribute('aria-label', 'Ảnh tiếp theo');
      nextBtn.innerHTML = '<i class="fa-solid fa-chevron-right" aria-hidden="true"></i>';

      const updateCounter = () => {
        const slideWidth = strip.firstElementChild?.getBoundingClientRect?.().width || strip.clientWidth || 300;
        const idx = Math.min(list.length, Math.max(1, Math.round(strip.scrollLeft / Math.max(1, slideWidth)) + 1));
        counter.textContent = `${idx} / ${list.length}`;
      };
      strip.addEventListener('scroll', updateCounter, { passive: true });
      prevBtn.addEventListener('click', () => {
        strip.scrollBy({ left: -Math.max(260, strip.clientWidth * 0.78), behavior: 'smooth' });
      });
      nextBtn.addEventListener('click', () => {
        strip.scrollBy({ left: Math.max(260, strip.clientWidth * 0.78), behavior: 'smooth' });
      });

      containerEl.append(prevBtn, nextBtn, counter);
    }
  }

  let modalEls = null;
  let opener = null;
  let activePost = null;
  let activeOptions = {};
  let commentSeq = 0;

  function ensureReaderModal() {
    if (modalEls) return modalEls;
    const overlay = document.createElement('div');
    overlay.id = 'tt-shared-post-reader';
    overlay.className = 'tt-reader-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'tt-pr-title');
    overlay.innerHTML = `
      <div class="tt-reader-box">
        <div class="tt-reader-head">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;" id="tt-pr-badges"></div>
          <button type="button" class="tt-reader-close" id="tt-pr-close" aria-label="Đóng">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>
        <div class="tt-reader-body">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:10px;">
              <div id="tt-pr-avatar" style="width:40px;height:40px;border-radius:50%;background:var(--color-primary);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;">U</div>
              <div>
                <a id="tt-pr-author" style="font-weight:700;font-size:14.5px;color:var(--color-text-primary);"></a>
                <div id="tt-pr-meta" style="font-size:12px;color:var(--color-text-secondary);"></div>
              </div>
            </div>
            <div id="tt-pr-rating-slot"></div>
          </div>
          <h2 id="tt-pr-title" style="margin:0 0 14px;font-size:22px;font-weight:800;line-height:1.35;color:var(--color-text-primary);"></h2>
          <div id="tt-pr-gallery"></div>
          <div id="tt-pr-content" style="font-size:14.5px;line-height:1.75;color:var(--color-text-primary);white-space:pre-line;margin-bottom:22px;"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-radius:14px;background:var(--color-surface-2);border:1px solid var(--color-border);margin-bottom:20px;flex-wrap:wrap;gap:10px;">
            <button type="button" id="tt-pr-like-btn" class="btn btn-secondary btn-sm" style="border-radius:999px;">
              <span id="tt-pr-like-icon"><i class="fa-regular fa-heart" aria-hidden="true"></i></span>
              <span id="tt-pr-likes-count">0</span> Thích
            </button>
            <button type="button" id="tt-pr-report-btn" class="btn btn-ghost btn-sm" style="color:var(--color-text-secondary);">
              <i class="fa-regular fa-flag" aria-hidden="true"></i> Báo cáo vi phạm
            </button>
          </div>
          <div id="tt-pr-report-box" hidden style="padding:14px;border-radius:14px;background:var(--color-surface-2);border:1px solid var(--color-border);margin-bottom:18px;">
            <div style="font-weight:700;font-size:13.5px;margin-bottom:8px;">Báo cáo bài viết vi phạm</div>
            <select id="tt-pr-report-reason" aria-label="Lý do báo cáo" class="form-input" style="margin-bottom:8px;">
              <option value="Spam / Quảng cáo trái phép">Spam hoặc quảng cáo trái phép</option>
              <option value="Thông tin sai lệch / Lừa đảo">Thông tin sai lệch hoặc lừa đảo</option>
              <option value="Nội dung phản cảm / Thiếu văn hóa">Nội dung phản cảm hoặc thiếu văn hóa</option>
              <option value="Vi phạm bản quyền / Giả mạo">Vi phạm bản quyền hoặc giả mạo</option>
              <option value="Khác">Lý do khác</option>
            </select>
            <textarea id="tt-pr-report-note" aria-label="Mô tả vi phạm" class="form-input" rows="2" placeholder="Mô tả thêm chi tiết (không bắt buộc)…"></textarea>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px;">
              <button type="button" id="tt-pr-report-cancel" class="btn btn-secondary btn-sm">Hủy</button>
              <button type="button" id="tt-pr-report-send" class="btn btn-primary btn-sm" style="background:#ef4444;border-color:#ef4444;">Gửi báo cáo</button>
            </div>
          </div>
          <div>
            <h3 style="margin:0 0 12px;font-size:16px;font-weight:700;color:var(--color-text-primary);">
              <i class="fa-regular fa-comments" aria-hidden="true"></i> Thảo luận &amp; Bình luận (<span id="tt-pr-comments-cnt">0</span>)
            </h3>
            <div style="display:flex;gap:10px;margin-bottom:16px;align-items:flex-start;">
              <textarea id="tt-pr-comment-input" aria-label="Viết bình luận" class="form-input" rows="2" placeholder="Viết bình luận của bạn…" style="flex:1;"></textarea>
              <button type="button" id="tt-pr-comment-submit" class="btn btn-primary btn-sm">Gửi</button>
            </div>
            <div id="tt-pr-comments-list" style="display:flex;flex-direction:column;gap:12px;"></div>
          </div>
        </div>
      </div>
    `;
    document.body.append(overlay);

    const closeBtn = overlay.querySelector('#tt-pr-close');
    const closeModal = () => {
      overlay.classList.remove('open');
      activePost = null;
      document.body.style.overflow = '';
      if (opener?.isConnected) opener.focus({preventScroll:true});
    };
    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
    document.addEventListener('keydown', e => {
      if (!overlay.classList.contains('open') || document.querySelector('dialog[open],.app-dialog-backdrop')) return;
      if (e.key === 'Escape') closeModal();
      if (e.key !== 'Tab') return;
      const controls = [...overlay.querySelectorAll('button:enabled, a[href], select:enabled, textarea:enabled')]
        .filter(el => el.getClientRects().length);
      if (e.target === (e.shiftKey ? controls[0] : controls.at(-1))) {
        e.preventDefault();
        (e.shiftKey ? controls.at(-1) : controls[0])?.focus();
      }
    });

    const likeBtn = overlay.querySelector('#tt-pr-like-btn');
    likeBtn.addEventListener('click', async () => {
      if (!activePost) return;
      if (!global.API?.auth?.getCurrentUser?.()) {
        global.toast?.info?.('Vui lòng đăng nhập để thả cảm xúc');
        return;
      }
      try {
        const res = await global.API.community.like(activePost.id);
        activePost.liked = Boolean(res.liked);
        activePost.likes = Number(res.likes || 0);
        overlay.querySelector('#tt-pr-likes-count').textContent = String(activePost.likes);
        overlay.querySelector('#tt-pr-like-icon').innerHTML = activePost.liked
          ? '<i class="fa-solid fa-heart" style="color:var(--color-error,#ef4444);" aria-hidden="true"></i>'
          : '<i class="fa-regular fa-heart" aria-hidden="true"></i>';
        activeOptions.onUpdated?.();
      } catch (err) {
        global.toast?.error?.(err.message || 'Không thể thả cảm xúc');
      }
    });

    const reportBtn = overlay.querySelector('#tt-pr-report-btn');
    const reportBox = overlay.querySelector('#tt-pr-report-box');
    reportBtn.addEventListener('click', () => {
      if (!global.API?.auth?.getCurrentUser?.()) {
        global.toast?.info?.('Vui lòng đăng nhập để báo cáo bài viết');
        return;
      }
      reportBox.hidden = !reportBox.hidden;
    });
    overlay.querySelector('#tt-pr-report-cancel').addEventListener('click', () => { reportBox.hidden = true; });
    overlay.querySelector('#tt-pr-report-send').addEventListener('click', async () => {
      if (!activePost) return;
      const reason = overlay.querySelector('#tt-pr-report-reason').value;
      const note = overlay.querySelector('#tt-pr-report-note').value.trim();
      const sendBtn = overlay.querySelector('#tt-pr-report-send');
      sendBtn.disabled = true;
      try {
        const reqKey = global.crypto?.randomUUID?.() || String(Date.now());
        await global.API.community.report(activePost.id, reason, note, reqKey);
        overlay.querySelector('#tt-pr-report-note').value = '';
        reportBox.hidden = true;
        global.toast?.success?.('Đã gửi báo cáo để Ban quản trị xem xét.');
      } catch (err) {
        global.toast?.error?.(err.message || 'Không gửi được báo cáo');
      } finally {
        sendBtn.disabled = false;
      }
    });

    const commentSubmit = overlay.querySelector('#tt-pr-comment-submit');
    const commentInput = overlay.querySelector('#tt-pr-comment-input');
    commentSubmit.addEventListener('click', async () => {
      if (!activePost) return;
      if (!global.API?.auth?.getCurrentUser?.()) {
        global.toast?.info?.('Vui lòng đăng nhập để bình luận');
        return;
      }
      const text = commentInput.value.trim();
      if (!text) return;
      commentSubmit.disabled = true;
      try {
        const key = global.crypto?.randomUUID?.() || String(Date.now());
        await global.API.community.addComment(activePost.id, text, null, key);
        commentInput.value = '';
        await loadReaderComments(activePost.id);
        activeOptions.onUpdated?.();
      } catch (err) {
        global.toast?.error?.(err.message || 'Không gửi được bình luận');
      } finally {
        commentSubmit.disabled = false;
      }
    });

    modalEls = { overlay, closeModal };
    return modalEls;
  }

  async function loadReaderComments(postId) {
    const els = ensureReaderModal();
    const listEl = els.overlay.querySelector('#tt-pr-comments-list');
    const cntEl = els.overlay.querySelector('#tt-pr-comments-cnt');
    const seq = ++commentSeq;
    try {
      const comments = await global.API.community.getComments(postId);
      if (seq !== commentSeq || activePost?.id !== postId) return;
      const visible = (comments || []).filter(c => !c.isHidden);
      cntEl.textContent = String(visible.length);
      if (!visible.length) {
        listEl.innerHTML = '<div style="font-size:13px;color:var(--color-text-secondary);">Chưa có bình luận nào.</div>';
        return;
      }
      const me = global.API?.auth?.getCurrentUser?.();
      listEl.replaceChildren();
      for (const c of visible) {
        const card = document.createElement('div');
        card.style.cssText = 'padding:10px 14px;border-radius:12px;background:var(--color-surface-2);border:1px solid var(--color-border);';
        const top = document.createElement('div');
        top.style.cssText = 'display:flex;justify-content:space-between;align-items:center;font-size:12.5px;margin-bottom:4px;';
        top.innerHTML = `${authorLink(c.userId, c.userName, c.userAvatar, 28)}<span style="color:var(--color-text-tertiary);font-size:11.5px;">${new Date(c.createdAt).toLocaleString('vi-VN')}</span>`;
        const body = document.createElement('p');
        body.style.cssText = 'margin:0 0 8px;font-size:13.5px;color:var(--color-text-primary);white-space:pre-line;';
        body.textContent = c.content;
        const bar = document.createElement('div');
        bar.style.cssText = 'display:flex;gap:10px;align-items:center;';
        const isLoved = c.myReaction === 'love';
        const loveCnt = c.reactions?.love || 0;
        const loveBtn = document.createElement('button');
        loveBtn.type = 'button';
        loveBtn.className = 'btn btn-ghost btn-sm';
        loveBtn.style.cssText = 'padding:2px 8px;font-size:12px;';
        loveBtn.innerHTML = `<i class="${isLoved ? 'fa-solid' : 'fa-regular'} fa-heart" style="${isLoved ? 'color:var(--color-error,#ef4444);' : ''}" aria-hidden="true"></i> Yêu thích ${loveCnt}`;
        loveBtn.addEventListener('click', async () => {
          if (!global.API?.auth?.getCurrentUser?.()) {
            global.toast?.info?.('Vui lòng đăng nhập để tương tác');
            return;
          }
          await global.API.request(`/community/${postId}/comments/${c.id}/reaction`, {
            method: 'PUT',
            body: JSON.stringify({ kind: isLoved ? null : 'love' })
          });
          await loadReaderComments(postId);
          activeOptions.onUpdated?.();
        });
        bar.append(loveBtn);
        if (me && Number(me.id) === Number(c.userId)) {
          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'btn btn-ghost btn-sm';
          delBtn.style.cssText = 'padding:2px 8px;font-size:12px;color:var(--color-error,#ef4444);';
          delBtn.textContent = 'Xóa';
          delBtn.addEventListener('click', async () => {
            if (!(await global.appConfirm('Xóa bình luận này?', {title:'Xóa bình luận',confirmText:'Xóa',danger:true}))) return;
            await global.API.community.deleteComment(postId, c.id);
            await loadReaderComments(postId);
          });
          bar.append(delBtn);
        }
        card.append(top, body, bar);
        listEl.append(card);
      }
    } catch {
      listEl.innerHTML = '<div style="font-size:13px;color:var(--color-error);">Không tải được bình luận.</div>';
    }
  }

  async function open(postId, options = {}) {
    const els = ensureReaderModal();
    activeOptions = options || {};
    try {
      const post = await global.API.community.get(postId);
      if (!post) return;
      activePost = post;
      const overlay = els.overlay;
      const authorLabel = displayAuthorName(post.userId, post.userName);
      overlay.querySelector('#tt-pr-avatar').innerHTML = avatarMarkup(post.userAvatar, post.userName, 40);
      overlay.querySelector('#tt-pr-author').textContent = authorLabel;
      overlay.querySelector('#tt-pr-author').href = '/traveler.html?id=' + Number(post.userId);
      const placeInfo = [post.placeName, ...(Array.isArray(post.destinations) ? post.destinations : [])].filter(Boolean);
      overlay.querySelector('#tt-pr-meta').textContent = [
        post.createdAt ? new Date(post.createdAt).toLocaleString('vi-VN') : '',
        ReviewMedia.month(post),
        placeInfo.length ? [...new Set(placeInfo)].join(' • ') : ''
      ].filter(Boolean).join(' · ');

      const type = ({review:'Đánh giá',blog:'Cẩm nang trải nghiệm',qa:'Hỏi đáp',trip:tripLabel(post)})[post.postType];
      const badgeHtml = [`<span class="badge badge-primary">${esc(type || 'Bài viết')}</span>`];
      if (post.placeName) {
        badgeHtml.push(`<span class="badge" style="background:var(--color-surface-2);color:var(--color-text-secondary);border:1px solid var(--color-border);"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${esc(post.placeName)}</span>`);
      }
      overlay.querySelector('#tt-pr-badges').innerHTML = badgeHtml.join('');

      const ratingSlot = overlay.querySelector('#tt-pr-rating-slot');
      ratingSlot.innerHTML = options.showRating !== false && post.rating
        ? formatRatingPillHtml(post.rating)
        : '';

      overlay.querySelector('#tt-pr-title').textContent = post.title || '';
      overlay.querySelector('#tt-pr-content').textContent = post.content || post.description || '';
      renderHorizontalGallery(overlay.querySelector('#tt-pr-gallery'), ReviewMedia.gallery(post), post.title || 'Ảnh bài viết',post);

      overlay.querySelector('#tt-pr-likes-count').textContent = String(post.likes || 0);
      overlay.querySelector('#tt-pr-like-icon').innerHTML = post.liked
        ? '<i class="fa-solid fa-heart" style="color:var(--color-error,#ef4444);" aria-hidden="true"></i>'
        : '<i class="fa-regular fa-heart" aria-hidden="true"></i>';
      overlay.querySelector('#tt-pr-report-box').hidden = true;
      overlay.querySelector('#tt-pr-report-btn').hidden = !!post.isMine;
      overlay.querySelector('#tt-pr-report-note').value = '';
      overlay.querySelector('#tt-pr-comment-input').value = '';

      opener = document.activeElement;
      overlay.classList.add('open');
      overlay.querySelector('.tt-reader-body').scrollTop = 0;
      overlay.querySelector('#tt-pr-close').focus({preventScroll:true});
      document.body.style.overflow = 'hidden';
      await loadReaderComments(post.id);
    } catch (err) {
      global.toast?.error?.(err.message || 'Không tải được chi tiết bài viết');
    }
  }

  global.TravelPostReader = {
    open,
    tripLabel,
    renderHorizontalGallery,
    displayAuthorName,
    avatarMarkup,
    authorLink,
    formatRatingPillHtml,
    safeImgUrl
  };
})(typeof window !== 'undefined' ? window : globalThis);
