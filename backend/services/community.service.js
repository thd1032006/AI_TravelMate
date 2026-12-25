'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const UPLOADS_DIR = path.resolve(__dirname, '../../public/uploads');
const ALLOWED_MIME = new Map([
  ['jpeg', 'jpg'],
  ['jpg', 'jpg'],
  ['png', 'png'],
  ['webp', 'webp'],
  ['gif', 'gif']
]);
const MIME_TYPE_BY_EXT = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif'
};

function matchesMagicBytes(buffer, ext) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  if (ext === 'jpg') return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (ext === 'png') return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  if (ext === 'gif') return buffer.slice(0, 4).toString('ascii') === 'GIF8';
  if (ext === 'webp') return buffer.slice(0, 4).toString('ascii') === 'RIFF' && buffer.slice(8, 12).toString('ascii') === 'WEBP';
  return false;
}

async function saveBase64Image(db, dataUrl, userId = null) {
  if (typeof dataUrl !== 'string' || !dataUrl) return null;
  const match = dataUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) return null;
  const ext = ALLOWED_MIME.get(match[1].toLowerCase());
  if (!ext) return null;
  const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
  if (buffer.length < 12 || buffer.length > 5 * 1024 * 1024 || !matchesMagicBytes(buffer, ext)) return null;
  const uniqueName = `img_${Date.now()}_${randomUUID().slice(0, 8)}.${ext}`;
  const mimeType = MIME_TYPE_BY_EXT[ext] || 'application/octet-stream';
  await db.run(`
    INSERT INTO uploaded_images (filename, mime_type, size_bytes, data, user_id)
    VALUES (?, ?, ?, ?, ?)
  `, uniqueName, mimeType, buffer.length, buffer, userId ?? null);
  return { filename: uniqueName, url: `/uploads/${uniqueName}`, size: buffer.length };
}

async function parseImageUrls(raw, db = null, userId = null) {
  let list = [];
  if (Array.isArray(raw)) list = raw;
  else if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      list = Array.isArray(parsed) ? parsed : [raw.trim()];
    } catch {
      list = [raw.trim()];
    }
  }
  const urls = [];
  const seen = new Set();
  for (const entry of list) {
    const rawStr = typeof entry === 'string'
      ? entry.trim()
      : (entry && typeof entry === 'object' ? String(entry.url || entry.src || '').trim() : '');
    if (!rawStr) continue;
    let finalUrl = rawStr;
    if (finalUrl.startsWith('data:image/') && db) {
      const stored = await saveBase64Image(db, finalUrl, userId);
      finalUrl = stored ? stored.url : '';
    }
    if (!finalUrl || finalUrl.startsWith('data:')) continue;
    if (!seen.has(finalUrl)) {
      seen.add(finalUrl);
      urls.push(finalUrl);
    }
  }
  return urls;
}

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

async function isUploadReferencedElsewhere(db, filename) {
  const rawUrl = `/uploads/${filename}`;
  const encodedUrl = `/uploads/${encodeURIComponent(filename)}`;
  const likeRaw = `%${rawUrl}%`;
  const likeEncoded = `%${encodedUrl}%`;

  const hasCommunityPost = await db.get(`
    SELECT 1 FROM community_trips
    WHERE coalesce(status, 'published') != 'deleted'
      AND (cover_image = ? OR cover_image = ? OR images_json LIKE ? OR images_json LIKE ?)
    LIMIT 1
  `, rawUrl, encodedUrl, likeRaw, likeEncoded);
  if (hasCommunityPost) return true;

  const hasReviewImg = await db.get(`
    SELECT 1 FROM reviews
    WHERE images LIKE ? OR images LIKE ?
    LIMIT 1
  `, likeRaw, likeEncoded);
  if (hasReviewImg) return true;

  const hasTrip = await db.get(`
    SELECT 1 FROM trips
    WHERE days LIKE ? OR days LIKE ?
    LIMIT 1
  `, likeRaw, likeEncoded);
  if (hasTrip) return true;

  const hasDest = await db.get(`
    SELECT 1 FROM destinations
    WHERE image_url = ? OR image_url = ?
       OR banner_url = ? OR banner_url = ?
       OR attractions LIKE ? OR attractions LIKE ?
    LIMIT 1
  `, rawUrl, encodedUrl, rawUrl, encodedUrl, likeRaw, likeEncoded);
  if (hasDest) return true;

  const hasPlace = await db.get(`
    SELECT 1 FROM candidate_places
    WHERE image_url = ? OR image_url = ?
    LIMIT 1
  `, rawUrl, encodedUrl);
  if (hasPlace) return true;

  try {
    const hasVenueImg = await db.get(`
      SELECT 1 FROM dining_venues
      WHERE image_url = ? OR image_url = ?
      LIMIT 1
    `, rawUrl, encodedUrl);
    if (hasVenueImg) return true;
  } catch {}

  return false;
}

async function deleteUnusedUploadedImage(db, imageUrl) {
  const filename = extractUploadFilename(imageUrl);
  if (!filename) return 0;
  if (await isUploadReferencedElsewhere(db, filename)) return 0;

  let deleted = 0;
  if (await db.get("SELECT 1 FROM sqlite_master WHERE type='table' AND name='uploaded_images'")) {
    deleted = (await db.run('DELETE FROM uploaded_images WHERE filename = ?', filename)).changes;
  }
  const diskPath = path.join(UPLOADS_DIR, path.basename(filename));
  try {
    if (fs.existsSync(diskPath)) fs.unlinkSync(diskPath);
  } catch { }
  return deleted;
}

const { getEligibleAdminIdsForPermission } = require('./rbac.service');

async function recomputeDestinationRating(db, destinationId) {
  if (!destinationId) return;
  const stats = await db.get(`
    SELECT AVG(rating) as avg_rating, COUNT(*) as cnt
    FROM reviews WHERE destination_id = ? AND is_approved = 1
  `, Number(destinationId));
  await db.run("UPDATE destinations SET rating = ?, review_count = ?, updated_at = datetime('now','localtime') WHERE id = ?", stats?.cnt ? Math.round((stats.avg_rating || 0) * 10) / 10 : 0, stats?.cnt || 0, Number(destinationId));
}

async function notify(db, userId, actorId, kind, message, postId = null, commentId = null, reportId = null, optsOrLevel = {}) {
  const opts = typeof optsOrLevel === 'string' ? { level: optsOrLevel } : (optsOrLevel || {});
  const {
    channel = 'user',
    level = 'info',
    targetType = null,
    targetId = null,
    linkUrl = null,
    dedupeKey = null,
    allowSelf = false
  } = opts;
  if (!userId || (!allowSelf && actorId != null && Number(userId) === Number(actorId))) return 0;
  const normalizedChannel = channel === 'admin' ? 'admin' : 'user';
  const normalizedLevel = level === 'warning' ? 'warning' : 'info';
  const hasLevel = (await db.pragma('table_info(notifications)')).some(c => c.name === 'level');
  if (hasLevel) {
    const stmt = dedupeKey
      ? `INSERT OR IGNORE INTO notifications(user_id, actor_id, channel, kind, level, message, post_id, comment_id, report_id, target_type, target_id, link_url, dedupe_key)
         SELECT id, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? FROM users WHERE id = ? AND deleted_at IS NULL`
      : `INSERT INTO notifications(user_id, actor_id, channel, kind, level, message, post_id, comment_id, report_id, target_type, target_id, link_url, dedupe_key)
         SELECT id, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? FROM users WHERE id = ? AND deleted_at IS NULL`;
    return (await db.run(stmt,
      actorId ?? null,
      normalizedChannel,
      kind,
      normalizedLevel,
      message,
      postId,
      commentId,
      reportId,
      targetType,
      targetId,
      linkUrl,
      dedupeKey,
      userId
    )).changes;
  }
  const stmt = dedupeKey
    ? `INSERT OR IGNORE INTO notifications(user_id, actor_id, channel, kind, message, post_id, comment_id, report_id, target_type, target_id, link_url, dedupe_key)
       SELECT id, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? FROM users WHERE id = ? AND deleted_at IS NULL`
    : `INSERT INTO notifications(user_id, actor_id, channel, kind, message, post_id, comment_id, report_id, target_type, target_id, link_url, dedupe_key)
       SELECT id, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? FROM users WHERE id = ? AND deleted_at IS NULL`;
  return (await db.run(stmt,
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
  )).changes;
}

async function notifyAdmins(db, permission, actorId, kind, message, opts = {}) {
  const adminIds = await getEligibleAdminIdsForPermission(db, permission);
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
    sent += await notify(db, adminId, actorId, kind, message, postId, commentId, reportId, {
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

async function finishReport(db, report, action, actor, reason) {
  const updated = await db.run(`UPDATE content_reports SET status='resolved',decision=?,handled_by=?,handled_at=datetime('now','localtime'),
    handling_reason=?,target_snapshot=coalesce(target_snapshot,?) WHERE id=? AND status='pending'`, action, actor, reason, report.title, report.id);
  if (!updated.changes) return false;
  const message = action === 'dismiss'
    ? 'Quản trị viên đã xem xét và chưa phát hiện vi phạm'
    : action === 'hide'
      ? `Bài viết đã được tạm ẩn. ${reason}`
      : `Bài viết đã được gỡ. ${reason}`;
  await notify(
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

async function removePost(db, post, actor, reason, moderated = false) {
  const linkedReview = post.review_id
    ? await db.get('SELECT id, destination_id FROM reviews WHERE id = ?', post.review_id)
    : await db.get('SELECT id, destination_id FROM reviews WHERE community_post_id = ?', post.id);

  if (moderated) {
    await db.run(`
      UPDATE community_trips
      SET status = 'removed',
          moderated_by = ?,
          moderated_at = datetime('now','localtime'),
          moderation_reason = ?
      WHERE id = ?
    `, actor, reason, post.id);
    if (linkedReview) {
      await db.run("UPDATE reviews SET is_approved = 0, updated_at = datetime('now','localtime') WHERE id = ?", linkedReview.id);
      if (linkedReview.destination_id) await recomputeDestinationRating(db, linkedReview.destination_id);
    }
  } else {
    const urlsToCheck = [...(await parseImageUrls(post.images_json)), ...(!post.province_ids && post.cover_image ? [post.cover_image] : [])];
    await db.run("UPDATE community_trips SET status='deleted', cover_image=NULL, images_json=NULL WHERE id=?", post.id);
    if (linkedReview) {
      await db.run('DELETE FROM reviews WHERE id = ?', linkedReview.id);
      if (linkedReview.destination_id) await recomputeDestinationRating(db, linkedReview.destination_id);
    }
    for (const imgUrl of urlsToCheck) await deleteUnusedUploadedImage(db, imgUrl);
  }
  const open = await db.all("SELECT * FROM content_reports WHERE item_type IN ('trip','post') AND item_id=? AND status='pending' AND coalesce(is_fixture,0)=0", post.id);
  for (const report of open) {
    await finishReport(db, { ...report, title: post.title }, moderated ? 'delete' : 'removed', actor, reason);
  }
  if (moderated) {
    const cleanReason = String(reason || '').trim();
    await notify(
      db,
      post.user_id,
      actor,
      'post_removed',
      `Bài viết “${post.title}” của bạn đã bị quản trị viên gỡ/xóa. Lý do: ${cleanReason}`,
      null,
      null,
      null,
      {
        channel: 'user',
        level: 'warning',
        targetType: 'post',
        targetId: post.id,
        linkUrl: '/community.html',
        dedupeKey: `post_removed:${post.id}:${post.user_id}:${Date.now()}:${randomUUID().slice(0, 6)}`,
        allowSelf: true
      }
    );
    const actorRow = await db.get('SELECT name FROM users WHERE id = ?', actor);
    const actorName = actorRow?.name || 'Quản trị viên';
    await notifyAdmins(
      db,
      'community.moderate',
      actor,
      'admin_action',
      `${actorName} đã gỡ bài “${post.title}”. Lý do: ${cleanReason}`,
      {
        postId: post.id,
        targetType: 'post',
        targetId: post.id,
        linkUrl: `/admin-dashboard.html#community?id=${post.id}`,
        dedupePrefix: `admin_remove_post:${post.id}:${Date.now()}:${randomUUID().slice(0, 6)}`,
        excludeActor: true
      }
    );
  }
}

async function moderatePost(db, post, actor, action, reason = '') {
  const cleanReason = String(reason || '').trim();
  const actorRow = await db.get('SELECT name FROM users WHERE id = ?', actor);
  const actorName = actorRow?.name || 'Quản trị viên';
  const linkedReview = post.review_id
    ? await db.get('SELECT id, destination_id FROM reviews WHERE id = ?', post.review_id)
    : await db.get('SELECT id, destination_id FROM reviews WHERE community_post_id = ?', post.id);

  if (action === 'hide') {
    await db.run(`
      UPDATE community_trips
      SET status = 'hidden',
          moderated_by = ?,
          moderated_at = datetime('now','localtime'),
          moderation_reason = ?
      WHERE id = ?
    `, actor, cleanReason, post.id);
    if (linkedReview) {
      await db.run("UPDATE reviews SET is_approved = 0, updated_at = datetime('now','localtime') WHERE id = ?", linkedReview.id);
      if (linkedReview.destination_id) await recomputeDestinationRating(db, linkedReview.destination_id);
    }
    const open = await db.all("SELECT * FROM content_reports WHERE item_type IN ('trip','post') AND item_id=? AND status='pending' AND coalesce(is_fixture,0)=0", post.id);
    for (const report of open) {
      await finishReport(db, { ...report, title: post.title }, 'hide', actor, cleanReason);
    }
    await notify(
      db,
      post.user_id,
      actor,
      'post_hidden',
      `Bài viết “${post.title}” của bạn đã bị quản trị viên tạm ẩn. Lý do: ${cleanReason}`,
      null,
      null,
      null,
      {
        channel: 'user',
        level: 'warning',
        targetType: 'post',
        targetId: post.id,
        linkUrl: '/community.html',
        dedupeKey: `post_hidden:${post.id}:${post.user_id}:${Date.now()}:${randomUUID().slice(0, 6)}`,
        allowSelf: true
      }
    );
    await notifyAdmins(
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
        dedupePrefix: `admin_hide_post:${post.id}:${Date.now()}:${randomUUID().slice(0, 6)}`,
        excludeActor: true
      }
    );
    return;
  }

  if (action === 'remove' || action === 'delete') {
    await removePost(db, post, actor, cleanReason, true);
    return;
  }

  if (action === 'restore') {
    await db.run(`
      UPDATE community_trips
      SET status = 'published',
          moderated_by = ?,
          moderated_at = datetime('now','localtime'),
          moderation_reason = ?
      WHERE id = ?
    `, actor, cleanReason || 'Đã khôi phục hiển thị', post.id);
    if (linkedReview) {
      await db.run("UPDATE reviews SET is_approved = 1, updated_at = datetime('now','localtime') WHERE id = ?", linkedReview.id);
      if (linkedReview.destination_id) await recomputeDestinationRating(db, linkedReview.destination_id);
    }
    await notify(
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
    await notifyAdmins(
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

async function closeAccount(db, userId, actor) {
  const posts = await db.all("SELECT * FROM community_trips WHERE user_id=? AND coalesce(status,'published') IN ('published','pending')", userId);
  for (const p of posts) {
    await removePost(db, p, actor, 'Bài viết đã được gỡ khi tài khoản tác giả bị xoá');
  }
  await db.run('DELETE FROM community_comments WHERE user_id=?', userId);
  await db.run('DELETE FROM comment_reactions WHERE user_id=?', userId);
  for (const [table, count] of [['community_likes', 'likes'], ['community_saves', 'saves']]) {
    await db.run(`UPDATE community_trips SET ${count}=(SELECT count(*) FROM ${table} WHERE community_trip_id=community_trips.id AND user_id!=?)
      WHERE id IN (SELECT community_trip_id FROM ${table} WHERE user_id=?)`, userId, userId);
    await db.run(`DELETE FROM ${table} WHERE user_id=?`, userId);
  }
  await db.run('DELETE FROM sessions WHERE user_id=?', userId);
  await db.run("UPDATE users SET deleted_at=datetime('now','localtime'),is_active=0 WHERE id=?", userId);
}

module.exports = {
  notify,
  notifyAdmins,
  finishReport,
  removePost,
  moderatePost,
  closeAccount,
  deleteUnusedUploadedImage,
  saveBase64Image,
  parseImageUrls,
  recomputeDestinationRating
};
