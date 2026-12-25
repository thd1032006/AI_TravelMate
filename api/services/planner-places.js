'use strict';

const {randomUUID} = require('node:crypto');
const {normalizeAdminText,resolveAdminUnit} = require('../../database/vietnam-admin-2025');
const {TOURISM_TYPE_CODES} = require('../../database/tourism-types-config');
const {notifyAdmins} = require('../../backend/services/community.service');
const {invalidateSearchIndex} = require('../../backend/services/search-index');
const {disputedPoint} = require('../../backend/services/coordinate-review');
const {invalid} = require('./trip-planner.db');
const S = require('../../public/js/manual-schedule');

// Only explicit contributions from the location form enter the shared catalogue.
// Never copy the itinerary title, notes, AI text, fallback images or traveller details.
function publicText(value,limit) {
  if (typeof value !== 'string' || !value.trim() || value.length>limit || /[<>\u0000-\u001f]/.test(value))
    invalid('place','Kiểm tra tên địa điểm và địa chỉ cụ thể.');
  return value.trim().normalize('NFC');
}

async function contribute(db,userId,input) {
  const unit = resolveAdminUnit(publicText(input.destination_name,100))?.unit;
  const name = publicText(input.name,150), address = publicText(input.address,300);
  const {type,lat,lng,tourismType} = input;
  const food = type==='food', visit = type==='sightseeing';
  if (!unit || !(food || visit || type==='accommodation') || !normalizeAdminText(name))
    invalid('place','Chọn tỉnh/thành và loại địa điểm.');
  if (visit && !TOURISM_TYPE_CODES.includes(tourismType))
    invalid('tourismType','Chọn loại hình du lịch cho điểm tham quan mới.');
  const dest = unit.destinationId;
  if (!S.point({lat,lng}) || lat<8 || lat>24 || lng<102 || lng>118 || disputedPoint(dest,lat,lng,name))
    invalid('location','Kiểm tra lại vĩ độ và kinh độ tại Việt Nam.');

  const result = await db.transaction(async()=>{
    if (!await db.get('SELECT 1 FROM destinations WHERE id=? AND is_active=1',dest))
      invalid('place','Tỉnh/thành không còn trong danh mục.');
    const category = visit ? 'tham_quan' : 'accommodation';
    const neighbors = await db.all(food
      ? "SELECT venue_id AS id,name,lat,lng,is_active,open_status,moderation_status FROM dining_venues WHERE destination_id=? AND abs(lat-?)<0.00002 AND abs(lng-?)<0.00002 AND (coalesce(moderation_status,'approved')='approved' OR submitted_by=?)"
      : "SELECT place_id AS id,name,lat,lng,is_active,open_status,moderation_status FROM candidate_places WHERE destination_id=? AND abs(lat-?)<0.00002 AND abs(lng-?)<0.00002 AND category=? AND (coalesce(moderation_status,'approved')='approved' OR submitted_by=?)",
      dest,lat,lng,...(food?[userId]:[category,userId]));
    const match = neighbors.find(p=>normalizeAdminText(p.name)===normalizeAdminText(name) &&
      S.meters([lat,lng],[p.lat,p.lng])<=1);
    if (match) {
      if (!match.is_active || ['closed','temp_closed'].includes(match.open_status))
        invalid('place','Địa điểm này hiện không hoạt động.');
      return {placeId:match.id,created:false,moderationStatus:match.moderation_status || 'approved'};
    }
    const id = (food?'venue':'poi')+':'+dest+':user:'+randomUUID();
    let image = null;
    if (input.image) {
      const filename = typeof input.image==='string' && /^\/uploads\/([\w.-]+)$/i.exec(input.image)?.[1];
      if (!filename || !await db.get('SELECT 1 FROM uploaded_images WHERE filename=? AND user_id=?',filename,userId))
        invalid('image','Chỉ sử dụng ảnh bạn đã tải lên cho địa điểm này.');
      image = '/uploads/'+filename;
    }
    if (food) {
      await db.run(`INSERT INTO dining_venues
        (venue_id,name,destination_id,address,lat,lng,coord_status,source_name,open_status,meal_slots_json,image_url,moderation_status,submitted_by)
        VALUES (?,?,?,?,?,?,'verified','Người dùng Travel Trip','unknown','[]',?,'pending',?)`,id,name,dest,address,lat,lng,image,userId);
    } else {
      await db.run(`INSERT INTO candidate_places
        (place_id,name,destination_id,destination_name,category,entity_type,address,lat,lng,
         tourism_types_json,image_url,image_verified,coord_status,coord_source,source_name,record_origin,rating,opening_hours,best_time,moderation_status,submitted_by)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'verified','user','Người dùng Travel Trip','planner',0,NULL,NULL,'pending',?)`,
        id,name,dest,unit.name,category,visit?'attraction':'accommodation',address,lat,lng,
        JSON.stringify(visit?[tourismType]:[]),image,image?1:0,userId);
    }
    const path = '/destination-detail.html?id='+dest;
    const linkUrl = food ? path+'&food='+encodeURIComponent(id)+'#sec-cuisine' :
      visit ? path+'&placeId='+encodeURIComponent(id)+'#tab-attractions' : path+'&stay='+encodeURIComponent(id);
    const typeLabel = food ? 'Ăn uống' : visit ? 'Tham quan' : 'Lưu trú';
    await notifyAdmins(db,'destinations.manage',userId,'planner_place',
      `${name} (${typeLabel}) đã được thêm vào ${unit.name} · Chờ phê duyệt.`,
      {targetType:'destination',targetId:dest,linkUrl,dedupePrefix:'planner_place:'+id});
    return {placeId:id,created:true,moderationStatus:'pending'};
  })();
  invalidateSearchIndex(db);
  return result;
}

module.exports = {contribute};
