'use strict';
/**
 * tests/email-otp-auth.test.js
 * Comprehensive unit + HTTP integration tests for 6-digit Gmail OTP verification
 * (User Registration & Forgot Password via Brevo HTTP API v3).
 *
 * Uses an isolated temporary SQLite database and MAIL_TRANSPORT=memory / mock Brevo fetcher
 * so no real emails are sent and production database/travelmate.db is never touched.
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const express = require('express');
const bcrypt = require('bcryptjs');

// Isolate DB + environment BEFORE requiring database/db.js or routes
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'traveltrip-otp-test-'));
const tmpDbPath = path.join(tmpDir, 'otp-test.db');
fs.copyFileSync(path.join(__dirname, '..', 'database', 'travelmate.db'), tmpDbPath);

process.env.TRAVEL_TRIP_DB_PATH = tmpDbPath;
process.env.MAIL_TRANSPORT = 'memory';
process.env.AUTH_REQUIRE_EMAIL_OTP = 'true';
process.env.MAIL_FROM_EMAIL = 'sender-test@traveltrip.local';
process.env.MAIL_FROM_NAME = 'Travel Trip';
process.env.BREVO_API_KEY = 'xkeysib-test-fake-secret-key-999999999999';

const { getDb, initSchema } = require('../database/db');
const mailerService = require('../backend/services/mailer.service');
const otpService = require('../backend/services/email-otp.service');
const { router: authRoutes } = require('../api/routes/auth.db');
const adminRoutes = require('../api/routes/admin.db');

let server;
let baseUrl;
let adminEmail;

async function apiJson(routePath, { method = 'POST', body = null, headers = {} } = {}) {
  const res = await fetch(`${baseUrl}${routePath}`, {
    method,
    headers: {
      ...(body !== null ? { 'Content-Type': 'application/json' } : {}),
      ...headers
    },
    body: body !== null ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch { data = text; }
  return {
    status: res.status,
    data,
    rawText: text,
    setCookie: res.headers.get('set-cookie') || ''
  };
}

test.before(async () => {
  await initSchema();
  const db = getDb();
  // Clean user/OTP tables in the temp DB copy for deterministic test runs
  await db.pragma('foreign_keys = ON');
  await db.exec('DELETE FROM email_otps; DELETE FROM sessions; DELETE FROM users;');

  adminEmail = 'admin.otp.test@example.com';
  await db.run(`
    INSERT INTO users (name, email, password, role, is_active, email_verified)
    VALUES (?, ?, ?, 'admin', 1, 1)
  `, 'Admin Kiểm Thử', adminEmail, bcrypt.hashSync('AdminPass123!', 8));

  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/v1/admin', adminRoutes);

  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

test.after(async () => {
  mailerService.setCustomFetcher(null);
  mailerService.clearSentEmails();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  try { getDb().close(); } catch { /* ignore */ }
  await require('./release-sqlite')();
  fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

test('1. Brevo HTTP API v3 mailer payload, 503 when unconfigured, and secret/OTP redaction', async () => {
  const fakeKey = 'xkeysib-supersecret-1234567890abcdef';
  const calls = [];
  const mockFetcher = async (url, opts) => {
    calls.push({ url, opts, body: JSON.parse(opts.body) });
    return {
      ok: true,
      status: 201,
      json: async () => ({ messageId: '<brevo-mock-msg-1@brevo.com>' }),
      text: async () => ''
    };
  };

  const result = await mailerService.sendRegisterOtpEmail({
    toEmail: 'khachhang@gmail.com',
    toName: 'Nguyễn Văn A',
    otpCode: '482913',
    ttlMinutes: 5,
    fetcher: mockFetcher,
    env: {
      MAIL_TRANSPORT: 'brevo',
      BREVO_API_KEY: fakeKey,
      MAIL_FROM_EMAIL: 'dangsmile103@gmail.com',
      MAIL_FROM_NAME: 'Travel Trip'
    }
  });

  assert.equal(result.delivered, true);
  assert.equal(result.transport, 'brevo');
  assert.equal(result.messageId, '<brevo-mock-msg-1@brevo.com>');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://api.brevo.com/v3/smtp/email');
  assert.equal(calls[0].opts.method, 'POST');
  assert.equal(calls[0].opts.headers['api-key'], fakeKey);
  assert.equal(calls[0].opts.headers['content-type'], 'application/json');
  assert.equal(calls[0].body.sender.email, 'dangsmile103@gmail.com');
  assert.equal(calls[0].body.sender.name, 'Travel Trip');
  assert.equal(calls[0].body.to[0].email, 'khachhang@gmail.com');
  assert.match(calls[0].body.htmlContent, /482913/);
  assert.match(calls[0].body.textContent, /482913/);

  // Missing BREVO_API_KEY must throw 503 MAIL_NOT_CONFIGURED
  await assert.rejects(
    () => mailerService.sendRegisterOtpEmail({
      toEmail: 'khachhang@gmail.com',
      toName: 'Test',
      otpCode: '123456',
      env: { MAIL_TRANSPORT: 'brevo', BREVO_API_KEY: '', MAIL_FROM_EMAIL: 'dangsmile103@gmail.com' }
    }),
    (err) => err.code === 'MAIL_NOT_CONFIGURED' && err.statusCode === 503
  );

  // Redaction must strip both Brevo API key and OTP code from logs/errors
  const redacted = mailerService.redactSecrets(
    `Brevo rejected key ${fakeKey} while sending code 482913`,
    fakeKey,
    '482913'
  );
  assert.ok(!redacted.includes(fakeKey), 'API key leaked in redacted string');
  assert.ok(!redacted.includes('482913'), 'OTP leaked in redacted string');
  assert.match(redacted, /\[REDACTED_BREVO_KEY\]/);
  assert.match(redacted, /\[REDACTED_OTP\]/);

  // Brevo HTTP error should log redacted error and throw 503 without leaking secrets
  const originalConsoleError = console.error;
  const loggedLines = [];
  console.error = (...args) => loggedLines.push(args.join(' '));
  try {
    await assert.rejects(
      () => mailerService.sendPasswordResetOtpEmail({
        toEmail: 'khachhang@gmail.com',
        toName: 'Test',
        otpCode: '739201',
        fetcher: async () => ({
          ok: false,
          status: 401,
          text: async () => `unauthorized for ${fakeKey} otp 739201`
        }),
        env: {
          MAIL_TRANSPORT: 'brevo',
          BREVO_API_KEY: fakeKey,
          MAIL_FROM_EMAIL: 'dangsmile103@gmail.com',
          MAIL_FROM_NAME: 'Travel Trip'
        }
      }),
      (err) => err.code === 'MAIL_DELIVERY_FAILED' && err.statusCode === 503
    );
  } finally {
    console.error = originalConsoleError;
  }
  const combinedLogs = loggedLines.join('\n');
  assert.ok(!combinedLogs.includes(fakeKey), 'BREVO_API_KEY must never appear in console.error');
  assert.ok(!combinedLogs.includes('739201'), 'OTP code must never appear in console.error');
});

test('2. Registration OTP: required enforcement, hashed storage, cooldown, brute-force lock, expiry, verify & anti-replay', async () => {
  mailerService.clearSentEmails();
  const db = getDb();
  const email = 'newuser.otp@gmail.com';
  const password = 'StrongPass123!';

  // 2a. Calling /register without otpCode when AUTH_REQUIRE_EMAIL_OTP=true -> 400 OTP_REQUIRED
  const directRes = await apiJson('/api/v1/auth/register', {
    body: { name: 'Người Dùng Mới', email, password, confirmPassword: password }
  });
  assert.equal(directRes.status, 400);
  assert.equal(directRes.data.code, 'OTP_REQUIRED');

  // 2b. Send registration OTP
  const sendRes = await apiJson('/api/auth/register/send-otp', {
    body: { name: 'Người Dùng Mới', email, password, confirmPassword: password }
  });
  assert.equal(sendRes.status, 200);
  assert.equal(sendRes.data.success, true);
  assert.equal(sendRes.data.expiresInSeconds, 300);
  assert.equal(sendRes.data.resendCooldownSeconds, 60);

  const mail1 = mailerService.getLastSentEmail(email);
  assert.ok(mail1, 'Expected OTP email in memory outbox');
  assert.match(mail1.otpCode, /^\d{6}$/);
  assert.equal(mail1.purpose, 'register');
  // Response must never leak OTP or BREVO_API_KEY
  assert.ok(!sendRes.rawText.includes(mail1.otpCode), 'OTP code leaked in HTTP response');
  assert.ok(!sendRes.rawText.includes(process.env.BREVO_API_KEY), 'API key leaked in HTTP response');

  // SQLite must store SHA-256 hash, NEVER plaintext OTP
  const dbOtpRow1 = await db.get('SELECT * FROM email_otps WHERE email = ? ORDER BY id DESC LIMIT 1', email);
  assert.ok(dbOtpRow1);
  assert.notEqual(dbOtpRow1.code_hash, mail1.otpCode);
  assert.equal(dbOtpRow1.code_hash.length, 64);

  // 2c. Immediate resend within 60s -> 429 OTP_COOLDOWN with retryAfterSeconds
  const cooldownRes = await apiJson('/api/auth/register/send-otp', {
    body: { name: 'Người Dùng Mới', email, password, confirmPassword: password }
  });
  assert.equal(cooldownRes.status, 429);
  assert.equal(cooldownRes.data.code, 'OTP_COOLDOWN');
  assert.ok(Number(cooldownRes.data.retryAfterSeconds) >= 1 && Number(cooldownRes.data.retryAfterSeconds) <= 60);

  // 2d. Wrong OTP 5 times -> locks code on 5th wrong attempt (429 OTP_MAX_ATTEMPTS)
  const wrongCode = mail1.otpCode === '000000' ? '999999' : '000000';
  for (let i = 1; i <= 4; i++) {
    const badRes = await apiJson('/api/auth/register/verify', {
      body: { name: 'Người Dùng Mới', email, password, confirmPassword: password, otpCode: wrongCode }
    });
    assert.equal(badRes.status, 400);
    assert.equal(badRes.data.code, 'OTP_INVALID');
    assert.equal(badRes.data.attemptsRemaining, 5 - i);
  }
  const fifthBadRes = await apiJson('/api/auth/register/verify', {
    body: { name: 'Người Dùng Mới', email, password, confirmPassword: password, otpCode: wrongCode }
  });
  assert.equal(fifthBadRes.status, 429);
  assert.equal(fifthBadRes.data.code, 'OTP_MAX_ATTEMPTS');

  // Even the original valid code must now be rejected because the OTP was locked
  const afterLockRes = await apiJson('/api/auth/register/verify', {
    body: { name: 'Người Dùng Mới', email, password, confirmPassword: password, otpCode: mail1.otpCode }
  });
  assert.equal(afterLockRes.status, 400);
  assert.equal(afterLockRes.data.code, 'OTP_NOT_FOUND');

  // 2e. Backdate previous OTP created_at by 65s to issue a 2nd OTP, then force-expire it -> OTP_EXPIRED
  await db.run('UPDATE email_otps SET created_at = ? WHERE id = ?', new Date(Date.now() - 65_000).toISOString(), dbOtpRow1.id);

  const sendRes2 = await apiJson('/api/auth/register/send-otp', {
    body: { name: 'Người Dùng Mới', email, password, confirmPassword: password }
  });
  assert.equal(sendRes2.status, 200);
  const mail2 = mailerService.getLastSentEmail(email);
  const dbOtpRow2 = await db.get('SELECT * FROM email_otps WHERE email = ? ORDER BY id DESC LIMIT 1', email);
  await db.run('UPDATE email_otps SET expires_at = ? WHERE id = ?', new Date(Date.now() - 5_000).toISOString(), dbOtpRow2.id);

  const expiredRes = await apiJson('/api/auth/register/verify', {
    body: { name: 'Người Dùng Mới', email, password, confirmPassword: password, otpCode: mail2.otpCode }
  });
  assert.equal(expiredRes.status, 400);
  assert.equal(expiredRes.data.code, 'OTP_EXPIRED');

  // 2f. Issue 3rd OTP -> verify succeeds with role mass-assignment blocked, email_verified=1, plain_password=NULL, HttpOnly cookie set
  await db.run('UPDATE email_otps SET created_at = ? WHERE id = ?', new Date(Date.now() - 65_000).toISOString(), dbOtpRow2.id);

  const sendRes3 = await apiJson('/api/auth/register/send-otp', {
    body: { name: 'Người Dùng Mới', email, password, confirmPassword: password }
  });
  assert.equal(sendRes3.status, 200);
  const mail3 = mailerService.getLastSentEmail(email);

  const verifyRes = await apiJson('/api/auth/register/verify', {
    body: {
      name: 'Người Dùng Mới',
      email,
      password,
      confirmPassword: password,
      otpCode: mail3.otpCode,
      role: 'admin' // mass assignment attempt must be stripped
    }
  });
  assert.equal(verifyRes.status, 201);
  assert.equal(verifyRes.data.success, true);
  assert.equal(verifyRes.data.user.email, email);
  assert.equal(verifyRes.data.user.role, 'user');
  assert.equal(verifyRes.data.user.emailVerified, true);
  assert.ok(verifyRes.data.user.token);
  assert.match(verifyRes.setCookie, /traveltrip_session=/);
  assert.match(verifyRes.setCookie, /HttpOnly/i);

  const createdUser = await db.get('SELECT role, email_verified, plain_password FROM users WHERE email = ?', email);
  assert.equal(createdUser.role, 'user');
  assert.equal(createdUser.email_verified, 1);
  assert.equal(createdUser.plain_password, password);

  // 2g. Replay attempt with the same OTP must fail
  const replayRes = await apiJson('/api/auth/register/verify', {
    body: { name: 'Người Dùng Mới', email, password, confirmPassword: password, otpCode: mail3.otpCode }
  });
  assert.equal(replayRes.status, 409);

  // Also test hourly rate limit (5 sends/60m per email) directly in otpService
  const spamEmail = 'ratelimit.test@gmail.com';
  const baseNow = Date.now();
  for (let i = 0; i < 5; i++) {
    await otpService.issueOtp({
      email: spamEmail,
      purpose: 'register',
      ipAddress: `10.0.0.${i + 1}`,
      nowMs: baseNow + i * 70_000
    });
  }
  await assert.rejects(async () => await otpService.issueOtp({
      email: spamEmail,
      purpose: 'register',
      ipAddress: '10.0.0.99',
      nowMs: baseNow + 6 * 70_000
    }),
    (err) => err.code === 'OTP_RATE_LIMIT_EMAIL' && err.statusCode === 429
  );
});

test('3. Forgot Password OTP: clear 404/403 UX, case-insensitive lookup, reset flow, session revocation & admin protection', async () => {
  mailerService.clearSentEmails();
  const db = getDb();
  const userEmail = 'newuser.otp@gmail.com';
  const oldPassword = 'StrongPass123!';
  const newPassword = 'NewSecurePass456!';

  // 3a. Login as regular user to obtain an active session token before reset
  const loginBefore = await apiJson('/api/auth/login', {
    body: { email: userEmail, password: oldPassword }
  });
  assert.equal(loginBefore.status, 200);
  const oldToken = loginBefore.data.user.token;

  const meBefore = await apiJson('/api/auth/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${oldToken}` }
  });
  assert.equal(meBefore.status, 200);

  // 3b. Non-existent email returns clear 404 EMAIL_NOT_FOUND and sends ZERO emails
  const ghostRes = await apiJson('/api/auth/forgot-password/send-otp', {
    body: { email: 'does.not.exist.anywhere@gmail.com' }
  });
  assert.equal(ghostRes.status, 404);
  assert.equal(ghostRes.data.code, 'EMAIL_NOT_FOUND');
  assert.equal(mailerService.getSentEmails().length, 0);

  // 3b2. Locked user account returns 403 ACCOUNT_LOCKED and sends ZERO emails
  const lockedEmail = 'locked.user@gmail.com';
  await db.run(`
    INSERT INTO users (name, email, password, role, is_active, email_verified)
    VALUES (?, ?, ?, 'user', 0, 1)
  `, 'Locked User', lockedEmail, bcrypt.hashSync('LockedPass123!', 8));
  const lockedRes = await apiJson('/api/auth/forgot-password/send-otp', {
    body: { email: lockedEmail }
  });
  assert.equal(lockedRes.status, 403);
  assert.equal(lockedRes.data.code, 'ACCOUNT_LOCKED');
  assert.equal(mailerService.getSentEmails().length, 0);

  // 3c. Admin email returns 403 ADMIN_RESET_FORBIDDEN, sends ZERO emails, and creates ZERO OTP rows
  const adminForgotRes = await apiJson('/api/auth/forgot-password/send-otp', {
    body: { email: adminEmail }
  });
  assert.equal(adminForgotRes.status, 403);
  assert.equal(adminForgotRes.data.code, 'ADMIN_RESET_FORBIDDEN');
  assert.equal(mailerService.getSentEmails().length, 0);
  const adminOtpCount = (await db.get('SELECT COUNT(*) AS c FROM email_otps WHERE email = ?', adminEmail)).c;
  assert.equal(adminOtpCount, 0);

  // Attempting to reset admin password directly is explicitly blocked with 403 ADMIN_RESET_FORBIDDEN
  const adminResetRes = await apiJson('/api/auth/forgot-password/reset', {
    body: { email: adminEmail, otpCode: '123456', newPassword, confirmPassword: newPassword }
  });
  assert.equal(adminResetRes.status, 403);
  assert.equal(adminResetRes.data.code, 'ADMIN_RESET_FORBIDDEN');

  // 3d. Regular active user requests password reset OTP (even with mixed-case input)
  const sendResetRes = await apiJson('/api/v1/auth/forgot-password/send-otp', {
    body: { email: '  NewUser.OTP@Gmail.com  ' }
  });
  assert.equal(sendResetRes.status, 200);
  assert.equal(sendResetRes.data.success, true);
  assert.equal(sendResetRes.data.expiresInSeconds, 600);
  assert.equal(sendResetRes.data.resendCooldownSeconds, 60);

  const resetMail = mailerService.getLastSentEmail(userEmail);
  assert.ok(resetMail, 'Expected password reset OTP email');
  assert.equal(resetMail.purpose, 'reset_password');
  assert.match(resetMail.otpCode, /^\d{6}$/);

  // 3e. Reset password with valid OTP
  const resetRes = await apiJson('/api/v1/auth/forgot-password/reset', {
    body: {
      email: userEmail,
      otpCode: resetMail.otpCode,
      newPassword,
      confirmPassword: newPassword
    }
  });
  assert.equal(resetRes.status, 200);
  assert.equal(resetRes.data.success, true);

  // 3f. Old session MUST be revoked
  const meAfter = await apiJson('/api/auth/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${oldToken}` }
  });
  assert.equal(meAfter.status, 401);

  // 3g. Old password fails, new password succeeds, plain_password updated to newPassword for regular user
  const loginOld = await apiJson('/api/auth/login', {
    body: { email: userEmail, password: oldPassword }
  });
  assert.equal(loginOld.status, 401);

  const loginNew = await apiJson('/api/auth/login', {
    body: { email: userEmail, password: newPassword }
  });
  assert.equal(loginNew.status, 200);
  assert.equal(loginNew.data.user.email, userEmail);

  const userRow = await db.get('SELECT plain_password FROM users WHERE email = ?', userEmail);
  assert.equal(userRow.plain_password, newPassword);

  // 3h. Replaying the same reset OTP fails (single-use)
  const replayReset = await apiJson('/api/v1/auth/forgot-password/reset', {
    body: {
      email: userEmail,
      otpCode: resetMail.otpCode,
      newPassword: 'AnotherPassword789!',
      confirmPassword: 'AnotherPassword789!'
    }
  });
  assert.equal(replayReset.status, 400);
  assert.equal(replayReset.data.code, 'OTP_NOT_FOUND');
});

test('4. Frontend 2-step OTP markup & config hygiene (.env.example, .gitignore)', () => {
  const root = path.join(__dirname, '..');
  const regHtml = fs.readFileSync(path.join(root, 'public', 'register.html'), 'utf8');
  const loginHtml = fs.readFileSync(path.join(root, 'public', 'login.html'), 'utf8');
  const envExample = fs.readFileSync(path.join(root, '.env.example'), 'utf8');
  const gitignore = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');

  // Register 2-step elements + stepper + 6-box segmented OTP + dark-mode role notice
  for (const id of [
    'reg-stepper', 'reg-stepper-1', 'reg-stepper-2',
    'reg-step-1', 'reg-step-2', 'reg-otp-email-display', 'reg-change-email-btn',
    'reg-otp-expiry-timer', 'reg-otp-code', 'reg-otp-digits',
    'reg-otp-feedback', 'reg-verify-btn', 'reg-resend-otp-btn', 'reg-edit-info-btn'
  ]) {
    assert.ok(regHtml.includes(`id="${id}"`), `Missing #${id} in public/register.html`);
  }
  assert.ok(regHtml.includes('class="auth-role-notice"'), 'Role notice must use .auth-role-notice class for Dark Mode');
  assert.ok(!regHtml.includes('background:#f0fdf4'), 'Inline light-only role notice background must be removed');
  assert.equal((regHtml.match(/class="otp-digit"/g) || []).length, 6, 'register.html must render 6 .otp-digit boxes');

  // Login forgot-password 3-step elements + stepper + 10-min timer + segmented 6-box OTP + #forgot-password-box placed OUTSIDE #login-form
  for (const id of [
    'forgot-password-box', 'forgot-stepper', 'forgot-stepper-1', 'forgot-stepper-2', 'forgot-stepper-3',
    'forgot-step-1', 'forgot-step-2', 'forgot-step-3',
    'forgot-email', 'forgot-send-otp-btn', 'forgot-otp-expiry-timer',
    'forgot-otp-code', 'forgot-otp-digits', 'forgot-verify-otp-btn',
    'forgot-verified-email-display', 'forgot-new-password', 'forgot-confirm-password',
    'forgot-reset-btn', 'forgot-resend-otp-btn', 'forgot-back-step1-btn', 'forgot-back-step1-from-3-btn'
  ]) {
    assert.ok(loginHtml.includes(`id="${id}"`), `Missing #${id} in public/login.html`);
  }
  assert.equal((loginHtml.match(/class="otp-digit"/g) || []).length, 6, 'login.html must render 6 .otp-digit boxes');
  const step2Idx = loginHtml.indexOf('id="forgot-step-2"');
  const step3Idx = loginHtml.indexOf('id="forgot-step-3"');
  const newPassIdx = loginHtml.indexOf('id="forgot-new-password"');
  assert.ok(step2Idx > 0 && step3Idx > step2Idx && newPassIdx > step3Idx, '#forgot-new-password must live inside #forgot-step-3, not #forgot-step-2');

  // CSS specificity guards against forms.css & dark-mode-fixes.css overriding .otp-digit
  const formsCss = fs.readFileSync(path.join(root, 'public', 'css', '06-components', 'forms.css'), 'utf8');
  const darkFixCss = fs.readFileSync(path.join(root, 'public', 'css', '08-utilities', 'dark-mode-fixes.css'), 'utf8');
  assert.ok(formsCss.includes('input[type="text"]:not(.otp-digit)'), 'forms.css must exclude .otp-digit');
  assert.ok(darkFixCss.includes('input[type="text"]:not(.otp-digit)'), 'dark-mode-fixes.css must exclude .otp-digit');
  const formCloseIdx = loginHtml.indexOf('</form>');
  const forgotBoxIdx = loginHtml.indexOf('id="forgot-password-box"');
  assert.ok(formCloseIdx > 0 && forgotBoxIdx > formCloseIdx, '#forgot-password-box must be outside <form id="login-form">');

  // .env.example must define Brevo OTP vars with EMPTY secret values
  assert.match(envExample, /^BREVO_API_KEY=\s*$/m);
  assert.match(envExample, /^MAIL_FROM_EMAIL=\s*$/m);
  assert.match(envExample, /^MAIL_FROM_NAME=Travel Trip\s*$/m);
  assert.match(envExample, /^AUTH_REQUIRE_EMAIL_OTP=true\s*$/m);
  assert.ok(!envExample.includes('xkeysib-'), '.env.example must NEVER contain a real Brevo API key');

  // .env.local must remain gitignored
  assert.match(gitignore, /^\.env\.local\s*$/m);
});

test('5. Admin Users plain_password visibility: OTP/non-OTP registration, OTP password reset & immediate wipe on Admin promotion', async () => {
  mailerService.clearSentEmails();
  const db = getDb();

  // Admin logs in via admin portal
  const adminLogin = await apiJson('/api/auth/admin/login', {
    body: { email: adminEmail, password: 'AdminPass123!' }
  });
  assert.equal(adminLogin.status, 200);
  const adminHeaders = { Authorization: `Bearer ${adminLogin.data.user.token}` };

  // 5a. Existing OTP-registered user (who reset password to NewSecurePass456! in Test 3) has updated plain_password in GET /api/admin/users
  const listRes1 = await apiJson('/api/admin/users', { method: 'GET', headers: adminHeaders });
  assert.equal(listRes1.status, 200);
  const otpUserEntry = listRes1.data.data.find(u => u.email === 'newuser.otp@gmail.com');
  assert.ok(otpUserEntry, 'OTP-registered user must appear in GET /api/admin/users');
  assert.equal(otpUserEntry.plain_password, 'NewSecurePass456!');
  assert.equal(otpUserEntry.password, undefined, 'Bcrypt hash must never be leaked');

  const adminEntry = listRes1.data.data.find(u => u.email === adminEmail);
  assert.ok(adminEntry);
  assert.equal(adminEntry.plain_password, null, 'Admin account plain_password must always be null');

  // 5b. Register a new user WITHOUT OTP (AUTH_REQUIRE_EMAIL_OTP=false) -> plain_password also stored & visible to Admin
  const prevOtpFlag = process.env.AUTH_REQUIRE_EMAIL_OTP;
  const nonOtpEmail = 'direct.user@gmail.com';
  const nonOtpPass = 'DirectPass@2026!';
  try {
    process.env.AUTH_REQUIRE_EMAIL_OTP = 'false';
    const regDirect = await apiJson('/api/auth/register', {
      body: { name: 'Direct User', email: nonOtpEmail, password: nonOtpPass, confirmPassword: nonOtpPass }
    });
    assert.equal(regDirect.status, 201);
  } finally {
    process.env.AUTH_REQUIRE_EMAIL_OTP = prevOtpFlag;
  }

  const listRes2 = await apiJson('/api/admin/users', { method: 'GET', headers: adminHeaders });
  assert.equal(listRes2.status, 200);
  const directUserEntry = listRes2.data.data.find(u => u.email === nonOtpEmail);
  assert.ok(directUserEntry);
  assert.equal(directUserEntry.plain_password, nonOtpPass);
  assert.equal(directUserEntry.password, undefined);

  // 5c. Promote that regular user to Admin -> plain_password MUST be wiped to NULL immediately in DB and API
  const promoteRes = await apiJson(`/api/admin/users/${directUserEntry.id}/permissions`, {
    method: 'PUT',
    headers: adminHeaders,
    body: { role: 'admin', adminRole: 'content_admin' }
  });
  assert.equal(promoteRes.status, 200);
  assert.equal(promoteRes.data.data.role, 'admin');

  const promotedDbRow = await db.get('SELECT role, plain_password FROM users WHERE id = ?', directUserEntry.id);
  assert.equal(promotedDbRow.role, 'admin');
  assert.equal(promotedDbRow.plain_password, null, 'Promoting user to admin must immediately wipe plain_password to NULL');

  const listRes3 = await apiJson('/api/admin/users', { method: 'GET', headers: adminHeaders });
  assert.equal(listRes3.status, 200);
  const promotedApiEntry = listRes3.data.data.find(u => u.id === directUserEntry.id);
  assert.ok(promotedApiEntry);
  assert.equal(promotedApiEntry.role, 'admin');
  assert.equal(promotedApiEntry.plain_password, null);
});

test('6. Forgot Password 3-step OTP flow (send-otp -> verify-otp -> reset with single-use resetToken)', async () => {
  mailerService.clearSentEmails();
  const db = getDb();

  // Create a fresh regular user for 3-step testing
  const step3Email = 'three.step.user@gmail.com';
  const passInitial = 'StepInit@2026!';
  const passFinal = 'StepFinal@2027!';
  const prevOtpFlag = process.env.AUTH_REQUIRE_EMAIL_OTP;
  try {
    process.env.AUTH_REQUIRE_EMAIL_OTP = 'false';
    const regRes = await apiJson('/api/auth/register', {
      body: { name: 'Three Step User', email: step3Email, password: passInitial, confirmPassword: passInitial }
    });
    assert.equal(regRes.status, 201);
  } finally {
    process.env.AUTH_REQUIRE_EMAIL_OTP = prevOtpFlag;
  }

  // Obtain an active session before reset to confirm session revocation later
  const loginBefore = await apiJson('/api/auth/login', {
    body: { email: step3Email, password: passInitial }
  });
  assert.equal(loginBefore.status, 200);
  const oldSessionToken = loginBefore.data.user.token;

  // 6.1. Admin calling /forgot-password/verify-otp must be blocked with 403 ADMIN_RESET_FORBIDDEN
  const adminVerifyRes = await apiJson('/api/auth/forgot-password/verify-otp', {
    body: { email: adminEmail, otpCode: '123456' }
  });
  assert.equal(adminVerifyRes.status, 403);
  assert.equal(adminVerifyRes.data.code, 'ADMIN_RESET_FORBIDDEN');

  // 6.2. Step 1: Send OTP
  const sendRes = await apiJson('/api/auth/forgot-password/send-otp', {
    body: { email: step3Email }
  });
  assert.equal(sendRes.status, 200);
  const sentMail = mailerService.getLastSentEmail(step3Email);
  assert.ok(sentMail && /^\d{6}$/.test(sentMail.otpCode));

  // 6.3. Step 2 (wrong OTP): returns 400 OTP_INVALID, increments attempts, returns NO resetToken
  const wrongOtp = sentMail.otpCode === '111111' ? '222222' : '111111';
  const badVerifyRes = await apiJson('/api/auth/forgot-password/verify-otp', {
    body: { email: step3Email, otpCode: wrongOtp }
  });
  assert.equal(badVerifyRes.status, 400);
  assert.equal(badVerifyRes.data.code, 'OTP_INVALID');
  assert.equal(badVerifyRes.data.attemptsRemaining, 4);
  assert.equal(badVerifyRes.data.resetToken, undefined);

  const otpRowAfterFail = await db.get('SELECT attempts, used_at FROM email_otps WHERE email = ? ORDER BY id DESC LIMIT 1', step3Email);
  assert.equal(otpRowAfterFail.attempts, 1);
  assert.equal(otpRowAfterFail.used_at, null);

  // 6.4. Step 2 (valid OTP): returns 200 + resetToken (hashed in SQLite), and OTP cannot be reused
  const okVerifyRes = await apiJson('/api/auth/forgot-password/verify-otp', {
    body: { email: step3Email, otpCode: sentMail.otpCode }
  });
  assert.equal(okVerifyRes.status, 200);
  assert.equal(okVerifyRes.data.success, true);
  assert.ok(typeof okVerifyRes.data.resetToken === 'string' && okVerifyRes.data.resetToken.length >= 64);
  const resetToken = okVerifyRes.data.resetToken;

  // DB stores SHA-256 hash, NEVER plaintext resetToken
  const tokenRow = await db.get('SELECT token_hash, used_at FROM password_reset_tokens WHERE email = ? ORDER BY id DESC LIMIT 1', step3Email);
  assert.ok(tokenRow);
  assert.notEqual(tokenRow.token_hash, resetToken);
  assert.equal(tokenRow.token_hash.length, 64);
  assert.equal(tokenRow.used_at, null);

  // Reusing the same OTP a second time fails
  const reuseOtpRes = await apiJson('/api/auth/forgot-password/verify-otp', {
    body: { email: step3Email, otpCode: sentMail.otpCode }
  });
  assert.equal(reuseOtpRes.status, 400);
  assert.equal(reuseOtpRes.data.code, 'OTP_NOT_FOUND');

  // 6.5. Step 3 with weak password or mismatched confirmPassword -> 400 and resetToken REMAINS VALID!
  const weakResetRes = await apiJson('/api/auth/forgot-password/reset', {
    body: { email: step3Email, resetToken, newPassword: 'weak', confirmPassword: 'weak' }
  });
  assert.equal(weakResetRes.status, 400);

  const mismatchResetRes = await apiJson('/api/auth/forgot-password/reset', {
    body: { email: step3Email, resetToken, newPassword: passFinal, confirmPassword: 'DifferentPass@2027!' }
  });
  assert.equal(mismatchResetRes.status, 400);

  // Using the valid resetToken for a DIFFERENT email must be rejected (and still not burn the original token)
  const wrongEmailResetRes = await apiJson('/api/auth/forgot-password/reset', {
    body: { email: 'newuser.otp@gmail.com', resetToken, newPassword: passFinal, confirmPassword: passFinal }
  });
  assert.equal(wrongEmailResetRes.status, 400);
  assert.equal(wrongEmailResetRes.data.code, 'RESET_TOKEN_INVALID');

  // 6.6. Step 3 with valid strong password + SAME resetToken -> 200, revokes old sessions, updates plain_password, new login succeeds
  const finalResetRes = await apiJson('/api/auth/forgot-password/reset', {
    body: { email: step3Email, resetToken, newPassword: passFinal, confirmPassword: passFinal }
  });
  assert.equal(finalResetRes.status, 200);
  assert.equal(finalResetRes.data.success, true);

  const meOldRes = await apiJson('/api/auth/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${oldSessionToken}` }
  });
  assert.equal(meOldRes.status, 401);

  const loginNewRes = await apiJson('/api/auth/login', {
    body: { email: step3Email, password: passFinal }
  });
  assert.equal(loginNewRes.status, 200);

  const updatedRow = await db.get('SELECT plain_password FROM users WHERE email = ?', step3Email);
  assert.equal(updatedRow.plain_password, passFinal);

  // 6.7. Replaying the already-used resetToken must be rejected with 400 RESET_TOKEN_INVALID
  const replayTokenRes = await apiJson('/api/auth/forgot-password/reset', {
    body: { email: step3Email, resetToken, newPassword: 'AnotherStrong@2028!', confirmPassword: 'AnotherStrong@2028!' }
  });
  assert.equal(replayTokenRes.status, 400);
  assert.equal(replayTokenRes.data.code, 'RESET_TOKEN_INVALID');
});

test('7. Fail-closed OTP policy, pre-check MAIL_NOT_CONFIGURED preserving tokens, zero-width email normalization & ACCOUNT_DELETED', async () => {
  mailerService.clearSentEmails();
  const db = getDb();

  const savedRequireOtp = process.env.AUTH_REQUIRE_EMAIL_OTP;
  const savedTransport = process.env.MAIL_TRANSPORT;
  const savedBrevoKey = process.env.BREVO_API_KEY;
  const savedFromEmail = process.env.MAIL_FROM_EMAIL;

  // 7.1. Unset AUTH_REQUIRE_EMAIL_OTP + missing BREVO_API_KEY -> fail-closed: requireEmailOtp=true, mailConfigured=false, direct /register blocked 400 OTP_REQUIRED
  try {
    delete process.env.AUTH_REQUIRE_EMAIL_OTP;
    process.env.MAIL_TRANSPORT = 'brevo';
    process.env.BREVO_API_KEY = '';
    process.env.MAIL_FROM_EMAIL = '';

    const cfgRes = await apiJson('/api/auth/config', { method: 'GET' });
    assert.equal(cfgRes.status, 200);
    assert.equal(cfgRes.data.requireEmailOtp, true);
    assert.equal(cfgRes.data.mailConfigured, false);
    assert.ok(!cfgRes.rawText.includes('xkeysib-'));

    const directRegRes = await apiJson('/api/auth/register', {
      body: {
        name: 'Fail Closed User',
        email: 'failclosed@gmail.com',
        password: 'StrongPass@2026!',
        confirmPassword: 'StrongPass@2026!'
      }
    });
    assert.equal(directRegRes.status, 400);
    assert.equal(directRegRes.data.code, 'OTP_REQUIRED');
    const createdAcc = await db.get('SELECT id FROM users WHERE email = ?', 'failclosed@gmail.com');
    assert.equal(createdAcc, undefined, 'Account MUST NOT be created when OTP is required');

    // 7.2. Mail unconfigured -> /register/send-otp returns 503 MAIL_NOT_CONFIGURED WITHOUT writing garbage to email_otps
    const regOtpCountBefore = (await db.get('SELECT COUNT(*) AS c FROM email_otps WHERE email = ?', 'failclosed@gmail.com')).c;
    const regSendFail = await apiJson('/api/auth/register/send-otp', {
      body: {
        name: 'Fail Closed User',
        email: 'failclosed@gmail.com',
        password: 'StrongPass@2026!',
        confirmPassword: 'StrongPass@2026!'
      }
    });
    assert.equal(regSendFail.status, 503);
    assert.equal(regSendFail.data.code, 'MAIL_NOT_CONFIGURED');
    const regOtpCountAfter = (await db.get('SELECT COUNT(*) AS c FROM email_otps WHERE email = ?', 'failclosed@gmail.com')).c;
    assert.equal(regOtpCountAfter, regOtpCountBefore, 'Must not insert garbage OTP when mail is unconfigured');

    // Also pre-create an active OTP & reset token for existing user, then call /forgot-password/send-otp while unconfigured -> must return 503 WITHOUT invalidating them
    const existingEmail = 'three.step.user@gmail.com';
    const existingUser = await db.get('SELECT id FROM users WHERE email = ?', existingEmail);
    await db.run('DELETE FROM email_otps WHERE email = ?', existingEmail);
    const activeOtp = await otpService.issueOtp({
      email: existingEmail,
      purpose: 'reset_password',
      nowMs: Date.now() - 120_000,
      db
    });
    const activeToken = await otpService.issuePasswordResetToken({
      userId: existingUser.id,
      email: existingEmail,
      otpId: activeOtp.id,
      db
    });

    const forgotSendFail = await apiJson('/api/auth/forgot-password/send-otp', {
      body: { email: existingEmail }
    });
    assert.equal(forgotSendFail.status, 503);
    assert.equal(forgotSendFail.data.code, 'MAIL_NOT_CONFIGURED');

    const otpAfterFail = await db.get('SELECT used_at FROM email_otps WHERE id = ?', activeOtp.id);
    const tokenAfterFail = await db.get('SELECT used_at FROM password_reset_tokens WHERE id = ?', activeToken.id);
    assert.equal(otpAfterFail.used_at, null, 'Existing active OTP must NOT be invalidated by MAIL_NOT_CONFIGURED');
    assert.equal(tokenAfterFail.used_at, null, 'Existing active resetToken must NOT be invalidated by MAIL_NOT_CONFIGURED');
  } finally {
    process.env.AUTH_REQUIRE_EMAIL_OTP = savedRequireOtp;
    process.env.MAIL_TRANSPORT = savedTransport;
    process.env.BREVO_API_KEY = savedBrevoKey;
    process.env.MAIL_FROM_EMAIL = savedFromEmail;
  }

  // 7.3. Email with uppercase, spaces, and zero-width (\u200B) / NBSP (\u00A0) still finds user in /forgot-password/send-otp
  const zwEmailClean = 'zerowidth.user@gmail.com';
  await db.run(`
    INSERT INTO users (name, email, password, plain_password, role, is_active, email_verified)
    VALUES (?, ?, ?, ?, 'user', 1, 1)
  `, 'Zero Width User', `\u200B ${zwEmailClean.toUpperCase()} `, bcrypt.hashSync('ZwPass@2026!', 8), 'ZwPass@2026!');

  const zwForgotRes = await apiJson('/api/auth/forgot-password/send-otp', {
    body: { email: ` \u200B\u00A0ZeroWidth.User@Gmail.com\uFEFF ` }
  });
  assert.equal(zwForgotRes.status, 200);
  assert.equal(zwForgotRes.data.success, true);
  const zwMail = mailerService.getLastSentEmail(zwEmailClean);
  assert.ok(zwMail && /^\d{6}$/.test(zwMail.otpCode), 'Expected OTP email delivered to normalized email');

  // Verify initSchema() idempotent email normalization cleans the legacy DB row
  await initSchema();
  const normalizedUserRow = await db.get('SELECT email FROM users WHERE LOWER(TRIM(email)) = ? OR email = ?', zwEmailClean, zwEmailClean);
  assert.equal(normalizedUserRow.email, zwEmailClean);

  // 7.4. Soft-deleted user returns 403 ACCOUNT_DELETED (NOT 404 EMAIL_NOT_FOUND) on send-otp & verify-otp
  const deletedEmail = 'soft.deleted@gmail.com';
  await db.run(`
    INSERT INTO users (name, email, password, role, is_active, deleted_at)
    VALUES (?, ?, ?, 'user', 0, datetime('now'))
  `, 'Deleted User', deletedEmail, bcrypt.hashSync('DelPass@2026!', 8));

  const delSendRes = await apiJson('/api/auth/forgot-password/send-otp', {
    body: { email: deletedEmail }
  });
  assert.equal(delSendRes.status, 403);
  assert.equal(delSendRes.data.code, 'ACCOUNT_DELETED');

  const delVerifyRes = await apiJson('/api/auth/forgot-password/verify-otp', {
    body: { email: deletedEmail, otpCode: '123456' }
  });
  assert.equal(delVerifyRes.status, 403);
  assert.equal(delVerifyRes.data.code, 'ACCOUNT_DELETED');
});
