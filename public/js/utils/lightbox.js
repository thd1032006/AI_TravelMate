/**
 * AI TravelMate - Lightbox Gallery
 * Full-screen image viewer with navigation
 */

class Lightbox {
  constructor(images = [], options = {}) {
    this.images = images;
    this.currentIndex = 0;
    this.options = {
      showThumbnails: true,
      showCaptions: true,
      loop: true,
      keyboardNav: true,
      ...options
    };
    
    this.overlay = null;
    this.init();
  }

  init() {
    this.createOverlay();
    this.attachEvents();
  }

  createOverlay() {
    // Remove existing overlay if any
    const existing = document.getElementById('lightbox-overlay');
    if (existing) existing.remove();

    this.overlay = document.createElement('div');
    this.overlay.id = 'lightbox-overlay';
    this.overlay.className = 'lightbox-overlay';
    this.overlay.innerHTML = `
      <div class="lightbox-container">
        <div class="lightbox-header">
          <div class="lightbox-title"></div>
          <div class="lightbox-counter"></div>
        </div>
        
        <button class="lightbox-close" aria-label="Đóng">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
        
        <div class="lightbox-main">
          <div class="lightbox-loading"></div>
          <img class="lightbox-image" alt="" />
          
          <button class="lightbox-arrow lightbox-arrow-prev" aria-label="Ảnh trước">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
          
          <button class="lightbox-arrow lightbox-arrow-next" aria-label="Ảnh tiếp">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
        </div>
        
        ${this.options.showCaptions ? '<div class="lightbox-caption"></div>' : ''}
        ${this.options.showThumbnails ? '<div class="lightbox-thumbnails"></div>' : ''}
      </div>
    `;

    document.body.appendChild(this.overlay);
  }

  attachEvents() {
    // Close button
    this.overlay.querySelector('.lightbox-close').addEventListener('click', () => this.close());

    // Navigation arrows
    this.overlay.querySelector('.lightbox-arrow-prev').addEventListener('click', () => this.prev());
    this.overlay.querySelector('.lightbox-arrow-next').addEventListener('click', () => this.next());

    // Click outside to close
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) {
        this.close();
      }
    });

    // Keyboard navigation
    if (this.options.keyboardNav) {
      document.addEventListener('keydown', (e) => {
        if (!this.overlay.classList.contains('active')) return;
        
        if (e.key === 'Escape') this.close();
        if (e.key === 'ArrowLeft') this.prev();
        if (e.key === 'ArrowRight') this.next();
      });
    }

    // Swipe gestures for mobile
    let touchStartX = 0;
    let touchEndX = 0;

    this.overlay.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    });

    this.overlay.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      
      if (Math.abs(diff) > 50) {
        if (diff > 0) {
          this.next();
        } else {
          this.prev();
        }
      }
    });
  }

  open(index = 0) {
    this.currentIndex = index;
    this.overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    this.loadImage(this.currentIndex);
    this.updateUI();
    
    if (this.options.showThumbnails) {
      this.renderThumbnails();
    }
  }

  close() {
    this.overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  prev() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
    } else if (this.options.loop) {
      this.currentIndex = this.images.length - 1;
    }
    this.loadImage(this.currentIndex);
    this.updateUI();
  }

  next() {
    if (this.currentIndex < this.images.length - 1) {
      this.currentIndex++;
    } else if (this.options.loop) {
      this.currentIndex = 0;
    }
    this.loadImage(this.currentIndex);
    this.updateUI();
  }

  goTo(index) {
    if (index >= 0 && index < this.images.length) {
      this.currentIndex = index;
      this.loadImage(this.currentIndex);
      this.updateUI();
    }
  }

  loadImage(index) {
    const image = this.images[index];
    if (!image) return;

    const img = this.overlay.querySelector('.lightbox-image');
    const loading = this.overlay.querySelector('.lightbox-loading');

    // Show loading
    loading.style.display = 'block';
    img.style.opacity = '0';

    // Load image
    const tempImg = new Image();
    tempImg.onload = () => {
      img.src = image.url || image.src || image;
      img.alt = image.alt || image.title || '';
      img.style.opacity = '1';
      loading.style.display = 'none';
    };
    tempImg.onerror = () => {
      img.src = window.ImageHandler?.PLACEHOLDER_SVG || '';
      img.alt = 'Lỗi tải ảnh';
      loading.style.display = 'none';
    };
    tempImg.src = image.url || image.src || image;
  }

  updateUI() {
    const image = this.images[this.currentIndex];
    
    // Update title
    const title = this.overlay.querySelector('.lightbox-title');
    title.textContent = image.title || image.alt || 'Ảnh';

    // Update counter
    const counter = this.overlay.querySelector('.lightbox-counter');
    counter.textContent = `${this.currentIndex + 1} / ${this.images.length}`;

    // Update caption
    if (this.options.showCaptions) {
      const caption = this.overlay.querySelector('.lightbox-caption');
      caption.textContent = image.caption || image.description || '';
    }

    // Update arrow states
    const prevBtn = this.overlay.querySelector('.lightbox-arrow-prev');
    const nextBtn = this.overlay.querySelector('.lightbox-arrow-next');
    
    if (!this.options.loop) {
      prevBtn.disabled = this.currentIndex === 0;
      nextBtn.disabled = this.currentIndex === this.images.length - 1;
    }

    // Update thumbnails
    if (this.options.showThumbnails) {
      this.updateThumbnails();
    }
  }

  renderThumbnails() {
    const container = this.overlay.querySelector('.lightbox-thumbnails');
    if (!container) return;

    container.innerHTML = this.images.map((image, index) => `
      <img 
        src="${image.thumbnail || image.url || image.src || image}" 
        alt="${image.alt || ''}"
        class="lightbox-thumbnail ${index === this.currentIndex ? 'active' : ''}"
        data-index="${index}"
      />
    `).join('');

    // Attach click events to thumbnails
    container.querySelectorAll('.lightbox-thumbnail').forEach(thumb => {
      thumb.addEventListener('click', () => {
        this.goTo(parseInt(thumb.dataset.index));
      });
    });

    // Scroll active thumbnail into view
    this.scrollThumbnailIntoView();
  }

  updateThumbnails() {
    const thumbnails = this.overlay.querySelectorAll('.lightbox-thumbnail');
    thumbnails.forEach((thumb, index) => {
      thumb.classList.toggle('active', index === this.currentIndex);
    });
    this.scrollThumbnailIntoView();
  }

  scrollThumbnailIntoView() {
    const container = this.overlay.querySelector('.lightbox-thumbnails');
    const activeThumbnail = container?.querySelector('.lightbox-thumbnail.active');
    
    if (activeThumbnail && container) {
      const containerRect = container.getBoundingClientRect();
      const thumbRect = activeThumbnail.getBoundingClientRect();
      
      if (thumbRect.left < containerRect.left || thumbRect.right > containerRect.right) {
        activeThumbnail.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }

  setImages(images) {
    this.images = images;
    if (this.overlay.classList.contains('active')) {
      this.currentIndex = 0;
      this.loadImage(0);
      this.updateUI();
      if (this.options.showThumbnails) {
        this.renderThumbnails();
      }
    }
  }

  destroy() {
    if (this.overlay) {
      this.overlay.remove();
    }
  }
}

// Export to window
if (typeof window !== 'undefined') {
  window.Lightbox = Lightbox;

  // Auto-initialize for galleries with data-lightbox attribute
  document.addEventListener('DOMContentLoaded', () => {
    const galleries = document.querySelectorAll('[data-lightbox]');
    
    galleries.forEach(gallery => {
      const images = Array.from(gallery.querySelectorAll('img')).map(img => ({
        url: img.dataset.fullsize || img.src,
        thumbnail: img.src,
        alt: img.alt,
        title: img.title || img.alt,
        caption: img.dataset.caption || ''
      }));

      if (images.length > 0) {
        const lightbox = new Lightbox(images);
        
        // Open lightbox on click
        gallery.querySelectorAll('img').forEach((img, index) => {
          img.addEventListener('click', (e) => {
            e.preventDefault();
            lightbox.open(index);
          });
        });
      }
    });
  });
}

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Lightbox;
}
