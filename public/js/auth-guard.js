/**
 * AI TravelMate - Authentication Guard
 * Bảo vệ các actions yêu cầu đăng nhập
 */

// Kiểm tra user đã đăng nhập chưa
function isLoggedIn() {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  const result = !!(token && user);
  console.log('🔐 isLoggedIn check - token:', !!token, 'user:', !!user, 'result:', result); // Debug
  return result;
}

// Lấy thông tin user hiện tại
function getCurrentUser() {
  try {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  } catch (error) {
    console.error('Error parsing user data:', error);
    return null;
  }
}

// Yêu cầu đăng nhập - hiển thị modal nếu chưa login
function requireAuth(callback) {
  if (isLoggedIn()) {
    // Đã đăng nhập, thực hiện callback
    if (typeof callback === 'function') {
      callback();
    }
    return true;
  } else {
    // Chưa đăng nhập, hiển thị modal
    showLoginModal();
    return false;
  }
}

// Hiển thị login modal
function showLoginModal() {
  console.log('🔐 showLoginModal called'); // Debug log
  
  // Tạo modal nếu chưa tồn tại
  let modal = document.getElementById('auth-required-modal');
  
  if (!modal) {
    console.log('📝 Creating new modal'); // Debug log
    modal = document.createElement('div');
    modal.id = 'auth-required-modal';
    modal.className = 'modal';
    modal.style.cssText = 'display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: 10000; align-items: center; justify-content: center;';
    modal.innerHTML = `
      <div class="modal-overlay" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0, 0, 0, 0.6); backdrop-filter: blur(4px);"></div>
      <div class="modal-content" style="position: relative; max-width: 400px; width: 90%; background: white; border-radius: 24px; padding: 32px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); z-index: 10001;">
        <div class="modal-header" style="margin-bottom: 24px;">
          <h3 style="margin: 0; color: #0891B2; font-size: 24px; font-weight: 700; display: flex; align-items: center;">
            <svg style="width: 28px; height: 28px; margin-right: 12px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
            Yêu cầu đăng nhập
          </h3>
        </div>
        <div class="modal-body">
          <p style="text-align: center; color: #64748B; margin-bottom: 24px; font-size: 15px; line-height: 1.6;">
            Bạn cần đăng nhập để xem nội dung và thực hiện thao tác này
          </p>
          <div style="display: flex; gap: 12px;">
            <a href="/login.html" class="btn btn-primary" style="flex: 1; text-align: center; text-decoration: none; padding: 12px 24px; background: #0891B2; color: white; border-radius: 12px; font-weight: 600; font-size: 15px;">
              Đăng nhập
            </a>
            <a href="/register.html" class="btn btn-outline" style="flex: 1; text-align: center; text-decoration: none; padding: 12px 24px; background: white; color: #0891B2; border: 2px solid #0891B2; border-radius: 12px; font-weight: 600; font-size: 15px;">
              Đăng ký
            </a>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    console.log('✅ Modal created and appended'); // Debug log
  }
  
  // Hiển thị modal
  modal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  console.log('✅ Modal displayed'); // Debug log
}

// Đóng login modal
function closeLoginModal() {
  const modal = document.getElementById('auth-required-modal');
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = '';
  }
}

// Bảo vệ button/element - thêm click handler
function protectElement(element, callback) {
  if (!element) return;
  
  element.addEventListener('click', function(e) {
    if (!isLoggedIn()) {
      e.preventDefault();
      e.stopPropagation();
      showLoginModal();
      return false;
    }
    
    // Đã login, thực hiện callback nếu có
    if (typeof callback === 'function') {
      callback(e);
    }
  });
}

// Bảo vệ nhiều elements cùng lúc
function protectElements(selector, callback) {
  const elements = document.querySelectorAll(selector);
  elements.forEach(element => {
    protectElement(element, callback);
  });
}

// Auto-protect các elements có class 'protected' hoặc data-protected
function initAuthGuard() {
  // Bảo vệ các elements có class protected
  protectElements('.protected');
  
  // Bảo vệ các elements có data-protected attribute
  protectElements('[data-protected="true"]');
  
  // Bảo vệ các action buttons phổ biến
  const protectedSelectors = [
    '.btn-like',
    '.btn-save',
    '.btn-share',
    '.btn-bookmark',
    '.btn-follow',
    '.action-like',
    '.action-save',
    '.action-bookmark',
    '.action-comment',
    '.btn-customize',
    '.btn-copy-itinerary'
  ];
  
  protectedSelectors.forEach(selector => {
    protectElements(selector);
  });
}

// Khởi tạo khi DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAuthGuard);
} else {
  initAuthGuard();
}

// Export cho global scope
window.AuthGuard = {
  isLoggedIn,
  getCurrentUser,
  requireAuth,
  showLoginModal,
  closeLoginModal,
  protectElement,
  protectElements,
  initAuthGuard
};
