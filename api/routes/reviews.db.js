'use strict';
/**
 * AI TravelMate - API Route: Reviews (với SQLite)
 */

const express = require('express');
const router = express.Router();
const { getDb } = require('../../database/db');
const { authMiddleware } = require('./auth.db');
const { optionalAuth } = require('../../backend/middleware/auth.middleware');
const { resolveAdminUnit, getUnitByDestinationId } = require('../../database/vietnam-admin-2025');
const { resolvePlaceTourismTypes } = require('./places.db');
const {
  notify,
  notifyAdmins,
  parseImageUrls,
  recomputeDestinationRating
} = require('../../backend/services/community.service');

function resolveDestinationForReview(db, destinationId, rawDestination) {
  if (destinationId && Number.isFinite(Number(destinationId))) {
    const unit = getUnitByDestinationId(Number(destinationId));
    const row = db.prepare('SELECT id, name FROM destinations WHERE id = ?').get(Number(destinationId));
    if (row) return { id: row.id, name: unit?.name || row.name };
  }
  const raw = String(rawDestination || '').trim();
  if (!raw) return { id: null, name: '' };
  const pieces = [raw, ...raw.split(/[,;-]+/).map(s => s.trim()).filter(Boolean).reverse()];
  for (const p of pieces) {
    const match = resolveAdminUnit(p);
    if (match?.unit?.destinationId) {
      return { id: match.unit.destinationId, name: match.unit.name };
    }
  }
  const dbMatch = db.prepare('SELECT id, name FROM destinations WHERE name LIKE ? OR location LIKE ? LIMIT 1').get(`%${raw}%`, `%${raw}%`);
  return dbMatch ? { id: dbMatch.id, name: dbMatch.name } : { id: null, name: raw };
}

// ── GET /api/reviews ───────────────────────────────────────
router.get('/', optionalAuth, (req, res) => {
  try {
    const db = getDb();
    const { destination_id, sort, limit } = req.query;

    let sql = `
      SELECT r.*, u.name as user_name, u.avatar as user_avatar,
             d.name as destination_name, d.image_url as destination_image
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      LEFT JOIN destinations d ON r.destination_id = d.id
      WHERE r.is_approved = 1 AND u.deleted_at IS NULL
    `;
    const params = [];

    if (destination_id) {
      sql += ' AND r.destination_id = ?';
      params.push(parseInt(destination_id, 10));
    }

    if (sort === 'rating') sql += ' ORDER BY r.rating DESC, r.id DESC';
    else if (sort === 'helpful') sql += ' ORDER BY r.helpful_count DESC, r.id DESC';
    else sql += ' ORDER BY r.created_at DESC, r.id DESC';

    sql += ` LIMIT ${parseInt(limit, 10) || 20}`;

    const reviews = db.prepare(sql).all(...params);
    return res.json({
      success: true,
      data: reviews.map(r => {
        const imgs = parseImageUrls(r.images);
        return {
          ...r,
          images: imgs,
          cover_image: imgs[0] || null,
          isMine: Boolean(req.user && Number(req.user.id) === Number(r.user_id))
        };
      }),
      total: reviews.length
    });
  } catch (err) {
    console.error('Reviews list error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/reviews ──────────────────────────────────────
router.post('/', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const {
      destinationId,
      tripId,
      rating,
      title,
      content,
      images,
      destination,
      placeName,
      placeId
    } = req.body || {};

    if (!rating || !content || !String(content).trim()) {
      return res.status(400).json({ success: false, error: 'Đánh giá sao và nội dung là bắt buộc' });
    }
    const numRating = parseFloat(rating);
    if (!Number.isFinite(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ success: false, error: 'Đánh giá phải từ 1 đến 5 sao' });
    }

    const resolved = resolveDestinationForReview(db, destinationId, destination);
    const cleanContent = String(content).trim();
    const cleanPlaceName = String(placeName || '').trim() || (
      !resolved.id && destination ? String(destination).trim() : null
    );
    const cleanTitle = String(title || '').trim() || (
      cleanPlaceName
        ? `Đánh giá ${cleanPlaceName}`
        : (resolved.name ? `Trải nghiệm ${resolved.name}` : 'Chia sẻ trải nghiệm du lịch')
    );

    const isAdminAuthor = req.user.role === 'admin';
    const isApprovedVal = isAdminAuthor ? 1 : 0;
    const postStatus = isAdminAuthor ? 'published' : 'pending';

    const created = db.transaction(() => {
      const imageUrls = parseImageUrls(images, db, req.user.id);
      const result = db.prepare(`
        INSERT INTO reviews (user_id, destination_id, trip_id, rating, title, content, images, place_name, place_id, is_approved)
        VALUES (@user_id, @destination_id, @trip_id, @rating, @title, @content, @images, @place_name, @place_id, @is_approved)
      `).run({
        user_id: req.user.id,
        destination_id: resolved.id,
        trip_id: tripId || null,
        rating: numRating,
        title: cleanTitle,
        content: cleanContent,
        images: JSON.stringify(imageUrls),
        place_name: cleanPlaceName,
        place_id: placeId ? String(placeId).trim() : null,
        is_approved: isApprovedVal
      });
      const reviewId = Number(result.lastInsertRowid);

      const destArr = resolved.name ? [resolved.name] : (cleanPlaceName ? [cleanPlaceName] : []);
      const desc = cleanContent.length > 180 ? `${cleanContent.slice(0, 180)}...` : cleanContent;
      const topics = resolvePlaceTourismTypes(db, {
        placeId: placeId ? String(placeId).trim() : null,
        placeName: cleanPlaceName,
        destinationId: resolved.id
      });
      const primaryCategory = topics[0] || 'general';
      const topicTags = topics.map(c => `topic:${c}`);
      const postResult = db.prepare(`
        INSERT INTO community_trips (
          trip_id, user_id, title, content, post_type, category, destinations,
          destination_id, place_name, place_id, cover_image, images_json,
          duration, total_budget, description, tags, rating, review_id, status
        ) VALUES (
          @trip_id, @user_id, @title, @content, 'review', @category, @destinations,
          @destination_id, @place_name, @place_id, @cover_image, @images_json,
          1, 0, @description, @tags, @rating, @review_id, @status
        )
      `).run({
        trip_id: tripId || null,
        user_id: req.user.id,
        title: cleanTitle,
        content: cleanContent,
        category: primaryCategory,
        destinations: JSON.stringify(destArr),
        destination_id: resolved.id,
        place_name: cleanPlaceName,
        place_id: placeId ? String(placeId).trim() : null,
        cover_image: imageUrls[0] || null,
        images_json: JSON.stringify(imageUrls),
        description: desc,
        tags: JSON.stringify(topicTags),
        rating: numRating,
        review_id: reviewId,
        status: postStatus
      });
      const communityPostId = Number(postResult.lastInsertRowid);
      db.prepare('UPDATE reviews SET community_post_id = ? WHERE id = ?').run(communityPostId, reviewId);

      if (isAdminAuthor && resolved.id) {
        recomputeDestinationRating(db, resolved.id);
      }

      if (!isAdminAuthor) {
        notifyAdmins(
          db,
          'community.moderate',
          req.user.id,
          'pending_post',
          `Có bài viết mới từ ${req.user.name} cần phê duyệt: “${cleanTitle}”.`,
          {
            postId: communityPostId,
            targetType: 'post',
            targetId: communityPostId,
            linkUrl: `/admin-dashboard.html#community?id=${communityPostId}`,
            dedupePrefix: `pending_review_post:${communityPostId}`,
            excludeActor: true
          }
        );
      }

      return { reviewId, communityPostId, imageUrls, topics };
    }).immediate();

    return res.status(201).json({
      success: true,
      moderationStatus: postStatus,
      requiresApproval: !isAdminAuthor,
      data: {
        id: created.reviewId,
        communityPostId: created.communityPostId,
        postType: 'review',
        rating: numRating,
        tourismTypes: created.topics,
        destinationId: resolved.id,
        destinationName: resolved.name,
        placeName: cleanPlaceName,
        coverImage: created.imageUrls[0] || null,
        images: created.imageUrls,
        status: postStatus
      },
      message: isAdminAuthor
        ? 'Đánh giá của bạn đã được đăng công khai!'
        : 'Bài viết chờ được phê duyệt'
    });
  } catch (err) {
    console.error('Review create error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/reviews/:id/helpful ─────────────────────────
router.post('/:id/helpful', (req, res) => {
  try {
    const db = getDb();
    db.prepare('UPDATE reviews SET helpful_count = helpful_count + 1 WHERE id = ?').run(parseInt(req.params.id));
    const r = db.prepare('SELECT helpful_count FROM reviews WHERE id = ?').get(parseInt(req.params.id));
    return res.json({ success: true, helpful_count: r?.helpful_count || 0 });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

module.exports = router;
