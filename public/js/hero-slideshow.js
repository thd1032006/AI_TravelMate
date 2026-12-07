/**
 * Travel Trip - Hero Slideshow
 * Authentic Ken Burns Pan/Zoom Animation, Smooth Crossfade (1000ms),
 * Play/Pause Toggle, Prev/Next Arrows, Dot Indicators,
 * Touch Swipe Gesture Support, Tab Visibility Pause & Reduced Motion Respect.
 */

(function () {
  'use strict';

  const DEFAULT_SLIDES = [
    {
      image: '/images/hero/phu-quoc.jpg',
      title: 'Phú Quốc - Đảo Ngọc',
      location: 'An Giang (Kiên Giang cũ)',
      alt: 'Hoàng hôn trên bãi biển Phú Quốc, tỉnh An Giang (khu vực Kiên Giang trước đây)',
      attribution: 'Alexey Komarov · CC BY-SA 4.0 (Wikimedia Commons)'
    },
    {
      image: '/images/hero/hoi-an.jpg',
      title: 'Hội An - Hoài Niệm Phố Cổ',
      location: 'Đà Nẵng (Quảng Nam cũ)',
      alt: 'Đèn lồng và thuyền hoa đăng trên sông Hoài, phố cổ Hội An, TP. Đà Nẵng',
      attribution: 'lumoplank · CC0 (Wikimedia Commons)'
    },
    {
      image: '/images/hero/da-lat.jpg',
      title: 'Đà Lạt - Xứ Sở Sương Mù',
      location: 'Lâm Đồng',
      alt: 'Khung cảnh hồ Xuân Hương trung tâm Đà Lạt, tỉnh Lâm Đồng',
      attribution: 'P. Hughes · CC BY 4.0 (Wikimedia Commons)'
    },
    {
      image: '/images/hero/ha-long.jpg',
      title: 'Hạ Long - Kỳ Quan Di Sản',
      location: 'Quảng Ninh',
      alt: 'Toàn cảnh núi đá vôi và thuyền du lịch trên Vịnh Hạ Long, tỉnh Quảng Ninh',
      attribution: 'Taewangkorea · CC BY-SA 4.0 (Wikimedia Commons)'
    },
    {
      image: '/images/hero/bac-ninh.jpg',
      title: 'Kinh Bắc - Cổ Kính & Văn Hiến',
      location: 'Bắc Ninh',
      alt: 'Kiến trúc cổ Chùa Bút Tháp tại tỉnh Bắc Ninh',
      attribution: 'Jean-Pierre Dalbéra · CC BY 2.0 (Wikimedia Commons)'
    }
  ];

  class HeroSlideshow {
    constructor(container, options = {}) {
      this.container = typeof container === 'string' ? document.querySelector(container) : container;
      if (!this.container) return;

      this.slidesData = options.slides && options.slides.length ? options.slides : DEFAULT_SLIDES;
      this.intervalDuration = options.interval || 7000;
      this.transitionDuration = options.transition || 1000;
      this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      
      this.currentIndex = 0;
      this.isPlaying = !this.reducedMotion && options.autoplay !== false;
      this.userPaused = false;
      this.timer = null;

      // Touch coordinates
      this.touchStartX = 0;
      this.touchEndX = 0;

      this.init();
    }

    init() {
      this.render();
      this.bindEvents();

      if (this.isPlaying) {
        this.startTimer();
      }
    }

    render() {
      // 1. Slides layer
      const slidesHTML = this.slidesData.map((slide, index) => `
        <div class="hero-slide ${index === 0 ? 'active' : ''}" data-index="${index}">
          <img src="${slide.image}" 
               alt="${slide.title}" 
               class="hero-slide-image" 
               loading="${index === 0 ? 'eager' : 'lazy'}"
               ${index === 0 ? 'fetchpriority="high"' : ''}>
          <div class="hero-slide-overlay"></div>
        </div>
      `).join('');

      // 2. Dots
      const dotsHTML = this.slidesData.map((_, index) => `
        <button class="hero-dot ${index === 0 ? 'active' : ''}" data-index="${index}" aria-label="Chuyển đến cảnh ${index + 1}"></button>
      `).join('');

      this.container.innerHTML = `
        <div class="hero-slides">
          ${slidesHTML}
        </div>
        
        <!-- Current Photo Location Badge -->
        <div class="hero-caption-badge" id="hero-caption-badge">
          <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
          <span id="hero-caption-text">${this.slidesData[0].title}</span>
        </div>

        <!-- Controls: Prev, Next, Play/Pause, Dots -->
        <div class="hero-controls">
          <button class="hero-control-btn hero-btn-prev" aria-label="Cảnh trước" title="Cảnh trước">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          
          <button class="hero-control-btn hero-btn-toggle" aria-label="Tạm dừng / Phát" title="Tạm dừng">
            <svg class="icon-pause" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
            <svg class="icon-play" viewBox="0 0 24 24" fill="currentColor" style="display:none;"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          </button>

          <div class="hero-dots">
            ${dotsHTML}
          </div>

          <button class="hero-control-btn hero-btn-next" aria-label="Cảnh tiếp theo" title="Cảnh tiếp theo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>
      `;

      this.slides = this.container.querySelectorAll('.hero-slide');
      this.dots = this.container.querySelectorAll('.hero-dot');
      this.captionText = this.container.querySelector('#hero-caption-text');
      this.pauseIcon = this.container.querySelector('.icon-pause');
      this.playIcon = this.container.querySelector('.icon-play');
      this.toggleBtn = this.container.querySelector('.hero-btn-toggle');
    }

    bindEvents() {
      // Prev / Next
      const prevBtn = this.container.querySelector('.hero-btn-prev');
      const nextBtn = this.container.querySelector('.hero-btn-next');

      if (prevBtn) prevBtn.addEventListener('click', () => { this.prev(); this.restartTimerIfPlaying(); });
      if (nextBtn) nextBtn.addEventListener('click', () => { this.next(); this.restartTimerIfPlaying(); });

      // Play / Pause Toggle
      if (this.toggleBtn) {
        this.toggleBtn.addEventListener('click', () => {
          if (this.isPlaying) {
            this.userPaused = true;
            this.pause();
          } else {
            this.userPaused = false;
            this.play();
          }
        });
      }

      // Dots Click
      this.dots.forEach(dot => {
        dot.addEventListener('click', () => {
          const idx = parseInt(dot.dataset.index, 10);
          this.goToSlide(idx);
          this.restartTimerIfPlaying();
        });
      });

      // Touch Swipe on mobile
      this.container.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length > 0) {
          this.touchStartX = e.touches[0].clientX;
        }
      }, { passive: true });

      this.container.addEventListener('touchend', (e) => {
        if (e.changedTouches && e.changedTouches.length > 0) {
          this.touchEndX = e.changedTouches[0].clientX;
          this.handleSwipe();
        }
      }, { passive: true });

      // Tab visibility change
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.pauseTimer();
        } else if (!this.userPaused && !this.reducedMotion) {
          this.startTimer();
        }
      });

      // Pause on hover over controls
      const controls = this.container.querySelector('.hero-controls');
      if (controls) {
        controls.addEventListener('mouseenter', () => this.pauseTimer());
        controls.addEventListener('mouseleave', () => {
          if (this.isPlaying) this.startTimer();
        });
      }
    }

    handleSwipe() {
      const deltaX = this.touchEndX - this.touchStartX;
      if (Math.abs(deltaX) > 40) {
        if (deltaX < 0) {
          this.next();
        } else {
          this.prev();
        }
        this.restartTimerIfPlaying();
      }
    }

    goToSlide(index) {
      if (index === this.currentIndex || !this.slides[index]) return;

      const prevSlide = this.slides[this.currentIndex];
      const nextSlide = this.slides[index];

      prevSlide.classList.remove('active');
      prevSlide.classList.add('prev');
      this.dots[this.currentIndex].classList.remove('active');

      this.currentIndex = index;

      nextSlide.classList.add('active');
      nextSlide.classList.remove('prev');
      this.dots[this.currentIndex].classList.add('active');

      // Update location caption
      if (this.captionText && this.slidesData[index]) {
        this.captionText.textContent = this.slidesData[index].title;
      }
    }

    next() {
      const nextIndex = (this.currentIndex + 1) % this.slides.length;
      this.goToSlide(nextIndex);
    }

    prev() {
      const prevIndex = (this.currentIndex - 1 + this.slides.length) % this.slides.length;
      this.goToSlide(prevIndex);
    }

    startTimer() {
      this.pauseTimer();
      if (this.reducedMotion) return;
      this.isPlaying = true;
      this.updatePlayStateUI();
      this.timer = setInterval(() => {
        this.next();
      }, this.intervalDuration);
    }

    pauseTimer() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    }

    restartTimerIfPlaying() {
      if (this.isPlaying && !this.userPaused) {
        this.startTimer();
      }
    }

    play() {
      this.isPlaying = true;
      this.startTimer();
    }

    pause() {
      this.isPlaying = false;
      this.pauseTimer();
      this.updatePlayStateUI();
    }

    updatePlayStateUI() {
      if (!this.pauseIcon || !this.playIcon || !this.toggleBtn) return;
      if (this.isPlaying) {
        this.pauseIcon.style.display = 'block';
        this.playIcon.style.display = 'none';
        this.toggleBtn.setAttribute('title', 'Tạm dừng chuyển cảnh');
      } else {
        this.pauseIcon.style.display = 'none';
        this.playIcon.style.display = 'block';
        this.toggleBtn.setAttribute('title', 'Tiếp tục phát');
      }
    }
  }

  // Export & Auto-init
  window.HeroSlideshow = HeroSlideshow;

  document.addEventListener('DOMContentLoaded', () => {
    const el = document.querySelector('.hero-slideshow');
    if (el && el.dataset.autoInit !== 'false') {
      new HeroSlideshow(el);
    }
  });
})();
