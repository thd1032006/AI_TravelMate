/**
 * ============================================
 * FLOATING HOTLINE COMPONENT
 * Handles floating hotline button interactions
 * ============================================
 */

(function() {
  'use strict';

  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHotline);
  } else {
    initHotline();
  }

  function initHotline() {
    if (document.getElementById('hotline-float') || document.body.dataset.hotlinePending) return;
    document.body.dataset.hotlinePending = 'true';
    loadHotlineComponent();
  }

  function loadHotlineComponent() {
    fetch('/components/hotline.html')
      .then(response => response.text())
      .then(html => {
        // Insert hotline component into body
        const container = document.createElement('div');
        container.innerHTML = html;
        document.body.appendChild(container.firstElementChild);
        
        // Initialize hotline interactions
        setupHotlineInteractions();
        document.dispatchEvent(new Event('travel-hotline:ready'));
      })
      .catch(error => {
        console.error('Failed to load hotline component:', error);
      })
      .finally(() => {
        delete document.body.dataset.hotlinePending;
      });
  }

  function setupHotlineInteractions() {
    const hotlineButton = document.getElementById('hotline-button');
    const hotlinePopup = document.getElementById('hotline-popup');
    
    if (!hotlineButton || !hotlinePopup) return;

    // Toggle popup on button click
    hotlineButton.addEventListener('click', function(e) {
      e.stopPropagation();
      toggleHotlinePopup();
    });

    // Close popup when clicking outside
    document.addEventListener('click', function(e) {
      const hotlineFloat = document.getElementById('hotline-float');
      if (hotlineFloat && !hotlineFloat.contains(e.target)) {
        closeHotlinePopup();
      }
    });

    // Prevent popup from closing when clicking inside
    hotlinePopup.addEventListener('click', function(e) {
      e.stopPropagation();
    });

    // Close popup on ESC key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') {
        closeHotlinePopup();
      }
    });

    // Track analytics on contact clicks
    const contactItems = hotlinePopup.querySelectorAll('.hotline-contact-item');
    contactItems.forEach(item => {
      item.addEventListener('click', function() {
        const contactType = this.querySelector('strong').textContent;
        trackHotlineInteraction(contactType);
      });
    });
  }

  function toggleHotlinePopup() {
    const hotlineButton = document.getElementById('hotline-button');
    const hotlinePopup = document.getElementById('hotline-popup');
    
    if (!hotlineButton || !hotlinePopup) return;

    const isActive = hotlinePopup.classList.contains('active');
    
    if (isActive) {
      closeHotlinePopup();
    } else {
      openHotlinePopup();
    }
  }

  function openHotlinePopup() {
    const hotlineButton = document.getElementById('hotline-button');
    const hotlinePopup = document.getElementById('hotline-popup');
    
    if (!hotlineButton || !hotlinePopup) return;

    hotlinePopup.classList.add('active');
    hotlineButton.classList.add('active');
    
    // Track popup open
    trackHotlineInteraction('Popup Opened');
  }

  function closeHotlinePopup() {
    const hotlineButton = document.getElementById('hotline-button');
    const hotlinePopup = document.getElementById('hotline-popup');
    
    if (!hotlineButton || !hotlinePopup) return;

    hotlinePopup.classList.remove('active');
    hotlineButton.classList.remove('active');
  }

  function trackHotlineInteraction(action) {
    // Log to console for development
    console.log('Hotline interaction:', action);
    
    // TODO: Send to analytics service
    // Example: gtag('event', 'hotline_interaction', { action: action });
  }

  // Show hotline after a delay on first visit
  setTimeout(() => {
    const hotlineButton = document.getElementById('hotline-button');
    if (hotlineButton && !matchMedia('(prefers-reduced-motion: reduce)').matches && !sessionStorage.getItem('hotline_shown')) {
      // Add a subtle bounce animation to draw attention
      hotlineButton.style.animation = 'bounce 0.6s ease-in-out 3';
      sessionStorage.setItem('hotline_shown', 'true');
    }
  }, 3000);

})();

// Add bounce animation style
if (!document.getElementById('hotline-bounce-style')) {
  const style = document.createElement('style');
  style.id = 'hotline-bounce-style';
  style.textContent = `
    @keyframes bounce {
      0%, 100% {
        transform: translateY(0);
      }
      50% {
        transform: translateY(-10px);
      }
    }
  `;
  document.head.appendChild(style);
}
