/**
 * Travel Trip — Hero Background Slideshow Component
 * - Immediate Fisher-Yates shuffle on DEFAULT_SLIDES (zero white flash)
 * - Async loads full verified pool from GET /api/destinations/hero-slides
 * - Shuffle-bag cycle (no repeats until full pool seen, reshuffles avoiding consecutive same province)
 * - Rolling 2-slot crossfade DOM + next-image preload (lightweight even with 400+ images)
 * - Graceful onerror skip without broken images or black screens
 * - Ken Burns pan/zoom, Play/Pause, Prev/Next, touch swipe, visibility pause, reduced motion
 */

const DEFAULT_SLIDES = [
  {
    image: '/images/hero/ha-long.jpg',
    title: 'Vịnh Hạ Long',
    location: 'Quảng Ninh · Di sản Thiên nhiên Thế giới',
    province: 'Quảng Ninh',
    alt: 'Khung cảnh Vịnh Hạ Long hùng vĩ với những đảo đá vôi trên mặt nước xanh ngọc'
  },
  {
    image: '/images/hero/hoi-an.jpg',
    title: 'Phố Cổ Hội An',
    location: 'Đà Nẵng (Quảng Nam cũ) · Di sản Văn hóa lung linh',
    province: 'Đà Nẵng',
    alt: 'Phố cổ Hội An rực rỡ sắc đèn lồng bên dòng sông Hoài về đêm'
  },
  {
    image: '/images/hero/da-lat.jpg',
    title: 'Đà Lạt Mộng Mơ',
    location: 'Lâm Đồng · Thành phố ngàn hoa trong sương',
    province: 'Lâm Đồng',
    alt: 'Thành phố Đà Lạt mờ sương sớm giữa rừng thông xanh mát'
  },
  {
    image: '/images/hero/phu-quoc.jpg',
    title: 'Đảo Ngọc Phú Quốc',
    location: 'An Giang (Kiên Giang cũ) · Thiên đường biển xanh',
    province: 'An Giang',
    alt: 'Bãi biển trong xanh cát trắng mịn tại đảo Phú Quốc'
  },
  {
    image: '/images/hero/bac-ninh.jpg',
    title: 'Vùng Đất Kinh Bắc',
    location: 'Bắc Ninh · Di sản Quan họ và Chùa cổ trăm năm',
    province: 'Bắc Ninh',
    alt: 'Kiến trúc chùa cổ truyền thống thanh bình vùng Kinh Bắc Bắc Ninh'
  }
];

function heroNormalizeUrlKey(url) {
  return String(url || '').trim().replace(/[?#].*$/, '').toLowerCase();
}

function heroFisherYates(list, prevLastSlide = null) {
  const arr = list.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }

  // Ensure first slide of new bag differs from last slide of previous bag
  if (prevLastSlide && arr.length > 1) {
    const prevKey = heroNormalizeUrlKey(prevLastSlide.image);
    const prevProv = prevLastSlide.province || '';
    if (heroNormalizeUrlKey(arr[0].image) === prevKey || (prevProv && arr[0].province === prevProv)) {
      const swapIdx = arr.findIndex(
        (s, idx) => idx > 0
          && heroNormalizeUrlKey(s.image) !== prevKey
          && (!prevProv || s.province !== prevProv)
      );
      if (swapIdx > 0) {
        const tmp = arr[0];
        arr[0] = arr[swapIdx];
        arr[swapIdx] = tmp;
      }
    }
  }

  // Light spacing pass so two consecutive slides don't share the same province
  for (let i = 1; i < arr.length; i++) {
    if (arr[i].province && arr[i].province === arr[i - 1].province) {
      let swapIdx = -1;
      for (let k = i + 1; k < arr.length; k++) {
        if (arr[k].province !== arr[i - 1].province && arr[k].province !== arr[i].province) {
          swapIdx = k;
          break;
        }
      }
      if (swapIdx !== -1) {
        const tmp = arr[i];
        arr[i] = arr[swapIdx];
        arr[swapIdx] = tmp;
      }
    }
  }
  return arr;
}

class HeroSlideshow {
  constructor(containerSelector, options = {}) {
    this.container = typeof containerSelector === 'string'
      ? document.querySelector(containerSelector)
      : containerSelector;

    if (!this.container) return;

    const initialSlides = options.slides && options.slides.length ? options.slides : DEFAULT_SLIDES;
    this.pool = this._dedupeSlides(initialSlides);
    this.bag = heroFisherYates(this.pool);
    this.bagCursor = 0;
    this.history = [];
    this.historyIndex = -1;
    this.failedKeys = new Set();
    this.preloadedKeys = new Set();
    this.apiUrl = options.apiUrl !== undefined ? options.apiUrl : '/api/destinations/hero-slides';
    this.autoFetchPool = options.autoFetchPool !== false;

    this.intervalMs = options.intervalMs || Number(this.container.dataset?.interval) || 6500;
    this.isPlaying = this.container.dataset?.autoplay !== 'false';
    this.isTransitioning = false;
    this.activeSlot = 0; // toggles between 0 and 1 in rolling 2-slot DOM
    this.timer = null;
    this.transitionTimer = null;
    this.prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

    this.slidesWrapper = null;
    this.slotEls = [];
    this.dotsContainer = null;
    this.playPauseBtn = null;
    this.captionEl = null;

    this.touchStartX = 0;
    this.touchEndX = 0;

    this.init();
  }

  _dedupeSlides(list) {
    const seen = new Set();
    const result = [];
    for (const item of list || []) {
      if (!item || !item.image) continue;
      const key = heroNormalizeUrlKey(item.image);
      if (!key || seen.has(key) || this.failedKeys?.has(key)) continue;
      seen.add(key);
      result.push({
        image: String(item.image).trim(),
        title: String(item.title || 'Việt Nam').trim(),
        location: String(item.location || item.province || 'Việt Nam').trim(),
        province: String(item.province || '').trim(),
        alt: String(item.alt || `Khung cảnh ${item.title || 'Việt Nam'}`).trim(),
        attribution: String(item.attribution || '').trim()
      });
    }
    return result;
  }

  init() {
    if (!this.bag.length) return;
    const firstSlide = this._drawNextFromBag();
    if (!firstSlide) return;
    this.history = [firstSlide];
    this.historyIndex = 0;

    this.renderDOM(firstSlide);
    this.bindEvents();
    this.preloadUpcoming(2);

    if (!this.prefersReducedMotion) {
      this.startAutoplay();
    } else {
      this.isPlaying = false;
      this.updatePlayPauseIcon();
    }

    if (this.autoFetchPool && this.apiUrl) {
      this.loadRemotePool();
    }
  }

  async loadRemotePool() {
    if (typeof fetch !== 'function') return;
    try {
      const res = await fetch(this.apiUrl, { headers: { Accept: 'application/json' } });
      if (!res.ok) return;
      const json = await res.json();
      const remoteSlides = Array.isArray(json?.data) ? json.data : (Array.isArray(json) ? json : []);
      if (!remoteSlides.length) return;

      const currentSlide = this.getCurrentSlide();
      const currentKey = currentSlide ? heroNormalizeUrlKey(currentSlide.image) : '';

      const merged = this._dedupeSlides([...this.pool, ...remoteSlides]);
      if (merged.length <= this.pool.length) return;

      this.pool = merged;
      // Rebuild upcoming bag excluding the currently shown slide so the next transition jumps straight into the rich pool
      const remaining = merged.filter((s) => heroNormalizeUrlKey(s.image) !== currentKey);
      this.bag = heroFisherYates(remaining, currentSlide);
      this.bagCursor = 0;

      this.renderDots();
      this.preloadUpcoming(2);
    } catch {
      // Silent fallback to shuffled DEFAULT_SLIDES
    }
  }

  getCurrentSlide() {
    return this.history[this.historyIndex] || this.pool[0] || DEFAULT_SLIDES[0];
  }

  _drawNextFromBag() {
    const validPool = this.pool.filter((s) => !this.failedKeys.has(heroNormalizeUrlKey(s.image)));
    if (!validPool.length) return DEFAULT_SLIDES[0];

    // Advance cursor skipping any failed URLs
    while (this.bagCursor < this.bag.length) {
      const candidate = this.bag[this.bagCursor++];
      if (candidate && !this.failedKeys.has(heroNormalizeUrlKey(candidate.image))) {
        return candidate;
      }
    }

    // Cycle finished -> reshuffle full valid pool with boundary guard
    const prevLast = this.getCurrentSlide();
    this.bag = heroFisherYates(validPool, prevLast);
    this.bagCursor = 0;
    return this.bag[this.bagCursor++] || validPool[0];
  }

  _peekUpcoming(count = 2) {
    const upcoming = [];
    for (let i = this.bagCursor; i < this.bag.length && upcoming.length < count; i++) {
      const s = this.bag[i];
      if (s && !this.failedKeys.has(heroNormalizeUrlKey(s.image))) {
        upcoming.push(s);
      }
    }
    return upcoming;
  }

  preloadUpcoming(count = 2) {
    if (typeof Image === 'undefined') return;
    const upcoming = this._peekUpcoming(count);
    for (const slide of upcoming) {
      const key = heroNormalizeUrlKey(slide.image);
      if (this.preloadedKeys.has(key) || this.failedKeys.has(key)) continue;
      this.preloadedKeys.add(key);
      const img = new Image();
      img.decoding = 'async';
      img.onerror = () => {
        this._markFailed(slide.image);
      };
      img.src = slide.image;
    }
  }

  _markFailed(imageUrl) {
    const key = heroNormalizeUrlKey(imageUrl);
    if (!key) return;
    this.failedKeys.add(key);
    this.pool = this.pool.filter((s) => heroNormalizeUrlKey(s.image) !== key);
    this.bag = this.bag.filter((s) => heroNormalizeUrlKey(s.image) !== key);
  }

  _buildSlotEl(index, slide, isActive) {
    const div = document.createElement('div');
    div.className = `hero-slide${isActive ? ' active' : ''}`;
    div.dataset.slot = String(index);
    div.setAttribute('aria-hidden', isActive ? 'false' : 'true');

    const img = document.createElement('img');
    img.className = 'hero-slide-image';
    img.loading = isActive ? 'eager' : 'lazy';
    img.decoding = 'async';
    if (slide) {
      img.src = slide.image;
      img.alt = slide.alt || slide.title || 'Du lịch Việt Nam';
    }
    div.appendChild(img);
    return div;
  }

  renderDOM(initialSlide) {
    const isSlideshowHost = Boolean(
      this.container.classList?.contains?.('hero-slideshow') ||
      /\bhero-slideshow\b/.test(this.container.className || '')
    );
    const heroSection = isSlideshowHost
      ? (this.container.closest?.('.hero-section') || this.container.parentElement || this.container)
      : this.container;
    this.controlsHost = heroSection;

    let slideshowEl;
    if (isSlideshowHost) {
      slideshowEl = this.container;
      slideshowEl.innerHTML = '';
      slideshowEl.setAttribute('aria-hidden', 'true');
    } else {
      slideshowEl = this.container.querySelector?.('.hero-slideshow') || document.createElement('div');
      slideshowEl.className = 'hero-slideshow';
      slideshowEl.innerHTML = '';
      slideshowEl.setAttribute('aria-hidden', 'true');
      if (slideshowEl.parentElement !== this.container) {
        this.container.insertBefore(slideshowEl, this.container.firstChild);
      }
    }

    this.slidesWrapper = document.createElement('div');
    this.slidesWrapper.className = 'hero-slides';

    const slot0 = this._buildSlotEl(0, initialSlide, true);
    const slot1 = this._buildSlotEl(1, null, false);
    this.slotEls = [slot0, slot1];
    this.activeSlot = 0;

    // Attach error handler to the active initial image
    this._bindSlotErrorHandler(slot0, initialSlide);

    this.slidesWrapper.appendChild(slot0);
    this.slidesWrapper.appendChild(slot1);
    slideshowEl.appendChild(this.slidesWrapper);

    const overlay = document.createElement('div');
    overlay.className = 'hero-slide-overlay';
    slideshowEl.appendChild(overlay);

    // Remove any stale caption/controls before appending fresh ones
    heroSection.querySelector?.('.hero-caption-badge')?.remove?.();
    heroSection.querySelector?.('.hero-controls')?.remove?.();

    // Location caption badge
    this.captionEl = document.createElement('div');
    this.captionEl.className = 'hero-caption-badge';
    this.captionEl.innerHTML = this._captionHtml(initialSlide);
    heroSection.appendChild(this.captionEl);

    // Navigation controls
    const controls = document.createElement('div');
    controls.className = 'hero-controls';
    controls.setAttribute('aria-label', 'Điều khiển trình chiếu hình nền');

    controls.innerHTML = `
      <button type="button" class="hero-control-btn hero-prev-btn" aria-label="Ảnh trước" title="Ảnh trước">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
      </button>
      <div class="hero-dots" role="tablist" aria-label="Tiến trình ảnh trình chiếu"></div>
      <button type="button" class="hero-control-btn hero-next-btn" aria-label="Ảnh tiếp theo" title="Ảnh tiếp theo">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
      </button>
      <button type="button" class="hero-control-btn hero-play-pause-btn" aria-label="Tạm dừng trình chiếu" title="Tạm dừng / Phát">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
      </button>
    `;

    heroSection.appendChild(controls);

    this.dotsContainer = controls.querySelector('.hero-dots');
    this.prevBtn = controls.querySelector('.hero-prev-btn');
    this.nextBtn = controls.querySelector('.hero-next-btn');
    this.playPauseBtn = controls.querySelector('.hero-play-pause-btn');

    this.renderDots();
  }

  _escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  _captionHtml(slide) {
    const title = this._escapeHtml(slide?.title || 'Việt Nam');
    const location = this._escapeHtml(slide?.location || '');
    return `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
      <span><strong>${title}</strong>${location ? ` — ${location}` : ''}</span>
    `;
  }

  renderDots() {
    if (!this.dotsContainer) return;
    const total = Math.max(1, this.pool.length);
    const dotCount = Math.min(total, 7);
    const activeDot = ((this.historyIndex % dotCount) + dotCount) % dotCount;

    this.dotsContainer.innerHTML = Array.from({ length: dotCount }, (_, i) => `
      <button type="button" class="hero-dot ${i === activeDot ? 'active' : ''}" data-dot="${i}" role="tab" aria-selected="${i === activeDot ? 'true' : 'false'}" aria-label="Chuyển ảnh ngẫu nhiên ${i + 1}"></button>
    `).join('');

    this.dotsContainer.querySelectorAll('.hero-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        this.nextSlide(true);
      });
    });
  }

  _bindSlotErrorHandler(slotEl, slide) {
    const img = slotEl?.querySelector('img');
    if (!img || !slide) return;
    img.onerror = () => {
      const current = this.getCurrentSlide();
      this._markFailed(slide.image);
      // Only skip immediately if this failing image is the active slide
      if (current && heroNormalizeUrlKey(current.image) === heroNormalizeUrlKey(slide.image)) {
        const replacement = this._drawNextFromBag();
        if (replacement && heroNormalizeUrlKey(replacement.image) !== heroNormalizeUrlKey(slide.image)) {
          this.history[this.historyIndex] = replacement;
          this._applySlideToSlot(slotEl, replacement);
          if (this.captionEl) this.captionEl.innerHTML = this._captionHtml(replacement);
        }
      }
    };
  }

  _applySlideToSlot(slotEl, slide) {
    const oldImg = slotEl.querySelector('img');
    const newImg = document.createElement('img');
    newImg.className = 'hero-slide-image';
    newImg.loading = 'eager';
    newImg.decoding = 'async';
    newImg.src = slide.image;
    newImg.alt = slide.alt || slide.title || 'Du lịch Việt Nam';
    if (oldImg) {
      slotEl.replaceChild(newImg, oldImg);
    } else {
      slotEl.appendChild(newImg);
    }
    this._bindSlotErrorHandler(slotEl, slide);
  }

  bindEvents() {
    this.prevBtn?.addEventListener('click', () => this.prevSlide(true));
    this.nextBtn?.addEventListener('click', () => this.nextSlide(true));
    this.playPauseBtn?.addEventListener('click', () => this.togglePlayPause());

    const interactHost = this.controlsHost || this.container;
    interactHost.addEventListener('mouseenter', () => {
      if (this.isPlaying) this.pauseTimer();
    });
    interactHost.addEventListener('mouseleave', () => {
      if (this.isPlaying && !this.prefersReducedMotion) this.startAutoplay();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pauseTimer();
      } else if (this.isPlaying && !this.prefersReducedMotion) {
        this.startAutoplay();
      }
    });

    interactHost.addEventListener('touchstart', (e) => {
      this.touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    interactHost.addEventListener('touchend', (e) => {
      this.touchEndX = e.changedTouches[0].screenX;
      this.handleSwipe();
    }, { passive: true });
  }

  handleSwipe() {
    const threshold = 40;
    const diff = this.touchStartX - this.touchEndX;
    if (Math.abs(diff) > threshold) {
      if (diff > 0) this.nextSlide(true);
      else this.prevSlide(true);
    }
  }

  _transitionToSlide(nextSlide, resetTimer = false) {
    if (!nextSlide || this.isTransitioning) return;

    this.isTransitioning = true;
    const oldSlotIdx = this.activeSlot;
    const newSlotIdx = oldSlotIdx === 0 ? 1 : 0;
    const oldSlot = this.slotEls[oldSlotIdx];
    const newSlot = this.slotEls[newSlotIdx];

    // Replace image element inside incoming slot to cleanly reset Ken Burns animation
    this._applySlideToSlot(newSlot, nextSlide);

    // Prepare classes for smooth CSS crossfade
    newSlot.classList.remove('prev', 'active');
    void newSlot.offsetWidth; // trigger reflow for reliable Ken Burns & opacity transition

    oldSlot.classList.remove('active');
    oldSlot.classList.add('prev');
    oldSlot.setAttribute('aria-hidden', 'true');

    newSlot.classList.add('active');
    newSlot.setAttribute('aria-hidden', 'false');

    this.activeSlot = newSlotIdx;

    if (this.captionEl) {
      this.captionEl.innerHTML = this._captionHtml(nextSlide);
    }

    this.renderDots();
    this.preloadUpcoming(2);

    clearTimeout(this.transitionTimer);
    this.transitionTimer = setTimeout(() => {
      oldSlot.classList.remove('prev');
      this.isTransitioning = false;
    }, 1000);

    if (resetTimer && this.isPlaying) {
      this.pauseTimer();
      this.startAutoplay();
    }
  }

  nextSlide(resetTimer = false) {
    if (this.isTransitioning) return;
    let nextSlide;
    if (this.historyIndex < this.history.length - 1) {
      this.historyIndex += 1;
      nextSlide = this.history[this.historyIndex];
    } else {
      nextSlide = this._drawNextFromBag();
      if (!nextSlide) return;
      this.history.push(nextSlide);
      // Cap history memory to 60 items
      if (this.history.length > 60) {
        this.history.shift();
      }
      this.historyIndex = this.history.length - 1;
    }
    this._transitionToSlide(nextSlide, resetTimer);
  }

  prevSlide(resetTimer = false) {
    if (this.isTransitioning) return;
    let targetSlide;
    if (this.historyIndex > 0) {
      this.historyIndex -= 1;
      targetSlide = this.history[this.historyIndex];
    } else {
      targetSlide = this._drawNextFromBag();
      if (!targetSlide) return;
      this.history.unshift(targetSlide);
      if (this.history.length > 60) this.history.pop();
      this.historyIndex = 0;
    }
    this._transitionToSlide(targetSlide, resetTimer);
  }

  togglePlayPause() {
    this.isPlaying = !this.isPlaying;
    this.updatePlayPauseIcon();

    if (this.isPlaying) {
      this.startAutoplay();
    } else {
      this.pauseTimer();
    }
  }

  updatePlayPauseIcon() {
    if (!this.playPauseBtn) return;
    if (this.isPlaying) {
      this.playPauseBtn.setAttribute('aria-label', 'Tạm dừng trình chiếu');
      this.playPauseBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>';
    } else {
      this.playPauseBtn.setAttribute('aria-label', 'Tiếp tục trình chiếu');
      this.playPauseBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>';
    }
  }

  startAutoplay() {
    this.pauseTimer();
    this.timer = setInterval(() => {
      this.nextSlide(false);
    }, this.intervalMs);
  }

  pauseTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}

window.HeroSlideshow = HeroSlideshow;

// Auto-init on .hero-slideshow (used by index.html) or #hero-section / .hero-section
function initHeroSlideshowAuto() {
  const target = document.querySelector?.('.hero-slideshow')
    || document.getElementById?.('hero-section')
    || document.querySelector?.('.hero-section');
  if (target && target.dataset?.autoInit !== 'false' && !target.dataset?.slideshowInited) {
    if (target.dataset) target.dataset.slideshowInited = 'true';
    window.heroSlideshowInstance = new HeroSlideshow(target);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHeroSlideshowAuto);
} else {
  initHeroSlideshowAuto();
}
