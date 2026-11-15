/**
 * AI TravelMate - Theme Switcher
 * Supports: Light / Dark / Auto (System Preference)
 */

(function() {
  'use strict';

  const THEME_KEY = 'travelmate_theme';
  const THEMES = {
    LIGHT: 'light',
    DARK: 'dark',
    AUTO: 'auto'
  };

  class ThemeSwitcher {
    constructor() {
      this.currentTheme = this.getStoredTheme() || THEMES.AUTO;
      this.init();
    }

    init() {
      // Apply theme immediately (before page renders)
      this.applyTheme(this.currentTheme);

      // Listen for system theme changes when in auto mode
      if (window.matchMedia) {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
          if (this.currentTheme === THEMES.AUTO) {
            this.applyTheme(THEMES.AUTO);
          }
        });
      }

      // Setup theme toggle buttons when DOM is ready
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.setupUI());
      } else {
        this.setupUI();
      }
    }

    getStoredTheme() {
      try {
        return localStorage.getItem(THEME_KEY);
      } catch {
        return null;
      }
    }

    setStoredTheme(theme) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (e) {
        console.warn('Could not save theme preference:', e);
      }
    }

    getSystemTheme() {
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return THEMES.DARK;
      }
      return THEMES.LIGHT;
    }

    getEffectiveTheme(theme) {
      if (theme === THEMES.AUTO) {
        return this.getSystemTheme();
      }
      return theme;
    }

    applyTheme(theme) {
      this.currentTheme = theme;
      this.setStoredTheme(theme);

      const effectiveTheme = this.getEffectiveTheme(theme);
      const html = document.documentElement;

      // Remove all theme attributes
      html.removeAttribute('data-theme');

      // Apply theme
      if (effectiveTheme === THEMES.DARK) {
        html.setAttribute('data-theme', 'dark');
      } else if (effectiveTheme === THEMES.LIGHT) {
        html.setAttribute('data-theme', 'light');
      }
      // Auto mode uses CSS media query

      // Update UI
      this.updateUI();

      // Dispatch event for other components
      window.dispatchEvent(new CustomEvent('themechange', { 
        detail: { theme, effectiveTheme } 
      }));
    }

    cycleTheme() {
      const themes = [THEMES.LIGHT, THEMES.DARK, THEMES.AUTO];
      const currentIndex = themes.indexOf(this.currentTheme);
      const nextIndex = (currentIndex + 1) % themes.length;
      this.applyTheme(themes[nextIndex]);
    }

    setupUI() {
      // Create theme toggle button in header
      this.createThemeToggle();
      
      // Update initial state
      this.updateUI();
    }

    createThemeToggle() {
      const header = document.querySelector('.site-header');
      if (!header) return;

      // Check if already exists
      if (document.getElementById('theme-toggle')) return;

      const headerRight = header.querySelector('.header-actions') || header.querySelector('.site-nav');
      if (!headerRight) return;

      const toggleBtn = document.createElement('button');
      toggleBtn.id = 'theme-toggle';
      toggleBtn.className = 'theme-toggle-btn';
      toggleBtn.setAttribute('aria-label', 'Chuyển đổi giao diện');
      toggleBtn.innerHTML = `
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
        <span class="theme-label"></span>
      `;

      toggleBtn.addEventListener('click', () => this.cycleTheme());

      // Insert before login/register buttons or at the end
      const authButtons = headerRight.querySelector('.header-auth');
      if (authButtons) {
        headerRight.insertBefore(toggleBtn, authButtons);
      } else {
        headerRight.appendChild(toggleBtn);
      }
    }

    updateUI() {
      const toggleBtn = document.getElementById('theme-toggle');
      if (!toggleBtn) return;

      // Remove all active classes
      toggleBtn.classList.remove('theme-light', 'theme-dark', 'theme-auto');

      // Add current theme class
      toggleBtn.classList.add(`theme-${this.currentTheme}`);

      // Update label
      const label = toggleBtn.querySelector('.theme-label');
      if (label) {
        const labels = {
          [THEMES.LIGHT]: 'Sáng',
          [THEMES.DARK]: 'Tối',
          [THEMES.AUTO]: 'Tự động'
        };
        label.textContent = labels[this.currentTheme] || '';
      }

      // Update tooltip
      const tooltips = {
        [THEMES.LIGHT]: 'Chuyển sang chế độ tối',
        [THEMES.DARK]: 'Chuyển sang chế độ tự động',
        [THEMES.AUTO]: 'Chuyển sang chế độ sáng'
      };
      toggleBtn.setAttribute('title', tooltips[this.currentTheme] || '');
    }

    // Public API
    getTheme() {
      return this.currentTheme;
    }

    setTheme(theme) {
      if (Object.values(THEMES).includes(theme)) {
        this.applyTheme(theme);
      }
    }
  }

  // Initialize immediately
  const themeSwitcher = new ThemeSwitcher();

  // Export to window
  window.ThemeSwitcher = themeSwitcher;
  window.THEMES = THEMES;

})();
