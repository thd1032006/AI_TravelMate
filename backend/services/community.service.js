'use strict';

function notify(db, userId, actorId, kind, message, postId = null, commentId = null, reportId = null) {
  if (!userId || Number(userId) === Number(actorId)) return;
  db.prepare(`INSERT INTO notifications(user_id,kind,message,post_id,comment_id,report_id)
    SELECT id,?,?,?,?,? FROM users WHERE id=? AND deleted_at IS NULL`).run(kind,message,postId,commentId,reportId,userId);
}
function finishReport(db, report, action, actor, reason) {
  db.prepare(`UPDATE content_reports SET status='resolved',decision=?,handled_by=?,handled_at=datetime('now','localtime'),
    handling_reason=?,target_snapshot=coalesce(target_snapshot,?) WHERE id=? AND status='pending'`)
    .run(action,actor,reason,report.title,report.id);
  const message = action === 'dismiss' ? 'Quản trị viên đã xem xét và chưa phát hiện vi phạm' : 'Bài viết đã được gỡ. '+reason;
  notify(db, report.reporter_id, actor, 'report_result', `Kết quả báo cáo “${report.title}”. ${message}.`,
    action === 'dismiss' ? report.item_id : null);
}
function removePost(db, post, actor, reason, moderated = false) {
  db.prepare("UPDATE community_trips SET status='deleted' WHERE id=?").run(post.id);
  const open = db.prepare("SELECT * FROM content_reports WHERE item_type IN ('trip','post') AND item_id=? AND status='pending' AND is_fixture=0").all(post.id);
  for (const report of open) finishReport(db, { ...report, title:post.title }, moderated ? 'delete' : 'removed', actor, reason);
  if (moderated) notify(db, post.user_id, actor, 'post_removed', `Bài “${post.title}” đã bị xoá. Lý do: ${reason}`);
}
function closeAccount(db, userId, actor) {
  for (const p of db.prepare('SELECT * FROM published_community WHERE user_id=?').all(userId))
    removePost(db,p,actor,'Bài viết đã được gỡ khi tài khoản tác giả bị xoá');
  db.prepare('DELETE FROM community_comments WHERE user_id=?').run(userId);
  db.prepare('DELETE FROM comment_reactions WHERE user_id=?').run(userId);
  for (const [table, count] of [['community_likes','likes'],['community_saves','saves']]) {
    db.prepare(`UPDATE community_trips SET ${count}=(SELECT count(*) FROM ${table} WHERE community_trip_id=community_trips.id AND user_id!=?)
      WHERE id IN (SELECT community_trip_id FROM ${table} WHERE user_id=?)`).run(userId,userId);
    db.prepare(`DELETE FROM ${table} WHERE user_id=?`).run(userId);
  }
  db.prepare('DELETE FROM sessions WHERE user_id=?').run(userId);
  db.prepare("UPDATE users SET deleted_at=datetime('now','localtime'),is_active=0 WHERE id=?").run(userId);
}
module.exports = { notify, finishReport, removePost, closeAccount };
