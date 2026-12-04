'use strict';

const fs = require('node:fs');
const path = require('node:path');

const UPLOADS_DIR = path.resolve(__dirname, '../../public/uploads');

function extractUploadFilename(imageUrl) {
  if (typeof imageUrl !== 'string') return null;
  const trimmed = imageUrl.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/^\/uploads\/([^/?#]+)$/);
  if (!match) return null;
  try {
    const decoded = decodeURIComponent(match[1]);
    if (!decoded || decoded.includes('/') || decoded.includes('\\') || decoded.includes('..')) return null;
    return decoded;
  } catch {
    return null;
  }
}

function isUploadReferencedElsewhere(db, filename) {
  const rawUrl = `/uploads/${filename}`;
  const encodedUrl = `/uploads/${encodeURIComponent(filename)}`;
  const likeRaw = `%${rawUrl}%`;
  const likeEncoded = `%${encodedUrl}%`;

  const hasCommunityPost = db.prepare(`
    SELECT 1 FROM community_trips
    WHERE coalesce(status, 'published') != 'deleted'
      AND (cover_image = ? OR cover_image = ?)
    LIMIT 1
  `).get(rawUrl, encodedUrl);
  if (hasCommunityPost) return true;

  const hasTrip = db.prepare(`
    SELECT 1 FROM trips
    WHERE days LIKE ? OR days LIKE ?
    LIMIT 1
  `).get(likeRaw, likeEncoded);
  if (hasTrip) return true;

  const hasDest = db.prepare(`
    SELECT 1 FROM destinations
    WHERE image_url = ? OR image_url = ?
       OR banner_url = ? OR banner_url = ?
       OR attractions LIKE ? OR attractions LIKE ?
    LIMIT 1
  `).get(rawUrl, encodedUrl, rawUrl, encodedUrl, likeRaw, likeEncoded);
  if (hasDest) return true;

  const hasPlace = db.prepare(`
    SELECT 1 FROM candidate_places
    WHERE image_url = ? OR image_url = ?
    LIMIT 1
  `).get(rawUrl, encodedUrl);
  if (hasPlace) return true;

  return false;
}

function deleteUnusedUploadedImage(db, imageUrl) {
  const filename = extractUploadFilename(imageUrl);
  if (!filename) return 0;
  if (isUploadReferencedElsewhere(db, filename)) return 0;

  let deleted = 0;
  if (db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='uploaded_images'").get()) {
    deleted = db.prepare('DELETE FROM uploaded_images WHERE filename = ?').run(filename).changes;
  }
  const diskPath = path.join(UPLOADS_DIR, path.basename(filename));
  try {
    if (fs.existsSync(diskPath)) fs.unlinkSync(diskPath);
  } catch { }
  return deleted;
}

const { getEligibleAdminIdsForPermission } = require('./rbac.service');

function notify(db, userId, actorId, kind, message, postId = null, commentId = null, reportId = null, opts = {}) {
  const {
    channel = 'user',
    targetType = null,
    targetId = null,
    linkUrl = null,
    dedupeKey = null,
    allowSelf = false
  } = opts || {};
  if (!userId || (!allowSelf && actorId != null && Number(userId) === Number(actorId))) return 0;
  const normalizedChannel = channel === 'admin' ? 'admin' : 'user';
  const stmt = dedupeKey
    ? `INSERT OR IGNORE INTO notifications(user_id, actor_id, channel, kind, message, post_id, comment_id, report_id, target_type, target_id, link_url, dedupe_key)
       SELECT id, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? FROM users WHERE id = ? AND deleted_at IS NULL`
    : `INSERT INTO notifications(user_id, actor_id, channel, kind, message, post_id, comment_id, report_id, target_type, target_id, link_url, dedupe_key)
       SELECT id, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? FROM users WHERE id = ? AND deleted_at IS NULL`;
  return db.prepare(stmt).run(
    actorId ?? null,
    normalizedChannel,
    kind,
    message,
    postId,
    commentId,
    reportId,
    targetType,
    targetId,
    linkUrl,
    dedupeKey,
    userId
  ).changes;
}

function notifyAdmins(db, permission, actorId, kind, message, opts = {}) {
  const adminIds = getEligibleAdminIdsForPermission(db, permission);
  const {
    postId = null,
    commentId = null,
    reportId = null,
    targetType = null,
    targetId = null,
    linkUrl = null,
    dedupePrefix = null,
    excludeActor = false
  } = opts || {};
  let sent = 0;
  for (const adminId of adminIds) {
    if (excludeActor && actorId != null && Number(adminId) === Number(actorId)) continue;
    const dedupeKey = dedupePrefix ? `${dedupePrefix}:admin:${adminId}` : null;
    sent += notify(db, adminId, actorId, kind, message, postId, commentId, reportId, {
      channel: 'admin',
      targetType,
      targetId,
      linkUrl,
      dedupeKey,
      allowSelf: !excludeActor
    });
  }
  return sent;
}

function finishReport(db, report, action, actor, reason) {
  const updated = db.prepare(`UPDATE content_reports SET status='resolved',decision=?,handled_by=?,handled_at=datetime('now','localtime'),
    handling_reason=?,target_snapshot=coalesce(target_snapshot,?) WHERE id=? AND status='pending'`)
    .run(action, actor, reason, report.title, report.id);
  if (!updated.changes) return false;
  const message = action === 'dismiss'
    ? 'Quản trị viên đã xem xét và chưa phát hiện vi phạm'
    : action === 'hide'
      ? `Bài viết đã được tạm ẩn. ${reason}`
      : `Bài viết đã được gỡ. ${reason}`;
  notify(
    db,
    report.reporter_id,
    actor,
    'report_result',
    `Kết quả báo cáo “${report.title}”. ${message}.`,
    action === 'dismiss' ? report.item_id : null,
    null,
    report.id,
    {
      channel: 'user',
      targetType: 'report',
      targetId: report.id,
      linkUrl: action === 'dismiss' ? `/community.html?post=${report.item_id}` : '/community.html',
      dedupeKey: `report_result:${report.id}:${report.reporter_id}`
    }
  );
  return true;
}

function removePost(db, post, actor, reason, moderated = false) {
  if (moderated) {
    // Admin moderation soft-removes the post (status='removed', preserving cover_image for restore)
    db.prepare(`
      UPDATE community_trips
      SET status = 'removed',
          moderated_by = ?,
          moderated_at = datetime('now','localtime'),
          moderation_reason = ?
      WHERE id = ?
    `).run(actor, reason, post.id);
  } else {
    // Author self-delete permanently removes post and cleans up unused uploaded cover image
    db.prepare("UPDATE community_trips SET status='deleted', cover_image=NULL WHERE id=?").run(post.id);
    deleteUnusedUploadedImage(db, post.cover_image);
  }
  const open = db.prepare("SELECT * FROM content_reports WHERE item_type IN ('trip','post') AND item_id=? AND status='pending' AND coalesce(is_fixture,0)=0").all(post.id);
  for (const report of open) {
    finishReport(db, { ...report, title: post.title }, moderated ? 'delete' : 'removed', actor, reason);
  }
  if (moderated) {
    // Notify ONLY post author on user channel about their own post — NEVER expose reporter identity or internal notes!
    notify(
      db,
      post.user_id,
      actor,
      'post_removed',
      `Bài “${post.title}” đã bị gỡ. Lý do: ${reason}`,
      null,
      null,
      null,
      {
        channel: 'user',
        targetType: 'post',
        targetId: post.id,
        linkUrl: '/community.html',
        dedupeKey: `post_removed:${post.id}:${post.user_id}`
      }
    );
    // Notify other eligible admins on admin operational channel
    const actorRow = db.prepare('SELECT name FROM users WHERE id = ?').get(actor);
    const actorName = actorRow?.name || 'Quản trị viên';
    notifyAdmins(
      db,
      'community.moderate',
      actor,
      'admin_action',
      `${actorName} đã gỡ bài “${post.title}”. Lý do: ${reason}`,
      {
        postId: post.id,
        targetType: 'post',
        targetId: post.id,
        linkUrl: `/admin-dashboard.html#community?id=${post.id}`,
        dedupePrefix: `admin_remove_post:${post.id}:${Date.now()}`,
        excludeActor: true
      }
    );
  }
}

function moderatePost(db, post, actor, action, reason = '') {
  const cleanReason = String(reason || '').trim();
  const actorRow = db.prepare('SELECT name FROM users WHERE id = ?').get(actor);
  const actorName = actorRow?.name || 'Quản trị viên';

  if (action === 'hide') {
    db.prepare(`
      UPDATE community_trips
      SET status = 'hidden',
          moderated_by = ?,
          moderated_at = datetime('now','localtime'),
          moderation_reason = ?
      WHERE id = ?
    `).run(actor, cleanReason, post.id);
    const open = db.prepare("SELECT * FROM content_reports WHERE item_type IN ('trip','post') AND item_id=? AND status='pending' AND coalesce(is_fixture,0)=0").all(post.id);
    for (const report of open) {
      finishReport(db, { ...report, title: post.title }, 'hide', actor, cleanReason);
    }
    notify(
      db,
      post.user_id,
      actor,
      'post_hidden',
      `Bài “${post.title}” đã bị tạm ẩn. Lý do: ${cleanReason}`,
      null,
      null,
      null,
      {
        channel: 'user',
        targetType: 'post',
        targetId: post.id,
        linkUrl: '/community.html',
        dedupeKey: `post_hidden:${post.id}:${Date.now()}`
      }
    );
    notifyAdmins(
      db,
      'community.moderate',
      actor,
      'admin_action',
      `${actorName} đã tạm ẩn bài “${post.title}”. Lý do: ${cleanReason}`,
      {
        postId: post.id,
        targetType: 'post',
        targetId: post.id,
        linkUrl: `/admin-dashboard.html#community?id=${post.id}`,
        dedupePrefix: `admin_hide_post:${post.id}:${Date.now()}`,
        excludeActor: true
      }
    );
    return;
  }

  if (action === 'remove' || action === 'delete') {
    removePost(db, post, actor, cleanReason, true);
    return;
  }

  if (action === 'restore') {
    db.prepare(`
      UPDATE community_trips
      SET status = 'published',
          moderated_by = ?,
          moderated_at = datetime('now','localtime'),
          moderation_reason = ?
      WHERE id = ?
    `).run(actor, cleanReason || 'Đã khôi phục hiển thị', post.id);
    notify(
      db,
      post.user_id,
      actor,
      'post_restored',
      `Bài “${post.title}” đã được khôi phục hiển thị trên cộng đồng.`,
      post.id,
      null,
      null,
      {
        channel: 'user',
        targetType: 'post',
        targetId: post.id,
        linkUrl: `/community.html?post=${post.id}`,
        dedupeKey: `post_restored:${post.id}:${Date.now()}`
      }
    );
    notifyAdmins(
      db,
      'community.moderate',
      actor,
      'admin_action',
      `${actorName} đã khôi phục bài “${post.title}”.`,
      {
        postId: post.id,
        targetType: 'post',
        targetId: post.id,
        linkUrl: `/admin-dashboard.html#community?id=${post.id}`,
        dedupePrefix: `admin_restore_post:${post.id}:${Date.now()}`,
        excludeActor: true
      }
    );
  }
}
function closeAccount(db, userId, actor) {
  for (const p of db.prepare('SELECT * FROM published_community WHERE user_id=?').all(userId))
    removePost(db, p, actor, 'Bài viết đã được gỡ khi tài khoản tác giả bị xoá');
  db.prepare('DELETE FROM community_comments WHERE user_id=?').run(userId);
  db.prepare('DELETE FROM comment_reactions WHERE user_id=?').run(userId);
  for (const [table, count] of [['community_likes', 'likes'], ['community_saves', 'saves']]) {
    db.prepare(`UPDATE community_trips SET ${count}=(SELECT count(*) FROM ${table} WHERE community_trip_id=community_trips.id AND user_id!=?)
      WHERE id IN (SELECT community_trip_id FROM ${table} WHERE user_id=?)`).run(userId, userId);
    db.prepare(`DELETE FROM ${table} WHERE user_id=?`).run(userId);
  }
  db.prepare('DELETE FROM sessions WHERE user_id=?').run(userId);
  db.prepare("UPDATE users SET deleted_at=datetime('now','localtime'),is_active=0 WHERE id=?").run(userId);
}
module.exports = { notify, notifyAdmins, finishReport, removePost, moderatePost, closeAccount, deleteUnusedUploadedImage };
