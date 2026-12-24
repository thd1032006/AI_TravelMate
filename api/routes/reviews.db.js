'use strict';
/**
 * AI TravelMate - API Route: Reviews (với SQLite)
 */

const express = require('express');
const router = express.Router();
const { getDb } = require('../../database/db');
const { authMiddleware } = require('./auth.db');
const { optionalAuth } = require('../../backend/middleware/auth.middleware');
const { reviews } = require('../../backend/services/review-feed');
const { resolvePlace } = require('../../backend/services/review-media.service');

router.get('/', optionalAuth, async (req,res,next) => {
  try {
    res.set('Cache-Control','no-store');
    return res.json(await reviews(getDb(), {
      viewerId:req.user?.id, destinationId:req.query.destination_id, sort:req.query.sort,
      limit:Math.max(1,Math.min(100,parseInt(req.query.limit,10) || 20)),
      offset:Math.max(0,parseInt(req.query.offset,10) || 0)
    }));
  } catch (err) { next(err); }
});

router.get('/cover', async (req,res,next) => {
  try {
    res.json({success:true,data:await resolvePlace(getDb(),req.query)});
  } catch (err) {
    if (err.reviewStatus) return res.status(err.reviewStatus).json({success:false,error:err.message});
    next(err);
  }
});

router.post('/',authMiddleware,(req,res) => {
  const {destinationId,destination,placeName,placeId,rating,title,content,images,visitMonth,requestId,tripId} = req.body || {};
  req.body = {postType:'review',originalPostId:req.body?.originalPostId ?? req.body?.sourcePostId,destinationId,destination,placeName,placeId,rating,content,images,visitMonth,requestId,tripId,
    title:String(title || '').trim() || 'Đánh giá ' + (placeName || destination || 'trải nghiệm')};
  return require('./community.db').createPost(req,res,true);
});

router.post('/:id/helpful',async (req,res,next) => {
  try {
    const row = await getDb().get(`UPDATE reviews SET helpful_count=helpful_count+1
      WHERE id=? AND is_approved=1 AND EXISTS (SELECT 1 FROM users WHERE id=reviews.user_id AND deleted_at IS NULL)
      AND (community_post_id IS NULL OR EXISTS (SELECT 1 FROM published_community p WHERE p.id=reviews.community_post_id AND p.review_id=reviews.id))
      RETURNING helpful_count`,Number(req.params.id));
    if (!row) return res.status(404).json({success:false,error:'Không tìm thấy đánh giá.'});
    res.json({success:true,...row});
  } catch (err) { next(err); }
});

module.exports = router;
