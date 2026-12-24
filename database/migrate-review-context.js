'use strict';
const { parseImageUrls } = require('../backend/services/community.service');
const { list, province, tripProvinces } = require('../backend/services/review-destinations');

// Called inside migrateCommunity's write transaction. Never pair records by
// their primary keys, title, content, or approximate time of creation.
module.exports = async function migrateReviewContext(db) {
  const counts = () => db.all(`SELECT status,count(*) n FROM community_trips GROUP BY status ORDER BY status`);
  const before = await counts();
  await db.run(`UPDATE community_trips AS p SET review_id=(
    SELECT min(r.id) FROM reviews r WHERE r.community_post_id=p.id AND r.user_id=p.user_id)
    WHERE p.review_id IS NULL AND 1=(SELECT count(*) FROM reviews r WHERE r.community_post_id=p.id)
    AND NOT EXISTS (SELECT 1 FROM community_trips q JOIN reviews r ON q.review_id=r.id WHERE r.community_post_id=p.id)`);
  await db.run(`UPDATE reviews AS r SET community_post_id=(
    SELECT min(p.id) FROM community_trips p WHERE p.review_id=r.id AND p.user_id=r.user_id)
    WHERE r.community_post_id IS NULL AND 1=(SELECT count(*) FROM community_trips p WHERE p.review_id=r.id)
    AND NOT EXISTS (SELECT 1 FROM community_trips p JOIN reviews q ON q.community_post_id=p.id WHERE p.review_id=r.id)`);

  await db.run(`UPDATE community_trips AS p SET
    (place_id,place_name)=(SELECT r.place_id,r.place_name FROM reviews r WHERE r.id=p.review_id)
    WHERE p.place_id IS NULL AND p.place_name IS NULL AND p.post_type!='trip'
      AND EXISTS (SELECT 1 FROM reviews r WHERE r.id=p.review_id AND r.community_post_id=p.id
        AND r.user_id=p.user_id AND r.place_id IS NOT NULL AND (p.destination_id IS NULL OR r.destination_id=p.destination_id))`);

  // Preserve an old leading upload even if it was stored outside images_json.
  const covers = await db.all(`SELECT p.id,p.cover_image,coalesce(p.images_json,r.images) images
    FROM community_trips p LEFT JOIN reviews r ON p.review_id=r.id AND r.user_id=p.user_id
    WHERE p.province_ids IS NULL AND coalesce(p.rating,r.rating) BETWEEN 1 AND 5
      AND p.cover_image LIKE '/uploads/%' AND coalesce(p.status,'published') NOT IN ('deleted','fixture')
      AND NOT EXISTS (SELECT 1 FROM destinations d WHERE d.image_url=p.cover_image OR d.banner_url=p.cover_image OR instr(d.attractions,p.cover_image)>0)
      AND NOT EXISTS (SELECT 1 FROM candidate_places c WHERE c.image_url=p.cover_image)`);
  for (const row of covers) {
    const images = await parseImageUrls(row.images);
    if (!images.includes(row.cover_image)) {
      await db.run('UPDATE community_trips SET images_json=? WHERE id=?',JSON.stringify([row.cover_image,...images]),row.id);
    }
  }

  const rows = await db.all(`SELECT p.id,p.post_type,p.destinations,p.destination_id AS post_dest,p.trip_id,
      r.destination_id AS review_dest,t.destination,t.destination_id,t.starting_location,s.settings
    FROM community_trips p
    LEFT JOIN reviews r ON r.id=p.review_id AND r.community_post_id=p.id AND r.user_id=p.user_id
    LEFT JOIN trips t ON t.id=p.trip_id AND t.user_id=p.user_id
    LEFT JOIN trip_planner_settings s ON s.trip_id=t.id
    WHERE p.province_ids IS NULL AND coalesce(p.status,'published') NOT IN ('deleted','fixture')
    AND (p.destination_id IS NULL OR coalesce(p.rating,r.rating) BETWEEN 1 AND 5)`);
  for (const row of rows) {
    let ids, names = row.destinations;
    if (row.post_type === 'trip' && row.trip_id) {
      if (!row.destination) continue;
      let settings;
      try { settings = JSON.parse(row.settings || '{}'); } catch { continue; }
      const result = tripProvinces(row, settings || {});
      if (result.needsConfirmation) continue;
      ids = result.destinations.map(d => d.id);
      names = JSON.stringify(result.destinations.map(d => d.name));
    } else {
      const saved = list(row.destinations);
      const id = row.post_dest || row.review_dest;
      if (!id && (saved.length !== 1 || row.post_type === 'trip')) continue;
      const unit = province(id ? '' : saved[0], id);
      if (!unit) continue;
      ids = [unit.destinationId];
    }
    await db.run('UPDATE community_trips SET destination_id=?,province_ids=?,destinations=? WHERE id=?',
      ids[0], JSON.stringify(ids), names, row.id);
  }
  if (JSON.stringify(await counts()) !== JSON.stringify(before)) throw Error('Số bài theo trạng thái đã thay đổi.');
};
