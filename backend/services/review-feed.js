'use strict';
const { decorate } = require('./review-media.service');
const { list } = require('./review-destinations');

// Use post status for linked rows. A standalone legacy review keeps its own
// approval flag and never borrows a post with the same numeric ID.
const reviewRows = `
  SELECT r.id, r.id AS review_id,p.id AS community_post_id,p.user_id,p.destination_id,
    p.province_ids,p.destinations,p.post_type,p.duration,p.place_name,p.place_id,
    coalesce(p.rating,r.rating) AS rating,p.title,p.content,p.description,p.visit_month,
    coalesce(p.images_json,r.images) AS images_json,p.cover_image,p.likes,p.created_at,
    coalesce(r.helpful_count,0) AS helpful_count, coalesce(p.status,'published') AS status,
    p.moderation_reason,p.moderated_by,
    (SELECT count(*) FROM community_comments c WHERE c.post_id=p.id AND coalesce(c.is_hidden,0)=0) AS comments_count
  FROM community_trips p LEFT JOIN reviews r ON r.id=p.review_id AND r.user_id=p.user_id
  WHERE coalesce(p.rating,r.rating) BETWEEN 1 AND 5 AND coalesce(p.status,'published')!='fixture'
  UNION ALL
  SELECT r.id,r.id,NULL,r.user_id,r.destination_id,NULL,NULL,'review',1,r.place_name,r.place_id,
    r.rating,r.title,r.content,NULL,NULL,r.images,NULL,0,r.created_at,r.helpful_count,
    CASE WHEN r.is_approved=1 THEN 'published' ELSE 'pending' END,NULL,NULL,0
  FROM reviews r WHERE r.community_post_id IS NULL AND r.rating BETWEEN 1 AND 5
    AND NOT EXISTS (SELECT 1 FROM community_trips p WHERE p.review_id=r.id)`;

const provinceSql = `(ct.destination_id=? OR EXISTS (SELECT 1 FROM json_each(ct.province_ids) WHERE value=?))`;

async function reviews(db, {admin=false,status='all',destinationId,search='',viewerId,sort,limit=20,offset=0} = {}) {
  const params = [];
  let where = 'u.deleted_at IS NULL';
  if (!admin || status !== 'all') {
    where += ' AND ct.status=?';
    params.push(admin ? status : 'published');
  }
  if (destinationId != null) {
    where += ' AND ' + provinceSql;
    params.push(Number(destinationId),Number(destinationId));
  }
  const from = `FROM (${reviewRows}) ct JOIN users u ON u.id=ct.user_id
    LEFT JOIN destinations d ON d.id=ct.destination_id WHERE ${where}`;
  const order = sort === 'rating' ? 'ct.rating DESC,' : sort === 'helpful' ? 'helpful_count DESC,' : '';
  const total = admin ? null : (await db.get('SELECT count(*) n '+from,...params)).n;
  let rows = await db.all(`SELECT ct.*,coalesce(u.display_name,u.name) user_name,u.avatar user_avatar,
    d.name destination_name,d.image_url destination_image
    ${admin ? ',u.email user_email,(SELECT name FROM users WHERE id=ct.moderated_by) moderator_name' : ''}
    ${from} ORDER BY ${order} ct.created_at DESC,ct.community_post_id DESC,ct.id DESC
    ${admin ? '' : 'LIMIT ? OFFSET ?'}`,...params,...(admin ? [] : [limit,offset]));
  for (const row of rows) {
    const names = list(row.destinations);
    if (names.length > 1) row.destination_name = names.join(' · ');
    row.is_approved = Number(row.status === 'published');
    row.isMine = row.user_id === viewerId;
    if (!admin) {
      delete row.moderation_reason;
      delete row.moderated_by;
    }
  }
  if (search) rows = rows.filter(r => [r.title,r.content,r.user_name,r.place_name,r.destination_name]
    .some(value => String(value || '').toLowerCase().includes(search.toLowerCase())));
  const data = await decorate(db,rows);
  for (const row of data) delete row.images_json;
  return {success:true,data,total:total ?? data.length};
}
module.exports = { reviews, reviewRows, provinceSql };
