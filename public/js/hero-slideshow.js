/**
 * AI TravelMate - Hero Slideshow
 * Auto-playing crossfade slideshow with 700-1000ms transitions
 */

class HeroSlideshow {
  constructor(container, options = {}) {
    this.container = typeof container === 'string' ? document.querySelector(container) : container;
    if (!this.container) return;

    this.options = {
      interval: options.interval || 5000,        // 5s between slides
      transition: options.transition || 800,     // 800ms crossfade
      autoplay: options.autoplay !== false,      // Auto-play by default
      pauseOnHover: options.pauseOnHover !== false,
      slides: options.slides || []
    };

    this.currentIndex = 0;
    this.slides = [];
    this.timer = null;
    this.isPlaying = false;

    this.init();
  }

  init() {
    this.render();
    this.setupEventListeners();
    
    if (this.options.autoplay) {
      this.play();
    }
  }

  render() {
    const slidesHTML = this.options.slides.map((slide, index) => `
      <div class="hero-slide ${index === 0 ? 'active' : ''}" data-index="${index}">
        <img src="${slide.image}" alt="${slide.title}" class="hero-slide-image" loading="${index === 0 ? 'eager' : 'lazy'}">
        <div class="hero-slide-overlay"></div>
        <div class="hero-slide-content">
          <h1 class="hero-slide-title">${slide.title}</h1>
          <p class="hero-slide-subtitle">${slide.subtitle}</p>
          ${slide.cta ? `<a href="${slide.cta.link}" class="hero-slide-cta">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
            ${slide.cta.text}
          </a>` : ''}
        </div>
      </div>
    `).join('');

    const dotsHTML = this.options.slides.map((_, index) => 
      `<button class="hero-dot ${index === 0 ? 'active' : ''}" data-index="${index}" aria-label="Chuyển đến slide ${index + 1}"></button>`
    ).join('');

    this.container.innerHTML = `
      <div class="hero-slides">
        ${slidesHTML}
      </div>
      <button class="hero-arrow hero-arrow-prev" aria-label="Slide trước">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </button>
      <button class="hero-arrow hero-arrow-next" aria-label="Slide tiếp">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </button>
      <div class="hero-slideshow-dots">
        ${dotsHTML}
      </div>
    `;

    this.slides = this.container.querySelectorAll('.hero-slide');
    this.dots = this.container.querySelectorAll('.hero-dot');
  }

  setupEventListeners() {
    // Dots navigation
    this.dots.forEach(dot => {
      dot.addEventListener('click', () => {
        const index = parseInt(dot.dataset.index);
        this.goToSlide(index);
      });
    });

    // Arrow navigation
    const prevBtn = this.container.querySelector('.hero-arrow-prev');
    const nextBtn = this.container.querySelector('.hero-arrow-next');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => this.prev());
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.next());
    }

    // Pause on hover
    if (this.options.pauseOnHover) {
      this.container.addEventListener('mouseenter', () => this.pause());
      this.container.addEventListener('mouseleave', () => this.play());
    }

    // Pause when page is hidden
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pause();
      } else if (this.options.autoplay) {
        this.play();
      }
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (!this.isInViewport()) return;
      
      if (e.key === 'ArrowLeft') {
        this.prev();
      } else if (e.key === 'ArrowRight') {
        this.next();
      }
    });
  }

  goToSlide(index) {
    if (index === this.currentIndex) return;

    // Remove active class from current slide and dot
    this.slides[this.currentIndex].classList.remove('active');
    this.slides[this.currentIndex].classList.add('prev');
    this.dots[this.currentIndex].classList.remove('active');

    // Update index
    this.currentIndex = index;

    // Add active class to new slide and dot
    this.slides[this.currentIndex].classList.add('active');
    this.slides[this.currentIndex].classList.remove('prev');
    this.dots[this.currentIndex].classList.add('active');

    // Reset timer if autoplay is on
    if (this.isPlaying) {
      this.pause();
      this.play();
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

  play() {
    if (this.isPlaying) return;
    
    this.isPlaying = true;
    this.timer = setInterval(() => {
      this.next();
    }, this.options.interval);
  }

  pause() {
    if (!this.isPlaying) return;
    
    this.isPlaying = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  stop() {
    this.pause();
    this.goToSlide(0);
  }

  isInViewport() {
    const rect = this.container.getBoundingClientRect();
    return (
      rect.top < window.innerHeight &&
      rect.bottom > 0
    );
  }

  destroy() {
    this.pause();
    this.container.innerHTML = '';
  }
}

// Auto-initialize on page load
if (typeof window !== 'undefined') {
  window.HeroSlideshow = HeroSlideshow;

  // Initialize default slideshow if container exists
  document.addEventListener('DOMContentLoaded', () => {
    const container = document.querySelector('.hero-slideshow');
    if (container && container.dataset.autoInit !== 'false') {
      // Get slides from data attribute or use defaults
      const slidesData = container.dataset.slides ? JSON.parse(container.dataset.slides) : getDefaultSlides();
      
      new HeroSlideshow(container, {
        slides: slidesData,
        interval: parseInt(container.dataset.interval) || 5000,
        transition: parseInt(container.dataset.transition) || 800,
        autoplay: container.dataset.autoplay !== 'false'
      });
    }
  });
}

// Default slides for Vietnam travel
function getDefaultSlides() {
  return [
    {
      image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=1920&q=80',
      title: 'Khám phá Vẻ Đẹp Việt Nam',
      subtitle: 'Từ núi non hùng vĩ đến biển xanh bao la, lập kế hoạch du lịch thông minh với AI TravelMate',
      cta: { text: 'Bắt đầu khám phá', link: '/explore.html' }
    },
    {
      image: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=1920&q=80',
      title: 'Hạ Long - Kỳ Quan Thế Giới',
      subtitle: 'Hàng ngàn hòn đảo đá vôi kỳ ảo giữa vịnh xanh biếc',
      cta: { text: 'Xem chi tiết', link: '/destination-detail.html?id=1' }
    },
    {
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1920&q=80',
      title: 'Hội An - Phố Cổ Đèn Lồng',
      subtitle: 'Di sản văn hóa thế giới với kiến trúc cổ kính và ẩm thực đặc sắc',
      cta: { text: 'Khám phá ngay', link: '/destination-detail.html?id=2' }
    },
    {
      image: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=1920&q=80',
      title: 'Phú Quốc - Đảo Ngọc Thiên Đường',
      subtitle: 'Bãi biển dài tuyệt đẹp, rừng nguyên sinh và hải sản tươi ngon',
      cta: { text: 'Lên lịch trình', link: '/planner.html' }
    },
    {
      image: 'https://images.unsplash.com/photo-1566870317284-1c6e6c6e1d6f?w=1920&q=80',
      title: 'Đà Lạt - Thành Phố Ngàn Hoa',
      subtitle: 'Khí hậu mát mẻ quanh năm, thác nước, hồ nước và kiến trúc Pháp cổ',
      cta: { text: 'Tìm hiểu thêm', link: '/destination-detail.html?id=3' }
    }
  ];
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = HeroSlideshow;
}
