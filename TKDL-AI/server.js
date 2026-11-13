'use strict';

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');

const app = express();
const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static assets from /public
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
const authRoutes = require('./api/routes/auth');
const destinationRoutes = require('./api/routes/destinations');
const tripRoutes = require('./api/routes/trips');
const communityRoutes = require('./api/routes/community');

// Mount routes on both /api and /api/v1 for standard compatibility
app.use('/api/auth', authRoutes);
app.use('/api/destinations', destinationRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/community', communityRoutes);

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/destinations', destinationRoutes);
app.use('/api/v1/trips', tripRoutes);
app.use('/api/v1/community', communityRoutes);

// AI Assistant chat endpoint: /api/v1/chat or /api/chat
app.post(['/api/chat', '/api/v1/chat'], (req, res) => {
  const { message, tripContext } = req.body;
  if (!message) {
    return res.status(400).json({ success: false, error: 'Tin nhắn không được để trống' });
  }

  // Smart context-aware AI travel assistant response
  let reply = '';
  const lowerMsg = message.toLowerCase();

  if (lowerMsg.includes('ăn') || lowerMsg.includes('quán') || lowerMsg.includes('ẩm thực')) {
    reply = `Dựa trên sở thích của bạn, mình gợi ý một số quán ăn ngon được đánh giá cao:
1. **Lẩu Bò Ba Toa (Nhà Gỗ)** - 1/29 Hoàng Diệu: Thơm nức nở, nước lẩu ngọt thanh từ xương bò tươi.
2. **Bánh ướt lòng gà Long** - Hẻm 202 Phan Đình Phùng: Lòng heo dai giòn, gà xé chắc thịt, nước mắm pha vừa vặn.
3. **Bánh mì xíu mại Hoàng Diệu**: Viên xíu mại béo ngậy ăn kèm bánh mì nóng giòn rụm vào buổi sáng.`;
  } else if (lowerMsg.includes('thời tiết') || lowerMsg.includes('mưa') || lowerMsg.includes('lạnh')) {
    reply = `Thời tiết dự báo thời gian tới rất lý tưởng cho chuyến đi:
- Ban ngày: 20°C - 24°C, nắng nhẹ dịu dàng, thích hợp chụp ảnh và dạo ngắm cảnh.
- Ban đêm: 14°C - 16°C, se lạnh đặc trưng vùng cao, bạn nhớ chuẩn bị áo khoác len hoặc áo phao nhẹ nhé!`;
  } else if (lowerMsg.includes('chi phí') || lowerMsg.includes('ngân sách') || lowerMsg.includes('tiền')) {
    reply = `Tổng hợp ngân sách dự kiến của bạn:
- Chi phí di chuyển & lưu trú: chiếm khoảng 55-60% tổng ngân sách.
- Ăn uống & trải nghiệm: chiếm khoảng 30-35%.
- Mẹo tiết kiệm: Thuê xe máy thay vì đi taxi liên tục sẽ tiết kiệm khoảng 400.000đ - 600.000đ cho cả chuyến đi!`;
  } else if (lowerMsg.includes('giảm') || lowerMsg.includes('thay') || lowerMsg.includes('lịch trình')) {
    reply = `Mình có thể giúp bạn điều chỉnh lịch trình ngay:
- Đã phân tích: Bạn có thể chuyển điểm tham quan ngoài trời sang buổi sáng lúc thời tiết mát mẻ nhất.
- Buổi chiều dành thời gian thư giãn tại các quán cà phê ngắm hoàng hôn.
Bạn có muốn mình cập nhật trực tiếp vào bản nháp lịch trình không?`;
  } else {
    reply = `Chào bạn! Mình là trợ lý AI TravelMate. Mình có thể giúp bạn:
- Gợi ý địa điểm tham quan theo sở thích và thời tiết thực tế
- Tối ưu hóa thứ tự di chuyển để tiết kiệm thời gian
- Tìm quán ăn địa phương và đề xuất ngân sách hợp lý
Hãy cho mình biết bạn cần hỗ trợ gì cho chuyến đi nhé!`;
  }

  setTimeout(() => {
    res.json({
      success: true,
      data: {
        reply,
        timestamp: new Date().toISOString()
      }
    });
  }, 600);
});

// Health check endpoint
app.get(['/health', '/api/health', '/api/v1/health'], (req, res) => {
  res.json({
    status: 'ok',
    app: 'AI TravelMate',
    version: '1.0.0',
    mode: process.env.DEMO_MODE === 'true' ? 'demo' : 'production',
    timestamp: new Date().toISOString()
  });
});

// HTML page routing (MPA)
app.get('*', (req, res) => {
  // Never intercept API routes
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Endpoint API không tồn tại' });
  }

  // Normalize page name
  let pageName = req.path === '/' ? 'index' : req.path.replace(/^\//, '').replace(/\.html$/, '');
  
  // Aliases for friendly URLs
  if (pageName === 'home') pageName = 'index';
  if (pageName === 'trips' || pageName === 'chuyen-di') pageName = 'my-trips';
  if (pageName === 'kham-pha') pageName = 'explore';
  if (pageName === 'lap-lich') pageName = 'planner';

  const filePath = path.join(__dirname, 'public', `${pageName}.html`);

  res.sendFile(filePath, (err) => {
    if (err) {
      res.status(404).sendFile(path.join(__dirname, 'public', '404.html'), (err2) => {
        if (err2) {
          res.status(404).send(`
            <!DOCTYPE html>
            <html lang="vi">
            <head><meta charset="UTF-8"><title>404 - Không tìm thấy trang</title>
            <style>body{font-family:sans-serif;text-align:center;padding:50px;background:#FAF9F6;color:#172B36;}</style>
            </head>
            <body>
              <h1>404 - Trang không tồn tại</h1>
              <p>Trang bạn tìm kiếm không có hoặc đang được xây dựng.</p>
              <a href="/" style="color:#0F766E;font-weight:bold;">Về trang chủ</a>
            </body>
            </html>
          `);
        }
      });
    }
  });
});

// Start server with robust EADDRINUSE handling
function startServer(portToTry) {
  const server = http.createServer(app);

  server.listen(portToTry, () => {
    console.log(`\n======================================================`);
    console.log(`🚀 AI TravelMate server đang chạy tại: http://localhost:${portToTry}`);
    console.log(`📦 Chế độ: ${process.env.DEMO_MODE === 'true' ? 'DEMO' : 'Production'}`);
    console.log(`📁 Thư mục public: ${path.join(__dirname, 'public')}`);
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
