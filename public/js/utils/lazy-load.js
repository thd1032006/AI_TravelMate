/**
 * AI TravelMate - Lazy Loading Utility
 * Optimize image loading performance
 */

(function() {
  'use strict';

  // Intersection Observer for lazy loading
  let observer = null;

  /**
   * Initialize lazy loading for images
   */
  function initLazyLoad() {
    if (!('IntersectionObserver' in window)) {
      // Fallback for older browsers - load all images immediately
      loadAllImages();
      return;
    }

    const options = {
      root: null,
      rootMargin: '50px', // Start loading 50px before image enters viewport
      threshold: 0.01
    };

    observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          loadImage(img);
          obs.unobserve(img);
        }
      });
    }, options);

    // Observe all lazy images
    observeLazyImages();
  }

  /**
   * Observe all images with data-src attribute
   */
  function observeLazyImages() {
    const lazyImages = document.querySelectorAll('img[data-src], img[loading="lazy"]');
    lazyImages.forEach(img => {
      if (observer) {
        observer.observe(img);
      }
    });
  }

  /**
   * Load a single image
   * @param {HTMLImageElement} img - Image element
   */
  function loadImage(img) {
    const src = img.dataset.src || img.src;
    if (!src) return;

    // Create a new image to preload
    const tempImg = new Image();
    
    tempImg.onload = () => {
      img.src = src;
      img.classList.add('loaded');
      img.removeAttribute('data-src');
      
      // Fade in effect
      img.style.opacity = '0';
      img.style.transition = 'opacity 0.3s ease';
      requestAnimationFrame(() => {
        img.style.opacity = '1';
      });
    };

    tempImg.onerror = () => {
      // Use placeholder on error
      img.src = getPlaceholderImage(img.width, img.height);
      img.classList.add('error');
    };

    tempImg.src = src;
  }

  /**
   * Generate placeholder image URL
   * @param {number} width - Image width
   * @param {number} height - Image height
   * @returns {string} Placeholder URL
   */
  function getPlaceholderImage(width = 400, height = 300) {
    const w = width || 400;
    const h = height || 300;
    // Use a simple SVG placeholder
    return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'%3E%3Crect fill='%23e2e8f0' width='${w}' height='${h}'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='18' fill='%2394a3b8'%3EImage%3C/text%3E%3C/svg%3E`;
  }

  /**
   * Fallback: Load all images immediately
   */
  function loadAllImages() {
    const lazyImages = document.querySelectorAll('img[data-src]');
    lazyImages.forEach(img => {
      if (img.dataset.src) {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
      }
    });
  }

  /**
   * Refresh lazy load observer (call after dynamic content added)
   */
  function refresh() {
    if (observer) {
      observeLazyImages();
    }
  }

  /**
   * Preload critical images
   * @param {string[]} urls - Array of image URLs to preload
   */
  function preloadImages(urls) {
    urls.forEach(url => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = url;
      document.head.appendChild(link);
    });
  }

  // Auto-initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLazyLoad);
  } else {
    initLazyLoad();
  }

  // Export to window
  window.LazyLoad = {
    init: initLazyLoad,
    refresh,
    preloadImages,
    loadImage
  };

})();
