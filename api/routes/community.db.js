'use strict';
/**
 * Travel Trip - API Route: Community (với SQLite)
 * Quản lý Bài viết chia sẻ (Blog), Hỏi đáp du lịch (Q&A), Lịch trình (Trips),
 * Bình luận & Trả lời, Thích, Báo cáo vi phạm và Sao chép lịch trình.
 */

const express = require('express');
const router = express.Router();
const asyncHandler = require('./async-handler');
const { getDb } = require('../../database/db');
const { authMiddleware } = require('./auth.db');

const { decorate, media, resolvePlace, checkPlaceReview, authorImages, bad, validRating, monthContent } = require('../../backend/services/review-media.service');
const { checkPost } = require('../../backend/services/post-identity');
const { prepareReview, validateReview, scheduleSnapshot } = require('../../backend/services/trip-review.service');
const { optionalAuth } = require('../../backend/middleware/auth.middleware');
const { notify, notifyAdmins, removePost, deleteUnusedUploadedImage, parseImageUrls, recomputeDestinationRating } = require('../../backend/services/community.service');
const { resolveAdminUnit } = require('../../database/vietnam-admin-2025');
const { resolvePlaceTourismTypes } = require('./places.db');
const { hasPermission } = require('../../backend/services/rbac.service');
const validKey = key => key === null || (typeof key === 'string' && key.length > 0 && key.length <= 100);
const VALID_COMMUNITY_CATEGORIES = new Set(['SEA', 'MOU', 'ECO', 'HER', 'RIV', 'URB', 'SPI', 'CRA']);
function normalizeCommunityCategory(raw) {
  const cleaned = typeof raw === 'string' ? raw.trim().toUpperCase() : '';
  return VALID_COMMUNITY_CATEGORIES.has(cleaned) ? cleaned : null;
}

// A per-post choice takes precedence over the visibility of the original trip.
// Older posts continue to follow the original public/private switch.
const clonePermission = `COALESCE(
  (SELECT s.schedule IS NOT NULL FROM community_trip_shares s WHERE s.post_id=ct.id),
  EXISTS(SELECT 1 FROM trips tr WHERE tr.id=ct.trip_id AND tr.user_id=ct.user_id AND tr.is_public=1)
) AS can_clone`;

async function serializeCommunityPost(db, t, viewerId = null) {
  if (!t.galleryImages) [t] = await decorate(db,[t]);
  let destArr = [];
  try { destArr = JSON.parse(t.destinations || '[]'); } catch { destArr = []; }
  const parsedTags = (() => { try { const arr = JSON.parse(t.tags || '[]'); return Array.isArray(arr) ? arr : []; } catch { return []; } })();
  const topicCodes = [];
  const seenTopics = new Set();
  const pushTopic = (rawCode) => {
    const c = normalizeCommunityCategory(rawCode);
    if (c && !seenTopics.has(c)) {
      seenTopics.add(c);
      topicCodes.push(c);
    }
  };
  pushTopic(t.category);
  for (const tag of parsedTags) {
    const m = /^topic:([a-zA-Z]+)$/i.exec(String(tag || '').trim());
    if (m) pushTopic(m[1]);
  }
  return {
    id: t.id,
    originalPostId: t.original_post_id || null,
    userId: t.user_id,
    userName: t.user_name,
    userAvatar: t.user_avatar || (t.user_name ? t.user_name[0].toUpperCase() : 'U'),
    isMine: Boolean(viewerId && Number(viewerId) === Number(t.user_id)),
    title: t.title,
    content: t.content || t.description || '',
    postType: t.post_type || 'trip',
    tripId: t.trip_id || null,
    canClone: Boolean(t.can_clone),
    category: t.category || 'general',
    tourismTypes: topicCodes,
    destinations: destArr,
    destinationId: t.destination_id || null,
    placeName: t.place_name || null,
    placeId: t.place_id || null,
    rating: t.rating != null ? Number(t.rating) : null,
    reviewId: t.review_id || null,
    ...media(t.cover,t.images),
    destinationIds:t.destinationIds,
    visitMonth:t.visitMonth,
    duration: t.duration || 1,
    totalBudget: t.total_budget || 0,
    description: t.description || '',
    tags: parsedTags,
    liked: Boolean(t.liked),
    likes: t.likes || 0,
    saves: t.saves || 0,
    saved: Boolean(t.saved),
    views: t.views || 0,
    commentsCount: t.comments_count || 0,
    isFeatured: t.is_featured === 1,
    status: t.status || 'published',
    createdAt: t.created_at,
  };
}

router.param('id', asyncHandler(async (req,res,next,id) => {
  const row = await getDb().get(`
    SELECT p.* FROM community_trips p
    JOIN users u ON u.id = p.user_id
    WHERE p.id = ? AND u.deleted_at IS NULL AND coalesce(p.status, 'published') != 'deleted'
  `, id);
  const allowPendingManage = (req.method === 'PUT' || req.method === 'DELETE') && new RegExp(`^/${String(id)}/?$`).test(req.path);
  if (!row || (coalesceStatus(row.status) !== 'published' && !(allowPendingManage && coalesceStatus(row.status) === 'pending'))) {
    return res.status(404).json({success:false,error:'Bài viết không còn hiển thị'});
  }
  req.post = row;
  next();
}));
function coalesceStatus(s) {
  return s || 'published';
}

// ── GET /api/community ─────────────────────────────────────
router.get('/', optionalAuth, async (req, res) => {
  try {
    const db = getDb();
    const { post_type, category, search, sort } = req.query;

    let sql = `
      SELECT ct.*, coalesce(ct.rating,r.rating) AS effective_rating, r.images AS review_images,
             EXISTS(SELECT 1 FROM community_likes l WHERE l.community_trip_id=ct.id AND l.user_id=?) AS liked,
             ${clonePermission},
             COALESCE(u.display_name,u.name) as user_name,
             EXISTS(SELECT 1 FROM community_saves s WHERE s.community_trip_id=ct.id AND s.user_id=?) AS saved,
             u.avatar as user_avatar,
             (SELECT COUNT(*) FROM community_comments cc WHERE cc.post_id = ct.id AND coalesce(cc.is_hidden, 0) = 0) as comments_count
      FROM published_community ct
      LEFT JOIN reviews r ON r.id=ct.review_id AND r.user_id=ct.user_id
      JOIN users u ON ct.user_id = u.id
      WHERE (ct.status IS NULL OR ct.status = 'published')
    `;
    const params = [req.user?.id ?? null,req.user?.id ?? null];
    if (req.query.saved === '1') sql += ' AND saved = 1';
    if (req.query.mine === '1') {
      sql += ' AND ct.user_id = ?';
      params.push(req.user?.id ?? null);
    }

    if (post_type && post_type !== 'all') {
      if (post_type === 'review') {
        sql += " AND coalesce(ct.rating,r.rating) BETWEEN 1 AND 5";
      } else {
        sql += ' AND ct.post_type = ?';
        params.push(post_type);
      }
    }

    if (category && category !== 'all') {
      const aliasMap = {
        'SEA': ['SEA', 'beach'],
        'MOU': ['MOU', 'mountain'],
        'HER': ['HER', 'culture'],
        'URB': ['URB', 'food']
      };
      const codes = aliasMap[category] || [category];
      const placeholders = codes.map(() => '?').join(',');
      const normCode = normalizeCommunityCategory(category);
      if (normCode) {
        sql += ` AND (ct.category IN (${placeholders}) OR ct.tags LIKE ?)`;
        params.push(...codes, `%"topic:${normCode}"%`);
      } else {
        sql += ` AND ct.category IN (${placeholders})`;
        params.push(...codes);
      }
    }

    if (search && search.trim()) {
      sql += ' AND (ct.title LIKE ? OR ct.content LIKE ? OR ct.description LIKE ? OR ct.destinations LIKE ? OR coalesce(ct.place_name, \'\') LIKE ?)';
      params.push(`%${search.trim()}%`, `%${search.trim()}%`, `%${search.trim()}%`, `%${search.trim()}%`, `%${search.trim()}%`);
    }

    if (sort === 'likes') sql += ' ORDER BY ct.likes DESC, ct.id DESC';
    else if (sort === 'views') sql += ' ORDER BY ct.views DESC, ct.id DESC';
    else if (sort === 'comments') sql += ' ORDER BY comments_count DESC, ct.id DESC';
    else sql += ' ORDER BY ct.created_at DESC, ct.id DESC';

    const posts = await decorate(db,(await db.all(sql,...params)).map(row => ({...row,rating:row.effective_rating})));
    const result = await Promise.all(posts.map(async t => await serializeCommunityPost(db, t, req.user?.id ?? null)));

    return res.json({ success: true, data: result, total: result.length });
  } catch (err) {
    console.error('Community list error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi tải bài viết cộng đồng' });
  }
});

// ── GET /api/community/:id ─────────────────────────────────
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const db = getDb();
    const ctId = parseInt(req.params.id, 10);

    // Tăng lượt view
    await db.run('UPDATE community_trips SET views = views + 1 WHERE id = ?', ctId);

    const post = await db.get(`
      SELECT ct.*, coalesce(ct.rating,r.rating) AS effective_rating, r.images AS review_images,
             EXISTS(SELECT 1 FROM community_likes l WHERE l.community_trip_id=ct.id AND l.user_id=?) AS liked,
             ${clonePermission},
             EXISTS(SELECT 1 FROM community_saves s WHERE s.community_trip_id=ct.id AND s.user_id=?) AS saved,
             COALESCE(u.display_name,u.name) as user_name,
             u.avatar as user_avatar,
             (SELECT COUNT(*) FROM community_comments cc WHERE cc.post_id = ct.id AND coalesce(cc.is_hidden, 0) = 0) as comments_count
      FROM published_community ct
      LEFT JOIN reviews r ON r.id=ct.review_id AND r.user_id=ct.user_id
      JOIN users u ON ct.user_id = u.id
      WHERE ct.id = ?
    `, req.user?.id ?? null, req.user?.id ?? null, ctId);

    if (!post) return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });

    return res.json({
      success: true,
      data: await serializeCommunityPost(db, {...post,rating:post.effective_rating}, req.user?.id ?? null)
    });
  } catch (err) {
    console.error('Community detail error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/community ────────────────────────────────────
async function createPost(req, res, reviewEndpoint = false) {
  try {
    const db = getDb();
    const {
      title,
      content,
      postType = 'blog',
      category,
      destinations = [],
      destinationId = null,
      placeName = null,
      placeId = null,
      rating = null,
      coverImage,
      imageUrl = null,
      images = [],
      duration = 1,
      totalBudget = 0,
      description,
      tags = [],
      categories = [],
      tourismTypes = [],
      tripId = null,
      source = null
    } = req.body;

    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ success: false, error: 'Tiêu đề bài viết là bắt buộc' });
    }

    const isMapShare = source === 'travel_map';
    if (rating != null && (isMapShare || !['review','trip'].includes(postType))) bad('Hãy dùng biểu mẫu đánh giá.');
    if (postType !== 'trip' && tripId != null && rating != null) bad('Hãy đánh giá từ chuyến đi đã hoàn thành.');
    const isReviewPost = !isMapShare && postType === 'review';
    const isTrip = !isMapShare && postType === 'trip' && (tripId != null || rating != null);
    if (isMapShare && tripId != null) return res.status(400).json({ success:false, error:'Bài bản đồ không kèm lịch trình.' });
    const cleanTitle = title.trim();
    const cleanContent = content ? String(content).trim() : '';

    const destArr = isMapShare || isTrip
      ? []
      : (Array.isArray(destinations)
        ? destinations.map(d => String(d || '').trim()).filter(Boolean)
        : (typeof destinations === 'string' && destinations.trim() ? (() => { try { return JSON.parse(destinations); } catch { return [destinations.trim()]; } })() : []));
    if (!Array.isArray(destArr)) bad('Danh sách điểm đến không hợp lệ.');
    let resolvedDestId = (!isMapShare && !isTrip && destinationId) ? Number(destinationId) : null;
    if (!isMapShare && !isReviewPost && !resolvedDestId && destArr.length) {
      const m = resolveAdminUnit(destArr[0]);
      if (m?.unit?.destinationId) resolvedDestId = m.unit.destinationId;
    }

    let place = null;
    const parsedRating = rating;
    if (isReviewPost) {
      checkPlaceReview(req.body);
      place = await resolvePlace(db, {...req.body, destination:req.body.destination || destArr[0]});
      resolvedDestId = place.id;
      destArr.splice(0,destArr.length,place.name);
    }
    let validCategory = null;
    let resolvedTopics = [];

    if (isMapShare) {
      if (!cleanContent) {
        return res.status(400).json({ success: false, error: 'Vui lòng nhập nội dung chi tiết bài viết' });
      }
      validCategory = 'MAP';
    } else if (isReviewPost) {
      const providedTopics = [...(Array.isArray(categories) ? categories : []), ...(Array.isArray(tourismTypes) ? tourismTypes : []), category]
        .map(normalizeCommunityCategory)
        .filter(Boolean);
      const placeTopics = await resolvePlaceTourismTypes(db, {
        placeId: place.placeId,
        placeName: placeName ? String(placeName).trim() : (destArr[0] || null),
        destinationId: resolvedDestId
      });
      resolvedTopics = [...new Set([...placeTopics, ...providedTopics])];
      if (!resolvedTopics.length && !reviewEndpoint) {
        return res.status(400).json({ success: false, error: 'Vui lòng chọn địa danh cụ thể hoặc chủ đề cho bài đánh giá' });
      }
      validCategory = resolvedTopics[0] || 'general';
    } else {
      validCategory = normalizeCommunityCategory(category);
      if (!validCategory) {
        return res.status(400).json({ success: false, error: 'Vui lòng chọn chủ đề bài viết' });
      }
    }

    if (!isTrip && tripId != null && !(await db.get('SELECT id FROM trips WHERE id = ? AND user_id = ?', tripId, req.user.id))) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });
    }

    const cleanDesc = (!isTrip && description) || (cleanContent ? cleanContent.slice(0, 180) + (cleanContent.length > 180 ? '...' : '') : '');

    const normalizedTags = Array.isArray(tags)
      ? tags.map(t => String(t || '').trim()).filter(Boolean)
      : [];
    if (isMapShare) {
      const filteredTags = [];
      for (const t of normalizedTags) {
        if (t === 'travel_map_share') { filteredTags.push(t); continue; }
        const m = /^map_share:([a-zA-Z0-9_-]+)$/.exec(t);
        if (!m) continue;
        const ownShare = await db.get('SELECT 1 FROM user_map_shares WHERE share_token = ? AND user_id = ? AND is_active = 1', m[1], req.user.id);
        if (ownShare) filteredTags.push(t);
      }
      if (!filteredTags.includes('travel_map_share')) filteredTags.unshift('travel_map_share');
      normalizedTags.splice(0, normalizedTags.length, ...filteredTags);
    } else if (isReviewPost && resolvedTopics.length) {
      const keptNonTopicTags = normalizedTags.filter(t => !/^topic:/i.test(t));
      normalizedTags.splice(0, normalizedTags.length, ...keptNonTopicTags, ...resolvedTopics.map(c => `topic:${c}`));
    }

    const isAdminAuthor = req.user.role === 'admin';
    const postStatus = isAdminAuthor ? 'published' : 'pending';
    const finalPostType = isMapShare ? 'blog' : postType;

    const effectiveCover = coverImage || imageUrl || null;
    const created = await db.transaction(async () => {
      const request = isReviewPost ? req.body.requestId : null;
      if (request != null) {
        if (typeof request !== 'string' || !/^[\w-]{1,100}$/.test(request)) bad('Mã yêu cầu không hợp lệ.');
        const prior = await db.get('SELECT * FROM community_trips WHERE user_id=? AND review_request=?',req.user.id,request);
        if (prior) {
          if (!['pending','published'].includes(prior.status) || prior.destination_id !== resolvedDestId || prior.place_id !== place.placeId) bad('Yêu cầu đã được xử lý.');
          return {prior};
        }
      }
      const review = isTrip ? await prepareReview(db, req.user.id, req.body) : null;
      if (review?.prior) return { prior: review.prior };
      if (review) {
        resolvedDestId = review.destinations[0].id;
        destArr.push(...review.destinations.map(d => d.name));
        place = await resolvePlace(db, {destinationId:resolvedDestId});
      }
      const ids = review ? review.destinations.map(d => d.id) : (place ? [resolvedDestId] : []);
      const rawImgInputs = Array.isArray(images) && images.length ? images : (effectiveCover && !place ? [effectiveCover] : []);
      const imageUrls = place ? await authorImages(db,req.user.id,images) : await parseImageUrls(rawImgInputs.slice(0,10), db, req.user.id);
      const firstCover = place?.cover.url || imageUrls[0] || null;

      const cleanPlaceName = isMapShare || isTrip ? null : (placeName ? String(placeName).trim() : null);
      const cleanPlaceId = place ? place.placeId : isMapShare || isTrip ? null : (placeId ? String(placeId).trim() : null);

      const original = await checkPost(db, req.user.id, {
        title:cleanTitle, content:cleanContent, description:cleanDesc, trip_id:tripId,
        images_json:JSON.stringify(imageUrls), post_type:finalPostType, visit_month:req.body.visitMonth
      }, req.body.originalPostId ?? req.body.sourcePostId ?? req.body.original_post_id);
      const result = await db.run(`
        INSERT INTO community_trips
          (original_post_id, trip_id, user_id, title, content, post_type, category, destinations, destination_id, place_name, place_id, cover_image, images_json, duration, total_budget, description, tags, rating, status, province_ids, visit_month, review_request)
        VALUES
          (@original_post_id, @trip_id, @user_id, @title, @content, @post_type, @category, @destinations, @destination_id, @place_name, @place_id, @cover_image, @images_json, @duration, @total_budget, @description, @tags, @rating, @status, @province_ids, @visit_month, @review_request)
      `, {
        original_post_id: original,
        trip_id: tripId,
        user_id: req.user.id,
        title: cleanTitle,
        content: cleanContent,
        post_type: finalPostType,
        category: validCategory,
        destinations: JSON.stringify(destArr),
        destination_id: resolvedDestId,
        place_name: cleanPlaceName,
        place_id: cleanPlaceId,
        cover_image: firstCover,
        images_json: JSON.stringify(imageUrls),
        duration: review?.duration || duration || 1,
        total_budget: review ? 0 : totalBudget || 0,
        province_ids: ids.length ? JSON.stringify(ids) : null,
        visit_month: isReviewPost ? req.body.visitMonth || null : null,
        review_request: request ?? null,
        description: cleanDesc,
        tags: isTrip ? '[]' : (isMapShare || isReviewPost) ? JSON.stringify(normalizedTags) : (Array.isArray(tags) ? JSON.stringify(tags) : (tags || '[]')),
        rating: parsedRating,
        status: postStatus
      });
      const postId = Number(result.lastInsertRowid);
      if (review && (req.body.allowCopy !== undefined || req.body.requestId !== undefined)) {
        await db.run('INSERT INTO community_trip_shares(post_id,user_id,request_id,schedule) VALUES(?,?,?,?)',
          postId, req.user.id, req.body.requestId ?? null, review.schedule);
      }
      let linkedReviewId = null;
      if (isReviewPost) {
        const revInsert = await db.run(`
          INSERT INTO reviews (user_id, destination_id, trip_id, rating, title, content, images, place_name, place_id, community_post_id, is_approved)
          VALUES (@user_id, @destination_id, @trip_id, @rating, @title, @content, @images, @place_name, @place_id, @community_post_id, @is_approved)
        `, {
          user_id: req.user.id,
          destination_id: resolvedDestId,
          trip_id: tripId || null,
          rating: parsedRating,
          title: cleanTitle,
          content: cleanContent,
          images: JSON.stringify(imageUrls),
          place_name: cleanPlaceName || destArr[0] || null,
          place_id: cleanPlaceId,
          community_post_id: postId,
          is_approved: isAdminAuthor ? 1 : 0
        });
        linkedReviewId = Number(revInsert.lastInsertRowid);
        await db.run('UPDATE community_trips SET review_id = ? WHERE id = ?', linkedReviewId, postId);
        if (isAdminAuthor && resolvedDestId) {
          await recomputeDestinationRating(db, resolvedDestId);
        }
      }

      if (!isAdminAuthor) {
        await notifyAdmins(
          db,
          'community.moderate',
          req.user.id,
          'pending_post',
          `Bài viết mới cần phê duyệt từ ${req.user.name}: “${cleanTitle}”.`,
          {
            postId,
            targetType: 'post',
            targetId: postId,
            linkUrl: `/admin-dashboard.html#community?id=${postId}`,
            dedupePrefix: `pending_post:${postId}`,
            excludeActor: true
          }
        );
      }
      return { postId, ids, imageUrls, reviewId: linkedReviewId, duration: review?.duration };
    })();

    if (created.prior) {
      const { prior } = created;
      const permissions = await db.get(`SELECT ${clonePermission} FROM community_trips ct WHERE ct.id=?`,prior.id);
      prior.can_clone = permissions?.can_clone;
      return res.json({ success:true, moderationStatus:prior.status, requiresApproval:prior.status === 'pending',
        data:{...await serializeCommunityPost(db, prior, req.user.id),communityPostId:prior.id,
          id:reviewEndpoint ? prior.review_id : prior.id} });
    }
    return res.status(201).json({
      success: true,
      moderationStatus: postStatus,
      requiresApproval: !isAdminAuthor,
      data: {
        id: reviewEndpoint ? created.reviewId : created.postId,
        communityPostId: created.postId,
        destinationId:resolvedDestId, destinationIds:created.ids, destinationName:destArr[0],
        placeName:isTrip ? null : placeName, placeId:place?.placeId, visitMonth:req.body.visitMonth || null,
        canClone: isTrip && req.body.allowCopy === true,
        duration: created.duration,
        destinations: destArr,
        postType: finalPostType,
        category: validCategory,
        tourismTypes: resolvedTopics.length ? resolvedTopics : (validCategory !== 'MAP' ? [validCategory] : []),
        rating: parsedRating,
        reviewId: created.reviewId,
        tripId: tripId ? Number(tripId) : null,
        status: postStatus,
        ...media(place?.cover,created.imageUrls)
      },
      message: isAdminAuthor
        ? 'Đã đăng bài viết lên cộng đồng Travel Trip thành công!'
        : 'Bài viết chờ được phê duyệt'
    });
  } catch (err) {
    if (err.duplicate) return res.status(409).json({success:false, code:'DUPLICATE_POST', error:err.message, existingPostId:err.existingPostId});
    if (err.reviewStatus) return res.status(err.reviewStatus).json({ success:false, error:err.message });
    console.error('Community create error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi đăng bài' });
  }
}
router.post('/',authMiddleware,(req,res) => createPost(req,res));
router.createPost = createPost;

// ── PUT /api/community/:id ─────────────────────────────────
async function updatePost(req,res,onSaved) {
  try {
    const db = getDb();
    const ctId = parseInt(req.params.id, 10);
    const post = await db.get(`SELECT p.*,r.id linked_id,r.rating review_rating,r.images review_images FROM community_trips p
      LEFT JOIN reviews r ON r.id=p.review_id AND r.user_id=p.user_id AND (r.community_post_id IS NULL OR r.community_post_id=p.id) WHERE p.id=? AND coalesce(p.status,'published') NOT IN ('deleted','fixture')`, ctId);
    if (post) post.rating ??= post.review_rating;

    if (!post) return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });
    if (Number(post.user_id) !== Number(req.user.id)) {
      return res.status(403).json({
        success: false,
        error: 'Bạn chỉ có quyền chỉnh sửa bài viết của chính mình.'
      });
    }

    const { title, content, category, categories, tourismTypes, rating, coverImage, images, description } = req.body;
    const hasCategoryField = Object.prototype.hasOwnProperty.call(req.body || {}, 'category');
    const isExistingMapShare = post.category === 'MAP';
    const rated = validRating(post.rating);
    const isTripReview = post.post_type === 'trip' && rated;
    const isReviewEdit = rated && !isTripReview;
    if (rating !== undefined && (!rated || !validRating(rating))) bad('Số sao không hợp lệ.');
    const previous = isReviewEdit ? monthContent(post.content,post.visit_month) : {content:post.content,visitMonth:null};
    if (isReviewEdit && content !== undefined && content !== previous.content)
      checkPlaceReview({rating:rating ?? post.rating,content});
    if (isTripReview && !post.trip_id && rating !== undefined && !Number.isInteger(rating)) bad('Chọn từ 1 đến 5 sao.');
    if (rated && images !== undefined && !Array.isArray(images)) bad('Danh sách ảnh không hợp lệ.');
    let nextCategory = null;
    let nextTagsJson = null;
    if (hasCategoryField || Array.isArray(categories) || Array.isArray(tourismTypes)) {
      if (isExistingMapShare && (category === 'MAP' || category === '' || category === null)) {
        nextCategory = 'MAP';
      } else if (isReviewEdit) {
        const providedTopics = [...(Array.isArray(categories) ? categories : []), ...(Array.isArray(tourismTypes) ? tourismTypes : []), category]
          .map(normalizeCommunityCategory)
          .filter(Boolean);
        const placeTopics = await resolvePlaceTourismTypes(db, {
          placeId: post.place_id,
          placeName: post.place_name,
          destinationId: post.destination_id
        });
        const mergedTopics = [...new Set([...placeTopics, ...providedTopics])];
        if (mergedTopics.length) {
          nextCategory = mergedTopics[0];
          const existingTags = (() => { try { return JSON.parse(post.tags || '[]'); } catch { return []; } })();
          const nonTopicTags = (Array.isArray(existingTags) ? existingTags : []).filter(t => !/^topic:/i.test(String(t)));
          nextTagsJson = JSON.stringify([...nonTopicTags, ...mergedTopics.map(c => `topic:${c}`)]);
        }
      } else {
        nextCategory = normalizeCommunityCategory(category);
        if (!nextCategory) {
          return res.status(400).json({ success: false, error: 'Vui lòng chọn chủ đề bài viết hợp lệ' });
        }
      }
    }
    const nextRating = rating ?? null;
    const hasImagesField = Array.isArray(images);
    const hasCoverField = !rated && Object.prototype.hasOwnProperty.call(req.body || {}, 'coverImage');

    await db.transaction(async () => {
      if (isTripReview && post.trip_id) await validateReview(db, req.user.id, req.body, post);
      const [current] = await decorate(db,[post]);
      const oldUrls = current.images;
      const nextImages = hasImagesField
        ? (rated ? await authorImages(db,req.user.id,images,oldUrls) : await parseImageUrls(images, db, req.user.id))
        : (hasCoverField ? (coverImage ? [coverImage] : []) : oldUrls);
      const nextCoverImage = rated ? current.coverImage : (nextImages[0] || null);
      const nextContent = content ?? previous.content;
      const nextDescription = content === undefined && !previous.visitMonth ? null : nextContent?.slice(0,180);
      await checkPost(db, req.user.id, {
        ...post, title:title?.trim() || post.title, content:nextContent, visit_month:previous.visitMonth,
        description:nextDescription ?? description ?? post.description, images_json:JSON.stringify(nextImages),
        cover_image:nextCoverImage
      });

      await db.run(`
        UPDATE community_trips
        SET title = COALESCE(?, title),
            content = COALESCE(?, content),
            category = COALESCE(?, category),
            visit_month = ?,
            tags = COALESCE(?, tags),
            rating = COALESCE(?, rating),
            cover_image = ?,
            images_json = ?,
            updated_at = datetime('now','localtime'),
            description = COALESCE(?, description)
        WHERE id = ?
      `,
        title ? title.trim() : null,
        nextContent,
        nextCategory,
        previous.visitMonth,
        nextTagsJson,
        nextRating,
        nextCoverImage,
        JSON.stringify(nextImages),
        nextDescription ?? description ?? null,
        ctId
      );

      if (post.review_id && post.review_id === post.linked_id) {
        await db.run(`
          UPDATE reviews
          SET title = COALESCE(?, title),
              content = COALESCE(?, content),
              rating = COALESCE(?, rating),
              images = ?,
              updated_at = datetime('now','localtime')
          WHERE id = ?
        `,
          title ? title.trim() : null,
          nextContent,
          nextRating,
          JSON.stringify(nextImages),
          post.review_id
        );
        if (post.destination_id) await recomputeDestinationRating(db, post.destination_id);
      }

      if (onSaved) await onSaved(post);
      if (hasCoverField || hasImagesField) {
        const kept = new Set([nextCoverImage, ...nextImages].filter(Boolean));
        for (const oldUrl of oldUrls) {
          if (!kept.has(oldUrl)) await deleteUnusedUploadedImage(db, oldUrl);
        }
      }
    })();

    return res.json({ success: true, message: 'Đã cập nhật bài viết thành công' });
  } catch (err) {
    if (err.duplicate) return res.status(409).json({success:false, code:'DUPLICATE_POST', error:err.message, existingPostId:err.existingPostId});
    if (err.reviewStatus) return res.status(err.reviewStatus).json({ success:false, error:err.message });
    console.error('Community update error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
}
router.put('/:id',authMiddleware,(req,res) => updatePost(req,res));
router.updatePost = updatePost;

// ── DELETE /api/community/:id ──────────────────────────────
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const ctId = parseInt(req.params.id);
    const post = await db.get('SELECT * FROM community_trips WHERE id = ?', ctId);

    if (!post) return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });
    const canAdminModerate = req.user.role === 'admin' && req.authPortal === 'admin' && await hasPermission(db, req.user.id, 'community.moderate');
    if (post.user_id !== req.user.id && !canAdminModerate) {
      return res.status(403).json({ success: false, error: 'Bạn không có quyền xóa bài viết này' });
    }

    const moderated=post.user_id !== req.user.id;
    const reason=moderated ? String(req.body?.reason || '').trim() : 'Tác giả đã gỡ bài viết';
    if (!reason) return res.status(400).json({success:false,error:'Cần nhập lý do xoá bài viết'});
    await db.transaction(async () => await removePost(db,post,req.user.id,reason,moderated))();

    return res.json({ success: true, message: 'Đã xóa bài viết khỏi cộng đồng' });
  } catch (err) {
    console.error('Community delete error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── COMMENTS: GET /api/community/:id/comments ──────────────
router.get('/:id/comments', optionalAuth, asyncHandler(async (req,res) => {
  const db = getDb();
  const isPostAuthor = Boolean(req.user && Number(req.user.id) === Number(req.post.user_id));
  const comments = await db.all(`SELECT c.id,c.parent_id parentId,c.post_id postId,c.user_id userId,c.content,
    coalesce(c.is_hidden,0) isHidden,c.created_at createdAt,COALESCE(u.display_name,u.name) userName,u.avatar userAvatar,
    (SELECT kind FROM comment_reactions WHERE comment_id=c.id AND user_id=?) myReaction
    FROM community_comments c JOIN users u ON u.id=c.user_id
    WHERE post_id=? ${isPostAuthor ? '' : 'AND coalesce(c.is_hidden,0)=0'} ORDER BY c.id`, req.user?.id ?? null, req.post.id);
  const byId = new Map(comments.map(c => [c.id, Object.assign(c, { isHidden: Boolean(c.isHidden), reactions:{}, reactionCount:0 })]));
  if (comments.length) {
    for (const row of await db.all(`SELECT r.comment_id,r.kind,count(*) n FROM comment_reactions r
      JOIN community_comments c ON c.id=r.comment_id WHERE c.post_id=? ${isPostAuthor ? '' : 'AND coalesce(c.is_hidden,0)=0'} GROUP BY r.comment_id,r.kind`, req.post.id)) {
      const comment = byId.get(row.comment_id);
      if (!comment) continue;
      comment.reactions[row.kind] = row.n;
      comment.reactionCount += row.n;
    }
  }
  res.json({ success:true, data:comments });
}));

router.post('/:id/comments', authMiddleware, asyncHandler(async (req,res) => {
  const db = getDb(), post = req.post;
  const content = typeof req.body.content === 'string' ? req.body.content.trim() : '';
  const { parentId = null, requestKey = null } = req.body;
  if (!content || content.length > 6000 || !validKey(requestKey) || (parentId !== null && !Number.isSafeInteger(parentId)))
    return res.status(400).json({success:false,error:'Nội dung hoặc mã phản hồi chưa hợp lệ'});
  const parent = parentId && await db.get('SELECT * FROM community_comments WHERE id=? AND post_id=? AND coalesce(is_hidden,0)=0', parentId,post.id);
  if (parentId !== null && !parent) return res.status(404).json({success:false,error:'Bình luận gốc không còn trong bài này'});
  const saved = await db.transaction(async () => {
    const prior = await db.get('SELECT * FROM community_comments WHERE user_id=? AND request_key=?', req.user.id,requestKey);
    if (prior && (prior.post_id !== post.id || prior.parent_id !== parentId || prior.content !== content))
      return null;
    let id = prior?.id;
    if (!prior) {
      id = (await db.run('INSERT INTO community_comments(post_id,user_id,content,parent_id,request_key) VALUES(?,?,?,?,?)', post.id, req.user.id, content, parentId, requestKey)).lastInsertRowid;
      const commentLink = `/community.html?post=${post.id}#comment-${id}`;
      if (parent) {
        // Notify parent comment author (skip if replying to self)
        await notify(
          db,
          parent.user_id,
          req.user.id,
          'reply',
          `${req.user.name} đã trả lời bình luận của bạn trong “${post.title}”.`,
          post.id,
          id,
          null,
          {
            channel: 'user',
            targetType: 'comment',
            targetId: Number(id),
            linkUrl: commentLink,
            dedupeKey: `comment_reply:${id}:${parent.user_id}`
          }
        );
        // Also notify post author ONLY if post author is a different person from both commenter & parent author (prevents duplicate!)
        if (Number(post.user_id) !== Number(parent.user_id) && Number(post.user_id) !== Number(req.user.id)) {
          await notify(
            db,
            post.user_id,
            req.user.id,
            'comment',
            `${req.user.name} đã bình luận trong “${post.title}”.`,
            post.id,
            id,
            null,
            {
              channel: 'user',
              targetType: 'comment',
              targetId: Number(id),
              linkUrl: commentLink,
              dedupeKey: `comment_post:${id}:${post.user_id}`
            }
          );
        }
      } else {
        await notify(
          db,
          post.user_id,
          req.user.id,
          'comment',
          `${req.user.name} đã bình luận trong “${post.title}”.`,
          post.id,
          id,
          null,
          {
            channel: 'user',
            targetType: 'comment',
            targetId: Number(id),
            linkUrl: commentLink,
            dedupeKey: `comment_post:${id}:${post.user_id}`
          }
        );
      }
    }
    return { id, status:prior ? 200 : 201 };
  })();
  if (!saved) return res.status(409).json({success:false,error:'Mã gửi đã dùng cho bình luận khác'});
  res.status(saved.status).json({success:true,data:{id:saved.id,postId:post.id,parentId,userId:req.user.id,userName:req.user.name,userAvatar:req.user.avatar,content}});
}));
router.put('/:id/comments/:commentId/reaction', authMiddleware, asyncHandler(async (req,res) => {
  const { kind } = req.body, db = getDb();
  if (![null,'like','love','thanks'].includes(kind)) return res.status(400).json({success:false,error:'Cảm xúc không hợp lệ'});
  const comment = await db.get('SELECT * FROM community_comments WHERE id=? AND post_id=? AND coalesce(is_hidden,0)=0', req.params.commentId,req.post.id);
  if (!comment) return res.status(404).json({success:false,error:'Không tìm thấy bình luận trong bài này'});
  await db.transaction(async () => {
    const old = await db.get('SELECT kind FROM comment_reactions WHERE comment_id=? AND user_id=?', comment.id,req.user.id);
    if (kind === null) await db.run('DELETE FROM comment_reactions WHERE comment_id=? AND user_id=?', comment.id,req.user.id);
    else {
      await db.run(`INSERT INTO comment_reactions VALUES(?,?,?) ON CONFLICT(comment_id,user_id) DO UPDATE SET kind=excluded.kind`, comment.id,req.user.id,kind);
      if (!old) await notify(db, comment.user_id, req.user.id, 'reaction', `${req.user.name} đã thả cảm xúc vào bình luận của bạn trong “${req.post.title}”.`, req.post.id, comment.id, null, {
        channel: 'user',
        targetType: 'comment',
        targetId: comment.id,
        linkUrl: `/community.html?post=${req.post.id}#comment-${comment.id}`,
        dedupeKey: `comment_react:${comment.id}:${req.user.id}`
      });
    }
  })();
  res.json({success:true});
}));

// ── COMMENTS: PATCH /api/community/:id/comments/:commentId/hide ─
router.patch('/:id/comments/:commentId/hide', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const commentId = parseInt(req.params.commentId);
    const comment = await db.get('SELECT * FROM community_comments WHERE id = ? AND post_id = ?', commentId, req.post.id);

    if (!comment) return res.status(404).json({ success: false, error: 'Không tìm thấy bình luận' });
    if (Number(req.post.user_id) !== Number(req.user.id)) {
      return res.status(403).json({ success: false, error: 'Chỉ người đăng bài mới có quyền ẩn bình luận trong bài viết của mình' });
    }
    if (Number(comment.user_id) === Number(req.user.id)) {
      return res.status(400).json({ success: false, error: 'Bạn chỉ có thể ẩn bình luận của người khác trong bài của mình' });
    }

    const nextHidden = req.body?.hidden === undefined
      ? (comment.is_hidden ? 0 : 1)
      : (req.body.hidden ? 1 : 0);

    await db.run('UPDATE community_comments SET is_hidden = ? WHERE id = ?', nextHidden, comment.id);
    return res.json({
      success: true,
      data: { id: comment.id, isHidden: Boolean(nextHidden) },
      message: nextHidden ? 'Đã ẩn bình luận' : 'Đã hiện lại bình luận'
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── COMMENTS: DELETE /api/community/:id/comments/:commentId ─
router.delete('/:id/comments/:commentId', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const commentId = parseInt(req.params.commentId);
    const comment = await db.get('SELECT * FROM community_comments WHERE id = ? AND post_id=?', commentId,req.post.id);

    if (!comment) return res.status(404).json({ success: false, error: 'Không tìm thấy bình luận' });
    if (Number(comment.user_id) !== Number(req.user.id)) {
      return res.status(403).json({ success: false, error: 'Chỉ người bình luận mới có quyền xóa bình luận của chính mình' });
    }

    await db.run('DELETE FROM community_comments WHERE id = ?', commentId);
    return res.json({ success: true, message: 'Đã xóa bình luận' });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── REPORT: POST /api/community/:id/report ─────────────────
router.post('/:id/report', authMiddleware, asyncHandler(async (req, res) => {
  const db = getDb(), { requestKey = null } = req.body;
  const reason = typeof req.body.reason === 'string' ? req.body.reason.trim() : '';
  const description = String(req.body.description || '').trim();
  if (Number(req.post.user_id) === Number(req.user.id)) {
    return res.status(403).json({ success: false, code: 'SELF_REPORT_FORBIDDEN', error: 'Bạn không thể tự báo cáo bài viết của chính mình.' });
  }
  if (!reason || reason.length > 1000 || description.length > 3000 || !validKey(requestKey)) {
    return res.status(400).json({ success: false, error: 'Vui lòng kiểm tra lý do và mô tả báo cáo' });
  }
  const result = await db.transaction(async () => {
    // 1. Idempotency check by requestKey
    if (requestKey) {
      const byKey = await db.get('SELECT * FROM content_reports WHERE reporter_id = ? AND request_key = ?', req.user.id, requestKey);
      if (byKey) {
        if (byKey.item_id === req.post.id && byKey.reason === reason && (byKey.description || '') === description) {
          return { id: byKey.id, status: 200 };
        }
        return { error: [409, 'Mã gửi đã dùng cho báo cáo khác'] };
      }
    }
    // 2. Prevent duplicate OPEN (pending) report by the same user on the same post
    const openDup = await db.get(`
      SELECT id FROM content_reports
      WHERE reporter_id = ? AND item_type IN ('trip', 'post') AND item_id = ? AND status = 'pending' AND coalesce(is_fixture, 0) = 0
      LIMIT 1
    `, req.user.id, req.post.id);
    if (openDup) {
      return { error: [409, 'Bạn đã gửi báo cáo cho bài viết này và báo cáo đang chờ quản trị viên xử lý.', 'DUPLICATE_OPEN_REPORT'] };
    }

    const id = (await db.run(`
      INSERT INTO content_reports(reporter_id, item_type, item_id, reason, description, target_snapshot, request_key)
      VALUES(?, 'trip', ?, ?, ?, ?, ?)
    `, req.user.id, req.post.id, reason, description, req.post.title, requestKey)).lastInsertRowid;

    // Send strictly to Admin operational channel for admins holding 'reports.handle'
    await notifyAdmins(
      db,
      'reports.handle',
      req.user.id,
      'report',
      `${req.user.name} đã báo cáo bài “${req.post.title}” (${reason}).`,
      {
        postId: req.post.id,
        reportId: Number(id),
        targetType: 'report',
        targetId: Number(id),
        linkUrl: `/admin-dashboard.html#reports?id=${id}`,
        dedupePrefix: `admin_report:${id}`,
        excludeActor: false
      }
    );
    return { id: Number(id), status: 200 };
  })();

  if (result?.error) {
    return res.status(result.error[0]).json({
      success: false,
      ...(result.error[2] ? { code: result.error[2] } : {}),
      error: result.error[1]
    });
  }
  return res.status(result.status || 200).json({ success: true, data: { id: result.id } });
}));

// ── CLONE TRIP: POST /api/community/:id/clone ──────────────
router.post('/:id/clone', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const ctId = parseInt(req.params.id);
    const post = await db.get("SELECT * FROM community_trips WHERE id = ? AND (status IS NULL OR status = 'published')", ctId);

    if (!post) return res.status(404).json({ success: false, error: 'Không tìm thấy bài viết' });

    let sourceTrip = null;
    let clonedItinerary = [];
    const share = await db.get('SELECT schedule FROM community_trip_shares WHERE post_id=?', ctId);
    if (share?.schedule) {
      sourceTrip = JSON.parse(share.schedule);
      clonedItinerary = sourceTrip.days;
    } else if (share) {
      return res.status(404).json({ success:false, error:'Không có lịch trình để sao chép.' });
    } else if (post.trip_id) {
      sourceTrip = await db.get('SELECT * FROM trips WHERE id = ? AND (user_id = ? OR (user_id = ? AND is_public = 1))', post.trip_id, req.user.id, post.user_id);
      if (!sourceTrip) return res.status(404).json({ success: false, error: 'Không tìm thấy chuyến đi' });
      if (validRating(post.rating)) sourceTrip = scheduleSnapshot(sourceTrip);
      if (sourceTrip.days || sourceTrip.itinerary) {
        clonedItinerary = sourceTrip.days || sourceTrip.itinerary;
      }
    }

    const dests = (() => { try { return JSON.parse(post.destinations || '[]'); } catch { return []; } })();
    const primaryDest = sourceTrip?.destination || dests[0] || 'Việt Nam';
    const parsedDays = (() => {
      try {
        const d = typeof clonedItinerary === 'string' ? JSON.parse(clonedItinerary) : clonedItinerary;
        return Array.isArray(d) ? d : [];
      } catch { return []; }
    })();
    const cloneDuration = Math.max(1, Number(sourceTrip?.duration) || parsedDays.length || Number(post.duration) || 3);
    const endDateOffset = Math.max(0, cloneDuration - 1);

    const insertResult = await db.run(`
      INSERT INTO trips (
        user_id, destination_id, title, destination, starting_location, cover_image,
        start_date, end_date, duration, total_budget, participants, travel_style,
        travel_pace, interests, notes, status, is_public, days
      )
      VALUES (?, ?, ?, ?, ?, ?, date('now'), date('now', '+' || ? || ' days'), ?, ?, ?, ?, ?, ?, ?, 'planning', 0, ?)
    `,
      req.user.id,
      sourceTrip?.destination_id ?? null,
      `[Bản sao] ${post.title}`,
      primaryDest,
      sourceTrip?.starting_location ?? null,
      sourceTrip?.cover_image ?? post.cover_image ?? null,
      endDateOffset,
      cloneDuration,
      sourceTrip?.total_budget ?? post.total_budget ?? 0,
      sourceTrip?.participants ?? 2,
      sourceTrip?.travel_style ?? null,
      sourceTrip?.travel_pace ?? null,
      sourceTrip?.interests ?? '[]',
      null,
      typeof clonedItinerary === 'string' ? clonedItinerary : JSON.stringify(clonedItinerary)
    );

    const clonedTripId = insertResult.lastInsertRowid;
    if (share && sourceTrip?.destinations?.length) {
      await db.run('INSERT INTO trip_planner_settings(trip_id,settings) VALUES(?,?)',
        clonedTripId,JSON.stringify({destinations:sourceTrip.destinations}));
    }
    if (sourceTrip?.id && !share) {
      const storedSettings = await db.get('SELECT settings FROM trip_planner_settings WHERE trip_id = ?', sourceTrip.id);
      if (storedSettings?.settings) {
        await db.run(`
          INSERT INTO trip_planner_settings (trip_id, settings) VALUES (?, ?)
          ON CONFLICT(trip_id) DO UPDATE SET settings = excluded.settings
        `, clonedTripId, storedSettings.settings);
      }
    }

    return res.json({
      success: true,
      data: { tripId: clonedTripId },
      message: 'Đã sao chép lịch trình vào danh sách Chuyến đi của bạn!'
    });
  } catch (err) {
    console.error('Clone trip error:', err);
    return res.status(500).json({ success: false, error: 'Lỗi server khi sao chép lịch trình' });
  }
});

// ── LIKE & SAVE TOGGLE ─────────────────────────────────────
router.post('/:id/like', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const ctId = parseInt(req.params.id);
    const ct = await db.get('SELECT id, likes FROM community_trips WHERE id = ?', ctId);
    if (!ct) return res.status(404).json({ success: false, error: 'Không tìm thấy bài đăng' });

    const liked = await db.transaction(async () => {
      const old = await db.get('SELECT id FROM community_likes WHERE community_trip_id=? AND user_id=?', ctId,req.user.id);
      if (old) await db.run('DELETE FROM community_likes WHERE id=?', old.id);
      else {
        await db.run('INSERT INTO community_likes(community_trip_id,user_id) VALUES(?,?)', ctId, req.user.id);
        await notify(
          db,
          req.post.user_id,
          req.user.id,
          'like',
          `${req.user.name} đã thích bài “${req.post.title}”.`,
          ctId,
          null,
          null,
          {
            channel: 'user',
            targetType: 'post',
            targetId: ctId,
            linkUrl: `/community.html?post=${ctId}`,
            dedupeKey: `like:${ctId}:${req.user.id}`
          }
        );
      }
      await db.run('UPDATE community_trips SET likes=(SELECT count(*) FROM community_likes WHERE community_trip_id=?) WHERE id=?', ctId,ctId);
      return old;
    })();
    const updated = await db.get('SELECT likes FROM community_trips WHERE id=?', ctId);
    return res.json({ success: true, liked: !liked, likes: updated.likes });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

router.post('/:id/save', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const ctId = parseInt(req.params.id);
    const ct = await db.get('SELECT id FROM community_trips WHERE id = ?', ctId);
    if (!ct) return res.status(404).json({ success: false, error: 'Không tìm thấy bài đăng' });

    const saved = await db.get('SELECT id FROM community_saves WHERE community_trip_id = ? AND user_id = ?', ctId, req.user.id);
    if (saved) {
      await db.run('DELETE FROM community_saves WHERE community_trip_id = ? AND user_id = ?', ctId, req.user.id);
      await db.run('UPDATE community_trips SET saves = MAX(0, saves - 1) WHERE id = ?', ctId);
    } else {
      await db.run('INSERT OR IGNORE INTO community_saves (community_trip_id, user_id) VALUES (?, ?)', ctId, req.user.id);
      await db.run('UPDATE community_trips SET saves = saves + 1 WHERE id = ?', ctId);
    }

    const updated = await db.get('SELECT saves FROM community_trips WHERE id = ?', ctId);
    return res.json({ success: true, saved: !saved, saves: updated.saves });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

module.exports = router;
