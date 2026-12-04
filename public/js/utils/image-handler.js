/**
 * AI TravelMate - Image Handler Utility
 * Centralized image URL management and error handling
 */

(function() {
  'use strict';

  // Neutral placeholder SVG (never substitutes another place's photo)
  const PLACEHOLDER_SVG = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" fill="none">' +
    '<rect width="800" height="500" fill="#E2E8F0"/>' +
    '<path d="M235 330l110-125 90 95 68-72 117 102H235z" fill="#CBD5E1"/>' +
    '<circle cx="310" cy="175" r="30" fill="#CBD5E1"/>' +
    '<text x="400" y="395" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="22" font-weight="600" fill="#64748B">Chưa có ảnh xác minh</text>' +
    '</svg>'
  );

  // Kept empty intentionally so no component falls back to unrelated stock photos
  const UNSPLASH_COLLECTIONS = {};

  function isBlockedGenericStock(url) {
    return typeof url === 'string' && /images\.unsplash\.com/i.test(url);
  }

  /**
   * Get optimized image URL
   * @param {string} url - Original image URL
   * @param {object} options - Image options (width, quality, format)
   * @returns {string} Optimized URL
   */
  function getOptimizedImageUrl(url, options = {}) {
    if (!url || isBlockedGenericStock(url)) return PLACEHOLDER_SVG;

    // Handle local URLs
    if (url.startsWith('/') || url.startsWith('./')) {
      return url;
    }

    // Handle data URLs
    if (url.startsWith('data:')) {
      return url;
    }

    // Return as-is for verified remote URLs
    return url;
  }

  /**
   * Get image URL for destination
   * @param {object} destination - Destination object
   * @returns {string} Image URL
   */
  function getDestinationImage(destination) {
    if (!destination) return PLACEHOLDER_SVG;

    const candidate = destination.image_url || destination.imageUrl;
    if (candidate && !isBlockedGenericStock(candidate)) {
      return getOptimizedImageUrl(candidate);
    }

    // Never substitute an unrelated destination or generic stock photo
    return PLACEHOLDER_SVG;
  }

  /**
   * Get banner/cover image for destination
   * @param {object} destination - Destination object
   * @returns {string} Banner URL
   */
  function getDestinationBanner(destination) {
    if (!destination) return PLACEHOLDER_SVG;

    const banner = destination.banner_url || destination.bannerUrl;
    if (banner && !isBlockedGenericStock(banner)) {
      return getOptimizedImageUrl(banner, { width: 1920 });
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
