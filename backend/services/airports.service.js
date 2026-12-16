'use strict';
/**
 * backend/services/airports.service.js
 * Authoritative catalog of all 22 active civil airports in Vietnam (IATA, province under 34-unit 2025 structure,
 * verified coordinates, service radius, and airport-to-center transfer estimates).
 * Automatically resolves direct airports or nearest airport by coordinates when a province has no airport.
 */

const { ADMIN_UNITS_34, normalizeAdminText, stripAdminPrefix } = require('../../database/vietnam-admin-2025');

const VIETNAM_AIRPORTS_22 = Object.freeze([
  // International Airports (10)
  { iata: 'HAN', name: 'Sân bay Quốc tế Nội Bài', province: 'Hà Nội', aliases: ['ha noi', 'noi bai'], type: 'international', lat: 21.2212, lng: 105.8072, serviceRadiusKm: 120, centerTransferMin: 45 },
  { iata: 'SGN', name: 'Sân bay Quốc tế Tân Sơn Nhất', province: 'Hồ Chí Minh', aliases: ['ho chi minh', 'tp ho chi minh', 'sai gon', 'tan son nhat'], type: 'international', lat: 10.8188, lng: 106.6519, serviceRadiusKm: 120, centerTransferMin: 40 },
  { iata: 'DAD', name: 'Sân bay Quốc tế Đà Nẵng', province: 'Đà Nẵng', aliases: ['da nang', 'quang nam'], type: 'international', lat: 16.0439, lng: 108.1994, serviceRadiusKm: 90, centerTransferMin: 20 },
  { iata: 'CXR', name: 'Sân bay Quốc tế Cam Ranh', province: 'Khánh Hòa', aliases: ['khanh hoa', 'nha trang', 'cam ranh', 'ninh thuan'], type: 'international', lat: 11.9982, lng: 109.2194, serviceRadiusKm: 100, centerTransferMin: 45 },
  { iata: 'PQC', name: 'Sân bay Quốc tế Phú Quốc', province: 'An Giang', aliases: ['phu quoc', 'kien giang', 'an giang'], type: 'international', lat: 10.1698, lng: 103.9931, serviceRadiusKm: 60, centerTransferMin: 25, isIsland: true },
  { iata: 'HUI', name: 'Sân bay Quốc tế Phú Bài', province: 'Huế', aliases: ['hue', 'thua thien hue', 'phu bai'], type: 'international', lat: 16.4015, lng: 107.7026, serviceRadiusKm: 80, centerTransferMin: 30 },
  { iata: 'HPH', name: 'Sân bay Quốc tế Cát Bi', province: 'Hải Phòng', aliases: ['hai phong', 'cat bi', 'hai duong'], type: 'international', lat: 20.8194, lng: 106.7250, serviceRadiusKm: 80, centerTransferMin: 25 },
  { iata: 'VCA', name: 'Sân bay Quốc tế Cần Thơ', province: 'Cần Thơ', aliases: ['can tho', 'hau giang', 'soc trang', 'tra noc'], type: 'international', lat: 10.0851, lng: 105.7119, serviceRadiusKm: 100, centerTransferMin: 25 },
  { iata: 'VDO', name: 'Sân bay Quốc tế Vân Đồn', province: 'Quảng Ninh', aliases: ['quang ninh', 'ha long', 'van don'], type: 'international', lat: 21.1178, lng: 107.4142, serviceRadiusKm: 90, centerTransferMin: 55 },
  { iata: 'VII', name: 'Sân bay Quốc tế Vinh', province: 'Nghệ An', aliases: ['nghe an', 'vinh'], type: 'international', lat: 18.7376, lng: 105.6708, serviceRadiusKm: 100, centerTransferMin: 20 },

  // Domestic Airports (12)
  { iata: 'DLI', name: 'Sân bay Liên Khương', province: 'Lâm Đồng', aliases: ['lam dong', 'da lat', 'lien khuong', 'dak nong', 'binh thuan'], type: 'domestic', lat: 11.7500, lng: 108.3736, serviceRadiusKm: 110, centerTransferMin: 40 },
  { iata: 'THD', name: 'Sân bay Thọ Xuân', province: 'Thanh Hóa', aliases: ['thanh hoa', 'tho xuan', 'sao vang'], type: 'domestic', lat: 19.9017, lng: 105.4678, serviceRadiusKm: 90, centerTransferMin: 45 },
  { iata: 'VDH', name: 'Sân bay Đồng Hới', province: 'Quảng Trị', aliases: ['quang tri', 'quang binh', 'dong hoi'], type: 'domestic', lat: 17.5150, lng: 106.5906, serviceRadiusKm: 100, centerTransferMin: 20 },
  { iata: 'VCL', name: 'Sân bay Chu Lai', province: 'Đà Nẵng', aliases: ['chu lai', 'quang ngai', 'tam ky'], type: 'domestic', lat: 15.4061, lng: 108.7056, serviceRadiusKm: 80, centerTransferMin: 45 },
  { iata: 'UIH', name: 'Sân bay Phù Cát', province: 'Gia Lai', aliases: ['binh dinh', 'quy nhon', 'phu cat', 'gia lai'], type: 'domestic', lat: 13.9550, lng: 109.0422, serviceRadiusKm: 90, centerTransferMin: 40 },
  { iata: 'PXU', name: 'Sân bay Pleiku', province: 'Gia Lai', aliases: ['gia lai', 'pleiku', 'kon tum'], type: 'domestic', lat: 14.0045, lng: 108.0172, serviceRadiusKm: 100, centerTransferMin: 20 },
  { iata: 'TBB', name: 'Sân bay Tuy Hòa', province: 'Đắk Lắk', aliases: ['phu yen', 'tuy hoa'], type: 'domestic', lat: 13.0496, lng: 109.3337, serviceRadiusKm: 80, centerTransferMin: 20 },
  { iata: 'BMV', name: 'Sân bay Buôn Ma Thuột', province: 'Đắk Lắk', aliases: ['dak lak', 'buon ma thuot'], type: 'domestic', lat: 12.6683, lng: 108.1203, serviceRadiusKm: 100, centerTransferMin: 20 },
  { iata: 'DIN', name: 'Sân bay Điện Biên Phủ', province: 'Điện Biên', aliases: ['dien bien', 'dien bien phu'], type: 'domestic', lat: 21.3975, lng: 103.0078, serviceRadiusKm: 120, centerTransferMin: 15 },
  { iata: 'VKG', name: 'Sân bay Rạch Giá', province: 'An Giang', aliases: ['rach gia', 'kien giang', 'an giang'], type: 'domestic', lat: 9.9597, lng: 105.1336, serviceRadiusKm: 80, centerTransferMin: 20 },
  { iata: 'CAH', name: 'Sân bay Cà Mau', province: 'Cà Mau', aliases: ['ca mau', 'bac lieu'], type: 'domestic', lat: 9.1756, lng: 105.1794, serviceRadiusKm: 90, centerTransferMin: 15 },
  { iata: 'VCS', name: 'Sân bay Côn Đảo', province: 'Hồ Chí Minh', aliases: ['con dao', 'ba ria vung tau'], type: 'domestic', lat: 8.7318, lng: 106.6289, serviceRadiusKm: 40, centerTransferMin: 20, isIsland: true }
]);

function haversineKm(a, b) {
  if (!a || !b) return null;
  const lat1 = Number(a.lat ?? a.latitude);
  const lng1 = Number(a.lng ?? a.longitude);
  const lat2 = Number(b.lat ?? b.latitude);
  const lng2 = Number(b.lng ?? b.longitude);
  if (![lat1, lng1, lat2, lng2].every(Number.isFinite)) return null;
  const R = 6371;
  const toRad = d => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(x)));
}

const PROVINCE_COORDS_34 = Object.freeze({
  'ha noi': { lat: 21.0285, lng: 105.8542 },
  'cao bang': { lat: 22.6666, lng: 106.2625 },
  'tuyen quang': { lat: 21.8236, lng: 105.2180 },
  'dien bien': { lat: 21.3860, lng: 103.0233 },
  'lai chau': { lat: 22.3964, lng: 103.4684 },
  'son la': { lat: 21.3276, lng: 103.9148 },
  'lao cai': { lat: 22.4856, lng: 103.9707 },
  'thai nguyen': { lat: 21.5942, lng: 105.8482 },
  'phu tho': { lat: 21.3995, lng: 105.2280 },
  'bac ninh': { lat: 21.1861, lng: 106.0763 },
  'quang ninh': { lat: 20.9505, lng: 107.0734 },
  'hai phong': { lat: 20.8449, lng: 106.6881 },
  'hung yen': { lat: 20.6565, lng: 106.0514 },
  'ninh binh': { lat: 20.2506, lng: 105.9745 },
  'thanh hoa': { lat: 19.8078, lng: 105.7766 },
  'nghe an': { lat: 18.6796, lng: 105.6813 },
  'ha tinh': { lat: 18.3559, lng: 105.9059 },
  'quang tri': { lat: 16.7500, lng: 107.1855 },
  'hue': { lat: 16.4637, lng: 107.5909 },
  'da nang': { lat: 16.0544, lng: 108.2022 },
  'lang son': { lat: 21.8537, lng: 106.7615 },
  'quang ngai': { lat: 15.1205, lng: 108.7923 },
  'gia lai': { lat: 13.9833, lng: 108.0000 },
  'khanh hoa': { lat: 12.2388, lng: 109.1967 },
  'dak lak': { lat: 12.6667, lng: 108.0500 },
  'lam dong': { lat: 11.9404, lng: 108.4583 },
  'dong nai': { lat: 10.9574, lng: 106.8427 },
  'ho chi minh': { lat: 10.7769, lng: 106.7009 },
  'tay ninh': { lat: 11.3103, lng: 106.0984 },
  'dong thap': { lat: 10.4938, lng: 105.6882 },
  'vinh long': { lat: 10.2537, lng: 105.9722 },
  'an giang': { lat: 10.5216, lng: 105.1259 },
  'can tho': { lat: 10.0452, lng: 105.7469 },
  'ca mau': { lat: 9.1768, lng: 105.1524 }
});

function resolveProvinceCoord(provinceName = '', fallbackCoord = null) {
  if (fallbackCoord && Number.isFinite(Number(fallbackCoord.lat ?? fallbackCoord.latitude)) && Number.isFinite(Number(fallbackCoord.lng ?? fallbackCoord.longitude))) {
    return { lat: Number(fallbackCoord.lat ?? fallbackCoord.latitude), lng: Number(fallbackCoord.lng ?? fallbackCoord.longitude) };
  }
  const key = stripAdminPrefix(provinceName);
  if (!key) return null;
  if (PROVINCE_COORDS_34[key]) return PROVINCE_COORDS_34[key];
  const unit = ADMIN_UNITS_34.find(u =>
    stripAdminPrefix(u.name) === key ||
    stripAdminPrefix(u.officialName) === key ||
    (Array.isArray(u.formerProvinces) && u.formerProvinces.some(fp => stripAdminPrefix(fp.name || fp) === key))
  );
  if (unit) {
    if (Number.isFinite(Number(unit.lat)) && Number.isFinite(Number(unit.lng))) {
      return { lat: Number(unit.lat), lng: Number(unit.lng) };
    }
    const uKey = stripAdminPrefix(unit.name);
    if (PROVINCE_COORDS_34[uKey]) return PROVINCE_COORDS_34[uKey];
  }
  return null;
}

function listAirports() {
  return VIETNAM_AIRPORTS_22.slice();
}

/**
 * Finds the best airport serving a province/location:
 * 1. Direct airport inside that province (preferring nearest non-island airport to `coord` when a merged province has 2 airports,
 *    unless the query explicitly names an island like Phú Quốc or Côn Đảo).
 * 2. Nearest mainland airport by Haversine coordinates when the province has NO airport of its own
 *    (e.g., Ninh Bình -> Thọ Xuân / Nội Bài; Đồng Nai -> Tân Sơn Nhất; Bắc Ninh -> Nội Bài; Cao Bằng -> Nội Bài).
 */
function findAirportForProvince(provinceName = '', provinceCoord = null) {
  const cleanName = String(provinceName || '').trim();
  const normRaw = normalizeAdminText(cleanName);
  const key = stripAdminPrefix(cleanName);
  const coord = resolveProvinceCoord(cleanName, provinceCoord);

  // Special explicit island mentions (Phú Quốc / Côn Đảo)
  if (/\bphu quoc\b/.test(normRaw)) {
    const pqc = VIETNAM_AIRPORTS_22.find(a => a.iata === 'PQC');
    return { airport: pqc, isDirect: true, distanceKm: 10, transferMinutes: pqc.centerTransferMin, note: `Bay trực tiếp qua ${pqc.name} (${pqc.iata})` };
  }
  if (/\bcon dao\b/.test(normRaw)) {
    const vcs = VIETNAM_AIRPORTS_22.find(a => a.iata === 'VCS');
    return { airport: vcs, isDirect: true, distanceKm: 12, transferMinutes: vcs.centerTransferMin, note: `Bay trực tiếp qua ${vcs.name} (${vcs.iata})` };
  }

  // 1. Direct province match (exclude island-only airports unless explicitly requested above)
  const directMatches = VIETNAM_AIRPORTS_22.filter(a => {
    if (a.isIsland) return false;
    const pKey = stripAdminPrefix(a.province);
    if (key && pKey === key) return true;
    if (key && a.aliases.some(al => al === key || al === normRaw)) return true;
    return false;
  });

  if (directMatches.length) {
    let best = directMatches[0];
    let bestDist = coord ? (haversineKm(coord, best) ?? 999) : 20;
    for (const cand of directMatches.slice(1)) {
      const d = coord ? (haversineKm(coord, cand) ?? 999) : 999;
      if (d < bestDist || (Math.abs(d - bestDist) < 15 && cand.type === 'international' && best.type !== 'international')) {
        best = cand;
        bestDist = d;
      }
    }
    const distKm = Math.round(bestDist * 10) / 10;
    const transferMinutes = distKm <= 35
      ? best.centerTransferMin
      : Math.min(180, Math.round(best.centerTransferMin + (distKm - 25) * 1.15));
    return {
      airport: best,
      isDirect: true,
      distanceKm: distKm,
      transferMinutes,
      note: `${best.name} (${best.iata}) — cách trung tâm ${cleanName || best.province} khoảng ${Math.round(distKm)} km (~${transferMinutes} phút di chuyển)`
    };
  }

  // 2. Province has NO airport -> find nearest mainland airport by coordinates
  if (!coord) return null;
  const mainland = VIETNAM_AIRPORTS_22.filter(a => !a.isIsland);
  let nearest = null;
  let nearestScore = Infinity;
  let nearestDist = Infinity;

  for (const cand of mainland) {
    const d = haversineKm(coord, cand);
    if (d == null) continue;
    // Slight preference (-18 km) for major international hubs (HAN, SGN, DAD, VCA, CXR) when distances are close
    // so e.g. Ninh Bình (~95 km to THD vs ~112 km to HAN) or Đồng Nai (~32 km to SGN) picks the most practical hub
    const hubBonus = cand.type === 'international' ? -18 : 0;
    const score = d + hubBonus;
    if (score < nearestScore) {
      nearestScore = score;
      nearest = cand;
      nearestDist = d;
    }
  }
  if (!nearest) return null;

  const distKm = Math.round(nearestDist * 10) / 10;
  // Road distance ~1.22x air, average 50 km/h + 15 min buffer
  const transferMinutes = Math.max(30, Math.min(240, Math.round(((distKm * 1.22) / 50) * 60 + 15)));
  return {
    airport: nearest,
    isDirect: false,
    distanceKm: distKm,
    transferMinutes,
    note: `${cleanName} chưa có sân bay dân dụng; sân bay gần nhất là ${nearest.name} (${nearest.iata}, ${nearest.province}) — cách khoảng ${Math.round(distKm)} km (~${transferMinutes} phút trung chuyển đường bộ)`
  };
}

/**
 * Plans a complete intercity flight leg between two provinces/cities including:
 * - Origin airport (or nearest airport + road transfer)
 * - Flight air distance & duration
 * - Destination airport (or nearest airport + road transfer to destination center)
 */
function planFlightLeg(fromName = '', toName = '', fromCoord = null, toCoord = null) {
  const dep = findAirportForProvince(fromName, fromCoord);
  const arr = findAirportForProvince(toName, toCoord);
  if (!dep || !arr) return null;
  if (dep.airport.iata === arr.airport.iata) {
    return {
      sameAirport: true,
      departure: dep,
      arrival: arr,
      note: `${fromName} và ${toName} dùng chung sân bay ${dep.airport.name} (${dep.airport.iata}) — nên di chuyển thẳng bằng đường bộ thay vì máy bay.`
    };
  }
  const flightKm = Math.round((haversineKm(dep.airport, arr.airport) ?? 600) * 10) / 10;
  const flightMinutes = Math.max(55, Math.round((flightKm / 720) * 60 + 30));
  const checkInMinutes = 75;
  const totalMinutes = Math.min(480, checkInMinutes + flightMinutes + dep.transferMinutes + arr.transferMinutes);

  const depLabel = dep.isDirect
    ? `${dep.airport.name} (${dep.airport.iata})`
    : `${dep.airport.name} (${dep.airport.iata}, gần ${fromName})`;
  const arrLabel = arr.isDirect
    ? `${arr.airport.name} (${arr.airport.iata})`
    : `${arr.airport.name} (${arr.airport.iata}, gần ${toName})`;

  const summary = `Bay từ ${depLabel} đến ${arrLabel}${arr.isDirect ? '' : `, sau đó trung chuyển về trung tâm ${toName}`}`;
  const detailParts = [
    `Chặng bay ${dep.airport.iata} → ${arr.airport.iata} (~${Math.round(flightKm)} km, thời gian bay ~${flightMinutes} phút)`,
    `làm thủ tục ~${checkInMinutes} phút`,
    dep.isDirect ? `ra sân bay ~${dep.transferMinutes} phút` : `trung chuyển ${fromName} → ${dep.airport.name} ~${dep.transferMinutes} phút`,
    arr.isDirect ? `về trung tâm ${toName} ~${arr.transferMinutes} phút` : `trung chuyển ${arr.airport.name} → ${toName} ~${arr.transferMinutes} phút`
  ];

  return {
    sameAirport: false,
    departure: dep,
    arrival: arr,
    flightKm,
    flightMinutes,
    checkInMinutes,
    totalMinutes,
    summary,
    note: `${summary} (${detailParts.join('; ')} · tổng ~${totalMinutes} phút).`
  };
}

module.exports = {
  VIETNAM_AIRPORTS_22,
  listAirports,
  findAirportForProvince,
  planFlightLeg
};
