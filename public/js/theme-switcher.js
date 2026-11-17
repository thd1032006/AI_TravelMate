/**
 * Travel Trip - Theme Switcher
 * Supports: Sáng (Light) / Tối (Dark) / Tự động (System Preference)
 * Instant apply in head, no FOUC, responsive OS listener, deduplicated header mount.
 */

(function () {
  'use strict';

  const THEME_KEY = 'traveltrip_theme_preference';
  const LEGACY_KEY = 'travelmate_theme';
  const STANDARD_KEY = 'theme';

  const THEMES = {
    LIGHT: 'light',
    DARK: 'dark',
    AUTO: 'auto'
  };

  class ThemeSwitcher {
    constructor() {
      // Default to stored theme or LIGHT mode (clean and reliable)
      this.currentTheme = this.getStoredTheme() || THEMES.LIGHT;
      this.init();
    }

    init() {
      // Apply theme immediately to <html> to prevent FOUC
      this.applyTheme(this.currentTheme, false);

      // Setup theme toggle buttons when DOM is ready
      if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', () => this.setupUI());
        } else {
          this.setupUI();
        }
      }
    }

    getStoredTheme() {
      try {
        const val = localStorage.getItem(THEME_KEY) || 
                    localStorage.getItem(LEGACY_KEY) || 
                    localStorage.getItem(STANDARD_KEY);
        if (val === 'light' || val === 'dark' || val === 'auto') {
          return val;
        }
        return null;
      } catch {
        return null;
      }
    }

    setStoredTheme(theme) {
      try {
        localStorage.setItem(THEME_KEY, theme);
        localStorage.setItem(LEGACY_KEY, theme);
        localStorage.setItem(STANDARD_KEY, theme);
      } catch (e) {
        console.warn('Could not save theme preference:', e);
      }
    }

    getSystemTheme() {
      if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return THEMES.DARK;
      }
      return THEMES.LIGHT;
    }

    getEffectiveTheme(theme) {
      if (theme === THEMES.AUTO) {
        return this.getSystemTheme();
      }
      return theme === THEMES.DARK ? THEMES.DARK : THEMES.LIGHT;
    }

    applyTheme(theme, save = true) {
      this.currentTheme = theme;
      if (save) this.setStoredTheme(theme);

      const effectiveTheme = this.getEffectiveTheme(theme);
      const html = document.documentElement;

      if (effectiveTheme === THEMES.DARK) {
        html.setAttribute('data-theme', 'dark');
        html.style.colorScheme = 'dark';
        if (document.body) document.body.classList.add('dark');
      } else {
        html.setAttribute('data-theme', 'light');
        html.style.colorScheme = 'light';
        if (document.body) document.body.classList.remove('dark');
      }

      this.updateUI();

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('themechange', {
          detail: { theme, effectiveTheme }
        }));
      }
    }

    cycleTheme() {
      // Toggle between LIGHT and DARK directly for instant, intuitive response
      const nextTheme = (this.currentTheme === THEMES.DARK) ? THEMES.LIGHT : THEMES.DARK;
      this.applyTheme(nextTheme, true);
    }

    setTheme(theme) {
      if (Object.values(THEMES).includes(theme)) {
        this.applyTheme(theme, true);
      }
    }

    getTheme() {
      return this.currentTheme;
    }

    setupUI() {
      // Xóa triệt để mọi nút theme cũ trùng lặp
      const legacyBtn = document.getElementById('theme-toggle-btn');
      if (legacyBtn) legacyBtn.remove();

      this.createThemeToggle();
      this.bindToggles();
      this.updateUI();
    }

    bindToggles() {
      const toggles = document.querySelectorAll('#theme-toggle, .theme-toggle-btn');
      toggles.forEach(btn => {
        if (!btn.dataset.themeBound) {
          btn.dataset.themeBound = 'true';
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.cycleTheme();
          });
        }
      });
    }

    createThemeToggle() {
      // Xóa mọi nút toggle cũ nếu có
      const legacyBtn = document.getElementById('theme-toggle-btn');
      if (legacyBtn) legacyBtn.remove();

      if (document.getElementById('theme-toggle')) {
        this.bindToggles();
        return;
      }

      const header = document.querySelector('.site-header');
      if (!header) return;

      const headerAuth = header.querySelector('.header-auth');
      const targetContainer = headerAuth ||
        header.querySelector('.header-actions') ||
        header.querySelector('.site-nav');
      if (!targetContainer) return;

      const toggleWrapper = document.createElement('div');
      toggleWrapper.className = 'theme-toggle-wrapper';
      toggleWrapper.style.position = 'relative';
      toggleWrapper.style.display = 'inline-flex';
      toggleWrapper.style.alignItems = 'center';
      toggleWrapper.style.flexShrink = '0';

      toggleWrapper.innerHTML = `
        <button id="theme-toggle" class="theme-toggle-btn" aria-label="Chuyển đổi giao diện Sáng / Tối / Tự động" title="Đổi giao diện">
          <svg class="theme-icon theme-icon-light" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="5"/>
            <line x1="12" y1="1" x2="12" y2="3"/>
            <line x1="12" y1="21" x2="12" y2="23"/>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
            <line x1="1" y1="12" x2="3" y2="12"/>
            <line x1="21" y1="12" x2="23" y2="12"/>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
          </svg>
          <svg class="theme-icon theme-icon-dark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
          </svg>
          <svg class="theme-icon theme-icon-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
            <line x1="8" y1="21" x2="16" y2="21"/>
            <line x1="12" y1="17" x2="12" y2="21"/>
          </svg>
        </button>
      `;

      const btn = toggleWrapper.querySelector('#theme-toggle');
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.cycleTheme();
      });

      if (headerAuth) {
        headerAuth.insertBefore(toggleWrapper, headerAuth.firstChild);
      } else {
        targetContainer.appendChild(toggleWrapper);
      }
    }

    updateUI() {
      const toggleBtns = document.querySelectorAll('#theme-toggle, .theme-toggle-btn');
      if (toggleBtns.length === 0) return;

      toggleBtns.forEach(toggleBtn => {
        toggleBtn.classList.remove('theme-light', 'theme-dark', 'theme-auto');
        toggleBtn.classList.add(`theme-${this.currentTheme}`);

        const label = toggleBtn.querySelector('.theme-label');
        if (label) {
          const labels = {
            [THEMES.LIGHT]: 'Sáng',
            [THEMES.DARK]: 'Tối',
            [THEMES.AUTO]: 'Hệ thống'
          };
          label.textContent = labels[this.currentTheme] || 'Sáng';
        }

        const tooltips = {
          [THEMES.LIGHT]: 'Chế độ Sáng (Click để đổi sang Tối)',
          [THEMES.DARK]: 'Chế độ Tối (Click để đổi sang Sáng)',
          [THEMES.AUTO]: 'Theo Hệ thống (Click để đổi sang Sáng)'
        };
        toggleBtn.setAttribute('title', tooltips[this.currentTheme] || 'Đổi giao diện Sáng / Tối');
      });
    }
  }

  const themeSwitcher = new ThemeSwitcher();
  window.ThemeSwitcher = themeSwitcher;
  window.THEMES = THEMES;
})();
