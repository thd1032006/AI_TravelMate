'use strict';

const { createHash } = require('node:crypto');
const { monthContent } = require('./review-media.service');

function normalize(value) {
  return String(value ?? '').normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('vi');
}

async function identity(db, post) {
  const body = post.post_type === 'review' ? monthContent(post.content, post.visit_month).content : post.content;
  const text = normalize(body) || normalize(post.description);
  if (text) return 'body:' + text;
  if (post.original_post_id) return 'original:' + post.original_post_id;
  if (post.trip_id) return 'trip:' + post.trip_id;
  let images;
  try { images = JSON.parse(post.images_json); } catch {}
  if (!Array.isArray(images) || !images.length) images = [post.cover_image].filter(Boolean);
  if (images.length) {
    const keys = [];
    for (const url of images) {
      const name = /^\/uploads\/([^/?#]+)/.exec(url)?.[1];
      const file = name && await db.get('SELECT data FROM uploaded_images WHERE filename=?', name);
      keys.push(file ? createHash('sha256').update(file.data).digest('hex') : String(url));
    }
    return 'media:' + JSON.stringify([...new Set(keys)].sort());
  }
  return 'title:' + normalize(post.title);
}

// Called inside the same libSQL write transaction as the INSERT/UPDATE.
// Read old rows too, including pre-migration duplicates, without rewriting them.
async function checkPost(db, user, candidate, sourceId) {
  let original = null;
  if (sourceId != null) {
    if (!Number.isSafeInteger(Number(sourceId)) || Number(sourceId)<1)
      throw Object.assign(new Error('Mã bài viết không hợp lệ.'), {reviewStatus:400});
    const source = await db.get('SELECT id,original_post_id FROM published_community WHERE id=?', sourceId);
    original = source?.original_post_id || source?.id;
    if (!original || !await db.get('SELECT id FROM published_community WHERE id=?', original)) {
      throw Object.assign(new Error('Bài viết không còn hiển thị.'), {reviewStatus:404});
    }
  }
  const rows = await db.all(`SELECT id,content,description,post_type,visit_month,trip_id,images_json,
    cover_image,title,original_post_id,coalesce(status,'published') status FROM community_trips
    WHERE user_id=? AND coalesce(status,'published') NOT IN ('deleted','fixture') AND id<>?
    ORDER BY status='published' DESC,id`, user, candidate.id || 0);
  // Some historic reviews have no community post and no reader URL.
  const standalone = await db.all(`SELECT content,title,images AS images_json,'review' AS post_type
    FROM reviews r WHERE user_id=? AND community_post_id IS NULL AND rating BETWEEN 1 AND 5
    AND NOT EXISTS(SELECT 1 FROM community_trips p WHERE p.review_id=r.id)`,user);
  rows.push(...standalone);
  const key = await identity(db, original ? {...candidate,original_post_id:original} : candidate);
  for (const row of rows) {
    if ((original && (row.original_post_id || row.id) === original) || key === await identity(db, row)) {
      throw Object.assign(new Error('Bạn đã chia sẻ nội dung này rồi.'), {
        reviewStatus:409, duplicate:true, existingPostId:row.status === 'published' ? row.id : undefined
      });
    }
  }
  return original;
}

module.exports = { checkPost };
