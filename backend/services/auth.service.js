'use strict';
/**
 * backend/services/auth.service.js
 * Comprehensive Authentication & Session Management Service
 * Implements server-side session persistence in SQLite, password hashing,
 * token verification, role enforcement, and demo-free authentication.
 */

const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb } = require('../../database/db');

const JWT_SECRET = process.env.JWT_SECRET || 'traveltrip-production-secure-key-2026';
const SESSION_EXPIRY_DAYS = 7;

/**
 * Validate password strength against security policy
 * Requires: >= 8 chars, at least 1 lowercase, 1 uppercase, 1 special character
 */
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
    return { valid: false, message: 'Mật khẩu phải chứa ít nhất một ký tự đặc biệt (!@#$%^&*)' };
  }
  return { valid: true };
}

/**
 * Hash password securely using bcrypt with 10 salt rounds
 */
function hashPassword(password) {
  return bcrypt.hashSync(password, 10);
}

/**
 * Compare password with hash
 */
function comparePassword(password, hash) {
  return bcrypt.compareSync(password, hash);
}

/**
 * Generate a cryptographically random session ID
 */
function generateSessionId() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Create a new server session in SQLite
 */
function createSession(userId, userAgent = '', ipAddress = '') {
  const db = getDb();
  const sessionId = generateSessionId();
  
  // Create JWT token payload containing user ID and session ID
  const token = jwt.sign(
    { sid: sessionId, id: userId },
    JWT_SECRET,
    { expiresIn: `${SESSION_EXPIRY_DAYS}d` }
  );

  const expiresAt = new Date(Date.now() + SESSION_EXPIRY_DAYS * 24 * 60 * 60 * 1000).toISOString();

  db.prepare(`
    INSERT INTO sessions (id, user_id, token, expires_at, user_agent, ip_address, created_at)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now', 'localtime'))
  `).run(sessionId, userId, token, expiresAt, userAgent.substring(0, 255), ipAddress.substring(0, 45));

  return { token, sessionId, expiresAt };
}

/**
 * Validate a token against the sessions table and active user state in SQLite
 */
function validateSession(token) {
  if (!token || typeof token !== 'string') return null;

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const db = getDb();

    // Check session validity in database (not revoked, not expired)
    const session = db.prepare(`
      SELECT s.id as session_id, s.user_id, s.expires_at, u.id, u.name, u.email, u.role, u.is_active, u.avatar, u.bio
      FROM sessions s
      JOIN users u ON s.user_id = u.id
      WHERE s.token = ? AND u.is_active = 1
    `).get(token);

    if (!session) {
      return null;
    }

    // Check if session has expired
    if (new Date(session.expires_at) < new Date()) {
      db.prepare('DELETE FROM sessions WHERE id = ?').run(session.session_id);
      return null;
    }

    return {
      user: {
        id: session.id,
        name: session.name,
        email: session.email,
        role: session.role,
        avatar: session.avatar,
        bio: session.bio
      },
      sessionId: session.session_id
    };
  } catch (err) {
    return null;
  }
}

/**
 * Revoke (logout) a specific session
 */
function revokeSession(token) {
  if (!token) return false;
  const db = getDb();
  const info = db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  return info.changes > 0;
}

/**
 * Revoke all sessions for a user (used after password change or account lock)
 */
function revokeAllUserSessions(userId) {
  const db = getDb();
  const info = db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
  return info.changes;
}

/**
 * Register a new normal user (always role = 'user')
 */
function registerUser(name, email, password) {
  const db = getDb();
  const cleanEmail = email.toLowerCase().trim();
  const cleanName = name.trim();

  // Validate inputs
  if (!cleanName) throw new Error('Họ tên không được để trống');
  if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Email không hợp lệ');

  const strength = validatePasswordStrength(password);
  if (!strength.valid) throw new Error(strength.message);

  // Check unique email
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
  if (existing) {
    throw new Error('Email này đã được đăng ký trên hệ thống');
  }

  const hashed = hashPassword(password);
  const result = db.prepare(`
    INSERT INTO users (name, email, password, plain_password, role, is_active, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'user', 1, datetime('now','localtime'), datetime('now','localtime'))
  `).run(cleanName, cleanEmail, hashed, password);

  const newUser = db.prepare('SELECT id, name, email, role, avatar, bio FROM users WHERE id = ?').get(result.lastInsertRowid);
  return newUser;
}

/**
 * Authenticate user by email & password
 */
function loginUser(email, password, userAgent = '', ipAddress = '') {
  const db = getDb();
  const cleanEmail = (email || '').toLowerCase().trim();

  if (!cleanEmail || !password) {
    throw new Error('Vui lòng nhập đầy đủ email và mật khẩu');
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail);
  if (!user) {
    throw new Error('Email hoặc mật khẩu không chính xác');
  }

  if (user.is_active === 0) {
    const error = new Error('⛔ Tài khoản này đã bị khóa hoặc vô hiệu hóa. Vui lòng liên hệ Quản trị viên.');
    error.isLocked = true;
    error.statusCode = 403;
    throw error;
  }

  if (!comparePassword(password, user.password)) {
    throw new Error('Email hoặc mật khẩu không chính xác');
  }

  // Create persistent session
  const { token, expiresAt } = createSession(user.id, userAgent, ipAddress);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      bio: user.bio,
      token
    },
    expiresAt
  };
}

/**
 * Create an admin account via server CLI or authorized migration
 */
function createAdminUser(name, email, password) {
  const db = getDb();
  const cleanEmail = email.toLowerCase().trim();
  const cleanName = name.trim();

  if (!cleanName) throw new Error('Tên quản trị viên không được để trống');
  if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Email không hợp lệ');

  const strength = validatePasswordStrength(password);
  if (!strength.valid) throw new Error(strength.message);

  const existing = db.prepare('SELECT id, role, is_active FROM users WHERE email = ?').get(cleanEmail);
  if (existing) {
    // If existing user, promote to admin and update password
    const hashed = hashPassword(password);
    db.prepare(`
      UPDATE users SET name = ?, password = ?, plain_password = ?, role = 'admin', is_active = 1, updated_at = datetime('now','localtime')
      WHERE id = ?
    `).run(cleanName, hashed, password, existing.id);
    revokeAllUserSessions(existing.id);
    return { id: existing.id, email: cleanEmail, name: cleanName, role: 'admin', updated: true };
  }

  const hashed = hashPassword(password);
  const result = db.prepare(`
    INSERT INTO users (name, email, password, plain_password, role, is_active, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'admin', 1, datetime('now','localtime'), datetime('now','localtime'))
  `).run(cleanName, cleanEmail, hashed, password);

  return { id: result.lastInsertRowid, email: cleanEmail, name: cleanName, role: 'admin', created: true };
}

/**
 * Change user password with current password verification
 */
function changePassword(userId, currentPassword, newPassword) {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!user) throw new Error('Người dùng không tồn tại');

  if (!comparePassword(currentPassword, user.password)) {
    throw new Error('Mật khẩu hiện tại không chính xác');
  }

  const strength = validatePasswordStrength(newPassword);
  if (!strength.valid) throw new Error(strength.message);

  const newHash = hashPassword(newPassword);
  db.prepare(`UPDATE users SET password = ?, plain_password = ?, updated_at = datetime('now','localtime') WHERE id = ?`).run(newHash, newPassword, userId);

  // Revoke other sessions to prevent session hijacking
  revokeAllUserSessions(userId);

  return true;
}

/**
 * Check if a user is the sole remaining active admin
 */
function isSoleActiveAdmin(userId) {
  const db = getDb();
  const activeAdmins = db.prepare(`SELECT id FROM users WHERE role = 'admin' AND is_active = 1`).all();
  if (activeAdmins.length <= 1) {
    return activeAdmins.some(a => a.id === userId);
  }
  return false;
}

module.exports = {
  validatePasswordStrength,
  hashPassword,
  comparePassword,
  createSession,
  validateSession,
  revokeSession,
  revokeAllUserSessions,
  registerUser,
  loginUser,
  createAdminUser,
  changePassword,
  isSoleActiveAdmin,
  JWT_SECRET
};

