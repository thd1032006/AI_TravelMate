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

    const defaultMsg = message || 'Bạn cần đăng nhập tài khoản để sử dụng tính năng này và lưu lịch trình vào hệ thống. Đăng nhập ngay để khám phá toàn bộ sức mạnh AI TravelMate!';

    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'auth-required-modal';
      modal.className = 'modal auth-modal-wrapper';
      modal.style.cssText = 'display:flex; position:fixed; top:0; left:0; width:100%; height:100%; z-index:99999; align-items:center; justify-content:center; padding:16px; box-sizing:border-box; animation: fadeIn 0.2s ease;';
      
      modal.innerHTML = `
        <div class="modal-backdrop" onclick="window.AuthGuard.closeLoginModal()" style="position:absolute; top:0; left:0; width:100%; height:100%; background:rgba(15, 23, 42, 0.65); backdrop-filter:blur(6px);"></div>
        <div class="modal-card" style="position:relative; max-width:440px; width:100%; background:#ffffff; border-radius:28px; padding:32px 28px; box-shadow:0 25px 60px -15px rgba(0,0,0,0.3); z-index:2; text-align:center; border:1px solid rgba(226, 232, 240, 0.8);">
          
          <button type="button" onclick="window.AuthGuard.closeLoginModal()" aria-label="Đóng" style="position:absolute; top:18px; right:18px; width:34px; height:34px; border-radius:50%; border:none; background:#f1f5f9; color:#64748b; font-size:18px; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:all 0.2s;">✕</button>
          
          <div style="width:68px; height:68px; margin:0 auto 18px; border-radius:22px; background:linear-gradient(135deg, #ccfbf1 0%, #99f6e4 100%); color:#0d9488; display:flex; align-items:center; justify-content:center; font-size:32px; box-shadow:0 8px 20px rgba(13,148,136,0.18);">
            🔒
          </div>

          <h3 style="margin:0 0 10px; font-size:22px; font-weight:800; color:#0f172a; letter-spacing:-0.02em;">Yêu cầu đăng nhập</h3>
          
          <p id="auth-modal-message" style="margin:0 0 24px; font-size:14px; line-height:1.6; color:#64748b; padding:0 8px;">
            ${defaultMsg}
          </p>

          <div style="display:flex; flex-direction:column; gap:10px;">
            <a href="/login.html" id="auth-modal-login-btn" style="display:flex; align-items:center; justify-content:center; gap:8px; padding:13px 20px; background:linear-gradient(135deg, #0f766e 0%, #0d9488 100%); color:#ffffff; font-weight:700; font-size:15px; border-radius:16px; text-decoration:none; box-shadow:0 6px 16px rgba(13,148,136,0.25); transition:transform 0.15s ease;">
              👉 Đăng nhập ngay
            </a>
            
            <a href="/register.html" style="display:flex; align-items:center; justify-content:center; gap:8px; padding:12px 20px; background:#ffffff; color:#0f766e; border:1.5px solid #0f766e; font-weight:700; font-size:14px; border-radius:16px; text-decoration:none; transition:background 0.15s ease;">
              ✨ Đăng ký tài khoản mới
            </a>

            <button type="button" onclick="window.location.href='/explore.html'" style="margin-top:6px; padding:8px; background:transparent; border:none; color:#64748b; font-size:13px; font-weight:600; cursor:pointer; text-decoration:underline;">
              🧭 Khám phá các điểm đến tại Việt Nam (Miễn phí)
            </button>
          </div>
        </div>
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
    const restrictedPages = ['/planner.html', '/community.html', '/review.html', '/my-trips.html', '/trip-detail.html', '/profile.html'];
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
      '/profile.html'
    ];

    const isRestricted = restrictedPages.some(page => path.endsWith(page) || path.includes(page));

    if (isRestricted && !isLoggedIn()) {
      // Lưu lại URL để sau khi login xong quay lại đúng trang này
      sessionStorage.setItem('travelmate_redirect_url', window.location.href);
      setTimeout(() => {
        showLoginModal('Bạn cần đăng nhập tài khoản để truy cập trang này. Vui lòng đăng nhập hoặc đăng ký tài khoản để tiếp tục!');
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
        '/profile.html'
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

  // Tự động khởi chạy
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      checkPageAccess();
      setupProtectedClicks();
    });
  } else {
    checkPageAccess();
    setupProtectedClicks();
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
