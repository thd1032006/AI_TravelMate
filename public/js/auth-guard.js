/**
 * Travel Trip - Authentication Guard & Guest Access Control
 * Quy định phân quyền mới nhất:
 * - Khách chưa đăng nhập chỉ được dùng phần Khám phá (Explore, chi tiết tỉnh/điểm đến, thời tiết công khai, tin tức, đăng nhập/đăng ký).
 * - Mọi trang và chức năng ngoài Khám phá (Lập kế hoạch, Bản đồ của tôi trừ ?share=, Chuyến đi của tôi, Cộng đồng, Hồ sơ, Đánh giá, Trợ lý AI)
 *   đều yêu cầu đăng nhập và chuyển hướng sang /login.html?redirect=... an toàn.
 */

(function () {
  'use strict';

  const RESTRICTED_PAGES = [
    '/planner.html', '/planner', '/lap-lich',
    '/trip-detail.html', '/trip-detail',
    '/my-trips.html', '/my-trips', '/trips', '/chuyen-di',
    '/my-travel-map.html', '/my-travel-map',
    '/community.html', '/community',
    '/profile.html', '/profile',
    '/review.html', '/review'
  ];

  function isLoggedIn() {
    try {
      const tmUser = localStorage.getItem('travelmate_user');
      if (tmUser) {
        const u = JSON.parse(tmUser);
        if (u && u.token) return true;
      }
    } catch {}
    return false;
  }

  function getCurrentUser() {
    try {
      const tmUser = localStorage.getItem('travelmate_user');
      if (tmUser) return JSON.parse(tmUser);
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  }

  function isPublicSharedMap(pathname, search) {
    const p = (pathname || '').toLowerCase();
    if (p !== '/my-travel-map.html' && p !== '/my-travel-map') return false;
    try {
      const params = new URLSearchParams(search || '');
      return Boolean((params.get('share') || '').trim());
    } catch {
      return false;
    }
  }

  function isRestrictedPath(pathname, search) {
    const p = (pathname || '').toLowerCase();
    if (isPublicSharedMap(p, search)) return false;
    return RESTRICTED_PAGES.some(page => p === page || p.endsWith(page));
  }

  function redirectToLogin(targetUrl) {
    let safeTarget = '/my-trips.html';
    try {
      const parsed = new URL(targetUrl || (window.location.pathname + window.location.search), window.location.origin);
      if (parsed.origin === window.location.origin && !parsed.pathname.toLowerCase().includes('admin')) {
        safeTarget = parsed.pathname + parsed.search + parsed.hash;
      }
    } catch {}
    window.location.replace('/login.html?redirect=' + encodeURIComponent(safeTarget));
  }

  function showLoginModal(message, redirectTarget) {
    redirectToLogin(redirectTarget || (window.location.pathname + window.location.search));
  }

  function closeLoginModal() {
    const modal = document.getElementById('auth-required-modal');
    if (modal) {
      modal.style.display = 'none';
      document.body.style.overflow = '';
    }
  }

  function checkPageAccess() {
    if (!isLoggedIn() && isRestrictedPath(window.location.pathname, window.location.search)) {
      redirectToLogin(window.location.pathname + window.location.search);
    }
  }

  function setupProtectedClicks() {
    document.addEventListener('click', function (e) {
      if (isLoggedIn()) return;
      const target = e.target.closest('a, button');
      if (!target) return;

      const href = target.getAttribute('href') || '';
      const isExplicitProtected = target.dataset.protected === 'true' || target.classList.contains('protected');

      let restrictedHref = false;
      let resolvedTarget = href;
      if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
        try {
          const parsed = new URL(href, window.location.origin);
          if (parsed.origin === window.location.origin && isRestrictedPath(parsed.pathname, parsed.search)) {
            restrictedHref = true;
            resolvedTarget = parsed.pathname + parsed.search + parsed.hash;
          }
        } catch {}
      }

      if (isExplicitProtected || restrictedHref) {
        e.preventDefault();
        e.stopPropagation();
        redirectToLogin(restrictedHref ? resolvedTarget : (window.location.pathname + window.location.search));
        return false;
      }
    }, true);
  }

  async function verifyServerSession() {
    const user = getCurrentUser();
    const token = user?.token || window.API?.auth?.getToken?.();
    if (!token) return;

    try {
      const res = await fetch('/api/v1/auth/me', {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (res.status === 401 || res.status === 403) {
        if (window.API?.auth?.clearClientState) {
          window.API.auth.clearClientState();
        } else {
          localStorage.removeItem('travelmate_user');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
        if (isRestrictedPath(window.location.pathname, window.location.search) || window.location.pathname.includes('admin-dashboard.html')) {
          redirectToLogin(window.location.pathname + window.location.search);
        }
      }
    } catch {
      // Ignore offline transient error
    }
  }

  // Immediate check before paint on restricted pages
  checkPageAccess();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      checkPageAccess();
      setupProtectedClicks();
      verifyServerSession();
    });
  } else {
    setupProtectedClicks();
    verifyServerSession();
  }

  window.AuthGuard = {
    isLoggedIn,
    getCurrentUser,
    showLoginModal,
    closeLoginModal,
    checkPageAccess,
    redirectToLogin
  };

  window.isLoggedIn = isLoggedIn;
  window.requireAuth = function (callback, msg, redirectTarget) {
    if (isLoggedIn()) {
      if (typeof callback === 'function') callback();
      return true;
    }
    showLoginModal(msg, redirectTarget);
    return false;
  };
})();
