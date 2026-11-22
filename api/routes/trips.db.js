'use strict';
/**
 * AI TravelMate - API Route: Trips (với SQLite)
 */

const express = require('express');
const router = express.Router();
const { getDb } = require('../../database/db');
const { authMiddleware } = require('./auth.db');
const { generate, revise } = require('./ai-handlers');
const { getStoredSettings, plannerSettings, saveSettings, readJson, snapshot } = require('../services/trip-planner.db');
const { TravelAiError } = require('../../backend/services/gemini.service');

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

    const isOwner = trip.user_id === req.user.id;
    const expenses = isOwner ? db.prepare('SELECT * FROM trip_expenses WHERE trip_id = ? ORDER BY date, id').all(trip.id) : [];
    const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);
    const days = readJson(trip.days, []);
    const settings = isOwner ? getStoredSettings(trip.id, db) : undefined;

    return res.json({
      success: true,
      data: {
        ...trip,
        ...settings,
        settings,
        interests: readJson(trip.interests, []),
        days,
        daysVersion: isOwner ? snapshot(days) : undefined,
        isOwner,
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

    const requestId = req.get('Idempotency-Key') || req.body.requestId || req.body.idempotencyKey || null;
    if (requestId != null && (typeof requestId !== 'string' || !/^[a-zA-Z0-9_-]{16,100}$/.test(requestId))) {
      return res.status(400).json({ success: false, error: 'Mã yêu cầu lưu chuyến đi không hợp lệ.' });
    }

    const insertTrip = db.prepare(`
      INSERT INTO trips
        (user_id, destination_id, title, destination, starting_location, cover_image,
         start_date, end_date, duration, total_budget, status, is_public,
         participants, travel_style, travel_pace, interests, notes, days)
      VALUES
        (@user_id, @destination_id, @title, @destination, @starting_location, @cover_image,
         @start_date, @end_date, @duration, @total_budget, @status, @is_public,
         @participants, @travel_style, @travel_pace, @interests, @notes, @days)
    `);
    const trip = {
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
    };
    const settings = plannerSettings(req.body);
    const fingerprint = requestId ? snapshot({ trip, settings }) : null;
    const result = db.transaction(() => {
      if (requestId) {
        const previous = db.prepare('SELECT trip_id, fingerprint FROM trip_save_requests WHERE user_id = ? AND request_id = ?')
          .get(req.user.id, requestId);
        if (previous) {
          if (previous.fingerprint !== fingerprint || previous.trip_id == null) {
            throw new TravelAiError('TRIP_SAVE_CONFLICT', 409, 'Yêu cầu lưu này đã được xử lý cho một phiên bản khác của bản nháp.');
          }
          return { id: previous.trip_id, reused: true };
        }
      }
      const { lastInsertRowid: id } = insertTrip.run(trip);
      saveSettings(id, settings, db);
      if (requestId) {
        db.prepare('INSERT INTO trip_save_requests (user_id, request_id, trip_id, fingerprint) VALUES (?, ?, ?, ?)')
          .run(req.user.id, requestId, id, fingerprint);
      }
      return { id, reused: false };
    }).immediate();

    return res.status(result.reused ? 200 : 201).json({
      success: true,
      data: { id: result.id },
      message: 'Tạo chuyến đi thành công'
    });
  } catch (err) {
    if (err instanceof TravelAiError) return res.status(err.status).json({ success: false, code: err.code, error: err.message });
    console.error('Trip create error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── PUT /api/trips/:id ─────────────────────────────────────
router.put('/:id', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const tripId = parseInt(req.params.id);
    const {
      title, destination, destinationId, startingLocation, coverImage,
      startDate, endDate, duration, totalBudget, status, isPublic,
      participants, travelStyle, travelPace, interests, notes, days, expectedDaysVersion
    } = req.body;

    const updateTrip = db.prepare(`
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
    `);
    const changes = {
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
      total_budget: totalBudget ?? null,
      status: status || null,
      is_public: isPublic !== undefined ? (isPublic ? 1 : 0) : null,
      participants: participants || null,
      travel_style: travelStyle || null,
      travel_pace: travelPace || null,
      interests: interests ? (Array.isArray(interests) ? JSON.stringify(interests) : interests) : null,
      notes: notes ?? null,
      days: days ? (Array.isArray(days) ? JSON.stringify(days) : days) : null,
    };
    const daysVersion = db.transaction(() => {
      const existing = db.prepare('SELECT days FROM trips WHERE id = ? AND user_id = ?').get(tripId, req.user.id);
      if (!existing) throw new TravelAiError('TRIP_NOT_FOUND', 404, 'Không tìm thấy chuyến đi.');
      if (expectedDaysVersion && expectedDaysVersion !== snapshot(readJson(existing.days, []))) {
        throw new TravelAiError('TRIP_EDIT_CONFLICT', 409, 'Lịch trình đã thay đổi kể từ khi mở bản xem trước. Hãy tải lại rồi áp dụng thay đổi.');
      }
      updateTrip.run(changes);
      saveSettings(tripId, plannerSettings(req.body), db);
      return snapshot(readJson(changes.days ?? existing.days, []));
    }).immediate();

    return res.json({ success: true, data: { id: tripId, daysVersion }, message: 'Cập nhật chuyến đi thành công' });
  } catch (err) {
    if (err instanceof TravelAiError) return res.status(err.status).json({ success: false, code: err.code, error: err.message });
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

// Tạo hoặc xem trước chỉnh sửa, chưa ghi vào chuyến đi.
router.post(['/ai-generate', '/:id/ai-generate'], generate);
router.post(['/ai-revise', '/:id/ai-revise'], revise);

module.exports = router;
