'use strict';
const router = require('express').Router();
const { getDb } = require('../../database/db');
const { requireAuth, requireAdmin } = require('../../backend/middleware/auth.middleware');
const { notify } = require('../../backend/services/community.service');
router.use(requireAuth);
router.get('/', (req,res) => {
  const db = getDb();
  const hasLevel = db.pragma('table_info(notifications)').some(c => c.name === 'level');
  const isAdmin = req.user.role === 'admin' && (!req.authPortal || req.authPortal === 'admin') ? 1 : 0;
  const items = db.prepare(`SELECT n.id,n.kind,${hasLevel ? "coalesce(n.level,'info')" : "'info'"} as level,n.message,n.read_at,n.created_at,
    COALESCE(p.id, CASE WHEN ? = 1 AND ct.status = 'pending' AND u.id IS NOT NULL THEN ct.id ELSE NULL END) as post_id,
    n.comment_id,n.report_id
    FROM notifications n
    LEFT JOIN published_community p ON p.id=n.post_id
    LEFT JOIN community_trips ct ON ct.id=n.post_id
    LEFT JOIN users u ON u.id=ct.user_id AND u.is_active=1 AND u.deleted_at IS NULL
    WHERE n.user_id=? ORDER BY n.id DESC`).all(isAdmin, req.user.id);
  res.json({success:true,data:items,unread:items.filter(n=>!n.read_at).length});
});
router.patch('/:id/read', (req,res) => {
  const db = getDb();
  if (req.params.id === 'all') db.prepare("UPDATE notifications SET read_at=datetime('now','localtime') WHERE user_id=? AND read_at IS NULL").run(req.user.id);
  else {
    const result = db.prepare("UPDATE notifications SET read_at=coalesce(read_at,datetime('now','localtime')) WHERE user_id=? AND id=?").run(req.user.id,req.params.id);
    if (!result.changes) return res.status(404).json({success:false,error:'Không tìm thấy thông báo'});
  }
  res.json({success:true});
});
router.post('/system', requireAdmin, (req,res) => {
  const message=String(req.body.message || '').trim(), db=getDb();
  if (!message || !db.prepare('SELECT id FROM users WHERE id=? AND deleted_at IS NULL').get(req.body.userId ?? null))
    return res.status(400).json({success:false,error:'Thiếu người nhận hoặc nội dung'});
  notify(db,req.body.userId,req.user.id,'system',message);
  res.json({success:true});
});
module.exports=router;
