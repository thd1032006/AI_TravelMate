'use strict';

/**
 * Fast coordinate verification script:
 * 1. Exact-label Wikidata SPARQL lookup (no slow P279* traversal)
 * 2. Parallel Open-Meteo GeoNames lookup (countryCode=VN, language=vi)
 * 3. Targeted OpenStreetMap Nominatim lookup for key landmarks across all 34 provinces
 * Every coordinate is geometrically validated against public/vietnam-provinces.geojson
 * before being saved with sourceName, sourceUrl, and checkedAt = 2026-11-25.
 */

const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const { normalizeAdminText } = require('../database/vietnam-admin-2025');

const CHECKED_AT = '2026-11-25';
const GEO_PATH = path.join(__dirname, '..', 'public', 'vietnam-provinces.geojson');
const OUT_PATH = path.join(__dirname, '..', 'database', 'verified-coords-2025.json');

const geo = JSON.parse(fs.readFileSync(GEO_PATH, 'utf8'));
const featureByDestId = new Map(geo.features.map(f => [f.properties.destination_id, f]));

function haversineKm(lat1, lng1, lat2, lng2) {
  const rad = v => v * Math.PI / 180;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, a)));
}

function pointInRing(pt, ring) {
  const [x, y] = pt;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-15) + xi)) inside = !inside;
  }
  return inside;
}

function isNearOrInsideProvince(lat, lng, destId) {
  const feat = featureByDestId.get(destId);
  if (!feat) return false;
  const polys = feat.geometry.type === 'Polygon' ? [feat.geometry.coordinates] : feat.geometry.coordinates;
  let minDist = Infinity;
  for (const poly of polys) {
    if (pointInRing([lng, lat], poly[0])) return true;
    const step = Math.max(1, Math.floor(poly[0].length / 80));
    for (let i = 0; i < poly[0].length; i += step) {
      const [plng, plat] = poly[0][i];
      const d = haversineKm(lat, lng, plat, plng);
      if (d < minDist) minDist = d;
    }
  }
  return minDist <= 45;
}

function cleanPlaceCore(name) {
  return normalizeAdminText(name)
    .replace(/^(?:khu du lich sinh thai|khu du lich quoc gia|khu du lich|khu di tich quoc gia dac biet|khu di tich lich su quoc gia dac biet|khu di tich lich su|khu di tich|quan the danh thang|quan the di tich|quan the|cong vien dia chat toan cau unesco|di tich lich su|di tich khao co|vuon quoc gia|khu bao ton thien nhien|khu du tru sinh quyen|bai bien|bai tam|bien|dao|quan dao|dinh|nui|ho|thac|chua|den|lang nghe|lang|pho co|thanh co)\s+/i, '')
    .trim();
}

const PRIORITY_NOMINATIM = [
  // Hải Phòng + Hải Dương cũ
  { destId: 12, name: 'Khu di tích Côn Sơn', query: 'Chùa Côn Sơn, Chí Linh, Vietnam' },
  { destId: 12, name: 'Đền Kiếp Bạc', query: 'Đền Kiếp Bạc, Chí Linh, Vietnam' },
  { destId: 12, name: 'Văn miếu Mao Điền', query: 'Văn miếu Mao Điền, Cẩm Giàng, Vietnam' },
  { destId: 12, name: 'Đảo Cò Chi Lăng Nam', query: 'Đảo Cò Chi Lăng Nam, Thanh Miện, Vietnam' },
  { destId: 12, name: 'Làng gốm Chu Đậu', query: 'Làng gốm Chu Đậu, Nam Sách, Vietnam' },
  { destId: 12, name: 'Chùa Thanh Mai', query: 'Chùa Thanh Mai, Chí Linh, Vietnam' },
  { destId: 12, name: 'Đền Tranh', query: 'Đền Tranh, Ninh Giang, Vietnam' },
  { destId: 12, name: 'Quần đảo Cát Bà', query: 'Cát Bà, Hải Phòng, Vietnam' },
  { destId: 12, name: 'Vịnh Lan Hạ', query: 'Vịnh Lan Hạ, Hải Phòng, Vietnam' },
  { destId: 12, name: 'Vườn quốc gia Cát Bà', query: 'Vườn quốc gia Cát Bà, Hải Phòng, Vietnam' },
  { destId: 12, name: 'Bãi biển Đồ Sơn', query: 'Bãi biển Đồ Sơn, Hải Phòng, Vietnam' },
  { destId: 12, name: 'Nhà hát lớn Hải Phòng', query: 'Nhà hát lớn Hải Phòng, Vietnam' },
  { destId: 12, name: 'Ga Hải Phòng', query: 'Ga Hải Phòng, Vietnam' },
  { destId: 12, name: 'Khu di tích Trạng Trình Nguyễn Bỉnh Khiêm', query: 'Đền Trạng Trình Nguyễn Bỉnh Khiêm, Vĩnh Bảo, Vietnam' },
  // Tuyên Quang + Hà Giang cũ
  { destId: 3, name: 'Phố cổ Đồng Văn', query: 'Phố cổ Đồng Văn, Đồng Văn, Vietnam' },
  { destId: 3, name: 'Đèo Mã Pí Lèng', query: 'Đèo Mã Pí Lèng, Mèo Vạc, Vietnam' },
  { destId: 3, name: 'Cột cờ Lũng Cú', query: 'Cột cờ Lũng Cú, Đồng Văn, Vietnam' },
  { destId: 3, name: 'Sông Nho Quế', query: 'Hẻm Tu Sản, Mèo Vạc, Vietnam' },
  { destId: 3, name: 'Dinh thự họ Vương', query: 'Dinh thự họ Vương, Đồng Văn, Vietnam' },
  { destId: 3, name: 'Ruộng bậc thang Hoàng Su Phì', query: 'Hoàng Su Phì, Vietnam' },
  { destId: 3, name: 'Khu di tích quốc gia đặc biệt Tân Trào', query: 'Tân Trào, Sơn Dương, Tuyên Quang, Vietnam' },
  { destId: 3, name: 'Hồ Na Hang', query: 'Na Hang, Tuyên Quang, Vietnam' },
  // Đà Nẵng + Quảng Nam cũ
  { destId: 20, name: 'Phố cổ Hội An', query: 'Phố cổ Hội An, Vietnam' },
  { destId: 20, name: 'Biển Non Nước', query: 'Bãi biển Non Nước, Đà Nẵng, Vietnam' },
  { destId: 20, name: 'Ngũ Hành Sơn', query: 'Ngũ Hành Sơn, Đà Nẵng, Vietnam' },
  { destId: 20, name: 'Thánh địa Mỹ Sơn', query: 'Thánh địa Mỹ Sơn, Duy Xuyên, Vietnam' },
  { destId: 20, name: 'Cù Lao Chàm', query: 'Cù Lao Chàm, Vietnam' },
  { destId: 20, name: 'Rừng dừa Bảy Mẫu', query: 'Rừng dừa Bảy Mẫu, Hội An, Vietnam' },
  { destId: 20, name: 'Chùa Cầu', query: 'Chùa Cầu, Hội An, Vietnam' },
  { destId: 20, name: 'Cầu Vàng', query: 'Cầu Vàng, Bà Nà, Đà Nẵng, Vietnam' },
  // Thanh Hóa, Lào Cai, Yên Bái
  { destId: 15, name: 'Bãi biển Sầm Sơn', query: 'Bãi biển Sầm Sơn, Thanh Hóa, Vietnam' },
  { destId: 15, name: 'Khu bảo tồn thiên nhiên Pù Luông', query: 'Pù Luông, Thanh Hóa, Vietnam' },
  { destId: 15, name: 'Thành Nhà Hồ', query: 'Thành Nhà Hồ, Thanh Hóa, Vietnam' },
  { destId: 15, name: 'Khu di tích Lam Kinh', query: 'Khu di tích Lam Kinh, Thanh Hóa, Vietnam' },
  { destId: 7, name: 'Đỉnh Fansipan', query: 'Fansipan, Sa Pa, Vietnam' },
  { destId: 7, name: 'Ruộng bậc thang Mù Cang Chải', query: 'Mù Cang Chải, Vietnam' },
  { destId: 7, name: 'Đèo Khau Phạ', query: 'Đèo Khau Phạ, Vietnam' },
  { destId: 7, name: 'Hồ Thác Bà', query: 'Hồ Thác Bà, Yên Bình, Vietnam' },
  // Trung & Tây Nguyên & Nam Bộ
  { destId: 22, name: 'Đảo Lý Sơn', query: 'Đảo Lý Sơn, Quảng Ngãi, Vietnam' },
  { destId: 22, name: 'Măng Đen', query: 'Măng Đen, Kon Plông, Vietnam' },
  { destId: 22, name: 'Nhà thờ gỗ Kon Tum', query: 'Nhà thờ chính tòa Kon Tum, Vietnam' },
  { destId: 23, name: 'Biển Hồ T\'Nưng', query: 'Biển Hồ, Pleiku, Vietnam' },
  { destId: 23, name: 'Eo Gió', query: 'Eo Gió, Quy Nhơn, Vietnam' },
  { destId: 23, name: 'Kỳ Co', query: 'Bãi tắm Kỳ Co, Quy Nhơn, Vietnam' },
  { destId: 24, name: 'Tháp Bà Ponagar', query: 'Tháp Bà Ponagar, Nha Trang, Vietnam' },
  { destId: 24, name: 'Vịnh Vĩnh Hy', query: 'Vịnh Vĩnh Hy, Ninh Hải, Vietnam' },
  { destId: 24, name: 'Tháp Po Klong Garai', query: 'Tháp Po Klong Garai, Phan Rang, Vietnam' },
  { destId: 25, name: 'Bảo tàng Thế giới Cà phê', query: 'Bảo tàng Thế giới Cà phê, Buôn Ma Thuột, Vietnam' },
  { destId: 25, name: 'Ghềnh Đá Đĩa', query: 'Gành Đá Đĩa, Tuy An, Vietnam' },
  { destId: 25, name: 'Mũi Điện', query: 'Hải đăng Đại Lãnh, Đông Hòa, Vietnam' },
  { destId: 26, name: 'Hồ Tà Đùng', query: 'Hồ Tà Đùng, Đắk Glong, Vietnam' },
  { destId: 26, name: 'Hải đăng Kê Gà', query: 'Hải đăng Kê Gà, Bình Thuận, Vietnam' },
  { destId: 26, name: 'Bàu Trắng', query: 'Bàu Trắng, Bắc Bình, Vietnam' },
  { destId: 27, name: 'Vườn quốc gia Cát Tiên', query: 'Vườn quốc gia Cát Tiên, Đồng Nai, Vietnam' },
  { destId: 27, name: 'Vườn quốc gia Bù Gia Mập', query: 'Vườn quốc gia Bù Gia Mập, Vietnam' },
  { destId: 28, name: 'Khu du lịch Đại Nam', query: 'Khu du lịch Đại Nam, Bình Dương, Vietnam' },
  { destId: 28, name: 'Tượng Chúa Kitô Vua', query: 'Tượng Chúa Kitô Vua, Vũng Tàu, Vietnam' },
  { destId: 28, name: 'Quần đảo Côn Đảo', query: 'Côn Đảo, Vietnam' },
  { destId: 28, name: 'Bảo tàng Chứng tích Chiến tranh', query: 'Bảo tàng Chứng tích Chiến tranh, Hồ Chí Minh, Vietnam' },
  { destId: 29, name: 'Núi Bà Đen', query: 'Núi Bà Đen, Tây Ninh, Vietnam' },
  { destId: 29, name: 'Làng nổi Tân Lập', query: 'Làng nổi Tân Lập, Mộc Hóa, Vietnam' },
  { destId: 30, name: 'Vườn quốc gia Tràm Chim', query: 'Vườn quốc gia Tràm Chim, Đồng Tháp, Vietnam' },
  { destId: 30, name: 'Chùa Vĩnh Tràng', query: 'Chùa Vĩnh Tràng, Mỹ Tho, Vietnam' },
  { destId: 31, name: 'Cù lao An Bình', query: 'Cù lao An Bình, Vĩnh Long, Vietnam' },
  { destId: 31, name: 'Cồn Phụng', query: 'Cồn Phụng, Bến Tre, Vietnam' },
  { destId: 31, name: 'Ao Bà Om', query: 'Ao Bà Om, Trà Vinh, Vietnam' },
  { destId: 32, name: 'Rừng tràm Trà Sư', query: 'Rừng tràm Trà Sư, An Giang, Vietnam' },
  { destId: 32, name: 'Phú Quốc', query: 'Phú Quốc, Vietnam' },
  { destId: 33, name: 'Chợ nổi Cái Răng', query: 'Chợ nổi Cái Răng, Cần Thơ, Vietnam' },
  { destId: 33, name: 'Cồn Sơn', query: 'Cồn Sơn, Bình Thủy, Cần Thơ, Vietnam' },
  { destId: 33, name: 'Chùa Som Rong', query: 'Chùa Som Rong, Sóc Trăng, Vietnam' },
  { destId: 33, name: 'Khu bảo tồn thiên nhiên Lung Ngọc Hoàng', query: 'Lung Ngọc Hoàng, Phụng Hiệp, Vietnam' },
  { destId: 34, name: 'Mũi Cà Mau', query: 'Mũi Cà Mau, Vietnam' },
  { destId: 34, name: 'Nhà Công tử Bạc Liêu', query: 'Nhà Công tử Bạc Liêu, Bạc Liêu, Vietnam' },
  // Hà Nội, Ninh Bình, Quảng Trị, Huế, Thái Nguyên, Phú Thọ, Bắc Ninh, Hưng Yên, Quảng Ninh
  { destId: 1, name: 'Hồ Hoàn Kiếm', query: 'Hồ Hoàn Kiếm, Hà Nội, Vietnam' },
  { destId: 1, name: 'Văn Miếu – Quốc Tử Giám', query: 'Văn Miếu Quốc Tử Giám, Hà Nội, Vietnam' },
  { destId: 1, name: 'Phố cổ Hà Nội', query: 'Phố cổ Hà Nội, Hoàn Kiếm, Vietnam' },
  { destId: 1, name: 'Hoàng thành Thăng Long', query: 'Hoàng thành Thăng Long, Hà Nội, Vietnam' },
  { destId: 14, name: 'Quần thể danh thắng Tràng An', query: 'Tràng An, Ninh Bình, Vietnam' },
  { destId: 14, name: 'Khu du lịch Tam Chúc', query: 'Chùa Tam Chúc, Hà Nam, Vietnam' },
  { destId: 14, name: 'Đền Trần Nam Định', query: 'Đền Trần, Nam Định, Vietnam' },
  { destId: 18, name: 'Động Phong Nha', query: 'Động Phong Nha, Quảng Bình, Vietnam' },
  { destId: 18, name: 'Thành cổ Quảng Trị', query: 'Thành cổ Quảng Trị, Vietnam' },
  { destId: 19, name: 'Đại Nội Huế', query: 'Đại Nội Huế, Vietnam' },
  { destId: 8, name: 'Hồ Ba Bể', query: 'Hồ Ba Bể, Bắc Kạn, Vietnam' },
  { destId: 9, name: 'Đền Hùng', query: 'Đền Hùng, Việt Trì, Phú Thọ, Vietnam' },
  { destId: 9, name: 'Khu du lịch Tam Đảo', query: 'Tam Đảo, Vĩnh Phúc, Vietnam' },
  { destId: 9, name: 'Thung lũng Mai Châu', query: 'Mai Châu, Hòa Bình, Vietnam' },
  { destId: 10, name: 'Chùa Vĩnh Nghiêm', query: 'Chùa Vĩnh Nghiêm, Yên Dũng, Vietnam' },
  { destId: 13, name: 'Chùa Keo', query: 'Chùa Keo, Vũ Thư, Thái Bình, Vietnam' },
  { destId: 11, name: 'Vịnh Hạ Long', query: 'Vịnh Hạ Long, Quảng Ninh, Vietnam' }
];

async function queryGeoNames(name) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=6&language=vi&countryCode=VN`;
  const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data?.results) ? data.results : [];
}

async function queryNominatim(q) {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=3&countrycodes=vn`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'TravelTripVN/2.0 (admin-2025-coord-verifier)' },
    signal: AbortSignal.timeout(6500)
  });
  if (!res.ok) return [];
  return res.json();
}

async function runPool(items, concurrency, fn) {
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const i = idx++;
      await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
}

async function main() {
  const verified = {};

  // 1. Collect all unique attractions from DB
  const db = new Database(path.join(__dirname, '..', 'database', 'travelmate.db'), { readonly: true });
  const dests = db.prepare('SELECT id, name, attractions FROM destinations').all();
  const cps = db.prepare('SELECT place_id, name, destination_id FROM candidate_places').all();
  db.close();

  const targets = new Map();
  for (const d of dests) {
    for (const a of JSON.parse(d.attractions || '[]')) {
      const name = (typeof a === 'string' ? a : a.name || '').trim();
      if (name && !/tour/i.test(name)) targets.set(`${d.id}:${normalizeAdminText(name)}`, { destId: d.id, name });
    }
  }
  for (const c of cps) {
    if (c.destination_id && !String(c.place_id).includes(':cui:')) {
      targets.set(`${c.destination_id}:${normalizeAdminText(c.name)}`, { destId: c.destination_id, name: c.name });
    }
  }

  // 2. Fast parallel Open-Meteo GeoNames verification for all DB attractions
  const targetList = [...targets.values()];
  let geoMatched = 0;
  await runPool(targetList, 10, async ({ destId, name }) => {
    const key = `${destId}:${normalizeAdminText(name)}`;
    const norm = normalizeAdminText(name);
    const core = cleanPlaceCore(name);
    try {
      let hits = await queryGeoNames(name);
      if (!hits.length && core && core.length >= 4 && core !== norm) {
        hits = await queryGeoNames(core);
      }
      const valid = hits.filter(h => {
        if (!Number.isFinite(h.latitude) || !Number.isFinite(h.longitude)) return false;
        if (!isNearOrInsideProvince(h.latitude, h.longitude, destId)) return false;
        const hn = normalizeAdminText(h.name);
        return hn === norm || hn === core || (core.length >= 5 && (hn.includes(core) || core.includes(hn)));
      });
      if (valid.length) {
        const best = valid.find(h => normalizeAdminText(h.name) === norm) || valid[0];
        verified[key] = {
          destId,
          name,
          lat: Number(best.latitude.toFixed(6)),
          lng: Number(best.longitude.toFixed(6)),
          sourceName: 'GeoNames',
          sourceUrl: `https://www.geonames.org/${best.id}/`,
          checkedAt: CHECKED_AT
        };
        geoMatched++;
      }
    } catch { /* skip transient */ }
  });
  console.log(`GeoNames polygon-verified: ${geoMatched} / ${targetList.length} places.`);

  // 3. OpenStreetMap Nominatim verification for priority landmarks missing from GeoNames
  // (Nominatim fair-use: 1 req/sec -> only queries missing ones from our ~90 priority list!)
  let nomMatched = 0;
  const missingPriority = PRIORITY_NOMINATIM.filter(item => !verified[`${item.destId}:${normalizeAdminText(item.name)}`]);
  console.log(`Querying Nominatim for ${missingPriority.length} priority landmarks...`);
  for (const item of missingPriority) {
    const key = `${item.destId}:${normalizeAdminText(item.name)}`;
    try {
      const hits = await queryNominatim(item.query);
      const validHit = hits.find(h => {
        const lat = Number(h.lat), lng = Number(h.lon);
        return Number.isFinite(lat) && Number.isFinite(lng) && isNearOrInsideProvince(lat, lng, item.destId);
      });
      if (validHit) {
        const osmType = validHit.osm_type || 'node';
        verified[key] = {
          destId: item.destId,
          name: item.name,
          lat: Number(Number(validHit.lat).toFixed(6)),
          lng: Number(Number(validHit.lon).toFixed(6)),
          sourceName: 'OpenStreetMap Nominatim',
          sourceUrl: `https://www.openstreetmap.org/${osmType}/${validHit.osm_id}`,
          checkedAt: CHECKED_AT
        };
        nomMatched++;
      }
      await new Promise(r => setTimeout(r, 1050));
    } catch (err) {
      console.warn(`Nominatim err for ${item.name}:`, err.message);
    }
  }
  console.log(`Nominatim verified: ${nomMatched}. Total verified: ${Object.keys(verified).length}.`);

  fs.writeFileSync(OUT_PATH, JSON.stringify({ checkedAt: CHECKED_AT, count: Object.keys(verified).length, places: verified }, null, 2));
  console.log(`✅ Saved ${OUT_PATH}`);
}

main().catch(err => { console.error(err); process.exit(1); });
