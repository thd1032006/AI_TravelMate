'use strict';
/**
 * backend/services/mailer.service.js
 * Transactional email delivery via Brevo HTTP API v3 (HTTPS port 443, built-in fetch).
 * Supports MAIL_TRANSPORT=memory and custom fetcher injection for deterministic automated tests.
 * Never logs BREVO_API_KEY or raw OTP codes.
 */

const BREVO_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';
const DEFAULT_TIMEOUT_MS = 12000;

const memoryOutbox = [];
let customFetcher = null;

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[ch]);
}

function redactSecrets(message, secretKey = '', otpCode = '') {
  let out = String(message || '').replace(/xkeysib-[A-Za-z0-9_-]+/g, '[REDACTED_BREVO_KEY]');
  if (secretKey && secretKey.length >= 6) {
    out = out.split(secretKey).join('[REDACTED_BREVO_KEY]');
  }
  if (otpCode && String(otpCode).length >= 4) {
    out = out.split(String(otpCode)).join('[REDACTED_OTP]');
  }
  return out.slice(0, 400);
}

function buildMailerError(code, statusCode, message) {
  const err = new Error(message);
  err.code = code;
  err.statusCode = statusCode;
  return err;
}

function getMailConfig(env = process.env) {
  return {
    transport: String(env?.MAIL_TRANSPORT || 'brevo').trim().toLowerCase(),
    apiKey: String(env?.BREVO_API_KEY || '').trim(),
    fromEmail: String(env?.MAIL_FROM_EMAIL || '').trim(),
    fromName: String(env?.MAIL_FROM_NAME || 'Travel Trip').trim() || 'Travel Trip'
  };
}

function isMailConfigured(env = process.env) {
  const cfg = getMailConfig(env);
  if (cfg.transport === 'memory') return true;
  return Boolean(cfg.apiKey) && Boolean(cfg.fromEmail);
}

function setCustomFetcher(fn) {
  customFetcher = typeof fn === 'function' ? fn : null;
}

function getSentEmails() {
  return memoryOutbox.slice();
}

function getLastSentEmail(toEmail = '') {
  const clean = String(toEmail || '').trim().toLowerCase();
  for (let i = memoryOutbox.length - 1; i >= 0; i--) {
    if (!clean || memoryOutbox[i].toEmail.toLowerCase() === clean) {
      return memoryOutbox[i];
    }
  }
  return null;
}

function clearSentEmails() {
  memoryOutbox.length = 0;
}

function buildOtpEmailHtml({ heading, greetingName, introText, otpCode, ttlMinutes, securityNote }) {
  const safeName = escapeHtml(greetingName || 'bạn');
  const safeHeading = escapeHtml(heading);
  const safeIntro = escapeHtml(introText);
  const safeOtp = escapeHtml(otpCode);
  const safeTtl = escapeHtml(String(ttlMinutes));
  const safeNote = escapeHtml(securityNote);

  return `<!DOCTYPE html>
<html lang="vi">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:24px;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
    <tr>
      <td style="background:linear-gradient(135deg,#0d9488,#0284c7);padding:24px 28px;color:#ffffff;">
        <div style="font-size:13px;letter-spacing:0.5px;text-transform:uppercase;opacity:0.9;font-weight:600;">Travel Trip · Xác minh bảo mật</div>
        <h1 style="margin:8px 0 0;font-size:22px;line-height:1.3;font-weight:700;">${safeHeading}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:28px;">
        <p style="margin:0 0 14px;font-size:15px;line-height:1.6;">Xin chào <strong>${safeName}</strong>,</p>
        <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#334155;">${safeIntro}</p>
        <div style="background:#f0fdfa;border:1.5px dashed #14b8a6;border-radius:12px;padding:18px;text-align:center;margin:0 0 20px;">
          <div style="font-size:12px;color:#0f766e;text-transform:uppercase;letter-spacing:1px;font-weight:600;margin-bottom:8px;">Mã xác minh 6 chữ số của bạn</div>
          <div style="font-size:34px;font-weight:800;letter-spacing:8px;color:#0f172a;font-family:'Courier New',monospace;">${safeOtp}</div>
          <div style="font-size:13px;color:#475569;margin-top:8px;">Mã có hiệu lực trong <strong>${safeTtl} phút</strong> và chỉ dùng 1 lần.</div>
        </div>
        <p style="margin:0 0 12px;font-size:13px;line-height:1.6;color:#64748b;">${safeNote}</p>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;">
        <p style="margin:0;font-size:12px;color:#94a3b8;">Email tự động từ hệ thống Travel Trip. Vui lòng không chia sẻ mã xác minh này cho bất kỳ ai, kể cả nhân viên hỗ trợ.</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendEmail({
  toEmail,
  toName = '',
  subject,
  htmlContent,
  textContent,
  meta = {},
  fetcher = null,
  env = process.env
}) {
  const cleanTo = String(toEmail || '').trim().toLowerCase();
  if (!cleanTo || !cleanTo.includes('@')) {
    throw buildMailerError('INVALID_RECIPIENT', 400, 'Địa chỉ email người nhận không hợp lệ.');
  }

  const cfg = getMailConfig(env);
  const senderEmail = cfg.fromEmail || 'noreply@traveltrip.local';
  const payload = {
    sender: {
      name: cfg.fromName,
      email: senderEmail
    },
    to: [
      {
        email: cleanTo,
        ...(toName && String(toName).trim() ? { name: String(toName).trim() } : {})
      }
    ],
    subject: String(subject || '').trim(),
    htmlContent: String(htmlContent || ''),
    textContent: String(textContent || '')
  };

  if (cfg.transport === 'memory' && !fetcher && !customFetcher) {
    const record = {
      id: `mem-${Date.now()}-${memoryOutbox.length + 1}`,
      toEmail: cleanTo,
      toName: String(toName || '').trim(),
      subject: payload.subject,
      htmlContent: payload.htmlContent,
      textContent: payload.textContent,
      payload,
      otpCode: meta.otpCode || null,
      purpose: meta.purpose || null,
      sentAt: new Date().toISOString()
    };
    memoryOutbox.push(record);
    return { delivered: true, transport: 'memory', messageId: record.id };
  }

  if (!cfg.apiKey || !cfg.fromEmail) {
    throw buildMailerError(
      'MAIL_NOT_CONFIGURED',
      503,
      'Dịch vụ gửi email xác minh chưa được cấu hình đầy đủ trên máy chủ.'
    );
  }

  const activeFetch = fetcher || customFetcher || globalThis.fetch;
  if (typeof activeFetch !== 'function') {
    throw buildMailerError('MAIL_TRANSPORT_UNAVAILABLE', 503, 'Máy chủ chưa hỗ trợ HTTP fetch để gửi email.');
  }

  let response;
  try {
    response = await activeFetch(BREVO_ENDPOINT, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': cfg.apiKey
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS)
    });
  } catch (err) {
    const isTimeout = err?.name === 'TimeoutError' || err?.name === 'AbortError';
    const safeErr = redactSecrets(err?.message || 'NetworkError', cfg.apiKey, meta.otpCode);
    console.error(`[Mailer] Brevo send failed (${isTimeout ? 'timeout' : 'network'}): ${safeErr}`);
    throw buildMailerError(
      isTimeout ? 'MAIL_TIMEOUT' : 'MAIL_NETWORK_ERROR',
      503,
      'Không thể kết nối tới dịch vụ gửi email lúc này. Vui lòng thử lại sau ít giây.'
    );
  }

  if (!response.ok) {
    const rawBody = await response.text().catch(() => '');
    const safeBody = redactSecrets(rawBody, cfg.apiKey, meta.otpCode);
    console.error(`[Mailer] Brevo HTTP ${response.status}: ${safeBody}`);
    throw buildMailerError(
      'MAIL_DELIVERY_FAILED',
      503,
      'Không thể gửi email xác minh lúc này. Vui lòng kiểm tra địa chỉ email hoặc thử lại sau.'
    );
  }

  const resJson = await response.json().catch(() => ({}));
  return {
    delivered: true,
    transport: 'brevo',
    messageId: resJson?.messageId || null
  };
}

async function sendRegisterOtpEmail({ toEmail, toName = '', otpCode, ttlMinutes = 5, fetcher = null, env = process.env }) {
  const subject = `[Travel Trip] Mã xác minh đăng ký tài khoản (${ttlMinutes} phút)`;
  const htmlContent = buildOtpEmailHtml({
    heading: 'Xác minh địa chỉ Email đăng ký',
    greetingName: toName || 'bạn',
    introText: 'Cảm ơn bạn đã đăng ký tài khoản Travel Trip. Vui lòng nhập mã xác minh 6 chữ số dưới đây để hoàn tất tạo tài khoản:',
    otpCode,
    ttlMinutes,
    securityNote: 'Nếu bạn không thực hiện yêu cầu đăng ký tài khoản trên Travel Trip, bạn có thể bỏ qua email này một cách an toàn.'
  });
  const textContent = [
    `Xin chào ${toName || 'bạn'},`,
    '',
    `Mã xác minh đăng ký tài khoản Travel Trip của bạn là: ${otpCode}`,
    `Mã có hiệu lực trong ${ttlMinutes} phút và chỉ dùng 1 lần.`,
    '',
    'Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email và không chia sẻ mã cho bất kỳ ai.'
  ].join('\n');

  return sendEmail({
    toEmail,
    toName,
    subject,
    htmlContent,
    textContent,
    meta: { otpCode, purpose: 'register' },
    fetcher,
    env
  });
}

async function sendPasswordResetOtpEmail({ toEmail, toName = '', otpCode, ttlMinutes = 10, fetcher = null, env = process.env }) {
  const subject = `[Travel Trip] Mã xác minh đặt lại mật khẩu (${ttlMinutes} phút)`;
  const htmlContent = buildOtpEmailHtml({
    heading: 'Khôi phục mật khẩu tài khoản',
    greetingName: toName || 'bạn',
    introText: 'Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản Travel Trip gắn với email này. Nhập mã xác minh 6 chữ số bên dưới để tạo mật khẩu mới:',
    otpCode,
    ttlMinutes,
    securityNote: 'Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này — mật khẩu hiện tại của bạn vẫn được giữ nguyên an toàn.'
  });
  const textContent = [
    `Xin chào ${toName || 'bạn'},`,
    '',
    `Mã xác minh đặt lại mật khẩu Travel Trip của bạn là: ${otpCode}`,
    `Mã có hiệu lực trong ${ttlMinutes} phút và chỉ dùng 1 lần.`,
    '',
    'Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này và không chia sẻ mã cho bất kỳ ai.'
  ].join('\n');

  return sendEmail({
    toEmail,
    toName,
    subject,
    htmlContent,
    textContent,
    meta: { otpCode, purpose: 'reset_password' },
    fetcher,
    env
  });
}

module.exports = {
  BREVO_ENDPOINT,
  DEFAULT_TIMEOUT_MS,
  redactSecrets,
  getMailConfig,
  isMailConfigured,
  setCustomFetcher,
  getSentEmails,
  getLastSentEmail,
  clearSentEmails,
  sendEmail,
  sendRegisterOtpEmail,
  sendPasswordResetOtpEmail
};

