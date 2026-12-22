'use strict';
/**
 * scripts/audit-fix-coords-34.js
 * Idempotent 34-province coordinate audit, correction, and backfill for:
 *  - SQLite `candidate_places`
 *  - `database/verified-coords-2025.json`
 *
 * Fixes GeoNames homonym errors (e.g., Kim Liên, Làng Sen, Đền Cuông, Sông Giăng,
 * Biển Nhật Lệ, VQG Xuân Sơn, Chùa Bổ Đà, Đền Tiên La, Hồ Na Hang, Pác Bó, Chùa Hương)
 * and backfills verified coordinates for key active POIs across major tourist provinces.
 */

const fs = require('node:fs');
const path = require('node:path');
const { getDb, close } = require('../database/db');

const VERIFIED_JSON_PATH = path.join(__dirname, '..', 'database', 'verified-coords-2025.json');

function norm(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function isValidVietnamCoord(lat, lng) {
  const nLat = Number(lat);
  const nLng = Number(lng);
  if (!Number.isFinite(nLat) || !Number.isFinite(nLng)) return false;
  if (Math.abs(nLat) < 1e-4 && Math.abs(nLng) < 1e-4) return false;
  return nLat >= 8.1 && nLat <= 23.55 && nLng >= 102.0 && nLng <= 110.1;
}

// Authoritative corrections & high-value missing POI backfills keyed by place_id
const VERIFIED_CORRECTIONS = {
  // ══ CORRECTIONS OF WRONG / GEONAMES-HOMONYM COORDS ═══════════════════════════════════
  // Nghệ An (destId 16)
  'poi:16:att:0': {
    destId: 16, name: 'Khu di tích Kim Liên',
    lat: 18.6742, lng: 105.5561,
    address: 'Xã Kim Liên, huyện Nam Đàn, tỉnh Nghệ An'
  },
  'poi:16:att:1': {
    destId: 16, name: 'Làng Sen',
    lat: 18.6742, lng: 105.5561,
    address: 'Làng Sen, xã Kim Liên, huyện Nam Đàn, tỉnh Nghệ An'
  },
  'poi:16:att:2': {
    destId: 16, name: 'Làng Hoàng Trù',
    lat: 18.6761, lng: 105.5681,
    address: 'Làng Hoàng Trù, xã Kim Liên, huyện Nam Đàn, tỉnh Nghệ An'
  },
  'poi:16:att:10': {
    destId: 16, name: 'Sông Giăng',
    lat: 18.9836, lng: 104.8556,
    address: 'Đập Phà Lài – Sông Giăng, xã Môn Sơn, huyện Con Cuông, tỉnh Nghệ An'
  },
  'poi:16:att:16': {
    destId: 16, name: 'Đền Cuông',
    lat: 18.9383, lng: 105.6122,
    address: 'Núi Mộ Dạ, xã Diễn An, huyện Diễn Châu, tỉnh Nghệ An'
  },
  // Nghệ An missing key POIs
  'poi:16:att:4': {
    destId: 16, name: 'Đảo Lan Châu',
    lat: 18.8178, lng: 105.7244,
    address: 'Phường Thu Thủy, thị xã Cửa Lò, tỉnh Nghệ An'
  },
  'poi:16:att:5': {
    destId: 16, name: 'Đảo Ngư',
    lat: 18.8031, lng: 105.7717,
    address: 'Ngoài khơi bãi biển Cửa Lò, thị xã Cửa Lò, tỉnh Nghệ An'
  },
  'poi:16:att:13': {
    destId: 16, name: 'Đồi hoa hướng dương Nghĩa Đàn',
    lat: 19.3392, lng: 105.4567,
    address: 'Nông trường 19/5, xã Nghĩa Sơn, huyện Nghĩa Đàn, tỉnh Nghệ An'
  },
  'poi:16:att:15': {
    destId: 16, name: 'Đền Ông Hoàng Mười',
    lat: 18.6347, lng: 105.6544,
    address: 'Làng Xuân Am, xã Hưng Thịnh, huyện Hưng Nguyên, tỉnh Nghệ An'
  },
  'poi:16:att:17': {
    destId: 16, name: 'Đền Cờn',
    lat: 19.2547, lng: 105.7364,
    address: 'Phường Quỳnh Phương, thị xã Hoàng Mai, tỉnh Nghệ An'
  },
  'poi:16:att26:to-hop-vui-choi-giai-tri-vinwonders-cua-hoi-va-c': {
    destId: 16, name: 'Tổ hợp vui chơi giải trí VinWonders Cửa Hội và Cáp treo vượt biển',
    lat: 18.7658, lng: 105.7478,
    address: 'Đường Bình Minh, phường Nghi Hải, thị xã Cửa Lò, tỉnh Nghệ An'
  },
  'poi:16:att26:khu-di-tich-quoc-gia-dac-biet-den-tho-vua-mai-ha': {
    destId: 16, name: 'Khu di tích Quốc gia đặc biệt Đền thờ Vua Mai Hắc Đế và Chùa Đại Tuệ',
    lat: 18.6989, lng: 105.5022,
    address: 'Thị trấn Nam Đàn, huyện Nam Đàn, tỉnh Nghệ An'
  },
  'poi:16:att26:bao-tang-xo-viet-nghe-tinh-va-khu-di-tich-moc-so': {
    destId: 16, name: 'Bảo tàng Xô Viết Nghệ Tĩnh và Khu di tích Mốc số 0 Đường Hồ Chí Minh',
    lat: 18.6725, lng: 105.6797,
    address: '10 Đào Tấn, phường Cửa Nam, TP. Vinh, tỉnh Nghệ An'
  },
  'poi:16:att26:den-qua-son-va-den-bach-ma': {
    destId: 16, name: 'Đền Quả Sơn và Đền Bạch Mã',
    lat: 18.9022, lng: 105.3081,
    address: 'Xã Bồi Sơn, huyện Đô Lương, tỉnh Nghệ An'
  },

  // Cross-province outlier corrections
  'poi:1:att:12': {
    destId: 1, name: 'Chùa Hương',
    lat: 20.6186, lng: 105.7445,
    address: 'Xã Hương Sơn, huyện Mỹ Đức, Hà Nội'
  },
  'poi:2:att:0': {
    destId: 2, name: 'Du lịch hang Pác Pó',
    lat: 22.9789, lng: 106.0508,
    address: 'Xã Trường Hà, huyện Hà Quảng, tỉnh Cao Bằng'
  },
  'poi:2:att:5': {
    destId: 2, name: 'Khu di tích Pác Bó',
    lat: 22.9789, lng: 106.0508,
    address: 'Xã Trường Hà, huyện Hà Quảng, tỉnh Cao Bằng'
  },
  'poi:2:att:ext_2': {
    destId: 2, name: 'Khu di tích quốc gia đặc biệt Pác Bó',
    lat: 22.9789, lng: 106.0508,
    address: 'Xã Trường Hà, huyện Hà Quảng, tỉnh Cao Bằng'
  },
  'poi:2:2': {
    destId: 2, name: 'Khu di tích Quốc gia đặc biệt Pác Bó (Hang Cốc Bó – Suối Lê-nin – Núi Các Mác)',
    lat: 22.9789, lng: 106.0508,
    address: 'Xã Trường Hà, huyện Hà Quảng, tỉnh Cao Bằng'
  },
  'poi:3:att:7': {
    destId: 3, name: 'Hồ Na Hang',
    lat: 22.3683, lng: 105.4050,
    address: 'Thị trấn Na Hang, huyện Na Hang, tỉnh Tuyên Quang'
  },
  'poi:9:att:9': {
    destId: 9, name: 'Vườn quốc gia Xuân Sơn',
    lat: 21.1372, lng: 104.9467,
    address: 'Xã Xuân Sơn, huyện Tân Sơn, tỉnh Phú Thọ'
  },
  'poi:10:att:ext_8': {
    destId: 10, name: 'Chùa Bổ Đà',
    lat: 21.2464, lng: 106.0383,
    address: 'Xã Tiên Sơn, thị xã Việt Yên, tỉnh Bắc Ninh (Bắc Giang cũ)'
  },
  'poi:13:att:ext_8': {
    destId: 13, name: 'Đền Tiên La',
    lat: 20.6178, lng: 106.1972,
    address: 'Xã Đoan Hùng, huyện Hưng Hà, tỉnh Hưng Yên (Thái Bình cũ)'
  },
  'poi:18:att:7': {
    destId: 18, name: 'Biển Nhật Lệ',
    lat: 17.4864, lng: 106.6305,
    address: 'Đường Trương Pháp, phường Hải Thành, TP. Đồng Hới, tỉnh Quảng Trị (Quảng Bình cũ)'
  },

  // ══ BACKFILL HIGH-VALUE MISSING POIs IN TOP TOURIST PROVINCES ════════════════════════
  // Quảng Ninh (11)
  'poi:11:att:0': { destId: 11, name: 'Ha Long Bay', lat: 20.9101, lng: 107.1839, address: 'Vịnh Hạ Long, TP. Hạ Long, tỉnh Quảng Ninh' },
  'poi:11:att:4': { destId: 11, name: 'Đảo Ti Tốp', lat: 20.8586, lng: 107.0811, address: 'Vịnh Hạ Long, TP. Hạ Long, tỉnh Quảng Ninh' },
  'poi:11:att:6': { destId: 11, name: 'Bảo tàng Quảng Ninh', lat: 20.9497, lng: 107.0956, address: 'Đường Trần Quốc Nghiễn, phường Hồng Hải, TP. Hạ Long, Quảng Ninh' },
  'poi:11:att:8': { destId: 11, name: 'Công viên Sun World Hạ Long', lat: 20.9553, lng: 107.0439, address: '9 Hạ Long, phường Bãi Cháy, TP. Hạ Long, Quảng Ninh' },
  'poi:11:att:15': { destId: 11, name: 'Chùa Đồng', lat: 21.1586, lng: 106.7183, address: 'Đỉnh Yên Tử, xã Thượng Yên Công, TP. Uông Bí, Quảng Ninh' },
  'poi:11:att:17': { destId: 11, name: 'Thiền viện Trúc Lâm Yên Tử', lat: 21.1194, lng: 106.7211, address: 'Xã Thượng Yên Công, TP. Uông Bí, Quảng Ninh' },
  'poi:11:att:18': { destId: 11, name: 'Chùa Ba Vàng', lat: 21.0558, lng: 106.7575, address: 'Phường Quang Trung, TP. Uông Bí, Quảng Ninh' },
  'poi:11:att:ext_9': { destId: 11, name: 'Khu di tích đền Cửa Ông', lat: 21.0314, lng: 107.3592, address: 'Phường Cửa Ông, TP. Cẩm Phả, Quảng Ninh' },
  'poi:11:att26:khu-nghi-duong-khoang-nong-yoko-onsen-quang-hanh': { destId: 11, name: 'Khu nghỉ dưỡng khoáng nóng Yoko Onsen Quang Hanh', lat: 20.9858, lng: 107.2347, address: 'Tổ 5, khu 9B, phường Quang Hanh, TP. Cẩm Phả, Quảng Ninh' },

  // Hải Phòng (12)
  'poi:12:att:0': { destId: 12, name: 'Đồ Sơn Hải Phòng', lat: 20.7136, lng: 106.7989, address: 'Quận Đồ Sơn, TP. Hải Phòng' },
  'poi:12:att:11': { destId: 12, name: 'Bảo tàng Hải Phòng', lat: 20.8586, lng: 106.6836, address: '66 Điện Biên Phủ, quận Hồng Bàng, TP. Hải Phòng' },
  'poi:12:att:7': { destId: 12, name: 'Khu di tích Bến tàu không số K15', lat: 20.6967, lng: 106.8086, address: 'Phường Vạn Hương, quận Đồ Sơn, TP. Hải Phòng' },
  'poi:12:att:9': { destId: 12, name: 'Biệt thự Bảo Đại', lat: 20.7061, lng: 106.7997, address: 'Đồi Vung, phường Vạn Hương, quận Đồ Sơn, TP. Hải Phòng' },
  'poi:12:att26:khu-di-tich-bach-dang-giang': { destId: 12, name: 'Khu di tích Bạch Đằng Giang (Tràng Kênh)', lat: 20.9469, lng: 106.7594, address: 'Thị trấn Minh Đức, huyện Thủy Nguyên, TP. Hải Phòng' },
  'poi:12:att26:tuyet-tinh-coc-an-son': { destId: 12, name: 'Tuyệt Tình Cốc An Sơn (Hồ Nước Xanh Thủy Nguyên)', lat: 20.9742, lng: 106.6431, address: 'Xã An Sơn, huyện Thủy Nguyên, TP. Hải Phòng' },
  'poi:12:att26:dao-vu-yen-va-vinwonders-vu-yen': { destId: 12, name: 'Đảo Vũ Yên và VinWonders Vũ Yên', lat: 20.8808, lng: 106.7278, address: 'Đảo Vũ Yên, huyện Thủy Nguyên, TP. Hải Phòng' },
  'poi:12:att:ext_11': { destId: 12, name: 'Khu di tích Trạng Trình Nguyễn Bỉnh Khiêm', lat: 20.6594, lng: 106.5197, address: 'Thôn Trung Am, xã Lý Học, huyện Vĩnh Bảo, TP. Hải Phòng' },

  // Huế (19)
  'poi:19:att:1': { destId: 19, name: 'Ngọ Môn', lat: 16.4678, lng: 107.5778, address: 'Đường 23 Tháng 8, phường Thuận Hòa, TP. Huế' },
  'poi:19:att:2': { destId: 19, name: 'Điện Thái Hòa', lat: 16.4689, lng: 107.5781, address: 'Đại Nội Huế, phường Thuận Hòa, TP. Huế' },
  'poi:19:att:10': { destId: 19, name: 'Điện Hòn Chén', lat: 16.4342, lng: 107.5356, address: 'Làng Hải Cát, xã Hương Thọ, TP. Huế' },
  'poi:19:att:12': { destId: 19, name: 'Rú Chá', lat: 16.5658, lng: 107.6194, address: 'Xã Hương Phong, TP. Huế' },
  'poi:19:att:14': { destId: 19, name: 'Đèo Hải Vân – Hải Vân Quan', lat: 16.1886, lng: 108.1319, address: 'Đỉnh đèo Hải Vân, thị trấn Lăng Cô, huyện Phú Lộc, Huế' },
  'poi:19:att:16': { destId: 19, name: 'Biển Thuận An', lat: 16.5578, lng: 107.6461, address: 'Phường Thuận An, TP. Huế' },
  'poi:19:att:21': { destId: 19, name: 'Làng hương Thủy Xuân', lat: 16.4375, lng: 107.5628, address: 'Đường Huyền Trân Công Chúa, phường Thủy Xuân, TP. Huế' },
  'poi:19:att:22': { destId: 19, name: 'Làng cổ Phước Tích', lat: 16.6639, lng: 107.3672, address: 'Xã Phong Hòa, huyện Phong Điền, Huế' },
  'poi:19:att:23': { destId: 19, name: 'Chợ Đông Ba và Trường Quốc Học Huế', lat: 16.4694, lng: 107.5881, address: '2 Trần Hưng Đạo, phường Phú Hòa, TP. Huế' },
  'poi:19:att:25': { destId: 19, name: 'Chợ Đông Ba và Phố đi bộ Nguyễn Đình Chiểu', lat: 16.4664, lng: 107.5889, address: 'Phố đi bộ Nguyễn Đình Chiểu, phường Phú Hội, TP. Huế' },
  'poi:hue:cau-ngoi-thanh-toan': { destId: 19, name: 'Cầu ngói Thanh Toàn', lat: 16.4628, lng: 107.6386, address: 'Xã Thủy Thanh, thị xã Hương Thủy, Huế' },
  'poi:hue:doi-vong-canh': { destId: 19, name: 'Đồi Vọng Cảnh', lat: 16.4358, lng: 107.5522, address: '102 Huyền Trân Công Chúa, phường Thủy Biều, TP. Huế' },
  'poi:19:att26:vinh-lang-co-va-dam-lap-an': { destId: 19, name: 'Vịnh Lăng Cô và Đầm Lập An', lat: 16.2389, lng: 108.0811, address: 'Thị trấn Lăng Cô, huyện Phú Lộc, Huế' },

  // Đà Nẵng (20)
  'poi:20:att:10': { destId: 20, name: 'Biển An Bàng', lat: 15.9125, lng: 108.3408, address: 'Phường Cẩm An, Hội An, Đà Nẵng' },
  'poi:20:att:13': { destId: 20, name: 'Làng đá mỹ nghệ Non Nước', lat: 16.0011, lng: 108.2619, address: 'Phường Hòa Hải, quận Ngũ Hành Sơn, Đà Nẵng' },
  'poi:20:att:20': { destId: 20, name: 'Làng bích họa Tam Thanh', lat: 15.5883, lng: 108.5453, address: 'Xã Tam Thanh, Tam Kỳ, Đà Nẵng (Quảng Nam cũ)' },
  'poi:20:att:22': { destId: 20, name: 'Bảo tàng Điêu khắc Chăm', lat: 16.0606, lng: 108.2236, address: '2 đường 2 Tháng 9, quận Hải Châu, Đà Nẵng' },
  'poi:20:att:23': { destId: 20, name: 'Công viên Châu Á – Da Nang Downtown', lat: 16.0394, lng: 108.2267, address: '1 Phan Đăng Lưu, quận Hải Châu, Đà Nẵng' },
  'poi:20:att:24': { destId: 20, name: 'Cầu sông Hàn và Chợ Hàn', lat: 16.0683, lng: 108.2244, address: '119 Trần Phú, quận Hải Châu, Đà Nẵng' },
  'poi:20:att:26': { destId: 20, name: 'Suối khoáng nóng Núi Thần Tài', lat: 15.9708, lng: 108.0156, address: 'Quốc lộ 14G, xã Hòa Phú, huyện Hòa Vang, Đà Nẵng' },
  'poi:20:att:27': { destId: 20, name: 'Nhà thờ Con Gà', lat: 16.0664, lng: 108.2231, address: '156 Trần Phú, quận Hải Châu, Đà Nẵng' },
  'poi:danang:bai-bien-cua-dai': { destId: 20, name: 'Bãi biển Cửa Đại', lat: 15.8942, lng: 108.3742, address: 'Phường Cửa Đại, Hội An, Đà Nẵng' },
  'poi:danang:lang-gom-thanh-ha': { destId: 20, name: 'Làng gốm Thanh Hà', lat: 15.8758, lng: 108.3019, address: 'Phạm Phán, phường Thanh Hà, Hội An, Đà Nẵng' },
  'poi:20:att26:khu-den-thap-my-son': { destId: 20, name: 'Khu đền tháp Mỹ Sơn (Thánh địa Mỹ Sơn)', lat: 15.7644, lng: 108.1244, address: 'Xã Duy Phú, huyện Duy Xuyên, Đà Nẵng (Quảng Nam cũ)' },

  // Khánh Hòa (24) — exact Tháp Trầm Hương / Quảng trường 2/4 on Trần Phú (distinct from province center 12.2388, 109.1967)
  'poi:24:att26:vinh-nha-trang-bai-bien-tran-phu-va-quang-truong': { destId: 24, name: 'Vịnh Nha Trang, Bãi biển Trần Phú và Quảng trường 2/4 – Tháp Trầm Hương', lat: 12.2401, lng: 109.1972, address: 'Quảng trường 2/4 – Đường Trần Phú, phường Lộc Thọ, TP. Nha Trang, Khánh Hòa' },
  'poi:24:att26:dao-hon-tre-va-to-hop-vinwonders-nha-trang-vinpe': { destId: 24, name: 'Đảo Hòn Tre và Tổ hợp VinWonders Nha Trang – Vinpearl Harbour', lat: 12.2211, lng: 109.2428, address: 'Đảo Hòn Tre, phường Vĩnh Nguyên, TP. Nha Trang, Khánh Hòa' },
  'poi:24:att26:he-thong-khu-tam-bun-khoang-nong-nha-trang': { destId: 24, name: 'Hệ thống Khu tắm bùn khoáng nóng Nha Trang (I-Resort – Tháp Bà – Trăm Trứng)', lat: 12.2747, lng: 109.1731, address: 'Tổ 19 Xuân Ngọc, xã Vĩnh Ngọc, TP. Nha Trang, Khánh Hòa' },
  'poi:24:att26:lang-gom-co-bau-truc-va-lang-det-tho-cam-my-nghi': { destId: 24, name: 'Làng gốm cổ Bàu Trúc và Làng dệt thổ cẩm Mỹ Nghiệp', lat: 11.5311, lng: 108.9389, address: 'Thị trấn Phước Dân, huyện Ninh Phước, Khánh Hòa (Ninh Thuận cũ)' },

  // Lâm Đồng (26)
  'poi:26:att:2': { destId: 26, name: 'Đồi chè Cầu Đất', lat: 11.8389, lng: 108.5639, address: 'Thôn Cầu Đất, xã Xuân Trường, TP. Đà Lạt, Lâm Đồng' },
  'poi:26:att:4': { destId: 26, name: 'Ga Đà Lạt và Nhà thờ Con Gà', lat: 11.9422, lng: 108.4547, address: '1 Quang Trung, phường 10, TP. Đà Lạt, Lâm Đồng' },
  'poi:26:att:7': { destId: 26, name: 'Chợ Đêm Đà Lạt', lat: 11.9425, lng: 108.4375, address: 'Đường Nguyễn Thị Minh Khai, phường 1, TP. Đà Lạt, Lâm Đồng' },
  'poi:26:att:10': { destId: 26, name: 'Hồ Tà Đùng', lat: 11.8453, lng: 107.9711, address: 'Xã Đắk Som, huyện Đắk Glong, Lâm Đồng (Đắk Nông cũ)' },
  'poi:26:att:15': { destId: 26, name: 'Bàu Trắng', lat: 11.0694, lng: 108.4264, address: 'Thôn Hồng Lâm, xã Hòa Thắng, huyện Bắc Bình, Lâm Đồng (Bình Thuận cũ)' },
  'poi:26:att:17': { destId: 26, name: 'Tháp Po Sah Inư', lat: 10.9411, lng: 108.1517, address: 'Đồi Bà Nài, phường Phú Hài, Phan Thiết, Lâm Đồng (Bình Thuận cũ)' },
  'poi:26:att:18': { destId: 26, name: 'Hải đăng Kê Gà', lat: 10.6947, lng: 107.9978, address: 'Xã Tân Thành, huyện Hàm Thuận Nam, Lâm Đồng (Bình Thuận cũ)' },
  'poi:26:att:19': { destId: 26, name: 'Bảo tàng Nước mắm Làng Chài Xưa', lat: 10.9467, lng: 108.1653, address: '360 Nguyễn Thông, phường Phú Hài, Phan Thiết, Lâm Đồng' },
  'poi:lamdong:truong-duc-thanh': { destId: 26, name: 'Khu di tích Trường Dục Thanh', lat: 10.9258, lng: 108.1003, address: '39 Trưng Nhị, phường Đức Nghĩa, Phan Thiết, Lâm Đồng' },

  // Hồ Chí Minh (28)
  'poi:28:att:5': { destId: 28, name: 'Landmark 81', lat: 10.7950, lng: 106.7218, address: '720A Điện Biên Phủ, phường 22, quận Bình Thạnh, TP. Hồ Chí Minh' },
  'poi:28:att:7': { destId: 28, name: 'Địa đạo Củ Chi', lat: 11.1436, lng: 106.4622, address: 'Ấp Phú Hiệp, xã Phú Mỹ Hưng, huyện Củ Chi, TP. Hồ Chí Minh' },
  'poi:28:att:12': { destId: 28, name: 'Bãi Sau', lat: 10.3397, lng: 107.0928, address: 'Đường Thùy Vân, TP. Vũng Tàu, TP. Hồ Chí Minh (Bà Rịa - Vũng Tàu cũ)' },
  'poi:28:att:13': { destId: 28, name: 'Bãi Trước và Hải đăng Vũng Tàu', lat: 10.3364, lng: 107.0747, address: 'Núi Nhỏ & đường Quang Trung, TP. Vũng Tàu, TP. Hồ Chí Minh' },
  'poi:28:att:16': { destId: 28, name: 'Suối khoáng nóng Minera Bình Châu', lat: 10.5975, lng: 107.5586, address: 'Quốc lộ 55, xã Bình Châu, huyện Xuyên Mộc, TP. Hồ Chí Minh' },
  'poi:tphcm:bach-dinh-vung-tau': { destId: 28, name: 'Bạch Dinh Vũng Tàu', lat: 10.3447, lng: 107.0694, address: '4 Trần Phú, phường 1, TP. Vũng Tàu, TP. Hồ Chí Minh' },
  'poi:tphcm:chua-ba-thien-hau-binh-duong': { destId: 28, name: 'Chùa Bà Thiên Hậu Bình Dương', lat: 10.9794, lng: 106.6525, address: '4 Nguyễn Du, phường Phú Cường, Thủ Dầu Một, TP. Hồ Chí Minh' },
  'poi:tphcm:vuon-trai-cay-lai-thieu': { destId: 28, name: 'Vườn trái cây Lái Thiêu', lat: 10.9039, lng: 106.6878, address: 'Phường Hưng Định – Lái Thiêu, Thuận An, TP. Hồ Chí Minh' },
  'poi:tphcm:nha-tu-con-dao': { destId: 28, name: 'Di tích Quốc gia đặc biệt Nhà tù Côn Đảo', lat: 8.6858, lng: 106.6094, address: 'Đường Nguyễn Chí Thanh, huyện Côn Đảo, TP. Hồ Chí Minh' },
  'poi:28:att26:pho-tay-bui-vien-va-thien-duong-am-thuc-dem': { destId: 28, name: 'Phố Tây Bùi Viện và Thiên đường Ẩm thực đêm (Chợ Hồ Thị Kỷ – Phố Ốc Vĩnh Khánh)', lat: 10.7675, lng: 106.6939, address: 'Phố đi bộ Bùi Viện, phường Phạm Ngũ Lão, quận 1, TP. Hồ Chí Minh' },
  'poi:28:att26:khu-du-tru-sinh-quyen-the-gioi-rung-ngap-man-can': { destId: 28, name: 'Khu dự trữ sinh quyển Thế giới Rừng ngập mặn Cần Giờ', lat: 10.5067, lng: 106.8858, address: 'Khu du lịch Vàm Sát – Rừng Sác, huyện Cần Giờ, TP. Hồ Chí Minh' },

  // Đồng Nai (27) — full cluster coverage (Biên Hòa, Trảng Bom, Vĩnh Cửu, Long Khánh, Định Quán, Long Thành, Bù Đăng, Lộc Ninh)
  'poi:27:att26:cu-lao-pho-chua-ong-va-den-tho-nguyen-huu-canh': { destId: 27, name: 'Cù lao Phố, Chùa Ông (Thất Phủ Cổ Miếu) và Đền thờ Nguyễn Hữu Cảnh', lat: 10.9389, lng: 106.8228, address: 'Phường Hiệp Hòa (Cù lao Phố), TP. Biên Hòa, tỉnh Đồng Nai' },
  'poi:27:att26:thanh-pho-du-lich-son-tien-va-sieu-cong-vien-nuo': { destId: 27, name: 'Thành phố Du lịch Sơn Tiên và Siêu công viên nước The Amazing Bay (Vịnh Kỳ Diệu)', lat: 10.8925, lng: 106.8806, address: 'Quốc lộ 51, khu phố 4, phường An Hòa, TP. Biên Hòa, tỉnh Đồng Nai' },
  'poi:27:att26:lang-gom-bien-hoa-tan-van-lang-da-buu-long-va-th': { destId: 27, name: 'Làng gốm Biên Hòa – Tân Vạn, Làng đá Bửu Long và Thủ phủ chế biến Hạt điều Bình Phước', lat: 10.9314, lng: 106.8092, address: 'Phường Tân Vạn – Bửu Long, TP. Biên Hòa, tỉnh Đồng Nai' },
  'poi:27:att26:khu-du-lich-sinh-thai-thac-da-han-va-cum-du-lich': { destId: 27, name: 'Khu du lịch sinh thái Thác Đá Hàn và Cụm du lịch Sông nước Nhơn Trạch (Bò Cạp Vàng – Làng Tre Việt)', lat: 10.9692, lng: 107.0189, address: 'Tổ 15, ấp 5, xã Sông Trầu, huyện Trảng Bom, tỉnh Đồng Nai' },
  'poi:27:att:4': { destId: 27, name: 'Đảo Ó – Đồng Trường', lat: 11.1194, lng: 107.0394, address: 'Lòng hồ Trị An, thị trấn Vĩnh An, huyện Vĩnh Cửu, tỉnh Đồng Nai' },
  'poi:27:att26:khu-bao-ton-thien-nhien-van-hoa-dong-nai-va-chie': { destId: 27, name: 'Khu bảo tồn Thiên nhiên – Văn hóa Đồng Nai và Chiến khu Đ (Mã Đà)', lat: 11.2422, lng: 107.0589, address: 'Xã Mã Đà, huyện Vĩnh Cửu, tỉnh Đồng Nai' },
  'poi:27:att26:miet-vuon-trai-cay-long-khanh': { destId: 27, name: 'Miệt vườn trái cây Long Khánh', lat: 10.9556, lng: 107.2328, address: 'Xã Bình Lộc, TP. Long Khánh, tỉnh Đồng Nai' },
  'poi:27:att26:di-tich-quoc-gia-dac-biet-mo-cu-thach-hang-gon-v': { destId: 27, name: 'Di tích Quốc gia đặc biệt Mộ Cự thạch Hàng Gòn và Khu di tích Thành đất hình tròn Lộc Ninh', lat: 10.8803, lng: 107.2392, address: 'Xã Hàng Gòn, TP. Long Khánh, tỉnh Đồng Nai' },
  'poi:27:att26:thien-vien-thuong-chieu-va-chua-quoc-an-khai-tuo': { destId: 27, name: 'Thiền viện Thường Chiếu và Chùa Quốc Ân Khải Tường', lat: 10.6928, lng: 107.0222, address: 'Quốc lộ 51, xã Phước Thái, huyện Long Thành, tỉnh Đồng Nai' },
  'poi:27:att:14': { destId: 27, name: 'Thác Mai – Bàu Nước Sôi', lat: 11.1864, lng: 107.3928, address: 'Xã Gia Canh, huyện Định Quán, tỉnh Đồng Nai' },
  'poi:dongnai:trang-co-bu-lach': { destId: 27, name: 'Trảng cỏ Bù Lạch', lat: 11.7975, lng: 107.3114, address: 'Xã Đồng Nai, huyện Bù Đăng (khu vực Bình Phước trước đây), tỉnh Đồng Nai' },
  'poi:27:att26:di-tich-lich-su-nha-giao-te-loc-ninh-san-bay-qua': { destId: 27, name: 'Di tích lịch sử Nhà Giao tế Lộc Ninh, Sân bay quân sự Lộc Ninh và Cửa khẩu Quốc tế Hoa Lư', lat: 11.8453, lng: 106.5914, address: 'Thị trấn Lộc Ninh (khu vực Bình Phước trước đây), tỉnh Đồng Nai' },
  'poi:27:att26:khu-du-lich-sinh-thai-my-le-va-ho-suoi-giai': { destId: 27, name: 'Khu du lịch sinh thái Mỹ Lệ và Hồ Suối Giai', lat: 11.7514, lng: 106.9292, address: 'Xã Long Hưng, huyện Phú Riềng (khu vực Bình Phước trước đây), tỉnh Đồng Nai' },

  // Đắk Lắk (25)
  'poi:25:att:4': { destId: 25, name: 'Vịnh Vũng Rô', lat: 12.8742, lng: 109.4239, address: 'Xã Hòa Xuân Nam, thị xã Đông Hòa (khu vực Phú Yên trước đây), tỉnh Đắk Lắk' },
  'poi:25:att26:di-tich-quoc-gia-dac-biet-nha-day-buon-ma-thuot-': { destId: 25, name: 'Di tích Quốc gia đặc biệt Nhà đày Buôn Ma Thuột, Bảo tàng Đắk Lắk và Chùa Sắc Tứ Khải Đoan', lat: 12.6778, lng: 108.0439, address: '18 Tán Thuật, phường Tự An, TP. Buôn Ma Thuột, tỉnh Đắk Lắk' },
  'poi:25:att:14': { destId: 25, name: 'Đá Voi Mẹ và Buôn Ako Dhong', lat: 12.7031, lng: 108.0539, address: 'Phường Tân Lợi, TP. Buôn Ma Thuột, tỉnh Đắk Lắk' },
  'poi:25:att26:khu-du-lich-sinh-thai-ko-tam-va-khu-du-lich-troh': { destId: 25, name: 'Khu du lịch sinh thái Ko Tam và Khu du lịch Troh Bư (Buôn Đôn)', lat: 12.6956, lng: 108.1117, address: '789 Phạm Văn Đồng, phường Tân Hòa, TP. Buôn Ma Thuột, tỉnh Đắk Lắk' },
  'poi:daklak:vuon-quoc-gia-chu-yang-sin': { destId: 25, name: 'Vườn quốc gia Chư Yang Sin', lat: 12.4083, lng: 108.3522, address: 'Huyện Krông Bông, tỉnh Đắk Lắk' },

  // Lâm Đồng (26) bổ sung cụm Đà Lạt / Bảo Lộc / Phan Thiết / Đắk Nông
  'poi:26:att:8': { destId: 26, name: 'Vườn quốc gia Bidoup – Núi Bà', lat: 12.1786, lng: 108.6789, address: 'Xã Đa Nhim, huyện Lạc Dương, tỉnh Lâm Đồng' },
  'poi:26:att:9': { destId: 26, name: 'Thác Đambri và Đồi chè Bảo Lộc', lat: 11.6431, lng: 107.7525, address: 'Thôn 14, xã Đambri, TP. Bảo Lộc, tỉnh Lâm Đồng' },
  'poi:26:att26:lang-cu-lan-khu-du-lich-la-phong-so-thu-zoodoo-v': { destId: 26, name: 'Làng Cù Lần, Khu du lịch Lá Phong, Sở thú ZooDoo và Các tổ hợp Cà phê – Vườn hoa nghệ thuật Đà Lạt', lat: 12.0672, lng: 108.3533, address: 'Thôn Suối Cạn, xã Lát, huyện Lạc Dương, tỉnh Lâm Đồng' },
  'poi:26:att26:khu-du-lich-nui-ta-cu-va-chua-linh-son-truong-th': { destId: 26, name: 'Khu du lịch Núi Tà Cú và Chùa Linh Sơn Trường Thọ', lat: 10.8214, lng: 107.9022, address: 'Thị trấn Thuận Nam, huyện Hàm Thuận Nam (Bình Thuận cũ), tỉnh Lâm Đồng' },
  'poi:lamdong:hang-dong-nui-lua-chu-bluk': { destId: 26, name: 'Hang động núi lửa Chư Blúk', lat: 12.5025, lng: 107.8819, address: 'Xã Buôn Choáh, huyện Krông Nô (Đắk Nông cũ), tỉnh Lâm Đồng' },

  // Tây Ninh (29)
  'poi:29:att:2': { destId: 29, name: 'Tòa Thánh Cao Đài', lat: 11.3125, lng: 106.1436, address: 'Phường Long Hoa, thị xã Hòa Thành, tỉnh Tây Ninh' },
  'poi:29:att:1': { destId: 29, name: 'Tượng Phật Bà Tây Bổ Đà Sơn', lat: 11.3736, lng: 106.1742, address: 'Đỉnh Núi Bà Đen, phường Ninh Sơn, TP. Tây Ninh, tỉnh Tây Ninh' },
  'poi:29:att:10': { destId: 29, name: 'Vườn quốc gia Lò Gò – Xa Mát', lat: 11.6158, lng: 105.9153, address: 'Xã Tân Bình, huyện Tân Biên, tỉnh Tây Ninh' },
  'poi:29:att26:khu-du-lich-sinh-thai-canh-dong-bat-tan': { destId: 29, name: 'Khu du lịch sinh thái Cánh Đồng Bất Tận (Khu bảo tồn Dược liệu Đồng Tháp Mười)', lat: 10.7611, lng: 105.9253, address: 'Xã Bình Phong Thạnh, huyện Mộc Hóa (Long An cũ), tỉnh Tây Ninh' },

  // An Giang (32)
  'poi:32:att:6': { destId: 32, name: 'Miếu Bà Chúa Xứ Núi Sam', lat: 10.6808, lng: 105.0803, address: 'Phường Núi Sam, TP. Châu Đốc, tỉnh An Giang' },
  'poi:32:att:8': { destId: 32, name: 'Lăng Thoại Ngọc Hầu', lat: 10.6822, lng: 105.0789, address: 'Chân núi Sam, phường Núi Sam, TP. Châu Đốc, tỉnh An Giang' },
  'poi:32:att:11': { destId: 32, name: 'Hồ Tà Pạ và Hồ Ô Thum', lat: 10.4225, lng: 104.9964, address: 'Xã Núi Tô, huyện Tri Tôn, tỉnh An Giang' },
  'poi:angiang:cap-treo-hon-thom': { destId: 32, name: 'Cáp treo Hòn Thơm', lat: 10.0256, lng: 104.0067, address: 'Phường An Thới, TP. Phú Quốc (Kiên Giang cũ), tỉnh An Giang' },
  'poi:angiang:chua-hang-hon-phu-tu': { destId: 32, name: 'Chùa Hang – Hòn Phụ Tử', lat: 10.1453, lng: 104.6022, address: 'Xã Bình An, huyện Kiên Lương (Kiên Giang cũ), tỉnh An Giang' }
};

async function runAuditAndFix() {
  const db = getDb();
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  let updatedDb = 0;
  let skippedDb = 0;
  let missingRows = 0;

  const selectStmt = `
    SELECT place_id, destination_id, name, lat, lng, address, specific_address, coord_status, locked_fields_json
    FROM candidate_places
    WHERE place_id = ?
  `;

  const updateStmt = `
    UPDATE candidate_places
    SET lat = ?,
        lng = ?,
        coord_status = 'verified',
        coord_source = 'audit_fix_34_2026',
        address = COALESCE(NULLIF(?, ''), address),
        specific_address = COALESCE(NULLIF(?, ''), specific_address),
        address_verified = 1,
        last_verified_at = ?,
        updated_at = ?
    WHERE place_id = ?
  `;

  const tx = db.transaction(async () => {
    for (const [placeId, entry] of Object.entries(VERIFIED_CORRECTIONS)) {
      if (!isValidVietnamCoord(entry.lat, entry.lng)) {
        throw new Error(`Invalid coordinate for ${placeId}: ${entry.lat}, ${entry.lng}`);
      }
      const row = await db.get(selectStmt, placeId);
      if (!row) {
        missingRows++;
        continue;
      }

      // Respect admin-locked coordinate fields if explicitly locked
      let locked = [];
      try { locked = JSON.parse(row.locked_fields_json || '[]'); } catch { locked = []; }
      if (Array.isArray(locked) && (locked.includes('lat') || locked.includes('lng'))) {
        skippedDb++;
        continue;
      }

      const latMatch = row.lat != null && Math.abs(Number(row.lat) - entry.lat) < 0.0005;
      const lngMatch = row.lng != null && Math.abs(Number(row.lng) - entry.lng) < 0.0005;
      const addrMatch = !entry.address || (row.specific_address && row.specific_address === entry.address);

      if (row.coord_status === 'verified' && latMatch && lngMatch && addrMatch) {
        skippedDb++;
        continue;
      }

      await db.run(updateStmt, entry.lat, entry.lng, entry.address || '', entry.address || '', now, now, placeId);
      updatedDb++;
    }
  });
  await tx();

  // Sync matching entries inside `destinations.attractions` JSON so Explore & Planner never diverge
  let destAttrUpdated = 0;
  const destRows = await db.all('SELECT id, attractions FROM destinations WHERE is_active = 1');
  const updateDestAttrStmt = 'UPDATE destinations SET attractions = ? WHERE id = ?';
  const correctionsByDest = new Map();
  for (const [placeId, entry] of Object.entries(VERIFIED_CORRECTIONS)) {
    if (!correctionsByDest.has(entry.destId)) correctionsByDest.set(entry.destId, []);
    correctionsByDest.get(entry.destId).push({ placeId, ...entry, normName: norm(entry.name) });
  }
  const txDest = db.transaction(async () => {
    for (const d of destRows) {
      const list = correctionsByDest.get(d.id);
      if (!list || !list.length || !d.attractions) continue;
      let arr;
      try { arr = JSON.parse(d.attractions); } catch { continue; }
      if (!Array.isArray(arr)) continue;
      let changed = false;
      for (const att of arr) {
        if (!att || typeof att !== 'object') continue;
        const attNorm = norm(att.name || '');
        const hit = list.find(c => (att.placeId && c.placeId === att.placeId) || (attNorm && c.normName === attNorm));
        if (!hit) continue;
        const latMatch = att.lat != null && Math.abs(Number(att.lat) - hit.lat) < 0.0005;
        const lngMatch = att.lng != null && Math.abs(Number(att.lng) - hit.lng) < 0.0005;
        if (!latMatch || !lngMatch) {
          att.lat = hit.lat;
          att.lng = hit.lng;
          changed = true;
          destAttrUpdated++;
        }
      }
      if (changed) await db.run(updateDestAttrStmt, JSON.stringify(arr), d.id);
    }
  });
  await txDest();

  // Sync database/verified-coords-2025.json so future imports/seeds stay accurate
  let jsonUpdated = 0;
  if (fs.existsSync(VERIFIED_JSON_PATH)) {
    const data = JSON.parse(fs.readFileSync(VERIFIED_JSON_PATH, 'utf8'));
    if (!data.places) data.places = {};
    for (const entry of Object.values(VERIFIED_CORRECTIONS)) {
      const key = `${entry.destId}:${norm(entry.name)}`;
      const existing = data.places[key];
      if (!existing || Math.abs(Number(existing.lat) - entry.lat) >= 0.0005 || Math.abs(Number(existing.lng) - entry.lng) >= 0.0005) {
        data.places[key] = {
          destId: entry.destId,
          name: entry.name,
          lat: entry.lat,
          lng: entry.lng,
          sourceName: 'Travel Trip Verified Audit 2026',
          sourceUrl: existing?.sourceUrl || '',
          checkedAt: today
        };
        jsonUpdated++;
      }
    }
    if (jsonUpdated > 0) {
      data.checkedAt = today;
      data.count = Object.keys(data.places).length;
      fs.writeFileSync(VERIFIED_JSON_PATH, JSON.stringify(data, null, 2) + '\n', 'utf8');
    }
  }

  const stats = await db.all(`
    SELECT coord_status, COUNT(*) AS c
    FROM candidate_places
    WHERE is_active = 1 AND category != 'an_uong'
    GROUP BY coord_status
  `);

  console.log('[audit-fix-coords-34] Done:', {
    entries: Object.keys(VERIFIED_CORRECTIONS).length,
    updatedDb,
    skippedDb,
    missingRows,
    jsonUpdated,
    activePoiStats: stats
  });

  return { updatedDb, skippedDb, missingRows, jsonUpdated, stats };
}

async function main() {
  try {
    await runAuditAndFix();
  } finally {
    close();
  }
}

if (require.main === module) main().catch(err => { console.error(err); process.exitCode = 1; });

module.exports = { runAuditAndFix, VERIFIED_CORRECTIONS };

