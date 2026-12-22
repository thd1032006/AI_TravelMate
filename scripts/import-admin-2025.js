'use strict';

/**
 * Idempotent 34-province tourism data merger, cleaner, deduplicator, and coordinate verifier.
 *
 * Legal & administrative baseline:
 * - Nghị quyết 202/2025/QH15 (2025-06-12, effective 2025-07-01)
 * - Quyết định 19/2025/QĐ-TTg (2025-06-30, effective 2025-07-01)
 *
 * Usage:
 *   node scripts/import-admin-2025.js
 *   node scripts/import-admin-2025.js --db path/to/copy.db --stats
 */

const fs = require('fs');
const path = require('path');
const { openLocalDatabase } = require('../database/db');
const {
  ADMIN_REFORM_META,
  ADMIN_UNITS_34,
  normalizeAdminText,
  getUnitByDestinationId
} = require('../database/vietnam-admin-2025');
const { PROVINCE_INTROS_2025 } = require('../database/province-intros-2025');
const { migrateAdminSchema } = require('../database/migrate-admin-2025');
const { auditAndNormalizeCandidatePlaces } = require('../database/category-audit');
const { runVerifiedMediaSync } = require('./sync-verified-media-2026');

const CHECKED_AT = '2026-11-25';
const GEO_PATH = path.join(__dirname, '..', 'public', 'vietnam-provinces.geojson');
const VERIFIED_COORDS_PATH = path.join(__dirname, '..', 'database', 'verified-coords-2025.json');

const SCRAPE_JUNK_NAMES = new Set([
  'dong ho painting village',
  'quang ninh vietnam',
  'ho citadel',
  'review of the best sunset hunting route in hue',
  'vietnam tours from malaysia'
]);

/**
 * Curated real tourism attractions from national & provincial portals to ensure every
 * constituent former province (especially previously underrepresented ones like Bình Phước,
 * Bình Dương, Côn Đảo, Long An, Hậu Giang, Bến Tre, Tiền Giang, Đắk Nông, Bình Thuận,
 * Hải Dương, Hà Giang) has searchable, non-duplicate records matching the 34 overviews.
 */
const CURATED_ADDITIONS = [
  // [3] Tuyên Quang (Hà Giang cũ)
  {
    destId: 3, place_id: 'poi:tuyenquang:pho-co-dong-van', name: 'Phố cổ Đồng Văn',
    formerProvince: 'Hà Giang', category: 'tham_quan',
    aliases: ['pho co dong van', 'dong van old quarter', 'pho co dong van ha giang'],
    address: 'Thị trấn Đồng Văn, khu vực Hà Giang trước đây, tỉnh Tuyên Quang',
    description: 'Khu phố cổ hơn trăm năm tuổi giữa lòng Cao nguyên đá Đồng Văn với dãy nhà trình tường mái ngói âm dương và phiên chợ vùng cao.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 3, place_id: 'poi:tuyenquang:dinh-thu-ho-vuong', name: 'Dinh thự họ Vương',
    formerProvince: 'Hà Giang', category: 'tham_quan',
    aliases: ['dinh vua meo', 'dinh thu vuong chi sinh', 'dinh thu ho vuong ha giang'],
    address: 'Thung lũng Sà Phìn, khu vực Hà Giang trước đây, tỉnh Tuyên Quang',
    description: 'Công trình kiến trúc lịch sử độc đáo của dòng họ Vương giữa thung lũng Sà Phìn trên Cao nguyên đá Đồng Văn.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 3, place_id: 'poi:tuyenquang:deo-ma-pi-leng', name: 'Đèo Mã Pí Lèng',
    formerProvince: 'Hà Giang', category: 'tham_quan',
    aliases: ['ma pi leng', 'deo ma pi leng ha giang', 'con duong hanh phuc'],
    address: 'Tuyến Đồng Văn – Mèo Vạc, khu vực Hà Giang trước đây, tỉnh Tuyên Quang',
    description: 'Cung đèo hiểm trở bậc nhất vùng núi phía Bắc, nhìn thẳng xuống hẻm vực Tu Sản và dòng sông Nho Quế xanh ngọc.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 3, place_id: 'poi:tuyenquang:cot-co-lung-cu', name: 'Cột cờ Lũng Cú',
    formerProvince: 'Hà Giang', category: 'tham_quan',
    aliases: ['lung cu', 'cot co quoc gia lung cu', 'cuc bac ha giang'],
    address: 'Núi Rồng, Lũng Cú, khu vực Hà Giang trước đây, tỉnh Tuyên Quang',
    description: 'Cột cờ quốc gia đánh dấu vùng cực Bắc Tổ quốc trên đỉnh núi Rồng, kề cận bản Lô Lô Chải.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 3, place_id: 'poi:tuyenquang:song-nho-que', name: 'Sông Nho Quế',
    formerProvince: 'Hà Giang', category: 'tham_quan',
    aliases: ['hem tu san', 'hem vuc tu san', 'song nho que ha giang'],
    address: 'Mèo Vạc, khu vực Hà Giang trước đây, tỉnh Tuyên Quang',
    description: 'Dòng sông xanh ngọc uốn lượn qua Hẻm vực Tu Sản hùng vĩ dưới chân đèo Mã Pí Lèng.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },

  // [7] Lào Cai (Lào Cai cũ)
  {
    destId: 7, place_id: 'poi:laocai:dinh-fansipan', name: 'Đỉnh Fansipan',
    formerProvince: 'Lào Cai', category: 'tham_quan',
    aliases: ['fansipan', 'noc nha dong duong', 'cap treo fansipan', 'sa pa'],
    address: 'Dãy Hoàng Liên Sơn, Sa Pa, tỉnh Lào Cai',
    description: 'Đỉnh núi cao nhất Việt Nam và Đông Dương (3.143 m), nổi tiếng với tuyến cáp treo xuyên mây và quần thể tâm linh trên đỉnh.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'added_verified'
  },
  {
    destId: 7, place_id: 'poi:laocai:ban-cat-cat', name: 'Bản Cát Cát',
    formerProvince: 'Lào Cai', category: 'tham_quan',
    aliases: ['cat cat', 'lang cat cat sa pa'],
    address: 'Sa Pa, tỉnh Lào Cai',
    description: 'Bản làng lâu đời của người Mông dưới chân dãy Hoàng Liên Sơn, nổi tiếng với nghề dệt lanh, cối xay nước và thác Tiên Sa.',
    sourceName: 'Cổng Thông tin Du lịch Lào Cai', sourceUrl: 'https://dulichlaocai.vn/', recordOrigin: 'added_verified'
  },

  // [8] Thái Nguyên (Bắc Kạn cũ)
  {
    destId: 8, place_id: 'poi:thainguyen:ho-ba-be', name: 'Hồ Ba Bể',
    formerProvince: 'Bắc Kạn', category: 'tham_quan',
    aliases: ['ba be', 'ho ba be bac kan', 'vuon quoc gia ba be'],
    address: 'Khu vực Ba Bể (tỉnh Bắc Kạn trước đây), tỉnh Thái Nguyên',
    description: 'Hồ nước ngọt tự nhiên trên núi đá vôi lớn bậc nhất Việt Nam với trải nghiệm thuyền độc mộc, động Puông và bản Pác Ngòi.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 8, place_id: 'poi:thainguyen:dong-puong', name: 'Động Puông',
    formerProvince: 'Bắc Kạn', category: 'tham_quan',
    aliases: ['dong puong ba be', 'dong puong bac kan'],
    address: 'Vườn quốc gia Ba Bể, khu vực Bắc Kạn trước đây, tỉnh Thái Nguyên',
    description: 'Hang động xuyên núi trên dòng sông Năng với vách đá cao hơn 30 m và hàng vạn cá thể dơi sinh sống.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },

  // [12] Hải Phòng (Hải Phòng cũ & Hải Dương cũ)
  {
    destId: 12, place_id: 'poi:haiphong:nha-hat-lon-hai-phong', name: 'Nhà hát lớn Hải Phòng',
    formerProvince: 'Hải Phòng', category: 'tham_quan',
    aliases: ['nha hat lon hai phong', 'quang truong nha hat lon'],
    address: 'Số 28 Trần Hưng Đạo, khu vực Hải Phòng trước đây, TP. Hải Phòng',
    description: 'Công trình kiến trúc cổ điển kiểu Pháp xây dựng đầu thế kỷ XX, biểu tượng văn hóa trung tâm thành phố cảng.',
    sourceName: 'Cổng Thông tin Du lịch Hải Phòng', sourceUrl: 'https://dulichhaiphong.gov.vn/', recordOrigin: 'added_verified'
  },
  {
    destId: 12, place_id: 'poi:haiphong:ga-hai-phong', name: 'Ga Hải Phòng',
    formerProvince: 'Hải Phòng', category: 'tham_quan',
    aliases: ['ga hai phong', 'food tour hai phong'],
    address: 'Số 75 Lương Khánh Thiện, khu vực Hải Phòng trước đây, TP. Hải Phòng',
    description: 'Nhà ga kiến trúc Pháp cổ xây dựng năm 1902, điểm khởi đầu quen thuộc cho hành trình food tour Hải Phòng.',
    sourceName: 'Cổng Thông tin Du lịch Hải Phòng', sourceUrl: 'https://dulichhaiphong.gov.vn/', recordOrigin: 'added_verified'
  },
  {
    destId: 12, place_id: 'poi:haiphong:chua-thanh-mai', name: 'Chùa Thanh Mai',
    formerProvince: 'Hải Dương', category: 'tham_quan',
    aliases: ['chua thanh mai', 'chua thanh mai chi linh', 'rung phong thanh mai hai duong'],
    address: 'Chí Linh, khu vực Hải Dương trước đây, TP. Hải Phòng',
    description: 'Ngôi cổ tự Thiền phái Trúc Lâm gắn với nhị tổ Pháp Loa trên núi Phật Tích, nổi tiếng với rừng phong hương chuyển màu cuối thu.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },

  // [15] Thanh Hóa (clean replacement for Ho Citadel if missing)
  {
    destId: 15, place_id: 'poi:thanhhoa:thanh-nha-ho', name: 'Thành Nhà Hồ',
    formerProvince: 'Thanh Hóa', category: 'tham_quan',
    aliases: ['ho citadel', 'thanh tay do', 'di san thanh nha ho'],
    address: 'Vĩnh Lộc, tỉnh Thanh Hóa',
    description: 'Di sản văn hóa thế giới UNESCO bằng đá khối độc đáo xây dựng năm 1397 dưới triều Hồ.',
    sourceName: 'UNESCO / Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://whc.unesco.org/en/list/1358/', recordOrigin: 'added_verified'
  },

  // [18] Quảng Trị (Quảng Bình cũ)
  {
    destId: 18, place_id: 'poi:quangtri:hang-son-doong', name: 'Hang Sơn Đoòng',
    formerProvince: 'Quảng Bình', category: 'tham_quan',
    aliases: ['son doong', 'hang son doong quang binh', 'phong nha ke bang'],
    address: 'Vườn quốc gia Phong Nha – Kẻ Bàng, khu vực Quảng Bình trước đây, tỉnh Quảng Trị',
    description: 'Hang động tự nhiên lớn nhất thế giới với hệ sinh thái rừng nguyên sinh và sông ngầm bên trong lòng hang.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },

  // [22] Quảng Ngãi (Kon Tum cũ)
  {
    destId: 22, place_id: 'poi:quangngai:nga-ba-dong-duong-bo-y', name: 'Ngã ba Đông Dương – Cửa khẩu Bờ Y',
    formerProvince: 'Kon Tum', category: 'tham_quan',
    aliases: ['nga ba dong duong', 'cua khau bo y', 'cot moc ba bien gioi kon tum'],
    address: 'Ngọc Hồi, khu vực Kon Tum trước đây, tỉnh Quảng Ngãi',
    description: 'Cột mốc giao điểm biên giới Việt Nam – Lào – Campuchia nổi tiếng với câu nói "một tiếng gà gáy ba nước cùng nghe".',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },

  // [23] Gia Lai (Bình Định cũ)
  {
    destId: 23, place_id: 'poi:gialai:hon-kho', name: 'Hòn Khô',
    formerProvince: 'Bình Định', category: 'tham_quan',
    aliases: ['dao hon kho', 'hon kho quy nhon', 'hon kho binh dinh'],
    address: 'Nhơn Hải, Quy Nhơn, khu vực Bình Định trước đây, tỉnh Gia Lai',
    description: 'Hòn đảo gần bờ Quy Nhơn nổi tiếng với con đường cát xuyên biển khi thủy triều xuống, rạn san hô và cầu gỗ ven vách đá.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },

  // [24] Khánh Hòa (Ninh Thuận cũ)
  {
    destId: 24, place_id: 'poi:khanhhoa:vuon-quoc-gia-nui-chua', name: 'Vườn quốc gia Núi Chúa',
    formerProvince: 'Ninh Thuận', category: 'tham_quan',
    aliases: ['nui chua', 'vuon quoc gia nui chua ninh thuan', 'khu du tru sinh quyen nui chua'],
    address: 'Ninh Hải, khu vực Ninh Thuận trước đây, tỉnh Khánh Hòa',
    description: 'Khu dự trữ sinh quyển thế giới UNESCO với hệ sinh thái rừng khô hạn ven biển đặc hữu cùng bãi rùa đẻ và vịnh Vĩnh Hy.',
    sourceName: 'UNESCO / Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },

  // [26] Lâm Đồng (Đắk Nông cũ & Bình Thuận cũ)
  {
    destId: 26, place_id: 'poi:lamdong:hang-dong-nui-lua-chu-bluk', name: 'Hang động núi lửa Chư Blúk',
    formerProvince: 'Đắk Nông', category: 'tham_quan',
    aliases: ['chu bluk', 'hang dong nui lua dak nong', 'cong vien dia chat dak nong'],
    address: 'Krông Nô, khu vực Đắk Nông trước đây, tỉnh Lâm Đồng',
    description: 'Hệ thống hang động núi lửa dài bậc nhất Đông Nam Á thuộc Công viên địa chất toàn cầu UNESCO Đắk Nông.',
    sourceName: 'UNESCO Global Geoparks / Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 26, place_id: 'poi:lamdong:dao-phu-quy', name: 'Đảo Phú Quý',
    formerProvince: 'Bình Thuận', category: 'tham_quan',
    aliases: ['phu quy', 'dao phu quy binh thuan', 'cu lao thu'],
    address: 'Khu vực Bình Thuận trước đây, tỉnh Lâm Đồng',
    description: 'Hòn đảo tiền tiêu nổi tiếng với nước biển trong xanh, Dốc Phượt, Gành Hang, Vịnh Triều Dương và hải sản tươi sống.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },

  // [27] Đồng Nai (Bình Phước cũ - previously 0 records!)
  {
    destId: 27, place_id: 'poi:dongnai:vuon-quoc-gia-bu-gia-map', name: 'Vườn quốc gia Bù Gia Mập',
    formerProvince: 'Bình Phước', category: 'tham_quan',
    aliases: ['bu gia map', 'vuon quoc gia bu gia map binh phuoc'],
    address: 'Bù Gia Mập, khu vực Bình Phước trước đây, tỉnh Đồng Nai',
    description: 'Khu rừng nguyên sinh chuyển tiếp Tây Nguyên – Đông Nam Bộ lý tưởng cho trekking xuyên rừng, ngắm thác Đắk Mai và tìm hiểu văn hóa S\'tiêng.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 27, place_id: 'poi:dongnai:trang-co-bu-lach', name: 'Trảng cỏ Bù Lạch',
    formerProvince: 'Bình Phước', category: 'tham_quan',
    aliases: ['bu lach', 'trang co bu lach binh phuoc'],
    address: 'Bù Đăng, khu vực Bình Phước trước đây, tỉnh Đồng Nai',
    description: 'Thảo nguyên cỏ xanh rộng hàng trăm hecta xen hồ nước và rừng tự nhiên, điểm cắm trại hoang sơ nổi tiếng khu vực Bình Phước trước đây.',
    sourceName: 'Cổng Thông tin Du lịch Bình Phước / VNAT', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 27, place_id: 'poi:dongnai:nui-ba-ra', name: 'Núi Bà Rá',
    formerProvince: 'Bình Phước', category: 'tham_quan',
    aliases: ['nui ba ra', 'thac mo binh phuoc'],
    address: 'Phước Long, khu vực Bình Phước trước đây, tỉnh Đồng Nai',
    description: 'Ngọn núi cao hơn 720 m nhìn xuống hồ Thác Mơ, gắn liền di tích lịch sử cách mạng và danh thắng tâm linh vùng Đông Nam Bộ.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 27, place_id: 'poi:dongnai:khu-di-tich-ta-thiet', name: 'Khu di tích Tà Thiết',
    formerProvince: 'Bình Phước', category: 'tham_quan',
    aliases: ['ta thiet', 'can cu ta thiet binh phuoc', 'bo chi huy mien ta thiet'],
    address: 'Lộc Ninh, khu vực Bình Phước trước đây, tỉnh Đồng Nai',
    description: 'Di tích quốc gia đặc biệt – Căn cứ Bộ Chỉ huy Quân giải phóng miền Nam Việt Nam trong Chiến dịch Hồ Chí Minh.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },

  // [28] TP. Hồ Chí Minh (Bình Dương cũ & Bà Rịa - Vũng Tàu cũ)
  {
    destId: 28, place_id: 'poi:tphcm:khu-du-lich-dai-nam', name: 'Khu du lịch Đại Nam',
    formerProvince: 'Bình Dương', category: 'vui_choi',
    aliases: ['dai nam', 'lac canh dai nam van hien', 'dai nam binh duong'],
    address: 'Thủ Dầu Một, khu vực Bình Dương trước đây, TP. Hồ Chí Minh',
    description: 'Tổ hợp văn hóa, đền thờ, vườn thú mở và công viên giải trí quy mô lớn tại khu vực Bình Dương trước đây.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 28, place_id: 'poi:tphcm:chua-ba-thien-hau-binh-duong', name: 'Chùa Bà Thiên Hậu Bình Dương',
    formerProvince: 'Bình Dương', category: 'tham_quan',
    aliases: ['chua ba thien hau', 'chua ba thu dau mot', 'chua ba binh duong'],
    address: 'Thủ Dầu Một, khu vực Bình Dương trước đây, TP. Hồ Chí Minh',
    description: 'Ngôi miếu cổ nổi tiếng với lễ hội rằm tháng Giêng rước kiệu Bà quy mô bậc nhất miền Đông Nam Bộ.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 28, place_id: 'poi:tphcm:vuon-trai-cay-lai-thieu', name: 'Vườn trái cây Lái Thiêu',
    formerProvince: 'Bình Dương', category: 'tham_quan',
    aliases: ['lai thieu', 'vuon mang cut lai thieu', 'lai thieu binh duong'],
    address: 'Thuận An, khu vực Bình Dương trước đây, TP. Hồ Chí Minh',
    description: 'Vùng miệt vườn ven sông Sài Gòn nức tiếng với mùa măng cụt, sầu riêng, mít tố nữ và món gỏi gà măng cụt.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 28, place_id: 'poi:tphcm:quan-dao-con-dao', name: 'Quần đảo Côn Đảo',
    formerProvince: 'Bà Rịa - Vũng Tàu', category: 'tham_quan',
    aliases: ['con dao', 'con son', 'dao con son', 'nha tu con dao', 'ba ria vung tau'],
    address: 'Khu vực Côn Đảo (tỉnh Bà Rịa - Vũng Tàu trước đây), TP. Hồ Chí Minh',
    description: 'Quần đảo tiền tiêu nổi tiếng với Di tích quốc gia đặc biệt Nhà tù Côn Đảo, Nghĩa trang Hàng Dương, Vườn quốc gia Côn Đảo và bãi biển Đầm Trầu.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },

  // [29] Tây Ninh (Long An cũ - previously 0 records!)
  {
    destId: 29, place_id: 'poi:tayninh:lang-noi-tan-lap', name: 'Làng nổi Tân Lập',
    formerProvince: 'Long An', category: 'tham_quan',
    aliases: ['tan lap', 'lang noi tan lap long an', 'rung tram tan lap'],
    address: 'Mộc Hóa, khu vực Long An trước đây, tỉnh Tây Ninh',
    description: 'Khu du lịch sinh thái rừng tràm ngập nước với con đường xuyên rừng dài 5 km, tháp quan sát và hành trình xuồng máy Đồng Tháp Mười.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 29, place_id: 'poi:tayninh:khu-di-tich-vam-nhut-tao', name: 'Khu di tích Vàm Nhựt Tảo',
    formerProvince: 'Long An', category: 'tham_quan',
    aliases: ['vam nhut tao', 'den tho nguyen trung truc long an'],
    address: 'Tân Trụ, khu vực Long An trước đây, tỉnh Tây Ninh',
    description: 'Di tích lịch sử gắn với chiến công đốt tàu chiến Espérance của anh hùng dân tộc Nguyễn Trung Trực bên sông Vàm Cỏ Đông.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 29, place_id: 'poi:tayninh:nha-tram-cot', name: 'Nhà Trăm Cột',
    formerProvince: 'Long An', category: 'tham_quan',
    aliases: ['nha tram cot long an', 'nha co tram cot can duoc'],
    address: 'Cần Đước, khu vực Long An trước đây, tỉnh Tây Ninh',
    description: 'Ngôi nhà cổ bằng gỗ quý hơn trăm năm tuổi có 120 cột chạm khắc tinh xảo theo phong cách Huế – Nam Bộ.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },

  // [30] Đồng Tháp (Tiền Giang cũ)
  {
    destId: 30, place_id: 'poi:dongthap:chua-vinh-trang', name: 'Chùa Vĩnh Tràng',
    formerProvince: 'Tiền Giang', category: 'tham_quan',
    aliases: ['chua vinh trang', 'chua vinh trang my tho', 'chua vinh trang tien giang'],
    address: 'Mỹ Tho, khu vực Tiền Giang trước đây, tỉnh Đồng Tháp',
    description: 'Ngôi chùa nổi tiếng bậc nhất miền Tây kết hợp hài hòa kiến trúc Á – Âu và các pho tượng Phật quy mô lớn.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 30, place_id: 'poi:dongthap:cho-noi-cai-be', name: 'Chợ nổi Cái Bè',
    formerProvince: 'Tiền Giang', category: 'tham_quan',
    aliases: ['cho noi cai be', 'cai be tien giang'],
    address: 'Cái Bè, khu vực Tiền Giang trước đây, tỉnh Đồng Tháp',
    description: 'Điểm giao thương sông nước lâu đời gắn liền với làng nghề làm cốm, kẹo dừa và các nhà cổ miệt vườn Cái Bè.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 30, place_id: 'poi:dongthap:trai-ran-dong-tam', name: 'Trại rắn Đồng Tâm',
    formerProvince: 'Tiền Giang', category: 'tham_quan',
    aliases: ['trai ran dong tam', 'dong tam tien giang'],
    address: 'Châu Thành, khu vực Tiền Giang trước đây, tỉnh Đồng Tháp',
    description: 'Trung tâm nuôi trồng, nghiên cứu dược liệu và bảo tồn nhiều loài rắn quý hiếm lớn nhất Việt Nam.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 30, place_id: 'poi:dongthap:bien-tan-thanh-go-cong', name: 'Biển Tân Thành Gò Công',
    formerProvince: 'Tiền Giang', category: 'tham_quan',
    aliases: ['bien tan thanh', 'bien go cong', 'go cong tien giang'],
    address: 'Gò Công Đông, khu vực Tiền Giang trước đây, tỉnh Đồng Tháp',
    description: 'Bãi biển cát đen đặc trưng của vùng cửa sông Tiền với cầu tàu vươn ra biển và đặc sản nghêu Gò Công.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },

  // [31] Vĩnh Long (Bến Tre cũ & Trà Vinh cũ)
  {
    destId: 31, place_id: 'poi:vinhlong:con-phung', name: 'Cồn Phụng',
    formerProvince: 'Bến Tre', category: 'tham_quan',
    aliases: ['con phung', 'con phung ben tre', 'dao dua ben tre'],
    address: 'Châu Thành, khu vực Bến Tre trước đây, tỉnh Vĩnh Long',
    description: 'Điểm du lịch sinh thái nổi tiếng trên sông Tiền với di tích Đạo Dừa, xưởng kẹo dừa thủ công và xuồng ba lá rạch dừa nước.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 31, place_id: 'poi:vinhlong:khu-du-lich-sinh-thai-lan-vuong', name: 'Khu du lịch sinh thái Lan Vương',
    formerProvince: 'Bến Tre', category: 'vui_choi',
    aliases: ['lan vuong', 'lan vuong ben tre'],
    address: 'Khu vực Bến Tre trước đây, tỉnh Vĩnh Long',
    description: 'Khu du lịch miệt vườn đậm chất miền Tây với trò chơi dân gian, chèo xuồng, tát mương bắt cá và ẩm thực xứ dừa.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 31, place_id: 'poi:vinhlong:vuon-trai-cay-cai-mon', name: 'Vườn trái cây Cái Mơn',
    formerProvince: 'Bến Tre', category: 'tham_quan',
    aliases: ['cai mon', 'vuon trai cay cai mon ben tre', 'cho lach ben tre'],
    address: 'Chợ Lách, khu vực Bến Tre trước đây, tỉnh Vĩnh Long',
    description: 'Vương quốc cây giống, hoa kiểng và miệt vườn chôm chôm, sầu riêng, măng cụt trứ danh xứ dừa.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 31, place_id: 'poi:vinhlong:chua-hang-tra-vinh', name: 'Chùa Hang Trà Vinh',
    formerProvince: 'Trà Vinh', category: 'tham_quan',
    aliases: ['chua hang', 'chua kompong chray', 'chua hang tra vinh'],
    address: 'Châu Thành, khu vực Trà Vinh trước đây, tỉnh Vĩnh Long',
    description: 'Ngôi chùa Khmer cổ kính có cổng vòm như hang động, khuôn viên cây cổ thụ là nơi cư ngụ của hàng nghìn cánh chim và nghệ nhân điêu khắc gỗ.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 31, place_id: 'poi:vinhlong:chua-vam-ray', name: 'Chùa Vàm Rây',
    formerProvince: 'Trà Vinh', category: 'tham_quan',
    aliases: ['chua vam ray', 'chua vam ray tra vinh'],
    address: 'Trà Cú, khu vực Trà Vinh trước đây, tỉnh Vĩnh Long',
    description: 'Ngôi chùa Phật giáo Nam tông Khmer lớn bậc nhất Việt Nam với kiến trúc Angkor dát vàng rực rỡ và tượng Phật Thích Ca nhập Niết bàn dài 54 m.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },

  // [32] An Giang (Kiên Giang cũ)
  {
    destId: 32, place_id: 'poi:angiang:bai-sao-phu-quoc', name: 'Bãi Sao Phú Quốc',
    formerProvince: 'Kiên Giang', category: 'tham_quan',
    aliases: ['bai sao', 'bai sao phu quoc', 'phu quoc kien giang'],
    address: 'Phú Quốc, khu vực Kiên Giang trước đây, tỉnh An Giang',
    description: 'Bãi biển nổi tiếng ở nam đảo Phú Quốc với dải cát trắng mịn hình lưỡi liềm và làn nước xanh ngọc êm đềm.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 32, place_id: 'poi:angiang:cap-treo-hon-thom', name: 'Cáp treo Hòn Thơm',
    formerProvince: 'Kiên Giang', category: 'vui_choi',
    aliases: ['hon thom', 'cap treo hon thom phu quoc'],
    address: 'An Thới, Phú Quốc, khu vực Kiên Giang trước đây, tỉnh An Giang',
    description: 'Tuyến cáp treo 3 dây vượt biển dài nhất thế giới nối An Thới ra đảo Hòn Thơm ngắm trọn quần đảo An Thới.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },

  // [33] Cần Thơ (Hậu Giang cũ & Sóc Trăng cũ)
  {
    destId: 33, place_id: 'poi:cantho:lung-ngoc-hoang', name: 'Khu bảo tồn thiên nhiên Lung Ngọc Hoàng',
    formerProvince: 'Hậu Giang', category: 'tham_quan',
    aliases: ['lung ngoc hoang', 'lung ngoc hoang hau giang'],
    address: 'Phụng Hiệp, khu vực Hậu Giang trước đây, TP. Cần Thơ',
    description: 'Lá phổi xanh ngập nước đặc hữu Tây sông Hậu với rừng tràm nguyên sinh, thảm thực vật phong phú và hàng trăm loài chim nước.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 33, place_id: 'poi:cantho:cho-noi-nga-bay', name: 'Chợ nổi Ngã Bảy',
    formerProvince: 'Hậu Giang', category: 'tham_quan',
    aliases: ['cho noi nga bay', 'nga bay phung hiep', 'nga bay hau giang'],
    address: 'Ngã Bảy, khu vực Hậu Giang trước đây, TP. Cần Thơ',
    description: 'Ngã bảy sông nước giao hội bảy dòng kênh nổi tiếng đi vào bài vọng cổ Tình anh bán chiếu của soạn giả Viễn Châu.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },
  {
    destId: 33, place_id: 'poi:cantho:chua-chen-kieu', name: 'Chùa Chén Kiểu',
    formerProvince: 'Sóc Trăng', category: 'tham_quan',
    aliases: ['chua chen kieu', 'chua salalon', 'chua chen kieu soc trang'],
    address: 'Mỹ Xuyên, khu vực Sóc Trăng trước đây, TP. Cần Thơ',
    description: 'Ngôi chùa Khmer độc đáo có tường ốp từ hàng vạn mảnh chén đĩa sứ rực rỡ tại khu vực Sóc Trăng trước đây.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  },

  // [34] Cà Mau (Bạc Liêu cũ)
  {
    destId: 34, place_id: 'poi:camau:nha-tho-tac-say', name: 'Nhà thờ Tắc Sậy',
    formerProvince: 'Bạc Liêu', category: 'tham_quan',
    aliases: ['nha tho tac say', 'nha tho cha diep', 'tac say bac lieu'],
    address: 'Giá Rai, khu vực Bạc Liêu trước đây, tỉnh Cà Mau',
    description: 'Điểm hành hương công giáo nổi tiếng vùng bán đảo Cà Mau gắn với cha Phanxicô Xaviê Trương Bửu Diệp.',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/', recordOrigin: 'merged_former'
  }
];

/**
 * Deterministic classifier tagging every place in a merged province with its accurate
 * pre-2025 former province (only when determinable from known landmarks/area names).
 */
const FORMER_RULES = {
  3: [ // Tuyên Quang = Tuyên Quang + Hà Giang
    ['Hà Giang', ['dong van', 'lung cu', 'lo lo chai', 'ma pi leng', 'tu san', 'nho que', 'hoang su phi', 'du gia', 'quan ba', 'ha giang', 'vuong chi sinh', 'ho vuong', 'meo vac', 'yen minh']],
    ['Tuyên Quang', ['tan trao', 'na hang', 'lam binh', 'my lam', 'ban ba', 'song long', 'tuyen quang']]
  ],
  7: [ // Lào Cai = Lào Cai + Yên Bái
    ['Yên Bái', ['mu cang chai', 'khau pha', 'tu le', 'thac ba', 'suoi giang', 'tram tau', 'muong lo', 'nghia lo', 'dong cuong', 'yen bai']],
    ['Lào Cai', ['sa pa', 'sapa', 'fansipan', 'bac ha', 'y ty', 'bat xat', 'cat cat', 'den thuong', 'bao ha', 'lao cai']]
  ],
  8: [ // Thái Nguyên = Thái Nguyên + Bắc Kạn
    ['Bắc Kạn', ['ba be', 'puong', 'cho don', 'phja bjooc', 'bac kan', 'bac can']],
    ['Thái Nguyên', ['tan cuong', 'nui coc', 'dinh hoa', 'van hoa cac dan toc', 'phuong hoang', 'mo ga', 'thai hai', 'suoi kem', 'la bang', 'thai nguyen']]
  ],
  9: [ // Phú Thọ = Phú Thọ + Vĩnh Phúc + Hòa Bình
    ['Vĩnh Phúc', ['tam dao', 'tay thien', 'dai lai', 'vinh phuc', 'vinh yen']],
    ['Hòa Bình', ['mai chau', 'ban lac', 'thung khe', 'hoa binh', 'thung nai', 'kim boi', 'hang kia', 'pa co']],
    ['Phú Thọ', ['den hung', 'long coc', 'thanh thuy', 'xuan son', 'viet tri', 'phu tho']]
  ],
  10: [ // Bắc Ninh = Bắc Ninh + Bắc Giang
    ['Bắc Giang', ['vinh nghiem', 'tay yen tu', 'bo da', 'cam son', 'khuon than', 'yen the', 'luc ngan', 'suoi mo', 'bac giang']],
    ['Bắc Ninh', ['den do', 'chua dau', 'phat tich', 'but thap', 'dong ho', 'phu lang', 'kinh bac', 'bac ninh']]
  ],
  12: [ // Hải Phòng = Hải Phòng + Hải Dương
    ['Hải Dương', ['con son', 'kiep bac', 'mao dien', 'chi lang nam', 'chu dau', 'den tranh', 'thanh mai', 'chi linh', 'hai duong']],
    ['Hải Phòng', ['cat ba', 'lan ha', 'do son', 'bach long vi', 'trang trinh', 'nguyen binh khiem', 'nha hat lon', 'ga hai phong', 'hai phong']]
  ],
  13: [ // Hưng Yên = Hưng Yên + Thái Bình
    ['Thái Bình', ['chua keo', 'dong chau', 'con den', 'con vanh', 'tien la', 'dong bang', 'dong xam', 'chieu hoi', 'tam dong', 'thai binh']],
    ['Hưng Yên', ['pho hien', 'chua chuong', 'den mau', 'lang nom', 'chua nom', 'da hoa', 'da trach', 'nhan long', 'hung yen']]
  ],
  14: [ // Ninh Bình = Ninh Bình + Hà Nam + Nam Định
    ['Hà Nam', ['tam chuc', 'dia tang phi lai', 'den truc', 'ngu dong thi son', 'ha nam', 'phu ly']],
    ['Nam Định', ['den tran nam dinh', 'phu day', 'pho minh', 'bui chu', 'phu nhai', 'xuan thuy', 'thinh long', 'quat lam', 'nam dinh']],
    ['Ninh Bình', ['trang an', 'tam coc', 'bich dong', 'hoa lu', 'bai dinh', 'phat diem', 'cuc phuong', 'van long', 'thien ha', 'kim son', 'ninh binh']]
  ],
  18: [ // Quảng Trị = Quảng Trị + Quảng Bình
    ['Quảng Bình', ['phong nha', 'ke bang', 'thien duong', 'nuoc mooc', 'song chay', 'hang toi', 'son doong', 'nhat le', 'dong chau', 'khe nuoc trong', 'quang binh', 'dong hoi']],
    ['Quảng Trị', ['thanh co quang tri', 'vinh moc', 'hien luong', 'ben hai', 'truong son', 'duong 9', 'cua tung', 'cua viet', 'con co', 'la vang', 'van kieu', 'pa ko', 'quang tri']]
  ],
  20: [ // Đà Nẵng = Đà Nẵng + Quảng Nam
    ['Quảng Nam', ['hoi an', 'chua cau', 'tra que', 'bay mau', 'my son', 'cu lao cham', 'quang nam', 'tam ky']],
    ['Đà Nẵng', ['cau rong', 'song han', 'tran thi ly', 'cham', 'cho han', 'con ga', 'son tra', 'linh ung', 'my khe', 'bai but', 'nam o', 'ngu hanh son', 'non nuoc', 'phong nam', 'ba na', 'cau vang', 'than tai', 'gieng troi', 'cay da dai thu', 'sevva', 'ba mua', 'da nang']]
  ],
  22: [ // Quảng Ngãi = Quảng Ngãi + Kon Tum
    ['Kon Tum', ['mang den', 'dak ke', 'pa sy', 'kon tum', 'kon klor', 'bo y', 'nga ba dong duong']],
    ['Quảng Ngãi', ['ly son', 'hang cau', 'to vo', 'thoi loi', 'dao be', 'my khe', 'sa huynh', 'son my', 'thien an', 'chau sa', 'quang ngai']]
  ],
  23: [ // Gia Lai = Gia Lai + Bình Định
    ['Bình Định', ['eo gio', 'ky co', 'ghenh rang', 'tien sa', 'thap doi', 'thap banh it', 'thi nai', 'cu lao xanh', 'hon kho', 'quy nhon', 'binh dinh']],
    ['Gia Lai', ['bien ho', 't nung', 'chu dang ya', 'phu cuong', 'yaly', 'minh thanh', 'pleiku', 'gia lai']]
  ],
  24: [ // Khánh Hòa = Khánh Hòa + Ninh Thuận
    ['Ninh Thuận', ['vinh hy', 'hang rai', 'po klong garai', 'nam cuong', 'vuon nho', 'an hoa', 'nui chua', 'phan rang', 'ninh thuan']],
    ['Khánh Hòa', ['nha trang', 'ponagar', 'hon chong', 'long son', 'hai duong hoc', 'hon mun', 'hon tam', 'bai dai', 'binh ba', 'binh hung', 'van phong', 'nha phu', 'khanh hoa']]
  ],
  25: [ // Đắk Lắk = Đắk Lắk + Phú Yên
    ['Phú Yên', ['ghenh da dia', 'ganh da dia', 'xuan dai', 'o loan', 'bai xep', 'mui dien', 'vung ro', 'thap nhan', 'tuy hoa', 'phu yen']],
    ['Đắk Lắk', ['ho lak', 'yok don', 'dray nur', 'dray sap', 'buon don', 'the gioi ca phe', 'ako dhong', 'ea kao', 'buon ma thuot', 'dak lak']]
  ],
  26: [ // Lâm Đồng = Lâm Đồng + Đắk Nông + Bình Thuận
    ['Đắk Nông', ['ta dung', 'chu bluk', 'dak nong', 'dac nong', 'gia nghia']],
    ['Bình Thuận', ['mui ne', 'doi cat bay', 'bau trang', 'lang chai mui ne', 'po sah inu', 'ke ga', 'phu quy', 'phan thiet', 'binh thuan']],
    ['Lâm Đồng', ['xuan huong', 'tinh yeu', 'datanla', 'langbiang', 'cau dat', 'tuyen lam', 'truc lam', 'ga da lat', 'bidoup', 'pongour', 'thac voi', 'bao loc', 'da lat', 'dalat', 'lam dong']]
  ],
  27: [ // Đồng Nai = Đồng Nai + Bình Phước
    ['Bình Phước', ['bu gia map', 'bu lach', 'ba ra', 'ta thiet', 'dong xoai', 'binh phuoc']],
    ['Đồng Nai', ['cat tien', 'bau sau', 'giang dien', 'da han', 'tri an', 'dao o', 'dong truong', 'buu long', 'chua chan', 'suoi vong', 'tran bien', 'hang gon', 'chien khu d', 'tan hiep', 'dong nai']]
  ],
  28: [ // TP. Hồ Chí Minh = TP. Hồ Chí Minh + Bình Dương + Bà Rịa - Vũng Tàu
    ['Bình Dương', ['dai nam', 'thien hau binh duong', 'lai thieu', 'thu dau mot', 'binh duong']],
    ['Bà Rịa - Vũng Tàu', ['bai sau', 'bai truoc', 'hai dang vung tau', 'chua kito', 'nghinh phong', 'ho tram', 'ho coc', 'con dao', 'vung tau', 'ba ria']],
    ['TP. Hồ Chí Minh', ['ben thanh', 'dinh doc lap', 'duc ba', 'buu dien trung tam', 'nguyen hue', 'chung tich chien tranh', 'landmark 81', 'cu chi', 'can gio', 'thanh an', 'binh quoi', 'dam sen', 'sai gon', 'ho chi minh']]
  ],
  29: [ // Tây Ninh = Tây Ninh + Long An
    ['Long An', ['tan lap', 'vam nhut tao', 'nha tram cot', 'long an', 'tan an', 'moc hoa']],
    ['Tây Ninh', ['ba den', 'tay bo da son', 'cao dai', 'go ken', 'dau tieng', 'lo go', 'xa mat', 'long dien son', 'ma thien lanh', 'trung uong cuc', 'tua hai', 'chop mat', 'tay ninh']]
  ],
  30: [ // Đồng Tháp = Đồng Tháp + Tiền Giang
    ['Tiền Giang', ['dong hoa hiep', 'thoi son', 'go cong', 'vinh trang', 'cai be', 'dong tam', 'tan thanh', 'my tho', 'tien giang']],
    ['Đồng Tháp', ['tram chim', 'gao giong', 'xeo quyt', 'go thap', 'sa dec', 'huynh thuy le', 'nguyen sinh sac', 'cao lanh', 'dong thap']]
  ],
  31: [ // Vĩnh Long = Vĩnh Long + Bến Tre + Trà Vinh
    ['Bến Tre', ['con phung', 'con bung', 'lan vuong', 'cai mon', 'ben tre']],
    ['Trà Vinh', ['ao ba om', 'chua ang', 'ba dong', 'con chim', 'chua hang', 'vam ray', 'tra vinh']],
    ['Vĩnh Long', ['an binh', 'cu lao dai', 'mang thit', 'van thanh mieu', 'pham hung', 'vo van kiet', 'vinh long']]
  ],
  32: [ // An Giang = An Giang + Kiên Giang
    ['Kiên Giang', ['phu quoc', 'ha tien', 'nam du', 'hon son', 'hai tac', 'bai sao', 'hon thom', 'kien giang', 'rach gia']],
    ['An Giang', ['nui sam', 'ba chua xu', 'thoai ngoc hau', 'tay an', 'nui cam', 'tra su', 'oc eo', 'ba the', 'mubarak', 'chau doc', 'an giang']]
  ],
  33: [ // Cần Thơ = Cần Thơ + Sóc Trăng + Hậu Giang
    ['Sóc Trăng', ['som rong', 'chua doi', 'khleang', 'chen kieu', 'soc trang']],
    ['Hậu Giang', ['lung ngoc hoang', 'nga bay', 'vi thanh', 'hau giang']],
    ['Cần Thơ', ['ninh kieu', 'cai rang', 'binh thuy', 'con son', 'bang lang', 'phong dien', 'bao tang can tho', 'can tho']]
  ],
  34: [ // Cà Mau = Cà Mau + Bạc Liêu
    ['Bạc Liêu', ['cong tu bac lieu', 'dien gio bac lieu', 'cao van lau', 'don ca tai tu', 'tac say', 'bac lieu']],
    ['Cà Mau', ['mui ca mau', 'khai long', 'u minh ha', 'hon da bac', 'vuong tom', 'ca mau']]
  ]
};

function inferFormerProvince(destId, name, address = '', desc = '') {
  const unit = getUnitByDestinationId(destId);
  if (!unit) return null;
  if (!unit.merged) return unit.formerUnits[0]?.name || unit.name;
  const hay = normalizeAdminText(`${name} ${address}`);
  const rules = FORMER_RULES[Number(destId)] || [];
  for (const [formerName, keywords] of rules) {
    if (keywords.some(kw => hay.includes(kw))) return formerName;
  }
  const hayDesc = normalizeAdminText(desc);
  for (const [formerName, keywords] of rules) {
    if (keywords.some(kw => hayDesc.includes(kw))) return formerName;
  }
  return null;
}

function loadGeoChecker() {
  if (!fs.existsSync(GEO_PATH)) return () => true;
  const geo = JSON.parse(fs.readFileSync(GEO_PATH, 'utf8'));
  const byDest = new Map(geo.features.map(f => [f.properties.destination_id, f]));

  const haversineKm = (lat1, lng1, lat2, lng2) => {
    const rad = v => v * Math.PI / 180;
    const dLat = rad(lat2 - lat1), dLng = rad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(Math.min(1, a)));
  };
  const pointInRing = (pt, ring) => {
    const [x, y] = pt;
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-15) + xi)) inside = !inside;
    }
    return inside;
  };
  return (lat, lng, destId) => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
    const feat = byDest.get(Number(destId));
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
  };
}

function loadVerifiedCoords() {
  if (!fs.existsSync(VERIFIED_COORDS_PATH)) return new Map();
  const raw = JSON.parse(fs.readFileSync(VERIFIED_COORDS_PATH, 'utf8'));
  const map = new Map();
  for (const [k, v] of Object.entries(raw.places || {})) {
    map.set(k, v);
  }
  return map;
}

function lookupVerifiedCoord(verifiedMap, destId, name, aliases = []) {
  const keys = [
    `${destId}:${normalizeAdminText(name)}`,
    ...aliases.map(a => `${destId}:${normalizeAdminText(a)}`)
  ];
  for (const k of keys) {
    if (verifiedMap.has(k)) return verifiedMap.get(k);
  }
  // Also allow matching clean core within same destId when unambiguous
  const norm = normalizeAdminText(name);
  for (const [k, v] of verifiedMap.entries()) {
    if (!k.startsWith(`${destId}:`)) continue;
    const vn = normalizeAdminText(v.name);
    if (vn === norm || (vn.length >= 6 && norm.includes(vn)) || (norm.length >= 6 && vn.includes(norm))) {
      return v;
    }
  }
  return null;
}

function isSyntheticSeedRow(placeId) {
  return /^poi:\d+:(?:att|cui):\d+$/.test(String(placeId || ''));
}

function canonicalCoreName(name) {
  return normalizeAdminText(name)
    .replace(/^(?:khu du lich quoc gia|khu du lich sinh thai|khu du lich|khu di tich lich su quoc gia dac biet|khu di tich quoc gia dac biet|khu di tich lich su|khu di tich|quan the danh thang|quan the di tich|bai bien|bai tam|bien|nui|dinh|chua|den|sun world)\s+/i, '')
    .trim();
}

function buildPlaceAliases(name, formerProvince, destName, extra = []) {
  const set = new Set();
  const add = v => {
    const s = String(v || '').trim();
    if (s) set.add(s);
  };
  extra.forEach(add);
  const norm = normalizeAdminText(name);
  if (norm) add(norm);
  if (formerProvince) {
    add(`${name} ${formerProvince}`);
    add(`${norm} ${normalizeAdminText(formerProvince)}`);
  }
  if (destName) {
    add(`${norm} ${normalizeAdminText(destName)}`);
  }
  if (norm.includes('con son') && Number(destName === 'Hải Phòng')) {
    add('con son kiep bac');
    add('chua con son');
  }
  return [...set];
}

async function runAdmin2025Import(db, options = {}) {
  const { silent = false } = options;
  const log = (...args) => { if (!silent) console.log(...args); };

  // 1. Ensure schema + reference tables + travel-map normalization
  const mapNormStats = await migrateAdminSchema(db);
  const isNearOrInside = loadGeoChecker();
  const verifiedCoords = loadVerifiedCoords();

  // Capture BEFORE counts per destination_id (active non-cuisine places)
  const beforeCounts = new Map();
  for (const u of ADMIN_UNITS_34) beforeCounts.set(u.destinationId, 0);
  const existingRowsBefore = await db.all(`
    SELECT place_id, name, destination_id, destination_name, is_active
    FROM candidate_places
    WHERE place_id NOT LIKE '%:cui:%'
  `);
  for (const r of existingRowsBefore) {
    if (!r.is_active) continue;
    const dId = r.destination_id || (normalizeAdminText(r.destination_name).includes('binh thuan') ? 26 : null);
    if (dId && beforeCounts.has(dId)) beforeCounts.set(dId, beforeCounts.get(dId) + 1);
  }

  const sourceJson = JSON.stringify(ADMIN_REFORM_META);

  await db.transaction(async () => {
    // 2. Fix orphaned Bình Thuận POIs -> Lâm Đồng (dest 26)
    await db.run(`
      UPDATE candidate_places
      SET destination_id = 26,
          destination_name = 'Lâm Đồng',
          former_province = 'Bình Thuận',
          updated_at = datetime('now','localtime')
      WHERE destination_id IS NULL
        AND lower(destination_name) LIKE '%bình thuận%'
    `);

    // 3. Clean & update all 34 destinations (admin metadata, cleaned + merged attractions, natural overviews)
    const destRows = await db.all('SELECT * FROM destinations ORDER BY id ASC');
    const updateDest = `
      UPDATE destinations
      SET admin_code = @admin_code,
          map_code = @map_code,
          official_name = @official_name,
          former_provinces = @former_provinces,
          admin_source = @admin_source,
          overview = @overview,
          sections = @sections,
          attractions = @attractions,
          updated_at = datetime('now','localtime')
      WHERE id = @id
    `;

    for (const dest of destRows) {
      const unit = getUnitByDestinationId(dest.id);
      if (!unit) continue;

      let atts = [];
      try { atts = JSON.parse(dest.attractions || '[]'); } catch { atts = []; }
      // Remove 5 scrape junk items
      const cleanedAtts = atts.filter(item => {
        const n = typeof item === 'string' ? item : item?.name;
        return n && !SCRAPE_JUNK_NAMES.has(normalizeAdminText(n));
      });

      // Ensure curated additions for this province are also present in destinations.attractions
      const existingAttNorms = new Set(
        cleanedAtts.map(a => normalizeAdminText(typeof a === 'string' ? a : a?.name))
      );
      for (const add of CURATED_ADDITIONS.filter(c => c.destId === dest.id)) {
        const norm = normalizeAdminText(add.name);
        if (!existingAttNorms.has(norm)) {
          cleanedAtts.push({
            name: add.name,
            desc: add.description,
            formerProvince: add.formerProvince,
            placeId: add.place_id
          });
          existingAttNorms.add(norm);
        }
      }

      // Update overview & sections.lead with natural 2025 intro while preserving all other sections
      const introText = PROVINCE_INTROS_2025[dest.id]?.overview || dest.overview;
      let sectionsObj = {};
      try { sectionsObj = JSON.parse(dest.sections || '{}') || {}; } catch { sectionsObj = {}; }
      if (introText) sectionsObj.lead = introText;

      await db.run(updateDest, {
        id: dest.id,
        admin_code: unit.adminCode,
        map_code: unit.mapCode,
        official_name: unit.officialName,
        former_provinces: JSON.stringify(unit.formerUnits.map(f => f.name)),
        admin_source: sourceJson,
        overview: introText,
        sections: JSON.stringify(sectionsObj),
        attractions: JSON.stringify(cleanedAtts)
      });
    }

    // 4. Deactivate scrape-junk rows in candidate_places (never delete IDs that might be referenced)
    const allCps = await db.all('SELECT * FROM candidate_places');
    const deactivateStmt = "UPDATE candidate_places SET is_active = 0, updated_at = datetime('now','localtime') WHERE place_id = ?";
    for (const row of allCps) {
      if (SCRAPE_JUNK_NAMES.has(normalizeAdminText(row.name))) {
        await db.run(deactivateStmt, row.place_id);
      }
    }

    // 5. Upsert curated former-province & overview additions
    const upsertCurated = `
      INSERT INTO candidate_places (
        place_id, name, destination_id, destination_name, category,
        lat, lng, address, avg_cost_vnd, avg_duration_min,
        opening_hours, best_time, tags, rating, image_url, description,
        aliases, former_province, coord_status, source_name, source_url,
        checked_at, record_origin, tourism_url, is_active
      ) VALUES (
        @place_id, @name, @destination_id, @destination_name, @category,
        @lat, @lng, @address, @avg_cost_vnd, @avg_duration_min,
        @opening_hours, @best_time, @tags, @rating, @image_url, @description,
        @aliases, @former_province, @coord_status, @source_name, @source_url,
        @checked_at, @record_origin, @tourism_url, 1
      )
      ON CONFLICT(place_id) DO UPDATE SET
        name = excluded.name,
        destination_id = excluded.destination_id,
        destination_name = excluded.destination_name,
        category = excluded.category,
        lat = COALESCE(excluded.lat, candidate_places.lat),
        lng = COALESCE(excluded.lng, candidate_places.lng),
        address = excluded.address,
        description = excluded.description,
        aliases = excluded.aliases,
        former_province = excluded.former_province,
        coord_status = CASE WHEN excluded.coord_status = 'verified' THEN 'verified' ELSE candidate_places.coord_status END,
        source_name = COALESCE(excluded.source_name, candidate_places.source_name),
        source_url = COALESCE(excluded.source_url, candidate_places.source_url),
        checked_at = excluded.checked_at,
        record_origin = excluded.record_origin,
        tourism_url = excluded.tourism_url,
        is_active = 1,
        updated_at = datetime('now','localtime')
    `;

    const destById = new Map((await db.all('SELECT id, name, image_url FROM destinations')).map(d => [d.id, d]));

    for (const item of CURATED_ADDITIONS) {
      const dest = destById.get(item.destId);
      if (!dest) continue;
      // Check if an identical active place already exists in this destination (other than this place_id)
      const dupCheck = (await db.all(`
        SELECT place_id, name FROM candidate_places
        WHERE destination_id = ? AND place_id != ? AND is_active = 1
      `, item.destId, item.place_id))
        .find(r => normalizeAdminText(r.name) === normalizeAdminText(item.name));
      if (dupCheck && !isSyntheticSeedRow(dupCheck.place_id)) continue;

      const vc = lookupVerifiedCoord(verifiedCoords, item.destId, item.name, item.aliases);
      const hasValidCoord = Boolean(vc && isNearOrInside(vc.lat, vc.lng, item.destId));
      const aliases = buildPlaceAliases(item.name, item.formerProvince, dest.name, item.aliases);

      await db.run(upsertCurated, {
        place_id: item.place_id,
        name: item.name,
        destination_id: item.destId,
        destination_name: dest.name,
        category: item.category || 'tham_quan',
        lat: hasValidCoord ? vc.lat : null,
        lng: hasValidCoord ? vc.lng : null,
        address: item.address,
        avg_cost_vnd: item.avg_cost_vnd || 0,
        avg_duration_min: item.avg_duration_min || 90,
        opening_hours: item.opening_hours || '07:00 - 18:00',
        best_time: item.best_time || 'Cả ngày',
        tags: JSON.stringify(['tham quan', 'văn hóa', dest.name.toLowerCase(), (item.formerProvince || '').toLowerCase()].filter(Boolean)),
        rating: item.rating || 4.7,
        image_url: dest.image_url || 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80',
        description: item.description,
        aliases: JSON.stringify(aliases),
        former_province: item.formerProvince,
        coord_status: hasValidCoord ? 'verified' : 'missing',
        source_name: hasValidCoord ? `${item.sourceName} / ${vc.sourceName}` : item.sourceName,
        source_url: hasValidCoord ? vc.sourceUrl : item.sourceUrl,
        checked_at: CHECKED_AT,
        record_origin: item.recordOrigin,
        tourism_url: `/destination-detail.html?id=${item.destId}`
      });

      if (dupCheck && isSyntheticSeedRow(dupCheck.place_id)) {
        await db.run(deactivateStmt, dupCheck.place_id);
      }
    }

    // 6. Enrich & verify coordinates across ALL candidate_places (remove ALL fake jitter coords!)
    const rows = await db.all('SELECT * FROM candidate_places ORDER BY place_id ASC');
    const updatePlace = `
      UPDATE candidate_places
      SET destination_name = @destination_name,
          former_province = @former_province,
          aliases = @aliases,
          lat = @lat,
          lng = @lng,
          coord_status = @coord_status,
          source_name = COALESCE(@source_name, source_name),
          source_url = COALESCE(@source_url, source_url),
          checked_at = @checked_at,
          tourism_url = @tourism_url,
          updated_at = datetime('now','localtime')
      WHERE place_id = @place_id
    `;

    for (const row of rows) {
      if (!row.is_active) continue;
      const dest = destById.get(row.destination_id);
      const destName = dest ? dest.name : row.destination_name;
      const former = row.former_province || inferFormerProvince(row.destination_id, row.name, row.address, row.description);
      let existingAliases = [];
      try { existingAliases = JSON.parse(row.aliases || '[]'); } catch { existingAliases = []; }
      const aliases = buildPlaceAliases(row.name, former, destName, existingAliases);

      let lat = row.lat;
      let lng = row.lng;
      let coordStatus = row.coord_status || 'missing';
      let sourceName = row.source_name;
      let sourceUrl = row.source_url;

      if (isSyntheticSeedRow(row.place_id)) {
        // Synthetic poi:<id>:att/cui rows previously had fake trigonometric jitter around province center.
        // Replace strictly with polygon-verified real coordinates, or NULL if unverified!
        const vc = lookupVerifiedCoord(verifiedCoords, row.destination_id, row.name, aliases);
        if (vc && isNearOrInside(vc.lat, vc.lng, row.destination_id)) {
          lat = vc.lat;
          lng = vc.lng;
          coordStatus = 'verified';
          sourceName = vc.sourceName;
          sourceUrl = vc.sourceUrl;
        } else {
          lat = null;
          lng = null;
          coordStatus = 'missing';
          sourceName = sourceName || 'Travel Trip Catalog (chưa xác minh tọa độ)';
          sourceUrl = sourceUrl || null;
        }
      } else {
        // Curated POI or admin POI
        const vc = lookupVerifiedCoord(verifiedCoords, row.destination_id, row.name, aliases);
        if (Number.isFinite(lat) && Number.isFinite(lng) && isNearOrInside(lat, lng, row.destination_id)) {
          coordStatus = 'verified';
          sourceName = sourceName || 'Travel Trip Curated POI (GeoJSON verified)';
          sourceUrl = sourceUrl || (vc ? vc.sourceUrl : null);
        } else if (vc && isNearOrInside(vc.lat, vc.lng, row.destination_id)) {
          lat = vc.lat;
          lng = vc.lng;
          coordStatus = 'verified';
          sourceName = sourceName ? `${sourceName} / ${vc.sourceName}` : vc.sourceName;
          sourceUrl = vc.sourceUrl;
        } else {
          lat = null;
          lng = null;
          coordStatus = 'missing';
        }
      }

      await db.run(updatePlace, {
        place_id: row.place_id,
        destination_name: destName,
        former_province: former,
        aliases: JSON.stringify(aliases),
        lat,
        lng,
        coord_status: coordStatus,
        source_name: sourceName,
        source_url: sourceUrl,
        checked_at: CHECKED_AT,
        tourism_url: row.destination_id ? `/destination-detail.html?id=${row.destination_id}` : null
      });
    }

    // 7. Deduplicate within the SAME destination_id + former_province:
    //    If a curated POI (`poi:danang:*`, `poi:hanoi:*`, `poi:dalat:*`, `poi:tphcm:*`, `poi:binhthuan:*`, etc.)
    //    matches an auto-generated `poi:<destId>:att:*` row on normalized core name, merge aliases & deactivate synthetic dup.
    const activeNonCui = await db.all(`
      SELECT * FROM candidate_places
      WHERE is_active = 1 AND place_id NOT LIKE '%:cui:%'
      ORDER BY CASE WHEN place_id GLOB 'poi:[0-9]*:att:*' THEN 1 ELSE 0 END ASC, place_id ASC
    `);

    const canonicalByDestCore = new Map();
    const updateAliasStmt = "UPDATE candidate_places SET aliases = ?, updated_at = datetime('now','localtime') WHERE place_id = ?";

    for (const row of activeNonCui) {
      const core = canonicalCoreName(row.name);
      if (!core) continue;
      // Distinct identity key includes destination_id + normalized core name
      const key = `${row.destination_id}:${core}`;
      if (!canonicalByDestCore.has(key)) {
        canonicalByDestCore.set(key, row);
      } else {
        const keeper = canonicalByDestCore.get(key);
        // Never merge two distinct places if their former_province explicitly differs
        if (keeper.former_province && row.former_province && keeper.former_province !== row.former_province) {
          continue;
        }
        // Only auto-deactivate synthetic att rows duplicating a curated record (or exact name dup)
        const exactSame = normalizeAdminText(keeper.name) === normalizeAdminText(row.name);
        if (isSyntheticSeedRow(row.place_id) || exactSame) {
          let kAliases = [];
          let rAliases = [];
          try { kAliases = JSON.parse(keeper.aliases || '[]'); } catch { }
          try { rAliases = JSON.parse(row.aliases || '[]'); } catch { }
          const mergedAliases = [...new Set([...kAliases, row.name, normalizeAdminText(row.name), ...rAliases])];
          await db.run(updateAliasStmt, JSON.stringify(mergedAliases), keeper.place_id);
          await db.run(deactivateStmt, row.place_id);
        }
      }
    }
  })();

  // 7b. Normalize categories, eco tags, former_province_code, and complex/sub-attraction links
  await auditAndNormalizeCandidatePlaces(db);

  // 7c. Sync curated famous landmarks & verified place images (preserves admin-edited/locked fields)
  await runVerifiedMediaSync(db, { quiet: silent });

  // 8. Compute accurate statistics per province (active non-cuisine tourism places)
  const stats = [];
  for (const unit of ADMIN_UNITS_34) {
    const afterRows = await db.all(`
      SELECT place_id, name, former_province, coord_status, record_origin, lat, lng
      FROM candidate_places
      WHERE destination_id = ? AND is_active = 1 AND place_id NOT LIKE '%:cui:%'
    `, unit.destinationId);

    const addedNew = afterRows.filter(r => r.record_origin === 'merged_former' || r.record_origin === 'added_verified').length;
    const missingCoords = afterRows.filter(r => r.coord_status !== 'verified' || r.lat == null || r.lng == null).length;

    stats.push({
      destinationId: unit.destinationId,
      adminCode: unit.adminCode,
      mapCode: unit.mapCode,
      name: unit.name,
      officialName: unit.officialName,
      formerUnits: unit.formerUnits.map(f => f.name),
      beforeCount: beforeCounts.get(unit.destinationId) || 0,
      afterCount: afterRows.length,
      addedNew,
      verifiedCoords: afterRows.length - missingCoords,
      missingCoords
    });
  }

  log(`✅ Admin 2025 import completed. Travel-map normalized: ${JSON.stringify(mapNormStats)}`);
  return { mapNormStats, stats };
}

/**
 * Real-time helper called by Admin destination create/update/delete routes so edits
 * immediately reflect in unified search (`candidate_places`) and AI services.
 */
async function syncDestinationAttractionsToCandidatePlaces(db, destinationId) {
  const dest = await db.get('SELECT * FROM destinations WHERE id = ?', destinationId);
  if (!dest) return;
  if (!dest.is_active) {
    await db.run("UPDATE candidate_places SET is_active = 0, updated_at = datetime('now','localtime') WHERE destination_id = ?", destinationId);
    return;
  }

  let atts = [];
  try { atts = JSON.parse(dest.attractions || '[]'); } catch { atts = []; }
  const seenNames = new Set();

  const { normalizeTourismTypesList, TOURISM_TYPE_MAP } = require('../database/tourism-types-config');

  const upsertAdminAtt = `
    INSERT INTO candidate_places (
      place_id, name, destination_id, destination_name, category,
      lat, lng, address, avg_cost_vnd, avg_duration_min,
      tags, rating, image_url, description,
      aliases, former_province, coord_status, source_name, checked_at, record_origin, tourism_url, tourism_types_json, is_active
    ) VALUES (
      @place_id, @name, @destination_id, @destination_name, 'tham_quan',
      @lat, @lng, @address, 0, 90,
      @tags, 4.5, @image_url, @description,
      @aliases, @former_province, @coord_status, 'Admin Portal', date('now','localtime'), 'admin', @tourism_url, @tourism_types_json, 1
    )
    ON CONFLICT(place_id) DO UPDATE SET
      name = excluded.name,
      destination_name = excluded.destination_name,
      lat = COALESCE(excluded.lat, candidate_places.lat),
      lng = COALESCE(excluded.lng, candidate_places.lng),
      address = COALESCE(excluded.address, candidate_places.address),
      description = COALESCE(excluded.description, candidate_places.description),
      image_url = CASE
        WHEN excluded.image_url IS NOT NULL AND excluded.image_url != '' AND excluded.image_url NOT LIKE '%images.unsplash.com%'
        THEN excluded.image_url
        ELSE candidate_places.image_url
      END,
      aliases = excluded.aliases,
      tags = excluded.tags,
      former_province = COALESCE(excluded.former_province, candidate_places.former_province),
      tourism_types_json = CASE
        WHEN excluded.tourism_types_json IS NOT NULL AND length(excluded.tourism_types_json) > 2
          THEN excluded.tourism_types_json
        ELSE candidate_places.tourism_types_json
      END,
      coord_status = CASE WHEN excluded.lat IS NOT NULL AND excluded.lng IS NOT NULL THEN 'verified' ELSE candidate_places.coord_status END,
      is_active = 1,
      updated_at = datetime('now','localtime')
  `;

  await db.transaction(async () => {
    const existingRows = await db.all('SELECT place_id, name FROM candidate_places WHERE destination_id = ? AND is_active = 1', destinationId);
    const existingByNorm = new Map(existingRows.map(r => [normalizeAdminText(r.name), r.place_id]));

    await Promise.all(atts.map(async (att, idx) => {
      const name = (typeof att === 'string' ? att : att?.name || '').trim();
      const norm = normalizeAdminText(name);
      if (!name || !norm || seenNames.has(norm) || SCRAPE_JUNK_NAMES.has(norm)) return;
      seenNames.add(norm);

      const existingId = (typeof att === 'object' && att?.placeId) || existingByNorm.get(norm);
      const slug = norm.replace(/\s+/g, '-').slice(0, 48);
      const placeId = existingId || `poi:admin:${destinationId}:${slug || idx}`;
      const lat = typeof att === 'object' && Number.isFinite(Number(att.lat)) ? Number(att.lat) : null;
      const lng = typeof att === 'object' && Number.isFinite(Number(att.lng)) ? Number(att.lng) : null;
      const former = (typeof att === 'object' && att.formerProvince) || inferFormerProvince(destinationId, name, att?.address || '', att?.desc || '');
      const aliases = buildPlaceAliases(name, former, dest.name, Array.isArray(att?.aliases) ? att.aliases : []);
      const attTypes = normalizeTourismTypesList(typeof att === 'object' ? (att.tourismTypes || att.tourism_types) : []);
      const attTypeNames = attTypes.map((c) => TOURISM_TYPE_MAP.get(c)?.name).filter(Boolean);

      await db.run(upsertAdminAtt, {
        place_id: placeId,
        name,
        destination_id: destinationId,
        destination_name: dest.name,
        lat,
        lng,
        address: (typeof att === 'object' && att.address) || `${name}, ${dest.location || dest.name}`,
        tags: JSON.stringify([...new Set(['tham quan', dest.name.toLowerCase(), (former || '').toLowerCase(), ...attTypes, ...attTypeNames].filter(Boolean))]),
        image_url: (typeof att === 'object' && att.image && !/images\.unsplash\.com/i.test(att.image)) ? att.image : null,
        description: (typeof att === 'object' && att.desc) || `Điểm tham quan ${name} tại ${dest.name}.`,
        aliases: JSON.stringify(aliases),
        former_province: former,
        coord_status: lat != null && lng != null ? 'verified' : 'missing',
        tourism_url: `/destination-detail.html?id=${destinationId}`,
        tourism_types_json: JSON.stringify(attTypes)
      });
    }));

    // Update destination_name across all places of this destination in case admin renamed it
    await db.run("UPDATE candidate_places SET destination_name = ?, updated_at = datetime('now','localtime') WHERE destination_id = ?", dest.name, destinationId);
  })();
}

async function main() {
  const args = process.argv.slice(2);
  const dbFlagIdx = args.indexOf('--db');
  const dbPath = dbFlagIdx !== -1 && args[dbFlagIdx + 1]
    ? path.resolve(args[dbFlagIdx + 1])
    : (process.env.TRAVEL_TRIP_DB_PATH
      ? path.resolve(process.env.TRAVEL_TRIP_DB_PATH)
      : path.join(__dirname, '..', 'database', 'travelmate.db'));
  const showStats = args.includes('--stats');

  const db = openLocalDatabase(dbPath);
  await db.pragma('journal_mode = WAL');
  await db.pragma('foreign_keys = ON');

  const result = await runAdmin2025Import(db);
  if (showStats) {
    const totals = result.stats.reduce((acc, s) => ({
      before: acc.before + s.beforeCount,
      after: acc.after + s.afterCount,
      added: acc.added + s.addedNew,
      verified: acc.verified + s.verifiedCoords,
      missing: acc.missing + s.missingCoords
    }), { before: 0, after: 0, added: 0, verified: 0, missing: 0 });
    console.log(JSON.stringify({ totals, stats: result.stats }, null, 2));
  }
  db.close();
}

if (require.main === module) main().catch(err => { console.error(err); process.exitCode = 1; });

module.exports = {
  runAdmin2025Import,
  syncDestinationAttractionsToCandidatePlaces,
  inferFormerProvince
};
