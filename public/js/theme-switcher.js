/**
 * Chọn và áp dụng giao diện Travel Trip trước khi trình duyệt vẽ trang.
 */
(function () {
  'use strict';

  if (window.ThemeSwitcher) return;

  const THEME_KEY = 'traveltrip_theme_preference';
  const LEGACY_KEYS = ['travelmate_theme', 'theme'];
  const THEMES = Object.freeze({ LIGHT: 'light', DARK: 'dark', AUTO: 'auto' });
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  const controlSelector = 'button[data-theme-switch]';
  const mountSelector = '.site-header, .header-auth, .header-actions, .site-nav, .mobile-nav, [data-theme-slot]';
  let preference = readPreference();

  function readPreference() {
    try {
      for (const key of [THEME_KEY, ...LEGACY_KEYS]) {
        const value = localStorage.getItem(key);
        if (value !== THEMES.LIGHT && value !== THEMES.DARK) continue;
        if (key !== THEME_KEY) savePreference(value);
        return value;
      }
    } catch {
      // Vẫn áp dụng giao diện hệ điều hành khi trình duyệt chặn lưu trữ.
    }
    return THEMES.AUTO;
  }

  function savePreference(theme) {
    try {
      if (theme === THEMES.AUTO) {
        for (const key of [THEME_KEY, ...LEGACY_KEYS]) localStorage.removeItem(key);
      } else {
        localStorage.setItem(THEME_KEY, theme);
      }
    } catch {
      // Lựa chọn trong bộ nhớ vẫn có hiệu lực trên trang đang mở.
    }
  }

  function getEffectiveTheme(theme = preference) {
    if (theme !== THEMES.AUTO) return theme;
    return systemDark.matches ? THEMES.DARK : THEMES.LIGHT;
  }

  function syncControls(isDark = getEffectiveTheme() === THEMES.DARK) {
    for (const control of document.querySelectorAll(controlSelector)) {
      control.setAttribute('aria-checked', String(isDark));
    }
  }

  function applyTheme() {
    const effectiveTheme = getEffectiveTheme();
    if (root.dataset.theme === effectiveTheme) return;

    if (root.classList && typeof root.classList.add === 'function') {
      root.classList.add('theme-switching');
    }

    root.dataset.theme = effectiveTheme;
    root.style.colorScheme = effectiveTheme;
    syncControls(effectiveTheme === THEMES.DARK);
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: preference, effectiveTheme } }));

    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (root.classList && typeof root.classList.remove === 'function') {
            root.classList.remove('theme-switching');
          }
        });
      });
    } else if (root.classList && typeof root.classList.remove === 'function') {
      root.classList.remove('theme-switching');
    }
  }

  function setTheme(theme) {
    if (!Object.values(THEMES).includes(theme)) return;
    preference = theme;
    savePreference(theme);
    applyTheme();
  }

  function cycleTheme() {
    setTheme(getEffectiveTheme() === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK);
  }

  function createControl() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-switch';
    button.setAttribute('data-theme-switch', '');
    button.setAttribute('role', 'switch');
    button.setAttribute('aria-label', 'Chế độ tối');
    button.innerHTML = `
      <span class="theme-switch-track" aria-hidden="true">
        <span class="theme-switch-thumb">
          <svg class="theme-switch-icon theme-switch-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <circle cx="12" cy="12" r="4"/>
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/>
          </svg>
          <svg class="theme-switch-icon theme-switch-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
            <path d="M20.9 13.3A9 9 0 0 1 10.7 3.1a9 9 0 1 0 10.2 10.2Z"/>
          </svg>
        </span>
      </span>`;
    return button;
  }

  function mountControls() {
    const header = document.querySelector('.site-header');
    const headerSlot = header?.querySelector('.header-auth, .header-actions') || header?.querySelector('.site-nav');
    if (headerSlot && !header.querySelector(controlSelector)) {
      const control = createControl();
      control.id = 'theme-toggle';
      headerSlot.prepend(control);
    }

    for (const slot of document.querySelectorAll('[data-theme-slot]')) {
      if (!slot.querySelector(controlSelector)) slot.append(createControl());
    }

    const mobileNav = document.querySelector('.mobile-nav');
    if (mobileNav && !mobileNav.querySelector(controlSelector)) {
      const row = document.createElement('div');
      row.className = 'theme-switch-drawer';
      const label = document.createElement('span');
      label.textContent = 'Chế độ tối';
      row.append(label, createControl());
      mobileNav.append(row);
    }
    syncControls();
  }

  function setupControls() {
    mountControls();
    document.addEventListener('click', event => {
      const btn = event.target.closest?.(controlSelector);
      if (btn) {
        event.preventDefault();
        cycleTheme();
      }
    });
    const observer = new MutationObserver(records => {
      const needsMount = records.some(({ target, addedNodes, removedNodes }) =>
        target.matches?.(mountSelector) || [...addedNodes, ...removedNodes].some(node =>
          node.matches?.(mountSelector) || node.querySelector?.(mountSelector)
        )
      );
      if (needsMount) mountControls();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  window.ThemeSwitcher = { cycleTheme, setTheme, getTheme: () => preference, getEffectiveTheme };
  window.THEMES = THEMES;
  applyTheme();
  systemDark.addEventListener('change', applyTheme);
  window.addEventListener('storage', event => {
    if (event.key === null || event.key === THEME_KEY || LEGACY_KEYS.includes(event.key)) {
      preference = readPreference();
      applyTheme();
    }
  });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupControls, { once: true });
  } else {
    setupControls();
  }
})();
