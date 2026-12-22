'use strict';
/**
 * api/routes/notifications.db.js
 * Strictly separates personal user notifications (channel='user') from
 * operational admin notifications (channel='admin').
 * - ?channel=admin requires active role='admin' AND authPortal='admin' (403 otherwise).
 * - Default (?channel=user or omitted) NEVER returns admin operational items.
 * - Per-account read state (each recipient has their own row).
 */

const router = require('express').Router();
const asyncHandler = require('./async-handler');
const { getDb } = require('../../database/db');
const { requireAuth, requirePermission } = require('../../backend/middleware/auth.middleware');
const { notify } = require('../../backend/services/community.service');

router.use(requireAuth);
function resolveRequestedChannel(req, res) {
  const raw = String(req.query.channel || req.body?.channel || 'user').toLowerCase().trim();
  if (raw === 'admin') {
    if (req.user?.role !== 'admin' || req.authPortal !== 'admin') {
      res.status(403).json({
        success: false,
        code: 'ADMIN_NOTIFICATION_FORBIDDEN',
        error: '⛔ Bạn không có quyền truy cập kênh thông báo vận hành quản trị.'
      });
      return null;
    }
    return 'admin';
  }
  return 'user';
}

router.get('/', asyncHandler(async (req, res) => {
  const channel = resolveRequestedChannel(req, res);
  if (!channel) return;
  const db = getDb();
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
  const hasLevel = (await db.pragma('table_info(notifications)')).some(c => c.name === 'level');

  const items = await db.all(`
    SELECT n.id, n.channel, n.kind, ${hasLevel ? "coalesce(n.level,'info')" : "'info'"} AS level,
           n.message, n.read_at, n.created_at,
           COALESCE(p.id, CASE WHEN ? = 'admin' AND ct.status = 'pending' AND u.id IS NOT NULL THEN ct.id ELSE NULL END) AS post_id,
           n.comment_id, n.report_id,
           n.target_type, n.target_id, n.link_url,
           COALESCE(actor.display_name, actor.name) AS actor_name, actor.avatar AS actor_avatar
    FROM notifications n
    LEFT JOIN published_community p ON p.id = n.post_id
    LEFT JOIN community_trips ct ON ct.id = n.post_id
    LEFT JOIN users u ON u.id = ct.user_id AND u.is_active = 1 AND u.deleted_at IS NULL
    LEFT JOIN users actor ON actor.id = n.actor_id
    WHERE n.user_id = ? AND coalesce(n.channel, 'user') = ?
    ORDER BY n.id DESC
    LIMIT ?
  `, channel, req.user.id, channel, limit);

  const unread = (await db.get(`
    SELECT COUNT(*) AS cnt
    FROM notifications
    WHERE user_id = ? AND coalesce(channel, 'user') = ? AND read_at IS NULL
  `, req.user.id, channel)).cnt;

  return res.json({ success: true, channel, data: items, unread });
}));

router.patch('/:id/read', asyncHandler(async (req, res) => {
  const db = getDb();
  if (req.params.id === 'all') {
    const channel = resolveRequestedChannel(req, res);
    if (!channel) return;
    await db.run(`
      UPDATE notifications
      SET read_at = datetime('now','localtime')
      WHERE user_id = ? AND coalesce(channel, 'user') = ? AND read_at IS NULL
    `, req.user.id, channel);
    return res.json({ success: true, channel });
  }

  const row = await db.get('SELECT id, user_id, coalesce(channel, \'user\') AS channel FROM notifications WHERE id = ? AND user_id = ?', req.params.id, req.user.id);
  if (!row) return res.status(404).json({ success: false, error: 'Không tìm thấy thông báo' });
  if (row.channel === 'admin' && (req.user.role !== 'admin' || req.authPortal !== 'admin')) {
    return res.status(403).json({ success: false, error: '⛔ Không có quyền thao tác thông báo quản trị.' });
  }

  await db.run("UPDATE notifications SET read_at = coalesce(read_at, datetime('now','localtime')) WHERE user_id = ? AND id = ?", req.user.id, row.id);
  return res.json({ success: true });
}));

router.post('/system', requirePermission('notifications.manage'), asyncHandler(async (req, res) => {
  const message = String(req.body.message || '').trim();
  const db = getDb();
  if (!message || !(await db.get('SELECT id FROM users WHERE id = ? AND deleted_at IS NULL', req.body.userId ?? null))) {
    return res.status(400).json({ success: false, error: 'Thiếu người nhận hoặc nội dung' });
  }
  await notify(db, req.body.userId, req.user.id, 'system', message, null, null, null, {
    channel: 'user',
    targetType: 'system',
    linkUrl: req.body.linkUrl || null
  });
  return res.json({ success: true });
}));

module.exports = router;
