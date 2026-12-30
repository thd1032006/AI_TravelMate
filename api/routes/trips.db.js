'use strict';
/**
 * AI TravelMate - API Route: Trips (với SQLite)
 */

const express = require('express');
const { isDeepStrictEqual } = require('node:util');
const router = express.Router();
const { getDb } = require('../../database/db');
const { authMiddleware } = require('./auth.db');
const { notify } = require('../../backend/services/community.service');
const { generate, revise } = require('./ai-handlers');
const { getStoredSettings, plannerSettings, saveSettings, readJson, snapshot, tripFields, tripDays, restoreSavedMealPins, invalid } = require('../services/trip-planner.db');
const { TravelAiError } = require('../../backend/services/gemini.service');
const { previewDurationAdjustment } = require('../../backend/services/itinerary-rules.service');

const { validateSchedule, isManual } = require('../services/manual-validation');

function tripData(trip, settings, expenses = []) {
  const days = tripDays(trip);
  return {
    ...trip, ...settings, settings, days,
    duration: days.length,
    interests: readJson(trip.interests, []),
    actualSpent: expenses.reduce((sum, expense) => sum + expense.amount, 0),
    coverImage: trip.cover_image,
    startDate: trip.start_date,
    endDate: trip.end_date,
    travelStyle: trip.travel_style,
    travelPace: trip.travel_pace,
    totalBudget: trip.total_budget,
    isPublic: trip.is_public === 1,
    startingLocation: trip.starting_location,
    destinationId: trip.destination_id,
  };
}

function receipt(trip) {
  return { id: trip.id, version: trip.version, daysVersion: snapshot(tripDays(trip)) };
}

function tripFailure(res, err, context) {
  if (err instanceof TravelAiError) return res.status(err.status).json({ success: false, code: err.code, error: err.message, field: err.field });
  if ((err.extendedCode || err.code) === 'SQLITE_CONSTRAINT_FOREIGNKEY' || /FOREIGN KEY constraint failed/i.test(err.message)) {
    return res.status(400).json({ success: false, code: 'TRIP_VALIDATION', field: 'destinationId', error: 'Điểm đến không còn trong danh mục.' });
  }
  console.error(context, err);
  return res.status(500).json({ success: false, error: 'Lỗi server' });
}

function routeTripId(req) {
  const id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || !Number.isSafeInteger(id) || id < 1) invalid('id', 'Mã chuyến đi không hợp lệ.');
  return id;
}

async function requireOwner(db, id, userId) {
  const trip = await db.get('SELECT * FROM trips WHERE id = ? AND user_id = ?', id, userId);
  if (!trip) throw new TravelAiError('TRIP_NOT_FOUND', 404, 'Không tìm thấy chuyến đi.');
  return trip;
}

function editConflict() {
  return new TravelAiError('TRIP_EDIT_CONFLICT', 409, 'Chuyến đi đã thay đổi ở một phiên khác. Hãy mở lại bản đã lưu trước khi áp dụng chỉnh sửa.');
}

function checkVersion(expected, current, changed) {
  if (expected == null) return;
  if (!Number.isSafeInteger(expected) || expected < 1) invalid('expectedVersion', 'Phiên bản chuyến đi không hợp lệ.');
  if (expected > current || (expected !== current && changed)) throw editConflict();
}

// ── GET /api/trips ─────────────────────────────────────────
router.get('/', authMiddleware, async (req, res) => {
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

    const trips = await db.all(sql, ...params);

    // Tính toán tổng chi tiêu thực tế cho mỗi trip
    const getExpenses = 'SELECT COALESCE(SUM(amount), 0) as total FROM trip_expenses WHERE trip_id = ?';
    const result = await Promise.all(trips.map(async trip => ({
      ...tripData(trip, await getStoredSettings(trip.id, db)),
      actualSpent: (await db.get(getExpenses, trip.id)).total,
    })));

    return res.json({ success: true, data: result, total: result.length });
  } catch (err) {
    console.error('Trips list error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── GET /api/trips/:id ─────────────────────────────────────
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const trip = await db.get(`
      SELECT t.*, d.name as dest_name, d.image_url as dest_image, d.lat as dest_lat, d.lng as dest_lng
      FROM trips t
      LEFT JOIN destinations d ON t.destination_id = d.id
      WHERE t.id = ? AND (t.user_id = ? OR t.is_public = 1)
    `, routeTripId(req), req.user.id);

    if (!trip) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });

    const isOwner = trip.user_id === req.user.id;
    const expenses = isOwner ? await db.all('SELECT * FROM trip_expenses WHERE trip_id = ? ORDER BY date, id', trip.id) : [];
    const settings = await getStoredSettings(trip.id, db);
    const data = tripData(trip, settings, expenses);
    // Edits must still refer to the version saved in the database.
    const daysVersion = isOwner ? snapshot(data.days) : undefined;
    try {
      await restoreSavedMealPins(db, data);
    } catch (err) {
      // A missing or outdated dining catalogue must not block opening a trip.
      console.warn('Could not restore saved meal pins:', err.message);
    }
    if (trip.status === 'completed' && isOwner) {
      data.reviewContext = require('../../backend/services/review-destinations').tripProvinces(trip, settings);
    }
    if (!isOwner) {
      for (const key of ['settings', 'user_id', 'version', 'budget', 'budgetUnit', 'mustVisit', 'avoid', 'assumptions', 'budgetSuggestions', 'notes']) delete data[key];
    }

    return res.json({
      success: true,
      data: {
        ...data,
        daysVersion,
        isOwner,
        expenses,
      }
    });
  } catch (err) {
    return tripFailure(res, err, 'Trip detail error:');
  }
});

// ── POST /api/trips/adjust-duration ────────────────────────
router.post('/adjust-duration', authMiddleware, (req, res) => {
  try {
    const { day, activityId, deltaMinutes, transport, pinnedIds } = req.body || {};
    const preview = previewDurationAdjustment(day, activityId, deltaMinutes, {
      transport: transport || 'car',
      pinnedIds: Array.isArray(pinnedIds) ? pinnedIds : []
    });
    return res.json({ success: true, data: preview });
  } catch (err) {
    return res.status(400).json({ success: false, error: err.message || 'Không thể tính toán điều chỉnh thời lượng.' });
  }
});

// ── POST /api/trips ────────────────────────────────────────
router.post('/', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const trip = { user_id: req.user.id, ...tripFields(req.body) };
    const settings = plannerSettings(req.body);
    const requestId = req.get('Idempotency-Key') || req.body.requestId || req.body.idempotencyKey || null;
    if (requestId != null && (typeof requestId !== 'string' || !/^[a-zA-Z0-9_-]{16,100}$/.test(requestId))) {
      return res.status(400).json({ success: false, error: 'Mã yêu cầu lưu chuyến đi không hợp lệ.' });
    }

    const insertTrip = `
      INSERT INTO trips
        (user_id, destination_id, title, destination, starting_location, cover_image,
         start_date, end_date, duration, total_budget, status, is_public,
         participants, travel_style, travel_pace, interests, notes, days)
      VALUES
        (@user_id, @destination_id, @title, @destination, @starting_location, @cover_image,
         @start_date, @end_date, @duration, @total_budget, @status, @is_public,
         @participants, @travel_style, @travel_pace, @interests, @notes, @days)
    `;
    const fingerprint = requestId ? snapshot({ trip, settings }) : null;
    if (isManual(settings, trip)) {
      settings.manualSchedule = true;
      // Replays still return the original receipt if a routing provider is now offline.
      const replay = requestId && await db.get('SELECT 1 FROM trip_save_requests WHERE user_id=? AND request_id=?', req.user.id, requestId);
      if (!replay) await validateSchedule(trip, settings, req.body);
    }
    const result = await db.transaction(async () => {
      if (requestId) {
        const previous = await db.get('SELECT trip_id, fingerprint FROM trip_save_requests WHERE user_id = ? AND request_id = ?', req.user.id, requestId);
        if (previous) {
          if (previous.fingerprint !== fingerprint || previous.trip_id == null) {
            throw new TravelAiError('TRIP_SAVE_CONFLICT', 409, 'Yêu cầu lưu này đã được xử lý cho một phiên bản khác của bản nháp.');
          }
          return { trip: await requireOwner(db, previous.trip_id, req.user.id), reused: true };
        }
      }
      const { lastInsertRowid: id } = await db.run(insertTrip, trip);
      await saveSettings(id, settings, db);
      if (requestId) {
        await db.run('INSERT INTO trip_save_requests (user_id, request_id, trip_id, fingerprint) VALUES (?, ?, ?, ?)', req.user.id, requestId, id, fingerprint);
      }
      try {
        await notify(db, req.user.id, req.user.id, 'trip_saved',
          `Đã lưu chuyến đi “${trip.title || trip.destination || 'Chuyến đi mới'}”.`,
          null, null, null,
          { channel: 'user', targetType: 'trip', targetId: Number(id), linkUrl: `/planner.html?id=${id}`, dedupeKey: `trip_saved:${id}`, allowSelf: true }
        );
      } catch {}
      return { trip: await requireOwner(db, id, req.user.id), reused: false };
    })();

    return res.status(result.reused ? 200 : 201).json({
      success: true,
      data: receipt(result.trip),
      message: 'Tạo chuyến đi thành công'
    });
  } catch (err) {
    return tripFailure(res, err, 'Trip create error:');
  }
});

// ── PUT /api/trips/:id ─────────────────────────────────────
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const tripId = routeTripId(req);
    // Never hold the write lock while waiting for a directions provider.
    const before = await requireOwner(db, tripId, req.user.id);
    const merged = {...await getStoredSettings(tripId, db), ...plannerSettings(req.body)};
    const proposed = {...before,...tripFields(req.body,before)};
    const manual = isManual(merged, proposed);
    if (manual) await validateSchedule(proposed, merged, req.body, true);
    const data = await db.transaction(async () => {
      const existing = await requireOwner(db, tripId, req.user.id);
      if (existing.version !== before.version && manual) throw editConflict();
      const changes = tripFields(req.body, existing);
      const settings = plannerSettings(req.body);
      const previousSettings = await getStoredSettings(tripId, db);
      if (previousSettings.manualSchedule && !manual) throw editConflict();
      if (manual) {
        Object.assign(settings,{manualSchedule:true,endingLocation:merged.endingLocation});
        changes.days=proposed.days;
      }
      const days = tripDays(existing);
      const columns = Object.keys(changes).filter(column => column === 'days'
        ? !isDeepStrictEqual(readJson(changes.days, []), days) : changes[column] !== existing[column]);
      const changedSettings = !isDeepStrictEqual({ ...previousSettings, ...settings }, previousSettings);
      const changed = Boolean(columns.length || changedSettings);
      const { expectedVersion, expectedDaysVersion } = req.body;
      if (expectedDaysVersion && expectedDaysVersion !== snapshot(days) && (expectedVersion == null || changed)) throw editConflict();
      checkVersion(expectedVersion, existing.version, changed);
      if (!changed) return receipt(existing);

      const assignments = [...columns.map(column => `${column} = @${column}`), 'version = version + 1', "updated_at = datetime('now','localtime')"];
      await db.run(`UPDATE trips SET ${assignments.join(', ')} WHERE id = @id AND user_id = @user_id`, { ...changes, id: tripId, user_id: req.user.id });
      if (changedSettings) await saveSettings(tripId, settings, db);
      return receipt(await requireOwner(db, tripId, req.user.id));
    })();

    return res.json({ success: true, data, message: 'Cập nhật chuyến đi thành công' });
  } catch (err) {
    return tripFailure(res, err, 'Trip update error:');
  }
});

// ── DELETE /api/trips/:id ──────────────────────────────────
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const tripId = routeTripId(req);
    const result = await db.run('DELETE FROM trips WHERE id = ? AND user_id = ?', tripId, req.user.id);
    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });
    return res.json({ success: true, message: 'Đã xóa chuyến đi' });
  } catch (err) {
    return tripFailure(res, err, 'Trip delete error:');
  }
});

// ── POST /api/trips/:id/duplicate ─────────────────────────
router.post('/:id/duplicate', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const tripId = routeTripId(req);
    const data = await db.transaction(async () => {
      const trip = await requireOwner(db, tripId, req.user.id);
      const { lastInsertRowid: id } = await db.run(`
        INSERT INTO trips
          (user_id, destination_id, title, destination, starting_location, cover_image,
           start_date, end_date, duration, total_budget, status, is_public,
           participants, travel_style, travel_pace, interests, notes, days)
        VALUES
          (@user_id, @destination_id, @title, @destination, @starting_location, @cover_image,
           @start_date, @end_date, @duration, @total_budget, 'planning', 0,
           @participants, @travel_style, @travel_pace, @interests, @notes, @days)
      `, { ...trip, title: `[Bản sao] ${trip.title}`.slice(0, 500) });
      await saveSettings(id, await getStoredSettings(tripId, db), db);
      return receipt(await requireOwner(db, id, req.user.id));
    })();

    return res.json({ success: true, data, message: 'Đã sao chép chuyến đi' });
  } catch (err) {
    return tripFailure(res, err, 'Trip duplicate error:');
  }
});

// ── POST /api/trips/:id/share ──────────────────────────────
router.post('/:id/share', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const id = routeTripId(req);
    const { isPublic, expectedVersion } = req.body ?? {};
    if (![true, false, 0, 1].includes(isPublic)) invalid('isPublic', 'Lựa chọn chia sẻ không hợp lệ.');
    const visibility = isPublic ? 1 : 0;
    const data = await db.transaction(async () => {
      const trip = await requireOwner(db, id, req.user.id);
      const changed = visibility !== trip.is_public;
      checkVersion(expectedVersion, trip.version, changed);
      if (!changed) return receipt(trip);
      await db.run("UPDATE trips SET is_public = ?, version = version + 1, updated_at = datetime('now','localtime') WHERE id = ? AND user_id = ?", visibility, id, req.user.id);
      return receipt(await requireOwner(db, id, req.user.id));
    })();
    return res.json({ success: true, data, isPublic: visibility, message: isPublic ? 'Đã chia sẻ công khai' : 'Đã đặt về riêng tư' });
  } catch (err) {
    return tripFailure(res, err, 'Trip share error:');
  }
});

// ── GET /api/trips/:id/expenses ────────────────────────────
router.get('/:id/expenses', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const trip = await db.get('SELECT id FROM trips WHERE id = ? AND user_id = ?', parseInt(req.params.id), req.user.id);
    if (!trip) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });

    const expenses = await db.all('SELECT * FROM trip_expenses WHERE trip_id = ? ORDER BY date, id', trip.id);
    const total = expenses.reduce((s, e) => s + e.amount, 0);

    return res.json({ success: true, data: expenses, total });
  } catch (err) {
    console.error('Expenses list error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/trips/:id/expenses ───────────────────────────
router.post('/:id/expenses', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const trip = await db.get('SELECT id FROM trips WHERE id = ? AND user_id = ?', parseInt(req.params.id), req.user.id);
    if (!trip) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });

    const { category, amount, description, date } = req.body;
    const numericAmount = Number(amount);
    if (typeof category !== 'string' || !category.trim() || !Number.isSafeInteger(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ success: false, error: 'Hãy nhập danh mục và số tiền hợp lệ' });
    }

    const result = await db.run(`
      INSERT INTO trip_expenses (trip_id, category, amount, description, date)
      VALUES (@trip_id, @category, @amount, @description, @date)
    `, { trip_id: trip.id, category, amount: numericAmount, description: description || null, date: date || null });

    const expense = await db.get('SELECT * FROM trip_expenses WHERE id = ? AND trip_id = ?', result.lastInsertRowid, trip.id);
    return res.status(201).json({ success: true, data: expense, message: 'Đã thêm khoản chi tiêu' });
  } catch (err) {
    console.error('Expense create error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── DELETE /api/trips/:id/expenses/:expenseId ──────────────
router.delete('/:id/expenses/:expenseId', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const trip = await db.get('SELECT id FROM trips WHERE id = ? AND user_id = ?', parseInt(req.params.id), req.user.id);
    if (!trip) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });

    await db.run('DELETE FROM trip_expenses WHERE id = ? AND trip_id = ?', parseInt(req.params.expenseId), trip.id);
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
