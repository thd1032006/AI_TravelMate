/**
 * AI TravelMate - Authentication Guard & Guest Access Control
 * Quy định phân quyền:
 * - Khách chưa đăng nhập: CHỈ được xem thông tin điểm đến tại Khám phá (/explore.html, /destination-detail.html) và Trang chủ (/index.html).
 * - Các chức năng khác (Lập lịch AI, Cộng đồng, Viết đánh giá, Chuyến đi của tôi, Chi tiết chuyến đi, Hồ sơ) BẮT BUỘC phải đăng nhập.
 */

(function () {
  'use strict';

  // 1. Kiểm tra trạng thái đăng nhập
  function isLoggedIn() {
    try {
      const tmUser = localStorage.getItem('travelmate_user');
      if (tmUser) {
        const u = JSON.parse(tmUser);
        if (u && (u.id || u.token)) return true;
      }
    } catch (e) {}

    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    return !!(token && user);
  }

  // 2. Lấy user hiện tại
  function getCurrentUser() {
    try {
      const tmUser = localStorage.getItem('travelmate_user');
      if (tmUser) return JSON.parse(tmUser);
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch (e) {
      return null;
    }
  }

  // 3. Hiển thị Login Modal thông báo đẹp mắt
  function showLoginModal(message) {
    let modal = document.getElementById('auth-required-modal');

    const defaultMsg = message || 'Đăng nhập để lưu lịch trình, truy cập chức năng AI và khám phá toàn bộ Travel Trip!';

    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'auth-required-modal';
      modal.className = 'auth-modal-wrapper';
      modal.style.cssText = `
        display: flex;
        position: fixed;
        top: 0; left: 0;
        width: 100%; height: 100%;
        z-index: 99999;
        align-items: center;
        justify-content: center;
        padding: 16px;
        box-sizing: border-box;
      `;
      
      modal.innerHTML = `
        <div onclick="window.AuthGuard.closeLoginModal()" style="position:absolute;inset:0;background:rgba(11,18,32,0.72);backdrop-filter:blur(10px);"></div>
        
        <div class="auth-guard-card" style="
          position: relative;
          max-width: 420px;
          width: 100%;
          background: var(--color-surface, #fff);
          border-radius: 28px;
          padding: 0;
          box-shadow: 0 32px 72px -12px rgba(0,0,0,0.35), 0 0 0 1px var(--color-border, rgba(227,234,242,0.8));
          z-index: 2;
          text-align: center;
          overflow: hidden;
          animation: auth-modal-pop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        ">
          <!-- Gradient header strip -->
          <div style="background: var(--gradient-ai, linear-gradient(135deg,#7C5CFF 0%,#0E9AA7 100%)); padding: 32px 28px 28px; position:relative;">
            <button type="button" onclick="window.AuthGuard.closeLoginModal()" aria-label="Đóng" style="
              position: absolute; top: 14px; right: 14px;
              width: 32px; height: 32px; border-radius: 50%;
              border: none; background: rgba(255,255,255,0.2);
              color: #fff; font-size: 16px; cursor: pointer;
              display: flex; align-items: center; justify-content: center;
              transition: background 0.2s;
            ">✕</button>
            
            <div style="width: 72px; height: 72px; margin: 0 auto 16px; border-radius: 22px; background: rgba(255,255,255,0.18); backdrop-filter:blur(10px); display: flex; align-items: center; justify-content: center; font-size: 32px; border: 2px solid rgba(255,255,255,0.3);">
              🔐
            </div>
            <h3 style="margin: 0 0 8px; font-size: 22px; font-weight: 800; color: #fff; letter-spacing: -0.02em;">Yêu cầu đăng nhập</h3>
            <p id="auth-modal-message" style="margin: 0; font-size: 14px; line-height: 1.6; color: rgba(255,255,255,0.88); padding: 0 8px;">
              ${defaultMsg}
            </p>
          </div>

          <!-- Action buttons -->
          <div style="padding: 24px 28px 28px; display: flex; flex-direction: column; gap: 12px;">
            <a href="/login.html" style="
              display: flex; align-items: center; justify-content: center; gap: 8px;
              padding: 14px 20px;
              background: var(--gradient-ai, linear-gradient(135deg,#7C5CFF 0%,#0E9AA7 100%));
              color: #fff; font-weight: 700; font-size: 15px;
              border-radius: 9999px; text-decoration: none;
              box-shadow: 0 6px 20px rgba(124,92,255,0.3);
              transition: transform 0.15s ease, box-shadow 0.15s ease;
            " onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 10px 28px rgba(124,92,255,0.4)';" onmouseout="this.style.transform='';this.style.boxShadow='0 6px 20px rgba(124,92,255,0.3)';">
              👉 Đăng nhập ngay
            </a>
            
            <a href="/register.html" style="
              display: flex; align-items: center; justify-content: center; gap: 8px;
              padding: 13px 20px;
              background: transparent;
              color: var(--color-primary, #0E9AA7);
              border: 1.5px solid var(--color-primary, #0E9AA7);
              font-weight: 700; font-size: 14px;
              border-radius: 9999px; text-decoration: none;
              transition: background 0.15s ease;
            " onmouseover="this.style.background='var(--color-primary-soft,#e6f7f8)';" onmouseout="this.style.background='transparent';">
              ✨ Đăng ký tài khoản mới
            </a>

            <button type="button" onclick="window.location.href='/explore.html'" style="
              padding: 8px; background: transparent; border: none;
              color: var(--color-text-secondary, #5B6B7F); font-size: 13px;
              font-weight: 500; cursor: pointer; text-decoration: none;
              display: flex; align-items: center; justify-content: center; gap: 6px;
            ">
              🗺️ Khám phá điểm đến (Miễn phí, không cần đăng nhập)
            </button>
          </div>
        </div>

        <style>
          @keyframes auth-modal-pop {
            from { opacity: 0; transform: scale(0.88) translateY(20px); }
            to   { opacity: 1; transform: scale(1) translateY(0); }
          }
        </style>
      `;
      document.body.appendChild(modal);
    } else {
      const msgEl = modal.querySelector('#auth-modal-message');
      if (msgEl) msgEl.textContent = defaultMsg;
      modal.style.display = 'flex';
    }

    document.body.style.overflow = 'hidden';
  }

  // 4. Đóng modal
  function closeLoginModal() {
    const modal = document.getElementById('auth-required-modal');
    if (modal) {
      modal.style.display = 'none';
      document.body.style.overflow = '';
    }

    // Nếu đang ở trang bị cấm mà người dùng đóng modal thì chuyển hướng về /explore.html
    const path = window.location.pathname;
    const restrictedPages = ['/planner.html', '/community.html', '/review.html', '/my-trips.html', '/trip-detail.html', '/profile.html', '/my-travel-map.html'];
    if (!isLoggedIn() && restrictedPages.some(p => path.includes(p))) {
      window.location.href = '/explore.html';
    }
  }

  // 5. Kiểm tra quyền truy cập cho toàn trang
  function checkPageAccess() {
    const path = window.location.pathname;
    const restrictedPages = [
      '/planner.html',
      '/community.html',
      '/review.html',
      '/my-trips.html',
      '/trip-detail.html',
      '/profile.html',
      '/my-travel-map.html'
    ];

    const isRestricted = restrictedPages.some(page => path.endsWith(page) || path.includes(page));

    if (isRestricted && !isLoggedIn()) {
      // Lưu lại URL để sau khi login xong quay lại đúng trang này
      sessionStorage.setItem('travelmate_redirect_url', window.location.href);
      setTimeout(() => {
        const msg = path.includes('/my-travel-map.html')
          ? 'Bạn cần đăng nhập tài khoản để xem và quản lý Bản đồ du lịch cá nhân. Vui lòng đăng nhập hoặc đăng ký để tiếp tục!'
          : 'Bạn cần đăng nhập tài khoản để truy cập trang này. Vui lòng đăng nhập hoặc đăng ký tài khoản để tiếp tục!';
        showLoginModal(msg);
      }, 200);
    }
  }

  // 6. Gán bảo vệ click vào các nav link hoặc button
  function setupProtectedClicks() {
    document.addEventListener('click', function (e) {
      const target = e.target.closest('a, button');
      if (!target) return;

      const href = target.getAttribute('href') || '';
      const isExplicitProtected = target.dataset.protected === 'true' || target.classList.contains('protected');
      
      const restrictedHrefs = [
        '/planner.html',
        '/community.html',
        '/review.html',
        '/my-trips.html',
        '/trip-detail.html',
        '/profile.html',
        '/my-travel-map.html'
      ];

      const isRestrictedLink = restrictedHrefs.some(rh => href === rh || href.startsWith(rh + '?'));

      if ((isExplicitProtected || isRestrictedLink) && !isLoggedIn()) {
        e.preventDefault();
        e.stopPropagation();
        
        // Lưu redirect
        if (href && href !== '#' && !href.startsWith('javascript:')) {
          sessionStorage.setItem('travelmate_redirect_url', href);
        }
        
        showLoginModal('Vui lòng đăng nhập để sử dụng tính năng này!');
        return false;
      }
    }, true);
  }

  // 5b. Xác thực phiên thật với Server (/api/v1/auth/me)
  async function verifyServerSession() {
    const token = window.API?.auth?.getToken ? window.API.auth.getToken() : null;
    if (!token) return;

    try {
      const res = await fetch('/api/v1/auth/me', {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (res.status === 401 || res.status === 403) {
        // Token đã bị thu hồi hoặc tài khoản bị khóa
        localStorage.removeItem('travelmate_user');
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        const path = window.location.pathname;
        const restrictedPages = ['/planner.html', '/community.html', '/review.html', '/my-trips.html', '/trip-detail.html', '/profile.html', '/admin-dashboard.html'];
        if (restrictedPages.some(p => path.includes(p))) {
          window.location.href = '/login.html?redirect=' + encodeURIComponent(window.location.pathname);
        }
      }
    } catch (err) {
      // Bỏ qua lỗi mạng
    }
  }

  // Tự động khởi chạy
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      checkPageAccess();
      setupProtectedClicks();
      verifyServerSession();
    });
  } else {
    checkPageAccess();
    setupProtectedClicks();
    verifyServerSession();
  }

  // Export toàn cục
  window.AuthGuard = {
    isLoggedIn,
    getCurrentUser,
    showLoginModal,
    closeLoginModal,
    checkPageAccess
  };

  window.isLoggedIn = isLoggedIn;
  window.requireAuth = function (callback, msg) {
    if (isLoggedIn()) {
      if (typeof callback === 'function') callback();
      return true;
    }
    showLoginModal(msg);
    return false;
  };

})();
