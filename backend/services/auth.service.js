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
const { getUserAccess } = require('./rbac.service');
const { normalizeEmail } = require('./email-otp.service');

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
 * Create a new server session in SQLite scoped to a specific authentication portal ('user' | 'admin')
 */
async function createSession(userId, userAgent = '', ipAddress = '', authPortal = 'user') {
  const db = getDb();
  const sessionId = generateSessionId();
  const normalizedPortal = authPortal === 'admin' ? 'admin' : 'user';

  // Create JWT token payload containing user ID, session ID, and authentication portal
  const token = jwt.sign(
    { sid: sessionId, id: userId, portal: normalizedPortal },
    JWT_SECRET,
    { expiresIn: `${SESSION_EXPIRY_DAYS}d` }
  );

  const expiresAt = new Date(Date.now() + SESSION_EXPIRY_DAYS * 24 * 60 * 60 * 1000).toISOString();

  await db.run(`
    INSERT INTO sessions (id, user_id, token, expires_at, user_agent, ip_address, auth_portal, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now', 'localtime'))
  `, sessionId, userId, token, expiresAt, String(userAgent || '').substring(0, 255), String(ipAddress || '').substring(0, 45), normalizedPortal);

  return { token, sessionId, expiresAt, authPortal: normalizedPortal };
}

/**
 * Validate a token against the sessions table and active user state
 */
async function validateSession(token) {
  if (!token || typeof token !== 'string') return null;

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const db = getDb();

    // Check session validity in database (not revoked, not expired)
    const session = await db.get(`
      SELECT s.id as session_id, s.user_id, s.expires_at, s.auth_portal,
             u.id, COALESCE(u.display_name,u.name) AS name, u.email, u.role, u.admin_role, u.is_active, u.avatar, u.bio
      FROM sessions s
      JOIN users u ON s.user_id = u.id
      WHERE s.token = ? AND u.is_active = 1 AND u.deleted_at IS NULL
    `, token);

    if (!session) {
      return null;
    }

    // Check if session has expired
    if (new Date(session.expires_at) < new Date()) {
      await db.run('DELETE FROM sessions WHERE id = ?', session.session_id);
      return null;
    }

    // Portal must come from persisted server session; legacy sessions without auth_portal remain null
    const authPortal = (session.auth_portal === 'admin' || session.auth_portal === 'user')
      ? session.auth_portal
      : null;

    // Cross-check JWT portal claim if present (reject tampered/mismatched portal claims)
    if (decoded?.portal && authPortal && decoded.portal !== authPortal) {
      return null;
    }

    const access = session.role === 'admin' ? await getUserAccess(db, session.id) : { isSuperAdmin: false, adminRole: null, permissions: [] };

    return {
      user: {
        id: session.id,
        name: session.name,
        email: session.email,
        role: session.role,
        adminRole: access.adminRole,
        isSuperAdmin: access.isSuperAdmin,
        permissions: authPortal === 'admin' ? access.permissions : [],
        avatar: session.avatar,
        bio: session.bio,
        authPortal
      },
      sessionId: session.session_id,
      authPortal
    };
  } catch (err) {
    return null;
  }
}

/**
 * Revoke (logout) a specific session
 */
async function revokeSession(token) {
  if (!token) return false;
  const db = getDb();
  const info = await db.run('DELETE FROM sessions WHERE token = ?', token);
  return info.changes > 0;
}

/**
 * Revoke all sessions for a user (used after password change or account lock)
 */
async function revokeAllUserSessions(userId) {
  const db = getDb();
  const info = await db.run('DELETE FROM sessions WHERE user_id = ?', userId);
  return info.changes;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidEmail(email) {
  const clean = normalizeEmail(email);
  return clean.length >= 5 && clean.length <= 254 && EMAIL_REGEX.test(clean);
}

/**
 * Register a new normal user (always role = 'user')
 */
async function registerUser(name, email, password, { emailVerified = false } = {}) {
  const db = getDb();
  const cleanEmail = normalizeEmail(email);
  const cleanName = String(name || '').trim();

  // Validate inputs
  if (!cleanName) throw new Error('Họ tên không được để trống');
  if (!isValidEmail(cleanEmail)) throw new Error('Email không hợp lệ');

  const strength = validatePasswordStrength(password);
  if (!strength.valid) throw new Error(strength.message);

  // Check unique email (case-insensitive & trimmed)
  const existing = await db.get('SELECT id FROM users WHERE LOWER(TRIM(email)) = ?', cleanEmail);
  if (existing) {
    throw new Error('Email này đã được đăng ký trên hệ thống');
  }

  const hashed = hashPassword(password);
  const verifiedFlag = emailVerified ? 1 : 0;
  const userCols = (await db.all('PRAGMA table_info(users)')).map(c => c.name);
  const hasEmailVerifiedCol = userCols.includes('email_verified');
  const result = hasEmailVerifiedCol
    ? await db.run(`
        INSERT INTO users (name, email, password, plain_password, role, is_active, email_verified, created_at, updated_at)
        VALUES (?, ?, ?, ?, 'user', 1, ?, datetime('now','localtime'), datetime('now','localtime'))
      `, cleanName, cleanEmail, hashed, password, verifiedFlag)
    : await db.run(`
        INSERT INTO users (name, email, password, plain_password, role, is_active, created_at, updated_at)
        VALUES (?, ?, ?, ?, 'user', 1, datetime('now','localtime'), datetime('now','localtime'))
      `, cleanName, cleanEmail, hashed, password);

  const newUser = hasEmailVerifiedCol
    ? await db.get('SELECT id, name, email, role, avatar, bio, email_verified FROM users WHERE id = ?', result.lastInsertRowid)
    : await db.get('SELECT id, name, email, role, avatar, bio FROM users WHERE id = ?', result.lastInsertRowid);
  return newUser;
}

/**
 * Reset password for an active regular user ('user' role ONLY) by verified email.
 * Admin accounts are strictly blocked from public user-portal password reset.
 */
async function resetPasswordByEmail(email, newPassword) {
  const db = getDb();
  const cleanEmail = normalizeEmail(email);
  if (!isValidEmail(cleanEmail)) {
    const err = new Error('Email không hợp lệ');
    err.statusCode = 400;
    err.code = 'INVALID_EMAIL';
    throw err;
  }

  const strength = validatePasswordStrength(newPassword);
  if (!strength.valid) {
    const err = new Error(strength.message);
    err.statusCode = 400;
    err.code = 'WEAK_PASSWORD';
    throw err;
  }

  const user = await db.get(`
    SELECT id, role, is_active, deleted_at
    FROM users
    WHERE LOWER(TRIM(email)) = ? AND is_active = 1 AND deleted_at IS NULL
  `, cleanEmail);

  if (!user || user.role !== 'user') {
    const err = new Error('Không thể đặt lại mật khẩu cho tài khoản này qua cổng người dùng.');
    err.statusCode = 403;
    err.code = 'PASSWORD_RESET_NOT_ALLOWED';
    throw err;
  }

  const newHash = hashPassword(newPassword);
  const plainValue = user.role === 'user' ? newPassword : null;
  await db.run(`
    UPDATE users
    SET password = ?, plain_password = ?, updated_at = datetime('now','localtime')
    WHERE id = ?
  `, newHash, plainValue, user.id);

  await revokeAllUserSessions(user.id);
  return { id: user.id, email: cleanEmail };
}

/**
 * Shared credential verification for both user & admin login portals.
 * Uses identical generic error for unknown email & wrong password to prevent account enumeration.
 */
async function verifyCredentials(email, password) {
  const db = getDb();
  const cleanEmail = normalizeEmail(email);

  if (!cleanEmail || !password) {
    const err = new Error('Vui lòng nhập đầy đủ email và mật khẩu');
    err.statusCode = 400;
    err.code = 'MISSING_CREDENTIALS';
    throw err;
  }

  const user = await db.get('SELECT * FROM users WHERE LOWER(TRIM(email)) = ?', cleanEmail);
  if (!user) {
    const err = new Error('Email hoặc mật khẩu không chính xác');
    err.statusCode = 401;
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }

  if (user.is_active === 0) {
    const error = new Error('⛔ Tài khoản này đã bị khóa hoặc vô hiệu hóa. Vui lòng liên hệ Quản trị viên.');
    error.isLocked = true;
    error.statusCode = 403;
    error.code = 'ACCOUNT_LOCKED';
    throw error;
  }

  if (!comparePassword(password, user.password)) {
    const err = new Error('Email hoặc mật khẩu không chính xác');
    err.statusCode = 401;
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }

  return user;
}

/**
 * Authenticate account for a specific portal ('user' | 'admin').
 * Role is read strictly from SQLite and checked BEFORE creating any session/cookie/token.
 */
async function authenticateForPortal(email, password, portal = 'user', userAgent = '', ipAddress = '') {
  const targetPortal = portal === 'admin' ? 'admin' : 'user';
  const user = await verifyCredentials(email, password);

  if (targetPortal === 'user' && user.role === 'admin') {
    const err = new Error('Tài khoản quản trị viên không thể đăng nhập qua cổng người dùng. Vui lòng sử dụng cổng Đăng nhập quản trị viên.');
    err.statusCode = 403;
    err.code = 'ADMIN_PORTAL_REQUIRED';
    err.adminLoginUrl = '/admin-login.html';
    throw err;
  }

  if (targetPortal === 'admin' && user.role !== 'admin') {
    const err = new Error('Tài khoản này không có quyền quản trị viên. Vui lòng đăng nhập tại cổng người dùng.');
    err.statusCode = 403;
    err.code = 'ADMIN_ROLE_REQUIRED';
    throw err;
  }

  // Create persistent server session bound to the authenticated portal
  const { token, expiresAt, authPortal } = await createSession(user.id, userAgent, ipAddress, targetPortal);
  const access = user.role === 'admin' ? await getUserAccess(getDb(), user.id) : { isSuperAdmin: false, adminRole: null, permissions: [] };

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      adminRole: access.adminRole,
      isSuperAdmin: access.isSuperAdmin,
      permissions: authPortal === 'admin' ? access.permissions : [],
      avatar: user.avatar,
      bio: user.bio,
      authPortal,
      token
    },
    expiresAt
  };
}

/**
 * User-portal login (accepts role='user' only)
 */
async function loginUser(email, password, userAgent = '', ipAddress = '') {
  return await authenticateForPortal(email, password, 'user', userAgent, ipAddress);
}

/**
 * Admin-portal login (accepts role='admin' only)
 */
async function loginAdmin(email, password, userAgent = '', ipAddress = '') {
  return await authenticateForPortal(email, password, 'admin', userAgent, ipAddress);
}

/**
 * Create an admin account via server CLI or authorized migration
 */
async function createAdminUser(name, email, password) {
  const db = getDb();
  const cleanEmail = normalizeEmail(email);
  const cleanName = name.trim();

  if (!cleanName) throw new Error('Tên quản trị viên không được để trống');
  if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Email không hợp lệ');

  const strength = validatePasswordStrength(password);
  if (!strength.valid) throw new Error(strength.message);

  const existing = await db.get('SELECT id, role, is_active FROM users WHERE LOWER(TRIM(email)) = ?', cleanEmail);
  if (existing) {
    // If existing user, promote to admin and update password
    const hashed = hashPassword(password);
    await db.run(`
      UPDATE users SET name = ?, password = ?, plain_password = NULL, role = 'admin', admin_role = 'super_admin', custom_permissions_set = 0, is_active = 1, deleted_at = NULL, updated_at = datetime('now','localtime')
      WHERE id = ?
    `, cleanName, hashed, existing.id);
    await revokeAllUserSessions(existing.id);
    return { id: existing.id, email: cleanEmail, name: cleanName, role: 'admin', adminRole: 'super_admin', updated: true };
  }

  const hashed = hashPassword(password);
  const result = await db.run(`
    INSERT INTO users (name, email, password, plain_password, role, admin_role, custom_permissions_set, is_active, created_at, updated_at)
    VALUES (?, ?, ?, NULL, 'admin', 'super_admin', 0, 1, datetime('now','localtime'), datetime('now','localtime'))
  `, cleanName, cleanEmail, hashed);

  return { id: result.lastInsertRowid, email: cleanEmail, name: cleanName, role: 'admin', adminRole: 'super_admin', created: true };
}

/**
 * Change user password with current password verification
 */
async function changePassword(userId, currentPassword, newPassword) {
  const db = getDb();
  const user = await db.get('SELECT * FROM users WHERE id = ?', userId);
  if (!user) throw new Error('Người dùng không tồn tại');

  if (!comparePassword(currentPassword, user.password)) {
    throw new Error('Mật khẩu hiện tại không chính xác');
  }

  const strength = validatePasswordStrength(newPassword);
  if (!strength.valid) throw new Error(strength.message);

  const newHash = hashPassword(newPassword);
  const plainValue = user.role === 'user' ? newPassword : null;
  await db.run(`UPDATE users SET password = ?, plain_password = ?, updated_at = datetime('now','localtime') WHERE id = ?`, newHash, plainValue, userId);

  // Revoke other sessions to prevent session hijacking
  await revokeAllUserSessions(userId);

  return true;
}

/**
 * Check if a user is the sole remaining active admin
 */
async function isSoleActiveAdmin(userId) {
  const db = getDb();
  const activeAdmins = await db.all(`SELECT id FROM users WHERE role = 'admin' AND is_active = 1`);
  if (activeAdmins.length <= 1) {
    return activeAdmins.some(a => a.id === userId);
  }
  return false;
}

module.exports = {
  isValidEmail,
  validatePasswordStrength,
  hashPassword,
  comparePassword,
  verifyCredentials,
  authenticateForPortal,
  createSession,
  validateSession,
  revokeSession,
  revokeAllUserSessions,
  registerUser,
  resetPasswordByEmail,
  loginUser,
  loginAdmin,
  createAdminUser,
  changePassword,
  isSoleActiveAdmin,
  JWT_SECRET
};

