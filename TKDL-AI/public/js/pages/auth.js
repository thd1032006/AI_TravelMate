/**
 * AI TravelMate - Authentication Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  // Password Visibility Toggle
  const togglePassBtn = document.getElementById('toggle-password-btn');
  const passInput = document.getElementById('login-password');
  if (togglePassBtn && passInput) {
    togglePassBtn.addEventListener('click', () => {
      const isPass = passInput.type === 'password';
      passInput.type = isPass ? 'text' : 'password';
      togglePassBtn.textContent = isPass ? '🙈' : '👁️';
    });
  }

  const regTogglePassBtn = document.getElementById('reg-toggle-password-btn');
  const regPassInput = document.getElementById('reg-password');
  if (regTogglePassBtn && regPassInput) {
    regTogglePassBtn.addEventListener('click', () => {
      const isPass = regPassInput.type === 'password';
      regPassInput.type = isPass ? 'text' : 'password';
      regTogglePassBtn.textContent = isPass ? '🙈' : '👁️';
    });
  }

  // Fill Demo Account Button
  const fillDemoBtn = document.getElementById('fill-demo-btn');
  if (fillDemoBtn) {
    fillDemoBtn.addEventListener('click', () => {
      const emailEl = document.getElementById('login-email');
      const passEl = document.getElementById('login-password');
      if (emailEl) emailEl.value = 'demo@travelmate.vn';
      if (passEl) passEl.value = 'demo123';
      window.toast.info('Đã tự động điền tài khoản mẫu');
    });
  }

  // Login Form Submission
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      const submitBtn = document.getElementById('login-submit-btn');

      if (!email || !password) {
        window.toast.error('Vui lòng nhập đầy đủ email và mật khẩu');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang xác thực...';

      try {
        const user = await API.auth.login(email, password);
        window.toast.success(`Đăng nhập thành công! Chào mừng ${user.name || 'bạn'}`);
        setTimeout(() => {
          window.location.href = '/my-trips.html';
        }, 600);
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Đăng nhập';
        window.toast.error(err.message || 'Email hoặc mật khẩu không chính xác');
      }
    });
  }

  // Register Form Submission
  const regForm = document.getElementById('register-form');
  if (regForm) {
    regForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-password').value;
      const submitBtn = document.getElementById('register-submit-btn');

      if (!name || !email || !password) {
        window.toast.error('Vui lòng điền đầy đủ các thông tin bắt buộc');
        return;
      }

      if (password.length < 6) {
        window.toast.error('Mật khẩu phải có ít nhất 6 ký tự');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang khởi tạo tài khoản...';

      try {
        const user = await API.auth.register(name, email, password);
        window.toast.success('Đăng ký tài khoản thành công!');
        setTimeout(() => {
          window.location.href = '/my-trips.html';
        }, 600);
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Đăng ký tài khoản';
        window.toast.error(err.message || 'Lỗi khi đăng ký tài khoản');
      }
    });
  }
});
