/**
 * AI TravelMate - Profile & Account Settings Logic
 */

document.addEventListener('DOMContentLoaded', async () => {
  const currentUser = API.auth.getCurrentUser();
  if (!currentUser) {
    window.location.href = '/login.html';
    return;
  }

  // ── 1. RENDER THÔNG TIN TÀI KHOẢN ──────────────────────────
  const profAvatar = document.getElementById('prof-avatar-badge');
  const profDisplayName = document.getElementById('prof-display-name');
  const profRoleBadge = document.getElementById('prof-role-badge');
  const profDisplayEmail = document.getElementById('prof-display-email');
  const profNameInput = document.getElementById('prof-name');
  const profEmailInput = document.getElementById('prof-email');
  const profBioInput = document.getElementById('prof-bio');
  const adminBadgeNotice = document.getElementById('admin-badge-notice');
  const menuAdminLink = document.getElementById('menu-admin-link');

  const isAdmin = currentUser.role === 'admin';

  if (profAvatar) profAvatar.textContent = (currentUser.name || 'U')[0].toUpperCase();
  if (profDisplayName) profDisplayName.textContent = currentUser.name || 'Người dùng';
  if (profDisplayEmail) profDisplayEmail.textContent = currentUser.email || '';
  if (profNameInput) profNameInput.value = currentUser.name || '';
  if (profEmailInput) profEmailInput.value = currentUser.email || '';
  if (profBioInput) profBioInput.value = currentUser.bio || '';

  if (profRoleBadge) {
    if (isAdmin) {
      profRoleBadge.className = 'profile-header-badge badge-admin';
      profRoleBadge.innerHTML = '👑 Quản trị viên (Admin)';
      if (adminBadgeNotice) adminBadgeNotice.style.display = 'block';
      if (menuAdminLink) menuAdminLink.style.display = 'block';
    } else {
      profRoleBadge.className = 'profile-header-badge badge-user';
      profRoleBadge.innerHTML = '👤 Người dùng (User)';
      if (adminBadgeNotice) adminBadgeNotice.style.display = 'none';
      if (menuAdminLink) menuAdminLink.style.display = 'none';
    }
  }

  // ── 2. CẬP NHẬT THÔNG TIN HỒ SƠ ────────────────────────────
  const profileForm = document.getElementById('profile-info-form');
  if (profileForm) {
    profileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = profNameInput.value.trim();
      const bio = profBioInput.value.trim();
      const saveBtn = document.getElementById('btn-save-profile');

      if (!name) {
        window.toast.error('Họ và tên không được để trống');
        return;
      }

      saveBtn.disabled = true;
      saveBtn.textContent = 'Đang lưu...';

      try {
        await API.request('/auth/profile', {
          method: 'PUT',
          body: JSON.stringify({ name, bio })
        });
        
        currentUser.name = name;
        currentUser.bio = bio;
        localStorage.setItem('travelmate_user', JSON.stringify(currentUser));

        if (profDisplayName) profDisplayName.textContent = name;
        if (profAvatar) profAvatar.textContent = name[0].toUpperCase();

        window.toast.success('Đã cập nhật thông tin hồ sơ thành công!');
      } catch (err) {
        window.toast.error(err.message || 'Lỗi khi cập nhật hồ sơ');
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Lưu thông tin hồ sơ';
      }
    });
  }

  // ── 3. ĐỔI MẬT KHẨU VỚI THANH ĐO ĐỘ MẠNH ──────────────────
  const currentPassInput = document.getElementById('current-password');
  const newPassInput = document.getElementById('new-password');
  const confirmNewPassInput = document.getElementById('confirm-new-password');
  const cpStrengthBar = document.getElementById('cp-strength-bar');
  const cpStrengthLabel = document.getElementById('cp-strength-label');
  const cpCritLen = document.getElementById('cp-crit-len');
  const cpCritLower = document.getElementById('cp-crit-lower');
  const cpCritUpper = document.getElementById('cp-crit-upper');
  const cpCritSpecial = document.getElementById('cp-crit-special');
  const cpMatchMsg = document.getElementById('cp-match-msg');

  // Toggle visibility buttons
  const setupToggle = (btnId, inputEl) => {
    const btn = document.getElementById(btnId);
    if (btn && inputEl) {
      btn.addEventListener('click', () => {
        const isPass = inputEl.type === 'password';
        inputEl.type = isPass ? 'text' : 'password';
        btn.textContent = isPass ? '🙈' : '👁️';
      });
    }
  };
  setupToggle('toggle-current-pass-btn', currentPassInput);
  setupToggle('toggle-new-pass-btn', newPassInput);
  setupToggle('toggle-confirm-pass-btn', confirmNewPassInput);

  function evaluateNewPassword(pass) {
    const hasLen = pass.length >= 8;
    const hasLower = /[a-z]/.test(pass);
    const hasUpper = /[A-Z]/.test(pass);
    const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(pass);

    let score = 0;
    if (hasLen) score += 25;
    if (hasLower) score += 25;
    if (hasUpper) score += 25;
    if (hasSpecial) score += 25;

    return { hasLen, hasLower, hasUpper, hasSpecial, score };
  }

  function updateChangePassStrength() {
    if (!newPassInput || !cpStrengthBar) return;
    const pass = newPassInput.value;
    if (!pass) {
      cpStrengthBar.style.width = '0%';
      cpStrengthBar.style.background = '#ef4444';
      cpStrengthLabel.textContent = 'Chưa nhập';
      cpStrengthLabel.style.color = '#ef4444';
      if (cpCritLen) cpCritLen.innerHTML = '❌ Ít nhất 8 ký tự';
      if (cpCritLower) cpCritLower.innerHTML = '❌ Có chữ thường (a-z)';
      if (cpCritUpper) cpCritUpper.innerHTML = '❌ Có chữ hoa (A-Z)';
      if (cpCritSpecial) cpCritSpecial.innerHTML = '❌ Có ký tự đặc biệt (!@#$)';
      return;
    }

    const { hasLen, hasLower, hasUpper, hasSpecial, score } = evaluateNewPassword(pass);

    if (cpCritLen) cpCritLen.innerHTML = hasLen ? '✅ Ít nhất 8 ký tự' : '❌ Ít nhất 8 ký tự';
    if (cpCritLower) cpCritLower.innerHTML = hasLower ? '✅ Có chữ thường (a-z)' : '❌ Có chữ thường (a-z)';
    if (cpCritUpper) cpCritUpper.innerHTML = hasUpper ? '✅ Có chữ hoa (A-Z)' : '❌ Có chữ hoa (A-Z)';
    if (cpCritSpecial) cpCritSpecial.innerHTML = hasSpecial ? '✅ Có ký tự đặc biệt (!@#$)' : '❌ Có ký tự đặc biệt (!@#$)';

    cpStrengthBar.style.width = `${score}%`;

    if (score < 50) {
      cpStrengthBar.style.background = '#ef4444';
      cpStrengthLabel.textContent = 'Yếu';
      cpStrengthLabel.style.color = '#ef4444';
    } else if (score < 75) {
      cpStrengthBar.style.background = '#f97316';
      cpStrengthLabel.textContent = 'Trung bình';
      cpStrengthLabel.style.color = '#f97316';
    } else if (score < 100) {
      cpStrengthBar.style.background = '#eab308';
      cpStrengthLabel.textContent = 'Khá';
      cpStrengthLabel.style.color = '#ca8a04';
    } else {
      cpStrengthBar.style.background = '#10b981';
      cpStrengthLabel.textContent = 'Mạnh & An toàn';
      cpStrengthLabel.style.color = '#10b981';
    }

    checkChangePassMatch();
  }

  function checkChangePassMatch() {
    if (!confirmNewPassInput || !cpMatchMsg) return;
    const pass = newPassInput ? newPassInput.value : '';
    const confirm = confirmNewPassInput.value;

    if (!confirm) {
      cpMatchMsg.style.display = 'none';
      return;
    }

    cpMatchMsg.style.display = 'block';
    if (pass === confirm) {
      cpMatchMsg.textContent = '✓ Mật khẩu xác nhận trùng khớp!';
      cpMatchMsg.style.color = '#16a34a';
    } else {
      cpMatchMsg.textContent = '✗ Mật khẩu xác nhận không khớp!';
      cpMatchMsg.style.color = '#dc2626';
    }
  }

  if (newPassInput) newPassInput.addEventListener('input', updateChangePassStrength);
  if (confirmNewPassInput) confirmNewPassInput.addEventListener('input', checkChangePassMatch);

  // Submit Change Password
  const changePassForm = document.getElementById('change-password-form');
  if (changePassForm) {
    changePassForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const currentPassword = currentPassInput.value;
      const newPassword = newPassInput.value;
      const confirmPassword = confirmNewPassInput.value;
      const btn = document.getElementById('btn-submit-change-pass');

      if (!currentPassword || !newPassword) {
        window.toast.error('Vui lòng nhập mật khẩu hiện tại và mật khẩu mới');
        return;
      }

      if (newPassword !== confirmPassword) {
        window.toast.error('Mật khẩu xác nhận không khớp!');
        confirmNewPassInput.focus();
        return;
      }

      const { hasLen, hasLower, hasUpper, hasSpecial } = evaluateNewPassword(newPassword);
      if (!hasLen || !hasLower || !hasUpper || !hasSpecial) {
        window.toast.error('Mật khẩu mới chưa đạt yêu cầu bảo mật (tối thiểu 8 ký tự, có chữ hoa, thường và ký tự đặc biệt).');
        newPassInput.focus();
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Đang cập nhật...';

      try {
        const res = await API.auth.changePassword(currentPassword, newPassword, confirmPassword);
        window.toast.success(res.message || 'Đổi mật khẩu thành công!');
        changePassForm.reset();
        updateChangePassStrength();
      } catch (err) {
        window.toast.error(err.message || 'Lỗi khi đổi mật khẩu');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Cập nhật mật khẩu mới';
      }
    });
  }

  // ── 4. XÓA TÀI KHOẢN (VÙNG NGUY HIỂM) ──────────────────────
  const modalDelete = document.getElementById('modal-delete-account');
  const btnOpenDelete = document.getElementById('btn-open-delete-modal');
  const btnCancelDelete = document.getElementById('btn-cancel-delete');
  const deletePassInput = document.getElementById('delete-confirm-password');
  const formDelete = document.getElementById('form-confirm-delete');
  const soleAdminBox = document.getElementById('sole-admin-warning-box');
  const transferSelect = document.getElementById('transfer-admin-select');

  let isSoleAdminUser = false;

  if (btnOpenDelete && modalDelete) {
    btnOpenDelete.addEventListener('click', async () => {
      deletePassInput.value = '';
      modalDelete.classList.add('active');

      // Kiểm tra xem có phải là Admin duy nhất không
      if (isAdmin) {
        try {
          const check = await API.auth.checkSoleAdmin();
          if (check.isSoleAdmin) {
            isSoleAdminUser = true;
            soleAdminBox.style.display = 'block';
            
            // Render danh sách user để chuyển quyền
            const candidates = check.candidateUsers || [];
            if (candidates.length === 0) {
              transferSelect.innerHTML = '<option value="">⚠️ Không có Người dùng nào khả dụng để chuyển quyền!</option>';
            } else {
              transferSelect.innerHTML = '<option value="">-- Vui lòng chọn Người dùng nhận quyền Admin --</option>' +
                candidates.map(u => `<option value="${u.id}">${u.name} (${u.email})</option>`).join('');
            }
          } else {
            isSoleAdminUser = false;
            soleAdminBox.style.display = 'none';
          }
        } catch (err) {
          console.warn('Sole admin check error:', err);
        }
      } else {
        isSoleAdminUser = false;
        soleAdminBox.style.display = 'none';
      }
    });
  }

  if (btnCancelDelete && modalDelete) {
    btnCancelDelete.addEventListener('click', () => {
      modalDelete.classList.remove('active');
    });
  }

  if (formDelete) {
    formDelete.addEventListener('submit', async (e) => {
      e.preventDefault();
      const password = deletePassInput.value;
      let transferToUserId = null;

      if (!password) {
        window.toast.error('Vui lòng nhập mật khẩu xác nhận');
        return;
      }

      if (isSoleAdminUser) {
        transferToUserId = transferSelect.value ? parseInt(transferSelect.value) : null;
        if (!transferToUserId) {
          window.toast.error('Bạn là Quản trị viên duy nhất. Vui lòng chọn một Người dùng để chuyển quyền trước khi xóa tài khoản!');
          transferSelect.focus();
          return;
        }
      }

      const submitBtn = document.getElementById('btn-confirm-delete-submit');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang xử lý xóa...';

      try {
        const res = await API.auth.deleteAccount(password, transferToUserId);
        window.toast.success(res.message || 'Đã xóa tài khoản thành công!');
        localStorage.removeItem('travelmate_user');
        setTimeout(() => {
          window.location.href = '/login.html';
        }, 1200);
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Tôi hiểu và muốn xóa tài khoản';
        window.toast.error(err.message || 'Không thể xóa tài khoản');
      }
    });
  }
});
