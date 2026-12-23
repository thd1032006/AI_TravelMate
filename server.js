'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env.local') });
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const http = require('http');
const net = require('net');

// ── Khởi tạo Database ─────────────────────────────────────
const { initSchema, isRemoteTurso } = require('./database/db');

const app = express();
const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 3000;
const HOST = process.env.TRAVEL_TRIP_HOST || '';

// Middleware
app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Set default charset for HTML responses
app.use((req, res, next) => {
  if (req.path.endsWith('.html') || req.path === '/' || !req.path.includes('.')) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
  }
  next();
});

// Protect Admin & User-only HTML routes at server level BEFORE static serving
const { protectAdminRoute, protectUserRoute } = require('./backend/middleware/auth.middleware');
app.use(protectAdminRoute);
app.use(protectUserRoute);

const uploadRoutes = require('./api/routes/upload');

// Serve uploaded images stored in SQLite before static asset fallback
app.get('/uploads/:filename', uploadRoutes.serveUploadedImage);

// Redirect sạch mục "Điểm đến nổi bật" cũ về trang Khám phá
app.get('/hot-destinations.html', (_req, res) => {
  return res.redirect(302, '/explore.html');
});

// Keep the old bookmark redirect, while the editorial route has its own view.
app.get('/hot-destinations', (_req, res) => res.sendFile(path.join(__dirname, 'public/hot-destinations.html')));
app.get(['/trip-detail.html', '/trip-detail'], (_req, res) => res.sendFile(path.join(__dirname, 'public/planner.html')));

// Serve static assets từ thư mục public/ của root project
// Production serves the same ordered imports in a single cacheable response.
if (process.env.NODE_ENV === 'production') {
  const fs = require('node:fs');
  const dir = path.join(__dirname, 'public/css');
  const css = fs.readFileSync(path.join(dir, 'main.css'), 'utf8')
    .replace(/@import url\('([^']+)'\);/g, (_, file) => {
      const content = fs.readFileSync(path.join(dir, file), 'utf8').replace(/^\uFEFF/, '');
      return file.includes('fontawesome/') ? content.replaceAll('../webfonts/', '/vendor/fontawesome/webfonts/') : content;
    });
  const gzip = require('node:zlib').gzipSync(css);
  app.get('/css/main.css', (req, res) => {
    res.type('css').vary('Accept-Encoding').set('Cache-Control','public, max-age=0, must-revalidate');
    if (req.acceptsEncodings('gzip', 'identity') === 'gzip') res.set('Content-Encoding','gzip').send(gzip);
    else res.send(css);
  });
}
app.use('/css/pages', express.static(path.join(__dirname, 'public/css/07-pages')));
app.use(express.static(path.join(__dirname, 'public')));

// ── API Routes (SQLite-backed) ────────────────────────────
const { router: authRoutes } = require('./api/routes/auth.db');
const destinationRoutes = require('./api/routes/destinations.db');
const tripRoutes = require('./api/routes/trips.db');
const communityRoutes = require('./api/routes/community.db');
const reviewRoutes = require('./api/routes/reviews.db');
const newsRoutes = require('./api/routes/news.db');
const adminRoutes = require('./api/routes/admin.db');
const travelMapRoutes = require('./api/routes/travel-map.db');
const favoritesRoutes = require('./api/routes/favorites.db');
const travelDataRoutes = require('./api/routes/travel-data.db');
const placesRoutes = require('./api/routes/places.db');
const culinaryRoutes = require('./api/routes/culinary.db');
const supportRoutes = require('./api/routes/support.db');

// Mount routes on /api and /api/v1
app.use(['/api/notifications','/api/v1/notifications'], require('./api/routes/notifications.db'));
app.use('/api/auth', authRoutes);
app.use('/api/destinations', destinationRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/travel-map', travelMapRoutes);
app.use('/api/favorites', favoritesRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/travel-data', travelDataRoutes);
app.use('/api/places', placesRoutes);
app.use('/api/culinary', culinaryRoutes);
app.use('/api/support', supportRoutes);

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/destinations', destinationRoutes);
app.use('/api/v1/trips', tripRoutes);
app.use('/api/v1/community', communityRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/news', newsRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/travel-map', travelMapRoutes);
app.use('/api/v1/favorites', favoritesRoutes);
app.use('/api/v1/upload', uploadRoutes);
app.use('/api/v1/travel-data', travelDataRoutes);
app.use('/api/v1/places', placesRoutes);
app.use('/api/v1/culinary', culinaryRoutes);
app.use('/api/v1/support', supportRoutes);

// ── AI Assistant chat endpoint ─────────────────────────────
const { getDb } = require('./database/db');

app.post(['/api/chat', '/api/v1/chat'], require('./api/routes/chat.db'));

// ── Health check endpoint ──────────────────────────────────
const { geminiProvider, resolveGeminiApiKey } = require('./backend/services/gemini.service');

app.get(['/health', '/api/health', '/api/v1/health'], async (req, res) => {
  const db = getDb();
  let dbCheck = null;
  try {
    dbCheck = await db.get('SELECT 1 as ok');
  } catch { /* reported as disconnected */ }
  let aiStatus = null;
  try {
    const rt = await geminiProvider.getAiRuntimeStatus();
    aiStatus = {
      keyConfigured: Boolean(resolveGeminiApiKey()),
      models: rt.models,
      activeCooldowns: Object.keys(rt.cooldowns || {}).length,
      usageDatePt: rt.usage?.datePt || null,
      todayRequests: rt.usage?.totals?.requests || 0,
      todaySuccesses: rt.usage?.totals?.successes || 0,
    };
  } catch { /* non-fatal */ }
  const dbLabel = isRemoteTurso() ? 'Turso' : 'SQLite Local';
  res.json({
    status: 'ok',
    app: 'Travel Trip',
    version: '2.0.0',
    database: dbCheck ? `${dbLabel} connected` : 'disconnected',
    mode: process.env.NODE_ENV || 'development',
    aiStatus,
    timestamp: new Date().toISOString()
  });
});

// ── HTML page routing (MPA) ───────────────────────────────
// Tất cả HTML pages nằm ở thư mục public/ của root project
const PUBLIC_DIR = path.join(__dirname, 'public');

app.use('/api', (_req, res) => {
  res.status(404).json({ success: false, code: 'API_ROUTE_NOT_FOUND', error: 'Endpoint API không tồn tại' });
});

app.get('*', (req, res) => {
  let pageName = req.path === '/' ? 'index' : req.path.replace(/^\//, '').replace(/\.html$/, '');

  // Aliases cho friendly URLs
  if (pageName === 'home') pageName = 'index';
  if (pageName === 'trips' || pageName === 'chuyen-di') pageName = 'my-trips';
  if (pageName === 'kham-pha') pageName = 'explore';
  if (pageName === 'lap-lich') pageName = 'planner';
  if (pageName === 'destination' || pageName === 'diem-den' || pageName === 'tinh-thanh') pageName = 'destination-detail';

  const filePath = path.join(PUBLIC_DIR, `${pageName}.html`);

  res.sendFile(filePath, (err) => {
    if (err) {
      res.status(404).sendFile(path.join(PUBLIC_DIR, '404.html'), (err2) => {
        if (err2) {
          res.status(404).send(`<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>404</title></head><body><h1>404 - Trang không tồn tại</h1><a href="/">Về trang chủ</a></body></html>`);
        }
      });
    }
  });
});

// ── Start server ───────────────────────────────────────────
function isTcpHostBusy(host, port) {
  return new Promise((resolve) => {
    const sock = net.createConnection({ host, port });
    let settled = false;
    const finish = (busy) => {
      if (settled) return;
      settled = true;
      sock.destroy();
      resolve(busy);
    };
    sock.setTimeout(250);
    sock.once('connect', () => finish(true));
    sock.once('timeout', () => finish(false));
    sock.once('error', () => finish(false));
  });
}

async function isPortBusyDualStack(port) {
  const hosts = HOST && HOST !== '0.0.0.0' ? [HOST] : ['::1', '127.0.0.1'];
  const checks = await Promise.all(hosts.map(h => isTcpHostBusy(h, port)));
  return checks.some(Boolean);
}

async function startServer(portToTry) {
  if (await isPortBusyDualStack(portToTry)) {
    console.warn(`⚠️ Cổng ${portToTry} đang có ứng dụng khác lắng nghe (tránh xung đột localhost). Đang thử cổng tiếp theo ${portToTry + 1}...`);
    return startServer(portToTry + 1);
  }

  const { resolveChatModel, resolvePlannerModel, resolvePlannerFallbackModels } = require('./backend/services/gemini.service');
  const { getMailConfig, isMailConfigured } = require('./backend/services/mailer.service');
  const { isEmailOtpRequired } = require('./api/routes/auth.db');
  const server = http.createServer(app);
  const onListening = () => {
    const plannerFallbacks = resolvePlannerFallbackModels();
    const fallbackSuffix = plannerFallbacks.length ? ` (fallback: ${plannerFallbacks.join(' -> ')})` : '';
    const mailCfg = getMailConfig();
    const otpRequired = isEmailOtpRequired();
    const mailReady = isMailConfigured();
    console.log(`\n======================================================`);
    console.log(`🚀 Travel Trip server đang chạy tại: http://localhost:${portToTry}`);
    console.log(`🌐 Hoặc: http://127.0.0.1:${portToTry}`);
    console.log(`🗄️  Database: ${isRemoteTurso() ? 'Turso (libSQL Cloud)' : 'SQLite Local (database/travelmate.db)'}`);
    console.log(`🤖 Gemini AI: chat=${resolveChatModel()} | planner=${resolvePlannerModel()}${fallbackSuffix} | key=${resolveGeminiApiKey() ? 'configured' : 'missing'}`);
    console.log(`📧 Email OTP: requireEmailOtp=${otpRequired} | transport=${mailCfg.transport} | BREVO_API_KEY=${mailCfg.apiKey ? 'configured' : 'missing'} | MAIL_FROM_EMAIL=${mailCfg.fromEmail ? 'configured' : 'missing'}`);
    if (otpRequired && !mailReady) {
      console.warn(`⚠️  CẢNH BÁO: AUTH_REQUIRE_EMAIL_OTP=true nhưng dịch vụ gửi email chưa sẵn sàng (thiếu BREVO_API_KEY hoặc MAIL_FROM_EMAIL). Hãy kiểm tra lại file .env.local / .env!`);
    }
    console.log(`📦 Chế độ: ${process.env.NODE_ENV || 'development'}`);
    console.log(`======================================================\n`);
  };

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`⚠️ Cổng ${portToTry} đang bận. Đang thử cổng tiếp theo ${portToTry + 1}...`);
      startServer(portToTry + 1);
    } else {
      console.error('Lỗi khởi động server:', err);
    }
  });

  if (HOST) {
    server.listen(portToTry, HOST, onListening);
  } else {
    server.listen(portToTry, onListening);
  }

  return server;
}

async function bootstrap() {
  try {
    await initSchema();
  } catch (dbErr) {
    console.error('❌ Lỗi khởi tạo database:', dbErr.message);
    process.exit(1);
  }
  await startServer(DEFAULT_PORT);
}

bootstrap();

module.exports = app;
