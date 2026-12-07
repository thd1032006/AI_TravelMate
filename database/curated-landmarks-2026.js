'use strict';

/**
 * database/curated-landmarks-2026.js
 * Verified famous tourism landmarks across Vietnam's 34 administrative units
 * (Nghị quyết 202/2025/QH15 & QĐ 19/2025/QĐ-TTg), filling coverage gaps in
 * underrepresented merged former areas and national/UNESCO heritage sites.
 *
 * All records use stable `place_id` keys so repeated sync runs are 100% idempotent,
 * never duplicate existing records, and never overwrite admin-edited/locked fields.
 */

const CURATED_LANDMARKS_2026 = [
  // [1] Hà Nội
  {
    destId: 1, place_id: 'poi:hanoi:cau-long-bien', name: 'Cầu Long Biên',
    formerProvince: 'Hà Nội', formerCode: '01', category: 'tham_quan',
    aliases: ['cau long bien', 'long bien bridge', 'cau paul doumer'],
    address: 'Nối quận Hoàn Kiếm và quận Long Biên, Thành phố Hà Nội',
    description: 'Cây cầu thép lịch sử bắc qua sông Hồng khánh thành năm 1902, chứng nhân lịch sử của Thủ đô Hà Nội và điểm ngắm hoàng hôn nổi tiếng.',
    wikiTitle: 'Cầu Long Biên',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 1, place_id: 'poi:hanoi:nha-hat-lon-ha-noi', name: 'Nhà hát Lớn Hà Nội',
    formerProvince: 'Hà Nội', formerCode: '01', category: 'tham_quan',
    aliases: ['nha hat lon ha noi', 'hanoi opera house', 'quang truong cach mang thang tam'],
    address: 'Số 1 Tràng Tiền, quận Hoàn Kiếm, Thành phố Hà Nội',
    description: 'Công trình kiến trúc tân cổ điển Pháp khánh thành năm 1911 lấy cảm hứng từ Nhà hát Opéra Garnier Paris, trung tâm nghệ thuật biểu diễn của Thủ đô.',
    wikiTitle: 'Nhà hát Lớn Hà Nội',
    sourceName: 'Cổng Thông tin Du lịch Hà Nội', sourceUrl: 'https://visithanoi.vn/'
  },
  {
    destId: 1, place_id: 'poi:hanoi:chua-tran-quoc', name: 'Chùa Trấn Quốc',
    formerProvince: 'Hà Nội', formerCode: '01', category: 'tham_quan',
    aliases: ['chua tran quoc', 'tran quoc pagoda', 'chua tran quoc ho tay'],
    address: 'Đường Thanh Niên, quận Tây Hồ, Thành phố Hà Nội',
    description: 'Ngôi chùa cổ lâu đời bậc nhất Thăng Long – Hà Nội (từ thế kỷ VI) nằm trên bán đảo nhỏ bên Hồ Tây với Bảo tháp Lục Độ Đài Sen 11 tầng.',
    wikiTitle: 'Chùa Trấn Quốc',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [3] Tuyên Quang (Hà Giang cũ + Tuyên Quang cũ)
  {
    destId: 3, place_id: 'poi:tuyenquang:cong-troi-quan-ba', name: 'Cổng Trời Quản Bạ & Núi Đôi Cô Tiên',
    formerProvince: 'Hà Giang', formerCode: '02', category: 'tham_quan',
    aliases: ['cong troi quan ba', 'nui doi quan ba', 'nui doi co tien', 'quan ba ha giang'],
    address: 'Thị trấn Tam Sơn, khu vực Quản Bạ (Hà Giang trước đây), tỉnh Tuyên Quang',
    description: 'Cửa ngõ lên Cao nguyên đá Đồng Văn ở độ cao hơn 1.500 m, nổi tiếng với tầm nhìn toàn cảnh Núi Đôi Cô Tiên và thung lũng Tam Sơn.',
    wikiTitle: 'Núi Đôi Quản Bạ',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 3, place_id: 'poi:tuyenquang:thanh-nha-mac-tuyen-quang', name: 'Thành nhà Mạc Tuyên Quang',
    formerProvince: 'Tuyên Quang', formerCode: '08', category: 'tham_quan',
    aliases: ['thanh nha mac', 'thanh tuyen quang', 'di tich thanh nha mac'],
    address: 'Phường Tân Quang, trung tâm tỉnh Tuyên Quang',
    description: 'Di tích lịch sử kiến trúc quân sự xây dựng từ thế kỷ XVI dưới triều Mạc ngay trung tâm thành phố Tuyên Quang bên bờ sông Lô.',
    wikiTitle: 'Thành nhà Mạc (Tuyên Quang)',
    sourceName: 'Cổng Thông tin Du lịch Tuyên Quang', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [7] Lào Cai (Lào Cai cũ + Yên Bái cũ)
  {
    destId: 7, place_id: 'poi:laocai:nha-tho-da-sa-pa', name: 'Nhà thờ Đá Sa Pa',
    formerProvince: 'Lào Cai', formerCode: '10', category: 'tham_quan',
    aliases: ['nha tho da sa pa', 'nha tho duc ba man coi sa pa', 'sapa stone church'],
    address: 'Trung tâm thị xã Sa Pa, tỉnh Lào Cai',
    description: 'Công trình kiến trúc Gothic bằng đá đẽo xây dựng từ năm 1895, biểu tượng trung tâm quảng trường Sa Pa.',
    wikiTitle: 'Nhà thờ đá Sa Pa',
    sourceName: 'Cổng Thông tin Du lịch Lào Cai', sourceUrl: 'https://dulichlaocai.vn/'
  },
  {
    destId: 7, place_id: 'poi:laocai:thung-lung-muong-hoa', name: 'Thung lũng Mường Hoa',
    formerProvince: 'Lào Cai', formerCode: '10', category: 'tham_quan',
    aliases: ['thung lung muong hoa', 'bai da co sa pa', 'muong hoa valley'],
    address: 'Khu vực Tả Van – Lao Chải, Sa Pa, tỉnh Lào Cai',
    description: 'Thung lũng ruộng bậc thang tuyệt đẹp bên dòng suối Mường Hoa cùng Di tích quốc gia Bãi đá cổ Sa Pa.',
    wikiTitle: 'Bãi đá cổ Sa Pa',
    sourceName: 'Cổng Thông tin Du lịch Lào Cai', sourceUrl: 'https://dulichlaocai.vn/'
  },
  {
    destId: 7, place_id: 'poi:laocai:suoi-khoang-nong-tram-tau', name: 'Suối khoáng nóng Trạm Tấu',
    formerProvince: 'Yên Bái', formerCode: '15', category: 'thu_gian',
    aliases: ['suoi khoang nong tram tau', 'tram tau yen bai'],
    address: 'Khu vực Trạm Tấu (Yên Bái trước đây), tỉnh Lào Cai',
    description: 'Mạch suối khoáng nóng tự nhiên giữa thung lũng ruộng bậc thang Tây Bắc, điểm nghỉ dưỡng săn mây nổi tiếng khu vực Yên Bái trước đây.',
    wikiTitle: 'Trạm Tấu',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [8] Thái Nguyên (Bắc Kạn cũ underrepresented!)
  {
    destId: 8, place_id: 'poi:thainguyen:thac-dau-dang', name: 'Thác Đầu Đẳng',
    formerProvince: 'Bắc Kạn', formerCode: '06', category: 'tham_quan',
    aliases: ['thac dau dang', 'thac dau dang ba be', 'thac dau dang bac kan'],
    address: 'Vườn quốc gia Ba Bể, khu vực Bắc Kạn trước đây, tỉnh Thái Nguyên',
    description: 'Con thác hùng vĩ dài hơn 1 km trên dòng sông Năng đổ qua nhiều bậc đá lớn nằm trong quần thể Vườn quốc gia Ba Bể.',
    wikiTitle: 'Thác Đầu Đẳng',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 8, place_id: 'poi:thainguyen:ao-tien-ba-be', name: 'Ao Tiên – Hồ Ba Bể',
    formerProvince: 'Bắc Kạn', formerCode: '06', category: 'tham_quan',
    aliases: ['ao tien', 'ao tien ba be', 'ao tien bac kan'],
    address: 'Vườn quốc gia Ba Bể, khu vực Bắc Kạn trước đây, tỉnh Thái Nguyên',
    description: 'Hồ nước trong xanh tự nhiên nằm trên đỉnh núi đá vôi cách mặt hồ Ba Bể khoảng 100 m, gắn với truyền thuyết bảy nàng tiên.',
    wikiTitle: 'Hồ Ba Bể',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [9] Phú Thọ (Vĩnh Phúc cũ & Hòa Bình cũ)
  {
    destId: 9, place_id: 'poi:phutho:thap-binh-son', name: 'Tháp Bình Sơn',
    formerProvince: 'Vĩnh Phúc', formerCode: '26', category: 'tham_quan',
    aliases: ['thap binh son', 'thap chua vinh khanh', 'thap binh son vinh phuc'],
    address: 'Sông Lô, khu vực Vĩnh Phúc trước đây, tỉnh Phú Thọ',
    description: 'Di tích quốc gia đặc biệt – ngọn tháp đất nung 11 tầng xây dựng thời Trần (thế kỷ XIV) với nghệ thuật chạm khắc gốm tinh xảo bậc nhất Việt Nam.',
    wikiTitle: 'Tháp Bình Sơn',
    sourceName: 'Cục Di sản Văn hóa / VNAT', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 9, place_id: 'poi:phutho:den-chua-thac-bo', name: 'Đền Chúa Thác Bờ & Động Thác Bờ',
    formerProvince: 'Hòa Bình', formerCode: '17', category: 'tham_quan',
    aliases: ['den chua thac bo', 'dong thac bo', 'thac bo hoa binh', 'ho hoa binh'],
    address: 'Lòng hồ Hòa Bình, khu vực Hòa Bình trước đây, tỉnh Phú Thọ',
    description: 'Quần thể tâm linh và hang động thạch nhũ kỳ ảo trên lòng hồ thủy điện Hòa Bình, điểm hành hương du xuân nổi tiếng vùng Tây Bắc.',
    wikiTitle: 'Đền Chúa Thác Bờ',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [10] Bắc Ninh (Bắc Ninh cũ + Bắc Giang cũ)
  {
    destId: 10, place_id: 'poi:bacninh:den-ba-chua-kho', name: 'Đền Bà Chúa Kho',
    formerProvince: 'Bắc Ninh', formerCode: '27', category: 'tham_quan',
    aliases: ['den ba chua kho', 'ba chua kho bac ninh', 'co me bac ninh'],
    address: 'Núi Kho, phường Vũ Ninh, tỉnh Bắc Ninh',
    description: 'Ngôi đền cổ nổi tiếng vùng Kinh Bắc gắn với truyền thuyết Bà Chúa Kho trông coi kho lương triều Lý, thu hút đông đảo khách hành hương đầu năm.',
    wikiTitle: 'Đền Bà Chúa Kho (Bắc Ninh)',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [12] Hải Phòng (Hải Dương cũ)
  {
    destId: 12, place_id: 'poi:haiphong:den-cao-an-phu', name: 'Đền Cao An Phụ',
    formerProvince: 'Hải Dương', formerCode: '30', category: 'tham_quan',
    aliases: ['den cao an phu', 'nui an phu', 'an phu kinh mon hai duong'],
    address: 'Núi An Phụ, Kinh Môn, khu vực Hải Dương trước đây, TP. Hải Phòng',
    description: 'Di tích quốc gia đặc biệt thờ An Sinh Vương Trần Liễu cùng tượng đài Hưng Đạo Đại Vương Trần Quốc Tuấn trên đỉnh núi An Phụ.',
    wikiTitle: 'Đền Cao An Phụ',
    sourceName: 'Cục Di sản Văn hóa / VNAT', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [13] Hưng Yên (Thái Bình cũ)
  {
    destId: 13, place_id: 'poi:hungyen:den-tran-thai-binh', name: 'Khu di tích Đền Trần Hưng Hà',
    formerProvince: 'Thái Bình', formerCode: '34', category: 'tham_quan',
    aliases: ['den tran thai binh', 'den tran hung ha', 'lang mo cac vua tran'],
    address: 'Hưng Hà, khu vực Thái Bình trước đây, tỉnh Hưng Yên',
    description: 'Di tích quốc gia đặc biệt – Khu lăng mộ và đền thờ các vị vua triều Trần tại vùng đất phát tích Long Hưng.',
    wikiTitle: 'Khu lăng mộ và đền thờ các vị vua triều Trần',
    sourceName: 'Cục Di sản Văn hóa / VNAT', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [14] Ninh Bình (Hà Nam cũ critically thin [3] + Ninh Bình + Nam Định)
  {
    destId: 14, place_id: 'poi:ninhbinh:hang-mua', name: 'Hang Múa',
    formerProvince: 'Ninh Bình', formerCode: '37', category: 'tham_quan',
    aliases: ['hang mua', 'mua cave', 'dinh ngoa long', 'hang mua ninh binh'],
    address: 'Ninh Xuân, Hoa Lư, tỉnh Ninh Bình',
    description: 'Điểm ngắm toàn cảnh cánh đồng lúa và dòng sông Ngô Đồng Tam Cốc từ đỉnh núi Ngọa Long sau hành trình chinh phục gần 500 bậc đá.',
    wikiTitle: 'Hang Múa',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 14, place_id: 'poi:ninhbinh:chua-co-le', name: 'Chùa Cổ Lễ',
    formerProvince: 'Nam Định', formerCode: '36', category: 'tham_quan',
    aliases: ['chua co le', 'co le pagoda', 'thap cuu pham lien hoa nam dinh'],
    address: 'Trực Ninh, khu vực Nam Định trước đây, tỉnh Ninh Bình',
    description: 'Ngôi chùa nổi tiếng với kiến trúc giao thoa Á – Âu độc đáo và tòa Cửu Phẩm Liên Hoa cao 32 m xây dựng đầu thế kỷ XX.',
    wikiTitle: 'Chùa Cổ Lễ',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 14, place_id: 'poi:ninhbinh:den-lanh-giang', name: 'Đền Lảnh Giang',
    formerProvince: 'Hà Nam', formerCode: '35', category: 'tham_quan',
    aliases: ['den lanh giang', 'lanh giang ha nam', 'den lanh giang duy tien'],
    address: 'Mộc Nam, Duy Tiên, khu vực Hà Nam trước đây, tỉnh Ninh Bình',
    description: 'Di tích lịch sử văn hóa cấp quốc gia bên bờ sông Hồng thờ Tam vị Thủy thần thời Hùng Vương và công chúa Tiên Dung.',
    wikiTitle: 'Đền Lảnh Giang',
    sourceName: 'Cổng Thông tin Du lịch Hà Nam / VNAT', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 14, place_id: 'poi:ninhbinh:chua-ba-danh', name: 'Chùa Bà Đanh – Núi Ngọc',
    formerProvince: 'Hà Nam', formerCode: '35', category: 'tham_quan',
    aliases: ['chua ba danh', 'nui ngoc ha nam', 'ba danh kim bang'],
    address: 'Kim Bảng, khu vực Hà Nam trước đây, tỉnh Ninh Bình',
    description: 'Ngôi cổ tự thanh tịnh nép mình dưới chân núi Ngọc bên dòng sông Đáy, nổi tiếng với câu thành ngữ “Vắng như chùa Bà Đanh”.',
    wikiTitle: 'Chùa Bà Đanh',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 14, place_id: 'poi:ninhbinh:nha-ba-kien', name: 'Nhà Bá Kiến (Làng Đại Hoàng)',
    formerProvince: 'Hà Nam', formerCode: '35', category: 'tham_quan',
    aliases: ['nha ba kien', 'lang vu dai', 'lang dai hoang ha nam'],
    address: 'Xã Hòa Hậu, Lý Nhân, khu vực Hà Nam trước đây, tỉnh Ninh Bình',
    description: 'Ngôi nhà gỗ lim cổ hơn trăm tuổi nguyên mẫu trong tác phẩm Chí Phèo của nhà văn Nam Cao, gần làng nghề cá kho Vũ Đại.',
    wikiTitle: 'Nhà Bá Kiến',
    sourceName: 'Cổng Thông tin Du lịch Hà Nam / VNAT', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [15] Thanh Hóa
  {
    destId: 15, place_id: 'poi:thanhhoa:hon-trong-mai-sam-son', name: 'Hòn Trống Mái Sầm Sơn',
    formerProvince: 'Thanh Hóa', formerCode: '38', category: 'tham_quan',
    aliases: ['hon trong mai', 'hon trong mai sam son', 'nui truong le'],
    address: 'Dãy núi Trường Lệ, TP. Sầm Sơn, tỉnh Thanh Hóa',
    description: 'Danh thắng nổi tiếng trên núi Trường Lệ với hai khối đá tự nhiên chênh vênh gợi hình đôi chim trống mái, biểu tượng du lịch Sầm Sơn.',
    wikiTitle: 'Hòn Trống Mái (Sầm Sơn)',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [16] Nghệ An
  {
    destId: 16, place_id: 'poi:nghean:thanh-co-vinh', name: 'Thành cổ Vinh',
    formerProvince: 'Nghệ An', formerCode: '40', category: 'tham_quan',
    aliases: ['thanh co vinh', 'cua tien thanh vinh', 'vinh citadel'],
    address: 'Phường Cửa Nam, TP. Vinh, tỉnh Nghệ An',
    description: 'Di tích lịch sử kiến trúc quân sự xây dựng năm 1804 dưới thời vua Gia Long theo kiểu Vauban, nổi bật với Cổng Tiền bằng đá ong.',
    wikiTitle: 'Thành cổ Vinh',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [17] Hà Tĩnh
  {
    destId: 17, place_id: 'poi:hatinh:lang-co-truong-luu', name: 'Làng văn hóa Trường Lưu',
    formerProvince: 'Hà Tĩnh', formerCode: '42', category: 'tham_quan',
    aliases: ['lang truong luu', 'moc ban truong luu', 'truong luu can loc'],
    address: 'Xã Kim Song Trường, Can Lộc, tỉnh Hà Tĩnh',
    description: 'Làng khoa bảng nổi tiếng sở hữu ba Di sản tư liệu Ký ức Thế giới khu vực châu Á – Thái Bình Dương của UNESCO (Mộc bản Trường học Phúc Giang, Hoàng Hoa sứ trình đồ, Văn bản Hán Nôm).',
    wikiTitle: 'Mộc bản Trường học Phúc Giang',
    sourceName: 'UNESCO / Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [18] Quảng Trị (Quảng Bình cũ + Quảng Trị cũ)
  {
    destId: 18, place_id: 'poi:quangtri:quang-binh-quan', name: 'Quảng Bình Quan',
    formerProvince: 'Quảng Bình', formerCode: '44', category: 'tham_quan',
    aliases: ['quang binh quan', 'luy thay dong hoi', 'quang binh quan dong hoi'],
    address: 'Trung tâm Đồng Hới, khu vực Quảng Bình trước đây, tỉnh Quảng Trị',
    description: 'Cổng thành lịch sử thuộc hệ thống Lũy Thầy xây dựng năm 1639 thời Chúa Nguyễn, biểu tượng kiến trúc cổ của Đồng Hới.',
    wikiTitle: 'Quảng Bình Quan',
    sourceName: 'Cổng Thông tin Du lịch Quảng Bình / VNAT', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [19] Huế
  {
    destId: 19, place_id: 'poi:hue:cau-ngoi-thanh-toan', name: 'Cầu ngói Thanh Toàn',
    formerProvince: 'Thừa Thiên Huế', formerCode: '46', category: 'tham_quan',
    aliases: ['cau ngoi thanh toan', 'thanh toan bridge', 'cau ngoi hue'],
    address: 'Xã Thủy Thanh, thị xã Hương Thủy, Thành phố Huế',
    description: 'Cây cầu gỗ vòm lợp ngói lưu ly theo lối “thượng gia hạ kiều” xây dựng năm 1776, Di tích kiến trúc nghệ thuật cấp quốc gia.',
    wikiTitle: 'Cầu ngói Thanh Toàn',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 19, place_id: 'poi:hue:doi-vong-canh', name: 'Đồi Vọng Cảnh',
    formerProvince: 'Thừa Thiên Huế', formerCode: '46', category: 'tham_quan',
    aliases: ['doi vong canh', 'vong canh hill hue'],
    address: '102 Huyền Trân Công Chúa, Thành phố Huế',
    description: 'Ngọn đồi thông nhìn xuống khúc uốn lượn thơ mộng nhất của sông Hương và vùng lăng tẩm triều Nguyễn, điểm ngắm hoàng hôn nổi tiếng ở Huế.',
    wikiTitle: 'Đồi Vọng Cảnh',
    sourceName: 'Cổng Thông tin Du lịch Huế', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [20] Đà Nẵng (Đà Nẵng cũ + Quảng Nam cũ)
  {
    destId: 20, place_id: 'poi:danang:lang-gom-thanh-ha', name: 'Làng gốm Thanh Hà',
    formerProvince: 'Quảng Nam', formerCode: '49', category: 'tham_quan',
    aliases: ['lang gom thanh ha', 'thanh ha pottery village', 'cong vien dat nung thanh ha'],
    address: 'Phường Thanh Hà, khu vực Hội An (Quảng Nam trước đây), TP. Đà Nẵng',
    description: 'Làng nghề gốm đất nung hơn 500 năm tuổi bên bờ sông Thu Bồn cùng Công viên Đất nung Thanh Hà độc đáo.',
    wikiTitle: 'Làng gốm Thanh Hà',
    sourceName: 'Di sản Văn hóa Thế giới Hội An / VNAT', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 20, place_id: 'poi:danang:bai-bien-cua-dai', name: 'Bãi biển Cửa Đại',
    formerProvince: 'Quảng Nam', formerCode: '49', category: 'tham_quan',
    aliases: ['bien cua dai', 'bai bien cua dai hoi an'],
    address: 'Phường Cửa Đại, khu vực Hội An (Quảng Nam trước đây), TP. Đà Nẵng',
    description: 'Bãi biển cát trắng mịn cách phố cổ Hội An khoảng 5 km, điểm khởi hành tàu cao tốc ra đảo Cù Lao Chàm.',
    wikiTitle: 'Bãi biển Cửa Đại',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [21] Lạng Sơn
  {
    destId: 21, place_id: 'poi:langson:thanh-co-lang-son', name: 'Thành cổ Lạng Sơn',
    formerProvince: 'Lạng Sơn', formerCode: '20', category: 'tham_quan',
    aliases: ['thanh co lang son', 'doan thanh lang son'],
    address: 'Phường Chi Lăng, TP. Lạng Sơn, tỉnh Lạng Sơn',
    description: 'Đoàn Thành lịch sử xây dựng từ thời Lê Trung hưng – nhà Nguyễn, giữ vai trò phên giậu quân sự quan trọng vùng biên ải phía Bắc.',
    wikiTitle: 'Thành cổ Lạng Sơn',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [22] Quảng Ngãi (Kon Tum cũ)
  {
    destId: 22, place_id: 'poi:quangngai:chua-khanh-lam-mang-den', name: 'Chùa Khánh Lâm Măng Đen',
    formerProvince: 'Kon Tum', formerCode: '62', category: 'tham_quan',
    aliases: ['chua khanh lam', 'chua khanh lam mang den', 'chua khanh lam kon tum'],
    address: 'Thị trấn Măng Đen, khu vực Kon Tum trước đây, tỉnh Quảng Ngãi',
    description: 'Ngôi chùa mang kiến trúc kết hợp đình chùa truyền thống và nhà rông Tây Nguyên giữa rừng thông nguyên sinh Măng Đen.',
    wikiTitle: 'Măng Đen',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [23] Gia Lai (Bình Định cũ + Gia Lai cũ)
  {
    destId: 23, place_id: 'poi:gialai:thap-duong-long', name: 'Tháp Dương Long',
    formerProvince: 'Bình Định', formerCode: '52', category: 'tham_quan',
    aliases: ['thap duong long', 'duong long cham towers', 'thap nga binh dinh'],
    address: 'Tây Sơn, khu vực Bình Định trước đây, tỉnh Gia Lai',
    description: 'Di tích quốc gia đặc biệt – cụm ba ngọn tháp Chăm xây dựng cuối thế kỷ XII, quần thể tháp gạch Chăm cao bậc nhất Đông Nam Á.',
    wikiTitle: 'Tháp Dương Long',
    sourceName: 'Cục Di sản Văn hóa / VNAT', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 23, place_id: 'poi:gialai:vuon-quoc-gia-kon-ka-kinh', name: 'Vườn quốc gia Kon Ka Kinh',
    formerProvince: 'Gia Lai', formerCode: '64', category: 'tham_quan',
    aliases: ['kon ka kinh', 'vuon quoc gia kon ka kinh', 'vuon di san asean kon ka kinh'],
    address: 'Khu vực Mang Yang – Kbang, tỉnh Gia Lai',
    description: 'Vườn Di sản ASEAN nổi bật với hệ sinh thái rừng á nhiệt đới núi cao, thác 95 và loài voọc chà vá chân xám quý hiếm.',
    wikiTitle: 'Vườn quốc gia Kon Ka Kinh',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [24] Khánh Hòa (Ninh Thuận cũ + Khánh Hòa cũ)
  {
    destId: 24, place_id: 'poi:khanhhoa:lang-gom-bau-truc', name: 'Làng gốm Bàu Trúc',
    formerProvince: 'Ninh Thuận', formerCode: '58', category: 'tham_quan',
    aliases: ['lang gom bau truc', 'gom bau truc ninh thuan', 'bau truc cham pottery'],
    address: 'Thị trấn Phước Dân, Ninh Phước, khu vực Ninh Thuận trước đây, tỉnh Khánh Hòa',
    description: 'Một trong những làng gốm cổ nhất Đông Nam Á của người Chăm, được UNESCO ghi danh Di sản văn hóa phi vật thể cần bảo vệ khẩn cấp.',
    wikiTitle: 'Làng gốm Bàu Trúc',
    sourceName: 'UNESCO / Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 24, place_id: 'poi:khanhhoa:doc-let', name: 'Bãi biển Dốc Lết',
    formerProvince: 'Khánh Hòa', formerCode: '56', category: 'tham_quan',
    aliases: ['bien doc let', 'doc let ninh hoa', 'bai bien doc let khanh hoa'],
    address: 'Thị xã Ninh Hòa, tỉnh Khánh Hòa',
    description: 'Bãi biển nổi tiếng với bãi cát trắng mịn trải dài, mực nước nông êm dịu và làng chài yên bình cách Nha Trang khoảng 50 km.',
    wikiTitle: 'Dốc Lết',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [25] Đắk Lắk (Phú Yên cũ + Đắk Lắk cũ)
  {
    destId: 25, place_id: 'poi:daklak:vuon-quoc-gia-chu-yang-sin', name: 'Vườn quốc gia Chư Yang Sin',
    formerProvince: 'Đắk Lắk', formerCode: '66', category: 'tham_quan',
    aliases: ['chu yang sin', 'vuon quoc gia chu yang sin', 'dinh chu yang sin'],
    address: 'Khu vực Krông Bông – Lắk, tỉnh Đắk Lắk',
    description: 'Khu bảo tồn sinh học trọng điểm của Tây Nguyên với đỉnh Chư Yang Sin cao 2.442 m, rừng pơ mu cổ thụ và thác Krông Kmar.',
    wikiTitle: 'Vườn quốc gia Chư Yang Sin',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [26] Lâm Đồng (Đắk Nông cũ critically thin [2] + Lâm Đồng + Bình Thuận)
  {
    destId: 26, place_id: 'poi:lamdong:thac-lieng-nung', name: 'Thác Liêng Nung',
    formerProvince: 'Đắk Nông', formerCode: '67', category: 'tham_quan',
    aliases: ['thac lieng nung', 'thac dieu thanh', 'thac lieng nung dak nong'],
    address: 'Xã Đắk Nia, Gia Nghĩa, khu vực Đắk Nông trước đây, tỉnh Lâm Đồng',
    description: 'Ngọn thác cao khoảng 30 m đổ qua vách đá bazan hình trụ kỳ vĩ thuộc Công viên địa chất toàn cầu UNESCO Đắk Nông.',
    wikiTitle: 'Thác Liêng Nung',
    sourceName: 'UNESCO Global Geopark Đắk Nông / VNAT', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 26, place_id: 'poi:lamdong:thien-vien-truc-lam-dao-nguyen', name: 'Thiền viện Trúc Lâm Đạo Nguyên',
    formerProvince: 'Đắk Nông', formerCode: '67', category: 'tham_quan',
    aliases: ['thien vien truc lam dao nguyen', 'dao nguyen dak nong'],
    address: 'Khu bảo tồn Nâm Nung, Đắk Song, khu vực Đắk Nông trước đây, tỉnh Lâm Đồng',
    description: 'Thiền viện thanh tịnh tựa lưng vào dãy núi Nâm Nung xanh mát giữa cao nguyên M\'nông.',
    wikiTitle: 'Khu bảo tồn thiên nhiên Nâm Nung',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 26, place_id: 'poi:lamdong:thac-gia-long-dak-nong', name: 'Thác Gia Long (Đray Sáp Thượng)',
    formerProvince: 'Đắk Nông', formerCode: '67', category: 'tham_quan',
    aliases: ['thac gia long', 'dray sap thuong', 'thac gia long dak nong'],
    address: 'Krông Nô, khu vực Đắk Nông trước đây, tỉnh Lâm Đồng',
    description: 'Ngọn thác hùng vĩ trên dòng sông Sêrêpôk nằm trong vùng lõi Công viên địa chất Đắk Nông, nổi bật với hồ nước tự nhiên và vách đá bazan.',
    wikiTitle: 'Thác Gia Long',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 26, place_id: 'poi:lamdong:thien-vien-truc-lam-da-lat', name: 'Thiền viện Trúc Lâm Đà Lạt',
    formerProvince: 'Lâm Đồng', formerCode: '68', category: 'tham_quan',
    aliases: ['thien vien truc lam da lat', 'nui phung hoang da lat', 'cap treo doi robin'],
    address: 'Núi Phụng Hoàng, bên hồ Tuyền Lâm, Đà Lạt, tỉnh Lâm Đồng',
    description: 'Thiền viện thuộc Thiền phái Trúc Lâm Yên Tử lớn bậc nhất Tây Nguyên, tọa lạc giữa rừng thông nhìn xuống mặt nước hồ Tuyền Lâm.',
    wikiTitle: 'Thiền viện Trúc Lâm Đà Lạt',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 26, place_id: 'poi:lamdong:dinh-bao-dai-da-lat', name: 'Dinh Bảo Đại (Dinh III Đà Lạt)',
    formerProvince: 'Lâm Đồng', formerCode: '68', category: 'tham_quan',
    aliases: ['dinh bao dai', 'dinh 3 da lat', 'dinh iii da lat'],
    address: 'Số 1 Triệu Việt Vương, Đà Lạt, tỉnh Lâm Đồng',
    description: 'Biệt điện kiến trúc châu Âu xây dựng năm 1933–1938 giữa đồi thông Ái Ân, nơi nghỉ dưỡng và làm việc của vua Bảo Đại tại Đà Lạt.',
    wikiTitle: 'Dinh III',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 26, place_id: 'poi:lamdong:truong-duc-thanh', name: 'Khu di tích Trường Dục Thanh',
    formerProvince: 'Bình Thuận', formerCode: '60', category: 'tham_quan',
    aliases: ['truong duc thanh', 'di tich duc thanh phan thiet', 'duc thanh binh thuan'],
    address: '39 Trưng Nhị, Phan Thiết, khu vực Bình Thuận trước đây, tỉnh Lâm Đồng',
    description: 'Ngôi trường lịch sử thành lập năm 1907 nơi thầy giáo Nguyễn Tất Thành (Chủ tịch Hồ Chí Minh) từng dừng chân dạy học năm 1910.',
    wikiTitle: 'Trường Dục Thanh',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [27] Đồng Nai (Bình Phước cũ + Đồng Nai cũ)
  {
    destId: 27, place_id: 'poi:dongnai:thac-dung-bu-dang', name: 'Thác Đứng Bù Đăng',
    formerProvince: 'Bình Phước', formerCode: '70', category: 'tham_quan',
    aliases: ['thac dung', 'thac dung bu dang', 'thac dung binh phuoc'],
    address: 'Xã Đoàn Kết, Bù Đăng, khu vực Bình Phước trước đây, tỉnh Đồng Nai',
    description: 'Danh thắng thiên nhiên với khối đá bazan hình lục lăng xếp tầng bên dòng suối Đắk Quỵt giữa rừng cây xanh mát.',
    wikiTitle: 'Thác Đứng',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [28] TP. Hồ Chí Minh (Bình Dương cũ critically thin [3] + Bà Rịa - Vũng Tàu + TP.HCM)
  {
    destId: 28, place_id: 'poi:tphcm:buu-dien-trung-tam-sai-gon', name: 'Bưu điện Trung tâm Sài Gòn',
    formerProvince: 'TP. Hồ Chí Minh', formerCode: '79', category: 'tham_quan',
    aliases: ['buu dien trung tam sai gon', 'buu dien thanh pho', 'saigon central post office'],
    address: 'Số 2 Công xã Paris, quận 1, Thành phố Hồ Chí Minh',
    description: 'Công trình kiến trúc Pháp kết hợp họa tiết Á Đông khánh thành năm 1891 với mái vòm thép tinh xảo, biểu tượng di sản trung tâm TP.HCM.',
    wikiTitle: 'Bưu điện trung tâm Sài Gòn',
    sourceName: 'Sở Du lịch TP. Hồ Chí Minh', sourceUrl: 'https://visithcmc.vn/'
  },
  {
    destId: 28, place_id: 'poi:tphcm:nha-hat-thanh-pho-hcm', name: 'Nhà hát Thành phố Hồ Chí Minh',
    formerProvince: 'TP. Hồ Chí Minh', formerCode: '79', category: 'tham_quan',
    aliases: ['nha hat thanh pho', 'nha hat lon sai gon', 'saigon opera house'],
    address: 'Số 7 Công trường Lam Sơn, quận 1, Thành phố Hồ Chí Minh',
    description: 'Nhà hát kiến trúc nghệ thuật Flamboyant khánh thành năm 1900 tại trục đường Đồng Khởi – Lê Lợi, điểm biểu diễn nghệ thuật tiêu biểu.',
    wikiTitle: 'Nhà hát Thành phố Hồ Chí Minh',
    sourceName: 'Sở Du lịch TP. Hồ Chí Minh', sourceUrl: 'https://visithcmc.vn/'
  },
  {
    destId: 28, place_id: 'poi:tphcm:nha-tu-phu-loi', name: 'Di tích lịch sử Nhà tù Phú Lợi',
    formerProvince: 'Bình Dương', formerCode: '74', category: 'tham_quan',
    aliases: ['nha tu phu loi', 'di tich phu loi binh duong'],
    address: 'Phường Phú Lợi, Thủ Dầu Một, khu vực Bình Dương trước đây, TP. Hồ Chí Minh',
    description: 'Di tích lịch sử quốc gia ghi dấu cuộc đấu tranh bất khuất của các chiến sĩ cách mạng tại vùng đất Thủ Dầu Một.',
    wikiTitle: 'Nhà tù Phú Lợi',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 28, place_id: 'poi:tphcm:chua-hoi-khanh', name: 'Chùa Hội Khánh',
    formerProvince: 'Bình Dương', formerCode: '74', category: 'tham_quan',
    aliases: ['chua hoi khanh', 'hoi khanh binh duong', 'chua hoi khanh thu dau mot'],
    address: 'Phường Phú Cường, Thủ Dầu Một, khu vực Bình Dương trước đây, TP. Hồ Chí Minh',
    description: 'Ngôi cổ tự thành lập năm 1741, Di tích lịch sử – văn hóa cấp quốc gia nổi tiếng với tượng Phật nhập Niết Bàn dài 52 m trên mái chùa.',
    wikiTitle: 'Chùa Hội Khánh',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 28, place_id: 'poi:tphcm:chua-chau-thoi', name: 'Chùa Châu Thới (Núi Châu Thới)',
    formerProvince: 'Bình Dương', formerCode: '74', category: 'tham_quan',
    aliases: ['chua chau thoi', 'nui chau thoi', 'chau thoi di an binh duong'],
    address: 'Phường Bình An, Dĩ An, khu vực Bình Dương trước đây, TP. Hồ Chí Minh',
    description: 'Ngôi chùa cổ xây dựng từ thế kỷ XVII trên đỉnh núi Châu Thới nhìn bao quát vùng công nghiệp – sông Đồng Nai phía Đông Bắc TP.HCM.',
    wikiTitle: 'Chùa Châu Thới',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 28, place_id: 'poi:tphcm:bach-dinh-vung-tau', name: 'Bạch Dinh Vũng Tàu',
    formerProvince: 'Bà Rịa - Vũng Tàu', formerCode: '77', category: 'tham_quan',
    aliases: ['bach dinh', 'villa blanche vung tau', 'bach dinh ba ria vung tau'],
    address: 'Số 4 Trần Phú, Vũng Tàu, khu vực Bà Rịa - Vũng Tàu trước đây, TP. Hồ Chí Minh',
    description: 'Dinh thự kiến trúc Pháp cổ xây dựng năm 1898 trên sườn Núi Lớn hướng ra Bãi Trước, lưu giữ nhiều cổ vật gốm sứ biển quý giá.',
    wikiTitle: 'Bạch Dinh',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 28, place_id: 'poi:tphcm:nha-tu-con-dao', name: 'Di tích Quốc gia đặc biệt Nhà tù Côn Đảo',
    formerProvince: 'Bà Rịa - Vũng Tàu', formerCode: '77', category: 'tham_quan',
    aliases: ['nha tu con dao', 'chuong cop con dao', 'nghia trang hang duong'],
    address: 'Khu vực Côn Đảo (Bà Rịa - Vũng Tàu trước đây), TP. Hồ Chí Minh',
    description: 'Quần thể di tích lịch sử đặc biệt gắn liền với lịch sử đấu tranh giành độc lập dân tộc, gồm Trại Phú Hải, Chuồng Cọp và Nghĩa trang Hàng Dương.',
    wikiTitle: 'Nhà tù Côn Đảo',
    sourceName: 'Cục Di sản Văn hóa / VNAT', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [29] Tây Ninh (Long An cũ)
  {
    destId: 29, place_id: 'poi:tayninh:chua-ton-thanh', name: 'Chùa Tôn Thạnh',
    formerProvince: 'Long An', formerCode: '80', category: 'tham_quan',
    aliases: ['chua ton thanh', 'ton thanh can giuoc long an'],
    address: 'Xã Mỹ Lộc, Cần Giuộc, khu vực Long An trước đây, tỉnh Tây Ninh',
    description: 'Ngôi chùa cổ lâu đời bậc nhất vùng Cần Giuộc (1808), nơi nhà thơ Nguyễn Đình Chiểu từng sống và sáng tác Văn tế nghĩa sĩ Cần Giuộc.',
    wikiTitle: 'Chùa Tôn Thạnh',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [30] Đồng Tháp (Tiền Giang cũ + Đồng Tháp cũ)
  {
    destId: 30, place_id: 'poi:dongthap:di-tich-rach-gam-xoai-mut', name: 'Khu di tích Chiến thắng Rạch Gầm – Xoài Mút',
    formerProvince: 'Tiền Giang', formerCode: '82', category: 'tham_quan',
    aliases: ['rach gam xoai mut', 'di tich rach gam tien giang'],
    address: 'Châu Thành, khu vực Tiền Giang trước đây, tỉnh Đồng Tháp',
    description: 'Di tích quốc gia đặc biệt bên bờ sông Tiền ghi dấu chiến thắng oanh liệt năm 1785 của nghĩa quân Tây Sơn do Nguyễn Huệ chỉ huy.',
    wikiTitle: 'Khu di tích chiến thắng Rạch Gầm – Xoài Mút',
    sourceName: 'Cục Di sản Văn hóa / VNAT', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 30, place_id: 'poi:dongthap:chua-kien-an-cung', name: 'Chùa Kiến An Cung (Chùa Ông Quách)',
    formerProvince: 'Đồng Tháp', formerCode: '87', category: 'tham_quan',
    aliases: ['chua kien an cung', 'kien an cung sa dec', 'chua ong quach'],
    address: 'Phường 2, TP. Sa Đéc, tỉnh Đồng Tháp',
    description: 'Công trình kiến trúc nghệ thuật cấp quốc gia xây dựng năm 1924 bởi cộng đồng người Hoa tại Sa Đéc, nổi bật với nghệ thuật chạm gỗ và gốm mái.',
    wikiTitle: 'Kiến An Cung',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [31] Vĩnh Long (Vĩnh Long cũ thin [4] + Trà Vinh cũ)
  {
    destId: 31, place_id: 'poi:vinhlong:chua-tien-chau', name: 'Chùa Tiên Châu',
    formerProvince: 'Vĩnh Long', formerCode: '86', category: 'tham_quan',
    aliases: ['chua tien chau', 'tien chau an binh vinh long'],
    address: 'Xã An Bình, cù lao An Bình, tỉnh Vĩnh Long',
    description: 'Ngôi cổ tự hơn 250 năm tuổi trên cù lao An Bình bên bờ sông Cổ Chiên, Di tích lịch sử – văn hóa cấp quốc gia của Vĩnh Long.',
    wikiTitle: 'Chùa Tiên Châu',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 31, place_id: 'poi:vinhlong:van-thanh-mieu-vinh-long', name: 'Văn Thánh Miếu Vĩnh Long',
    formerProvince: 'Vĩnh Long', formerCode: '86', category: 'tham_quan',
    aliases: ['van thanh mieu vinh long', 'van thanh mieu'],
    address: 'Phường 4, TP. Vĩnh Long, tỉnh Vĩnh Long',
    description: 'Một trong ba Văn Thánh Miếu cổ nhất Nam Bộ xây dựng năm 1864 dưới sự khởi xướng của cụ Phan Thanh Giản.',
    wikiTitle: 'Văn Thánh Miếu Vĩnh Long',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 31, place_id: 'poi:vinhlong:bao-tang-van-hoa-khmer-tra-vinh', name: 'Bảo tàng Văn hóa Dân tộc Khmer Trà Vinh',
    formerProvince: 'Trà Vinh', formerCode: '84', category: 'tham_quan',
    aliases: ['bao tang khmer tra vinh', 'bao tang van hoa khmer'],
    address: 'Phường 8, khu vực Trà Vinh trước đây, tỉnh Vĩnh Long',
    description: 'Một trong hai bảo tàng văn hóa Khmer lớn nhất Việt Nam, nằm liền kề danh thắng Ao Bà Om và Chùa Âng.',
    wikiTitle: 'Chùa Âng',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [32] An Giang (Kiên Giang cũ + An Giang cũ)
  {
    destId: 32, place_id: 'poi:angiang:dinh-cau-phu-quoc', name: 'Dinh Cậu Phú Quốc',
    formerProvince: 'Kiên Giang', formerCode: '91', category: 'tham_quan',
    aliases: ['dinh cau', 'dinh cau phu quoc', 'mui dinh cau'],
    address: 'Phường Dương Đông, Phú Quốc, khu vực Kiên Giang trước đây, tỉnh An Giang',
    description: 'Ngôi miếu linh thiêng tọa lạc trên ghềnh đá hướng ra biển Tây ngay cửa sông Dương Đông, biểu tượng văn hóa và điểm ngắm hoàng hôn nổi tiếng đảo Ngọc.',
    wikiTitle: 'Dinh Cậu',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 32, place_id: 'poi:angiang:nha-tu-phu-quoc', name: 'Di tích lịch sử Nhà tù Phú Quốc',
    formerProvince: 'Kiên Giang', formerCode: '91', category: 'tham_quan',
    aliases: ['nha tu phu quoc', 'trai giam tu binh cong san phu quoc'],
    address: 'Phường An Thới, Phú Quốc, khu vực Kiên Giang trước đây, tỉnh An Giang',
    description: 'Di tích quốc gia đặc biệt tái hiện lịch sử đấu tranh kiên cường của các chiến sĩ cách mạng tại Trại giam tù binh Cộng sản Việt Nam – Phú Quốc.',
    wikiTitle: 'Nhà tù Phú Quốc',
    sourceName: 'Cục Di sản Văn hóa / VNAT', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 32, place_id: 'poi:angiang:chua-hang-hon-phu-tu', name: 'Chùa Hang – Hòn Phụ Tử',
    formerProvince: 'Kiên Giang', formerCode: '91', category: 'tham_quan',
    aliases: ['chua hang kien luong', 'hon phu tu', 'hai son tu kien giang'],
    address: 'Xã Bình An, Kiên Lương, khu vực Kiên Giang trước đây, tỉnh An Giang',
    description: 'Quần thể danh thắng núi đá vôi ven vịnh Thái Lan với ngôi chùa Hải Sơn Tự nằm sâu trong hang đá tự nhiên.',
    wikiTitle: 'Chùa Hang (Kiên Giang)',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [33] Cần Thơ (Hậu Giang cũ critically thin [2] + Cần Thơ cũ)
  {
    destId: 33, place_id: 'poi:cantho:thien-vien-truc-lam-hau-giang', name: 'Thiền viện Trúc Lâm Hậu Giang',
    formerProvince: 'Hậu Giang', formerCode: '93', category: 'tham_quan',
    aliases: ['thien vien truc lam hau giang', 'truc lam long my hau giang'],
    address: 'Thị xã Long Mỹ, khu vực Hậu Giang trước đây, TP. Cần Thơ',
    description: 'Công trình kiến trúc Phật giáo quy mô vùng Tây Nam Bộ với chánh điện, lầu chuông, lầu trống mang dấu ấn Thiền phái Trúc Lâm.',
    wikiTitle: 'Long Mỹ',
    sourceName: 'Cổng Thông tin Du lịch Hậu Giang / VNAT', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 33, place_id: 'poi:cantho:di-tich-chien-thang-chuong-thien', name: 'Khu di tích Chiến thắng Chương Thiện',
    formerProvince: 'Hậu Giang', formerCode: '93', category: 'tham_quan',
    aliases: ['chien thang chuong thien', 'di tich chuong thien vi thanh hau giang'],
    address: 'TP. Vị Thanh, khu vực Hậu Giang trước đây, TP. Cần Thơ',
    description: 'Di tích quốc gia đặc biệt ghi dấu chiến công vang dội năm 1973 của quân dân Khu 9 tại vùng đất Vị Thanh – Chương Thiện.',
    wikiTitle: 'Chiến thắng Chương Thiện',
    sourceName: 'Cục Di sản Văn hóa / VNAT', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 33, place_id: 'poi:cantho:khu-di-tich-tam-vu', name: 'Khu di tích Chiến thắng Tầm Vu',
    formerProvince: 'Hậu Giang', formerCode: '93', category: 'tham_quan',
    aliases: ['tam vu', 'di tich tam vu chau thanh a hau giang'],
    address: 'Châu Thành A, khu vực Hậu Giang trước đây, TP. Cần Thơ',
    description: 'Di tích lịch sử quốc gia ghi dấu bốn trận đánh Tầm Vu nổi tiếng trong kháng chiến chống Pháp tại miền Tây Nam Bộ.',
    wikiTitle: 'Trận Tầm Vu',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 33, place_id: 'poi:cantho:chua-ong-can-tho', name: 'Chùa Ông Cần Thơ (Quảng Triệu Hội Quán)',
    formerProvince: 'Cần Thơ', formerCode: '92', category: 'tham_quan',
    aliases: ['chua ong can tho', 'quang trieu hoi quan', 'chua ong ninh kieu'],
    address: '32 Hai Bà Trưng, Bến Ninh Kiều, TP. Cần Thơ',
    description: 'Di tích kiến trúc nghệ thuật cấp quốc gia xây dựng năm 1894 ngay bên Bến Ninh Kiều với mái ngói âm dương và các vòng nhang lớn đặc trưng.',
    wikiTitle: 'Chùa Ông (Cần Thơ)',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },

  // [34] Cà Mau (Bạc Liêu cũ + Cà Mau cũ)
  {
    destId: 34, place_id: 'poi:camau:chua-ghositaram', name: 'Chùa Ghositaram',
    formerProvince: 'Bạc Liêu', formerCode: '95', category: 'tham_quan',
    aliases: ['chua ghositaram', 'chua cu lao bac lieu', 'ghositaram bac lieu'],
    address: 'Xã Hưng Hội, Vĩnh Lợi, khu vực Bạc Liêu trước đây, tỉnh Cà Mau',
    description: 'Ngôi chùa Khmer nổi tiếng với ngôi chính điện rực rỡ sắc màu và hoa văn chạm nổi tinh xảo bậc nhất Đồng bằng sông Cửu Long.',
    wikiTitle: 'Chùa Ghositaram',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  },
  {
    destId: 34, place_id: 'poi:camau:chua-monivongsa-bopharam', name: 'Chùa Monivongsa Bopharam',
    formerProvince: 'Cà Mau', formerCode: '96', category: 'tham_quan',
    aliases: ['chua monivongsa', 'chua khmer ca mau', 'monivongsa bopharam'],
    address: 'Phường 1, TP. Cà Mau, tỉnh Cà Mau',
    description: 'Ngôi chùa Phật giáo Nam tông Khmer lớn nhất trung tâm thành phố Cà Mau, nổi bật với kiến trúc mái tháp vàng truyền thống.',
    wikiTitle: 'Chùa Monivongsa Bopharam',
    sourceName: 'Cục Du lịch Quốc gia Việt Nam', sourceUrl: 'https://vietnamtourism.gov.vn/'
  }
];

module.exports = { CURATED_LANDMARKS_2026 };

