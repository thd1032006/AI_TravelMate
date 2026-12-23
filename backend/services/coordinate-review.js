'use strict';

// These specific imported pins are outside the province and conflict with the
// tourism authority. Do not silently substitute a complex's entrance for a POI.
// A newly reviewed point is unaffected. See scripts/travel-data/audit.py.
const disputed = [
  [8, 21.90088, 106.4649], // https://mythainguyen.vn/vi/honuicoc
  [3, 21.3298, 105.11764]  // https://mytuyenquang.vn/vi/thangcanhdongtien
];

function disputedPoint(destinationId, lat, lng, name = '') {
  // Only the small island is disputed, preserve the main island's reference point.
  if (Number(destinationId) === 22 && Number(lat) === 15.38091 && Number(lng) === 109.117459 &&
      /Đảo Bé.*Lý Sơn/i.test(name)) return true;
  return disputed.some(([id,y,x]) => Number(destinationId) === id
    && Math.abs(lat-y) < 0.000001 && Math.abs(lng-x) < 0.000001);
}

function publicPoint(row) {
  return disputedPoint(row.destination_id, row.lat, row.lng, row.name)
    ? {...row,lat:null,lng:null,coord_status:'pending_verification'} : row;
}

module.exports = {disputedPoint,publicPoint};
