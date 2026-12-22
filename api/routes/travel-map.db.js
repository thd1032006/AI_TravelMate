'use strict';

/**
 * Travel Trip - API Route: My Travel Map (Vietnam-only, 34 canonical provinces/cities per NQ 202/2025/QH15)
 * - Normalizes ALL legacy province names/codes (e.g. 'Đà Nẵng', 'Hà Giang', 'VN-03', '48') to canonical 34 mapCodes
 * - Deduplicates stats & lists on the same canonical 34-unit dataset
 * - World map endpoints are removed/disabled (410 Gone)
 */

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { getDb } = require('../../database/db');
const { authMiddleware } = require('./auth.db');
const { ADMIN_UNITS_34, resolveMapCode } = require('../../database/vietnam-admin-2025');

const TOTAL_PROVINCES = ADMIN_UNITS_34.length; // 34

function canonicalizeRows(rows, includeNotes = true) {
  const byCode = new Map();

  for (const r of rows) {
    const resolved = resolveMapCode(r.province_code);
    if (!resolved) continue;
    const code = resolved.mapCode;
    const existing = byCode.get(code);
    const noteText = includeNotes ? (r.notes || null) : null;

    if (!existing) {
      byCode.set(code, {
        code,
        adminCode: resolved.adminCode,
        name: resolved.unit.name,
        status: r.status === 'visited' ? 'visited' : 'planning',
        visitedDate: r.visited_date || null,
        visitedAt: r.visited_date || null,
        notes: noteText,
        note: noteText,
        updatedAt: r.updated_at || null
      });
    } else {
      // 'visited' takes priority over 'planning' when two merged former provinces collide
      const mergedStatus = (existing.status === 'visited' || r.status === 'visited') ? 'visited' : 'planning';
      const mergedDate = existing.visitedDate || r.visited_date || null;
      const mergedNotes = includeNotes
        ? ([...new Set([existing.notes, r.notes].map(s => String(s || '').trim()).filter(Boolean))].join(' | ') || null)
        : null;
      byCode.set(code, {
        ...existing,
        status: mergedStatus,
        visitedDate: mergedDate,
        visitedAt: mergedDate,
        notes: mergedNotes,
        note: mergedNotes
      });
    }
  }

  const visited = [];
  const planning = [];
  const details = {};
  const provinces = {};

  for (const [code, info] of byCode.entries()) {
    if (info.status === 'visited') visited.push(code);
    else if (info.status === 'planning') planning.push(code);
    details[code] = info;
    provinces[code] = info;
  }

  const visitedCount = visited.length;
  const planningCount = planning.length;
  const remainingCount = Math.max(0, TOTAL_PROVINCES - visitedCount);
  const percentage = Math.round((visitedCount / TOTAL_PROVINCES) * 100);

  return {
    visited,
    planning,
    details,
    provinces,
    stats: {
      visitedCount,
      planningCount,
      remainingCount,
      totalProvinces: TOTAL_PROVINCES,
      percentage
    }
  };
}

// ── World map removed per Vietnam-only scope ─────────────────
router.all(['/world', '/world/*'], (req, res) => {
  return res.status(410).json({
    success: false,
    code: 'WORLD_MAP_REMOVED',
    error: 'Bản đồ của tôi hiện chỉ phục vụ 34 tỉnh, thành phố của Việt Nam.'
  });
});

// ── GET /api/travel-map (Logged-in user's Vietnam map) ───────
router.get('/', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const rows = await db.all(`
      SELECT province_code, status, visited_date, notes, updated_at
      FROM user_travel_maps
      WHERE user_id = ?
      ORDER BY updated_at DESC
    `, req.user.id);

    const share = await db.get(`
      SELECT share_token, is_active, include_notes, created_at
      FROM user_map_shares
      WHERE user_id = ? AND is_active = 1
    `, req.user.id);

    const payload = canonicalizeRows(rows, true);

    return res.json({
      success: true,
      data: {
        ...payload,
        share: share || null
      }
    });
  } catch (err) {
    console.error('Travel map get error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi tải bản đồ' });
  }
});

// ── POST /api/travel-map (Upsert single or bulk provinces) ───
router.post('/', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const upsertStmt = `
      INSERT INTO user_travel_maps (user_id, province_code, status, visited_date, notes, updated_at)
      VALUES (?, ?, ?, ?, ?, datetime('now','localtime'))
      ON CONFLICT(user_id, province_code) DO UPDATE SET
        status = excluded.status,
        visited_date = COALESCE(excluded.visited_date, user_travel_maps.visited_date),
        notes = excluded.notes,
        updated_at = datetime('now','localtime')
    `;
    const deleteStmt = 'DELETE FROM user_travel_maps WHERE user_id = ? AND province_code = ?';

    // Bulk update: { provinces: { ... } }
    if (req.body.provinces && typeof req.body.provinces === 'object') {
      await db.transaction(async (provs) => {
        for (const [rawCode, info] of Object.entries(provs)) {
          const resolved = resolveMapCode(rawCode);
          if (!resolved) continue;
          const code = resolved.mapCode;
          // Clean up any legacy non-canonical row if caller passed legacy key
          if (rawCode !== code) await db.run(deleteStmt, req.user.id, rawCode);
          if (!info || !info.status) {
            await db.run(deleteStmt, req.user.id, code);
          } else if (['visited', 'planning'].includes(info.status)) {
            await db.run(upsertStmt,
              req.user.id,
              code,
              info.status,
              info.visitedAt || info.visitedDate || info.visited_date || null,
              info.note ?? info.notes ?? null
            );
          }
        }
      })(req.body.provinces);
      return res.json({ success: true, message: 'Đã cập nhật bản đồ du lịch thành công' });
    }

    const body = req.body || {};
    const province_code = body.province_code || body.provinceCode;
    const status = body.status;
    const visited_date = body.visited_date || body.visitedDate || body.visitedAt || null;
    const notes = body.notes ?? body.note ?? null;
    if (!province_code) {
      return res.status(400).json({ success: false, error: 'Mã tỉnh/thành không được để trống' });
    }
    if (!['visited', 'planning'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Trạng thái không hợp lệ (phải là visited hoặc planning)' });
    }

    const resolved = resolveMapCode(province_code);
    if (!resolved) {
      return res.status(400).json({ success: false, error: 'Mã hoặc tên tỉnh/thành không thuộc danh mục 34 tỉnh, thành Việt Nam.' });
    }
    const canonicalCode = resolved.mapCode;

    await db.transaction(async () => {
      if (province_code !== canonicalCode) await db.run(deleteStmt, req.user.id, province_code);
      await db.run(upsertStmt, req.user.id, canonicalCode, status, visited_date || null, notes ?? null);
    })();

    return res.json({
      success: true,
      province_code: canonicalCode,
      message: `Đã lưu trạng thái ${status === 'visited' ? 'Đã đến' : 'Muốn đến'} cho ${resolved.unit.name}`
    });
  } catch (err) {
    console.error('Travel map upsert error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi lưu tỉnh/thành' });
  }
});

// ── DELETE /api/travel-map/share/revoke ──────────────────────
router.delete('/share/revoke', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    await db.run('UPDATE user_map_shares SET is_active = 0 WHERE user_id = ?', req.user.id);
    return res.json({ success: true, message: 'Đã thu hồi link chia sẻ công khai' });
  } catch (err) {
    console.error('Travel map revoke error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi thu hồi link chia sẻ' });
  }
});

// ── DELETE /api/travel-map/:code (Unmark province) ──────────
router.delete('/:code', authMiddleware, async (req, res) => {
  try {
    const rawCode = req.params.code;
    const resolved = resolveMapCode(rawCode);
    const canonicalCode = resolved ? resolved.mapCode : rawCode;
    const db = getDb();
    const res1 = await db.run('DELETE FROM user_travel_maps WHERE user_id = ? AND province_code = ?', req.user.id, canonicalCode);
    const res2 = rawCode !== canonicalCode
      ? await db.run('DELETE FROM user_travel_maps WHERE user_id = ? AND province_code = ?', req.user.id, rawCode)
      : { changes: 0 };

    return res.json({
      success: true,
      province_code: canonicalCode,
      message: `Đã bỏ đánh dấu ${resolved?.unit?.name || canonicalCode}`,
      deleted: (res1.changes + res2.changes) > 0
    });
  } catch (err) {
    console.error('Travel map delete error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi bỏ đánh dấu' });
  }
});

// ── POST /api/travel-map/share ───────────────────────────────
router.post('/share', authMiddleware, async (req, res) => {
  try {
    const includeNotes = Boolean(req.body?.include_notes ?? req.body?.includeNotes);
    const db = getDb();
    let share = await db.get('SELECT * FROM user_map_shares WHERE user_id = ?', req.user.id);

    if (share) {
      await db.run(`
        UPDATE user_map_shares
        SET is_active = 1, include_notes = ?, share_token = COALESCE(share_token, ?)
        WHERE user_id = ?
      `, includeNotes ? 1 : 0, crypto.randomBytes(16).toString('hex'), req.user.id);
      share = await db.get('SELECT * FROM user_map_shares WHERE user_id = ?', req.user.id);
    } else {
      const newToken = crypto.randomBytes(16).toString('hex');
      await db.run(`
        INSERT INTO user_map_shares (user_id, share_token, is_active, include_notes)
        VALUES (?, ?, 1, ?)
      `, req.user.id, newToken, includeNotes ? 1 : 0);
      share = await db.get('SELECT * FROM user_map_shares WHERE user_id = ?', req.user.id);
    }

    return res.json({
      success: true,
      data: {
        token: share.share_token,
        shareToken: share.share_token,
        shareUrl: `/my-travel-map.html?share=${share.share_token}`,
        includeNotes: share.include_notes === 1,
        isActive: share.is_active === 1
      },
      message: 'Đã tạo link chia sẻ bản đồ'
    });
  } catch (err) {
    console.error('Travel map share error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi tạo link chia sẻ' });
  }
});

// ── GET /api/travel-map/shared/:token & /share/:token ───────
router.get(['/shared/:token', '/share/:token'], async (req, res) => {
  try {
    const { token } = req.params;
    const db = getDb();

    const share = await db.get(`
      SELECT s.*, COALESCE(u.display_name,u.name) as user_name, u.avatar as user_avatar
      FROM user_map_shares s
      JOIN users u ON s.user_id = u.id
      WHERE s.share_token = ? AND s.is_active = 1
    `, token);

    if (!share) {
      return res.status(404).json({ success: false, error: 'Link chia sẻ không tồn tại hoặc đã bị thu hồi' });
    }

    const rows = await db.all(`
      SELECT province_code, status, visited_date, notes, updated_at
      FROM user_travel_maps
      WHERE user_id = ?
    `, share.user_id);

    const payload = canonicalizeRows(rows, share.include_notes === 1);

    return res.json({
      success: true,
      data: {
        ownerName: share.user_name,
        ...payload,
        includeNotes: share.include_notes === 1
      }
    });
  } catch (err) {
    console.error('Travel map shared view error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi mở bản đồ chia sẻ' });
  }
});

// ── POST /api/travel-map/import ──────────────────────────────
router.post('/import', authMiddleware, async (req, res) => {
  try {
    const { items } = req.body || {};
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: 'Không có dữ liệu hợp lệ để nhập' });
    }

    const db = getDb();
    let importedCount = 0;
    const stmt = `
      INSERT INTO user_travel_maps (user_id, province_code, status, visited_date, notes, updated_at)
      VALUES (?, ?, ?, ?, ?, datetime('now','localtime'))
      ON CONFLICT(user_id, province_code) DO UPDATE SET
        status = CASE WHEN user_travel_maps.status = 'visited' OR excluded.status = 'visited' THEN 'visited' ELSE 'planning' END,
        visited_date = COALESCE(excluded.visited_date, user_travel_maps.visited_date),
        notes = COALESCE(excluded.notes, user_travel_maps.notes),
        updated_at = datetime('now','localtime')
    `;

    await db.transaction(async (rows) => {
      for (const item of rows) {
        const resolved = resolveMapCode(item?.province_code);
        if (resolved && ['visited', 'planning'].includes(item.status)) {
          await db.run(stmt, req.user.id, resolved.mapCode, item.status, item.visited_date || null, item.notes || null);
          importedCount++;
        }
      }
    })(items);

    return res.json({
      success: true,
      importedCount,
      message: `Đã đồng bộ thành công ${importedCount} tỉnh/thành vào tài khoản của bạn!`
    });
  } catch (err) {
    console.error('Travel map import error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi đồng bộ dữ liệu' });
  }
});

module.exports = router;
