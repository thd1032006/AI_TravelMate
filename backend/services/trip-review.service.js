'use strict';

const { tripDays } = require('../../api/services/trip-planner.db');

function reject(status, message) {
  throw Object.assign(new Error(message), { reviewStatus: status });
}

// Only the explicitly shared schedule is copied. Personal settings, notes,
// expenses, uploaded planner photos and later edits stay with the owner.
function scheduleSnapshot(trip, days) {
  const fields = ['id', 'time', 'endTime', 'place', 'title', 'type', 'transport', 'lat', 'lng', 'placeId', 'estimatedCost'];
  return JSON.stringify({
    destination: trip.destination,
    destination_id: trip.destination_id,
    duration: days.length,
    days: days.map(({ day, activities }) => ({
      day,
      activities: activities.map(activity => Object.fromEntries(fields
        .filter(key => ['string', 'number'].includes(typeof activity[key]))
        .map(key => [key, activity[key]])))
    }))
  });
}

async function validateReview(db, userId, input, post = null) {
  const tripId = post ? post.trip_id : input.tripId;
  if (!Number.isSafeInteger(tripId) || tripId < 1) reject(400, 'Mã chuyến đi không hợp lệ.');
  const trip = await db.get('SELECT * FROM trips WHERE id = ? AND user_id = ?', tripId, userId);
  if (!trip) reject(404, 'Không tìm thấy chuyến đi.');
  if (trip.status !== 'completed') reject(400, 'Chỉ được đánh giá chuyến đã hoàn thành.');
  if (!post && (input.expectedVersion !== undefined || input.allowCopy === true) && input.expectedVersion !== trip.version) {
    reject(409, 'Chuyến đi đã thay đổi. Hãy mở lại chuyến trước khi chia sẻ.');
  }
  if (input.allowCopy !== undefined && typeof input.allowCopy !== 'boolean') reject(400, 'Lựa chọn sao chép không hợp lệ.');
  const rating = input.rating === undefined && post ? post.rating : input.rating;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) reject(400, 'Hãy chọn từ 1 đến 5 sao.');
  const title = input.title === undefined && post ? post.title : input.title;
  const content = input.content === undefined && post ? post.content : input.content;
  if (typeof title !== 'string' || !title.trim() || title.length > 160 ||
      typeof content !== 'string' || content.trim().length < 10 || content.length > 5000) {
    reject(400, 'Nhập tiêu đề tối đa 160 ký tự và nội dung từ 10 đến 5.000 ký tự.');
  }
  const { images = [], coverImage, imageUrl } = input;
  if (!Array.isArray(images) || images.length > 10) reject(400, 'Danh sách ảnh không hợp lệ.');
  const existing = new Set();
  if (post) {
    existing.add(post.cover_image);
    for (const url of await require('./community.service').parseImageUrls(post.images_json)) existing.add(url);
  }
  for (const url of new Set([...images, ...[coverImage, imageUrl].filter(v => v != null && v !== '')])) {
    if (typeof url !== 'string' || !url) reject(400, 'Ảnh không hợp lệ.');
    if (existing.has(url)) continue;
    if (!/^\/uploads\/[\w.-]+$/.test(url) || !await db.get(
      'SELECT 1 FROM uploaded_images WHERE filename = ? AND user_id = ?', url.slice(9), userId
    )) reject(400, 'Vui lòng tải lên ảnh của bạn.');
  }
  return trip;
}

async function prepareReview(db, userId, input) {
  const { requestId } = input;
  if (requestId !== undefined) {
    if (typeof requestId !== 'string' || !/^[\w-]{1,100}$/.test(requestId)) reject(400, 'Mã yêu cầu không hợp lệ.');
    const prior = await db.get(`SELECT p.* FROM community_trip_shares s
      JOIN community_trips p ON p.id=s.post_id WHERE s.user_id=? AND s.request_id=?`, userId, requestId);
    if (prior) {
      if (prior.trip_id !== input.tripId || !['pending','published'].includes(prior.status)) {
        reject(409, 'Yêu cầu này đã được xử lý.');
      }
      return { prior };
    }
  }
  const trip = await validateReview(db, userId, input);
  const days = tripDays(trip);
  return { trip, duration: days.length, schedule: input.allowCopy ? scheduleSnapshot(trip, days) : null };
}

module.exports = { prepareReview, validateReview };
