/**
 * AI TravelMate - Core Application JavaScript
 * Global Shell, Header, Navigation, Modals, Toasts, Animations, Lucide Icons
 */

(function () {
  'use strict';

  // ── 1. Lucide Icons Helper ──
  function initIcons() {
    if (typeof lucide !== 'undefined' && lucide.createIcons) {
      lucide.createIcons();
    }
  }

  window.initLucideIcons = initIcons;

  // ── 2. Toast System ──
  const toastContainer = document.createElement('div');
  toastContainer.className = 'toast-container';
  toastContainer.id = 'toast-container';
  document.body.appendChild(toastContainer);

  window.toast = {
    show(message, type = 'info', duration = 3500) {
      const el = document.createElement('div');
      el.className = `toast toast-${type}`;
      
      const iconMap = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
      };

      el.innerHTML = `
        <span class="toast-icon">${iconMap[type] || 'ℹ'}</span>
        <div class="toast-content">${message}</div>
        <button class="toast-close" aria-label="Đóng">&times;</button>
      `;

      el.querySelector('.toast-close').addEventListener('click', () => {
        el.classList.add('removing');
        setTimeout(() => el.remove(), 250);
      });

      toastContainer.appendChild(el);

      setTimeout(() => {
        if (el.parentNode) {
          el.classList.add('removing');
          setTimeout(() => el.remove(), 250);
        }
      }, duration);
    },

    success(msg) { this.show(msg, 'success'); },
    error(msg) { this.show(msg, 'error', 4500); },
    warning(msg) { this.show(msg, 'warning'); },
    info(msg) { this.show(msg, 'info'); }
  };

  // ── 3. Modal System ──
  window.modal = {
    open(modalId) {
      const modal = document.getElementById(modalId);
      if (!modal) return;
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';

      // Accessibility: focus first input or close button
      const focusable = modal.querySelector('input, select, textarea, button, [tabindex="0"]');
      if (focusable) focusable.focus();

      initIcons();
    },

    close(modalId) {
      const modal = document.getElementById(modalId);
      if (!modal) return;
      modal.classList.remove('active');
      document.body.style.overflow = '';
    },

    closeAll() {
      document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
      document.body.style.overflow = '';
    }
  };

  // Close modals on clicking overlay or Escape key
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
      window.modal.closeAll();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      window.modal.closeAll();
      closeMobileDrawer();
    }
  });

  // ── 4. Header Scroll Effect ──
  const header = document.getElementById('site-header');
  if (header) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 20) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }, { passive: true });
  }

  // ── 5. Mobile Drawer ──
  const mobileToggle = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const drawerOverlay = document.getElementById('drawer-overlay');
  const drawerCloseBtn = document.getElementById('drawer-close-btn');

  function openMobileDrawer() {
    if (mobileDrawer) mobileDrawer.classList.add('active');
    if (drawerOverlay) drawerOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileDrawer() {
    if (mobileDrawer) mobileDrawer.classList.remove('active');
    if (drawerOverlay) drawerOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (mobileToggle) mobileToggle.addEventListener('click', openMobileDrawer);
  if (drawerOverlay) drawerOverlay.addEventListener('click', closeMobileDrawer);
  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeMobileDrawer);

  // ── 6. Auth State in Header ──
  function setupHeaderAuth() {
    const user = API.auth.getCurrentUser();
    const guestBox = document.getElementById('header-guest');
    const userBox = document.getElementById('header-user');
    const userNameEl = document.getElementById('header-user-name');
    const userAvatarEl = document.getElementById('header-user-avatar');
    const logoutBtn = document.getElementById('logout-btn');
    const mobileAuthBox = document.getElementById('mobile-auth-box');

    if (user) {
      if (guestBox) guestBox.classList.add('hidden');
      if (userBox) userBox.classList.add('visible');
      if (userNameEl) userNameEl.textContent = user.name || 'Người dùng';
      if (userAvatarEl) userAvatarEl.textContent = (user.name ? user.name[0] : 'U').toUpperCase();

      if (mobileAuthBox) {
        mobileAuthBox.innerHTML = `
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;padding:8px 0;">
            <div class="avatar" style="background:var(--color-primary);color:#fff;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:bold;">${(user.name ? user.name[0] : 'U').toUpperCase()}</div>
            <div>
              <div style="font-weight:600;font-size:14px;color:var(--color-text-primary);">${user.name}</div>
              <div style="font-size:12px;color:var(--color-text-secondary);">${user.email}</div>
            </div>
          </div>
          <a href="/my-trips.html" class="btn btn-secondary btn-sm" style="width:100%;margin-bottom:8px;">Chuyến đi của tôi</a>
          <button id="mobile-logout-btn" class="btn btn-ghost btn-sm" style="width:100%;color:var(--color-error);">Đăng xuất</button>
        `;
        document.getElementById('mobile-logout-btn')?.addEventListener('click', () => API.auth.logout());
      }
    } else {
      if (guestBox) guestBox.classList.remove('hidden');
      if (userBox) userBox.classList.remove('visible');
      if (mobileAuthBox) {
        mobileAuthBox.innerHTML = `
          <a href="/login.html" class="btn btn-secondary btn-sm" style="width:100%;margin-bottom:8px;">Đăng nhập</a>
          <a href="/register.html" class="btn btn-primary btn-sm" style="width:100%;">Tạo tài khoản</a>
        `;
      }
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        API.auth.logout();
      });
    }

    // User dropdown toggle
    const userMenuBtn = document.getElementById('user-menu-btn');
    const userDropdown = document.getElementById('user-dropdown');
    if (userMenuBtn && userDropdown) {
      userMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = userDropdown.classList.contains('show');
        userDropdown.classList.toggle('show');
        userMenuBtn.setAttribute('aria-expanded', !isOpen);
      });

      document.addEventListener('click', () => {
        userDropdown.classList.remove('show');
        userMenuBtn.setAttribute('aria-expanded', 'false');
      });
    }
  }

  // ── 7. Active Nav Highlighting ──
  function highlightActiveNav() {
    const path = window.location.pathname.replace(/\/$/, '') || '/index.html';
    document.querySelectorAll('.site-nav .nav-link, .mobile-nav .nav-link').forEach(link => {
      const href = link.getAttribute('href');
      if (href && (path === href || path.endsWith(href) || (path === '/' && href === '/index.html'))) {
        link.classList.add('active');
      }
    });
  }

  // ── 8. Scroll Reveal via IntersectionObserver ──
  function setupScrollReveal() {
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px'
    });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }

  // ── 9. Currency Formatter Helper ──
  window.formatVND = function (amount) {
    if (amount === undefined || amount === null) return '0 đ';
    return Number(amount).toLocaleString('vi-VN') + ' đ';
  };

  // ── 10. Date Formatter Helper ──
  window.formatDateVN = function (dateStr) {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    } catch {
      return dateStr;
    }
  };

  // ── DOM Ready Init ──
  document.addEventListener('DOMContentLoaded', () => {
    initIcons();
    setupHeaderAuth();
    highlightActiveNav();
    setupScrollReveal();
  });
})();
