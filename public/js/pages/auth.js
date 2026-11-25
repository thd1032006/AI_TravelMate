/**
 * AI TravelMate - Authentication Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  const requestedRedirect = new URLSearchParams(window.location.search).get('redirect');
  let redirect;
  if (requestedRedirect?.startsWith('/') && !requestedRedirect.startsWith('//')) {
    try {
      const target = new URL(requestedRedirect, window.location.origin);
      if (target.origin === window.location.origin && !target.pathname.toLowerCase().includes('admin')) {
        redirect = target.pathname + target.search + target.hash;
      }
    } catch {}
  }
  if (redirect) {
    const suffix = `?redirect=${encodeURIComponent(redirect)}`;
    document.querySelectorAll('a[href="/login.html"], a[href="/register.html"]').forEach(link => {
      link.setAttribute('href', link.getAttribute('href') + suffix);
    });
  }
  // Forgot password toggle
  const forgotBtn = document.getElementById('forgot-password-btn');
  const forgotBox = document.getElementById('forgot-password-box');
  if (forgotBtn && forgotBox) {
    forgotBtn.addEventListener('click', () => {
      forgotBox.hidden = !forgotBox.hidden;
    });
  }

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

  const regToggleConfirmBtn = document.getElementById('reg-toggle-confirm-btn');
  const regConfirmInput = document.getElementById('reg-confirm-password');
  if (regToggleConfirmBtn && regConfirmInput) {
    regToggleConfirmBtn.addEventListener('click', () => {
      const isPass = regConfirmInput.type === 'password';
      regConfirmInput.type = isPass ? 'text' : 'password';
      regToggleConfirmBtn.textContent = isPass ? '🙈' : '👁️';
    });
  }

  // ── Password Strength Meter & Real-time Validation ─────────
  const strengthBar = document.getElementById('strength-bar');
  const strengthLabel = document.getElementById('strength-label');
  const critLen = document.getElementById('crit-len');
  const critLower = document.getElementById('crit-lower');
  const critUpper = document.getElementById('crit-upper');
  const critSpecial = document.getElementById('crit-special');
  const confirmMatchMsg = document.getElementById('confirm-match-msg');

  function evaluatePassword(pass) {
    const hasLen = pass.length >= 8;
    const hasLower = /[a-z]/.test(pass);
    const hasUpper = /[A-Z]/.test(pass);
    const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(pass);

    let score = 0;
    if (hasLen) score += 25;
    if (hasLower) score += 25;
    if (hasUpper) score += 25;
    if (hasSpecial) score += 25;

    // Additional length bonus
    if (pass.length >= 12 && score === 100) score = 100;

    return { hasLen, hasLower, hasUpper, hasSpecial, score };
  }

  function updateStrengthUI() {
    if (!regPassInput || !strengthBar) return;
    const pass = regPassInput.value;
    if (!pass) {
      strengthBar.style.width = '0%';
      strengthBar.style.background = '#ef4444';
      strengthLabel.textContent = 'Chưa nhập';
      strengthLabel.style.color = '#ef4444';
      if (critLen) critLen.innerHTML = '❌ Ít nhất 8 ký tự';
      if (critLower) critLower.innerHTML = '❌ Có chữ thường (a-z)';
      if (critUpper) critUpper.innerHTML = '❌ Có chữ hoa (A-Z)';
      if (critSpecial) critSpecial.innerHTML = '❌ Có ký tự đặc biệt (!@#$)';
      return;
    }

    const { hasLen, hasLower, hasUpper, hasSpecial, score } = evaluatePassword(pass);

    if (critLen) critLen.innerHTML = hasLen ? '✅ Ít nhất 8 ký tự' : '❌ Ít nhất 8 ký tự';
    if (critLower) critLower.innerHTML = hasLower ? '✅ Có chữ thường (a-z)' : '❌ Có chữ thường (a-z)';
    if (critUpper) critUpper.innerHTML = hasUpper ? '✅ Có chữ hoa (A-Z)' : '❌ Có chữ hoa (A-Z)';
    if (critSpecial) critSpecial.innerHTML = hasSpecial ? '✅ Có ký tự đặc biệt (!@#$)' : '❌ Có ký tự đặc biệt (!@#$)';

    strengthBar.style.width = `${score}%`;

    if (score < 50) {
      strengthBar.style.background = '#ef4444';
      strengthLabel.textContent = 'Yếu';
      strengthLabel.style.color = '#ef4444';
    } else if (score < 75) {
      strengthBar.style.background = '#f97316';
      strengthLabel.textContent = 'Trung bình';
      strengthLabel.style.color = '#f97316';
    } else if (score < 100) {
      strengthBar.style.background = '#eab308';
      strengthLabel.textContent = 'Khá';
      strengthLabel.style.color = '#ca8a04';
    } else {
      strengthBar.style.background = '#10b981';
      strengthLabel.textContent = 'Mạnh & An toàn';
      strengthLabel.style.color = '#10b981';
    }

    checkMatch();
  }

  function checkMatch() {
    if (!regConfirmInput || !confirmMatchMsg) return;
    const pass = regPassInput ? regPassInput.value : '';
    const confirm = regConfirmInput.value;

    if (!confirm) {
      confirmMatchMsg.style.display = 'none';
      return;
    }

    confirmMatchMsg.style.display = 'block';
    if (pass === confirm) {
      confirmMatchMsg.textContent = '✓ Mật khẩu xác nhận hoàn toàn trùng khớp!';
      confirmMatchMsg.style.color = '#16a34a';
    } else {
      confirmMatchMsg.textContent = '✗ Mật khẩu xác nhận không khớp! Vui lòng nhập lại.';
      confirmMatchMsg.style.color = '#dc2626';
    }
  }

  if (regPassInput) {
    regPassInput.addEventListener('input', updateStrengthUI);
  }
  if (regConfirmInput) {
    regConfirmInput.addEventListener('input', checkMatch);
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
          if (user.role === 'admin' && !redirect?.startsWith('/planner.html?resume=')) {
            window.location.href = '/admin-dashboard.html';
            return;
          }
          window.location.href = redirect || '/my-trips.html';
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
      const confirmPassword = document.getElementById('reg-confirm-password') ? document.getElementById('reg-confirm-password').value : '';
      const submitBtn = document.getElementById('register-submit-btn');

      if (!name || !email || !password) {
        window.toast.error('Vui lòng điền đầy đủ các thông tin bắt buộc');
        return;
      }

      // Kiểm tra mật khẩu xác nhận
      if (password !== confirmPassword) {
        window.toast.error('Mật khẩu xác nhận không khớp! Vui lòng nhập lại.');
        if (regConfirmInput) {
          regConfirmInput.focus();
          regConfirmInput.select();
        }
        return;
      }

      // Kiểm tra tiêu chuẩn mật khẩu
      const { hasLen, hasLower, hasUpper, hasSpecial } = evaluatePassword(password);
      if (!hasLen || !hasLower || !hasUpper || !hasSpecial) {
        window.toast.error('Mật khẩu chưa đạt yêu cầu! Cần tối thiểu 8 ký tự, có chữ hoa, chữ thường và ký tự đặc biệt.');
        if (regPassInput) regPassInput.focus();
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang khởi tạo tài khoản...';

      try {
        await API.auth.register(name, email, password, confirmPassword);
        window.toast.success('Đăng ký tài khoản thành công! Đang chuyển hướng...');
        setTimeout(() => {
          window.location.href = redirect || '/my-trips.html';
        }, 700);
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Đăng ký tài khoản';
        window.toast.error(err.message || 'Lỗi khi đăng ký tài khoản');
      }
    });
  }
});
