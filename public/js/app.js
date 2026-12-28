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

  // ── 2. Toast System (Modern Professional Toast) ──
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    toastContainer.id = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  toastContainer.setAttribute('aria-live','polite');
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

  // ── 3b. In-App Dialog System (replaces native browser alert/confirm/prompt) ──
  function ensureAppDialogStyles() {
    if (document.getElementById('app-dialog-styles')) return;
    const style = document.createElement('style');
    style.id = 'app-dialog-styles';
    style.textContent = `
      .app-dialog-backdrop {
        position: fixed;
        inset: 0;
        z-index: 100100;
        background: rgba(15, 23, 42, 0.62);
        backdrop-filter: blur(5px);
        -webkit-backdrop-filter: blur(5px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        animation: appDialogFadeIn 0.16s ease-out;
      }
      @keyframes appDialogFadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      .app-dialog-card {
        width: 100%;
        max-width: 440px;
        background: var(--color-surface, #ffffff);
        color: var(--color-text-primary, #090F1E);
        border: 1px solid var(--color-border, #CBD5E1);
        border-radius: 20px;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.34);
        overflow: hidden;
        animation: appDialogPop 0.18s cubic-bezier(0.22, 1, 0.36, 1);
      }
      @keyframes appDialogPop {
        from { opacity: 0; transform: scale(0.95) translateY(8px); }
        to { opacity: 1; transform: scale(1) translateY(0); }
      }
      .app-dialog-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 16px 20px;
        border-bottom: 1px solid var(--color-border, #CBD5E1);
      }
      .app-dialog-title-wrap {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .app-dialog-icon {
        width: 34px;
        height: 34px;
        border-radius: 10px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        flex-shrink: 0;
        background: var(--color-primary-soft, #D8F1F4);
        color: var(--color-primary-dark, #06474E);
      }
      .app-dialog-icon.danger {
        background: var(--color-error-soft, #FEE2E2);
        color: var(--color-error, #DC2626);
      }
      .app-dialog-icon.warning {
        background: var(--color-warning-soft, #FEF3C7);
        color: var(--color-warning, #B45309);
      }
      .app-dialog-title {
        margin: 0;
        font-size: 16px;
        font-weight: 700;
        color: var(--color-text-primary, #090F1E);
      }
      .app-dialog-body {
        padding: 18px 20px;
        font-size: 14px;
        line-height: 1.6;
        color: var(--color-text-secondary, #334155);
      }
      .app-dialog-body p {
        margin: 0;
        color: var(--color-text-primary, #090F1E);
      }
      .app-dialog-input {
        width: 100%;
        margin-top: 12px;
        padding: 10px 14px;
        font-size: 14px;
        font-family: inherit;
        border-radius: 12px;
        border: 1.5px solid var(--color-border-strong, #94A3B8);
        background: var(--color-surface-2, #F1F5F9);
        color: var(--color-text-primary, #090F1E);
        box-sizing: border-box;
      }
      .app-dialog-input:focus {
        outline: none;
        border-color: var(--color-primary, #0B7A85);
        background: var(--color-surface, #ffffff);
        box-shadow: 0 0 0 3px var(--color-primary-soft, #D8F1F4);
      }
      .app-dialog-error {
        margin-top: 8px;
        font-size: 12.5px;
        font-weight: 600;
        color: var(--color-error, #DC2626);
        display: none;
      }
      .app-dialog-footer {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        padding: 14px 20px;
        border-top: 1px solid var(--color-border, #CBD5E1);
        background: var(--color-surface-2, #F1F5F9);
      }
    `;
    document.head.appendChild(style);
  }

  window.appConfirm = function (message, options = {}) {
    ensureAppDialogStyles();
    const {
      title = 'Xác nhận thao tác',
      confirmText = 'Xác nhận',
      cancelText = 'Hủy',
      danger = /xóa|xoá|gỡ|khóa/i.test(String(message || '')) && !/mở khóa/i.test(String(message || ''))
    } = options || {};

    return new Promise((resolve) => {
      const backdrop = document.createElement('div');
      backdrop.className = 'app-dialog-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');

      const card = document.createElement('div');
      card.className = 'app-dialog-card';

      const header = document.createElement('div');
      header.className = 'app-dialog-header';

      const titleWrap = document.createElement('div');
      titleWrap.className = 'app-dialog-title-wrap';
      const iconEl = document.createElement('span');
      iconEl.className = `app-dialog-icon${danger ? ' danger' : ''}`;
      iconEl.innerHTML = danger
        ? '<i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>'
        : '<i class="fa-regular fa-circle-question" aria-hidden="true"></i>';
      const titleEl = document.createElement('h3');
      titleEl.className = 'app-dialog-title';
      titleEl.textContent = title;
      titleWrap.append(iconEl, titleEl);

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'btn btn-ghost btn-sm';
      closeBtn.setAttribute('aria-label', 'Đóng');
      closeBtn.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
      header.append(titleWrap, closeBtn);

      const body = document.createElement('div');
      body.className = 'app-dialog-body';
      const msgP = document.createElement('p');
      msgP.textContent = String(message || '');
      body.appendChild(msgP);

      const footer = document.createElement('div');
      footer.className = 'app-dialog-footer';
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-secondary btn-sm';
      cancelBtn.style.borderRadius = '12px';
      cancelBtn.textContent = cancelText;

      const confirmBtn = document.createElement('button');
      confirmBtn.type = 'button';
      confirmBtn.className = 'btn btn-primary btn-sm';
      confirmBtn.style.borderRadius = '12px';
      if (danger) {
        confirmBtn.style.background = '#dc2626';
        confirmBtn.style.borderColor = '#dc2626';
        confirmBtn.style.color = '#ffffff';
      }
      confirmBtn.textContent = confirmText;
      footer.append(cancelBtn, confirmBtn);

      card.append(header, body, footer);
      backdrop.appendChild(card);
      document.body.appendChild(backdrop);

      const previousFocus = document.activeElement;
      backdrop.setAttribute("aria-label", title);
      let settled = false;
      function finish(result) {
        if (settled) return;
        settled = true;
        document.removeEventListener('keydown', onKeyDown, true);
        backdrop.remove();
        previousFocus?.focus();
        resolve(result);
      }
      function onKeyDown(e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          finish(false);
        }
      }

      document.addEventListener('keydown', onKeyDown, true);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) finish(false); });
      closeBtn.addEventListener('click', () => finish(false));
      cancelBtn.addEventListener('click', () => finish(false));
      confirmBtn.addEventListener('click', () => finish(true));
      setTimeout(() => confirmBtn.focus(), 20);
    });
  };

  window.appPrompt = function (message, defaultValue = '', options = {}) {
    ensureAppDialogStyles();
    const {
      title = 'Nhập thông tin',
      placeholder = '',
      confirmText = 'Xác nhận',
      cancelText = 'Hủy',
      required = false,
      multiline = false
    } = options || {};

    return new Promise((resolve) => {
      const backdrop = document.createElement('div');
      backdrop.className = 'app-dialog-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');

      const card = document.createElement('div');
      card.className = 'app-dialog-card';

      const header = document.createElement('div');
      header.className = 'app-dialog-header';

      const titleWrap = document.createElement('div');
      titleWrap.className = 'app-dialog-title-wrap';
      const iconEl = document.createElement('span');
      iconEl.className = 'app-dialog-icon';
      iconEl.innerHTML = '<i class="fa-regular fa-pen-to-square" aria-hidden="true"></i>';
      const titleEl = document.createElement('h3');
      titleEl.className = 'app-dialog-title';
      titleEl.textContent = title;
      titleWrap.append(iconEl, titleEl);

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'btn btn-ghost btn-sm';
      closeBtn.setAttribute('aria-label', 'Đóng');
      closeBtn.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
      header.append(titleWrap, closeBtn);

      const form = document.createElement('form');
      const body = document.createElement('div');
      body.className = 'app-dialog-body';
      const labelEl = document.createElement('label');
      labelEl.style.display = 'block';
      labelEl.style.fontWeight = '600';
      labelEl.style.color = 'var(--color-text-primary, #090F1E)';
      labelEl.textContent = String(message || '');

      const inputEl = document.createElement(multiline ? 'textarea' : 'input');
      inputEl.className = 'app-dialog-input';
      inputEl.setAttribute('aria-label',labelEl.textContent);
      if (!multiline) inputEl.type = 'text';
      else inputEl.rows = 3;
      inputEl.placeholder = placeholder;
      inputEl.value = defaultValue != null ? String(defaultValue) : '';

      const errEl = document.createElement('div');
      errEl.className = 'app-dialog-error';

      body.append(labelEl, inputEl, errEl);

      const footer = document.createElement('div');
      footer.className = 'app-dialog-footer';
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-secondary btn-sm';
      cancelBtn.style.borderRadius = '12px';
      cancelBtn.textContent = cancelText;

      const confirmBtn = document.createElement('button');
      confirmBtn.type = 'submit';
      confirmBtn.className = 'btn btn-primary btn-sm';
      confirmBtn.style.borderRadius = '12px';
      confirmBtn.textContent = confirmText;
      footer.append(cancelBtn, confirmBtn);

      form.append(body, footer);
      card.append(header, form);
      backdrop.appendChild(card);
      document.body.appendChild(backdrop);

      const previousFocus = document.activeElement;
      backdrop.setAttribute("aria-label", title);
      let settled = false;
      function finish(result) {
        if (settled) return;
        settled = true;
        document.removeEventListener('keydown', onKeyDown, true);
        backdrop.remove();
        previousFocus?.focus();
        resolve(result);
      }
      function onKeyDown(e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          finish(null);
        }
      }

      document.addEventListener('keydown', onKeyDown, true);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) finish(null); });
      closeBtn.addEventListener('click', () => finish(null));
      cancelBtn.addEventListener('click', () => finish(null));
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = inputEl.value.trim();
        if (required && !val) {
          errEl.textContent = 'Vui lòng nhập nội dung trước khi xác nhận.';
          errEl.style.display = 'block';
          inputEl.focus();
          return;
        }
        finish(val);
      });
      setTimeout(() => { inputEl.focus(); inputEl.select?.(); }, 20);
    });
  };

  window.appAlert = function (message, type = 'info', title = null) {
    if (window.toast && typeof window.toast[type] === 'function') {
      window.toast[type](message, title || undefined);
      return;
    }
    if (window.toast && typeof window.toast.show === 'function') {
      window.toast.show(message, type, 4000, title);
      return;
    }
    ensureAppDialogStyles();
    const backdrop = document.createElement('div');
    backdrop.className = 'app-dialog-backdrop';
    const card = document.createElement('div');
    card.className = 'app-dialog-card';
    card.innerHTML = `
      <div class="app-dialog-header">
        <div class="app-dialog-title-wrap">
          <span class="app-dialog-icon ${type === 'error' ? 'danger' : (type === 'warning' ? 'warning' : '')}">
            <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
          </span>
          <h3 class="app-dialog-title"></h3>
        </div>
      </div>
      <div class="app-dialog-body"><p></p></div>
      <div class="app-dialog-footer">
        <button type="button" class="btn btn-primary btn-sm" style="border-radius:12px;">Đóng</button>
      </div>
    `;
    card.querySelector('.app-dialog-title').textContent = title || DEFAULT_TITLES[type] || 'Thông báo';
    card.querySelector('.app-dialog-body p').textContent = String(message || '');
    card.querySelector('button').addEventListener('click', () => backdrop.remove());
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) backdrop.remove(); });
    backdrop.appendChild(card);
    document.body.appendChild(backdrop);
  };

  // Close modals on clicking overlay or Escape key
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
      window.modal.closeAll();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !e.defaultPrevented &&
        document.querySelector('.modal-overlay.active, .modal-overlay.open')) {
      window.modal.closeAll();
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
  function setupMobileDrawer() {
    const toggle = document.getElementById('mobile-menu-btn');
    if (!toggle || toggle.dataset.drawerReady) return;
    toggle.dataset.drawerReady = 'true';
    let drawer = document.getElementById('mobile-drawer');
    if (!drawer) {
      const template = document.createElement('template');
      template.innerHTML = `
        <div class="drawer-overlay" id="drawer-overlay"></div>
        <aside class="drawer drawer-left" id="mobile-drawer" style="padding:24px;">
          <div class="drawer-header">
            <strong>Travel Trip</strong>
            <button id="drawer-close-btn" class="btn btn-ghost btn-sm" type="button" aria-label="Đóng menu"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
          </div>
          <nav class="mobile-nav" aria-label="Điều hướng trên thiết bị di động">
            <a href="/explore.html" class="nav-link">Khám phá điểm đến</a>
            <a href="/planner.html" class="nav-link">Lập kế hoạch</a>
            <a href="/my-travel-map.html" class="nav-link">Bản đồ du lịch của tôi</a>
            <a href="/community.html" class="nav-link">Cộng đồng du lịch</a>
            <a href="/my-trips.html" class="nav-link">Chuyến đi của tôi</a>
            <div id="mobile-auth-box"></div>
          </nav>
        </aside>`;
      document.body.append(template.content);
      drawer = document.getElementById('mobile-drawer');
    }
    const overlay = document.getElementById('drawer-overlay');
    const close = document.getElementById('drawer-close-btn');
    let previousOverflow = '';
    toggle.setAttribute('aria-label', 'Mở menu');
    toggle.setAttribute('aria-controls', drawer.id);
    toggle.setAttribute('aria-expanded', 'false');
    drawer.setAttribute('aria-label','Điều hướng Travel Trip');
    drawer.setAttribute('role','dialog');
    drawer.setAttribute('aria-modal','true');
    drawer.inert = true;

    function closeDrawer() {
      if (!drawer.classList.contains('active')) return;
      drawer.classList.remove('active');
      overlay?.classList.remove('open');
      document.body.classList.remove('travel-drawer-open');
      document.body.style.overflow = previousOverflow;
      toggle.setAttribute('aria-expanded', 'false');
      drawer.inert = true;
      toggle.focus();
    }

    toggle.addEventListener('click', () => {
      if (drawer.classList.contains('active')) {
        closeDrawer();
        return;
      }
      previousOverflow = document.body.style.overflow;
      drawer.inert = false;
      drawer.classList.add('active');
      overlay?.classList.add('open');
      document.body.classList.add('travel-drawer-open');
      document.body.style.overflow = 'hidden';
      toggle.setAttribute('aria-expanded', 'true');
      close?.focus();
    });
    overlay?.addEventListener('click', closeDrawer);
    close?.addEventListener('click', closeDrawer);
    drawer.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.defaultPrevented && !event.target.closest('.nav-item-dropdown[data-open]')) closeDrawer();
    });
    matchMedia('(max-width: 1024px)').addEventListener('change', event => {
      if (!event.matches) closeDrawer();
    });
  }

  function setupExploreNavigation() {
    const links = [
      ['/explore.html', 'Tất cả điểm đến', 'fa-map-location-dot'],
      ['/weather.html', 'Thời tiết du lịch', 'fa-cloud-sun']
    ];
    let nextMenuId = 0;
    let active;

    function enhance(nav) {
      if (!nav) return;
      const mobile = nav.classList.contains('mobile-nav');
      let menu = nav.querySelector(':scope > .nav-item-dropdown');
      let control, toggle;
      if (menu) {
        if (menu.querySelector('.mega-menu')) return;
        control = menu.querySelector(':scope > .explore-menu-control');
        toggle = control?.querySelector('.explore-menu-toggle');
        if (!control || !toggle) return;
      } else {
        const link = nav.querySelector(':scope > a.nav-link[href="/explore.html"]');
        if (!link) return;
        menu = document.createElement('div');
        menu.className = 'nav-item-dropdown';
        link.before(menu);
        control = document.createElement('div');
        control.className = 'explore-menu-control';
        toggle = document.createElement('button');
        toggle.className = 'explore-menu-toggle';
        toggle.type = 'button';
        toggle.setAttribute('aria-label', 'Mở rộng mục Khám phá');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>';
        control.append(link, toggle);
        menu.append(control);
      }
      const panel = document.createElement('ul');
      panel.className = 'mega-menu';
      panel.id = `explore-menu-${++nextMenuId}`;
      panel.hidden = true;
      toggle.setAttribute('aria-controls', panel.id);
      for (const [url, title, iconClass] of links) {
        const item = document.createElement('li');
        const anchor = document.createElement('a');
        anchor.href = url;
        const icon = document.createElement('i');
        icon.className = 'fa-solid ' + iconClass;
        icon.setAttribute('aria-hidden', 'true');
        anchor.append(icon, title);
        if (location.pathname === url || location.pathname === url.replace(/\.html$/, '')) anchor.setAttribute('aria-current', 'page');
        item.append(anchor);
        panel.append(item);
      }
      menu.append(panel);

      let closeTimer;
      let hovering = false;
      let pinned = false;
      let hoverOpenedAt = 0;
      function close(returnFocus = false) {
        clearTimeout(closeTimer);
        hovering = false;
        pinned = false;
        hoverOpenedAt = 0;
        menu.removeAttribute('data-open');
        toggle.setAttribute('aria-expanded', 'false');
        panel.hidden = true;
        if (active?.menu === menu) active = undefined;
        if (returnFocus) toggle.focus();
      }
      function open() {
        clearTimeout(closeTimer);
        if (active?.menu !== menu) active?.close();
        active = { menu, close };
        menu.setAttribute('data-open', '');
        toggle.setAttribute('aria-expanded', 'true');
        panel.hidden = false;
      }
      toggle.addEventListener('click', () => {
        if (panel.hidden) {
          pinned = true;
          hoverOpenedAt = 0;
          open();
        } else if (!pinned && (hovering || Date.now() - hoverOpenedAt < 400)) {
          pinned = true;
        } else {
          close();
        }
      });
      if (!mobile) {
        menu.addEventListener('pointerenter', event => {
          if (event.pointerType !== 'mouse') return;
          hovering = true;
          if (panel.hidden) {
            hoverOpenedAt = Date.now();
            open();
          } else {
            clearTimeout(closeTimer);
          }
        });
        menu.addEventListener('pointerleave', event => {
          if (event.pointerType !== 'mouse') return;
          hovering = false;
          if (pinned) return;
          clearTimeout(closeTimer);
          closeTimer = setTimeout(() => {
            if (!hovering && !pinned && !panel.contains(document.activeElement)) close();
          }, 160);
        });
      }
      menu.addEventListener('focusout', event => {
        if (!hovering && !pinned && !menu.contains(event.relatedTarget)) close();
      });
    }

    const enhanceAll = () => {
      document.querySelectorAll('.site-header .site-nav, .mobile-nav').forEach(enhance);
      highlightActiveNav();
    };
    enhanceAll();
    const pendingHeader = document.getElementById('nav-container');
    if (pendingHeader) new MutationObserver(enhanceAll).observe(pendingHeader, { childList: true });

    document.addEventListener('click', event => {
      if (active && !active.menu.contains(event.target)) active.close();
    }, true);
    matchMedia('(max-width: 1024px)').addEventListener('change', () => active?.close());
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && active && !event.defaultPrevented) {
        event.preventDefault();
        active.close(true);
      }
    });
  }

  // ── 6. Auth State in Header ──
  function setupNotifications(user, anchor) {
    if (document.body?.dataset?.portal === 'admin' || /^\/admin(?:-dashboard)?(?:\.html)?$/i.test(location.pathname)) return;
    let box = document.querySelector('.notification-bell');
    if (box && box.dataset.user === String(user?.id) && box.querySelector('.notification-panel') && anchor) return;
    if (!anchor || !user) {
      box?.remove();
      return;
    }
    const panelHtml = `<section hidden class="notification-panel" aria-label="Danh sách thông báo"><strong>Thông báo</strong>
      <button class="btn btn-ghost btn-sm" data-read-all>Đánh dấu tất cả đã đọc</button><div class="notice-list"></div></section>`;
    if (!box || box.dataset.user !== String(user.id)) {
      box?.remove();
      box = document.createElement('div');
      box.className = 'notification-bell';
      box.dataset.user = user.id;
      box.innerHTML = `<button type="button" class="btn btn-ghost" aria-label="Thông báo" aria-expanded="false"><i class="fa-regular fa-bell" aria-hidden="true"></i><span class="notif-badge"></span></button>` + panelHtml;
      anchor.before(box);
    } else {
      if (box.parentElement !== anchor.parentElement) anchor.before(box);
      box.insertAdjacentHTML('beforeend', panelHtml);
    }
    const button = box.firstElementChild, panel = box.lastElementChild, list = panel.lastElementChild;
    const badgeEl = button.querySelector('.notif-badge');
    let generation = 0;
    async function reload() {
      const turn = ++generation;
      try {
        // User-facing header bell strictly queries personal 'user' channel — never admin operational notices
        const { data, unread } = await API.request('/notifications?channel=user');
        if (!box.isConnected || turn !== generation || API.auth.getCurrentUser()?.id !== user.id) return;
        if (badgeEl) badgeEl.textContent = unread || '';
        button.setAttribute('aria-label', 'Thông báo (' + unread + ' chưa đọc)');
        list.textContent = data.length ? '' : 'Chưa có thông báo.';
        for (const n of data) {
          const item = document.createElement('button');
          item.className = 'notice-item';
          item.dataset.unread = String(!n.read_at);
          item.dataset.kind = n.kind || '';
          const isModerationWarning = n.level === 'warning' || n.kind === 'post_removed' || n.kind === 'post_hidden' || n.kind === 'planner_place_deleted';
          if (isModerationWarning) {
            item.dataset.level = 'warning';
            const warn = document.createElement('span');
            warn.className = 'notice-badge-warning';
            warn.textContent = n.kind === 'post_hidden'
              ? 'Bài bị ẩn'
              : n.kind === 'post_removed'
                ? 'Bài đã bị gỡ'
                : n.kind === 'planner_place_deleted'
                  ? 'Địa điểm bị xóa'
                  : 'Cảnh báo';
            item.append(warn);
          }
          const rawMsg = String(n.message || '');
          const reasonMatch = /^(.*?)(?:\s*Lý do:\s*)(.+)$/i.exec(rawMsg);
          if (reasonMatch && isModerationWarning) {
            const mainSpan = document.createElement('span');
            mainSpan.textContent = reasonMatch[1].trim();
            const reasonBox = document.createElement('div');
            reasonBox.className = 'notice-moderation-reason';
            reasonBox.style.cssText = 'margin-top:4px;padding:4px 8px;border-radius:8px;background:rgba(239,68,68,0.1);color:var(--color-error,#dc2626);font-size:12px;font-weight:600;line-height:1.4;';
            reasonBox.textContent = 'Lý do: ' + reasonMatch[2].trim();
            item.append(mainSpan, reasonBox);
          } else {
            item.append(document.createTextNode(rawMsg));
          }
          const time = document.createElement('small');
          time.textContent = (n.read_at ? 'Đã đọc' : 'Chưa đọc') + ' · ' + new Date(n.created_at).toLocaleString('vi-VN');
          item.append(time);
          item.onclick = async () => {
            try {
              await API.request('/notifications/' + n.id + '/read', { method: 'PATCH' });
              if (n.kind === 'post_hidden' || n.kind === 'post_removed' || n.kind === 'planner_place_deleted') {
                await reload();
                const alertTitle = n.kind === 'post_hidden'
                  ? 'Bài viết đã bị tạm ẩn'
                  : n.kind === 'planner_place_deleted'
                    ? 'Địa điểm đóng góp đã bị xóa'
                    : 'Bài viết đã bị gỡ/xóa';
                if (typeof window.appAlert === 'function') {
                  window.appAlert(rawMsg, 'warning', alertTitle);
                } else if (window.toast?.info) {
                  window.toast.info(rawMsg);
                }
              } else if (n.post_id) {
                location.assign('/community.html?post=' + n.post_id + (n.comment_id ? '#comment-' + n.comment_id : ''));
              } else if (n.link_url && n.link_url.startsWith('/') && !n.link_url.startsWith('/admin')) {
                location.assign(n.link_url);
              } else if (n.kind === 'planner_place_approved') {
                await reload();
                if (typeof window.appAlert === 'function') {
                  window.appAlert(rawMsg, 'success', 'Địa điểm đã được phê duyệt');
                } else if (window.toast?.info) {
                  window.toast.info(rawMsg);
                }
              } else {
                await reload();
              }
            } catch (err) { window.toast?.error(err.message); }
          };
          list.append(item);
        }
      } catch (err) {
        if (turn !== generation) return;
        list.textContent = 'Không tải được thông báo. ';
        const retry = document.createElement('button');
        retry.textContent = 'Thử lại'; retry.onclick = reload; list.append(retry);
      }
    }
    button.onclick = () => {
      panel.hidden = !panel.hidden;
      button.setAttribute('aria-expanded', String(!panel.hidden));
      if (!panel.hidden) reload();
    };
    panel.querySelector('[data-read-all]').onclick = async () => {
      try { await API.request('/notifications/all/read?channel=user', { method: 'PATCH' }); await reload(); }
      catch (err) { window.toast?.error(err.message); }
    };
    const onClick = e => { if (!box.contains(e.target)) { panel.hidden=true; button.setAttribute('aria-expanded','false'); } };
    document.addEventListener('click',onClick);
    const timer = setInterval(() => {
      if (!box.isConnected) { clearInterval(timer); document.removeEventListener('click',onClick); }
      else if (!document.hidden) reload();
    },30000);
    reload();
  }

  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const motionKey = 'traveltrip:reduce-motion';
  function applyMotion() {
    let reduced = motionQuery.matches;
    try { reduced ||= localStorage.getItem(motionKey) === '1'; } catch {}
    document.documentElement.dataset.motion = reduced ? 'reduced' : 'full';
    window.dispatchEvent(new CustomEvent('traveltrip:motion', { detail: { reduced } }));
  }
  window.TravelMotion = {
    get reduced() { return document.documentElement.dataset.motion === 'reduced'; },
    setReduced(value) {
      try { localStorage.setItem(motionKey, value ? '1' : '0'); } catch {}
      applyMotion();
    },
  };
  motionQuery.addEventListener('change', applyMotion);
  window.addEventListener('storage', event => { if (event.key === motionKey) applyMotion(); });
  applyMotion();

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      const bell = document.querySelector('.notification-bell > [aria-expanded=true]');
      if (bell) { bell.click(); bell.focus(); }
    }
    if (event.defaultPrevented || event.key !== 'Tab' || document.querySelector('dialog[open]')) return;
    const modal = document.querySelector('.app-dialog-backdrop') ||
      document.querySelector('.modal-overlay.active:not([inert]), .modal-overlay.open:not([inert]), #mobile-drawer.active');
    if (!modal) return;
    const items = [...modal.querySelectorAll('button:enabled, input:enabled, a[href], textarea:enabled, select:enabled, [tabindex="0"]')]
      .filter(el => el.getClientRects().length && el.tabIndex >= 0);
    if (!items.length) return;
    const first = items[0], last = items.at(-1);
    if (!modal.contains(document.activeElement) || (event.shiftKey ? first : last) === document.activeElement) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });

  function setupSearch() {
    const main = document.querySelector('main');
    if (main && header) {
      main.id ||= 'travel-main';
      const skip = document.createElement('a');
      skip.href = '#' + main.id;
      skip.className = 'tt-skip';
      skip.textContent = 'Đến nội dung chính';
      header.before(skip);
    }
    const trigger = document.getElementById('site-search');
    if (!trigger) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'tt-search';
    dialog.setAttribute('aria-labelledby', 'tt-search-title');
    dialog.innerHTML = `
      <button type="button" aria-label="Đóng tìm kiếm"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
      <h2 id="tt-search-title">Bạn muốn đi đâu?</h2>
      <form action="/explore.html" role="search">
        <input type="search" name="q" maxlength="120" required placeholder="Tìm điểm đến, trải nghiệm…" aria-label="Tìm điểm đến" autocomplete="off">
        <button type="submit" aria-label="Tìm kiếm"><i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>
      </form>
      <nav aria-label="Gợi ý tìm kiếm">
        <a href="/explore.html?q=Sa%20Pa">Sa Pa</a>
        <a href="/explore.html?q=Ninh%20B%C3%ACnh">Ninh Bình</a>
        <a href="/explore.html?q=H%E1%BB%99i%20An">Hội An</a>
      </nav>`;
    document.body.append(dialog);
    trigger.onclick = () => { dialog.showModal(); dialog.querySelector('input').focus(); };
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.onclick = e => { if (e.target === dialog && !dialog.matches(':hover')) dialog.close(); };
  }

  function showAvatar(node, user) {
    if (!node) return;
    const initial = Array.from(user.name?.trim() || 'T')[0].toUpperCase();
    node.textContent = initial;
    if (!/^\/(?:api\/(?:v1\/)?auth\/photos|uploads)\/[\w.-]+(?:\?v=[\w-]+)?$/.test(user.avatar || '')) return;
    const img = new Image();
    img.alt = '';
    img.onerror = () => { if (node.contains(img)) node.textContent = initial; };
    img.src = user.avatar;
    node.replaceChildren(img);
  }

  function renderAccount(box, user, mobile) {
    if (!box) return;
    const admin = user.role === 'admin';
    const dashboard = document.body.dataset.portal === 'admin';
    const prefix = mobile ? 'mobile-' : '';
    box.innerHTML = `<div class="tt-id"><span class="tt-avatar"></span>
        <div><strong></strong><small>${admin ? 'Quản trị viên' : 'Thành viên Travel Trip'}</small></div></div>
      <a class="user-menu-item" href="/profile.html"><i class="fa-regular fa-user" aria-hidden="true"></i>Hồ sơ cá nhân</a>
      <a class="user-menu-item" href="/my-trips.html"><i class="fa-regular fa-calendar-days" aria-hidden="true"></i>Chuyến đi của tôi</a>
      <a class="user-menu-item" href="/profile.html#appearance"><i class="fa-solid fa-sliders" aria-hidden="true"></i>Cài đặt giao diện</a>
      <a class="user-menu-item" href="/profile.html#security"><i class="fa-solid fa-lock" aria-hidden="true"></i>Bảo mật tài khoản</a>
      ${dashboard ? '<a href="/" class="user-menu-item user-menu-home-item">Trang chủ</a>' :
        admin ? '<a href="/admin-dashboard.html" class="user-menu-item user-menu-admin-item">Trang quản trị</a>' : ''}
      <button type="button" class="user-menu-item" id="${mobile ? 'mobile-switch' : 'switch-account'}-btn"><i class="fa-solid fa-arrows-rotate" aria-hidden="true"></i>Đổi tài khoản</button>
      <button type="button" class="user-menu-item user-menu-danger-item" id="${prefix}logout-btn"><i class="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>Đăng xuất</button>`;
    box.querySelector('strong').textContent = user.name || 'Người dùng';
    showAvatar(box.querySelector('.tt-avatar'),user);
    box.querySelector('button').onclick = () => API.auth.logout('/login.html');
    box.querySelector('.user-menu-danger-item').onclick = () => API.auth.logout();
  }

  function setupHeaderAuth() {
    const user = API.auth.getCurrentUser();
    document.documentElement.dataset.auth = user ? 'user' : 'guest';
    // Đồng bộ 2 khóa lưu trữ localStorage (travelmate_user và user) để tương thích mọi trang
    if (user && !localStorage.getItem('user')) {
      try { localStorage.setItem('user', JSON.stringify(user)); } catch {}
    }
    const guestBox = document.getElementById('header-guest');
    if (guestBox && !document.getElementById('header-user')) {
      guestBox.insertAdjacentHTML('afterend', `
        <div class="header-user" id="header-user" style="display:none;position:relative;">
          <button class="user-menu-btn" id="user-menu-btn" type="button" aria-expanded="false">
            <span id="header-user-name">Người dùng</span>
            <svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div class="dropdown-menu" id="user-dropdown" style="right:0;top:calc(100% + 8px);"></div>
        </div>`);
    }
    const userBox = document.getElementById('header-user');
    setupNotifications(user, userBox || document.querySelector('.site-header .hamburger'));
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

      if (userNameEl) userNameEl.textContent = user.name || user.email || 'Người dùng';
      showAvatar(userAvatarEl, user);
      renderAccount(userDropdown, user, false);
      renderAccount(mobileAuthBox, user, true);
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

    if (userMenuBtn && userDropdown && !userMenuBtn.dataset.bound) {
      userMenuBtn.dataset.bound = '1';
      const toggle = open => {
        userDropdown.classList.toggle('open',open);
        userDropdown.classList.toggle('show',open);
        userMenuBtn.setAttribute('aria-expanded',String(open));
      };
      userMenuBtn.addEventListener('click', () => toggle(!userDropdown.classList.contains('open')));
      document.addEventListener('click', event => { if (!userBox.contains(event.target)) toggle(false); });
      userBox.addEventListener('focusout', event => { if (!userBox.contains(event.relatedTarget)) toggle(false); });
      userBox.addEventListener('keydown', event => {
        if (event.key === 'Escape') { toggle(false); userMenuBtn.focus(); }
      });
    }
  }

  // ── 7. Active Nav Highlighting ──
  function highlightActiveNav() {
    let path = window.location.pathname.replace(/\/$/, '') || '/index.html';
    
    // Ánh xạ các trang chi tiết vào mục menu cha tương ứng
    let targetHref = path;
    if (/destination-detail|hot-destinations|weather/.test(path)) targetHref = '/explore.html';
    if (path.includes('trip-detail.html')) targetHref = '/my-trips.html';

    document.querySelectorAll('.site-nav .nav-link, .mobile-nav .nav-link').forEach(link => {
      const href = link.getAttribute('href');
      link.classList.remove('active');
      if (href && !href.startsWith('javascript:')) {
        const cleanHref = href.split('?')[0];
        if (targetHref === cleanHref || targetHref.endsWith(cleanHref) || (targetHref === '/' && cleanHref === '/index.html')) {
          link.classList.add('active');
          link.setAttribute('aria-current', 'page');
        }
      }
    });
  }

  // ── 7b. Header Nav Document Prefetch ──
  function setupNavPrefetch() {
    if (navigator.connection?.saveData) return;
    const prefetched = new Set([location.pathname]);
    const warm = target => {
      const link = target?.closest?.('.site-nav a[href], .mega-menu a[href]');
      if (!link || link.origin !== location.origin) return;
      if (prefetched.has(link.pathname) || prefetched.size > 16) return;
      prefetched.add(link.pathname);
      const hint = document.createElement('link');
      hint.rel = 'prefetch';
      hint.as = 'document';
      hint.href = link.pathname + link.search;
      document.head.append(hint);
    };
    document.addEventListener('pointerenter', e => warm(e.target), true);
    document.addEventListener('focusin', e => warm(e.target));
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
    const calendarDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
    if (calendarDate) return `${calendarDate[3]}/${calendarDate[2]}/${calendarDate[1]}`;
    try {
      const d = new Date(dateStr);
      return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    } catch {
      return dateStr;
    }
  };

  window.addEventListener('storage', e => { if (['travelmate_user','user','travelmate_token'].includes(e.key)) setupHeaderAuth(); });
  window.addEventListener('traveltrip:profile-updated', setupHeaderAuth);
  window.setupHeaderAuth = setupHeaderAuth;

  // ── DOM Ready Init ──
  document.addEventListener('DOMContentLoaded', () => {
    setupSearch();
    setupMobileDrawer();
    setupExploreNavigation();
    setupNavPrefetch();
    initIcons();
    setupHeaderAuth();
    setupScrollReveal();
    if (document.querySelector('.site-header') && !location.pathname.startsWith('/admin')) {
      const script = document.createElement('script');
      script.src = '/js/travel-assistant.js';
      document.body.append(script);
      if (!document.querySelector('script[src="/js/hotline.js"]')) {
        const hotline = document.createElement('script');
        hotline.src = '/js/hotline.js';
        document.body.append(hotline);
      }
    }
  });
})();
