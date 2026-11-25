'use strict';

/**
 * Giới thiệu du lịch biên tập tự nhiên cho đủ 34 tỉnh, thành phố Việt Nam sau sắp xếp hành chính năm 2025
 * (Nghị quyết 202/2025/QH15 & Quyết định 19/2025/QĐ-TTg).
 *
 * Nguyên tắc biên tập:
 * - 23 đơn vị có sắp xếp: nêu rõ các địa phương trước sắp xếp tạo thành, sau đó giới thiệu cụm trải nghiệm
 *   và các điểm nổi bật đại diện cho từng khu vực thành phần (giữ văn phong tự nhiên, không lặp một mẫu câu).
 * - 11 đơn vị giữ nguyên địa giới: giới thiệu trực tiếp đặc trưng du lịch (Huế nêu rõ thành phố trực thuộc Trung ương).
 * - Tên địa danh trong mô tả khớp với bản ghi trong danh mục để có thể bấm mở đúng điểm tham quan.
 */

const PROVINCE_INTROS_2025 = {
  1: {
    overview: 'Thủ đô Hà Nội lưu giữ chiều sâu hơn một nghìn năm văn hiến bên dòng sông Hồng, nơi nhịp sống đô thị đương đại hòa quyện cùng kiến trúc cổ và các làng nghề ven đô. Hành trình tại đây trải dài từ không gian di sản quanh Hồ Hoàn Kiếm, Phố cổ Hà Nội, Văn Miếu – Quốc Tử Giám, Hoàng thành Thăng Long, Hồ Tây và chùa Trấn Quốc đến những chuyến đi trong ngày về Làng cổ Đường Lâm, Làng gốm Bát Tràng, Chùa Hương hay Vườn quốc gia Ba Vì.'
  },
  2: {
    overview: 'Cao Bằng mở ra bức tranh sơn thủy biên viễn vùng Đông Bắc với những khối núi đá vôi trùng điệp thuộc Công viên địa chất toàn cầu UNESCO Non nước Cao Bằng. Du khách tìm đến đây để chiêm ngưỡng Thác Bản Giốc hùng vĩ, khám phá Động Ngườm Ngao, Núi Mắt Thần và Hồ Thang Hen, đồng thời về nguồn tại Khu di tích quốc gia đặc biệt Pác Bó và trải nghiệm nếp sống đá cổ ở Làng đá cổ Khuổi Ky.'
  },
  3: {
    overview: 'Trên cơ sở hợp nhất tỉnh Tuyên Quang và tỉnh Hà Giang trước đây, tỉnh Tuyên Quang hôm nay nối liền vùng chiến khu lịch sử bên sông Lô với cao nguyên đá cực Bắc. Ở khu vực Hà Giang trước đây, du khách chinh phục Cao nguyên đá Đồng Văn, Đèo Mã Pí Lèng, Hẻm vực Tu Sản – Sông Nho Quế, Cột cờ Lũng Cú, Phố cổ Đồng Văn và Ruộng bậc thang Hoàng Su Phì; còn tại khu vực Tuyên Quang trước đây là dấu ấn cách mạng ở Khu di tích quốc gia đặc biệt Tân Trào, hồ sinh thái Na Hang – Lâm Bình và suối khoáng Mỹ Lâm.'
  },
  4: {
    overview: 'Nằm nơi cực Tây vùng Tây Bắc, Điện Biên ghi dấu mốc lịch sử Điện Biên Phủ năm 1954 gắn liền với Bảo tàng Chiến thắng lịch sử Điện Biên Phủ, Đồi A1, Hầm Đờ Cát và Cánh đồng Mường Thanh trù phú. Rời trung tâm thung lũng, những cung đường đèo dẫn tới Đèo Pha Đin, Hồ Pá Khoang, Cao nguyên đá Tủa Chùa và Cột mốc cực Tây A Pa Chải đậm bản sắc các dân tộc vùng cao.'
  },
  5: {
    overview: 'Lai Châu là miền đất của những đỉnh núi mây phủ thuộc dãy Hoàng Liên Sơn và các cung đường đèo ngoạn mục bậc nhất Tây Bắc. Du khách có thể chinh phục Đèo Ô Quy Hồ, săn mây tại Cao nguyên Sìn Hồ, khám phá bản cộng đồng Sin Suối Hồ, bản Sì Thâu Chải, động Pu Sam Cáp và trải nghiệm lễ hội văn hóa đặc trưng của đồng bào Thái, Mông, Dao.'
  },
  6: {
    overview: 'Sơn La mang sức hút của miền cao nguyên mát lành và những thung lũng mùa hoa rực rỡ quanh năm. Nổi bật là Cao nguyên Mộc Châu với đồi chè xanh mướt và Thác Dải Yếm, biển mây Tà Xùa đầy mê hoặc, bản suối khoáng Ngọc Chiến, Lòng hồ Thủy điện Sơn La cùng dấu tích lịch sử tại Di tích quốc gia đặc biệt Nhà tù Sơn La.'
  },
  7: {
    overview: 'Hình thành từ việc hợp nhất tỉnh Lào Cai và tỉnh Yên Bái trước đây, tỉnh Lào Cai hiện nối trọn trục du lịch núi cao và ruộng bậc thang danh tiếng bậc nhất Tây Bắc. Khu vực Lào Cai trước đây dẫn lối tới Sa Pa, Đỉnh Fansipan, Bản Cát Cát, Cao nguyên trắng Bắc Hà và biển mây Y Tý; trong khi khu vực Yên Bái trước đây hấp dẫn với Ruộng bậc thang Mù Cang Chải, Đèo Khau Phạ, Thung lũng Tú Lệ, Đồi chè cổ thụ Suối Giàng, suối khoáng Trạm Tấu và Hồ Thác Bà.'
  },
  8: {
    overview: 'Thái Nguyên sau đợt sắp xếp năm 2025 bao gồm địa bàn tỉnh Thái Nguyên và tỉnh Bắc Kạn trước đây, tạo thành hành lang du lịch sinh thái – về nguồn giàu bản sắc vùng Việt Bắc. Phía Thái Nguyên trước đây nổi tiếng với vùng chè Tân Cương, Hồ Núi Cốc, ATK Định Hóa, Bảo tàng Văn hóa các dân tộc Việt Nam và Bản du lịch cộng đồng Thái Hải; còn khu vực Bắc Kạn trước đây quyến rũ du khách bởi Vườn quốc gia Ba Bể, Hồ Ba Bể, Động Puông và khu di tích ATK Chợ Đồn.'
  },
  9: {
    overview: 'Sáp nhập ba địa phương Phú Thọ, Vĩnh Phúc và Hòa Bình trước đây, tỉnh Phú Thọ mới kết nối liền mạch vùng đất Tổ trung du với núi rừng Tây Bắc và nghỉ dưỡng đỉnh cao. Du khách có thể dâng hương tại Khu di tích lịch sử Đền Hùng, thưởng ngoạn Đồi chè Long Cốc và Vườn quốc gia Xuân Sơn (Phú Thọ cũ); lên khí hậu mát mẻ ở Khu du lịch Tam Đảo, Tây Thiên, Hồ Đại Lải (Vĩnh Phúc cũ); rồi xuôi về Thung lũng Mai Châu, Bản Lác, Hồ Hòa Bình và suối khoáng Kim Bôi (Hòa Bình cũ).'
  },
  10: {
    overview: 'Tỉnh Bắc Ninh hiện nay hợp nhất từ hai tỉnh Bắc Ninh và Bắc Giang trước đây, ôm trọn không gian văn hóa Kinh Bắc cổ kính cùng dải rừng thiêng sườn Tây Yên Tử. Khu vực Bắc Ninh trước đây giàu di sản với Đền Đô, Chùa Dâu, Chùa Phật Tích, Chùa Bút Tháp và Làng tranh Đông Hồ; còn khu vực Bắc Giang trước đây mở rộng trải nghiệm sang Chùa Vĩnh Nghiêm, Tây Yên Tử, Chùa Bổ Đà, Khu di tích khởi nghĩa Yên Thế, Hồ Cấm Sơn và miệt vườn vải thiều Lục Ngạn.'
  },
  11: {
    overview: 'Quảng Ninh sở hữu dải kỳ quan biển đảo hiếm có cùng quần thể di sản tâm linh vùng Đông Bắc. Tâm điểm là Di sản thiên nhiên thế giới Vịnh Hạ Long với Hang Sửng Sốt, Đảo Ti Tốp, nối tiếp sang Vịnh Bái Tử Long, Đảo Cô Tô, Quan Lạn – Minh Châu, biển Trà Cổ, kết hợp hành trình hành hương tại Quần thể danh thắng Yên Tử, Đền Cửa Ông và khám phá cung đường biên giới Bình Liêu.'
  },
  12: {
    overview: 'Sau đợt sắp xếp năm 2025, thành phố Hải Phòng bao gồm địa bàn thành phố Hải Phòng và tỉnh Hải Dương trước đây, kết nối thế mạnh đô thị cảng – biển đảo với chiều sâu văn hóa xứ Đông. Ở khu vực Hải Phòng trước đây, du khách tận hưởng Quần đảo Cát Bà, Vịnh Lan Hạ, Vườn quốc gia Cát Bà, Bãi biển Đồ Sơn, Nhà hát lớn Hải Phòng và Khu di tích Trạng Trình Nguyễn Bỉnh Khiêm; sang khu vực Hải Dương trước đây là cụm di sản đặc sắc gồm Khu di tích Côn Sơn, Đền Kiếp Bạc, Văn miếu Mao Điền, Đảo Cò Chi Lăng Nam và Làng gốm Chu Đậu.'
  },
  13: {
    overview: 'Tỉnh Hưng Yên mới được thành lập trên cơ sở hợp nhất tỉnh Hưng Yên và tỉnh Thái Bình trước đây, mở rộng hành trình từ thương cảng cổ ven sông Hồng ra tới dải sinh thái ven biển. Khu vực Hưng Yên trước đây lưu giữ dấu ấn Khu di tích Phố Hiến, Chùa Chuông, Đền Mẫu, Làng Nôm – chùa Nôm và đặc sản nhãn lồng; còn khu vực Thái Bình trước đây nổi bật với Chùa Keo, Đền Tiên La, Đền Đồng Bằng, Biển Đồng Châu, Khu du lịch sinh thái Cồn Đen và Làng nghề chạm bạc Đồng Xâm.'
  },
  14: {
    overview: 'Hợp nhất ba tỉnh Ninh Bình, Hà Nam và Nam Định trước đây, tỉnh Ninh Bình mới hội tụ trọn vẹn quần thể di sản đá vôi, tâm linh Phật giáo và di sản tín ngưỡng – ven biển phía nam Đồng bằng sông Hồng. Du khách đi qua Quần thể danh thắng Tràng An, Tam Cốc – Bích Động, Cố đô Hoa Lư, Chùa Bái Đính, Vườn quốc gia Cúc Phương (Ninh Bình cũ), ghé Khu du lịch Tam Chúc và Chùa Địa Tạng Phi Lai (Hà Nam cũ), rồi khám phá Đền Trần Nam Định, Quần thể di tích Phủ Dầy, Nhà thờ Bùi Chu và Vườn quốc gia Xuân Thủy (Nam Định cũ).'
  },
  15: {
    overview: 'Thanh Hóa tựa như một Việt Nam thu nhỏ khi sở hữu đủ biển rộng, rừng núi biên giới và lớp trầm tích văn hóa lâu đời. Du khách có thể nghỉ biển tại Bãi biển Sầm Sơn, Hải Tiến, Hải Hòa; khám phá ruộng bậc thang và bản làng ở Khu bảo tồn thiên nhiên Pù Luông, Thác Hiêu, Suối cá thần Cẩm Lương, Vườn quốc gia Bến En; và tìm về lịch sử tại Di sản Thành Nhà Hồ, Khu di tích Lam Kinh cùng Đền Bà Triệu.'
  },
  16: {
    overview: 'Nghệ An cuốn hút bởi chiều sâu văn hóa xứ Nghệ, những bãi biển hiền hòa và đại ngàn xanh thẳm phía Tây. Điểm dừng chân giàu cảm xúc nhất là Khu di tích Kim Liên với Làng Sen và Làng Hoàng Trù, tiếp nối ra Biển Cửa Lò, Đảo Lan Châu, Biển Quỳnh, hay ngược miền Tây khám phá Vườn quốc gia Pù Mát, Thác Khe Kèm, Sông Giăng và Đồi chè Thanh Chương.'
  },
  17: {
    overview: 'Hà Tĩnh mang vẻ đẹp mộc mạc của dải đất Bắc Trung Bộ với những bãi biển trong xanh và nhiều địa danh gắn liền lịch sử, thi ca. Hành trình khám phá thường ghé Biển Thiên Cầm, Biển Xuân Thành, vãn cảnh Chùa Hương Tích trên dãy Núi Hồng Lĩnh, thắp hương tại Ngã ba Đồng Lộc, thăm Khu di tích Nguyễn Du, Khu di tích Hải Thượng Lãn Ông và trải nghiệm sinh thái quanh Hồ Kẻ Gỗ cùng Vườn quốc gia Vũ Quang.'
  },
  18: {
    overview: 'Được hình thành từ việc hợp nhất tỉnh Quảng Bình và tỉnh Quảng Trị trước đây, tỉnh Quảng Trị mới kết nối vương quốc hang động kỳ vĩ với vùng ký ức lịch sử hào hùng bên sông Bến Hải. Ở khu vực Quảng Bình trước đây là Vườn quốc gia Phong Nha – Kẻ Bàng, Động Phong Nha, Động Thiên Đường, Hang Sơn Đoòng, Suối Nước Moọc và Biển Nhật Lệ; xuống khu vực Quảng Trị trước đây là Thành cổ Quảng Trị, Địa đạo Vịnh Mốc, Cầu Hiền Lương – sông Bến Hải, Thánh địa La Vang, Biển Cửa Tùng và Đảo Cồn Cỏ.'
  },
  19: {
    overview: 'Thành phố Huế – đô thị trực thuộc Trung ương từ đầu năm 2025 và giữ nguyên địa giới trong đợt sắp xếp cấp tỉnh – nổi bật với nét trầm mặc cố đô bên dòng sông Hương thơ mộng. Du khách thong dong qua Quần thể di tích Cố đô Huế với Đại Nội Huế, Ngọ Môn, Lăng Khải Định, Lăng Minh Mạng, Lăng Tự Đức, Chùa Thiên Mụ, rồi mở rộng ra Phá Tam Giang, Rú Chá, Biển Lăng Cô và Vườn quốc gia Bạch Mã.'
  },
  20: {
    overview: 'Thành phố Đà Nẵng sau sắp xếp năm 2025 hợp nhất thành phố Đà Nẵng và tỉnh Quảng Nam trước đây, kết nối đô thị biển năng động với chuỗi di sản văn hóa thế giới xứ Quảng. Tại khu vực Đà Nẵng trước đây có Cầu Rồng, Bãi biển Mỹ Khê, Bán đảo Sơn Trà, Chùa Linh Ứng Bãi Bụt, Ngũ Hành Sơn, Biển Non Nước, Bảo tàng Điêu khắc Chăm và Sun World Bà Nà Hills; liền kề về phía nam thuộc khu vực Quảng Nam trước đây là Phố cổ Hội An, Chùa Cầu, Rừng dừa Bảy Mẫu, Làng rau Trà Quế, Thánh địa Mỹ Sơn và Cù Lao Chàm.'
  },
  21: {
    overview: 'Xứ Lạng nơi biên cương Đông Bắc mang dấu ấn giao thương lâu đời, nổi bật với địa hình karst hùng vĩ và những thung lũng mùa lúa chín. Đến Lạng Sơn, du khách có thể săn mây trên Khu du lịch Mẫu Sơn, ngắm Thung lũng Bắc Sơn và đỉnh Nà Lay, nghỉ dưỡng cộng đồng tại Hữu Liên, tham quan Động Tam Thanh – Nhị Thanh, Thành nhà Mạc, Khu di tích lịch sử Ải Chi Lăng và Đền Mẫu Đồng Đăng.'
  },
  22: {
    overview: 'Tỉnh Quảng Ngãi hiện nay được sáp nhập từ tỉnh Quảng Ngãi và tỉnh Kon Tum trước đây, mở ra cung đường du lịch hiếm có nối liền đảo núi lửa biển Đông với cao nguyên đại ngàn Bắc Tây Nguyên. Khu vực Quảng Ngãi trước đây có Đảo Lý Sơn, Hang Câu, Cổng Tò Vò, Đảo Bé, Biển Mỹ Khê Quảng Ngãi, Biển Sa Huỳnh và Khu chứng tích Sơn Mỹ; còn khu vực Kon Tum trước đây quyến rũ với Khu du lịch sinh thái Măng Đen, Hồ Đăk Ke, Thác Pa Sỹ, Nhà thờ gỗ Kon Tum, Cầu treo Kon Klor và Ngã ba Đông Dương – Cửa khẩu Bờ Y.'
  },
  23: {
    overview: 'Hợp nhất tỉnh Gia Lai và tỉnh Bình Định trước đây, tỉnh Gia Lai mới kết hợp phóng khoáng giữa cao nguyên đất đỏ bazan và vùng duyên hải đất võ. Ở khu vực Gia Lai trước đây, du khách dạo quanh Biển Hồ T\'Nưng, Núi lửa Chư Đăng Ya, Đồi chè Biển Hồ, Thác Phú Cường và Chùa Minh Thành; xuống khu vực Bình Định trước đây là cung biển Quy Nhơn rực nắng với Eo Gió, Bãi biển Kỳ Co, Ghềnh Ráng – Tiên Sa, Hòn Khô, Cù Lao Xanh cùng các cụm tháp Chăm cổ như Tháp Đôi và Tháp Bánh Ít.'
  },
  24: {
    overview: 'Tỉnh Khánh Hòa sau đợt sắp xếp năm 2025 hợp nhất tỉnh Khánh Hòa và tỉnh Ninh Thuận trước đây, hình thành dải vịnh biển – sa thảo dài bậc nhất duyên hải Nam Trung Bộ. Khu vực Khánh Hòa trước đây nổi tiếng với Bãi biển Nha Trang, Tháp Bà Ponagar, Hòn Chồng, Viện Hải dương học, Đảo Hòn Mun, Bãi Dài Cam Ranh, Đảo Bình Ba và Vịnh Vân Phong; nối tiếp xuống khu vực Ninh Thuận trước đây là Vịnh Vĩnh Hy, Hang Rái, Vườn quốc gia Núi Chúa, Tháp Po Klong Garai, Đồi cát Nam Cương và Đồng cừu An Hòa.'
  },
  25: {
    overview: 'Kết hợp toàn bộ tỉnh Đắk Lắk và tỉnh Phú Yên trước đây, tỉnh Đắk Lắk mới nối thủ phủ cà phê Tây Nguyên với dải bờ biển đá núi kỳ thú miền Trung. Tại khu vực Đắk Lắk trước đây, du khách trải nghiệm Bảo tàng Thế giới Cà phê, Buôn Ako Dhong, Hồ Lắk, Buôn Đôn, Vườn quốc gia Yok Đôn và cụm Thác Dray Nur – Thác Dray Sáp; xuôi xuống khu vực Phú Yên trước đây là Ghềnh Đá Đĩa, Mũi Điện, Vịnh Vũng Rô, Bãi Xép, Đầm Ô Loan, Vịnh Xuân Đài và Tháp Nhạn.'
  },
  26: {
    overview: 'Tỉnh Lâm Đồng mới hợp nhất ba tỉnh Lâm Đồng, Đắk Nông và Bình Thuận trước đây, tạo nên hành trình đa tầng khí hậu hiếm gặp từ cao nguyên thông reo, công viên địa chất núi lửa đến bờ biển nắng gió. Khu vực Lâm Đồng trước đây là Đà Lạt với Hồ Xuân Hương, Hồ Tuyền Lâm, Núi Langbiang, Thác Datanla, Đồi chè Cầu Đất và Vườn quốc gia Bidoup – Núi Bà; khu vực Đắk Nông trước đây nổi bật với Hồ Tà Đùng, Công viên địa chất toàn cầu Đắk Nông và hang động núi lửa Chư Blúk; còn khu vực Bình Thuận trước đây rực rỡ với Mũi Né, Đồi cát bay – Mũi Né, Bàu Trắng, Hải đăng Kê Gà, Tháp Po Sah Inư và Đảo Phú Quý.'
  },
  27: {
    overview: 'Trên nền hợp nhất tỉnh Đồng Nai và tỉnh Bình Phước trước đây, tỉnh Đồng Nai mới là vùng xanh sinh thái – rừng nguyên sinh rộng lớn kề cận cửa ngõ Đông Nam Bộ. Phía Đồng Nai trước đây nổi tiếng với Vườn quốc gia Cát Tiên, Bàu Sấu, Hồ Trị An, Thác Giang Điền, Khu du lịch Bửu Long, Núi Chứa Chan và Văn miếu Trấn Biên; còn phía Bình Phước trước đây bổ sung trải nghiệm rừng núi hoang sơ tại Vườn quốc gia Bù Gia Mập, Trảng cỏ Bù Lạch, Núi Bà Rá và Khu di tích Tà Thiết.'
  },
  28: {
    overview: 'Thành phố Hồ Chí Minh sau sắp xếp năm 2025 bao gồm địa bàn Thành phố Hồ Chí Minh, tỉnh Bình Dương và tỉnh Bà Rịa - Vũng Tàu trước đây, trở thành siêu đô thị du lịch hội tụ đủ di sản đô thị, làng nghề miệt vườn và biển đảo nghỉ dưỡng. Khu vực trung tâm TP.HCM trước đây có Chợ Bến Thành, Dinh Độc Lập, Nhà thờ Đức Bà Sài Gòn, Bưu điện Trung tâm, Phố đi bộ Nguyễn Huệ, Bảo tàng Chứng tích Chiến tranh, Địa đạo Củ Chi và Cần Giờ; khu vực Bình Dương trước đây có Khu du lịch Đại Nam, Chùa Bà Thiên Hậu Bình Dương và vườn trái cây Lái Thiêu; còn khu vực Bà Rịa - Vũng Tàu trước đây mở ra Bãi Sau, Hải đăng Vũng Tàu, Tượng Chúa Kitô Vua, Hồ Tràm, Hồ Cốc và Quần đảo Côn Đảo.'
  },
  29: {
    overview: 'Tỉnh Tây Ninh mới được hợp nhất từ tỉnh Tây Ninh và tỉnh Long An trước đây, gắn kết vùng hành hương núi thiêng Đông Nam Bộ với không gian rừng tràm ngập nước cửa ngõ Đồng Tháp Mười. Khu vực Tây Ninh trước đây có Núi Bà Đen, Tòa Thánh Cao Đài Tây Ninh, Chùa Gò Kén, Hồ Dầu Tiếng, Thung lũng Ma Thiên Lãnh và Vườn quốc gia Lò Gò – Xa Mát; còn khu vực Long An trước đây mang đến trải nghiệm xuồng máy xuyên rừng tại Làng nổi Tân Lập, Khu di tích Vàm Nhựt Tảo và Nhà Trăm Cột.'
  },
  30: {
    overview: 'Hợp nhất tỉnh Đồng Tháp và tỉnh Tiền Giang trước đây, tỉnh Đồng Tháp mới trải dài từ đất sen hồng Đồng Tháp Mười xuôi theo dòng Tiền Giang ra tận cửa biển Gò Công. Tại khu vực Đồng Tháp trước đây, du khách ghé Vườn quốc gia Tràm Chim, Khu du lịch sinh thái Gáo Giồng, Khu di tích Xẻo Quýt, Làng hoa Sa Đéc và Nhà cổ Huỳnh Thủy Lê; sang khu vực Tiền Giang trước đây là Cù lao Thới Sơn, Chùa Vĩnh Tràng, Làng cổ Đông Hòa Hiệp, Chợ nổi Cái Bè, Trại rắn Đồng Tâm và biển Tân Thành Gò Công.'
  },
  31: {
    overview: 'Tỉnh Vĩnh Long sau sắp xếp năm 2025 hợp nhất ba tỉnh Vĩnh Long, Bến Tre và Trà Vinh trước đây, kết nối trọn vẹn xứ cù lao miệt vườn, thủ phủ dừa xanh và không gian chùa Khmer cổ kính. Khu vực Vĩnh Long trước đây có Cù lao An Bình, Làng gạch gốm Mang Thít và Văn Thánh Miếu; khu vực Bến Tre trước đây hấp dẫn với Cồn Phụng, Khu du lịch sinh thái Lan Vương, Vườn trái cây Cái Mơn và Cồn Bửng; còn khu vực Trà Vinh trước đây lưu giữ Ao Bà Om, Chùa Âng, Chùa Hang Trà Vinh, Chùa Vàm Rây, Cồn Chim và Biển Ba Động.'
  },
  32: {
    overview: 'Hợp nhất tỉnh An Giang và tỉnh Kiên Giang trước đây, tỉnh An Giang mới tạo nên tuyến du lịch đa sắc màu từ vùng Thất Sơn – rừng tràm biên giới đến thiên đường biển đảo Tây Nam. Ở khu vực An Giang trước đây có Miếu Bà Chúa Xứ Núi Sam, Lăng Thoại Ngọc Hầu, Chùa Tây An, Núi Cấm, Rừng tràm Trà Sư và Di tích khảo cổ Óc Eo – Ba Thê; ra khu vực Kiên Giang trước đây là Đảo Phú Quốc, Bãi Sao, Cáp treo Hòn Thơm, Hà Tiên, Quần đảo Nam Du, Đảo Hòn Sơn và Quần đảo Hải Tặc.'
  },
  33: {
    overview: 'Thành phố Cần Thơ sau đợt sắp xếp năm 2025 hợp nhất thành phố Cần Thơ cùng hai tỉnh Sóc Trăng và Hậu Giang trước đây, trở thành trung tâm du lịch sông nước và giao thoa văn hóa Kinh – Khmer – Hoa vùng Tây Nam Bộ. Khu vực Cần Thơ trước đây sôi động với Bến Ninh Kiều, Chợ nổi Cái Răng, Nhà cổ Bình Thủy, Cồn Sơn và Vườn cò Bằng Lăng; khu vực Sóc Trăng trước đây nổi bật với Chùa Som Rong, Chùa Dơi, Chùa Khleang và Chùa Chén Kiểu; còn khu vực Hậu Giang trước đây xanh mát với Khu bảo tồn thiên nhiên Lung Ngọc Hoàng và Chợ nổi Ngã Bảy.'
  },
  34: {
    overview: 'Tỉnh Cà Mau hiện nay được hợp nhất từ tỉnh Cà Mau và tỉnh Bạc Liêu trước đây, mở rộng hành trình khám phá vùng cực Nam Tổ quốc từ rừng ngập mặn, rừng tràm U Minh đến không gian văn hóa Đờn ca tài tử và điện gió ven biển. Ở khu vực Cà Mau trước đây có Mũi Cà Mau, Vườn quốc gia Mũi Cà Mau, Khu du lịch Khai Long, Vườn quốc gia U Minh Hạ và Hòn Đá Bạc; còn khu vực Bạc Liêu trước đây lưu dấu Nhà Công tử Bạc Liêu, Cánh đồng điện gió Bạc Liêu, Khu lưu niệm nghệ thuật Đờn ca tài tử và nhạc sĩ Cao Văn Lầu cùng Nhà thờ Tắc Sậy.'
  }
};

module.exports = { PROVINCE_INTROS_2025 };

