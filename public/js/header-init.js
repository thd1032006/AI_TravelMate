// Prepare navigation and the signed-in header before first paint.
(function () {
  'use strict';
  const root = document.documentElement;
  function preHydrateAuthAndHeader() {

    let user = null;
    try {
      const raw = localStorage.getItem('travelmate_user') || localStorage.getItem('user');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && (parsed.token || parsed.id)) user = parsed;
      }
    } catch {}
    if (root.dataset) {
      root.dataset.auth = user ? 'user' : 'guest';
    }
    window.__TT_PREHYDRATE_USER = user;
    if (typeof document.createElement === 'function' && document.head && !document.getElementById?.('tt-vt-optin')) {
      const vtStyle = document.createElement('style');
      vtStyle.id = 'tt-vt-optin';
      vtStyle.textContent = '@view-transition{navigation:auto}';
      document.head.appendChild(vtStyle);
    }
    if (typeof document.querySelector !== 'function') return;

    const hydrateDomHeader = () => {
      const header = document.querySelector('.site-header');
      if (!header) return false;
      // Pre-fill user display name & avatar before first paint so placeholder text never flashes
      if (user) {
        const nameEl = header.querySelector('#header-user-name');
        const avatarEl = header.querySelector('#header-user-avatar');
        const userBox = header.querySelector('#header-user');
        if (nameEl) nameEl.textContent = user.name || 'Người dùng';
        if (avatarEl) {
          const initial = (user.name || 'U').trim().charAt(0).toUpperCase();
          avatarEl.textContent = initial || 'U';
        }
        const anchor = userBox || header.querySelector('#user-menu-btn')?.parentNode;
        if (anchor && !header.querySelector('.notification-bell')) {
          const bellBox = document.createElement('div');
          bellBox.className = 'notification-bell';
          bellBox.dataset.user = String(user.id || '');
          bellBox.innerHTML = '<button type="button" class="btn btn-ghost" aria-label="Thông báo" aria-expanded="false"><i class="fa-regular fa-bell" aria-hidden="true"></i><span class="notif-badge"></span></button>';
          anchor.before(bellBox);
        }
        if (userBox && userBox.classList) userBox.classList.add('visible');
      }

      // Pre-mount Explore dropdown chevron before first paint so nav links stay stationary
      const nav = header.querySelector('#main-nav, .site-nav');
      const exploreLink = nav?.querySelector(':scope > a.nav-link[href="/explore.html"]');
      if (nav && exploreLink && !nav.querySelector('.explore-menu-control')) {
        const menu = document.createElement('div');
        menu.className = 'nav-item-dropdown';
        exploreLink.before(menu);
        const control = document.createElement('div');
        control.className = 'explore-menu-control';
        const toggle = document.createElement('button');
        toggle.className = 'explore-menu-toggle';
        toggle.type = 'button';
        toggle.setAttribute('aria-label', 'Mở rộng mục Khám phá');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>';
        control.append(exploreLink, toggle);
        menu.append(control);
      }

      // Pre-highlight active nav link synchronously
      const path = (typeof location !== 'undefined' && location.pathname ? location.pathname.replace(/\/$/, '') : '') || '/index.html';
      let targetHref = path;
      if (/destination-detail|hot-destinations|weather/.test(path)) targetHref = '/explore.html';
      if (path.includes('trip-detail.html')) targetHref = '/my-trips.html';
      header.querySelectorAll('.site-nav .nav-link').forEach(link => {
        const href = (link.getAttribute('href') || '').split('?')[0];
        if (!href) return;
        const match = targetHref === href || targetHref.endsWith(href) || (targetHref === '/' && href === '/index.html');
        link.classList.toggle('active', match);
      });
      return Boolean(header.nextElementSibling || document.readyState !== 'loading');
    };

    if (!hydrateDomHeader() && document.readyState === 'loading' && typeof MutationObserver !== 'undefined') {
      const earlyObserver = new MutationObserver(() => {
        if (hydrateDomHeader()) {
          earlyObserver.disconnect();
        }
      });
      earlyObserver.observe(root, { childList: true, subtree: true });
      document.addEventListener('DOMContentLoaded', () => {
        hydrateDomHeader();
        earlyObserver.disconnect();
      }, { once: true });
    }
  }

  preHydrateAuthAndHeader();
})();
