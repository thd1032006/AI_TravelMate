'use strict';
const { list, province } = require('./review-destinations');
const { approvedSql } = require('./moderation-columns');
const { parseImageUrls } = require('./community.service');
const { gallery, matchAttraction, spotKey:normalizeAdminText } = require('../../public/js/review-media');
const neutral = '/images/review-placeholder.svg';
const validRating = value => typeof value === 'number' && value >= 1 && value <= 5;
const bad = message => { throw Object.assign(Error(message), {reviewStatus:400}); };

function safe(url) {
  return typeof url === 'string' && /^(?:\/(?:uploads|images)\/|https?:\/\/)/i.test(url)
    && !/images\.unsplash\.com|["'<>\\\s]/i.test(url) ? url : '';
}

async function catalogue(db, ids) {
  const destinations = new Map();
  if (!ids.length) return destinations;
  const keys = JSON.stringify([...new Set(ids)]);
  for (const d of await db.all(`SELECT id,name,image_url,banner_url,attractions FROM destinations
      WHERE is_active=1 AND id IN (SELECT value FROM json_each(?))`,keys)) {
    destinations.set(d.id, {...d, attractions:list(d.attractions).filter(Boolean)
      .map(a => typeof a === 'string' ? {name:a} : a), places:[]});
  }
  const cpModClause = await approvedSql(db, 'candidate_places');
  for (const p of await db.all(`SELECT destination_id,name,place_id,image_url,image_verified,
      image_attribution,image_license,image_source_url FROM candidate_places
      WHERE is_active=1 AND destination_id IN (SELECT value FROM json_each(?)) AND place_id NOT LIKE '%:cui:%' AND coalesce(entity_type,'attraction') != 'accommodation'${cpModClause}
      ORDER BY image_verified DESC, CASE WHEN coord_status='verified' THEN 0 ELSE 1 END, rating DESC,name`,keys)) {
    destinations.get(p.destination_id)?.places.push(p);
  }
  return destinations;
}

function coverFor(dest, name, id, strict = false) {
  const provinceImage = safe(dest?.image_url) || safe(dest?.banner_url);
  const fallback = {url:provinceImage || neutral, provinceImage,
    label:provinceImage ? 'Ảnh minh họa tỉnh/thành' : 'Ảnh minh họa'};
  if (!dest || (!name && !id)) return fallback;
  const key = normalizeAdminText(name || '');
  const matches = dest.attractions.filter(a => normalizeAdminText(a.name) === key);
  const att = matches.length === 1 ? matches[0] : matches.find(a => a.placeId === id);
  const legacy = /^poi:(\d+):\d+$/.exec(id || '');
  const stable = att && 'spot:' + dest.id + ':' + key;
  const candidate = matchAttraction(dest.places,name,att?.placeId || id);
  const named = dest.places.find(p => p.place_id === id && normalizeAdminText(p.name) === key);
  // An old array index is never used as an identity, even when in range.
  if (id && (legacy ? Number(legacy[1]) !== dest.id || (!att && !candidate)
    : ![stable,att?.placeId,candidate?.place_id,named?.place_id].includes(id))) {
    if (strict) bad('Địa điểm không khớp với tỉnh hoặc tên đã chọn.');
    return fallback;
  }
  if (!att && (!candidate || normalizeAdminText(candidate.name) !== key)) {
    if (strict && name && province(name)?.destinationId !== dest.id) bad('Hãy chọn địa điểm thuộc tỉnh/thành đã nhập.');
    return fallback;
  }
  const placeId = candidate?.place_id || att?.placeId || stable;
  const verified = candidate?.image_verified && safe(candidate.image_url);
  const url = verified || safe(att?.image);
  if (!url) return {...fallback, placeId};
  return {url, placeId, provinceImage, label:'Ảnh địa điểm',
    attribution:(verified && candidate.image_attribution) || att?.imageAttribution || '',
    license:(verified && candidate.image_license) || att?.imageLicense || '',
    source:(verified && candidate.image_source_url) || att?.imageSourceUrl || ''};
}

async function resolvePlace(db, input) {
  const unit = province(input.destination, input.destinationId);
  if (!unit) bad('Hãy kiểm tra lại tỉnh/thành của địa điểm.');
  const dest = (await catalogue(db,[unit.destinationId])).get(unit.destinationId);
  if (!dest) bad('Tỉnh/thành không còn hoạt động.');
  const cover = coverFor(dest, String(input.placeName || '').trim(), String(input.placeId || '').trim(), true);
  return {id:dest.id, name:unit.name, placeId:cover.placeId || null, cover};
}

function monthContent(content, month) {
  const match = /^Tháng đi (0[1-9]|1[0-2])\/(\d{4})\r?\n\r?\n/.exec(content || '');
  return {visitMonth:month || (match ? match[2]+'-'+match[1] : null),
    content:match && !month ? content.slice(match[0].length) : content};
}

function checkPlaceReview(input) {
  if (!validRating(input.rating)) bad('Chọn đánh giá từ 1 đến 5 sao.');
  if (typeof input.content !== 'string' || input.content.trim().length < 50 || input.content.length > 2000)
    bad('Nội dung đánh giá cần từ 50 đến 2.000 ký tự.');
  if (input.visitMonth != null && !/^\d{4}-(0[1-9]|1[0-2])$/.test(input.visitMonth)) bad('Tháng đi không hợp lệ.');
}

async function authorImages(db, userId, images = [], previous = []) {
  if (!Array.isArray(images) || images.length > 10) bad('Chỉ được chọn tối đa 10 ảnh.');
  const unique = [...new Set(images)];
  if (unique.some(url => typeof url !== 'string' || !url)) bad('Ảnh không hợp lệ.');
  const uploads = unique.filter(url => !previous.includes(url) && !/^data:image\//.test(url));
  if (uploads.some(url => typeof url !== 'string' || !/^\/uploads\/[\w.-]+$/.test(url))) bad('Ảnh không hợp lệ.');
  if (uploads.length) {
    const owned = await db.get(`SELECT count(*) n FROM uploaded_images WHERE user_id=? AND filename IN
      (SELECT value FROM json_each(?))`,userId,JSON.stringify(uploads.map(url => url.slice(9))));
    if (owned.n !== uploads.length) bad('Chỉ dùng ảnh của bạn.');
  }
  const urls = await parseImageUrls(unique,db,userId);
  if (urls.length !== unique.length) bad('Ảnh không hợp lệ hoặc vượt quá 5 MB.');
  return urls;
}

function media(cover, images) {
  const coverImage = cover?.url || images[0] || null;
  const galleryImages = gallery({coverImage,images});
  return {cover, coverImage, cover_image:coverImage, images, galleryImages,
    imageCount:images.length, galleryCount:galleryImages.length};
}

async function decorate(db, rows) {
  const destinations = await catalogue(db, rows.filter(r => validRating(r.rating)).map(r => r.destination_id).filter(Boolean));
  return Promise.all(rows.map(async row => {
    const rated = validRating(row.rating);
    const cover = rated ? coverFor(destinations.get(row.destination_id), row.place_name,row.place_id) : null;
    const images = await parseImageUrls(row.images_json || row.review_images);
    const legacyCover = safe(row.cover_image);
    if (legacyCover && !rated && !images.includes(legacyCover)) images.unshift(legacyCover);
    const ids = list(row.province_ids);
    const text = rated && row.post_type !== 'trip' ? monthContent(row.content,row.visit_month) : {content:row.content};
    return {...row, ...text, ...media(cover,images),
      description:text.visitMonth && !row.visit_month ? text.content?.slice(0,180) : row.description,
      destinationIds:ids.length ? ids : [row.destination_id].filter(Boolean),
      rating:rated ? row.rating : null};
  }));
}

module.exports = { checkPlaceReview, resolvePlace, authorImages, media, decorate, validRating, monthContent, bad };
