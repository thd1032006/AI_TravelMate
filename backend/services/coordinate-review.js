'use strict';

const access = require('../../public/js/planner-access');

// These specific imported pins are outside the province and conflict with the
// tourism authority. Do not silently substitute a complex's entrance for a POI.
// A newly reviewed point is unaffected. See scripts/travel-data/audit.py.
const disputed = [
  [8, 21.90088, 106.4649], // https://mythainguyen.vn/vi/honuicoc
  [3, 21.3298, 105.11764]  // https://mytuyenquang.vn/vi/thangcanhdongtien
];

function disputedPoint(destinationId, lat, lng, name = '') {
  // The former compound listing included Lotte Center. This point still refers to Liễu Giai.
  if (Number(destinationId) === 1 && Number(lat) === 21.0319 && Number(lng) === 105.8124 &&
      /Thiên đường Bảo Sơn/i.test(name)) return true;
  // Only the small island is disputed, preserve the main island's reference point.
  if (Number(destinationId) === 22 && Number(lat) === 15.38091 && Number(lng) === 109.117459 &&
      /Đảo Bé.*Lý Sơn/i.test(name)) return true;
  return disputed.some(([id,y,x]) => Number(destinationId) === id
    && Math.abs(lat-y) < 0.000001 && Math.abs(lng-x) < 0.000001);
}

function publicPoint(row) {
  if (row.place_id === 'poi:1:att26:to-hop-vui-choi-giai-tri-hien-dai' &&
      /Thiên đường Bảo Sơn/i.test(row.name) && /Liễu Giai/i.test(row.specific_address || row.address)) {
    row = {...row, address:'Xã An Khánh, Huyện Hoài Đức, Thành phố Hà Nội', specific_address:null, address_verified:0};
  }
  return disputedPoint(row.destination_id, row.lat, row.lng, row.name)
    ? {...row,lat:null,lng:null,coord_status:'pending_verification'} : row;
}

// Carry catalogue evidence through search and itinerary generation. Only an
// explicitly verified entry may later be used as a routing destination.
function routingMetadata(place) {
  let accessPoint = place.accessPoint ?? place.access_point;
  if (typeof accessPoint === 'string') {
    try { accessPoint = JSON.parse(accessPoint); } catch { accessPoint = null; }
  }
  const ferry = [place.ferryRequired,place.ferry_required].some(v => [true,1,'1'].includes(v));
  const entries = access.lookup(place);
  return {
    coord_status: place.coord_status ?? place.coordStatus,
    accessPoint: accessPoint && typeof accessPoint === 'object' ? accessPoint : null,
    accessPointIds: entries.map(e=>e.id),
    accessUnknown: entries.length > 0 || [place.accessUnknown,place.access_unknown].some(v=>[true,1,'1'].includes(v)),
    ferryRequired: ferry, ferry_required: ferry
  };
}

module.exports = {disputedPoint,publicPoint,routingMetadata};
