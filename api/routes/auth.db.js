'use strict';
/**
 * API Route: Auth (Database-backed & Session-secured)
 * Replaces hardcoded demo bypasses and tokens with true server-side sessions.
 */

const { closeAccount } = require('../../backend/services/community.service');
const express = require('express');
const router = express.Router();
const authService = require('../../backend/services/auth.service');
const otpService = require('../../backend/services/email-otp.service');
const mailerService = require('../../backend/services/mailer.service');
const {
  extractToken,
  requireAuth,
  requireAdmin,
  rateLimitLogin,
  preventMassAssignment
} = require('../../backend/middleware/auth.middleware');
const asyncHandler = require('./async-handler');
const { getDb } = require('../../database/db');

function maskEmail(email) {
  const clean = otpService.normalizeEmail(email);
  const at = clean.indexOf('@');
  if (at <= 0) return '***';
  const local = clean.slice(0, at);
  const domain = clean.slice(at);
  return `${local[0]}***${domain}`;
}

async function findUserByNormalizedEmail(db, cleanEmail, columns = 'id, name, email, role, is_active, deleted_at') {
  const direct = await db.get(`SELECT ${columns} FROM users WHERE LOWER(TRIM(email)) = ?`, cleanEmail);
  if (direct) return direct;
  // Fallback for legacy rows containing zero-width/NBSP characters
  const rows = await db.all(`SELECT ${columns} FROM users`);
  return rows.find(u => otpService.normalizeEmail(u.email) === cleanEmail) || null;
}

function isEmailOtpRequired() {
  const raw = String(process.env.AUTH_REQUIRE_EMAIL_OTP || '').trim().toLowerCase();
  if (raw === 'false') return false;
  return true;
}

function getClientIp(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return (fwd || req.ip || req.connection?.remoteAddress || '').slice(0, 45);
}

function setSessionCookie(res, token) {
  res.cookie('traveltrip_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

function handlePortalLogin(portal) {
  return async (req, res) => {
    try {
      const { email, password } = req.body || {};
      const userAgent = req.headers['user-agent'] || '';
      const ip = req.ip || req.connection?.remoteAddress || '';

      const result = portal === 'admin'
        ? await authService.loginAdmin(email, password, userAgent, ip)
        : await authService.loginUser(email, password, userAgent, ip);

      // Set HttpOnly session cookie ONLY after portal & role verification succeeds
      res.cookie('traveltrip_session', result.user.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000
      });

      const db = getDb();
      const rawUser = await db.get('SELECT * FROM users WHERE id = ?', result.user.id);
      const interests = (() => { try { return JSON.parse(rawUser.interests || '[]'); } catch { return []; } })();

      return res.json({
        success: true,
        user: {
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
          avatar: result.user.avatar || result.user.name[0].toUpperCase(),
          role: result.user.role,
          authPortal: result.user.authPortal,
          bio: result.user.bio,
          preferences: {
            travelStyle: rawUser.travel_style,
            pace: rawUser.pace,
            budgetRange: rawUser.budget_range,
            interests,
          },
          token: result.user.token
        }
      });
    } catch (err) {
      const status = err.statusCode || (err.message.includes('không chính xác') || err.message.includes('bị khóa') ? 401 : 400);
      return res.status(status).json({
        success: false,
        code: err.code || undefined,
        adminLoginUrl: err.adminLoginUrl || undefined,
        isLocked: err.isLocked || false,
        error: err.message
      });
    }
  };
}

// ── GET /api/auth/config (Public Auth Policy Flags) ─────────
router.get('/config', (req, res) => {
  return res.json({
    success: true,
    requireEmailOtp: isEmailOtpRequired(),
    mailConfigured: mailerService.isMailConfigured()
  });
});

// ── POST /api/auth/login & /api/auth/user/login (User Portal ONLY) ──
router.post('/login', rateLimitLogin, handlePortalLogin('user'));
router.post('/user/login', rateLimitLogin, handlePortalLogin('user'));

// ── POST /api/auth/admin/login (Admin Portal ONLY) ──────────────────
router.post('/admin/login', rateLimitLogin, handlePortalLogin('admin'));

// ── POST /api/auth/register/send-otp ────────────────────────
router.post('/register/send-otp', async (req, res) => {
  let issued = null;
  try {
    const { name, email, password, confirmPassword } = req.body || {};
    const cleanName = String(name || '').trim();
    const cleanEmail = otpService.normalizeEmail(email);

    if (!cleanName || !cleanEmail || !password) {
      return res.status(400).json({ success: false, error: 'Vui lòng điền đầy đủ họ tên, email và mật khẩu.' });
    }
    if (!otpService.isValidEmailFormat(cleanEmail)) {
      return res.status(400).json({ success: false, error: 'Địa chỉ email không hợp lệ.' });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ success: false, error: 'Mật khẩu xác nhận không khớp! Vui lòng nhập lại.' });
    }
    const strength = authService.validatePasswordStrength(password);
    if (!strength.valid) {
      return res.status(400).json({ success: false, error: strength.message });
    }

    const db = getDb();
    const existing = await findUserByNormalizedEmail(db, cleanEmail, 'id, email');
    if (existing) {
      return res.status(409).json({ success: false, error: 'Email này đã được đăng ký trên hệ thống' });
    }

    if (!mailerService.isMailConfigured()) {
      return res.status(503).json({
        success: false,
        code: 'MAIL_NOT_CONFIGURED',
        error: 'Dịch vụ gửi email xác minh chưa được cấu hình đầy đủ trên máy chủ. Vui lòng liên hệ quản trị viên.'
      });
    }

    const ip = getClientIp(req);
    issued = await otpService.issueOtp({ email: cleanEmail, purpose: 'register', ipAddress: ip });
    await mailerService.sendRegisterOtpEmail({
      toEmail: cleanEmail,
      toName: cleanName,
      otpCode: issued.code,
      ttlMinutes: issued.ttlMinutes
    });

    return res.status(200).json({
      success: true,
      message: 'Mã xác minh 6 số đã được gửi tới email của bạn.',
      expiresInSeconds: issued.expiresInSeconds,
      resendCooldownSeconds: issued.resendCooldownSeconds
    });
  } catch (err) {
    if (issued?.id) {
      await otpService.rollbackIssuedOtp(issued.id);
    }
    const status = err.statusCode || (err.message?.includes('đã được đăng ký') ? 409 : 400);
    return res.status(status).json({
      success: false,
      code: err.code || undefined,
      retryAfterSeconds: err.retryAfterSeconds || undefined,
      error: err.message || 'Không thể gửi mã xác minh lúc này.'
    });
  }
});

// ── POST /api/auth/register/verify ──────────────────────────
router.post('/register/verify', preventMassAssignment(), async (req, res) => {
  try {
    const { name, email, password, confirmPassword, otpCode } = req.body || {};
    const cleanName = String(name || '').trim();
    const cleanEmail = otpService.normalizeEmail(email);

    if (!cleanName || !cleanEmail || !password) {
      return res.status(400).json({ success: false, error: 'Vui lòng điền đầy đủ thông tin đăng ký.' });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ success: false, error: 'Mật khẩu xác nhận không khớp! Vui lòng nhập lại.' });
    }
    if (!otpCode || !String(otpCode).trim()) {
      return res.status(400).json({ success: false, code: 'OTP_REQUIRED', error: 'Vui lòng nhập mã xác minh 6 chữ số.' });
    }

    const strength = authService.validatePasswordStrength(password);
    if (!strength.valid) {
      return res.status(400).json({ success: false, error: strength.message });
    }

    const db = getDb();
    const existing = await db.get('SELECT id FROM users WHERE LOWER(TRIM(email)) = ?', cleanEmail);
    if (existing) {
      return res.status(409).json({ success: false, error: 'Email này đã được đăng ký trên hệ thống' });
    }

    // Verify OTP outside transaction so failed-attempt increments are ALWAYS persisted
    const otpRow = await otpService.verifyOtpBeforeConsume({ email: cleanEmail, purpose: 'register', code: otpCode });

    const newUser = await db.transaction(async () => {
      await otpService.markOtpUsedAtomic(otpRow.id);
      return await authService.registerUser(cleanName, cleanEmail, password, { emailVerified: true });
    })();

    const userAgent = req.headers['user-agent'] || '';
    const ip = getClientIp(req);
    const session = await authService.createSession(newUser.id, userAgent, ip, 'user');
    setSessionCookie(res, session.token);

    return res.status(201).json({
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        avatar: newUser.name[0].toUpperCase(),
        role: 'user',
        emailVerified: true,
        token: session.token
      }
    });
  } catch (err) {
    const status = err.statusCode || (err.message?.includes('đã được đăng ký') ? 409 : 400);
    return res.status(status).json({
      success: false,
      code: err.code || undefined,
      attemptsRemaining: err.attemptsRemaining,
      error: err.message
    });
  }
});

// ── POST /api/auth/register ─────────────────────────────────
router.post('/register', preventMassAssignment(), async (req, res) => {
  try {
    const { name, email, password, confirmPassword, otpCode } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Vui lòng điền đầy đủ thông tin' });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ success: false, error: 'Mật khẩu xác nhận không khớp! Vui lòng nhập lại.' });
    }

    let newUser;
    if (isEmailOtpRequired()) {
      if (!otpCode || !String(otpCode).trim()) {
        return res.status(400).json({
          success: false,
          code: 'OTP_REQUIRED',
          error: 'Vui lòng xác minh địa chỉ email bằng mã OTP 6 chữ số trước khi tạo tài khoản.'
        });
      }
      const cleanEmail = otpService.normalizeEmail(email);
      const otpRow = await otpService.verifyOtpBeforeConsume({ email: cleanEmail, purpose: 'register', code: otpCode });
      const db = getDb();
      newUser = await db.transaction(async () => {
        await otpService.markOtpUsedAtomic(otpRow.id);
        return await authService.registerUser(name, cleanEmail, password, { emailVerified: true });
      })();
    } else {
      newUser = await authService.registerUser(name, email, password, { emailVerified: false });
    }

    // Create session automatically after successful registration
    const userAgent = req.headers['user-agent'] || '';
    const ip = getClientIp(req);
    const session = await authService.createSession(newUser.id, userAgent, ip, 'user');
    setSessionCookie(res, session.token);

    return res.status(201).json({
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        avatar: newUser.name[0].toUpperCase(),
        role: 'user', // Always user, client role attempts ignored
        emailVerified: Boolean(newUser.email_verified),
        token: session.token
      }
    });
  } catch (err) {
    const status = err.statusCode || (err.message?.includes('đã được đăng ký') ? 409 : 400);
    return res.status(status).json({
      success: false,
      code: err.code || undefined,
      attemptsRemaining: err.attemptsRemaining,
      error: err.message
    });
  }
});

// ── POST /api/auth/forgot-password/send-otp ─────────────────
router.post('/forgot-password/send-otp', async (req, res) => {
  let issued = null;
  try {
    const cleanEmail = otpService.normalizeEmail(req.body?.email);
    if (!otpService.isValidEmailFormat(cleanEmail)) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập địa chỉ email hợp lệ.' });
    }

    const db = getDb();
    const ip = getClientIp(req);
    const user = await findUserByNormalizedEmail(db, cleanEmail);

    if (!user) {
      console.info(`[Auth/ForgotOTP] skipped reason=user_not_found email=${maskEmail(cleanEmail)} db=${db.isTurso ? 'Turso' : 'SQLite Local'}`);
      return res.status(404).json({
        success: false,
        code: 'EMAIL_NOT_FOUND',
        error: 'Email này chưa được đăng ký tài khoản trên Travel Trip. Vui lòng kiểm tra lại hoặc tạo tài khoản mới.'
      });
    }

    if (user.deleted_at) {
      console.info(`[Auth/ForgotOTP] skipped reason=account_deleted email=${maskEmail(cleanEmail)}`);
      return res.status(403).json({
        success: false,
        code: 'ACCOUNT_DELETED',
        error: 'Tài khoản gắn với email này đã bị xóa/đóng. Vui lòng liên hệ quản trị viên nếu cần hỗ trợ.'
      });
    }

    if (user.role !== 'user') {
      console.info(`[Auth/ForgotOTP] skipped reason=admin_role_blocked email=${maskEmail(cleanEmail)}`);
      return res.status(403).json({
        success: false,
        code: 'ADMIN_RESET_FORBIDDEN',
        error: 'Tài khoản quản trị viên không thể khôi phục mật khẩu qua cổng người dùng.'
      });
    }

    if (Number(user.is_active) === 0) {
      console.info(`[Auth/ForgotOTP] skipped reason=account_inactive email=${maskEmail(cleanEmail)}`);
      return res.status(403).json({
        success: false,
        code: 'ACCOUNT_LOCKED',
        error: 'Tài khoản này đang bị khóa. Vui lòng liên hệ quản trị viên để được hỗ trợ.'
      });
    }

    if (!mailerService.isMailConfigured()) {
      return res.status(503).json({
        success: false,
        code: 'MAIL_NOT_CONFIGURED',
        error: 'Dịch vụ gửi email xác minh chưa được cấu hình đầy đủ trên máy chủ. Vui lòng liên hệ quản trị viên.'
      });
    }

    issued = await otpService.issueOtp({ email: cleanEmail, purpose: 'reset_password', ipAddress: ip });
    const mailRes = await mailerService.sendPasswordResetOtpEmail({
      toEmail: cleanEmail,
      toName: user.name,
      otpCode: issued.code,
      ttlMinutes: issued.ttlMinutes
    });
    console.info(
      `[Auth/ForgotOTP] sent email=${maskEmail(cleanEmail)} transport=${mailRes?.transport || 'unknown'} messageId=${mailRes?.messageId || 'n/a'}`
    );

    return res.status(200).json({
      success: true,
      message: 'Mã xác minh 6 số đã được gửi tới email của bạn.',
      expiresInSeconds: issued.expiresInSeconds,
      resendCooldownSeconds: issued.resendCooldownSeconds
    });
  } catch (err) {
    if (issued?.id) {
      await otpService.rollbackIssuedOtp(issued.id);
    }
    const status = err.statusCode || 400;
    return res.status(status).json({
      success: false,
      code: err.code || undefined,
      retryAfterSeconds: err.retryAfterSeconds || undefined,
      error: err.message || 'Không thể xử lý yêu cầu đặt lại mật khẩu lúc này.'
    });
  }
});

// ── POST /api/auth/forgot-password/verify-otp ───────────────
router.post('/forgot-password/verify-otp', async (req, res) => {
  try {
    const { email, otpCode } = req.body || {};
    const cleanEmail = otpService.normalizeEmail(email);

    if (!otpService.isValidEmailFormat(cleanEmail)) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập địa chỉ email hợp lệ.' });
    }
    if (!otpCode || !String(otpCode).trim()) {
      return res.status(400).json({ success: false, code: 'OTP_REQUIRED', error: 'Vui lòng nhập mã xác minh 6 chữ số.' });
    }

    const db = getDb();
    const user = await findUserByNormalizedEmail(db, cleanEmail, 'id, email, role, is_active, deleted_at');

    if (!user) {
      return res.status(404).json({
        success: false,
        code: 'EMAIL_NOT_FOUND',
        error: 'Email này chưa được đăng ký tài khoản trên Travel Trip.'
      });
    }
    if (user.deleted_at) {
      return res.status(403).json({
        success: false,
        code: 'ACCOUNT_DELETED',
        error: 'Tài khoản gắn với email này đã bị xóa/đóng. Vui lòng liên hệ quản trị viên nếu cần hỗ trợ.'
      });
    }
    if (user.role !== 'user') {
      return res.status(403).json({
        success: false,
        code: 'ADMIN_RESET_FORBIDDEN',
        error: 'Tài khoản quản trị viên không thể khôi phục mật khẩu qua cổng người dùng.'
      });
    }
    if (Number(user.is_active) === 0) {
      return res.status(403).json({
        success: false,
        code: 'ACCOUNT_LOCKED',
        error: 'Tài khoản này đang bị khóa. Vui lòng liên hệ quản trị viên để được hỗ trợ.'
      });
    }

    // Verify OTP outside transaction so wrong-attempt counters are always persisted
    const otpRow = await otpService.verifyOtpBeforeConsume({
      email: cleanEmail,
      purpose: 'reset_password',
      code: otpCode
    });

    await otpService.ensurePasswordResetTokensTable(db);
    const issuedToken = await db.transaction(async () => {
      await otpService.markOtpUsedAtomic(otpRow.id, Date.now(), db);
      return await otpService.issuePasswordResetToken({
        userId: user.id,
        email: cleanEmail,
        otpId: otpRow.id,
        db
      });
    })();

    return res.status(200).json({
      success: true,
      message: 'Xác minh mã OTP thành công. Vui lòng tạo mật khẩu mới.',
      resetToken: issuedToken.token,
      expiresInSeconds: issuedToken.expiresInSeconds
    });
  } catch (err) {
    const status = err.statusCode || 400;
    return res.status(status).json({
      success: false,
      code: err.code || undefined,
      attemptsRemaining: err.attemptsRemaining,
      error: err.message || 'Xác minh mã OTP thất bại.'
    });
  }
});

// ── POST /api/auth/forgot-password/reset ────────────────────
router.post('/forgot-password/reset', async (req, res) => {
  try {
    const { email, resetToken, otpCode, newPassword, confirmPassword } = req.body || {};
    const cleanEmail = otpService.normalizeEmail(email);

    if (!cleanEmail || !newPassword || (!resetToken && !otpCode)) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập đầy đủ thông tin xác minh và mật khẩu mới.' });
    }
    if (!otpService.isValidEmailFormat(cleanEmail)) {
      return res.status(400).json({ success: false, error: 'Địa chỉ email không hợp lệ.' });
    }
    // Validate password match & strength BEFORE verifying/consuming resetToken so mistakes never burn the token
    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, error: 'Mật khẩu xác nhận không khớp! Vui lòng nhập lại.' });
    }

    const strength = authService.validatePasswordStrength(newPassword);
    if (!strength.valid) {
      return res.status(400).json({ success: false, error: strength.message });
    }

    const db = getDb();
    const targetUser = await db.get(`
      SELECT id, role FROM users
      WHERE LOWER(TRIM(email)) = ? AND is_active = 1 AND deleted_at IS NULL
    `, cleanEmail);
    if (targetUser && targetUser.role !== 'user') {
      return res.status(403).json({
        success: false,
        code: 'ADMIN_RESET_FORBIDDEN',
        error: 'Tài khoản quản trị viên không thể đặt lại mật khẩu qua cổng người dùng.'
      });
    }

    if (resetToken) {
      const tokenRow = await otpService.verifyPasswordResetToken({
        email: cleanEmail,
        token: resetToken,
        db
      });
      await db.transaction(async () => {
        await otpService.markResetTokenUsedAtomic(tokenRow.id, Date.now(), db);
        await authService.resetPasswordByEmail(cleanEmail, newPassword);
      })();
    } else {
      // Backward-compatible 2-step flow using otpCode directly
      const otpRow = await otpService.verifyOtpBeforeConsume({ email: cleanEmail, purpose: 'reset_password', code: otpCode });
      await db.transaction(async () => {
        await otpService.markOtpUsedAtomic(otpRow.id);
        await authService.resetPasswordByEmail(cleanEmail, newPassword);
      })();
    }

    return res.status(200).json({
      success: true,
      message: 'Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới.'
    });
  } catch (err) {
    const status = err.statusCode || 400;
    return res.status(status).json({
      success: false,
      code: err.code || undefined,
      attemptsRemaining: err.attemptsRemaining,
      error: err.message
    });
  }
});

// ── POST /api/auth/change-password ──────────────────────────
router.post('/change-password', requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, error: 'Vui lòng điền mật khẩu hiện tại và mật khẩu mới' });
    }

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, error: 'Mật khẩu xác nhận không khớp' });
    }

    await authService.changePassword(req.user.id, currentPassword, newPassword);

    // Re-issue a fresh session for current client preserving portal scope
    const session = await authService.createSession(req.user.id, req.headers['user-agent'], req.ip, req.authPortal === 'admin' ? 'admin' : 'user');

    res.cookie('traveltrip_session', session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.json({
      success: true,
      message: 'Đổi mật khẩu thành công! Các phiên đăng nhập trên thiết bị khác đã được thu hồi.',
      token: session.token
    });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message });
  }
});

// ── GET /api/auth/sole-admin-check ──────────────────────────
router.get('/sole-admin-check', requireAuth, async (req, res) => {
  try {
    const isSole = await authService.isSoleActiveAdmin(req.user.id);
    const db = getDb();

    if (isSole) {
      const candidateUsers = await db.all("SELECT id, name, email FROM users WHERE role = 'user' AND is_active = 1 ORDER BY name ASC");
      return res.json({
        success: true,
        isSoleAdmin: true,
        candidateUsers,
        message: 'Bạn là Quản trị viên duy nhất. Nếu xóa tài khoản, bạn phải chuyển quyền Quản trị viên cho một Người dùng khác.'
      });
    }

    return res.json({ success: true, isSoleAdmin: false });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── DELETE /api/auth/delete-account ─────────────────────────
router.delete('/delete-account', requireAuth, async (req, res) => {
  try {
    const { password, transferToUserId } = req.body;
    if (!password) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập mật khẩu xác nhận để xóa tài khoản' });
    }

    const db = getDb();
    const user = await db.get('SELECT * FROM users WHERE id = ?', req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'Tài khoản không tồn tại' });
    }

    if (!authService.comparePassword(password, user.password)) {
      return res.status(400).json({ success: false, error: 'Mật khẩu xác nhận không chính xác!' });
    }

    // Check sole admin
    if (user.role === 'admin' && await authService.isSoleActiveAdmin(user.id)) {
      if (!transferToUserId) {
        return res.status(400).json({
          success: false,
          error: 'Bạn là Quản trị viên duy nhất của hệ thống. Bạn cần chọn một Người dùng (User) để bàn giao quyền Quản trị viên trước khi xóa tài khoản!'
        });
      }

      const candidate = await db.get('SELECT id, name, role, is_active FROM users WHERE id = ?', transferToUserId);
      if (!candidate || candidate.is_active !== 1) {
        return res.status(400).json({ success: false, error: 'Người dùng được chọn để chuyển quyền không hợp lệ hoặc đã bị khóa' });
      }

    }

    await db.transaction(async () => {
      if (user.role === 'admin' && await authService.isSoleActiveAdmin(user.id))
        await db.run("UPDATE users SET role='admin' WHERE id=?", transferToUserId);
      await closeAccount(db,user.id,user.id);
    })();

    res.clearCookie('traveltrip_session');
    return res.json({
      success: true,
      message: 'Tài khoản của bạn đã được đóng thành công. Cảm ơn bạn đã sử dụng Travel Trip!'
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server khi xóa tài khoản' });
  }
});

// ── POST /api/auth/logout ───────────────────────────────────
router.post('/logout', asyncHandler(async (req, res) => {
  const token = extractToken(req);
  if (token) {
    await authService.revokeSession(token);
  }
  res.clearCookie('traveltrip_session');
  return res.json({ success: true, message: 'Đã đăng xuất thành công và thu hồi phiên làm việc' });
}));

// ── GET /api/auth/me ────────────────────────────────────────
router.get('/me', requireAuth, async (req, res) => {
  try {
    const db = getDb();
    const user = await db.get('SELECT * FROM users WHERE id = ? AND is_active = 1', req.user.id);
    if (!user) return res.status(404).json({ success: false, error: 'Người dùng không tồn tại hoặc đã bị khóa' });

    const interests = (() => { try { return JSON.parse(user.interests || '[]'); } catch { return []; } })();

    return res.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar || user.name[0].toUpperCase(),
        role: user.role,
        authPortal: req.authPortal || null,
        bio: user.bio,
        preferences: {
          travelStyle: user.travel_style,
          pace: user.pace,
          budgetRange: user.budget_range,
          interests,
        },
        createdAt: user.created_at,
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── PUT /api/auth/profile ───────────────────────────────────
router.put('/profile', requireAuth, preventMassAssignment(['role', 'is_active', 'id', 'email']), async (req, res) => {
  try {
    const { name, bio, travel_style, pace, budget_range, interests } = req.body;
    const db = getDb();
    await db.run(`
      UPDATE users SET
        name = COALESCE(@name, name),
        bio = COALESCE(@bio, bio),
        travel_style = COALESCE(@travel_style, travel_style),
        pace = COALESCE(@pace, pace),
        budget_range = COALESCE(@budget_range, budget_range),
        interests = COALESCE(@interests, interests),
        updated_at = datetime('now','localtime')
      WHERE id = @id
    `, {
      id: req.user.id,
      name: name ? name.trim() : null,
      bio: bio !== undefined ? bio : null,
      travel_style: travel_style || null,
      pace: pace || null,
      budget_range: budget_range || null,
      interests: interests ? JSON.stringify(interests) : null,
    });
    return res.json({ success: true, message: 'Cập nhật hồ sơ thành công' });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

module.exports = { router, authMiddleware: requireAuth, requireAuth, requireAdmin, isEmailOtpRequired };
