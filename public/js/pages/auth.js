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
  // Reusable 60-second resend countdown controller
  function createCountdown(btn, baseLabel = 'Gửi lại mã') {
    let timerId = null;
    let remaining = 0;
    const stop = () => {
      if (timerId) { clearInterval(timerId); timerId = null; }
      remaining = 0;
      if (btn) {
        btn.disabled = false;
        btn.textContent = baseLabel;
      }
    };
    const start = (seconds = 60) => {
      stop();
      remaining = Math.max(1, Math.floor(Number(seconds) || 60));
      if (!btn) return;
      btn.disabled = true;
      btn.textContent = `${baseLabel} (${remaining}s)`;
      timerId = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          stop();
        } else {
          btn.textContent = `${baseLabel} (${remaining}s)`;
        }
      }, 1000);
    };
    return { start, stop, isRunning: () => remaining > 0 };
  }

  function initSegmentedOtpInput(container, hiddenInput, { onComplete, onEnter } = {}) {
    if (!container) {
      return {
        getValue: () => (hiddenInput?.value || '').trim(),
        setValue: (val) => { if (hiddenInput) hiddenInput.value = String(val || '').replace(/\D/g, '').slice(0, 6); },
        clear: () => { if (hiddenInput) hiddenInput.value = ''; },
        focusFirst: () => hiddenInput?.focus(),
        focusFirstEmpty: () => hiddenInput?.focus(),
        triggerError: () => {}
      };
    }

    const digits = Array.from(container.querySelectorAll('.otp-digit'));

    const syncHidden = () => {
      const code = digits.map(inp => (inp.value || '').replace(/\D/g, '').slice(0, 1)).join('');
      if (hiddenInput) hiddenInput.value = code;
      digits.forEach(inp => inp.classList.toggle('is-filled', Boolean(inp.value)));
      return code;
    };

    const clearError = () => {
      container.classList.remove('is-error', 'is-shaking');
      digits.forEach(inp => inp.classList.remove('is-error'));
    };

    const applyDigitsFrom = (startIdx, rawText) => {
      const nums = String(rawText || '').replace(/\D/g, '');
      if (!nums) return syncHidden();
      clearError();
      const baseIdx = nums.length >= digits.length ? 0 : startIdx;
      for (let i = 0; i < nums.length && (baseIdx + i) < digits.length; i++) {
        digits[baseIdx + i].value = nums[i];
      }
      const code = syncHidden();
      const nextIdx = Math.min(digits.length - 1, baseIdx + nums.length);
      if (code.length === digits.length) {
        digits[digits.length - 1].focus();
        onComplete?.(code);
      } else {
        digits[nextIdx]?.focus();
      }
      return code;
    };

    digits.forEach((input, idx) => {
      input.addEventListener('focus', () => {
        input.select();
      });

      input.addEventListener('input', () => {
        clearError();
        const raw = input.value.replace(/\D/g, '');
        if (!raw) {
          input.value = '';
          syncHidden();
          return;
        }
        if (raw.length > 1) {
          applyDigitsFrom(idx, raw);
          return;
        }
        input.value = raw;
        const code = syncHidden();
        if (idx < digits.length - 1) {
          digits[idx + 1].focus();
        } else if (code.length === digits.length) {
          onComplete?.(code);
        }
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace') {
          clearError();
          if (input.value) {
            e.preventDefault();
            input.value = '';
            syncHidden();
          } else if (idx > 0) {
            e.preventDefault();
            digits[idx - 1].value = '';
            digits[idx - 1].focus();
            syncHidden();
          }
          return;
        }
        if (e.key === 'ArrowLeft' && idx > 0) {
          e.preventDefault();
          digits[idx - 1].focus();
          return;
        }
        if (e.key === 'ArrowRight' && idx < digits.length - 1) {
          e.preventDefault();
          digits[idx + 1].focus();
          return;
        }
        if (e.key === 'Enter') {
          const code = syncHidden();
          if (code.length === digits.length && typeof onEnter === 'function') {
            e.preventDefault();
            onEnter(code);
          }
          return;
        }
        if (e.ctrlKey || e.metaKey || e.altKey || e.key.length > 1) return;
        if (!/^\d$/.test(e.key)) {
          e.preventDefault();
        }
      });

      input.addEventListener('paste', (e) => {
        const pasted = (e.clipboardData || window.clipboardData)?.getData('text') || '';
        const nums = pasted.replace(/\D/g, '');
        if (!nums) {
          e.preventDefault();
          return;
        }
        e.preventDefault();
        applyDigitsFrom(idx, nums);
      });
    });

    return {
      getValue: () => syncHidden(),
      setValue: (val) => {
        const nums = String(val || '').replace(/\D/g, '').slice(0, digits.length);
        clearError();
        digits.forEach((inp, i) => { inp.value = nums[i] || ''; });
        return syncHidden();
      },
      clear: () => {
        clearError();
        digits.forEach(inp => { inp.value = ''; });
        syncHidden();
      },
      focusFirst: () => digits[0]?.focus(),
      focusFirstEmpty: () => {
        const empty = digits.find(inp => !inp.value) || digits[0];
        empty?.focus();
      },
      triggerError: () => {
        container.classList.add('is-error');
        digits.forEach(inp => inp.classList.add('is-error'));
        container.classList.remove('is-shaking');
        void container.offsetWidth;
        container.classList.add('is-shaking');
        setTimeout(() => container.classList.remove('is-shaking'), 380);
      }
    };
  }

  function createExpiryTimer(el, { onExpire } = {}) {
    let timerId = null;
    let remaining = 0;

    const formatMMSS = (sec) => {
      const safe = Math.max(0, Math.floor(sec));
      const mm = String(Math.floor(safe / 60)).padStart(2, '0');
      const ss = String(safe % 60).padStart(2, '0');
      return `${mm}:${ss}`;
    };

    const render = () => {
      if (!el) return;
      el.classList.remove('is-warning', 'is-expired');
      if (remaining <= 0) {
        el.classList.add('is-expired');
        el.innerHTML = '<i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i><span>Mã đã hết hạn, vui lòng bấm Gửi lại mã</span>';
        return;
      }
      if (remaining < 60) {
        el.classList.add('is-warning');
      }
      el.innerHTML = `<i class="fa-regular fa-clock" aria-hidden="true"></i><span>Mã có hiệu lực: <strong>${formatMMSS(remaining)}</strong></span>`;
    };

    const stop = () => {
      if (timerId) { clearInterval(timerId); timerId = null; }
      remaining = 0;
    };

    const start = (seconds = 300) => {
      stop();
      remaining = Math.max(1, Math.floor(Number(seconds) || 300));
      render();
      timerId = setInterval(() => {
        remaining -= 1;
        render();
        if (remaining <= 0) {
          stop();
          onExpire?.();
        }
      }, 1000);
    };

    return { start, stop, isExpired: () => remaining <= 0 };
  }

  function setStatusText(el, msg, isError = false, isSuccess = false, { onClearAction } = {}) {
    if (!el) return;
    el.classList.remove('is-error', 'is-success');
    if (isError) el.classList.add('is-error');
    else if (isSuccess) el.classList.add('is-success');
    el.style.color = isError
      ? 'var(--color-error, #dc2626)'
      : (isSuccess ? 'var(--color-success, #16a34a)' : 'var(--color-text-secondary)');
    el.textContent = msg || '';
    if (isError && typeof onClearAction === 'function') {
      const wrap = document.createElement('div');
      wrap.className = 'otp-feedback-actions';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'otp-clear-btn';
      btn.textContent = 'Xóa và nhập lại mã';
      btn.addEventListener('click', onClearAction);
      wrap.appendChild(btn);
      el.appendChild(wrap);
    }
  }

  // Shared fail-closed auth OTP policy fetched from GET /api/auth/config
  const authPolicy = { requireEmailOtp: true, mailConfigured: true, loaded: false };
  const hasOtpForm = Boolean(document.getElementById('register-form') || document.getElementById('forgot-password-box'));

  function showMailConfigWarning(containerEl, warningId, text) {
    if (!containerEl) return;
    let box = document.getElementById(warningId);
    if (!text) {
      if (box) box.remove();
      return;
    }
    if (!box) {
      box = document.createElement('div');
      box.id = warningId;
      box.className = 'auth-mail-warning';
      box.setAttribute('role', 'alert');
      containerEl.prepend(box);
    }
    box.innerHTML = `<i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i><span>${text}</span>`;
  }

  function applyAuthPolicyToUI() {
    const regStepperEl = document.getElementById('reg-stepper');
    const regStep1El = document.getElementById('reg-step-1');
    const regSubmitEl = document.getElementById('register-submit-btn');
    const forgotStep1El = document.getElementById('forgot-step-1');

    if (authPolicy.requireEmailOtp === false) {
      if (regStepperEl) regStepperEl.hidden = true;
      if (regSubmitEl && !regSubmitEl.disabled) regSubmitEl.textContent = 'Tạo tài khoản';
      showMailConfigWarning(regStep1El, 'reg-mail-config-warning', '');
      showMailConfigWarning(forgotStep1El, 'forgot-mail-config-warning', '');
      return;
    }

    if (regStepperEl) regStepperEl.hidden = false;
    if (regSubmitEl && !regSubmitEl.disabled) regSubmitEl.textContent = 'Gửi mã xác minh qua Email';

    if (authPolicy.mailConfigured === false) {
      showMailConfigWarning(
        regStep1El,
        'reg-mail-config-warning',
        'Dịch vụ gửi email OTP trên máy chủ chưa được cấu hình đầy đủ (thiếu BREVO_API_KEY hoặc MAIL_FROM_EMAIL). Hệ thống đang bật xác minh OTP bắt buộc nên tạm thời không thể gửi mã đăng ký.'
      );
      showMailConfigWarning(
        forgotStep1El,
        'forgot-mail-config-warning',
        'Dịch vụ gửi email OTP trên máy chủ chưa được cấu hình đầy đủ. Tạm thời không thể gửi mã khôi phục mật khẩu.'
      );
    } else {
      showMailConfigWarning(regStep1El, 'reg-mail-config-warning', '');
      showMailConfigWarning(forgotStep1El, 'forgot-mail-config-warning', '');
    }
  }

  const authConfigPromise = hasOtpForm
    ? fetch('/api/auth/config', { credentials: 'same-origin' })
        .then(r => (r.ok ? r.json() : null))
        .then(data => {
          if (data && typeof data.requireEmailOtp === 'boolean') {
            authPolicy.requireEmailOtp = data.requireEmailOtp;
          }
          if (data && typeof data.mailConfigured === 'boolean') {
            authPolicy.mailConfigured = data.mailConfigured;
          }
          authPolicy.loaded = true;
          applyAuthPolicyToUI();
        })
        .catch(() => {
          authPolicy.requireEmailOtp = true;
          authPolicy.loaded = true;
        })
    : Promise.resolve();

  // Forgot password 3-step OTP flow (inside login.html):
  // Step 1: Email -> Step 2: Verify 6-digit OTP (returns single-use resetToken) -> Step 3: Set New Password
  const forgotBtn = document.getElementById('forgot-password-btn');
  const forgotBox = document.getElementById('forgot-password-box');
  const forgotCloseBtn = document.getElementById('forgot-close-btn');
  const forgotStep1 = document.getElementById('forgot-step-1');
  const forgotStep2 = document.getElementById('forgot-step-2');
  const forgotStep3 = document.getElementById('forgot-step-3');
  const forgotStepperItems = [
    document.getElementById('forgot-stepper-1'),
    document.getElementById('forgot-stepper-2'),
    document.getElementById('forgot-stepper-3')
  ];
  const forgotStepperLines = [
    document.getElementById('forgot-stepper-line-1'),
    document.getElementById('forgot-stepper-line-2')
  ];
  const forgotEmailInput = document.getElementById('forgot-email');
  const forgotEmailDisplay = document.getElementById('forgot-email-display');
  const forgotVerifiedEmailDisplay = document.getElementById('forgot-verified-email-display');
  const forgotSendOtpBtn = document.getElementById('forgot-send-otp-btn');
  const forgotOtpInput = document.getElementById('forgot-otp-code');
  const forgotOtpContainer = document.getElementById('forgot-otp-digits');
  const forgotOtpExpiryEl = document.getElementById('forgot-otp-expiry-timer');
  const forgotVerifyOtpBtn = document.getElementById('forgot-verify-otp-btn');
  const forgotNewPassInput = document.getElementById('forgot-new-password');
  const forgotConfirmPassInput = document.getElementById('forgot-confirm-password');
  const forgotResetBtn = document.getElementById('forgot-reset-btn');
  const forgotResendBtn = document.getElementById('forgot-resend-otp-btn');
  const forgotBackBtn = document.getElementById('forgot-back-step1-btn');
  const forgotBackFrom3Btn = document.getElementById('forgot-back-step1-from-3-btn');
  const forgotFeedback = document.getElementById('forgot-feedback');
  const forgotCountdown = createCountdown(forgotResendBtn, 'Gửi lại mã');
  const forgotExpiryTimer = createExpiryTimer(forgotOtpExpiryEl);
  let forgotTargetEmail = '';
  let forgotResetToken = '';

  const forgotOtpCtrl = initSegmentedOtpInput(forgotOtpContainer, forgotOtpInput, {
    onComplete: () => { forgotVerifyOtpBtn?.focus(); },
    onEnter: () => { void verifyForgotOtp(); }
  });

  function bindSimpleEyeToggle(btnId, inputEl) {
    const btn = document.getElementById(btnId);
    if (!btn || !inputEl) return;
    btn.addEventListener('click', () => {
      const isPass = inputEl.type === 'password';
      inputEl.type = isPass ? 'text' : 'password';
      btn.innerHTML = isPass
        ? '<i class="fa-regular fa-eye-slash" aria-hidden="true"></i>'
        : '<i class="fa-regular fa-eye" aria-hidden="true"></i>';
    });
  }
  bindSimpleEyeToggle('forgot-toggle-new-pass', forgotNewPassInput);
  bindSimpleEyeToggle('forgot-toggle-confirm-pass', forgotConfirmPassInput);

  function updateForgotStepper(step) {
    forgotStepperItems.forEach((item, idx) => {
      if (!item) return;
      const stepNum = idx + 1;
      const badge = item.querySelector(`[data-forgot-badge="${stepNum}"]`);
      item.classList.remove('is-active', 'is-completed');
      item.removeAttribute('aria-current');
      if (stepNum < step) {
        item.classList.add('is-completed');
        if (badge) badge.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i>';
      } else if (stepNum === step) {
        item.classList.add('is-active');
        item.setAttribute('aria-current', 'step');
        if (badge) badge.textContent = String(stepNum);
      } else if (badge) {
        badge.textContent = String(stepNum);
      }
    });
    forgotStepperLines.forEach((line, idx) => {
      if (!line) return;
      line.classList.toggle('is-completed', idx + 1 < step);
    });
  }

  function showForgotStep(step) {
    if (forgotStep1) forgotStep1.hidden = step !== 1;
    if (forgotStep2) forgotStep2.hidden = step !== 2;
    if (forgotStep3) forgotStep3.hidden = step !== 3;
    updateForgotStepper(step);
  }

  function resetForgotFlow({ focusEmail = true, closeBox = false, keepFeedback = false } = {}) {
    forgotTargetEmail = '';
    forgotResetToken = '';
    forgotCountdown.stop();
    forgotExpiryTimer.stop();
    forgotOtpCtrl.clear();
    if (forgotNewPassInput) forgotNewPassInput.value = '';
    if (forgotConfirmPassInput) forgotConfirmPassInput.value = '';
    showForgotStep(1);
    if (!keepFeedback) setStatusText(forgotFeedback, '');
    if (closeBox && forgotBox) forgotBox.hidden = true;
    else if (focusEmail) forgotEmailInput?.focus();
  }

  if (forgotBtn && forgotBox) {
    forgotBtn.addEventListener('click', () => {
      const opening = forgotBox.hidden;
      forgotBox.hidden = !opening;
      if (opening) {
        const loginEmailVal = document.getElementById('login-email')?.value?.trim() || '';
        setStatusText(forgotFeedback, '');
        if (!forgotTargetEmail) {
          if (forgotEmailInput && loginEmailVal) {
            forgotEmailInput.value = loginEmailVal;
          }
          showForgotStep(1);
          forgotEmailInput?.focus();
        }
      } else {
        resetForgotFlow({ focusEmail: false, closeBox: true });
      }
    });
  }

  if (forgotCloseBtn && forgotBox) {
    forgotCloseBtn.addEventListener('click', () => {
      resetForgotFlow({ focusEmail: false, closeBox: true });
    });
  }

  if (forgotBackBtn) {
    forgotBackBtn.addEventListener('click', () => resetForgotFlow({ focusEmail: true }));
  }
  if (forgotBackFrom3Btn) {
    forgotBackFrom3Btn.addEventListener('click', () => resetForgotFlow({ focusEmail: true }));
  }

  async function requestForgotOtp(emailVal, triggerBtn) {
    const clean = String(emailVal || '').trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) {
      setStatusText(forgotFeedback, 'Vui lòng nhập địa chỉ email hợp lệ.', true);
      forgotEmailInput?.focus();
      return;
    }
    if (triggerBtn) {
      triggerBtn.disabled = true;
      if (triggerBtn === forgotSendOtpBtn) {
        triggerBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Đang gửi mã xác minh...';
      }
    }
    setStatusText(forgotFeedback, 'Đang gửi mã xác minh 6 số tới email của bạn...');
    try {
      const res = await API.auth.sendForgotPasswordOtp(clean);
      forgotTargetEmail = clean;
      forgotResetToken = '';
      if (forgotEmailDisplay) forgotEmailDisplay.textContent = clean;
      showForgotStep(2);
      forgotOtpCtrl.clear();
      setStatusText(forgotFeedback, res.message || 'Mã xác minh đã được gửi. Vui lòng kiểm tra hộp thư.', false, true);
      forgotCountdown.start(res.resendCooldownSeconds || 60);
      forgotExpiryTimer.start(res.expiresInSeconds || 600);
      setTimeout(() => forgotOtpCtrl.focusFirst(), 60);
    } catch (err) {
      if (err.data?.retryAfterSeconds) {
        forgotCountdown.start(err.data.retryAfterSeconds);
      }
      setStatusText(forgotFeedback, err.message || 'Không thể gửi mã xác minh lúc này.', true);
      window.toast?.error?.(err.message || 'Không thể gửi mã xác minh');
    } finally {
      if (triggerBtn && triggerBtn === forgotSendOtpBtn) {
        triggerBtn.disabled = false;
        triggerBtn.textContent = 'Gửi mã xác minh';
      } else if (triggerBtn && triggerBtn !== forgotResendBtn) {
        triggerBtn.disabled = false;
      } else if (triggerBtn === forgotResendBtn && !forgotCountdown.isRunning()) {
        triggerBtn.disabled = false;
      }
    }
  }

  async function verifyForgotOtp() {
    const email = forgotTargetEmail || (forgotEmailInput?.value || '').trim().toLowerCase();
    const otpCode = forgotOtpCtrl.getValue();
    if (!/^\d{6}$/.test(otpCode)) {
      setStatusText(forgotFeedback, 'Vui lòng nhập đủ 6 chữ số mã OTP.', true);
      forgotOtpCtrl.triggerError();
      forgotOtpCtrl.focusFirstEmpty();
      return;
    }

    if (forgotVerifyOtpBtn) {
      forgotVerifyOtpBtn.disabled = true;
      forgotVerifyOtpBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Đang xác minh mã OTP...';
    }
    setStatusText(forgotFeedback, '');
    try {
      const res = await API.auth.verifyForgotPasswordOtp(email, otpCode);
      forgotTargetEmail = email;
      forgotResetToken = res.resetToken || '';
      forgotExpiryTimer.stop();
      forgotCountdown.stop();
      if (forgotVerifiedEmailDisplay) forgotVerifiedEmailDisplay.textContent = email;
      if (forgotNewPassInput) forgotNewPassInput.value = '';
      if (forgotConfirmPassInput) forgotConfirmPassInput.value = '';
      showForgotStep(3);
      setStatusText(forgotFeedback, res.message || 'Xác minh mã OTP thành công. Vui lòng tạo mật khẩu mới.', false, true);
      setTimeout(() => forgotNewPassInput?.focus(), 60);
    } catch (err) {
      forgotOtpCtrl.triggerError();
      setStatusText(forgotFeedback, err.message || 'Mã xác minh không chính xác.', true, false, {
        onClearAction: () => {
          forgotOtpCtrl.clear();
          setStatusText(forgotFeedback, '');
          forgotOtpCtrl.focusFirst();
        }
      });
      window.toast?.error?.(err.message || 'Xác minh mã OTP thất bại');
    } finally {
      if (forgotVerifyOtpBtn) {
        forgotVerifyOtpBtn.disabled = false;
        forgotVerifyOtpBtn.textContent = 'Xác minh mã OTP';
      }
    }
  }

  async function submitForgotReset() {
    const email = forgotTargetEmail || (forgotEmailInput?.value || '').trim().toLowerCase();
    const newPassword = forgotNewPassInput?.value || '';
    const confirmPassword = forgotConfirmPassInput?.value || '';

    if (!forgotResetToken) {
      setStatusText(forgotFeedback, 'Phiên xác minh OTP đã hết hạn hoặc chưa được xác thực. Vui lòng gửi lại mã mới.', true);
      resetForgotFlow({ focusEmail: true, keepFeedback: true });
      return;
    }

    const { hasLen, hasLower, hasUpper, hasSpecial } = evaluatePassword(newPassword);
    if (!hasLen || !hasLower || !hasUpper || !hasSpecial) {
      setStatusText(forgotFeedback, 'Mật khẩu mới cần tối thiểu 8 ký tự, có chữ hoa, chữ thường và ký tự đặc biệt.', true);
      forgotNewPassInput?.focus();
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatusText(forgotFeedback, 'Mật khẩu xác nhận không khớp! Vui lòng nhập lại.', true);
      forgotConfirmPassInput?.focus();
      return;
    }

    if (forgotResetBtn) {
      forgotResetBtn.disabled = true;
      forgotResetBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Đang đặt lại mật khẩu...';
    }
    setStatusText(forgotFeedback, '');
    try {
      const res = await API.auth.resetPasswordWithToken(email, forgotResetToken, newPassword, confirmPassword);
      window.toast?.success?.(res.message || 'Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới.');
      const loginEmailEl = document.getElementById('login-email');
      const loginPassEl = document.getElementById('login-password');
      if (loginEmailEl) loginEmailEl.value = email;
      if (loginPassEl) loginPassEl.value = '';
      resetForgotFlow({ focusEmail: false, closeBox: true });
      loginPassEl?.focus();
    } catch (err) {
      const errCode = err.data?.code || err.code;
      setStatusText(forgotFeedback, err.message || 'Đặt lại mật khẩu thất bại.', true);
      window.toast?.error?.(err.message || 'Đặt lại mật khẩu thất bại');
      if (errCode === 'RESET_TOKEN_EXPIRED' || errCode === 'RESET_TOKEN_INVALID') {
        resetForgotFlow({ focusEmail: true, keepFeedback: true });
      }
    } finally {
      if (forgotResetBtn) {
        forgotResetBtn.disabled = false;
        forgotResetBtn.textContent = 'Đặt lại mật khẩu';
      }
    }
  }

  if (forgotSendOtpBtn) {
    forgotSendOtpBtn.addEventListener('click', () => requestForgotOtp(forgotEmailInput?.value, forgotSendOtpBtn));
  }
  if (forgotEmailInput) {
    forgotEmailInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        void requestForgotOtp(forgotEmailInput.value, forgotSendOtpBtn);
      }
    });
  }
  if (forgotResendBtn) {
    forgotResendBtn.addEventListener('click', () => requestForgotOtp(forgotTargetEmail || forgotEmailInput?.value, forgotResendBtn));
  }
  if (forgotVerifyOtpBtn) {
    forgotVerifyOtpBtn.addEventListener('click', () => { void verifyForgotOtp(); });
  }
  if (forgotNewPassInput) {
    forgotNewPassInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        forgotConfirmPassInput?.focus();
      }
    });
  }
  if (forgotConfirmPassInput) {
    forgotConfirmPassInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        void submitForgotReset();
      }
    });
  }
  if (forgotResetBtn) {
    forgotResetBtn.addEventListener('click', () => { void submitForgotReset(); });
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

  // Register Form 2-Step Email OTP Flow
  const regForm = document.getElementById('register-form');
  const regStep1 = document.getElementById('reg-step-1');
  const regStep2 = document.getElementById('reg-step-2');
  const regStepper1 = document.getElementById('reg-stepper-1');
  const regStepper2 = document.getElementById('reg-stepper-2');
  const regStepperLine = document.getElementById('reg-stepper-line');
  const regOtpEmailDisplay = document.getElementById('reg-otp-email-display');
  const regOtpInput = document.getElementById('reg-otp-code');
  const regOtpContainer = document.getElementById('reg-otp-digits');
  const regOtpExpiryEl = document.getElementById('reg-otp-expiry-timer');
  const regOtpFeedback = document.getElementById('reg-otp-feedback');
  const regVerifyBtn = document.getElementById('reg-verify-btn');
  const regResendBtn = document.getElementById('reg-resend-otp-btn');
  const regEditInfoBtn = document.getElementById('reg-edit-info-btn');
  const regChangeEmailBtn = document.getElementById('reg-change-email-btn');
  const regCountdown = createCountdown(regResendBtn, 'Gửi lại mã');
  const regExpiryTimer = createExpiryTimer(regOtpExpiryEl);
  let pendingRegisterPayload = null;

  const regOtpCtrl = initSegmentedOtpInput(regOtpContainer, regOtpInput, {
    onEnter: () => { void verifyRegOtp(); }
  });

  function updateRegStepper(step) {
    if (!regStepper1 || !regStepper2) return;
    const badge1 = regStepper1.querySelector('[data-step-badge="1"]');
    const badge2 = regStepper2.querySelector('[data-step-badge="2"]');

    if (step === 2) {
      regStepper1.classList.remove('is-active');
      regStepper1.classList.add('is-completed');
      regStepper1.removeAttribute('aria-current');
      if (badge1) badge1.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i>';

      regStepperLine?.classList.add('is-completed');

      regStepper2.classList.add('is-active');
      regStepper2.classList.remove('is-completed');
      regStepper2.setAttribute('aria-current', 'step');
      if (badge2) badge2.textContent = '2';
    } else {
      regStepper1.classList.add('is-active');
      regStepper1.classList.remove('is-completed');
      regStepper1.setAttribute('aria-current', 'step');
      if (badge1) badge1.textContent = '1';

      regStepperLine?.classList.remove('is-completed');

      regStepper2.classList.remove('is-active', 'is-completed');
      regStepper2.removeAttribute('aria-current');
      if (badge2) badge2.textContent = '2';
    }
  }

  function showRegisterStep(step, { scroll = true } = {}) {
    if (regStep1) regStep1.hidden = step !== 1;
    if (regStep2) regStep2.hidden = step !== 2;
    updateRegStepper(step);
    if (scroll && regForm && typeof regForm.scrollIntoView === 'function') {
      regForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function returnToStep1ForEdit() {
    regExpiryTimer.stop();
    showRegisterStep(1);
    regOtpCtrl.clear();
    setStatusText(regOtpFeedback, '');
    document.getElementById('reg-email')?.focus();
  }

  async function sendRegOtp(payload, triggerBtn) {
    if (triggerBtn) {
      triggerBtn.disabled = true;
      if (triggerBtn.id === 'register-submit-btn') {
        triggerBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Đang gửi mã xác minh...';
      }
    }
    setStatusText(regOtpFeedback, 'Đang gửi mã xác minh 6 số tới email của bạn...');
    try {
      const res = await API.auth.sendRegisterOtp(payload.name, payload.email, payload.password, payload.confirmPassword);
      pendingRegisterPayload = payload;
      if (regOtpEmailDisplay) regOtpEmailDisplay.textContent = payload.email;
      regOtpCtrl.clear();
      showRegisterStep(2);
      setStatusText(regOtpFeedback, res.message || 'Mã xác minh 6 số đã được gửi tới email của bạn.', false, true);
      window.toast?.success?.(res.message || 'Đã gửi mã xác minh tới email của bạn!');
      regCountdown.start(res.resendCooldownSeconds || 60);
      regExpiryTimer.start(res.expiresInSeconds || 300);
      setTimeout(() => regOtpCtrl.focusFirst(), 60);
    } catch (err) {
      if (err.data?.retryAfterSeconds) {
        regCountdown.start(err.data.retryAfterSeconds);
      }
      setStatusText(regOtpFeedback, err.message || 'Không thể gửi mã xác minh lúc này.', true);
      window.toast?.error?.(err.message || 'Lỗi khi gửi mã xác minh');
    } finally {
      if (triggerBtn && triggerBtn.id === 'register-submit-btn') {
        triggerBtn.disabled = false;
        triggerBtn.textContent = 'Gửi mã xác minh qua Email';
      } else if (triggerBtn === regResendBtn && !regCountdown.isRunning()) {
        triggerBtn.disabled = false;
      }
    }
  }

  async function verifyRegOtp() {
    if (!pendingRegisterPayload) {
      showRegisterStep(1);
      return;
    }
    const otpCode = regOtpCtrl.getValue();
    if (!/^\d{6}$/.test(otpCode)) {
      setStatusText(regOtpFeedback, 'Vui lòng nhập đủ 6 chữ số mã OTP.', true);
      regOtpCtrl.triggerError();
      regOtpCtrl.focusFirstEmpty();
      return;
    }

    if (regVerifyBtn) {
      regVerifyBtn.disabled = true;
      regVerifyBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Đang xác minh &amp; tạo tài khoản...';
    }
    setStatusText(regOtpFeedback, '');

    try {
      await API.auth.verifyRegisterOtp(
        pendingRegisterPayload.name,
        pendingRegisterPayload.email,
        pendingRegisterPayload.password,
        pendingRegisterPayload.confirmPassword,
        otpCode
      );
      regCountdown.stop();
      regExpiryTimer.stop();
      window.toast?.success?.('Xác minh email & đăng ký tài khoản thành công! Đang chuyển hướng...');
      setTimeout(() => {
        window.location.href = redirect || '/my-trips.html';
      }, 600);
    } catch (err) {
      regOtpCtrl.triggerError();
      setStatusText(regOtpFeedback, err.message || 'Xác minh mã OTP thất bại.', true, false, {
        onClearAction: () => {
          regOtpCtrl.clear();
          setStatusText(regOtpFeedback, '');
          regOtpCtrl.focusFirst();
        }
      });
      window.toast?.error?.(err.message || 'Xác minh mã OTP thất bại');
      if (regVerifyBtn) {
        regVerifyBtn.disabled = false;
        regVerifyBtn.textContent = 'Xác minh & Tạo tài khoản';
      }
    }
  }

  if (regForm) {
    regForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (regStep2 && !regStep2.hidden) {
        await verifyRegOtp();
        return;
      }

      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim().toLowerCase();
      const password = document.getElementById('reg-password').value;
      const confirmPassword = document.getElementById('reg-confirm-password') ? document.getElementById('reg-confirm-password').value : '';
      const termsChecked = document.getElementById('reg-terms') ? document.getElementById('reg-terms').checked : true;
      const submitBtn = document.getElementById('register-submit-btn');

      if (!name || !email || !password) {
        window.toast.error('Vui lòng điền đầy đủ các thông tin bắt buộc');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        window.toast.error('Địa chỉ email không hợp lệ');
        document.getElementById('reg-email')?.focus();
        return;
      }
      if (password !== confirmPassword) {
        window.toast.error('Mật khẩu xác nhận không khớp! Vui lòng nhập lại.');
        if (regConfirmInput) {
          regConfirmInput.focus();
          regConfirmInput.select();
        }
        return;
      }
      const { hasLen, hasLower, hasUpper, hasSpecial } = evaluatePassword(password);
      if (!hasLen || !hasLower || !hasUpper || !hasSpecial) {
        window.toast.error('Mật khẩu chưa đạt yêu cầu! Cần tối thiểu 8 ký tự, có chữ hoa, chữ thường và ký tự đặc biệt.');
        if (regPassInput) regPassInput.focus();
        return;
      }
      if (!termsChecked) {
        window.toast.error('Vui lòng đồng ý với Điều khoản dịch vụ và Chính sách bảo mật.');
        return;
      }

      await authConfigPromise;
      if (authPolicy.requireEmailOtp === false) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Đang tạo tài khoản...';
        try {
          await API.auth.register(name, email, password, confirmPassword);
          window.toast.success('Đăng ký tài khoản thành công! Đang chuyển hướng...');
          setTimeout(() => {
            window.location.href = redirect || '/my-trips.html';
          }, 400);
        } catch (err) {
          window.toast.error(err.message || 'Lỗi khi đăng ký tài khoản');
          submitBtn.disabled = false;
          submitBtn.textContent = 'Tạo tài khoản';
        }
        return;
      }

      if (authPolicy.mailConfigured === false) {
        applyAuthPolicyToUI();
        window.toast.error('Dịch vụ gửi email OTP chưa được cấu hình trên máy chủ. Không thể bỏ qua bước xác minh OTP.');
        return;
      }

      await sendRegOtp({ name, email, password, confirmPassword }, submitBtn);
    });
  }

  if (regVerifyBtn) {
    regVerifyBtn.addEventListener('click', () => { void verifyRegOtp(); });
  }
  if (regResendBtn) {
    regResendBtn.addEventListener('click', () => {
      if (pendingRegisterPayload) void sendRegOtp(pendingRegisterPayload, regResendBtn);
    });
  }
  if (regEditInfoBtn) {
    regEditInfoBtn.addEventListener('click', returnToStep1ForEdit);
  }
  if (regChangeEmailBtn) {
    regChangeEmailBtn.addEventListener('click', returnToStep1ForEdit);
  }
});
