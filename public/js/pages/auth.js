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

  const EYE_OPEN_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>';

  // Password Visibility Toggle
  const togglePassBtn = document.getElementById('toggle-password-btn');
  const passInput = document.getElementById('login-password');
  if (togglePassBtn && passInput) {
    togglePassBtn.addEventListener('click', () => {
      const isPass = passInput.type === 'password';
      passInput.type = isPass ? 'text' : 'password';
      togglePassBtn.innerHTML = isPass ? EYE_OFF_SVG : EYE_OPEN_SVG;
      togglePassBtn.setAttribute('aria-pressed', String(isPass));
      togglePassBtn.setAttribute('aria-label', isPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
    });
  }

  const regTogglePassBtn = document.getElementById('reg-toggle-password-btn');
  const regPassInput = document.getElementById('reg-password');
  if (regTogglePassBtn && regPassInput) {
    regTogglePassBtn.addEventListener('click', () => {
      const isPass = regPassInput.type === 'password';
      regPassInput.type = isPass ? 'text' : 'password';
      regTogglePassBtn.innerHTML = isPass
        ? '<i class="fa-regular fa-eye-slash" aria-hidden="true"></i>'
        : '<i class="fa-regular fa-eye" aria-hidden="true"></i>';
      regTogglePassBtn.setAttribute('aria-label', isPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
    });
  }

  const regToggleConfirmBtn = document.getElementById('reg-toggle-confirm-btn');
  const regConfirmInput = document.getElementById('reg-confirm-password');
  if (regToggleConfirmBtn && regConfirmInput) {
    regToggleConfirmBtn.addEventListener('click', () => {
      const isPass = regConfirmInput.type === 'password';
      regConfirmInput.type = isPass ? 'text' : 'password';
      regToggleConfirmBtn.innerHTML = isPass
        ? '<i class="fa-regular fa-eye-slash" aria-hidden="true"></i>'
        : '<i class="fa-regular fa-eye" aria-hidden="true"></i>';
      regToggleConfirmBtn.setAttribute('aria-label', isPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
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
    const iconCheck = '<i class="fa-regular fa-circle-check" style="color:#10b981;" aria-hidden="true"></i>';
    const iconCross = '<i class="fa-regular fa-circle-xmark" style="color:#ef4444;" aria-hidden="true"></i>';
    if (!pass) {
      strengthBar.style.width = '0%';
      strengthBar.style.background = '#ef4444';
      strengthLabel.textContent = 'Chưa nhập';
      strengthLabel.style.color = '#ef4444';
      if (critLen) critLen.innerHTML = `${iconCross} Ít nhất 8 ký tự`;
      if (critLower) critLower.innerHTML = `${iconCross} Có chữ thường (a-z)`;
      if (critUpper) critUpper.innerHTML = `${iconCross} Có chữ hoa (A-Z)`;
      if (critSpecial) critSpecial.innerHTML = `${iconCross} Có ký tự đặc biệt (!@#$)`;
      return;
    }

    const { hasLen, hasLower, hasUpper, hasSpecial, score } = evaluatePassword(pass);

    if (critLen) critLen.innerHTML = `${hasLen ? iconCheck : iconCross} Ít nhất 8 ký tự`;
    if (critLower) critLower.innerHTML = `${hasLower ? iconCheck : iconCross} Có chữ thường (a-z)`;
    if (critUpper) critUpper.innerHTML = `${hasUpper ? iconCheck : iconCross} Có chữ hoa (A-Z)`;
    if (critSpecial) critSpecial.innerHTML = `${hasSpecial ? iconCheck : iconCross} Có ký tự đặc biệt (!@#$)`;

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
      confirmMatchMsg.innerHTML = '<i class="fa-regular fa-circle-check" aria-hidden="true"></i> Mật khẩu xác nhận hoàn toàn trùng khớp!';
      confirmMatchMsg.style.color = '#16a34a';
    } else {
      confirmMatchMsg.innerHTML = '<i class="fa-regular fa-circle-xmark" aria-hidden="true"></i> Mật khẩu xác nhận không khớp! Vui lòng nhập lại.';
      confirmMatchMsg.style.color = '#dc2626';
    }
  }

  if (regPassInput) {
    regPassInput.addEventListener('input', updateStrengthUI);
  }
  if (regConfirmInput) {
    regConfirmInput.addEventListener('input', checkMatch);
  }

  // Login Form Submission (User Portal ONLY - Admin accounts rejected by server)
  const loginForm = document.getElementById('login-form');
  const portalErrorBox = document.getElementById('login-portal-error');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      const submitBtn = document.getElementById('login-submit-btn');

      if (portalErrorBox) {
        portalErrorBox.hidden = true;
        portalErrorBox.innerHTML = '';
      }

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
          window.location.href = redirect || '/my-trips.html';
        }, 500);
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Đăng nhập';
        const message = err.message || 'Email hoặc mật khẩu không chính xác';
        if (portalErrorBox) {
          portalErrorBox.innerHTML = '';
          const p = document.createElement('div');
          p.textContent = message;
          portalErrorBox.appendChild(p);
          if (err.code === 'ADMIN_PORTAL_REQUIRED') {
            const adminLink = document.createElement('a');
            adminLink.href = err.adminLoginUrl || '/admin-login.html';
            adminLink.textContent = 'Đăng nhập quản trị viên →';
            portalErrorBox.appendChild(adminLink);
          }
          portalErrorBox.hidden = false;
        }
        window.toast.error(message);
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
