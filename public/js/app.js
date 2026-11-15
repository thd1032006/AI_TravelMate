/**
 * AI TravelMate - Core Application JavaScript
 * Global Shell, Header, Navigation, Modals, Toasts, Animations, Lucide Icons
 */

(function () {
  'use strict';

  // ── 0. Theme System (Light / Dark Mode) ──
  function getPreferredTheme() {
    try {
      const saved = localStorage.getItem('travelmate_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    } catch (e) {
      // ignore
    }
    return 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (document.body) {
      if (theme === 'dark') {
        document.body.classList.add('dark');
      } else {
        document.body.classList.remove('dark');
      }
    }
    try {
      localStorage.setItem('travelmate_theme', theme);
    } catch (e) {}
  }

  // Initial immediate apply to prevent flash
  const initialTheme = getPreferredTheme();
  document.documentElement.setAttribute('data-theme', initialTheme);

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
      if (!modal) {
        console.warn('Modal not found:', modalId);
        return;
      }
      modal.classList.add('active', 'open');
      modal.style.display = 'flex';
      modal.style.opacity = '1';
      modal.style.visibility = 'visible';
      document.body.style.overflow = 'hidden';

      // Accessibility: focus first input or close button
      const focusable = modal.querySelector('input:not([type="hidden"]), select, textarea, button, [tabindex="0"]');
      if (focusable) focusable.focus();

      initIcons();
    },

    close(modalId) {
      const modal = document.getElementById(modalId);
      if (!modal) return;
      modal.classList.remove('active', 'open');
      modal.style.display = '';
      modal.style.opacity = '';
      modal.style.visibility = '';
      document.body.style.overflow = '';
    },

    closeAll() {
      document.querySelectorAll('.modal-overlay').forEach(m => {
        m.classList.remove('active', 'open');
        m.style.display = '';
        m.style.opacity = '';
        m.style.visibility = '';
      });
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
    const userDropdown = document.getElementById('user-dropdown');
    const userMenuBtn = document.getElementById('user-menu-btn');
    const mobileAuthBox = document.getElementById('mobile-auth-box');

    if (user) {
      if (guestBox) {
        guestBox.classList.add('hidden');
        guestBox.style.display = 'none';
      }
      if (userBox) {
        userBox.classList.add('visible');
        userBox.style.display = 'flex';
      }

      const initialChar = (user.name ? user.name[0] : (user.email ? user.email[0] : 'U')).toUpperCase();
      if (userNameEl) userNameEl.textContent = user.name || user.email || 'Người dùng';
      if (userAvatarEl) userAvatarEl.textContent = initialChar;

      // Populate rich user dropdown menu
      if (userDropdown) {
        const isAdmin = user.role === 'admin';
        userDropdown.innerHTML = `
          <div style="padding:14px 16px; border-bottom:1px solid var(--color-border); background:var(--color-surface-2, #f8fafc);">
            <div style="display:flex; align-items:center; gap:12px; margin-bottom:10px;">
              <div style="width:40px; height:40px; border-radius:50%; background:var(--color-primary, #0F766E); color:#fff; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:16px; flex-shrink:0; box-shadow:0 2px 6px rgba(0,0,0,0.12);">
                ${initialChar}
              </div>
              <div style="overflow:hidden; flex:1;">
                <div style="font-weight:700; font-size:14px; color:var(--color-text-primary); white-space:nowrap; text-overflow:ellipsis; overflow:hidden;" title="${user.name || ''}">
                  ${user.name || 'Người dùng'}
                </div>
                <div style="font-size:12px; color:var(--color-text-secondary); white-space:nowrap; text-overflow:ellipsis; overflow:hidden;" title="${user.email || ''}">
                  ${user.email || ''}
                </div>
              </div>
            </div>
            <div style="display:flex; align-items:center; justify-content:space-between; padding-top:4px;">
              <span style="font-size:11px; text-transform:uppercase; letter-spacing:0.5px; color:var(--color-text-secondary); font-weight:600;">Vai trò:</span>
              ${isAdmin 
                ? '<span style="background:#fee2e2; color:#b91c1c; border:1px solid #fca5a5; padding:2px 8px; border-radius:12px; font-size:11px; font-weight:700;">👑 Quản trị viên (Admin)</span>'
                : '<span style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; padding:2px 8px; border-radius:12px; font-size:11px; font-weight:700;">👤 Người dùng (User)</span>'
              }
            </div>
          </div>

          <div style="padding:6px 0;">
            <a href="/my-trips.html" class="dropdown-item" style="display:flex; align-items:center; gap:10px; padding:9px 16px; font-size:13px; color:var(--color-text-primary); text-decoration:none;">
              <span>✈️ Chuyến đi của tôi</span>
            </a>
            <a href="/profile.html" class="dropdown-item" style="display:flex; align-items:center; gap:10px; padding:9px 16px; font-size:13px; color:var(--color-text-primary); text-decoration:none;">
              <span>⚙️ Cài đặt tài khoản & Đổi MK</span>
            </a>
            ${isAdmin ? `
            <a href="/admin-dashboard.html" class="dropdown-item" style="display:flex; align-items:center; gap:10px; padding:9px 16px; font-size:13px; color:#b91c1c; font-weight:600; background:#fff5f5; text-decoration:none;">
              <span>🛡️ Trang quản trị (Admin)</span>
            </a>` : ''}
          </div>

          <div style="border-top:1px solid var(--color-border); padding:6px 0;">
            <a href="/login.html" id="switch-account-btn" class="dropdown-item" style="display:flex; align-items:center; gap:10px; padding:9px 16px; font-size:13px; color:var(--color-primary); text-decoration:none; font-weight:500;">
              <span>🔄 Đổi tài khoản khác</span>
            </a>
            <button id="logout-btn" class="dropdown-item" style="display:flex; align-items:center; gap:10px; padding:9px 16px; font-size:13px; color:#ef4444; width:100%; text-align:left; background:none; border:none; cursor:pointer; font-weight:600;">
              <span>🚪 Đăng xuất (Log out)</span>
            </button>
          </div>
        `;
      }

      // Populate Mobile Drawer Auth
      if (mobileAuthBox) {
        const isAdmin = user.role === 'admin';
        mobileAuthBox.innerHTML = `
          <div style="padding:12px; background:var(--color-surface-2, #f8fafc); border-radius:8px; margin-bottom:12px;">
            <div style="display:flex; align-items:center; gap:12px; margin-bottom:8px;">
              <div class="avatar" style="background:var(--color-primary); color:#fff; width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:bold; font-size:16px;">
                ${initialChar}
              </div>
              <div style="overflow:hidden;">
                <div style="font-weight:700; font-size:14px; color:var(--color-text-primary);">${user.name || 'Người dùng'}</div>
                <div style="font-size:12px; color:var(--color-text-secondary);">${user.email || ''}</div>
              </div>
            </div>
            <div style="margin-top:4px;">
              ${isAdmin 
                ? '<span style="background:#fee2e2; color:#b91c1c; padding:2px 8px; border-radius:12px; font-size:11px; font-weight:700;">👑 Quản trị viên (Admin)</span>'
                : '<span style="background:#e0f2fe; color:#0369a1; padding:2px 8px; border-radius:12px; font-size:11px; font-weight:700;">👤 Người dùng (User)</span>'
              }
            </div>
          </div>
          <a href="/my-trips.html" class="btn btn-secondary btn-sm" style="width:100%; margin-bottom:6px;">✈️ Chuyến đi của tôi</a>
          <a href="/login.html" id="mobile-switch-btn" class="btn btn-ghost btn-sm" style="width:100%; margin-bottom:6px; color:var(--color-primary);">🔄 Đổi tài khoản khác</a>
          <button id="mobile-logout-btn" class="btn btn-ghost btn-sm" style="width:100%; color:var(--color-error); font-weight:600;">🚪 Đăng xuất</button>
        `;

        document.getElementById('mobile-switch-btn')?.addEventListener('click', (e) => {
          e.preventDefault();
          localStorage.removeItem('travelmate_user');
          window.location.href = '/login.html';
        });

        document.getElementById('mobile-logout-btn')?.addEventListener('click', () => {
          API.auth.logout();
        });
      }

      // Handle Switch Account & Logout Events
      const switchBtn = document.getElementById('switch-account-btn');
      if (switchBtn) {
        switchBtn.addEventListener('click', (e) => {
          e.preventDefault();
          localStorage.removeItem('travelmate_user');
          window.location.href = '/login.html';
        });
      }

      const logoutBtn = document.getElementById('logout-btn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
          e.preventDefault();
          API.auth.logout();
        });
      }

    } else {
      // Guest state
      if (guestBox) {
        guestBox.classList.remove('hidden');
        guestBox.style.display = 'flex';
      }
      if (userBox) {
        userBox.classList.remove('visible');
        userBox.style.display = 'none';
      }
      if (mobileAuthBox) {
        mobileAuthBox.innerHTML = `
          <a href="/login.html" class="btn btn-secondary btn-sm" style="width:100%; margin-bottom:8px;">Đăng nhập</a>
          <a href="/register.html" class="btn btn-primary btn-sm" style="width:100%;">Tạo tài khoản</a>
        `;
      }
    }

    // User dropdown toggle logic
    if (userMenuBtn && userDropdown) {
      // Replace button clone to clean old listeners
      const newBtn = userMenuBtn.cloneNode(true);
      userMenuBtn.parentNode.replaceChild(newBtn, userMenuBtn);

      newBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const isOpen = userDropdown.classList.contains('open') || userDropdown.classList.contains('show');
        if (isOpen) {
          userDropdown.classList.remove('open', 'show');
          newBtn.setAttribute('aria-expanded', 'false');
        } else {
          userDropdown.classList.add('open', 'show');
          newBtn.setAttribute('aria-expanded', 'true');
        }
      });

      document.addEventListener('click', (e) => {
        if (!userDropdown.contains(e.target) && !newBtn.contains(e.target)) {
          userDropdown.classList.remove('open', 'show');
          newBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  // ── 7. Active Nav Highlighting ──
  function highlightActiveNav() {
    let path = window.location.pathname.replace(/\/$/, '') || '/index.html';
    
    // Ánh xạ các trang chi tiết vào mục menu cha tương ứng
    let targetHref = path;
    if (path.includes('destination-detail.html')) targetHref = '/explore.html';
    if (path.includes('trip-detail.html')) targetHref = '/my-trips.html';

    document.querySelectorAll('.site-nav .nav-link, .mobile-nav .nav-link').forEach(link => {
      const href = link.getAttribute('href');
      link.classList.remove('active');
      if (href && !href.startsWith('javascript:')) {
        const cleanHref = href.split('?')[0];
        if (targetHref === cleanHref || targetHref.endsWith(cleanHref) || (targetHref === '/' && cleanHref === '/index.html')) {
          link.classList.add('active');
        }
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

  // ── 11. Theme Toggle Controller ──
  function setupThemeToggle() {
    let btn = document.getElementById('theme-toggle-btn');
    if (!btn) {
      const headerAuth = document.querySelector('.header-auth');
      if (headerAuth) {
        btn = document.createElement('button');
        btn.id = 'theme-toggle-btn';
        btn.className = 'theme-toggle-btn';
        btn.type = 'button';
        btn.setAttribute('aria-label', 'Chuyển đổi giao diện Sáng / Tối');
        btn.setAttribute('title', 'Chuyển đổi giao diện Sáng / Tối');
        btn.innerHTML = `
          <svg class="theme-icon theme-icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="4"></circle>
            <path d="M12 2v2"></path>
            <path d="M12 20v2"></path>
            <path d="m4.93 4.93 1.41 1.41"></path>
            <path d="m17.66 17.66 1.41 1.41"></path>
            <path d="M2 12h2"></path>
            <path d="M20 12h2"></path>
            <path d="m6.34 17.66-1.41 1.41"></path>
            <path d="m19.07 4.93-1.41 1.41"></path>
          </svg>
          <svg class="theme-icon theme-icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
          </svg>
        `;
        headerAuth.insertBefore(btn, headerAuth.firstChild);
      }
    }

    if (btn) {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const next = current === 'dark' ? 'light' : 'dark';

        btn.style.transform = 'rotate(180deg)';
        setTimeout(() => {
          btn.style.transform = '';
        }, 300);

        applyTheme(next);
      });
    }

    // Also support mobile drawer toggle
    const mobileNav = document.querySelector('.mobile-nav');
    if (mobileNav && !document.getElementById('mobile-theme-toggle')) {
      const mobileToggleWrapper = document.createElement('div');
      mobileToggleWrapper.id = 'mobile-theme-toggle';
      mobileToggleWrapper.style.cssText = 'display:flex; align-items:center; justify-content:space-between; padding:12px 0; border-top:1px solid var(--color-border); margin-top:12px;';
      mobileToggleWrapper.innerHTML = `
        <span style="font-size:14px; font-weight:600; color:var(--color-text-secondary);">Chế độ hiển thị</span>
        <button type="button" class="btn btn-secondary btn-sm" id="mobile-theme-toggle-btn" style="border-radius:var(--radius-full); padding:6px 14px; gap:6px;">
          🌓 Đổi Sáng/Tối
        </button>
      `;
      mobileNav.appendChild(mobileToggleWrapper);

      const mobileBtn = document.getElementById('mobile-theme-toggle-btn');
      if (mobileBtn) {
        mobileBtn.addEventListener('click', () => {
          const current = document.documentElement.getAttribute('data-theme') || 'light';
          applyTheme(current === 'dark' ? 'light' : 'dark');
        });
      }
    }

    // Reapply theme class to body in case body wasn't ready during initial script parse
    const activeTheme = getPreferredTheme();
    applyTheme(activeTheme);

    // Watch system changes
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('travelmate_theme')) {
          applyTheme(e.matches ? 'dark' : 'light');
        }
      });
    }
  }

  // ── DOM Ready Init ──
  document.addEventListener('DOMContentLoaded', () => {
    setupThemeToggle();
    initIcons();
    setupHeaderAuth();
    highlightActiveNav();
    setupScrollReveal();
  });
})();
