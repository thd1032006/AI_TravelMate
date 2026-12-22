'use strict';
/**
 * api/routes/support.db.js
 * Real persisted callback / support / appeal requests from users (including Hotline popup).
 * Distinct from tel: links (which only open the device dialer and NEVER emit fake "call connected" events).
 */

const express = require('express');
const router = express.Router();
const { getDb } = require('../../database/db');
const { optionalAuth } = require('../../backend/middleware/auth.middleware');
const { notifyAdmins } = require('../../backend/services/community.service');

const TYPE_LABELS = {
  callback: 'gọi lại',
  support: 'hỗ trợ',
  appeal: 'khiếu nại'
};

router.get('/public-config', async (_req, res) => {
  try {
    const db = getDb();
    const rows = await db.all(`
      SELECT key, value FROM system_settings
      WHERE key IN ('support_hotline', 'support_hours', 'support_email', 'site_notice')
    `);
    const map = Object.fromEntries(rows.map(r => [r.key, r.value]));
    return res.json({
      success: true,
      data: {
        hotline: map.support_hotline || '0966 559 760',
        hours: map.support_hours || 'Thứ 2 - Chủ nhật: 6:00 - 23:00',
        email: map.support_email || 'dangsmile103@gmail.com',
        siteNotice: map.site_notice || ''
      }
    });
  } catch {
    return res.json({
      success: true,
      data: {
        hotline: '0966 559 760',
        hours: 'Thứ 2 - Chủ nhật: 6:00 - 23:00',
        email: 'dangsmile103@gmail.com',
        siteNotice: ''
      }
    });
  }
});

router.post('/requests', optionalAuth, async (req, res) => {
  try {
    const db = getDb();
    const body = req.body || {};
    const name = String(body.name || req.user?.name || '').trim().slice(0, 120);
    const phone = String(body.phone || '').trim().slice(0, 30);
    const email = String(body.email || req.user?.email || '').trim().slice(0, 160) || null;
    const requestType = ['callback', 'support', 'appeal'].includes(body.requestType) ? body.requestType : 'callback';
    const message = String(body.message || '').trim().slice(0, 2000);
    const sourcePage = String(body.sourcePage || '').trim().slice(0, 200) || null;
    const requestKey = typeof body.requestKey === 'string' && body.requestKey.trim().length >= 8 && body.requestKey.trim().length <= 100
      ? body.requestKey.trim()
      : null;

    if (!name || name.length < 2) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập họ tên của bạn.' });
    }
    const digitsOnly = phone.replace(/[^0-9]/g, '');
    if (digitsOnly.length < 8 || digitsOnly.length > 15) {
      return res.status(400).json({ success: false, error: 'Vui lòng nhập số điện thoại hợp lệ (8–15 chữ số).' });
    }
    if (!message || message.length < 5) {
      return res.status(400).json({ success: false, error: 'Vui lòng mô tả ngắn gọn nội dung cần hỗ trợ.' });
    }

    const saved = await db.transaction(async () => {
      if (requestKey) {
        const existing = await db.get('SELECT id, status, created_at FROM support_requests WHERE request_key = ?', requestKey);
        if (existing) return { id: existing.id, reused: true };
      }

      const id = (await db.run(`
        INSERT INTO support_requests (user_id, name, phone, email, request_type, message, source_page, request_key, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new')
      `, req.user?.id || null, name, phone, email, requestType, message, sourcePage, requestKey)).lastInsertRowid;

      const typeLabel = TYPE_LABELS[requestType] || 'hỗ trợ';
      await notifyAdmins(
        db,
        'support.manage',
        req.user?.id || null,
        'support_request',
        `Yêu cầu ${typeLabel} mới từ ${name} (${phone}): “${message.slice(0, 90)}${message.length > 90 ? '…' : ''}”.`,
        {
          targetType: 'support_request',
          targetId: Number(id),
          linkUrl: `/admin-dashboard.html#support?id=${id}`,
          dedupePrefix: `admin_support_req:${id}`,
          excludeActor: false
        }
      );

      return { id: Number(id), reused: false };
    })();

    return res.status(saved.reused ? 200 : 201).json({
      success: true,
      data: { id: saved.id, requestType, status: 'new' },
      message: 'Đã tiếp nhận yêu cầu hỗ trợ. Đội ngũ Travel Trip sẽ liên hệ lại với bạn sớm nhất.'
    });
  } catch (err) {
    console.error('Support request error:', err);
    return res.status(500).json({ success: false, error: 'Không thể gửi yêu cầu hỗ trợ lúc này.' });
  }
});

module.exports = router;

