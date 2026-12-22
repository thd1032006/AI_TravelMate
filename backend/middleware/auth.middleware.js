'use strict';
/**
 * backend/middleware/auth.middleware.js
 * Security & Authorization Middleware
 */

const { validateSession } = require('../services/auth.service');
const { getUserAccess } = require('../services/rbac.service');
const { getDb } = require('../../database/db');

// In-memory rate limiter for login/sensitive endpoints
const loginAttempts = new Map(); // ip -> { count, resetTime }

function rateLimitLogin(req, res, next) {
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  const now = Date.now();
  const windowMs = 5 * 60 * 1000; // 5 minutes
  const maxAttempts = 12;

  let record = loginAttempts.get(ip);
  if (!record || now > record.resetTime) {
    record = { count: 0, resetTime: now + windowMs };
    loginAttempts.set(ip, record);
  }

  if (record.count >= maxAttempts) {
    const retryAfter = Math.ceil((record.resetTime - now) / 1000);
    return res.status(429).json({
      success: false,
      error: `Quá nhiều lần đăng nhập không thành công. Vui lòng thử lại sau ${retryAfter} giây.`,
      retryAfter
    });
  }

  // Hook into response to increment counter on failure
  res.on('finish', () => {
    if (res.statusCode === 401 || res.statusCode === 400 || res.statusCode === 403) {
      record.count++;
    } else if (res.statusCode === 200) {
      loginAttempts.delete(ip); // Reset on successful login
    }
  });

  next();
}

/**
 * Extract token from Authorization header or Cookie
 */
function extractToken(req) {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return auth.split(' ')[1];
  }
  // Check cookie if available
  if (req.headers.cookie) {
    const match = req.headers.cookie.match(/traveltrip_session=([^;]+)/);
    if (match) {
      try { return decodeURIComponent(match[1]); }
      catch { return null; }
    }
  }
  return null;
}

/**
 * requireAuth: Ensures caller has a valid, active server session in DB
 */
async function requireAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ success: false, error: 'Vui lòng đăng nhập để tiếp tục' });
    }

    const valid = await validateSession(token);
    if (!valid) {
      return res.status(401).json({ success: false, error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.' });
    }

    req.user = valid.user;
    req.sessionId = valid.sessionId;
    req.authPortal = valid.authPortal || null;
    req.token = token;
    next();
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi xác thực phiên đăng nhập' });
  }
}

/**
 * requireAdmin: Ensures caller is authenticated, has 'admin' role in DB,
 * AND authenticated specifically through the Admin portal (sessions.auth_portal === 'admin').
 */
async function requireAdmin(req, res, next) {
  await requireAuth(req, res, async () => {
    try {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          code: 'ADMIN_ROLE_REQUIRED',
          error: '⛔ Bạn không có quyền truy cập vào chức năng Quản trị viên này.'
        });
      }
      if (req.authPortal !== 'admin') {
        return res.status(403).json({
          success: false,
          code: 'ADMIN_PORTAL_REAUTH_REQUIRED',
          adminLoginUrl: '/admin-login.html',
          error: '⛔ Phiên đăng nhập hiện tại chưa được xác thực qua cổng Quản trị viên. Vui lòng đăng nhập lại tại trang Quản trị viên.'
        });
      }
      const access = await getUserAccess(getDb(), req.user.id);
      if (!access.isAdmin) {
        return res.status(403).json({
          success: false,
          code: 'ADMIN_ROLE_REQUIRED',
          error: '⛔ Tài khoản không còn quyền Quản trị viên.'
        });
      }
      req.user.adminRole = access.adminRole;
      req.user.isSuperAdmin = access.isSuperAdmin;
      req.user.permissions = access.permissions;
      next();
    } catch (err) {
      return res.status(500).json({ success: false, error: 'Lỗi kiểm tra quyền quản trị viên' });
    }
  });
}

function requirePermission(permission) {
  return async (req, res, next) => {
    await requireAdmin(req, res, () => {
      if (!req.user?.permissions?.includes(permission)) {
        return res.status(403).json({
          success: false,
          code: 'PERMISSION_DENIED',
          requiredPermission: permission,
          error: '⛔ Tài khoản của bạn chưa được cấp quyền thực hiện thao tác quản trị này.'
        });
      }
      next();
    });
  };
}

function requireAnyPermission(permissions = []) {
  return async (req, res, next) => {
    await requireAdmin(req, res, () => {
      const ok = permissions.some(p => req.user?.permissions?.includes(p));
      if (!ok) {
        return res.status(403).json({
          success: false,
          code: 'PERMISSION_DENIED',
          requiredPermissions: permissions,
          error: '⛔ Tài khoản của bạn chưa được cấp quyền cho chức năng này.'
        });
      }
      next();
    });
  };
}

/**
 * optionalAuth: Attaches req.user if session valid, but doesn't block guests
 */
async function optionalAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (token) {
      const valid = await validateSession(token);
      if (valid) {
        req.user = valid.user;
        req.sessionId = valid.sessionId;
        req.authPortal = valid.authPortal || null;
        req.token = token;
      }
    }
  } catch { /* ignore invalid optional auth */ }
  next();
}

/**
 * protectAdminRoute: Server-level guard for admin dashboard HTML pages
 * Intercepts requests to /admin-dashboard.html and /admin.html before static serving.
 * Requires BOTH role === 'admin' AND authPortal === 'admin'.
 */
async function protectAdminRoute(req, res, next) {
  try {
    const adminPages = ['/admin-dashboard.html', '/admin-dashboard', '/admin.html', '/admin'];
    if (adminPages.includes(req.path)) {
      const token = extractToken(req);
      if (!token) {
        return res.redirect(`/admin-login.html?redirect=${encodeURIComponent(req.originalUrl)}`);
      }

      const valid = await validateSession(token);
      if (!valid) {
        return res.redirect(`/admin-login.html?redirect=${encodeURIComponent(req.originalUrl)}`);
      }

      if (valid.user.role === 'admin' && valid.authPortal !== 'admin') {
        return res.redirect(`/admin-login.html?reauth=1&redirect=${encodeURIComponent(req.originalUrl)}`);
      }

      if (valid.user.role !== 'admin') {
        res.status(403);
        return res.send(`
          <!DOCTYPE html>
          <html lang="vi">
          <head>
            <meta charset="UTF-8">
            <title>403 - Từ chối truy cập</title>
            <link rel="stylesheet" href="/css/main.css">
            <style>
              body { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #0B1220; color: #fff; font-family: 'Be Vietnam Pro', sans-serif; text-align: center; padding: 20px; }
              .box { max-width: 480px; background: #131F30; border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 40px; box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
              h1 { font-size: 56px; margin: 0 0 10px; color: #ef4444; }
              p { color: #cbd5e1; font-size: 15px; line-height: 1.6; margin-bottom: 24px; }
              a { display: inline-block; padding: 12px 24px; background: #0F766E; color: #fff; text-decoration: none; border-radius: 8px; font-weight: 600; }
            </style>
          </head>
          <body>
            <div class="box">
              <h1>403</h1>
              <h2>Khu vực Quản trị viên</h2>
              <p>Tài khoản của bạn (${valid.user.email}) không có quyền quản trị hệ thống. Vui lòng đăng nhập bằng tài khoản Admin qua cổng Quản trị viên để truy cập trang này.</p>
              <a href="/login.html">← Quay lại đăng nhập</a>
            </div>
          </body>
          </html>
        `);
      }
    }
    next();
  } catch (err) {
    return res.redirect(`/admin-login.html?redirect=${encodeURIComponent(req.originalUrl)}`);
  }
}

/**
 * preventMassAssignment: Strips forbidden fields from client payloads
 */
function preventMassAssignment(forbiddenFields = ['role', 'is_active', 'id', 'created_at', 'updated_at']) {
  return (req, res, next) => {
    if (req.body && typeof req.body === 'object') {
      for (const field of forbiddenFields) {
        if (field in req.body) {
          delete req.body[field];
        }
      }
    }
    next();
  };
}

/**
 * protectUserRoute: Server-level guard enforcing guest Explore-only access.
 */
async function protectUserRoute(req, res, next) {
  try {
    const pathLower = (req.path || '').toLowerCase();
    const userProtectedPages = new Set([
      '/planner.html', '/planner', '/lap-lich',
      '/trip-detail.html', '/trip-detail',
      '/my-trips.html', '/my-trips', '/trips', '/chuyen-di',
      '/my-travel-map.html', '/my-travel-map',
      '/community.html', '/community',
      '/profile.html', '/profile',
      '/review.html', '/review'
    ]);

    if (!userProtectedPages.has(pathLower)) return next();

    // Public read-only shared travel map remains viewable via explicit ?share=<token>
    if ((pathLower === '/my-travel-map.html' || pathLower === '/my-travel-map') && req.query && String(req.query.share || '').trim()) {
      return next();
    }

    const token = extractToken(req);
    const valid = token ? await validateSession(token) : null;
    if (!valid) {
      return res.redirect(`/login.html?redirect=${encodeURIComponent(req.originalUrl || req.path)}`);
    }

    req.user = valid.user;
    req.sessionId = valid.sessionId;
    return next();
  } catch (err) {
    return res.redirect(`/login.html?redirect=${encodeURIComponent(req.originalUrl || req.path)}`);
  }
}

module.exports = {
  extractToken,
  requireAuth,
  requireAdmin,
  requirePermission,
  requireAnyPermission,
  optionalAuth,
  protectAdminRoute,
  protectUserRoute,
  rateLimitLogin,
  preventMassAssignment
};
