/**
 * AI TravelMate - Image Handler Utility
 * Centralized image URL management and error handling
 */

(function() {
  'use strict';

  // Unsplash collections for Vietnam travel
  const UNSPLASH_COLLECTIONS = {
    // Vietnam destinations
    vietnam: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80',
    halong: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&q=80',
    hoian: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
    danang: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&q=80',
    phuquoc: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80',
    dalat: 'https://images.unsplash.com/photo-1566870317284-1c6e6c6e1d6f?w=800&q=80',
    sapa: 'https://images.unsplash.com/photo-1509233725247-49e657c54213?w=800&q=80',
    nhatrang: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80',
    hue: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&q=80',
    hanoi: 'https://images.unsplash.com/photo-1509233725247-49e657c54213?w=800&q=80',
    saigon: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&q=80',
    // Categories
    beach: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80',
    mountain: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
    city: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&q=80',
    culture: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
    food: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&q=80',
    nature: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80'
  };

  // Fallback placeholder SVG
  const PLACEHOLDER_SVG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="800" height="600"%3E%3Crect fill="%23e2e8f0" width="800" height="600"/%3E%3Cg%3E%3Ctext x="50%25" y="45%25" dominant-baseline="middle" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="24" fill="%2394a3b8"%3EĐịa điểm du lịch%3C/text%3E%3Ctext x="50%25" y="55%25" dominant-baseline="middle" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="16" fill="%23cbd5e1"%3EVietnam Travel%3C/text%3E%3C/g%3E%3C/svg%3E';

  /**
   * Get optimized image URL
   * @param {string} url - Original image URL
   * @param {object} options - Image options (width, quality, format)
   * @returns {string} Optimized URL
   */
  function getOptimizedImageUrl(url, options = {}) {
    if (!url) return PLACEHOLDER_SVG;

    const {
      width = 800,
      quality = 80,
      format = 'auto'
    } = options;

    // Handle Unsplash URLs
    if (url.includes('unsplash.com')) {
      const baseUrl = url.split('?')[0];
      return `${baseUrl}?w=${width}&q=${quality}&fm=${format}`;
    }

    // Handle local URLs
    if (url.startsWith('/') || url.startsWith('./')) {
      return url;
    }

    // Handle data URLs
    if (url.startsWith('data:')) {
      return url;
    }

    // Return as-is for other URLs
    return url;
  }

  /**
   * Get image URL for destination
   * @param {object} destination - Destination object
   * @returns {string} Image URL
   */
  function getDestinationImage(destination) {
    if (!destination) return PLACEHOLDER_SVG;

    // Priority 1: destination.image_url
    if (destination.image_url || destination.imageUrl) {
      return getOptimizedImageUrl(destination.image_url || destination.imageUrl);
    }

    // Priority 2: Match by name
    const name = (destination.name || '').toLowerCase();
    for (const [key, url] of Object.entries(UNSPLASH_COLLECTIONS)) {
      if (name.includes(key)) {
        return url;
      }
    }

    // Priority 3: Match by category
    const category = (destination.category || '').toLowerCase();
    if (category.includes('biển') || category.includes('đảo')) {
      return UNSPLASH_COLLECTIONS.beach;
    }
    if (category.includes('núi') || category.includes('thiên nhiên')) {
      return UNSPLASH_COLLECTIONS.mountain;
    }
    if (category.includes('văn hóa') || category.includes('lịch sử')) {
      return UNSPLASH_COLLECTIONS.culture;
    }
    if (category.includes('đô thị')) {
      return UNSPLASH_COLLECTIONS.city;
    }

    // Fallback: General Vietnam image
    return UNSPLASH_COLLECTIONS.vietnam;
  }

  /**
   * Get banner/cover image for destination
   * @param {object} destination - Destination object
   * @returns {string} Banner URL
   */
  function getDestinationBanner(destination) {
    if (!destination) return PLACEHOLDER_SVG;

    // Priority: banner_url > image_url > fallback
    if (destination.banner_url || destination.bannerUrl) {
      return getOptimizedImageUrl(destination.banner_url || destination.bannerUrl, { width: 1920 });
    }

    return getOptimizedImageUrl(getDestinationImage(destination), { width: 1920 });
  }

  /**
   * Handle image load error
   * @param {Event} event - Error event
   * @param {object} options - Fallback options
   */
  function handleImageError(event, options = {}) {
    const img = event.target;
    const { fallback = PLACEHOLDER_SVG, retryCount = 0, maxRetries = 2 } = options;

    // Prevent infinite retry loop
    if (retryCount >= maxRetries) {
      img.src = fallback;
      img.classList.add('image-error');
      return;
    }

    // Try retry after delay
    setTimeout(() => {
      const originalSrc = img.dataset.originalSrc || img.src;
      img.dataset.originalSrc = originalSrc;
      img.dataset.retryCount = retryCount + 1;
      
      // Try loading again
      const tempImg = new Image();
      tempImg.onload = () => {
        img.src = originalSrc;
        img.classList.remove('image-error');
      };
      tempImg.onerror = () => {
        handleImageError({ target: img }, { 
          fallback, 
          retryCount: retryCount + 1, 
          maxRetries 
        });
      };
      tempImg.src = originalSrc;
    }, 1000 * (retryCount + 1)); // Exponential backoff
  }

  /**
   * Setup image error handlers for all images on page
   */
  function setupGlobalErrorHandlers() {
    // Handle errors for all images
    document.addEventListener('error', (event) => {
      if (event.target.tagName === 'IMG') {
        const img = event.target;
        if (!img.dataset.errorHandled) {
          img.dataset.errorHandled = 'true';
          handleImageError(event);
        }
      }
    }, true);
  }

  /**
   * Preload critical images
   * @param {string[]} urls - Image URLs to preload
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

  /**
   * Get responsive image srcset
   * @param {string} url - Base image URL
   * @returns {string} Srcset string
   */
  function getResponsiveSrcset(url) {
    if (!url || url.startsWith('data:')) return '';

    if (url.includes('unsplash.com')) {
      const baseUrl = url.split('?')[0];
      return `
        ${baseUrl}?w=400&q=80 400w,
        ${baseUrl}?w=800&q=80 800w,
        ${baseUrl}?w=1200&q=80 1200w,
        ${baseUrl}?w=1600&q=80 1600w
      `.trim();
    }

    return '';
  }

  // Auto-setup on page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupGlobalErrorHandlers);
  } else {
    setupGlobalErrorHandlers();
  }

  // Export to window
  window.ImageHandler = {
    getOptimizedImageUrl,
    getDestinationImage,
    getDestinationBanner,
    handleImageError,
    preloadImages,
    getResponsiveSrcset,
    PLACEHOLDER_SVG,
    UNSPLASH_COLLECTIONS
  };

})();
