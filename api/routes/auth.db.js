'use strict';
/**
 * API Route: Auth (Database-backed & Session-secured)
 * Replaces hardcoded demo bypasses and tokens with true server-side sessions.
 */

const express = require('express');
const router = express.Router();
const authService = require('../../backend/services/auth.service');
const {
  extractToken,
  requireAuth,
  requireAdmin,
  rateLimitLogin,
  preventMassAssignment
} = require('../../backend/middleware/auth.middleware');
const { getDb } = require('../../database/db');

function handlePortalLogin(portal) {
  return (req, res) => {
    try {
      const { email, password } = req.body || {};
      const userAgent = req.headers['user-agent'] || '';
      const ip = req.ip || req.connection?.remoteAddress || '';

      const result = portal === 'admin'
        ? authService.loginAdmin(email, password, userAgent, ip)
        : authService.loginUser(email, password, userAgent, ip);

      // Set HttpOnly session cookie ONLY after portal & role verification succeeds
      res.cookie('traveltrip_session', result.user.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000
      });

      const db = getDb();
      const rawUser = db.prepare('SELECT * FROM users WHERE id = ?').get(result.user.id);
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

// ── POST /api/auth/login & /api/auth/user/login (User Portal ONLY) ──
router.post('/login', rateLimitLogin, handlePortalLogin('user'));
router.post('/user/login', rateLimitLogin, handlePortalLogin('user'));

// ── POST /api/auth/admin/login (Admin Portal ONLY) ──────────────────
router.post('/admin/login', rateLimitLogin, handlePortalLogin('admin'));

// ── POST /api/auth/register ─────────────────────────────────
router.post('/register', preventMassAssignment(), (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Vui lòng điền đầy đủ thông tin' });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ success: false, error: 'Mật khẩu xác nhận không khớp! Vui lòng nhập lại.' });
    }

    const newUser = authService.registerUser(name, email, password);

    // Create session automatically after successful registration
    const userAgent = req.headers['user-agent'] || '';
    const ip = req.ip || req.connection.remoteAddress || '';
    const session = authService.createSession(newUser.id, userAgent, ip);

    res.cookie('traveltrip_session', session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.status(201).json({
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        avatar: newUser.name[0].toUpperCase(),
        role: 'user', // Always user, client role attempts ignored
        token: session.token
      }
    });
  } catch (err) {
    const status = err.message.includes('đã được đăng ký') ? 409 : 400;
    return res.status(status).json({ success: false, error: err.message });
  }
});

// ── POST /api/auth/change-password ──────────────────────────
router.post('/change-password', requireAuth, (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, error: 'Vui lòng điền mật khẩu hiện tại và mật khẩu mới' });
    }

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, error: 'Mật khẩu xác nhận không khớp' });
    }

    authService.changePassword(req.user.id, currentPassword, newPassword);

    // Re-issue a fresh session for current client preserving portal scope
    const session = authService.createSession(req.user.id, req.headers['user-agent'], req.ip, req.authPortal === 'admin' ? 'admin' : 'user');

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
router.get('/sole-admin-check', requireAuth, (req, res) => {
  try {
    const isSole = authService.isSoleActiveAdmin(req.user.id);
    const db = getDb();

    if (isSole) {
      const candidateUsers = db.prepare("SELECT id, name, email FROM users WHERE role = 'user' AND is_active = 1 ORDER BY name ASC").all();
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
router.delete('/delete-account', requireAuth, (req, res) => {
  try {
    const { password, transferToUserId } = req.body;
    if (!password) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập mật khẩu xác nhận để xóa tài khoản' });
    }

    const db = getDb();
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'Tài khoản không tồn tại' });
    }

    if (!authService.comparePassword(password, user.password)) {
      return res.status(400).json({ success: false, error: 'Mật khẩu xác nhận không chính xác!' });
    }

    // Check sole admin
    if (user.role === 'admin' && authService.isSoleActiveAdmin(user.id)) {
      if (!transferToUserId) {
        return res.status(400).json({
          success: false,
          error: 'Bạn là Quản trị viên duy nhất của hệ thống. Bạn cần chọn một Người dùng (User) để bàn giao quyền Quản trị viên trước khi xóa tài khoản!'
        });
      }

      const candidate = db.prepare('SELECT id, name, role, is_active FROM users WHERE id = ?').get(transferToUserId);
      if (!candidate || candidate.is_active !== 1) {
        return res.status(400).json({ success: false, error: 'Người dùng được chọn để chuyển quyền không hợp lệ hoặc đã bị khóa' });
      }

      db.prepare("UPDATE users SET role = 'admin', updated_at = datetime('now','localtime') WHERE id = ?").run(candidate.id);
    }

    // Revoke all sessions and soft delete / deactivate
    authService.revokeAllUserSessions(user.id);
    db.prepare("UPDATE users SET is_active = 0, updated_at = datetime('now','localtime') WHERE id = ?").run(user.id);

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
router.post('/logout', (req, res) => {
  const token = extractToken(req);
  if (token) {
    authService.revokeSession(token);
  }
  res.clearCookie('traveltrip_session');
  return res.json({ success: true, message: 'Đã đăng xuất thành công và thu hồi phiên làm việc' });
});

// ── GET /api/auth/me ────────────────────────────────────────
router.get('/me', requireAuth, (req, res) => {
  try {
    const db = getDb();
    const user = db.prepare('SELECT * FROM users WHERE id = ? AND is_active = 1').get(req.user.id);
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
router.put('/profile', requireAuth, preventMassAssignment(['role', 'is_active', 'id', 'email']), (req, res) => {
  try {
    const { name, bio, travel_style, pace, budget_range, interests } = req.body;
    const db = getDb();
    db.prepare(`
      UPDATE users SET
        name = COALESCE(@name, name),
        bio = COALESCE(@bio, bio),
        travel_style = COALESCE(@travel_style, travel_style),
        pace = COALESCE(@pace, pace),
        budget_range = COALESCE(@budget_range, budget_range),
        interests = COALESCE(@interests, interests),
        updated_at = datetime('now','localtime')
      WHERE id = @id
    `).run({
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

module.exports = { router, authMiddleware: requireAuth, requireAuth, requireAdmin };
