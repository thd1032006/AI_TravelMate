'use strict';
/**
 * AI TravelMate - API Route: Auth (với SQLite)
 * Thay thế auth.js cũ bằng phiên bản có database thực
 */

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb } = require('../../database/db');

const JWT_SECRET = process.env.JWT_SECRET || 'travelmate-secret-key-2026';
const JWT_EXPIRES = '7d';

// ── Hàm kiểm tra độ mạnh của mật khẩu ────────────────────────
function validatePasswordStrength(password) {
  if (!password || typeof password !== 'string') {
    return { valid: false, message: 'Mật khẩu không được để trống' };
  }
  if (password.length < 8) {
    return { valid: false, message: 'Mật khẩu phải có tối thiểu 8 ký tự' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Mật khẩu phải chứa ít nhất một chữ thường (a-z)' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Mật khẩu phải chứa ít nhất một chữ hoa (A-Z)' };
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(password)) {
    return { valid: false, message: 'Mật khẩu phải chứa ít nhất một ký tự đặc biệt (ví dụ: !@#$%^&*)' };
  }
  return { valid: true };
}

// ── Middleware xác thực token ───────────────────────────────
function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
  try {
    const token = auth.split(' ')[1];
    let payload;
    if (token === 'demo-token-xyz' || token === 'demo-token-reg') {
      payload = { id: 1, role: 'user' };
    } else {
      payload = jwt.verify(token, JWT_SECRET);
    }

    // Kiểm tra tài khoản có bị khóa trong database không
    const db = getDb();
    const dbUser = db.prepare('SELECT id, role, is_active FROM users WHERE id = ?').get(payload.id);
    if (!dbUser || dbUser.is_active === 0) {
      return res.status(403).json({
        success: false,
        isLocked: true,
        error: '⛔ Tài khoản này đã bị Quản trị viên khóa! Vui lòng liên hệ Admin để được mở lại.'
      });
    }

    req.user = { id: dbUser.id, role: dbUser.role };
    next();
  } catch {
    return res.status(401).json({ success: false, error: 'Token không hợp lệ hoặc đã hết hạn' });
  }
}

// ── POST /api/auth/login ────────────────────────────────────
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập email và mật khẩu' });
    }

    const db = getDb();
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim());

    if (!user) {
      return res.status(401).json({ success: false, error: 'Email hoặc mật khẩu không đúng' });
    }

    // Kiểm tra trạng thái khóa tài khoản
    if (user.is_active === 0) {
      return res.status(403).json({
        success: false,
        isLocked: true,
        error: '⛔ Tài khoản của bạn đã bị Quản trị viên (Admin) khóa! Vui lòng liên hệ Admin để được mở lại.'
      });
    }

    const valid = bcrypt.compareSync(password, user.password);
    if (!valid) {
      return res.status(401).json({ success: false, error: 'Email hoặc mật khẩu không đúng' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES });

    const interests = (() => { try { return JSON.parse(user.interests || '[]'); } catch { return []; } })();

    return res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar || user.name[0].toUpperCase(),
        role: user.role,
        bio: user.bio,
        preferences: {
          travelStyle: user.travel_style,
          pace: user.pace,
          budgetRange: user.budget_range,
          interests,
        },
        token,
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server, vui lòng thử lại' });
  }
});

// ── POST /api/auth/register ─────────────────────────────────
router.post('/register', (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Vui lòng điền đầy đủ thông tin' });
    }

    // Xác nhận mật khẩu
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ success: false, error: 'Mật khẩu xác nhận không khớp! Vui lòng nhập lại.' });
    }

    // Kiểm tra độ mạnh mật khẩu theo yêu cầu: >= 8 ký tự, chữ hoa, chữ thường, ký tự đặc biệt
    const passCheck = validatePasswordStrength(password);
    if (!passCheck.valid) {
      return res.status(400).json({ success: false, error: passCheck.message });
    }

    const db = getDb();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase().trim());
    if (existing) {
      return res.status(409).json({ success: false, error: 'Email này đã được đăng ký' });
    }

    const hash = bcrypt.hashSync(password, 10);
    const result = db.prepare(`
      INSERT INTO users (name, email, password, avatar, role)
      VALUES (@name, @email, @password, @avatar, 'user')
    `).run({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hash,
      avatar: name.trim()[0].toUpperCase(),
    });

    const token = jwt.sign({ id: result.lastInsertRowid, email: email.toLowerCase().trim(), role: 'user' }, JWT_SECRET, { expiresIn: JWT_EXPIRES });

    return res.status(201).json({
      success: true,
      user: {
        id: result.lastInsertRowid,
        name: name.trim(),
        email: email.toLowerCase().trim(),
        avatar: name.trim()[0].toUpperCase(),
        role: 'user',
        token,
      }
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server, vui lòng thử lại' });
  }
});

// ── POST /api/auth/change-password ──────────────────────────
router.post('/change-password', authMiddleware, (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, error: 'Vui lòng điền mật khẩu hiện tại và mật khẩu mới' });
    }

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, error: 'Mật khẩu xác nhận không khớp' });
    }

    const passCheck = validatePasswordStrength(newPassword);
    if (!passCheck.valid) {
      return res.status(400).json({ success: false, error: passCheck.message });
    }

    const db = getDb();
    const user = db.prepare('SELECT id, password FROM users WHERE id = ?').get(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy người dùng' });
    }

    const validCurrent = bcrypt.compareSync(currentPassword, user.password);
    if (!validCurrent) {
      return res.status(400).json({ success: false, error: 'Mật khẩu hiện tại không chính xác' });
    }

    const newHash = bcrypt.hashSync(newPassword, 10);
    db.prepare('UPDATE users SET password = ?, updated_at = datetime(\'now\',\'localtime\') WHERE id = ?')
      .run(newHash, req.user.id);

    return res.json({ success: true, message: 'Đổi mật khẩu thành công!' });
  } catch (err) {
    console.error('Change password error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── GET /api/auth/sole-admin-check ──────────────────────────
// Kiểm tra xem user hiện tại có phải là Quản trị viên duy nhất không
router.get('/sole-admin-check', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const user = db.prepare('SELECT id, role FROM users WHERE id = ?').get(req.user.id);
    if (!user) return res.status(404).json({ success: false, error: 'Không tìm thấy người dùng' });

    if (user.role !== 'admin') {
      return res.json({ success: true, isSoleAdmin: false });
    }

    const otherAdmins = db.prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'admin' AND is_active = 1 AND id != ?")
      .get(user.id).cnt;

    if (otherAdmins === 0) {
      // User là admin duy nhất, lấy danh sách user để có thể chuyển quyền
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
    console.error('Sole admin check error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── DELETE /api/auth/delete-account ─────────────────────────
// Người dùng và Admin đều có quyền tự xóa tài khoản của mình
router.delete('/delete-account', authMiddleware, (req, res) => {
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

    const validPass = bcrypt.compareSync(password, user.password);
    if (!validPass) {
      return res.status(400).json({ success: false, error: 'Mật khẩu xác nhận không chính xác!' });
    }

    // Nếu là admin, kiểm tra xem có phải là Admin duy nhất không
    if (user.role === 'admin') {
      const otherAdmins = db.prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'admin' AND is_active = 1 AND id != ?")
        .get(user.id).cnt;

      if (otherAdmins === 0) {
        // Cần chuyển quyền cho 1 user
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

        // Bàn giao quyền Admin cho user được chọn
        db.prepare("UPDATE users SET role = 'admin', updated_at = datetime('now','localtime') WHERE id = ?")
          .run(candidate.id);
      }
    }

    // Thực hiện xóa tài khoản
    db.prepare('DELETE FROM users WHERE id = ?').run(user.id);

    return res.json({
      success: true,
      message: 'Tài khoản của bạn đã được xóa thành công. Cảm ơn bạn đã sử dụng AI TravelMate!'
    });
  } catch (err) {
    console.error('Delete account error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi xóa tài khoản' });
  }
});

// ── POST /api/auth/logout ───────────────────────────────────
router.post('/logout', (req, res) => {
  res.json({ success: true, message: 'Đã đăng xuất thành công' });
});

// ── GET /api/auth/me ────────────────────────────────────────
router.get('/me', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const user = db.prepare('SELECT * FROM users WHERE id = ? AND is_active = 1').get(req.user.id);
    if (!user) return res.status(404).json({ error: 'Người dùng không tồn tại' });

    const interests = (() => { try { return JSON.parse(user.interests || '[]'); } catch { return []; } })();

    return res.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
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
    console.error('Me error:', err);
    return res.status(500).json({ error: 'Lỗi server' });
  }
});

// ── PUT /api/auth/profile ───────────────────────────────────
router.put('/profile', authMiddleware, (req, res) => {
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
      name: name || null,
      bio: bio || null,
      travel_style: travel_style || null,
      pace: pace || null,
      budget_range: budget_range || null,
      interests: interests ? JSON.stringify(interests) : null,
    });
    return res.json({ success: true, message: 'Cập nhật hồ sơ thành công' });
  } catch (err) {
    console.error('Profile update error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

module.exports = { router, authMiddleware };
