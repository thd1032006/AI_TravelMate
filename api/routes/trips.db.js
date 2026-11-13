'use strict';
/**
 * AI TravelMate - API Route: Trips (với SQLite)
 */

const express = require('express');
const router = express.Router();
const { getDb } = require('../../database/db');
const { authMiddleware } = require('./auth.db');

// ── GET /api/trips ─────────────────────────────────────────
router.get('/', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const { status, search } = req.query;

    let sql = 'SELECT * FROM trips WHERE user_id = ?';
    const params = [req.user.id];

    if (status && status !== 'all') {
      sql += ' AND status = ?';
      params.push(status);
    }
    if (search) {
      sql += ' AND (title LIKE ? OR destination LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    sql += ' ORDER BY created_at DESC';

    const trips = db.prepare(sql).all(...params);

    // Tính toán tổng chi tiêu thực tế cho mỗi trip
    const result = trips.map(t => {
      const expenseSum = db.prepare('SELECT COALESCE(SUM(amount), 0) as total FROM trip_expenses WHERE trip_id = ?').get(t.id);
      return {
        ...t,
        interests: (() => { try { return JSON.parse(t.interests || '[]'); } catch { return []; } })(),
        days: (() => { try { return JSON.parse(t.days || '[]'); } catch { return []; } })(),
        actualSpent: expenseSum.total,
        coverImage: t.cover_image,
        startDate: t.start_date,
        endDate: t.end_date,
        travelStyle: t.travel_style,
        travelPace: t.travel_pace,
        totalBudget: t.total_budget,
        isPublic: t.is_public === 1,
        startingLocation: t.starting_location,
        destinationId: t.destination_id,
      };
    });

    return res.json({ success: true, data: result, total: result.length });
  } catch (err) {
    console.error('Trips list error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── GET /api/trips/:id ─────────────────────────────────────
router.get('/:id', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const trip = db.prepare(`
      SELECT t.*, d.name as dest_name, d.image_url as dest_image, d.lat as dest_lat, d.lng as dest_lng
      FROM trips t
      LEFT JOIN destinations d ON t.destination_id = d.id
      WHERE t.id = ? AND (t.user_id = ? OR t.is_public = 1)
    `).get(parseInt(req.params.id), req.user.id);

    if (!trip) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });

    // Lấy chi tiêu thực tế
    const expenses = db.prepare('SELECT * FROM trip_expenses WHERE trip_id = ? ORDER BY date, id').all(trip.id);
    const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);

    return res.json({
      success: true,
      data: {
        ...trip,
        interests: (() => { try { return JSON.parse(trip.interests || '[]'); } catch { return []; } })(),
        days: (() => { try { return JSON.parse(trip.days || '[]'); } catch { return []; } })(),
        expenses,
        actualSpent: totalSpent,
        coverImage: trip.cover_image,
        startDate: trip.start_date,
        endDate: trip.end_date,
        travelStyle: trip.travel_style,
        travelPace: trip.travel_pace,
        totalBudget: trip.total_budget,
        isPublic: trip.is_public === 1,
        startingLocation: trip.starting_location,
        destinationId: trip.destination_id,
      }
    });
  } catch (err) {
    console.error('Trip detail error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/trips ────────────────────────────────────────
router.post('/', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const {
      title, destination, destinationId, startingLocation, coverImage,
      startDate, endDate, duration, totalBudget, status, isPublic,
      participants, travelStyle, travelPace, interests, notes, days
    } = req.body;

    if (!title || !destination) {
      return res.status(400).json({ success: false, error: 'Tiêu đề và điểm đến là bắt buộc' });
    }

    const result = db.prepare(`
      INSERT INTO trips
        (user_id, destination_id, title, destination, starting_location, cover_image,
         start_date, end_date, duration, total_budget, status, is_public,
         participants, travel_style, travel_pace, interests, notes, days)
      VALUES
        (@user_id, @destination_id, @title, @destination, @starting_location, @cover_image,
         @start_date, @end_date, @duration, @total_budget, @status, @is_public,
         @participants, @travel_style, @travel_pace, @interests, @notes, @days)
    `).run({
      user_id: req.user.id,
      destination_id: destinationId || null,
      title, destination,
      starting_location: startingLocation || null,
      cover_image: coverImage || null,
      start_date: startDate || null,
      end_date: endDate || null,
      duration: duration || 1,
      total_budget: totalBudget || 0,
      status: status || 'planning',
      is_public: isPublic ? 1 : 0,
      participants: participants || 1,
      travel_style: travelStyle || null,
      travel_pace: travelPace || null,
      interests: Array.isArray(interests) ? JSON.stringify(interests) : (interests || null),
      notes: notes || null,
      days: Array.isArray(days) ? JSON.stringify(days) : (days || null),
    });

    return res.status(201).json({
      success: true,
      data: { id: result.lastInsertRowid },
      message: 'Tạo chuyến đi thành công'
    });
  } catch (err) {
    console.error('Trip create error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── PUT /api/trips/:id ─────────────────────────────────────
router.put('/:id', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const tripId = parseInt(req.params.id);
    const existing = db.prepare('SELECT id FROM trips WHERE id = ? AND user_id = ?').get(tripId, req.user.id);
    if (!existing) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });

    const {
      title, destination, destinationId, startingLocation, coverImage,
      startDate, endDate, duration, totalBudget, status, isPublic,
      participants, travelStyle, travelPace, interests, notes, days
    } = req.body;

    db.prepare(`
      UPDATE trips SET
        destination_id = COALESCE(@destination_id, destination_id),
        title = COALESCE(@title, title),
        destination = COALESCE(@destination, destination),
        starting_location = COALESCE(@starting_location, starting_location),
        cover_image = COALESCE(@cover_image, cover_image),
        start_date = COALESCE(@start_date, start_date),
        end_date = COALESCE(@end_date, end_date),
        duration = COALESCE(@duration, duration),
        total_budget = COALESCE(@total_budget, total_budget),
        status = COALESCE(@status, status),
        is_public = COALESCE(@is_public, is_public),
        participants = COALESCE(@participants, participants),
        travel_style = COALESCE(@travel_style, travel_style),
        travel_pace = COALESCE(@travel_pace, travel_pace),
        interests = COALESCE(@interests, interests),
        notes = COALESCE(@notes, notes),
        days = COALESCE(@days, days),
        updated_at = datetime('now','localtime')
      WHERE id = @id AND user_id = @user_id
    `).run({
      id: tripId,
      user_id: req.user.id,
      destination_id: destinationId || null,
      title: title || null,
      destination: destination || null,
      starting_location: startingLocation || null,
      cover_image: coverImage || null,
      start_date: startDate || null,
      end_date: endDate || null,
      duration: duration || null,
      total_budget: totalBudget || null,
      status: status || null,
      is_public: isPublic !== undefined ? (isPublic ? 1 : 0) : null,
      participants: participants || null,
      travel_style: travelStyle || null,
      travel_pace: travelPace || null,
      interests: interests ? (Array.isArray(interests) ? JSON.stringify(interests) : interests) : null,
      notes: notes || null,
      days: days ? (Array.isArray(days) ? JSON.stringify(days) : days) : null,
    });

    return res.json({ success: true, message: 'Cập nhật chuyến đi thành công' });
  } catch (err) {
    console.error('Trip update error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── DELETE /api/trips/:id ──────────────────────────────────
router.delete('/:id', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const tripId = parseInt(req.params.id);
    const result = db.prepare('DELETE FROM trips WHERE id = ? AND user_id = ?').run(tripId, req.user.id);
    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });
    return res.json({ success: true, message: 'Đã xóa chuyến đi' });
  } catch (err) {
    console.error('Trip delete error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/trips/:id/duplicate ─────────────────────────
router.post('/:id/duplicate', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const trip = db.prepare('SELECT * FROM trips WHERE id = ? AND user_id = ?').get(parseInt(req.params.id), req.user.id);
    if (!trip) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });

    const result = db.prepare(`
      INSERT INTO trips
        (user_id, destination_id, title, destination, starting_location, cover_image,
         start_date, end_date, duration, total_budget, status, is_public,
         participants, travel_style, travel_pace, interests, notes, days)
      VALUES
        (@user_id, @destination_id, @title, @destination, @starting_location, @cover_image,
         @start_date, @end_date, @duration, @total_budget, 'planning', 0,
         @participants, @travel_style, @travel_pace, @interests, @notes, @days)
    `).run({
      ...trip,
      user_id: req.user.id,
      title: `[Copy] ${trip.title}`,
    });

    return res.json({ success: true, data: { id: result.lastInsertRowid }, message: 'Đã sao chép chuyến đi' });
  } catch (err) {
    console.error('Trip duplicate error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/trips/:id/share ──────────────────────────────
router.post('/:id/share', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const { isPublic } = req.body;
    const result = db.prepare('UPDATE trips SET is_public = ?, updated_at = datetime(\'now\',\'localtime\') WHERE id = ? AND user_id = ?')
      .run(isPublic ? 1 : 0, parseInt(req.params.id), req.user.id);
    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });
    return res.json({ success: true, isPublic: isPublic ? 1 : 0, message: isPublic ? 'Đã chia sẻ công khai' : 'Đã đặt về riêng tư' });
  } catch (err) {
    console.error('Trip share error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── GET /api/trips/:id/expenses ────────────────────────────
router.get('/:id/expenses', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const trip = db.prepare('SELECT id FROM trips WHERE id = ? AND user_id = ?').get(parseInt(req.params.id), req.user.id);
    if (!trip) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });

    const expenses = db.prepare('SELECT * FROM trip_expenses WHERE trip_id = ? ORDER BY date, id').all(trip.id);
    const total = expenses.reduce((s, e) => s + e.amount, 0);

    return res.json({ success: true, data: expenses, total });
  } catch (err) {
    console.error('Expenses list error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/trips/:id/expenses ───────────────────────────
router.post('/:id/expenses', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const trip = db.prepare('SELECT id FROM trips WHERE id = ? AND user_id = ?').get(parseInt(req.params.id), req.user.id);
    if (!trip) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });

    const { category, amount, description, date } = req.body;
    if (!category || !amount) return res.status(400).json({ success: false, error: 'Danh mục và số tiền là bắt buộc' });

    const result = db.prepare(`
      INSERT INTO trip_expenses (trip_id, category, amount, description, date)
      VALUES (@trip_id, @category, @amount, @description, @date)
    `).run({ trip_id: trip.id, category, amount: parseInt(amount), description: description || null, date: date || null });

    return res.status(201).json({ success: true, data: { id: result.lastInsertRowid }, message: 'Đã thêm khoản chi tiêu' });
  } catch (err) {
    console.error('Expense create error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── DELETE /api/trips/:id/expenses/:expenseId ──────────────
router.delete('/:id/expenses/:expenseId', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const trip = db.prepare('SELECT id FROM trips WHERE id = ? AND user_id = ?').get(parseInt(req.params.id), req.user.id);
    if (!trip) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });

    db.prepare('DELETE FROM trip_expenses WHERE id = ? AND trip_id = ?').run(parseInt(req.params.expenseId), trip.id);
    return res.json({ success: true, message: 'Đã xóa khoản chi tiêu' });
  } catch (err) {
    console.error('Expense delete error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/trips/ai-generate ───────────────────────────
router.post('/ai-generate', authMiddleware, (req, res) => {
  const { destination, days, startDate, travelStyle, interests, budget, participants, startingLocation } = req.body;
  if (!destination || !days) {
    return res.status(400).json({ success: false, error: 'Vui lòng cung cấp điểm đến và số ngày' });
  }

  // Tạo lịch trình mẫu (mock AI)
  const generatedDays = generateMockDays(destination, parseInt(days), startDate, travelStyle, interests);
  const totalBudget = budget || (participants || 1) * days * 800000;

  return res.json({
    success: true,
    data: {
      title: `Khám phá ${destination} ${days}N${days - 1}Đ`,
      destination,
      startingLocation: startingLocation || 'TP. Hồ Chí Minh',
      startDate,
      endDate: startDate ? (() => {
        const d = new Date(startDate); d.setDate(d.getDate() + parseInt(days) - 1);
        return d.toISOString().split('T')[0];
      })() : null,
      duration: parseInt(days),
      totalBudget,
      participants: participants || 1,
      travelStyle: travelStyle || 'Cân bằng',
      days: generatedDays,
    },
    message: `AI đã tạo lịch trình tối ưu cho chuyến đi ${destination} ${days} ngày với phong cách ${travelStyle || 'cân bằng'}.`
  });
});

function generateMockDays(destination, count, startDateStr, style, interests) {
  const baseDate = startDateStr ? new Date(startDateStr) : new Date();
  const days = [];

  const templates = [
    [
      { time: '08:00', place: `Khám phá trung tâm ${destination}`, description: `Bắt đầu ngày mới bằng việc dạo quanh các biểu tượng nổi bật nhất tại ${destination}`, type: 'sightseeing', estimatedCost: 80000, transport: 'Đi bộ' },
      { time: '11:30', place: `Ẩm thực đặc sản địa phương`, description: `Thưởng thức các món ngon truyền thống trứ danh tại nhà hàng ẩm thực bản địa`, type: 'food', estimatedCost: 150000, transport: 'Taxi' },
      { time: '14:30', place: `Khu văn hóa & danh lam thắng cảnh`, description: `Tìm hiểu nét văn hóa đặc sắc và chụp những bức hình kỷ niệm ấn tượng`, type: 'culture', estimatedCost: 100000, transport: 'Xe máy/Taxi' },
      { time: '18:30', place: `Ngắm hoàng hôn & Ăn tối ấm cúng`, description: `Chiêm ngưỡng khoảnh khắc hoàng hôn buông xuống và thưởng thức bữa tối thư thái`, type: 'food', estimatedCost: 220000, transport: 'Taxi' }
    ],
    [
      { time: '07:30', place: `Trải nghiệm thiên nhiên & Điểm cao`, description: `Đón bình minh trong lành tại địa danh sinh thái nổi tiếng của khu vực`, type: 'adventure', estimatedCost: 120000, transport: 'Xe máy' },
      { time: '10:30', place: `Cà phê phong cảnh`, description: `Thư giãn với ly nước mát lạnh trong không gian thoáng đãng ngắm trọn tầm nhìn`, type: 'leisure', estimatedCost: 65000, transport: 'Đi bộ' },
      { time: '13:00', place: `Làng nghề thủ công truyền thống`, description: `Tham quan và trải nghiệm tự tay tạo nên các sản phẩm lưu niệm độc đáo`, type: 'culture', estimatedCost: 90000, transport: 'Xe máy' },
      { time: '19:00', place: `Phố đi bộ & Chợ đêm`, description: `Hòa mình vào không khí sôi động, thưởng thức ẩm thực đường phố về đêm`, type: 'shopping', estimatedCost: 180000, transport: 'Đi bộ' }
    ],
    [
      { time: '08:30', place: `Kỳ quan thiên nhiên & Trải nghiệm mới`, description: `Khám phá các thác nước, hang động hoặc bãi biển tuyệt đẹp`, type: 'adventure', estimatedCost: 150000, transport: 'Taxi' },
      { time: '12:00', place: `Bữa trưa ẩm thực ven sông/biển`, description: `Thưởng thức hải sản tươi sống và hương vị đặc trưng vùng miền`, type: 'food', estimatedCost: 250000, transport: 'Taxi' },
      { time: '15:00', place: `Mua sắm đặc sản quà lưu niệm`, description: `Ghé các cửa hàng uy tín chọn mua quà đặc sản mang về cho gia đình, bạn bè`, type: 'shopping', estimatedCost: 350000, transport: 'Taxi' },
      { time: '17:30', place: `Lễ hội âm nhạc / Check-out thư giãn`, description: `Khép lại chuyến đi với những kỷ niệm đáng nhớ và cảm xúc trọn vẹn`, type: 'leisure', estimatedCost: 0, transport: 'Taxi' }
    ]
  ];

  for (let i = 0; i < count; i++) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    const tpl = JSON.parse(JSON.stringify(templates[i % templates.length]));
    days.push({
      day: i + 1,
      date: dateStr,
      title: `Ngày ${i + 1}: ${i === 0 ? 'Khởi hành & Bắt đầu hành trình' : i === count - 1 ? 'Khám phá chặng cuối & Trở về' : 'Trải nghiệm sâu & Khám phá văn hóa'}`,
      activities: tpl,
    });
  }
  return days;
}

module.exports = router;
