/**
 * AI TravelMate - Core Application JavaScript
 * Global Shell, Header, Navigation, Modals, Toasts, Animations, Lucide Icons
 */

(function () {
  'use strict';

  // ── 0. Theme System: Harmonized with ThemeSwitcher ──
  function getPreferredTheme() {
    if (window.ThemeSwitcher && typeof window.ThemeSwitcher.getTheme === 'function') {
      return window.ThemeSwitcher.getEffectiveTheme(window.ThemeSwitcher.getTheme());
    }
    try {
      const saved = localStorage.getItem('traveltrip_theme_preference') ||
                    localStorage.getItem('travelmate_theme') ||
                    localStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (e) {}
    return 'light';
  }

  function applyTheme(theme) {
    if (window.ThemeSwitcher && typeof window.ThemeSwitcher.setTheme === 'function') {
      window.ThemeSwitcher.setTheme(theme);
      return;
    }
    document.documentElement.setAttribute('data-theme', theme);
    if (document.body) {
      if (theme === 'dark') {
        document.body.classList.add('dark');
      } else {
        document.body.classList.remove('dark');
      }
    }
    try {
      localStorage.setItem('traveltrip_theme_preference', theme);
      localStorage.setItem('travelmate_theme', theme);
      localStorage.setItem('theme', theme);
    } catch (e) {}
  }

  // Only apply fallback if not already set by theme-switcher.js in <head>
  if (!document.documentElement.getAttribute('data-theme')) {
    const initialTheme = getPreferredTheme();
    document.documentElement.setAttribute('data-theme', initialTheme);
  }

  // ── 1. Lucide Icons Helper ──
  function initIcons() {
    if (typeof lucide !== 'undefined' && lucide.createIcons) {
      lucide.createIcons();
    }
  }

  window.initLucideIcons = initIcons;

  // ── 2. Toast System (Modern Professional Toast) ──
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    toastContainer.id = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const TOAST_ICONS = {
    success: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
    error: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    warning: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`
  };

  const DEFAULT_TITLES = {
    success: 'Thành công',
    error: 'Chưa đủ thông tin',
    warning: 'Lưu ý',
    info: 'Thông báo'
  };

  window.toast = {
    show(message, type = 'info', duration = 4000, customTitle = null) {
      if (!toastContainer) {
        toastContainer = document.getElementById('toast-container');
        if (!toastContainer) {
          toastContainer = document.createElement('div');
          toastContainer.className = 'toast-container';
          toastContainer.id = 'toast-container';
          document.body.appendChild(toastContainer);
        }
      }

      const title = customTitle || DEFAULT_TITLES[type] || 'Thông báo';
      const iconSvg = TOAST_ICONS[type] || TOAST_ICONS.info;

      const el = document.createElement('div');
      el.className = `toast toast-${type}`;
      
      el.innerHTML = `
        <div class="toast-icon-wrapper">
          <div class="toast-icon-badge">${iconSvg}</div>
        </div>
        <div class="toast-body">
          <div class="toast-title">${title}</div>
          <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" aria-label="Đóng">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
          </svg>
        </button>
        <div class="toast-progress-track">
          <div class="toast-progress-bar" style="animation-duration: ${duration}ms;"></div>
        </div>
      `;

      const removeToast = () => {
        if (el.classList.contains('removing')) return;
        el.classList.add('removing');
        setTimeout(() => {
          if (el.parentNode) el.remove();
        }, 260);
      };

      el.querySelector('.toast-close').addEventListener('click', removeToast);

      let timer = setTimeout(removeToast, duration);

      // Hover to pause auto dismiss
      el.addEventListener('mouseenter', () => {
        clearTimeout(timer);
        const bar = el.querySelector('.toast-progress-bar');
        if (bar) bar.style.animationPlayState = 'paused';
      });

      el.addEventListener('mouseleave', () => {
        const bar = el.querySelector('.toast-progress-bar');
        if (bar) bar.style.animationPlayState = 'running';
        timer = setTimeout(removeToast, 1800);
      });

      toastContainer.appendChild(el);
    },

    success(msg, title = 'Thành công', duration = 3500) {
      this.show(msg, 'success', duration, title);
    },
    error(msg, title = 'Chưa đủ thông tin', duration = 4500) {
      this.show(msg, 'error', duration, title);
    },
    warning(msg, title = 'Lưu ý', duration = 4000) {
      this.show(msg, 'warning', duration, title);
    },
    info(msg, title = 'Thông báo', duration = 3500) {
      this.show(msg, 'info', duration, title);
    }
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
    // Đồng bộ 2 khóa lưu trữ localStorage (travelmate_user và user) để tương thích mọi trang
    if (user && !localStorage.getItem('user')) {
      try { localStorage.setItem('user', JSON.stringify(user)); } catch (e) {}
    } else if (!user && localStorage.getItem('user')) {
      try { localStorage.setItem('travelmate_user', localStorage.getItem('user')); } catch (e) {}
    }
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
          <!-- User Profile Card Header -->
          <div style="padding:16px 18px; border-bottom:1px solid var(--color-border); background:linear-gradient(180deg, rgba(255,255,255,0.04) 0%, transparent 100%);">
            <div style="display:flex; align-items:center; gap:14px; margin-bottom:12px;">
              <!-- Squircle Avatar with Status Ring -->
              <div style="position:relative; flex-shrink:0;">
                <div style="width:44px; height:44px; border-radius:14px; background:linear-gradient(135deg, #0d9488 0%, #14b8a6 50%, #2dd4bf 100%); color:#fff; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:17px; box-shadow:0 4px 14px rgba(13, 148, 136, 0.35); border:2px solid rgba(255,255,255,0.25);">
                  ${initialChar}
                </div>
                <div style="position:absolute; bottom:-1px; right:-1px; width:12px; height:12px; border-radius:50%; background:#10b981; border:2px solid var(--color-surface, #0f172a); box-shadow:0 0 6px #10b981;" title="Trực tuyến"></div>
              </div>
              <div style="overflow:hidden; flex:1;">
                <div style="font-weight:700; font-size:15px; color:var(--color-text-primary); white-space:nowrap; text-overflow:ellipsis; overflow:hidden; letter-spacing:-0.2px;" title="${user.name || ''}">
                  ${user.name || 'Người dùng'}
                </div>
                <div style="font-size:12px; color:var(--color-text-secondary); white-space:nowrap; text-overflow:ellipsis; overflow:hidden; opacity:0.85;" title="${user.email || ''}">
                  ${user.email || ''}
                </div>
              </div>
            </div>

            <!-- Role Badge -->
            <div style="display:flex; align-items:center; justify-content:space-between;">
              ${isAdmin 
                ? `<div style="display:inline-flex; align-items:center; gap:6px; background:linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(249, 115, 22, 0.15)); border:1px solid rgba(239, 68, 68, 0.35); color:#f87171; padding:3px 10px; border-radius:999px; font-size:11px; font-weight:700; letter-spacing:0.3px;">
                    <span>👑</span> Quản trị viên (Admin)
                  </div>`
                : `<div style="display:inline-flex; align-items:center; gap:6px; background:rgba(13, 148, 136, 0.12); border:1px solid rgba(13, 148, 136, 0.3); color:var(--color-primary); padding:3px 10px; border-radius:999px; font-size:11px; font-weight:700; letter-spacing:0.3px;">
                    <span>✨</span> Thành viên (Member)
                  </div>`
              }
              <span style="font-size:11px; color:var(--color-text-tertiary); font-weight:500;">TravelMate ID</span>
            </div>
          </div>

          <!-- Section 1: Personal Hub & Navigation -->
          <div style="padding:8px 10px; display:flex; flex-direction:column; gap:3px;">
            <a href="/my-trips.html" class="user-menu-item">
              <div class="user-menu-icon-box" style="background:rgba(56, 189, 248, 0.12); color:#38bdf8;">
                ✈️
              </div>
              <div style="flex:1; overflow:hidden;">
                <div class="user-menu-title">Chuyến đi của tôi</div>
                <div class="user-menu-sub">Lịch trình & kế hoạch du lịch</div>
              </div>
              <span class="user-menu-chevron">&rsaquo;</span>
            </a>

            <a href="/profile.html" class="user-menu-item">
              <div class="user-menu-icon-box" style="background:rgba(168, 85, 247, 0.12); color:#c084fc;">
                ⚙️
              </div>
              <div style="flex:1; overflow:hidden;">
                <div class="user-menu-title">Cài đặt tài khoản</div>
                <div class="user-menu-sub">Thông tin cá nhân & mật khẩu</div>
              </div>
              <span class="user-menu-chevron">&rsaquo;</span>
            </a>

            ${window.location.pathname.includes('admin-dashboard.html') ? `
            <a href="/" class="user-menu-item user-menu-home-item" style="background:linear-gradient(135deg, rgba(20, 184, 166, 0.15) 0%, rgba(6, 182, 212, 0.1) 100%); border:1px solid rgba(45, 212, 191, 0.35);">
              <div class="user-menu-icon-box" style="background:rgba(20, 184, 166, 0.22); color:#2dd4bf;">
                🏠
              </div>
              <div style="flex:1; overflow:hidden;">
                <div class="user-menu-title" style="color:#2dd4bf; font-weight:700;">Trang web (Trang chủ)</div>
                <div class="user-menu-sub">Về giao diện người dùng</div>
              </div>
              <span class="user-menu-chevron" style="color:#2dd4bf; opacity:0.8;">&rsaquo;</span>
            </a>` : (isAdmin ? `
            <a href="/admin-dashboard.html" class="user-menu-item user-menu-admin-item">
              <div class="user-menu-icon-box" style="background:rgba(239, 68, 68, 0.2); color:#f87171;">
                🛡️
              </div>
              <div style="flex:1; overflow:hidden;">
                <div class="user-menu-title" style="color:#f87171;">Trang quản trị (Admin)</div>
                <div class="user-menu-sub">Quản lý hệ thống & dữ liệu</div>
              </div>
              <span style="font-size:10px; font-weight:800; background:rgba(239, 68, 68, 0.22); color:#f87171; padding:2px 7px; border-radius:6px; letter-spacing:0.5px;">PRO</span>
            </a>` : '')}
          </div>

          <!-- Divider -->
          <div style="height:1px; background:var(--color-border); margin:2px 12px; opacity:0.8;"></div>

          <!-- Section 2: Switch & Logout -->
          <div style="padding:8px 10px; display:flex; flex-direction:column; gap:3px;">
            <a href="/login.html" id="switch-account-btn" class="user-menu-item">
              <div class="user-menu-icon-box" style="background:rgba(20, 184, 166, 0.12); color:#2dd4bf;">
                🔄
              </div>
              <div style="flex:1; overflow:hidden;">
                <div class="user-menu-title" style="color:var(--color-primary);">Đổi tài khoản khác</div>
                <div class="user-menu-sub">Chuyển sang tài khoản khác</div>
              </div>
              <span class="user-menu-chevron">&rsaquo;</span>
            </a>

            <button id="logout-btn" class="user-menu-item user-menu-danger-item">
              <div class="user-menu-icon-box" style="background:rgba(239, 68, 68, 0.12); color:#ef4444;">
                🚪
              </div>
              <div style="flex:1; overflow:hidden;">
                <div class="user-menu-title" style="color:#ef4444;">Đăng xuất (Log out)</div>
                <div class="user-menu-sub">Kết thúc phiên làm việc</div>
              </div>
              <span class="user-menu-chevron" style="color:#ef4444;">&rsaquo;</span>
            </button>
          </div>
        `;
      }

      // Populate Mobile Drawer Auth
      if (mobileAuthBox) {
        const isAdmin = user.role === 'admin';
        mobileAuthBox.innerHTML = `
          <div style="padding:14px; background:var(--color-surface-2); border:1px solid var(--color-border); border-radius:16px; margin-bottom:14px;">
            <div style="display:flex; align-items:center; gap:12px; margin-bottom:10px;">
              <div style="width:42px; height:42px; border-radius:12px; background:linear-gradient(135deg, #0d9488, #2dd4bf); color:#fff; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:16px; box-shadow:0 4px 10px rgba(13,148,136,0.3);">
                ${initialChar}
              </div>
              <div style="overflow:hidden; flex:1;">
                <div style="font-weight:700; font-size:14px; color:var(--color-text-primary);">${user.name || 'Người dùng'}</div>
                <div style="font-size:12px; color:var(--color-text-secondary); opacity:0.85;">${user.email || ''}</div>
              </div>
            </div>
            <div>
              ${isAdmin 
                ? '<span style="display:inline-flex; align-items:center; gap:4px; background:rgba(239,68,68,0.15); color:#f87171; border:1px solid rgba(239,68,68,0.3); padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700;">👑 Quản trị viên (Admin)</span>'
                : '<span style="display:inline-flex; align-items:center; gap:4px; background:rgba(13,148,136,0.15); color:var(--color-primary); border:1px solid rgba(13,148,136,0.3); padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700;">✨ Thành viên (Member)</span>'
              }
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            <a href="/my-trips.html" class="btn btn-secondary btn-sm" style="width:100%; border-radius:12px; justify-content:flex-start; gap:8px;">✈️ Chuyến đi của tôi</a>
            <a href="/profile.html" class="btn btn-secondary btn-sm" style="width:100%; border-radius:12px; justify-content:flex-start; gap:8px;">⚙️ Cài đặt tài khoản</a>
            ${window.location.pathname.includes('admin-dashboard.html') 
              ? '<a href="/" class="btn btn-secondary btn-sm" style="width:100%; border-radius:12px; justify-content:flex-start; gap:8px; color:var(--color-primary); border-color:var(--color-primary);">🏠 Trang web (Trang chủ)</a>' 
              : (isAdmin ? '<a href="/admin-dashboard.html" class="btn btn-secondary btn-sm" style="width:100%; border-radius:12px; justify-content:flex-start; gap:8px; color:#f87171; border-color:rgba(239,68,68,0.3);">🛡️ Trang quản trị (Admin)</a>' : '')}
            <a href="/login.html" id="mobile-switch-btn" class="btn btn-ghost btn-sm" style="width:100%; border-radius:12px; color:var(--color-primary); justify-content:flex-start; gap:8px;">🔄 Đổi tài khoản khác</a>
            <button id="mobile-logout-btn" class="btn btn-ghost btn-sm" style="width:100%; border-radius:12px; color:#ef4444; font-weight:600; justify-content:flex-start; gap:8px;">🚪 Đăng xuất</button>
          </div>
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
    if (amount === undefined || amount === null || amount === '') return '0 đ';
    const num = typeof amount === 'string' ? Number(amount.replace(/\D/g, '')) : Number(amount);
    return (isNaN(num) ? 0 : num).toLocaleString('vi-VN') + ' đ';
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
    // Xóa bỏ nút theme cũ/trùng lặp nếu có trong DOM
    const oldBtn = document.getElementById('theme-toggle-btn');
    if (oldBtn) {
      oldBtn.remove();
    }

    // Support mobile drawer toggle
    const mobileNav = document.querySelector('.mobile-nav');
    if (mobileNav && !document.getElementById('mobile-theme-toggle')) {
      const mobileToggleWrapper = document.createElement('div');
      mobileToggleWrapper.id = 'mobile-theme-toggle';
      mobileToggleWrapper.style.cssText = 'display:flex; align-items:center; justify-content:space-between; padding:12px 0; border-top:1px solid var(--color-border); margin-top:12px;';
      mobileToggleWrapper.innerHTML = `
        <span style="font-size:14px; font-weight:600; color:var(--color-text-secondary);">Chế độ hiển thị</span>
        <button type="button" class="btn btn-secondary btn-sm" id="mobile-theme-toggle-btn" style="border-radius:var(--radius-full); padding:6px 14px; gap:6px;">
          🌓 Đổi Sáng / Tối
        </button>
      `;
      mobileNav.appendChild(mobileToggleWrapper);

      const mobileBtn = document.getElementById('mobile-theme-toggle-btn');
      if (mobileBtn) {
        mobileBtn.addEventListener('click', () => {
          if (window.ThemeSwitcher && typeof window.ThemeSwitcher.cycleTheme === 'function') {
            window.ThemeSwitcher.cycleTheme();
          } else {
            const current = document.documentElement.getAttribute('data-theme') || 'light';
            applyTheme(current === 'dark' ? 'light' : 'dark');
          }
        });
      }
    }
  }

  window.setupHeaderAuth = setupHeaderAuth;

  // ── DOM Ready Init ──
  document.addEventListener('DOMContentLoaded', () => {
    setupThemeToggle();
    initIcons();
    setupHeaderAuth();
    highlightActiveNav();
    setupScrollReveal();
  });
})();
