'use strict';
/**
 * backend/services/email-otp.service.js
 * Cryptographically secure 6-digit Email OTP issuance, rate-limiting, brute-force protection,
 * and single-use atomic verification backed by SQLite `email_otps`.
 * Plaintext OTP codes are NEVER stored in SQLite and NEVER logged.
 */

const crypto = require('node:crypto');
const { getDb } = require('../../database/db');

const OTP_PURPOSES = Object.freeze({
  register: { ttlSeconds: 300, ttlMinutes: 5 },
  reset_password: { ttlSeconds: 600, ttlMinutes: 10 }
});

const RESEND_COOLDOWN_SECONDS = 60;
const RESET_TOKEN_TTL_SECONDS = 600;
const MAX_EMAIL_SENDS_PER_HOUR = 5;
const MAX_IP_SENDS_PER_HOUR = 10;
const MAX_VERIFY_ATTEMPTS = 5;
const CLEANUP_AGE_MS = 24 * 60 * 60 * 1000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function makeOtpError(code, statusCode, message, extra = {}) {
  const err = new Error(message);
  err.code = code;
  err.statusCode = statusCode;
  Object.assign(err, extra);
  return err;
}

function normalizeEmail(email) {
  return String(email || '')
    .replace(/[\u200B-\u200D\uFEFF\u00A0]/g, '')
    .trim()
    .toLowerCase();
}

function isValidEmailFormat(email) {
  const clean = normalizeEmail(email);
  return clean.length >= 5 && clean.length <= 254 && EMAIL_REGEX.test(clean);
}

function getOtpSecret() {
  return process.env.OTP_SECRET || process.env.JWT_SECRET || 'traveltrip-production-secure-key-2026';
}

function hashOtpCode(email, purpose, code) {
  const cleanEmail = normalizeEmail(email);
  const cleanCode = String(code || '').trim();
  return crypto
    .createHash('sha256')
    .update(`${cleanEmail}:${purpose}:${cleanCode}:${getOtpSecret()}`)
    .digest('hex');
}

function timingSafeHexEqual(hexA, hexB) {
  if (typeof hexA !== 'string' || typeof hexB !== 'string' || hexA.length !== hexB.length || hexA.length === 0) {
    return false;
  }
  try {
    return crypto.timingSafeEqual(Buffer.from(hexA, 'hex'), Buffer.from(hexB, 'hex'));
  } catch {
    return false;
  }
}

function parseSqliteTimestampMs(value) {
  if (!value) return NaN;
  const raw = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/.test(raw)) {
    return Date.parse(raw.replace(' ', 'T') + 'Z');
  }
  return Date.parse(raw);
}

async function ensureOtpTable(db) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS email_otps (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      email         TEXT    NOT NULL,
      purpose       TEXT    NOT NULL CHECK(purpose IN ('register', 'reset_password')),
      code_hash     TEXT    NOT NULL,
      attempts      INTEGER NOT NULL DEFAULT 0,
      max_attempts  INTEGER NOT NULL DEFAULT 5,
      ip_address    TEXT    DEFAULT NULL,
      expires_at    TEXT    NOT NULL,
      used_at       TEXT    DEFAULT NULL,
      created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_email_otps_lookup ON email_otps(email, purpose, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_email_otps_expires ON email_otps(expires_at);
  `);
}

async function ensurePasswordResetTokensTable(db) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL,
      email      TEXT    NOT NULL,
      otp_id     INTEGER DEFAULT NULL,
      token_hash TEXT    NOT NULL UNIQUE,
      expires_at TEXT    NOT NULL,
      used_at    TEXT    DEFAULT NULL,
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_pwd_reset_tokens_lookup ON password_reset_tokens(email, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_pwd_reset_tokens_expires ON password_reset_tokens(expires_at);
  `);
}

function hashResetToken(email, token) {
  const cleanEmail = normalizeEmail(email);
  const cleanToken = String(token || '').trim();
  return crypto
    .createHash('sha256')
    .update(`${cleanEmail}:reset_token:${cleanToken}:${getOtpSecret()}`)
    .digest('hex');
}

function generateSixDigitCode() {
  return crypto.randomInt(100000, 1000000).toString();
}

async function checkSendRateLimits(db, cleanEmail, purpose, ipAddress = '', nowMs = Date.now()) {
  await ensureOtpTable(db);

  // 1. 60-second cooldown for the same (email, purpose)
  const latest = await db.get(`
    SELECT id, created_at FROM email_otps
    WHERE email = ? AND purpose = ?
    ORDER BY id DESC LIMIT 1
  `, cleanEmail, purpose);

  if (latest?.created_at) {
    const createdMs = parseSqliteTimestampMs(latest.created_at);
    if (Number.isFinite(createdMs)) {
      const elapsedSec = Math.floor((nowMs - createdMs) / 1000);
      if (elapsedSec < RESEND_COOLDOWN_SECONDS) {
        const retryAfterSeconds = Math.max(1, RESEND_COOLDOWN_SECONDS - elapsedSec);
        throw makeOtpError(
          'OTP_COOLDOWN',
          429,
          `Vui lòng chờ ${retryAfterSeconds} giây trước khi yêu cầu gửi lại mã xác minh.`,
          { retryAfterSeconds }
        );
      }
    }
  }

  const oneHourAgoIso = new Date(nowMs - 60 * 60 * 1000).toISOString();

  // 2. Max 5 sends per 60 minutes per email
  const recentEmailRows = await db.all(`
    SELECT created_at FROM email_otps
    WHERE email = ?
    ORDER BY id DESC LIMIT 20
  `, cleanEmail);
  const emailCountInHour = recentEmailRows.filter(r => {
    const ts = parseSqliteTimestampMs(r.created_at);
    return Number.isFinite(ts) && ts >= (nowMs - 60 * 60 * 1000);
  }).length;
  if (emailCountInHour >= MAX_EMAIL_SENDS_PER_HOUR) {
    throw makeOtpError(
      'OTP_RATE_LIMIT_EMAIL',
      429,
      'Email này đã yêu cầu gửi mã quá nhiều lần trong 60 phút qua. Vui lòng thử lại sau.',
      { retryAfterSeconds: 600 }
    );
  }

  // 3. Max 10 sends per 60 minutes per IP
  const cleanIp = String(ipAddress || '').trim().slice(0, 45);
  if (cleanIp) {
    const recentIpRows = await db.all(`
      SELECT created_at FROM email_otps
      WHERE ip_address = ? AND created_at >= ?
      ORDER BY id DESC LIMIT 30
    `, cleanIp, oneHourAgoIso);
    const ipCountInHour = recentIpRows.filter(r => {
      const ts = parseSqliteTimestampMs(r.created_at);
      return Number.isFinite(ts) && ts >= (nowMs - 60 * 60 * 1000);
    }).length;
    if (ipCountInHour >= MAX_IP_SENDS_PER_HOUR) {
      throw makeOtpError(
        'OTP_RATE_LIMIT_IP',
        429,
        'Bạn đã yêu cầu gửi mã xác minh quá nhiều lần từ thiết bị này. Vui lòng thử lại sau.',
        { retryAfterSeconds: 600 }
      );
    }
  }
}

/**
 * Issues a new 6-digit OTP in DB (hashed), invalidating previous unused codes
 * for the same (email, purpose) and pruning entries older than 24 hours.
 */
async function issueOtp({ email, purpose, ipAddress = '', nowMs = Date.now(), db: customDb = null } = {}) {
  const cleanEmail = normalizeEmail(email);
  if (!isValidEmailFormat(cleanEmail)) {
    throw makeOtpError('INVALID_EMAIL', 400, 'Địa chỉ email không hợp lệ.');
  }
  const spec = OTP_PURPOSES[purpose];
  if (!spec) {
    throw makeOtpError('INVALID_PURPOSE', 400, 'Mục đích xác minh OTP không hợp lệ.');
  }

  const db = customDb || getDb();
  await checkSendRateLimits(db, cleanEmail, purpose, ipAddress, nowMs);
  if (purpose === 'reset_password') {
    await ensurePasswordResetTokensTable(db);
  }

  const code = generateSixDigitCode();
  const codeHash = hashOtpCode(cleanEmail, purpose, code);
  const nowIso = new Date(nowMs).toISOString();
  const expiresIso = new Date(nowMs + spec.ttlSeconds * 1000).toISOString();
  const cutoffIso = new Date(nowMs - CLEANUP_AGE_MS).toISOString();
  const cleanIp = String(ipAddress || '').trim().slice(0, 45) || null;

  const issuedId = await db.transaction(async () => {
    // Cleanup records older than 24h
    await db.run('DELETE FROM email_otps WHERE created_at < ?', cutoffIso);
    // Invalidate all previous unused codes for the same (email, purpose)
    await db.run(`
      UPDATE email_otps
      SET used_at = ?
      WHERE email = ? AND purpose = ? AND used_at IS NULL
    `, nowIso, cleanEmail, purpose);
    // Also revoke any active password reset tokens when a fresh reset_password OTP is requested
    if (purpose === 'reset_password') {
      await db.run(`
        UPDATE password_reset_tokens
        SET used_at = ?
        WHERE email = ? AND used_at IS NULL
      `, nowIso, cleanEmail);
    }

    const res = await db.run(`
      INSERT INTO email_otps (email, purpose, code_hash, attempts, max_attempts, ip_address, expires_at, used_at, created_at)
      VALUES (?, ?, ?, 0, ?, ?, ?, NULL, ?)
    `, cleanEmail, purpose, codeHash, MAX_VERIFY_ATTEMPTS, cleanIp, expiresIso, nowIso);
    return Number(res.lastInsertRowid);
  })();

  return {
    id: issuedId,
    email: cleanEmail,
    purpose,
    code,
    expiresInSeconds: spec.ttlSeconds,
    ttlMinutes: spec.ttlMinutes,
    resendCooldownSeconds: RESEND_COOLDOWN_SECONDS,
    expiresAt: expiresIso
  };
}

/**
 * Deletes a freshly issued OTP if the external email provider failed to deliver it,
 * so the user isn't locked out by the 60s cooldown after a transient mail error.
 */
async function rollbackIssuedOtp(otpId, customDb = null) {
  if (!otpId) return;
  try {
    const db = customDb || getDb();
    await db.run('DELETE FROM email_otps WHERE id = ?', otpId);
  } catch { /* ignore cleanup failure */ }
}

/**
 * Validates an OTP against the latest unused record for (email, purpose).
 */
async function verifyOtpBeforeConsume({ email, purpose, code, nowMs = Date.now(), db: customDb = null } = {}) {
  const cleanEmail = normalizeEmail(email);
  const cleanCode = String(code || '').trim();
  if (!isValidEmailFormat(cleanEmail)) {
    throw makeOtpError('INVALID_EMAIL', 400, 'Địa chỉ email không hợp lệ.');
  }
  if (!OTP_PURPOSES[purpose]) {
    throw makeOtpError('INVALID_PURPOSE', 400, 'Mục đích xác minh OTP không hợp lệ.');
  }
  if (!/^\d{6}$/.test(cleanCode)) {
    throw makeOtpError('INVALID_OTP_FORMAT', 400, 'Mã xác minh phải gồm đúng 6 chữ số.');
  }

  const db = customDb || getDb();
  await ensureOtpTable(db);

  const row = await db.get(`
    SELECT * FROM email_otps
    WHERE email = ? AND purpose = ? AND used_at IS NULL
    ORDER BY id DESC LIMIT 1
  `, cleanEmail, purpose);

  if (!row) {
    throw makeOtpError('OTP_NOT_FOUND', 400, 'Mã xác minh không tồn tại, đã được sử dụng hoặc đã bị khóa. Vui lòng yêu cầu gửi mã mới.');
  }

  const nowIso = new Date(nowMs).toISOString();
  const maxAttempts = Number(row.max_attempts) || MAX_VERIFY_ATTEMPTS;
  if (Number(row.attempts) >= maxAttempts) {
    await db.run('UPDATE email_otps SET used_at = ? WHERE id = ? AND used_at IS NULL', nowIso, row.id);
    throw makeOtpError('OTP_MAX_ATTEMPTS', 429, 'Bạn đã nhập sai mã quá 5 lần. Mã đã bị khóa, vui lòng yêu cầu gửi mã mới.');
  }

  const expiresMs = parseSqliteTimestampMs(row.expires_at);
  if (!Number.isFinite(expiresMs) || nowMs > expiresMs) {
    await db.run('UPDATE email_otps SET used_at = ? WHERE id = ? AND used_at IS NULL', nowIso, row.id);
    throw makeOtpError('OTP_EXPIRED', 400, 'Mã xác minh đã hết hạn. Vui lòng yêu cầu gửi mã mới.');
  }

  const expectedHash = hashOtpCode(cleanEmail, purpose, cleanCode);
  const matched = timingSafeHexEqual(expectedHash, row.code_hash);
  if (!matched) {
    const nextAttempts = Number(row.attempts || 0) + 1;
    const locked = nextAttempts >= maxAttempts;
    await db.run(`
      UPDATE email_otps
      SET attempts = ?, used_at = CASE WHEN ? >= max_attempts THEN ? ELSE used_at END
      WHERE id = ?
    `, nextAttempts, nextAttempts, nowIso, row.id);

    if (locked) {
      throw makeOtpError(
        'OTP_MAX_ATTEMPTS',
        429,
        'Bạn đã nhập sai mã quá 5 lần. Mã đã bị khóa, vui lòng yêu cầu gửi mã mới.',
        { attemptsRemaining: 0 }
      );
    }
    const remaining = Math.max(0, maxAttempts - nextAttempts);
    throw makeOtpError(
      'OTP_INVALID',
      400,
      `Mã xác minh không chính xác. Bạn còn ${remaining} lần thử.`,
      { attemptsRemaining: remaining }
    );
  }

  return row;
}

/**
 * Atomically marks a verified OTP row as used (single-use anti-replay).
 */
async function markOtpUsedAtomic(otpId, nowMs = Date.now(), customDb = null) {
  const db = customDb || getDb();
  const nowIso = new Date(nowMs).toISOString();
  const info = await db.run('UPDATE email_otps SET used_at = ? WHERE id = ? AND used_at IS NULL', nowIso, otpId);
  if (info.changes !== 1) {
    throw makeOtpError('OTP_ALREADY_USED', 400, 'Mã xác minh đã được sử dụng. Vui lòng yêu cầu gửi mã mới.');
  }
  return true;
}

/**
 * Validates and atomically consumes an OTP (single-use) in one call.
 */
async function consumeOtp({ email, purpose, code, nowMs = Date.now(), db: customDb = null } = {}) {
  const db = customDb || getDb();
  const row = await verifyOtpBeforeConsume({ email, purpose, code, nowMs, db });
  await db.transaction(async () => {
    await markOtpUsedAtomic(row.id, nowMs, db);
  })();
  return { id: row.id, email: row.email, purpose: row.purpose };
}

/**
 * Issues a single-use SHA-256 hashed password reset token bound to (userId, email, otpId).
 */
async function issuePasswordResetToken({
  userId,
  email,
  otpId = null,
  ttlSeconds = RESET_TOKEN_TTL_SECONDS,
  nowMs = Date.now(),
  db: customDb = null
} = {}) {
  const cleanEmail = normalizeEmail(email);
  if (!userId || !isValidEmailFormat(cleanEmail)) {
    throw makeOtpError('INVALID_EMAIL', 400, 'Thông tin cấp mã đặt lại mật khẩu không hợp lệ.');
  }
  const db = customDb || getDb();
  await ensurePasswordResetTokensTable(db);

  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashResetToken(cleanEmail, token);
  const nowIso = new Date(nowMs).toISOString();
  const expiresIso = new Date(nowMs + ttlSeconds * 1000).toISOString();
  const cutoffIso = new Date(nowMs - CLEANUP_AGE_MS).toISOString();

  await db.run('DELETE FROM password_reset_tokens WHERE created_at < ?', cutoffIso);
  await db.run(`
    UPDATE password_reset_tokens
    SET used_at = ?
    WHERE email = ? AND used_at IS NULL
  `, nowIso, cleanEmail);

  const res = await db.run(`
    INSERT INTO password_reset_tokens (user_id, email, otp_id, token_hash, expires_at, used_at, created_at)
    VALUES (?, ?, ?, ?, ?, NULL, ?)
  `, Number(userId), cleanEmail, otpId || null, tokenHash, expiresIso, nowIso);

  return {
    id: Number(res.lastInsertRowid),
    userId: Number(userId),
    email: cleanEmail,
    token,
    expiresInSeconds: ttlSeconds,
    expiresAt: expiresIso
  };
}

/**
 * Verifies a single-use password reset token WITHOUT consuming it yet.
 */
async function verifyPasswordResetToken({ email, token, nowMs = Date.now(), db: customDb = null } = {}) {
  const cleanEmail = normalizeEmail(email);
  const cleanToken = String(token || '').trim();
  if (!isValidEmailFormat(cleanEmail)) {
    throw makeOtpError('INVALID_EMAIL', 400, 'Địa chỉ email không hợp lệ.');
  }
  if (!cleanToken || cleanToken.length < 32) {
    throw makeOtpError('RESET_TOKEN_INVALID', 400, 'Phiên đặt lại mật khẩu không hợp lệ hoặc đã hết hạn. Vui lòng xác minh lại mã OTP.');
  }

  const db = customDb || getDb();
  await ensurePasswordResetTokensTable(db);

  const expectedHash = hashResetToken(cleanEmail, cleanToken);
  const row = await db.get(`
    SELECT * FROM password_reset_tokens
    WHERE email = ? AND token_hash = ?
    ORDER BY id DESC LIMIT 1
  `, cleanEmail, expectedHash);

  if (!row || !timingSafeHexEqual(expectedHash, row.token_hash) || row.used_at) {
    throw makeOtpError('RESET_TOKEN_INVALID', 400, 'Phiên đặt lại mật khẩu không hợp lệ hoặc đã được sử dụng. Vui lòng xác minh lại mã OTP.');
  }

  const expiresMs = parseSqliteTimestampMs(row.expires_at);
  if (!Number.isFinite(expiresMs) || nowMs > expiresMs) {
    const nowIso = new Date(nowMs).toISOString();
    await db.run('UPDATE password_reset_tokens SET used_at = ? WHERE id = ? AND used_at IS NULL', nowIso, row.id);
    throw makeOtpError('RESET_TOKEN_EXPIRED', 400, 'Phiên đặt lại mật khẩu đã hết hạn. Vui lòng yêu cầu gửi lại mã OTP mới.');
  }

  return row;
}

/**
 * Atomically marks a password reset token as used (single-use anti-replay).
 */
async function markResetTokenUsedAtomic(tokenId, nowMs = Date.now(), customDb = null) {
  const db = customDb || getDb();
  const nowIso = new Date(nowMs).toISOString();
  const info = await db.run('UPDATE password_reset_tokens SET used_at = ? WHERE id = ? AND used_at IS NULL', nowIso, tokenId);
  if (info.changes !== 1) {
    throw makeOtpError('RESET_TOKEN_INVALID', 400, 'Phiên đặt lại mật khẩu đã được sử dụng. Vui lòng xác minh lại mã OTP.');
  }
  return true;
}

module.exports = {
  OTP_PURPOSES,
  RESEND_COOLDOWN_SECONDS,
  RESET_TOKEN_TTL_SECONDS,
  MAX_EMAIL_SENDS_PER_HOUR,
  MAX_IP_SENDS_PER_HOUR,
  MAX_VERIFY_ATTEMPTS,
  normalizeEmail,
  isValidEmailFormat,
  hashOtpCode,
  hashResetToken,
  ensurePasswordResetTokensTable,
  issueOtp,
  rollbackIssuedOtp,
  checkSendRateLimits,
  verifyOtpBeforeConsume,
  markOtpUsedAtomic,
  consumeOtp,
  issuePasswordResetToken,
  verifyPasswordResetToken,
  markResetTokenUsedAtomic
};

