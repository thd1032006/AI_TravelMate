'use strict';

/**
 * AI TravelMate / Travel Trip - API Route: My Travel Map
 * Stores personalized province & world country tracking per-user in SQLite
 * Supports guest import, ownership check, public read-only shares with token revocation.
 */

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { getDb } = require('../../database/db');
const { authMiddleware } = require('./auth.db');

// ── GET /api/travel-map (Logged-in user's map) ───────────────
router.get('/', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare(`
      SELECT province_code, status, visited_date, notes, updated_at
      FROM user_travel_maps
      WHERE user_id = ?
      ORDER BY updated_at DESC
    `).all(req.user.id);

    const share = db.prepare(`
      SELECT share_token, is_active, include_notes, created_at
      FROM user_map_shares
      WHERE user_id = ? AND is_active = 1
    `).get(req.user.id);

    const visited = [];
    const planning = [];
    const details = {};

    const provinces = {};
    rows.forEach(r => {
      if (r.status === 'visited') visited.push(r.province_code);
      if (r.status === 'planning') planning.push(r.province_code);
      const itemInfo = {
        status: r.status,
        visitedDate: r.visited_date,
        visitedAt: r.visited_date,
        notes: r.notes,
        note: r.notes,
        updatedAt: r.updated_at
      };
      details[r.province_code] = itemInfo;
      provinces[r.province_code] = itemInfo;
    });

    return res.json({
      success: true,
      data: {
        visited,
        planning,
        details,
        provinces,
        stats: {
          visitedCount: visited.length,
          planningCount: planning.length,
          totalProvinces: 63,
          percentage: Math.round((visited.length / 63) * 100)
        },
        share: share || null
      }
    });
  } catch (err) {
    console.error('Travel map get error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi tải bản đồ' });
  }
});

// ── POST /api/travel-map (Upsert single or bulk provinces) ───
router.post('/', authMiddleware, (req, res) => {
  try {
    const db = getDb();

    // Check bulk update: { provinces: { ... } }
    if (req.body.provinces && typeof req.body.provinces === 'object') {
      const insertStmt = db.prepare(`
        INSERT INTO user_travel_maps (user_id, province_code, status, visited_date, notes, updated_at)
        VALUES (?, ?, ?, ?, ?, datetime('now','localtime'))
        ON CONFLICT(user_id, province_code) DO UPDATE SET
          status = excluded.status,
          visited_date = COALESCE(excluded.visited_date, user_travel_maps.visited_date),
          notes = COALESCE(excluded.notes, user_travel_maps.notes),
          updated_at = datetime('now','localtime')
      `);
      const deleteStmt = db.prepare('DELETE FROM user_travel_maps WHERE user_id = ? AND province_code = ?');

      const upsertTransaction = db.transaction((provs) => {
        for (const [code, info] of Object.entries(provs)) {
          if (!info || !info.status) {
            deleteStmt.run(req.user.id, code);
          } else {
            insertStmt.run(req.user.id, code, info.status, info.visitedAt || info.visitedDate || null, info.note || info.notes || null);
          }
        }
      });
      upsertTransaction(req.body.provinces);
      return res.json({ success: true, message: 'Đã cập nhật bản đồ du lịch thành công' });
    }

    const { province_code, status, visited_date, notes } = req.body;

    if (!province_code) {
      return res.status(400).json({ success: false, error: 'Mã tỉnh thành không được để trống' });
    }
    if (!['visited', 'planning'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Trạng thái không hợp lệ (phải là visited hoặc planning)' });
    }

    db.prepare(`
      INSERT INTO user_travel_maps (user_id, province_code, status, visited_date, notes, updated_at)
      VALUES (?, ?, ?, ?, ?, datetime('now','localtime'))
      ON CONFLICT(user_id, province_code) DO UPDATE SET
        status = excluded.status,
        visited_date = COALESCE(excluded.visited_date, user_travel_maps.visited_date),
        notes = COALESCE(excluded.notes, user_travel_maps.notes),
        updated_at = datetime('now','localtime')
    `).run(req.user.id, province_code, status, visited_date || null, notes || null);

    return res.json({
      success: true,
      message: `Đã lưu trạng thái ${status === 'visited' ? 'Đã đến' : 'Muốn đến'} cho ${province_code}`
    });
  } catch (err) {
    console.error('Travel map upsert error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi lưu tỉnh thành' });
  }
});

// ── DELETE /api/travel-map/:code (Unmark province) ──────────
router.delete('/:code', authMiddleware, (req, res) => {
  try {
    const code = req.params.code;
    const db = getDb();
    const result = db.prepare('DELETE FROM user_travel_maps WHERE user_id = ? AND province_code = ?')
      .run(req.user.id, code);

    return res.json({
      success: true,
      message: `Đã bỏ đánh dấu ${code}`,
      deleted: result.changes > 0
    });
  } catch (err) {
    console.error('Travel map delete error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi bỏ đánh dấu' });
  }
});

// ── POST /api/travel-map/share (Generate/Update Share Token) ─
router.post('/share', authMiddleware, (req, res) => {
  try {
    const { include_notes } = req.body || {};
    const db = getDb();

    let share = db.prepare('SELECT * FROM user_map_shares WHERE user_id = ?').get(req.user.id);

    if (share) {
      db.prepare(`
        UPDATE user_map_shares
        SET is_active = 1, include_notes = ?, share_token = COALESCE(share_token, ?)
        WHERE user_id = ?
      `).run(include_notes ? 1 : 0, crypto.randomBytes(16).toString('hex'), req.user.id);

      share = db.prepare('SELECT * FROM user_map_shares WHERE user_id = ?').get(req.user.id);
    } else {
      const newToken = crypto.randomBytes(16).toString('hex');
      db.prepare(`
        INSERT INTO user_map_shares (user_id, share_token, is_active, include_notes)
        VALUES (?, ?, 1, ?)
      `).run(req.user.id, newToken, include_notes ? 1 : 0);

      share = db.prepare('SELECT * FROM user_map_shares WHERE user_id = ?').get(req.user.id);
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

// ── DELETE /api/travel-map/share (Revoke Share Token) ────────
router.delete('/share/revoke', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    db.prepare('UPDATE user_map_shares SET is_active = 0 WHERE user_id = ?').run(req.user.id);
    return res.json({ success: true, message: 'Đã thu hồi link chia sẻ công khai' });
  } catch (err) {
    console.error('Travel map revoke error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi thu hồi link chia sẻ' });
  }
});

// ── GET /api/travel-map/shared/:token & /share/:token ───────
router.get(['/shared/:token', '/share/:token'], (req, res) => {
  try {
    const { token } = req.params;
    const db = getDb();

    const share = db.prepare(`
      SELECT s.*, u.name as user_name, u.avatar as user_avatar
      FROM user_map_shares s
      JOIN users u ON s.user_id = u.id
      WHERE s.share_token = ? AND s.is_active = 1
    `).get(token);

    if (!share) {
      return res.status(404).json({ success: false, error: 'Link chia sẻ không tồn tại hoặc đã bị thu hồi' });
    }

    const rows = db.prepare(`
      SELECT province_code, status, visited_date, notes
      FROM user_travel_maps
      WHERE user_id = ?
    `).all(share.user_id);

    const visited = [];
    const planning = [];
    const details = {};

    rows.forEach(r => {
      if (r.status === 'visited') visited.push(r.province_code);
      if (r.status === 'planning') planning.push(r.province_code);
      details[r.province_code] = {
        status: r.status,
        visitedDate: r.visited_date,
        notes: share.include_notes === 1 ? r.notes : null
      };
    });

    return res.json({
      success: true,
      data: {
        ownerName: share.user_name,
        visited,
        planning,
        details,
        provinces: details,
        stats: {
          visitedCount: visited.length,
          planningCount: planning.length,
          totalProvinces: 63,
          percentage: Math.round((visited.length / 63) * 100)
        },
        includeNotes: share.include_notes === 1
      }
    });
  } catch (err) {
    console.error('Travel map shared view error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi mở bản đồ chia sẻ' });
  }
});

// ── POST /api/travel-map/import (Import local guest data) ────
router.post('/import', authMiddleware, (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: 'Không có dữ liệu hợp lệ để nhập' });
    }

    const db = getDb();
    let importedCount = 0;

    const stmt = db.prepare(`
      INSERT INTO user_travel_maps (user_id, province_code, status, visited_date, notes, updated_at)
      VALUES (?, ?, ?, ?, ?, datetime('now','localtime'))
      ON CONFLICT(user_id, province_code) DO UPDATE SET
        status = excluded.status,
        visited_date = COALESCE(excluded.visited_date, user_travel_maps.visited_date),
        notes = COALESCE(excluded.notes, user_travel_maps.notes),
        updated_at = datetime('now','localtime')
    `);

    const transaction = db.transaction((rows) => {
      for (const item of rows) {
        if (item.province_code && ['visited', 'planning'].includes(item.status)) {
          stmt.run(req.user.id, item.province_code, item.status, item.visited_date || null, item.notes || null);
          importedCount++;
        }
      }
    });

    transaction(items);

    return res.json({
      success: true,
      importedCount,
      message: `Đã đồng bộ thành công ${importedCount} tỉnh thành vào tài khoản của bạn!`
    });
  } catch (err) {
    console.error('Travel map import error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi đồng bộ dữ liệu' });
  }
});

// ── WORLD MAP ENDPOINTS ───────────────────────────────────────
router.get('/world', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare(`
      SELECT country_code, status, visited_date, notes, updated_at
      FROM user_world_maps
      WHERE user_id = ?
    `).all(req.user.id);

    const visited = [];
    const planning = [];
    const details = {};

    rows.forEach(r => {
      if (r.status === 'visited') visited.push(r.country_code);
      if (r.status === 'planning') planning.push(r.country_code);
      details[r.country_code] = {
        status: r.status,
        visitedDate: r.visited_date,
        notes: r.notes
      };
    });

    return res.json({
      success: true,
      data: {
        visited,
        planning,
        details,
        stats: {
          visitedCount: visited.length,
          planningCount: planning.length
        }
      }
    });
  } catch (err) {
    console.error('World map get error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi tải bản đồ thế giới' });
  }
});

router.post('/world', authMiddleware, (req, res) => {
  try {
    const { country_code, status, visited_date, notes } = req.body;
    if (!country_code || !['visited', 'planning'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Dữ liệu quốc gia không hợp lệ' });
    }

    const db = getDb();
    db.prepare(`
      INSERT INTO user_world_maps (user_id, country_code, status, visited_date, notes, updated_at)
      VALUES (?, ?, ?, ?, ?, datetime('now','localtime'))
      ON CONFLICT(user_id, country_code) DO UPDATE SET
        status = excluded.status,
        visited_date = COALESCE(excluded.visited_date, user_world_maps.visited_date),
        notes = COALESCE(excluded.notes, user_world_maps.notes),
        updated_at = datetime('now','localtime')
    `).run(req.user.id, country_code, status, visited_date || null, notes || null);

    return res.json({ success: true, message: `Đã lưu quốc gia ${country_code}` });
  } catch (err) {
    console.error('World map upsert error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

router.delete('/world/:code', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    db.prepare('DELETE FROM user_world_maps WHERE user_id = ? AND country_code = ?')
      .run(req.user.id, req.params.code);
    return res.json({ success: true, message: 'Đã xóa quốc gia' });
  } catch (err) {
    console.error('World map delete error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

module.exports = router;
