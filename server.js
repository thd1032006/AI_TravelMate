'use strict';

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');

// ── Khởi tạo Database ─────────────────────────────────────
const { initSchema } = require('./database/db');
try {
  initSchema();
} catch (dbErr) {
  console.error('❌ Lỗi khởi tạo database:', dbErr.message);
  process.exit(1);
}

const app = express();
const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 3000;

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

// Protect Admin HTML routes at server level BEFORE static serving
const { protectAdminRoute } = require('./backend/middleware/auth.middleware');
app.use(protectAdminRoute);

// Serve static assets từ thư mục public/ của root project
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
const uploadRoutes = require('./api/routes/upload');

// Mount routes on /api and /api/v1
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

// ── AI Assistant chat endpoint ─────────────────────────────
const { getDb } = require('./database/db');

app.post(['/api/chat', '/api/v1/chat'], (req, res) => {
  const { message, tripContext } = req.body;
  if (!message) {
    return res.status(400).json({ success: false, error: 'Tin nhắn không được để trống' });
  }

  // Lưu log chat vào DB
  try {
    const db = getDb();
    const userId = req.headers.authorization ? (() => {
      try {
        const jwt = require('jsonwebtoken');
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'travelmate-secret-key-2026');
        return decoded.id;
      } catch { return null; }
    })() : null;

    // Smart Travel Trip response
    let reply = '';
    const lowerMsg = message.toLowerCase();

    if (lowerMsg.includes('ăn') || lowerMsg.includes('quán') || lowerMsg.includes('ẩm thực')) {
      reply = `Dựa trên sở thích của bạn, Travel Trip gợi ý một số quán ăn ngon được đánh giá cao:\n1. **Lẩu Bò Ba Toa (Nhà Gỗ)** - 1/29 Hoàng Diệu: Thơm nức nở, nước lẩu ngọt thanh từ xương bò tươi.\n2. **Bánh ướt lòng gà Long** - Hẻm 202 Phan Đình Phùng: Lòng heo dai giòn, gà xé chắc thịt, nước mắm pha vừa vặn.\n3. **Bánh mì xíu mại Hoàng Diệu**: Viên xíu mại béo ngậy ăn kèm bánh mì nóng giòn rụm vào buổi sáng.`;
    } else if (lowerMsg.includes('thời tiết') || lowerMsg.includes('mưa') || lowerMsg.includes('lạnh')) {
      reply = `Dự báo thời tiết tham khảo cho hành trình sắp tới:\n- Ban ngày: 20°C - 24°C, nắng nhẹ dịu dàng, thích hợp chụp ảnh và dạo ngắm cảnh.\n- Ban đêm: 14°C - 16°C, se lạnh đặc trưng vùng cao, bạn nhớ chuẩn bị áo khoác len hoặc áo phao nhẹ nhé!`;
    } else if (lowerMsg.includes('chi phí') || lowerMsg.includes('ngân sách') || lowerMsg.includes('tiền')) {
      reply = `Tổng hợp ngân sách dự kiến của bạn:\n- Chi phí di chuyển & lưu trú: chiếm khoảng 55-60% tổng ngân sách.\n- Ăn uống & trải nghiệm: chiếm khoảng 30-35%.\n- Mẹo tiết kiệm: Thuê xe máy thay vì đi taxi liên tục sẽ tiết kiệm khoảng 400.000đ - 600.000đ cho cả chuyến đi!`;
    } else if (lowerMsg.includes('giảm') || lowerMsg.includes('thay') || lowerMsg.includes('lịch trình')) {
      reply = `Travel Trip có thể hỗ trợ điều chỉnh lịch trình:\n- Đã phân tích: Bạn có thể chuyển điểm tham quan ngoài trời sang buổi sáng lúc thời tiết mát mẻ nhất.\n- Buổi chiều dành thời gian thư giãn tại các quán cà phê ngắm hoàng hôn.\nBạn có thể lưu các thay đổi này trực tiếp vào chuyến đi của mình!`;
    } else {
      reply = `Chào bạn! Mình là trợ lý du lịch Travel Trip. Hệ thống đang hỗ trợ bạn bằng kho dữ liệu gợi ý thông minh được chọn lọc:\n- Gợi ý địa điểm tham quan theo sở thích và thời tiết thực tế\n- Tối ưu hóa thứ tự di chuyển để tiết kiệm thời gian\n- Tìm quán ăn địa phương và đề xuất ngân sách hợp lý\nHãy cho mình biết bạn muốn lên kế hoạch tới tỉnh thành nào nhé!`;
    }

    // Lưu log vào DB
    try {
      db.prepare('INSERT INTO ai_chat_logs (user_id, message, reply, trip_id) VALUES (?, ?, ?, ?)')
        .run(userId, message, reply, tripContext?.tripId || null);
    } catch (logErr) {
      // Không để lỗi log làm hỏng response
    }

    setTimeout(() => {
      res.json({
        success: true,
        data: { reply, timestamp: new Date().toISOString() }
      });
    }, 600);
  } catch (err) {
    res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── Health check endpoint ──────────────────────────────────
app.get(['/health', '/api/health', '/api/v1/health'], (req, res) => {
  const db = getDb();
  const dbCheck = db.prepare('SELECT 1 as ok').get();
  res.json({
    status: 'ok',
    app: 'Travel Trip',
    version: '2.0.0',
    database: dbCheck ? 'SQLite connected' : 'disconnected',
    mode: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  });
});

// ── HTML page routing (MPA) ───────────────────────────────
// Tất cả HTML pages nằm ở thư mục public/ của root project
const PUBLIC_DIR = path.join(__dirname, 'public');

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Endpoint API không tồn tại' });
  }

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
function startServer(portToTry) {
  const server = http.createServer(app);

  server.listen(portToTry, '0.0.0.0', () => {
    console.log(`\n======================================================`);
    console.log(`🚀 Travel Trip server đang chạy tại: http://localhost:${portToTry}`);
    console.log(`🌐 Hoặc: http://127.0.0.1:${portToTry}`);
    console.log(`🗄️  Database: SQLite (database/travelmate.db)`);
    console.log(`📦 Chế độ: ${process.env.NODE_ENV || 'development'}`);
    console.log(`======================================================\n`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`⚠️ Cổng ${portToTry} đang bận. Đang thử cổng tiếp theo ${portToTry + 1}...`);
      startServer(portToTry + 1);
    } else {
      console.error('Lỗi khởi động server:', err);
    }
  });

  return server;
}

startServer(DEFAULT_PORT);

module.exports = app;
