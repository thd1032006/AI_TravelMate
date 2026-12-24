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

    document.getElementById('hotline-close')?.addEventListener('click',closeHotlinePopup);
    const nav = document.querySelector('.mobile-nav');
    if (nav && !document.querySelector('.profile-help-dock')) {
      const contact = document.createElement('button');
      contact.className = 'nav-link tt-mobile-contact';
      contact.textContent = 'Liên hệ hỗ trợ';
      contact.type = 'button';
      const auth = document.getElementById('mobile-auth-box');
      if (auth) auth.before(contact);
      else nav.append(contact);
      contact.addEventListener('click',event => {
        event.stopPropagation();
        document.getElementById('drawer-close-btn')?.click();
        openHotlinePopup();
      });
      document.body.classList.add('tt-contact-in-drawer');
    }
    hotlineButton.setAttribute('aria-expanded','false');
    hotlineButton.setAttribute('aria-controls','hotline-popup');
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

    // Note: clicking tel: only opens the user's dialer — never fabricate a "connected call" notification.
    const toggleCbBtn = document.getElementById('hotline-toggle-callback');
    const cbForm = document.getElementById('hotline-callback-form');
    const cbStatus = document.getElementById('hotline-cb-status');
    const cbSubmit = document.getElementById('hotline-cb-submit');
    const cbName = document.getElementById('hotline-cb-name');
    const cbPhone = document.getElementById('hotline-cb-phone');
    const cbType = document.getElementById('hotline-cb-type');
    const cbMsg = document.getElementById('hotline-cb-msg');

    if (toggleCbBtn && cbForm) {
      let cbRequestKey = (window.crypto?.randomUUID ? crypto.randomUUID() : `cb_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`);
      const resetKey = () => { cbRequestKey = (window.crypto?.randomUUID ? crypto.randomUUID() : `cb_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`); };
      [cbName, cbPhone, cbType, cbMsg].forEach(el => el?.addEventListener('input', resetKey));

      window.openAccessReport = placeId => {
        openHotlinePopup();
        if (cbForm.hidden) toggleCbBtn.click();
        if (!cbMsg.value.trim() || cbMsg.value === cbMsg.dataset.accessDraft) {
          const ref = /^poi:[\w:-]{1,120}$/.test(placeId) ? ' (' + placeId + ')' : '';
          cbType.value = 'support';
          cbMsg.value = cbMsg.dataset.accessDraft = 'Đề nghị kiểm tra vị trí và lối tiếp cận trên bản đồ' + ref + '. ';
          resetKey();
        }
        cbMsg.focus();
      };

      toggleCbBtn.addEventListener('click', () => {
        const showForm = cbForm.hidden;
        cbForm.hidden = !showForm;
        toggleCbBtn.setAttribute('aria-expanded',String(showForm));
        toggleCbBtn.textContent = showForm ? 'Quay lại thông tin liên hệ' : 'Yêu cầu gọi lại hoặc hỗ trợ';
        hotlinePopup.scrollTop = 0;
        if (showForm) {
          const user = window.API?.auth?.getCurrentUser?.();
          if (user?.name && cbName && !cbName.value) cbName.value = user.name;
          cbName?.focus();
        }
      });

      cbForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!cbSubmit || cbSubmit.disabled) return;
        cbSubmit.disabled = true;
        if (cbStatus) { cbStatus.textContent = 'Đang gửi yêu cầu…'; cbStatus.style.color = 'var(--color-text-secondary)'; }
        try {
          const payload = {
            name: cbName?.value.trim(),
            phone: cbPhone?.value.trim(),
            requestType: cbType?.value || 'callback',
            message: cbMsg?.value.trim(),
            sourcePage: location.pathname,
            requestKey: cbRequestKey
          };
          const res = window.API?.request
            ? await window.API.request('/support/requests', { method: 'POST', body: JSON.stringify(payload) })
            : await fetch('/api/support/requests', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            }).then(async r => { const d = await r.json(); if (!r.ok) throw new Error(d.error || 'Gửi yêu cầu thất bại'); return d; });
          if (cbStatus) {
            cbStatus.textContent = res?.message || 'Đã gửi yêu cầu hỗ trợ thành công.';
            cbStatus.style.color = 'var(--color-success, #16a34a)';
          }
          cbForm.reset();
          resetKey();
        } catch (err) {
          if (cbStatus) {
            cbStatus.textContent = err.message || 'Không thể gửi yêu cầu lúc này.';
            cbStatus.style.color = 'var(--color-error, #dc2626)';
          }
        } finally {
          cbSubmit.disabled = false;
        }
      });
    }

    // Hydrate hotline config from backend business settings if available
    fetch('/api/support/public-config')
      .then(r => r.ok ? r.json() : null)
      .then(res => {
        const cfg = res?.data;
        if (!cfg) return;
        const numEl = hotlinePopup.querySelector('[data-hotline-number]');
        const telEl = hotlinePopup.querySelector('[data-hotline-tel]');
        const hoursEl = hotlinePopup.querySelector('[data-hotline-hours]');
        if (numEl && cfg.hotline) numEl.textContent = cfg.hotline;
        if (telEl && cfg.hotline) telEl.href = `tel:${cfg.hotline.replace(/[^0-9+]/g, '')}`;
        if (hoursEl && cfg.hours) hoursEl.textContent = cfg.hours;
      })
      .catch(() => {});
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
    hotlinePopup.scrollTop = 0;
    document.getElementById('hotline-close')?.focus({preventScroll:true});
    hotlineButton.classList.add('active');
    hotlineButton.setAttribute('aria-expanded','true');
    
    // Track popup open
    trackHotlineInteraction('Popup Opened');
  }

  function closeHotlinePopup() {
    const hotlineButton = document.getElementById('hotline-button');
    const hotlinePopup = document.getElementById('hotline-popup');
    
    if (!hotlineButton || !hotlinePopup) return;

    const restoreFocus = hotlinePopup.contains(document.activeElement);
    hotlinePopup.classList.remove('active');
    if (restoreFocus) {
      const trigger = hotlineButton.getClientRects().length ? hotlineButton : document.getElementById('mobile-menu-btn');
      trigger?.focus({preventScroll:true});
    }
    hotlineButton.classList.remove('active');
    hotlineButton.setAttribute('aria-expanded','false');
  }

  function trackHotlineInteraction(action) {
    // Log to console for development
    console.log('Hotline interaction:', action);
    
    // TODO: Send to analytics service
    // Example: gtag('event', 'hotline_interaction', { action: action });
  }
})();
