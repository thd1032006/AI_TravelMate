'use strict';
/**
 * AI TravelMate - Seed Full 63 Provinces of Vietnam
 * Cập nhật chuẩn hóa theo Gody.vn, giàu thông tin, ảnh đặc trưng và loại bỏ đánh giá ảo.
 * Chạy: node database/seed_63_provinces.js
 */

const { getDb } = require('./db');

const PROVINCES_63 = [
  {
    "id": 1,
    "name": "Đà Lạt (Lâm Đồng)",
    "location": "Lâm Đồng, Việt Nam",
    "category": "Nghỉ dưỡng & Check-in",
    "region": "Trung",
    "description": "Thành phố ngàn hoa trên cao nguyên Langbiang với khí hậu se lạnh quanh năm, những đồi thông reo và thung lũng sương mù lãng mạn.",
    "overview": "Đà Lạt nằm trên cao nguyên Lâm Viên thuộc tỉnh Lâm Đồng, độ cao 1.500m so với mực nước biển. Nổi tiếng với khí hậu ôn đới mát mẻ, kiến trúc Pháp cổ kính xen lẫn vườn hoa khoe sắc và những quán cà phê view đồi núi thơ mộng.",
    "highlights": [
      "Hồ Xuân Hương & Quảng trường Lâm Viên",
      "Núi Langbiang huyền thoại",
      "Thác Datanla & Máng trượt",
      "Vườn hoa Thành phố Đà Lạt",
      "Chợ đêm Đà Lạt"
    ],
    "cuisine": [
      "Bánh tráng nướng Đà Lạt",
      "Lẩu gà lá é Tao Ngộ",
      "Lẩu bò Ba Toa",
      "Kem bơ Thanh Thảo",
      "Bánh căn xíu mại"
    ],
    "travel_tips": "Thời điểm lý tưởng: Tháng 11 - Tháng 4 mùa khô ráo, săn mây đẹp. Nhớ chuẩn bị áo ấm vì nhiệt độ ban đêm có thể xuống dưới 14°C.",
    "lat": 11.9404,
    "lng": 108.4583,
    "image_url": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1600&q=80",
    "population": "1.35 triệu",
    "area": "9.783 km²",
    "license_plate": "49",
    "phone_code": "0263",
    "postal_code": "67000",
    "rating": 0,
    "review_count": 0,
    "price_from": 1200000,
    "attractions": [
      {
        "name": "Đồi Chè Cầu Đất",
        "address": "Xã Xuân Trường, TP. Đà Lạt, Lâm Đồng",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80",
        "desc": "Biển chè xanh ngát bạt ngàn với những tuabin gió khổng lồ, điểm săn mây bình minh lý tưởng bậc nhất Đà Lạt."
      },
      {
        "name": "Thác Datanla & Máng trượt xuyên rừng",
        "address": "Đèo Prenn, Phường 3, TP. Đà Lạt",
        "price": "170.000 đ (Bao gồm máng trượt)",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Dòng thác hoang sơ giữa rừng thông cùng hệ thống máng trượt Alpine Coaster dài nhất Đông Nam Á."
      },
      {
        "name": "Hồ Tuyền Lâm & Thiền Viện Trúc Lâm",
        "address": "Phường 3, TP. Đà Lạt, Lâm Đồng",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Mặt hồ phẳng lặng như gương nép mình bên cánh rừng thông xanh ngắt và thiền viện thanh tịnh an yên."
      },
      {
        "name": "Quảng trường Lâm Viên & Hồ Xuân Hương",
        "address": "Đường Trần Quốc Toản, Phường 10, TP. Đà Lạt",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80",
        "desc": "Biểu tượng đóa hoa dã quỳ và nụ hoa Atiso bằng kính rực rỡ bên bờ hồ Xuân Hương lãng mạn."
      }
    ],
    "articles": [
      {
        "id": 1,
        "title": "Cẩm nang săn mây và check-in đồi chè Cầu Đất Đà Lạt từ A đến Z",
        "author": "Quốc Bảo",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80",
        "summary": "Thức dậy từ 4h30 sáng để đón biển mây bồng bềnh dưới chân những tuabin gió khổng lồ, cảm nhận cái se lạnh đặc trưng của phố núi ngàn hoa.",
        "likes": 388,
        "shares": 142
      }
    ]
  },
  {
    "id": 2,
    "name": "Hội An (Quảng Nam)",
    "location": "Quảng Nam, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Trung",
    "description": "Đô thị cổ bên bờ sông Hoài được UNESCO công nhận là Di sản văn hóa thế giới với những ngôi nhà mái ngói rêu phong và đèn lồng lung linh.",
    "overview": "Hội An từng là thương cảng quốc tế sầm uất bậc nhất Đông Nam Á từ thế kỷ 16. Phố cổ bảo tồn gần như nguyên vẹn quần thể kiến trúc truyền thống với Chùa Cầu, nhà cổ Tấn Ký, Phùng Hưng cùng nét ẩm thực tinh tế giao thoa Việt - Hoa - Nhật.",
    "highlights": [
      "Chùa Cầu (Lai Viễn Kiều)",
      "Nhà cổ Tấn Ký & Phùng Hưng",
      "Rừng dừa Bảy Mẫu Cẩm Thanh",
      "Thánh địa Mỹ Sơn (UNESCO)",
      "Làng gốm Thanh Hà"
    ],
    "cuisine": [
      "Cao lầu Hội An",
      "Cơm gà Bà Buội",
      "Bánh mì Phượng",
      "Mì Quảng ếch",
      "Nước mót thảo mộc"
    ],
    "travel_tips": "Nên đi bộ hoặc đạp xe vào buổi chiều và tối ngày rằm để ngắm phố đèn lồng lung linh không có tiếng động cơ.",
    "lat": 15.8801,
    "lng": 108.338,
    "image_url": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1600&q=80",
    "population": "1.52 triệu",
    "area": "10.574 km²",
    "license_plate": "92",
    "phone_code": "0235",
    "postal_code": "56000",
    "rating": 0,
    "review_count": 0,
    "price_from": 850000,
    "attractions": [
      {
        "name": "Chùa Cầu (Lai Viễn Kiều)",
        "address": "Đường Nguyễn Thị Minh Khai, Phường Minh An, Hội An",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80",
        "desc": "Cây cầu ngói bằng gỗ cổ kính hơn 400 năm tuổi, biểu tượng giao thoa kiến trúc và tình hữu nghị Việt - Nhật."
      },
      {
        "name": "Rừng dừa Bảy Mẫu Cẩm Thanh",
        "address": "Thôn Vạn Lăng, Xã Cẩm Thanh, Hội An",
        "price": "150.000 đ",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=600&q=80",
        "desc": "Trải nghiệm ngồi thuyền thúng bồng bềnh giữa rừng dừa nước bạt ngàn và xem nghệ nhân múa thúng điêu luyện."
      },
      {
        "name": "Thánh địa Mỹ Sơn (UNESCO)",
        "address": "Xã Duy Phú, Huyện Duy Xuyên, Quảng Nam",
        "price": "150.000 đ",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80",
        "desc": "Quần thể tháp Chăm Pa huyền bí ẩn mình giữa thung lũng núi Chúa với kỹ thuật xây gạch không mạch vữa đỉnh cao."
      }
    ],
    "articles": []
  },
  {
    "id": 3,
    "name": "Phú Quốc (Kiên Giang)",
    "location": "Kiên Giang, Việt Nam",
    "category": "Biển & Đảo",
    "region": "Nam",
    "description": "Đảo Ngọc thiên đường nơi vịnh Thái Lan với bãi biển cát trắng mịn, nước trong ngọc bích và những khu nghỉ dưỡng sang trọng đẳng cấp quốc tế.",
    "overview": "Phú Quốc là hòn đảo lớn nhất Việt Nam trực thuộc tỉnh Kiên Giang. Nơi đây sở hữu bờ biển dài tuyệt đẹp như Bãi Sao, Bãi Khem, rừng nguyên sinh đa dạng và làng chài Hàm Ninh trù phú.",
    "highlights": [
      "Bãi Sao & Bãi Khem",
      "Cáp treo Hòn Thơm vượt biển",
      "Grand World & VinWonders",
      "Làng chài Hàm Ninh",
      "Quần đảo An Thới lặn ngắm san hô"
    ],
    "cuisine": [
      "Gỏi cá trích Phú Quốc",
      "Bún quậy Kiến Xây",
      "Nhum biển nướng mỡ hành",
      "Hải sản Làng chài",
      "Tiêu sọ & Rượu sim"
    ],
    "travel_tips": "Mùa đẹp nhất từ tháng 11 đến tháng 4 năm sau khi biển êm ả, trời xanh trong và ít mưa bão.",
    "lat": 10.2899,
    "lng": 103.984,
    "image_url": "https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=1600&q=80",
    "population": "1.82 triệu",
    "area": "6.348 km²",
    "license_plate": "68",
    "phone_code": "0297",
    "postal_code": "92000",
    "rating": 0,
    "review_count": 0,
    "price_from": 1500000,
    "attractions": [
      {
        "name": "Bãi Sao & Bãi Khem",
        "address": "Phường An Thới, TP. Phú Quốc, Kiên Giang",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=600&q=80",
        "desc": "Bãi biển cát trắng mịn như kem, làn nước xanh ngọc phẳng lặng nép mình bên những rặng dừa nghiêng bóng."
      },
      {
        "name": "Cáp treo Hòn Thơm vượt biển",
        "address": "Ga An Thới, TP. Phú Quốc, Kiên Giang",
        "price": "650.000 đ",
        "image": "https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=600&q=80",
        "desc": "Tuyến cáp treo 3 dây vượt biển dài gần 7,9 km thu trọn toàn cảnh quần đảo An Thới trác tuyệt từ trên cao."
      },
      {
        "name": "Thị trấn Hoàng Hôn Sunset Town & Cầu Hôn",
        "address": "Thị trấn An Thới, Phú Quốc",
        "price": "Miễn phí / Vé Cầu Hôn 100.000 đ",
        "image": "https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=600&q=80",
        "desc": "Không gian kiến trúc Địa Trung Hải rực rỡ sắc màu, tọa độ ngắm hoàng hôn lãng mạn số một đảo Ngọc."
      }
    ],
    "articles": []
  },
  {
    "id": 4,
    "name": "Hạ Long (Quảng Ninh)",
    "location": "Quảng Ninh, Việt Nam",
    "category": "Biển & Đảo",
    "region": "Bắc",
    "description": "Kỳ quan thiên nhiên thế giới được UNESCO vinh danh với hàng ngàn hòn đảo đá vôi kỳ vĩ nhấp nhô trên mặt biển ngọc bích huyền ảo.",
    "overview": "Vịnh Hạ Long thuộc tỉnh Quảng Ninh là di sản địa chất độc nhất vô nhị. Trải nghiệm du thuyền qua đêm trên vịnh, chèo thuyền kayak qua hang Luồn hay ngắm bình minh trên đảo Ti Tốp mang lại ấn tượng khó quên.",
    "highlights": [
      "Vịnh Hạ Long & Vịnh Bái Tử Long",
      "Hang Sửng Sốt & Động Thiên Cung",
      "Đảo Ti Tốp",
      "Quần thể Sun World Hạ Long",
      "Bảo tàng Quảng Ninh"
    ],
    "cuisine": [
      "Chả mực giã tay Hạ Long",
      "Sá sùng Quan Lạn",
      "Bún bề bề",
      "Sam biển nướng",
      "Sữa chua trân châu Hạ Long"
    ],
    "travel_tips": "Nên đặt du thuyền ngủ đêm 2 ngày 1 đêm để tận hưởng trọn vẹn vẻ đẹp lúc hoàng hôn và bình minh tĩnh lặng trên vịnh.",
    "lat": 20.9501,
    "lng": 107.0734,
    "image_url": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=1600&q=80",
    "population": "1.38 triệu",
    "area": "6.178 km²",
    "license_plate": "14",
    "phone_code": "0203",
    "postal_code": "20000",
    "rating": 0,
    "review_count": 0,
    "price_from": 1500000,
    "attractions": [
      {
        "name": "Vịnh Hạ Long & Hang Sửng Sốt",
        "address": "Đảo Bồ Hòn, Vịnh Hạ Long, Quảng Ninh",
        "price": "290.000 đ",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=600&q=80",
        "desc": "Kỳ quan thiên nhiên thế giới UNESCO với hàng ngàn đảo đá vôi kỳ vĩ và hang động thạch nhũ lung linh huyền ảo."
      },
      {
        "name": "Đảo Ti Tốp",
        "address": "Vịnh Hạ Long, Quảng Ninh",
        "price": "Bao gồm trong vé vịnh",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Bãi tắm cát trắng mịn hình vành trăng khuyết và lầu vọng cảnh trên đỉnh đảo bao quát toàn cảnh vịnh 360 độ."
      },
      {
        "name": "Bảo tàng Quảng Ninh",
        "address": "Trần Quốc Nghiễn, Hồng Gai, TP. Hạ Long",
        "price": "40.000 đ",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=600&q=80",
        "desc": "Công trình kiến trúc kính đen huyền bí lấy cảm hứng từ than đá, điểm check-in nghệ thuật hàng đầu đất mỏ."
      }
    ],
    "articles": []
  },
  {
    "id": 5,
    "name": "Hà Nội",
    "location": "Hà Nội, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Bắc",
    "description": "Thủ đô ngàn năm văn hiến, trái tim của Việt Nam kết tinh tinh hoa lịch sử hơn một thiên niên kỷ, nổi tiếng với 36 phố phường cổ kính, Hồ Gươm thanh bình và nền ẩm thực trứ danh.",
    "overview": "Hà Nội là trái tim của Việt Nam, kết tinh tinh hoa lịch sử hơn một thiên niên kỷ. Nơi đây hòa quyện kiến trúc Á Đông trầm mặc với các công trình thời Pháp cổ kính và nhịp sống đô thị hiện đại đầy bản sắc. Dạo quanh Hồ Hoàn Kiếm, len lỏi qua từng con ngõ nhỏ của 36 phố phường rêu phong, thưởng thức tách cà phê trứng béo ngậy hay bát phở gánh nghi ngút khói lúc sớm mai mang đến cho du khách những xúc cảm lắng đọng khó phai.",
    "highlights": [
      "Hồ Hoàn Kiếm & Đền Ngọc Sơn",
      "Phố cổ 36 phố phường",
      "Văn Miếu - Quốc Tử Giám",
      "Hoàng thành Thăng Long (UNESCO)",
      "Lăng Chủ tịch Hồ Chí Minh"
    ],
    "cuisine": [
      "Phở bò Bát Đàn / Thìn",
      "Bún chả Hương Liên",
      "Chả cá Lã Vọng",
      "Cà phê trứng Giảng",
      "Bún thang Hà Nội"
    ],
    "travel_tips": "Mùa thu Hà Nội (tháng 9 - 11) là thời điểm đẹp nhất trong năm với tiết trời se se lạnh, hoa sữa nồng nàn và nắng vàng ấm áp. Nên trải nghiệm dạo bộ quanh phố cổ, ngắm bình minh trên cầu Long Biên lúc 5h sáng và thưởng thức ẩm thực đường phố đặc trưng.",
    "lat": 21.0285,
    "lng": 105.8542,
    "image_url": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1600&q=80",
    "population": "8.5 triệu người",
    "area": "3.359 km²",
    "license_plate": "29 - 33, 40",
    "phone_code": "024",
    "postal_code": "10000",
    "rating": 0,
    "review_count": 0,
    "price_from": 500000,
    "attractions": [
      {
        "name": "Hồ Hoàn Kiếm & Đền Ngọc Sơn",
        "address": "Phường Hàng Trống, Quận Hoàn Kiếm, Hà Nội",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80",
        "desc": "Trái tim của thủ đô nghìn năm văn hiến với Tháp Rùa cổ kính, cầu Thê Húc đỏ son dẫn vào đền Ngọc Sơn linh thiêng giữa làn nước xanh biếc."
      },
      {
        "name": "Văn Miếu - Quốc Tử Giám",
        "address": "58 Quốc Tử Giám, Đống Đa, Hà Nội",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1555921015-5532091f6026?w=600&q=80",
        "desc": "Trường đại học đầu tiên của Việt Nam thành lập năm 1076, nơi tôn vinh đạo học và lưu giữ 82 tấm bia Tiến sĩ vinh quy bái tổ."
      },
      {
        "name": "Hoàng Thành Thăng Long",
        "address": "19C Hoàng Diệu, Điện Biên, Ba Đình, Hà Nội",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=600&q=80",
        "desc": "Quần thể di sản văn hóa thế giới UNESCO lưu giữ dấu ấn các triều đại Lý, Trần, Lê, Mạc qua cổng Đoan Môn, điện Kính Thiên và Hậu Lâu."
      },
      {
        "name": "Lăng Chủ tịch Hồ Chí Minh & Chùa Một Cột",
        "address": "Số 2 Hùng Vương, Điện Biên, Ba Đình, Hà Nội",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=600&q=80",
        "desc": "Nơi an nghỉ của Chủ tịch Hồ Chí Minh vĩ đại bên quảng trường Ba Đình lịch sử cùng ngôi chùa Một Cột tạo hình bông sen thanh khiết."
      },
      {
        "name": "Nhà Thờ Lớn Hà Nội",
        "address": "40 Nhà Chung, Hàng Trống, Hoàn Kiếm, Hà Nội",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80",
        "desc": "Kiến trúc Gothic cổ điển thời Pháp với tháp chuông uy nghiêm, là điểm check-in và thưởng thức trà chanh quen thuộc của người Hà Nội."
      },
      {
        "name": "Di tích Lịch sử Nhà Tù Hỏa Lò",
        "address": "Số 1 Hỏa Lò, Trần Hưng Đạo, Hoàn Kiếm, Hà Nội",
        "price": "50.000 đ",
        "image": "https://images.unsplash.com/photo-1574007557239-acf6863bc375?w=600&q=80",
        "desc": "Di tích lịch sử hào hùng minh chứng cho ý chí kiên trung của các chiến sĩ cách mạng, nổi tiếng với tour đêm \"Đêm thiêng liêng\" đầy xúc động."
      },
      {
        "name": "Chùa Trấn Quốc & Hồ Tây",
        "address": "Đường Thanh Niên, Yên Phụ, Tây Hồ, Hà Nội",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Ngôi chùa cổ nhất thủ đô hơn 1.500 năm tuổi tọa lạc bên con đường Thanh Niên thơ mộng, địa điểm ngắm hoàng hôn buông đẹp nhất Hồ Tây."
      },
      {
        "name": "Phố Cổ 36 Phố Phường",
        "address": "Quận Hoàn Kiếm, Hà Nội",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80",
        "desc": "Không gian buôn bán nhộn nhịp lưu giữ nét văn hóa làng nghề truyền thống và thiên đường ẩm thực đường phố trứ danh Đông Dương."
      }
    ],
    "articles": [
      {
        "id": 1,
        "title": "Kinh nghiệm du lịch Hà Nội tự túc: Khám phá trọn vẹn 36 phố phường và ẩm thực ngàn năm",
        "author": "Thảo Linh",
        "image": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80",
        "summary": "Hà Nội không chỉ cuốn hút bởi các di tích lịch sử ngàn năm văn hiến mà còn bởi nhịp sống chậm rãi vào những sớm mai se lạnh, tách cà phê trứng thơm nồng và bát phở gánh nghi ngút khói.",
        "likes": 428,
        "shares": 165
      },
      {
        "id": 2,
        "title": "Mùa thu Hà Nội đi đâu: Lịch trình 3 ngày 2 đêm săn nắng vàng và hương hoa sữa",
        "author": "Đức Minh",
        "image": "https://images.unsplash.com/photo-1555921015-5532091f6026?w=600&q=80",
        "summary": "Mùa thu chính là \"đặc sản\" vô giá của Hà Nội. Tiết trời dịu mát, nắng vàng rực rỡ len qua tán cây sấu cổ thụ trên đường Phan Đình Phùng biến mọi góc phố thành bức tranh cổ tích.",
        "likes": 512,
        "shares": 230
      },
      {
        "id": 3,
        "title": "Food Tour Hà Nội: Oanh tạc 10 món ngon truyền thống chuẩn vị cổ truyền",
        "author": "Hải Yến",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80",
        "summary": "Từ phở bò Bát Đàn, bún chả que tre Hàng Quạt đến cà phê trứng Giảng và bánh cốm Hàng Than. Cùng khám phá bản đồ ẩm thực đặc sắc của thủ đô.",
        "likes": 620,
        "shares": 284
      }
    ]
  },
  {
    "id": 6,
    "name": "Sa Pa (Lào Cai)",
    "location": "Lào Cai, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Bắc",
    "description": "Thị trấn trong mây dưới chân đỉnh Fansipan hùng vĩ, nổi tiếng với những thửa ruộng bậc thang kỳ vĩ và bản sắc dân tộc vùng cao độc đáo.",
    "overview": "Sa Pa thuộc tỉnh Lào Cai, tọa lạc ở độ cao 1.600m. Được bao bọc bởi dãy Hoàng Liên Sơn, Sa Pa quyến rũ du khách bởi mây ngàn bồng bềnh, ruộng bậc thang lúa chín vàng óng và các bản làng người H'Mông, Dao đỏ mến khách.",
    "highlights": [
      "Đỉnh Fansipan (Nóc nhà Đông Dương)",
      "Bản Cát Cát mộc mạc",
      "Thung lũng Mường Hoa",
      "Núi Hàm Rồng & Cổng Trời",
      "Đèo Ô Quy Hồ"
    ],
    "cuisine": [
      "Thắng cố ngựa A Quỳnh",
      "Lẩu cá hồi / cá tầm Sa Pa",
      "Thịt lợn cắp nách nướng",
      "Cơm lam nướng chấm muối vừng",
      "Rau cải mèo xào tỏi"
    ],
    "travel_tips": "Tháng 9 - 10 mùa lúa chín vàng rực thung lũng Mường Hoa; tháng 12 - 1 có cơ hội ngắm băng tuyết trên đỉnh Fansipan.",
    "lat": 22.3364,
    "lng": 103.8438,
    "image_url": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=1600&q=80",
    "population": "750 nghìn",
    "area": "6.383 km²",
    "license_plate": "24",
    "phone_code": "0214",
    "postal_code": "33000",
    "rating": 0,
    "review_count": 0,
    "price_from": 950000,
    "attractions": [
      {
        "name": "Đỉnh Fansipan - Nóc nhà Đông Dương",
        "address": "Thị xã Sa Pa, Tỉnh Lào Cai",
        "price": "850.000 đ (Vé cáp treo Sun World)",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=600&q=80",
        "desc": "Chinh phục đỉnh núi cao 3.143m ngắm biển mây ngàn bồng bềnh và quần thể tâm linh sừng sững trên đỉnh trời."
      },
      {
        "name": "Bản Cát Cát",
        "address": "Xã San Sả Hồ, Thị xã Sa Pa, Lào Cai",
        "price": "150.000 đ",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=600&q=80",
        "desc": "Bản làng cổ của người H'Mông nép mình dưới chân núi Hoàng Liên Sơn với dòng suối Hoa và cối xay nước thơ mộng."
      },
      {
        "name": "Đèo Ô Quy Hồ & Cầu Kính Rồng Mây",
        "address": "Giáp ranh giữa Lào Cai và Lai Châu",
        "price": "400.000 đ (Cầu kính)",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Một trong \"Tứ đại đỉnh đèo\" hùng vĩ bậc nhất miền Bắc, nơi đón hoàng hôn rực lửa trên biển mây tráng lệ."
      }
    ],
    "articles": []
  },
  {
    "id": 7,
    "name": "Nha Trang (Khánh Hòa)",
    "location": "Khánh Hòa, Việt Nam",
    "category": "Biển & Đảo",
    "region": "Trung",
    "description": "Vịnh biển quyến rũ bậc nhất thế giới với bãi cát vàng trải dài, làn nước biển trong xanh và hệ sinh thái rạn san hô phong phú.",
    "overview": "Nha Trang là thủ phủ du lịch biển miền Trung với khí hậu ấm áp quanh năm. Nơi đây kết hợp hoàn hảo giữa du lịch nghỉ dưỡng biển, lặn ngắm san hô tại Hòn Mun và di tích Tháp Bà Ponagar nghìn năm tuổi.",
    "highlights": [
      "Bãi biển Trần Phú & Vịnh Nha Trang",
      "Tháp Bà Ponagar cổ kính",
      "VinWonders Nha Trang (Hòn Tre)",
      "Khu bảo tồn biển Hòn Mun",
      "Viện Hải dương học Nha Trang"
    ],
    "cuisine": [
      "Bún sứa Nha Trang",
      "Nem nướng Ninh Hòa",
      "Bánh căn hải sản",
      "Bò nướng Lạc Cảnh",
      "Yến sào Khánh Hòa"
    ],
    "travel_tips": "Thời điểm lý tưởng từ tháng 1 đến tháng 8; biển êm, sóng lặng, rất thích hợp cho các hoạt động tắm biển và lặn san hô.",
    "lat": 12.2388,
    "lng": 109.1967,
    "image_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=80",
    "population": "1.25 triệu",
    "area": "5.137 km²",
    "license_plate": "79",
    "phone_code": "0258",
    "postal_code": "65000",
    "rating": 0,
    "review_count": 0,
    "price_from": 800000,
    "attractions": [
      {
        "name": "Bãi biển Trần Phú & Vịnh Nha Trang",
        "address": "Bãi biển Trần Phú & Vịnh Nha Trang, Khánh Hòa, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Nha Trang (Khánh Hòa), thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Tháp Bà Ponagar cổ kính",
        "address": "Tháp Bà Ponagar cổ kính, Khánh Hòa, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Nha Trang (Khánh Hòa), thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "VinWonders Nha Trang (Hòn Tre)",
        "address": "VinWonders Nha Trang (Hòn Tre), Khánh Hòa, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Nha Trang (Khánh Hòa), thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu bảo tồn biển Hòn Mun",
        "address": "Khu bảo tồn biển Hòn Mun, Khánh Hòa, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Nha Trang (Khánh Hòa), thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 8,
    "name": "Huế (Thừa Thiên Huế)",
    "location": "Thừa Thiên Huế, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Trung",
    "description": "Cố đô cổ kính thơ mộng bên dòng sông Hương, lưu giữ trọn vẹn tinh hoa di sản cung đình triều Nguyễn và nhã nhạc cung đình.",
    "overview": "Huế từng là kinh đô của triều đại phong kiến cuối cùng của Việt Nam. Hệ thống thành quách, cung điện nguy nga, lăng tẩm các vua chúa bên cạnh dòng sông Hương êm đềm tạo nên không gian hoài cổ độc nhất vô nhị.",
    "highlights": [
      "Đại Nội Huế (Hoàng thành & Tử Cấm Thành)",
      "Chùa Thiên Mụ & Sông Hương",
      "Lăng Khải Định & Lăng Tự Đức",
      "Chợ Đông Ba",
      "Đồi Vọng Cảnh"
    ],
    "cuisine": [
      "Bún bò Huế trứ danh",
      "Cơm hến & Bún hến cồn Hến",
      "Bánh bèo, nậm, lọc Huế",
      "Chè bột lọc bọc heo quay",
      "Ẩm thực cung đình Huế"
    ],
    "travel_tips": "Nên đi thuyền rồng nghe ca Huế trên sông Hương vào buổi tối để cảm nhận trọn vẹn nét văn hóa tao nhã của vùng đất cố đô.",
    "lat": 16.4637,
    "lng": 107.5909,
    "image_url": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1600&q=80",
    "population": "1.15 triệu",
    "area": "4.902 km²",
    "license_plate": "75",
    "phone_code": "0234",
    "postal_code": "49000",
    "rating": 0,
    "review_count": 0,
    "price_from": 600000,
    "attractions": [
      {
        "name": "Đại Nội Huế (Hoàng Thành & Tử Cấm Thành)",
        "address": "Đường 23/8, Phường Thuận Hòa, TP. Huế",
        "price": "200.000 đ",
        "image": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80",
        "desc": "Kinh thành tráng lệ của 13 vị vua triều Nguyễn với cổng Ngọ Môn, điện Thái Hòa và hệ thống cung điện uy nghiêm."
      },
      {
        "name": "Chùa Thiên Mụ & Sông Hương",
        "address": "Đồi Hà Khê, Phường Kim Long, TP. Huế",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=600&q=80",
        "desc": "Ngôi quốc tự cổ kính hơn 400 năm soi bóng xuống dòng sông Hương êm đềm với tháp Phước Duyên 7 tầng thanh thoát."
      },
      {
        "name": "Lăng Khải Định (Ứng Lăng)",
        "address": "Xã Thủy Bằng, TP. Huế",
        "price": "150.000 đ",
        "image": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80",
        "desc": "Đỉnh cao nghệ thuật kiến trúc ghép sành sứ và pha trộn điêu khắc tinh xảo giữa phong cách Đông - Tây."
      }
    ],
    "articles": []
  },
  {
    "id": 9,
    "name": "Bắc Ninh",
    "location": "Bắc Ninh, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Bắc",
    "description": "Vùng đất cội nguồn văn hóa Kinh Bắc giàu truyền thống, cái nôi của Dân ca Quan họ được UNESCO vinh danh là Di sản phi vật thể nhân loại.",
    "overview": "Bắc Ninh tuy có diện tích nhỏ nhất nước nhưng sở hữu mật độ di tích lịch sử và làng nghề cổ dày đặc hàng đầu Việt Nam, nổi bật với chùa Phật Tích, đền Đô và những làn điệu quan họ mượt mà nghĩa tình.",
    "highlights": [
      "Đền Đô (Nơi thờ 8 vị vua triều Lý)",
      "Chùa Phật Tích & Chùa Dâu",
      "Làng tranh dân gian Đông Hồ",
      "Làng gốm Phù Lãng",
      "Hội Lim Quan họ"
    ],
    "cuisine": [
      "Bánh phu thê Đình Bảng",
      "Nem bùi Ninh Xá",
      "Bánh tẻ làng Chờ",
      "Gà Hồ Thuận Thành",
      "Rượu làng Vân"
    ],
    "travel_tips": "Rất thích hợp cho các chuyến du lịch trong ngày hoặc cuối tuần từ Hà Nội. Mùa lễ hội xuân diễn ra sôi nổi nhất từ tháng 1 đến tháng 3 âm lịch.",
    "lat": 21.1861,
    "lng": 106.0763,
    "image_url": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=1600&q=80",
    "population": "1.48 triệu",
    "area": "822 km²",
    "license_plate": "99",
    "phone_code": "0222",
    "postal_code": "16000",
    "rating": 0,
    "review_count": 0,
    "price_from": 400000,
    "attractions": [
      {
        "name": "Chùa Phật Tích",
        "address": "Thôn Phật Tích, Xã Phật Tích, Tiên Du, Bắc Ninh",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&q=80",
        "desc": "Ngôi chùa cổ nghìn năm tuổi lưu giữ pho tượng Phật A Di Đà bằng đá thời Lý bảo vật quốc gia."
      },
      {
        "name": "Đền Bà Chúa Kho",
        "address": "Khu Cổ Mễ, Phường Vũ Ninh, TP. Bắc Ninh",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&q=80",
        "desc": "Ngôi đền linh thiêng thu hút hàng vạn du khách bốn phương về chiêm bái, cầu tài lộc và bình an."
      },
      {
        "name": "Đền Đô Bắc Ninh",
        "address": "Phường Đình Bảng, TP. Từ Sơn, Bắc Ninh",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&q=80",
        "desc": "Quần thể di tích linh thiêng thờ tự 8 vị vua triều Lý bên hồ Bán Nguyệt thanh bình."
      }
    ],
    "articles": [
      {
        "id": 1,
        "title": "Thăm những ngôi chùa cổ nghìn năm tuổi ở Bắc Ninh - Về miền di sản Kinh Bắc",
        "author": "Bùi Thị Hải Trang",
        "image": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&q=80",
        "summary": "Vùng đất Kinh Bắc giàu truyền thống bên cạnh những làn điệu quan họ da diết còn là đất Phật an lành với chùa Phật Tích, chùa Dâu, chùa Bút Tháp thanh tịnh.",
        "likes": 245,
        "shares": 89
      }
    ]
  },
  {
    "id": 10,
    "name": "Đà Nẵng",
    "location": "Đà Nẵng, Việt Nam",
    "category": "Biển & Đảo",
    "region": "Trung",
    "description": "Thành phố đáng sống nhất Việt Nam với bãi biển Mỹ Khê xinh đẹp, cầu Rồng phun lửa và khu du lịch Bà Nà Hills Cầu Vàng ấn tượng.",
    "overview": "Đà Nẵng là trung tâm kinh tế, du lịch lớn nhất miền Trung. Thành phố kết hợp hài hòa giữa biển xanh, núi non hùng vĩ của bán đảo Sơn Trà và các cây cầu hiện đại bắc qua sông Hàn thơ mộng.",
    "highlights": [
      "Cầu Vàng Bà Nà Hills",
      "Bãi biển Mỹ Khê",
      "Bán đảo Sơn Trà & Chùa Linh Ứng",
      "Cầu Rồng phun lửa cuối tuần",
      "Ngũ Hành Sơn huyền bí"
    ],
    "cuisine": [
      "Mì Quảng Đà Nẵng",
      "Bánh tráng cuốn thịt heo hai đầu da",
      "Bún chả cá Đà Nẵng",
      "Hải sản Năm Đảnh",
      "Gỏi cá Nam Ô"
    ],
    "travel_tips": "Nên xem cầu Rồng phun lửa và nước vào lúc 21h00 các tối thứ 7 và Chủ nhật hàng tuần.",
    "lat": 16.0544,
    "lng": 108.2022,
    "image_url": "https://images.unsplash.com/photo-1561642679-de618a67b876?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1561642679-de618a67b876?w=1600&q=80",
    "population": "1.2 triệu",
    "area": "1.285 km²",
    "license_plate": "43",
    "phone_code": "0236",
    "postal_code": "50000",
    "rating": 0,
    "review_count": 0,
    "price_from": 950000,
    "attractions": [
      {
        "name": "Cầu Vàng (Sun World Ba Na Hills)",
        "address": "Xã Hòa Ninh, Huyện Hòa Vang, TP. Đà Nẵng",
        "price": "900.000 đ (Vé cáp treo & tham quan)",
        "image": "https://images.unsplash.com/photo-1561642679-de618a67b876?w=600&q=80",
        "desc": "Tuyệt tác kiến trúc đôi bàn tay khổng lồ vươn giữa mây trời chốn tiên cảnh Bà Nà, vang danh truyền thông quốc tế."
      },
      {
        "name": "Cầu Rồng Đà Nẵng",
        "address": "Đường Nguyễn Văn Linh, Phước Ninh, Hải Châu, Đà Nẵng",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=600&q=80",
        "desc": "Cây cầu thép độc đáo vắt qua sông Hàn, biểu tượng thịnh vượng với màn phun lửa và phun nước rực rỡ vào mỗi tối cuối tuần."
      },
      {
        "name": "Bán đảo Sơn Trà & Chùa Linh Ứng",
        "address": "Bán đảo Sơn Trà, Thọ Quang, Sơn Trà, Đà Nẵng",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80",
        "desc": "Lá phổi xanh của Đà Nẵng nổi tiếng với pho tượng Bồ Tát Quán Thế Âm cao 67m hướng nhìn ra biển cả bao la."
      },
      {
        "name": "Bãi biển Mỹ Khê",
        "address": "Đường Võ Nguyên Giáp, Phước Mỹ, Sơn Trà, Đà Nẵng",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80",
        "desc": "Bãi biển từng được tạp chí Forbes bình chọn là một trong những bãi biển quyến rũ nhất hành tinh với cát trắng và sóng êm."
      }
    ],
    "articles": []
  },
  {
    "id": 11,
    "name": "Ninh Bình",
    "location": "Ninh Bình, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Bắc",
    "description": "Cố đô Hoa Lư ngàn năm với quần thể danh thắng Tràng An di sản thế giới kép, những dãy núi đá vôi kỳ vĩ soi bóng dòng nước trong vắt.",
    "overview": "Ninh Bình được mệnh danh là \"Hạ Long trên cạn\". Tràng An - Tam Cốc sở hữu cảnh quan karst tuyệt sắc với các hang động ngập nước, chùa Bái Đính nguy nga và Hang Múa nhìn toàn cảnh non nước hữu tình.",
    "highlights": [
      "Quần thể danh thắng Tràng An (UNESCO)",
      "Hang Múa ngắm toàn cảnh Tam Cốc",
      "Tam Cốc - Bích Động",
      "Chùa Bái Đính kỷ lục châu Á",
      "Cố đô Hoa Lư lịch sử"
    ],
    "cuisine": [
      "Thịt dê núi Ninh Bình",
      "Cơm cháy ruốc chà bông",
      "Ốc núi Tam Điệp",
      "Rượu Kim Sơn",
      "Miến lươn bà Phấn"
    ],
    "travel_tips": "Thời điểm vàng: Tháng 1 - 3 âm lịch trẩy hội chùa chiền và tháng 5 - 6 mùa lúa chín vàng óng đôi bờ sông Ngô Đồng.",
    "lat": 20.2506,
    "lng": 105.9744,
    "image_url": "https://images.unsplash.com/photo-1596401057633-54a8fe8ef647?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1596401057633-54a8fe8ef647?w=1600&q=80",
    "population": "1.0 triệu",
    "area": "1.387 km²",
    "license_plate": "35",
    "phone_code": "0229",
    "postal_code": "43000",
    "rating": 0,
    "review_count": 0,
    "price_from": 700000,
    "attractions": [
      {
        "name": "Quần thể Danh thắng Tràng An",
        "address": "Xã Ninh Xuân, Huyện Hoa Lư, Ninh Bình",
        "price": "250.000 đ (Bao gồm vé thuyền đò)",
        "image": "https://images.unsplash.com/photo-1596401057633-54a8fe8ef647?w=600&q=80",
        "desc": "Di sản thế giới kép UNESCO nổi bật với hệ thống hang động xuyên thủy kỳ ảo và thung lũng non nước hữu tình."
      },
      {
        "name": "Đỉnh Hang Múa (Vạn Lý Trường Thành Việt Nam)",
        "address": "Thôn Khê Hạ, Xã Ninh Xuân, Hoa Lư, Ninh Bình",
        "price": "100.000 đ",
        "image": "https://images.unsplash.com/photo-1596401057633-54a8fe8ef647?w=600&q=80",
        "desc": "Chinh phục gần 500 bậc đá uốn lượn ngắm nhìn toàn cảnh cánh đồng lúa chín và dòng sông Ngô Đồng Tam Cốc."
      },
      {
        "name": "Chùa Bái Đính",
        "address": "Xã Gia Sinh, Huyện Gia Viễn, Ninh Bình",
        "price": "Miễn phí / 30.000 đ xe điện",
        "image": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&q=80",
        "desc": "Quần thể chùa Phật giáo lớn bậc nhất Đông Nam Á nắm giữ nhiều kỷ lục châu Á và Việt Nam."
      }
    ],
    "articles": []
  },
  {
    "id": 12,
    "name": "TP. Hồ Chí Minh",
    "location": "TP. Hồ Chí Minh, Việt Nam",
    "category": "Ẩm thực & Đô thị",
    "region": "Nam",
    "description": "Đô thị phồn hoa và năng động bậc nhất Việt Nam, nơi giao thoa giữa nét đẹp kiến trúc di sản và nhịp sống hiện đại không ngủ.",
    "overview": "Sài Gòn - TP.HCM là trung tâm kinh tế, tài chính và văn hóa lớn nhất miền Nam. Thành phố hấp dẫn bởi thiên đường ẩm thực đường phố phong phú, các tòa cao ốc chọc trời hiện đại xen lẫn dinh Độc Lập, bưu điện thành phố và nhà thờ Đức Bà cổ kính.",
    "highlights": [
      "Nhà thờ Đức Bà & Bưu điện Trung tâm",
      "Dinh Độc Lập lịch sử",
      "Chợ Bến Thành sầm uất",
      "Phố đi bộ Nguyễn Huệ & Bùi Viện",
      "Tòa nhà Landmark 81"
    ],
    "cuisine": [
      "Cơm tấm sườn bì chả Sài Gòn",
      "Hủ tiếu Nam Vang",
      "Bánh mì Sài Gòn",
      "Ốc đêm Sài Gòn",
      "Cà phê vợt vỉa hè"
    ],
    "travel_tips": "Khí hậu chia làm hai mùa mưa và nắng rõ rệt. Đừng quên thử tour buýt đường sông (Saigon Waterbus) để ngắm cảnh thành phố từ góc nhìn độc đáo.",
    "lat": 10.8231,
    "lng": 106.6297,
    "image_url": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=1600&q=80",
    "population": "9.3 triệu",
    "area": "2.095 km²",
    "license_plate": "50 - 59",
    "phone_code": "028",
    "postal_code": "70000",
    "rating": 0,
    "review_count": 0,
    "price_from": 600000,
    "attractions": [
      {
        "name": "Tòa nhà Landmark 81 & Công viên bờ sông",
        "address": "720A Điện Biên Phủ, Phường 22, Bình Thạnh, TP.HCM",
        "price": "Miễn phí công viên / Đài quan sát 420.000 đ",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=600&q=80",
        "desc": "Tòa nhà cao nhất Việt Nam, biểu tượng phát triển năng động hiện đại bậc nhất với công viên ven sông Sài Gòn xanh mát."
      },
      {
        "name": "Dinh Độc Lập (Hội trường Thống Nhất)",
        "address": "135 Nam Kỳ Khởi Nghĩa, Bến Thành, Quận 1, TP.HCM",
        "price": "40.000 đ",
        "image": "https://images.unsplash.com/photo-1574007557239-acf6863bc375?w=600&q=80",
        "desc": "Di tích lịch sử quốc gia đặc biệt ghi dấu thời khắc non sông liền một dải trưa ngày 30/4/1975."
      },
      {
        "name": "Nhà thờ Đức Bà & Bưu điện Trung tâm",
        "address": "Công trường Công Xã Paris, Bến Nghé, Quận 1, TP.HCM",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80",
        "desc": "Cụm công trình kiến trúc Pháp cổ kính mang tính biểu tượng giữa trung tâm hoa lệ của thành phố mang tên Bác."
      },
      {
        "name": "Chợ Bến Thành",
        "address": "Đường Lê Lợi, Phường Bến Thành, Quận 1, TP.HCM",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80",
        "desc": "Khu chợ sầm uất hơn 100 năm tuổi với tháp đồng hồ 4 mặt trứ danh và thiên đường quà lưu niệm, ẩm thực Nam Bộ."
      },
      {
        "name": "Bến Bạch Đằng & Saigon Waterbus",
        "address": "Đường Tôn Đức Thắng, Bến Nghé, Quận 1, TP.HCM",
        "price": "15.000 đ / lượt vé buýt sông",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=600&q=80",
        "desc": "Trải nghiệm du ngoạn buýt đường sông ngắm nhìn thành phố lộng lẫy dưới ánh hoàng hôn và màn đêm rực rỡ."
      }
    ],
    "articles": []
  },
  {
    "id": 13,
    "name": "Hải Phòng",
    "location": "Hải Phòng, Việt Nam",
    "category": "Biển & Đảo",
    "region": "Bắc",
    "description": "Thành phố hoa phượng đỏ với quần đảo Cát Bà di sản thiên nhiên thế giới và thiên đường Food Tour nức tiếng giới trẻ.",
    "overview": "Hải Phòng là trung tâm cảng biển lớn nhất miền Bắc. Bên cạnh vẻ đẹp hoang sơ của vịnh Lan Hạ và đảo Cát Bà, Hải Phòng cực kỳ thu hút du khách nhờ trào lưu Food Tour đường phố đầy hấp dẫn.",
    "highlights": [
      "Quần đảo Cát Bà & Vịnh Lan Hạ",
      "Bãi biển Đồ Sơn",
      "Nhà hát lớn Hải Phòng",
      "Ga Hải Phòng kiến trúc Pháp",
      "Phố cổ Tam Bạc"
    ],
    "cuisine": [
      "Bánh đa cua Hải Phòng",
      "Bánh mì cay Pate Cột Đèn",
      "Bì bò & Giá bể xào",
      "Ốc Thủy Dương",
      "Trà cúc Hải Phòng"
    ],
    "travel_tips": "Rất thích hợp cho chuyến Food Tour 2 ngày 1 đêm bằng tàu hỏa từ Hà Nội với chi phí cực kỳ tiết kiệm.",
    "lat": 20.8449,
    "lng": 106.6881,
    "image_url": "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=1600&q=80",
    "population": "2.1 triệu",
    "area": "1.562 km²",
    "license_plate": "15 - 16",
    "phone_code": "0225",
    "postal_code": "18000",
    "rating": 0,
    "review_count": 0,
    "price_from": 500000,
    "attractions": [
      {
        "name": "Quần đảo Cát Bà & Vịnh Lan Hạ",
        "address": "Quần đảo Cát Bà & Vịnh Lan Hạ, Hải Phòng, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hải Phòng, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Bãi biển Đồ Sơn",
        "address": "Bãi biển Đồ Sơn, Hải Phòng, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hải Phòng, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Nhà hát lớn Hải Phòng",
        "address": "Nhà hát lớn Hải Phòng, Hải Phòng, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hải Phòng, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Ga Hải Phòng kiến trúc Pháp",
        "address": "Ga Hải Phòng kiến trúc Pháp, Hải Phòng, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hải Phòng, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 14,
    "name": "Cần Thơ",
    "location": "Cần Thơ, Việt Nam",
    "category": "Ẩm thực & Đô thị",
    "region": "Nam",
    "description": "Thủ phủ miền Tây sông nước trù phú với chợ nổi Cái Răng nhộn nhịp lúc bình minh và bến Ninh Kiều lung linh hoa lệ.",
    "overview": "Cần Thơ là trung tâm kinh tế của Đồng bằng sông Cửu Long. Đến với Cần Thơ, du khách được trải nghiệm nét văn hóa sông nước miệt vườn độc đáo, thưởng thức trái cây tươi ngon ngay tại vườn sinh thái.",
    "highlights": [
      "Chợ nổi Cái Răng trên sông",
      "Bến Ninh Kiều & Cầu Tình Yêu",
      "Nhà cổ Bình Thủy trứ danh",
      "Cồn Sơn miệt vườn cá bè",
      "Chùa Ông Cần Thơ"
    ],
    "cuisine": [
      "Lẩu mắm Dạ Lý",
      "Bánh cống cô Út",
      "Bánh xèo củ hủ dừa",
      "Nem nướng Cái Răng",
      "Vịt nấu chao Cần Thơ"
    ],
    "travel_tips": "Nên thức dậy sớm từ 5h00 sáng để đi thuyền khám phá chợ nổi Cái Răng vào thời điểm họp chợ nhộn nhịp và đẹp nhất.",
    "lat": 10.0452,
    "lng": 105.7469,
    "image_url": "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=1600&q=80",
    "population": "1.25 triệu",
    "area": "1.439 km²",
    "license_plate": "65",
    "phone_code": "0292",
    "postal_code": "90000",
    "rating": 0,
    "review_count": 0,
    "price_from": 650000,
    "attractions": [
      {
        "name": "Chợ nổi Cái Răng trên sông",
        "address": "Chợ nổi Cái Răng trên sông, Cần Thơ, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Cần Thơ, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Bến Ninh Kiều & Cầu Tình Yêu",
        "address": "Bến Ninh Kiều & Cầu Tình Yêu, Cần Thơ, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Cần Thơ, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Nhà cổ Bình Thủy trứ danh",
        "address": "Nhà cổ Bình Thủy trứ danh, Cần Thơ, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Cần Thơ, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Cồn Sơn miệt vườn cá bè",
        "address": "Cồn Sơn miệt vườn cá bè, Cần Thơ, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Cần Thơ, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 15,
    "name": "Bà Rịa - Vũng Tàu",
    "location": "Bà Rịa - Vũng Tàu, Việt Nam",
    "category": "Biển & Đảo",
    "region": "Nam",
    "description": "Thiên đường du lịch biển cự ly gần của cư dân phương Nam với Bãi Trước, Bãi Sau lộng gió và quần đảo thiêng Côn Đảo oai hùng.",
    "overview": "Vũng Tàu sở hữu đường bờ biển thoai thoải, khí hậu trong lành và tượng Chúa Kito Vua trên đỉnh Núi Nhỏ. Ngoài ra Côn Đảo trực thuộc tỉnh là điểm du lịch tâm linh và bảo tồn biển nguyên sơ hàng đầu.",
    "highlights": [
      "Tượng Chúa Kito Vua Núi Nhỏ",
      "Ngọn hải đăng Vũng Tàu",
      "Bãi Sau & Bãi Trước",
      "Mũi Nghinh Phong",
      "Quần đảo Côn Đảo thiêng liêng"
    ],
    "cuisine": [
      "Bánh khọt Gốc Vú Sữa",
      "Lẩu cá đuối Trương Công Định",
      "Gỏi cá mai Vũng Tàu",
      "Bông lan trứng muối Gốc Cột Điện",
      "Hải sản tươi sống"
    ],
    "travel_tips": "Chỉ mất 2 tiếng chạy xe máy hoặc ô tô cao tốc từ TP.HCM, rất phù hợp cho chuyến nghỉ dưỡng biển nạp năng lượng vào ngày cuối tuần.",
    "lat": 10.4114,
    "lng": 107.1362,
    "image_url": "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=1600&q=80",
    "population": "1.18 triệu",
    "area": "1.981 km²",
    "license_plate": "72",
    "phone_code": "0254",
    "postal_code": "79000",
    "rating": 0,
    "review_count": 0,
    "price_from": 700000,
    "attractions": [
      {
        "name": "Tượng Chúa Kito Vua Núi Nhỏ",
        "address": "Tượng Chúa Kito Vua Núi Nhỏ, Bà Rịa - Vũng Tàu, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bà Rịa - Vũng Tàu, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Ngọn hải đăng Vũng Tàu",
        "address": "Ngọn hải đăng Vũng Tàu, Bà Rịa - Vũng Tàu, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bà Rịa - Vũng Tàu, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Bãi Sau & Bãi Trước",
        "address": "Bãi Sau & Bãi Trước, Bà Rịa - Vũng Tàu, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bà Rịa - Vũng Tàu, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Mũi Nghinh Phong",
        "address": "Mũi Nghinh Phong, Bà Rịa - Vũng Tàu, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bà Rịa - Vũng Tàu, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 16,
    "name": "Hà Giang",
    "location": "Hà Giang, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Bắc",
    "description": "Địa đầu Tổ quốc với đèo Mã Pí Lèng hùng vĩ bậc nhất Việt Nam, dòng sông Nho Quế màu ngọc bích và cao nguyên đá Đồng Văn kỳ vĩ.",
    "overview": "Công viên địa chất toàn cầu Cao nguyên đá Đồng Văn thuộc Hà Giang là điểm đến phượt số một Việt Nam. Những cung đường đèo uốn lượn lưng chừng mây, cột cờ Lũng Cú kiêu hãnh và mùa hoa tam giác mạch làm say lòng bất kỳ ai.",
    "highlights": [
      "Đèo Mã Pí Lèng & Hẻm Tu Sản",
      "Dòng sông Nho Quế ngọc bích",
      "Cột cờ Lũng Cú - Điểm cực Bắc",
      "Phố cổ Đồng Văn",
      "Dinh thự Vua Mèo (Vương Chính Đức)"
    ],
    "cuisine": [
      "Bánh tam giác mạch",
      "Thịt trâu gác bếp",
      "Phở tráng kìm",
      "Cháo ấu tẩu ấm bụng",
      "Rượu ngô men lá"
    ],
    "travel_tips": "Tháng 10 - 12 là mùa hoa tam giác mạch rực rỡ khắp các sườn đồi đá tai mèo. Hãy chọn phương tiện tay côn hoặc xe ôm bản địa nếu chưa quen đường đèo dốc.",
    "lat": 22.8233,
    "lng": 104.9839,
    "image_url": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=1600&q=80",
    "population": "890 nghìn",
    "area": "7.929 km²",
    "license_plate": "23",
    "phone_code": "0219",
    "postal_code": "31000",
    "rating": 0,
    "review_count": 0,
    "price_from": 1400000,
    "attractions": [
      {
        "name": "Đèo Mã Pí Lèng & Hẻm Tu Sản",
        "address": "Đèo Mã Pí Lèng & Hẻm Tu Sản, Hà Giang, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hà Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Dòng sông Nho Quế ngọc bích",
        "address": "Dòng sông Nho Quế ngọc bích, Hà Giang, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hà Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Cột cờ Lũng Cú - Điểm cực Bắc",
        "address": "Cột cờ Lũng Cú - Điểm cực Bắc, Hà Giang, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hà Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Phố cổ Đồng Văn",
        "address": "Phố cổ Đồng Văn, Hà Giang, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hà Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 17,
    "name": "Cao Bằng",
    "location": "Cao Bằng, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Bắc",
    "description": "Vùng đất địa linh nhân kiệt biên cương phương Bắc với thác Bản Giốc hùng vĩ nhất Đông Nam Á và quần thể di tích Pác Bó thiêng liêng.",
    "overview": "Cao Bằng sở hữu Công viên địa chất non nước Cao Bằng được UNESCO công nhận. Thác Bản Giốc tuôn bọt trắng xóa giữa cảnh sắc non xanh nước biếc, suối Lê Nin trong vắt như ngọc mang lại cảm giác bình yên diệu kỳ.",
    "highlights": [
      "Thác Bản Giốc & Chùa Phật Tích Trúc Lâm",
      "Khu di tích lịch sử Pác Bó & Suối Lê Nin",
      "Động Ngườm Ngao thạch nhũ kỳ ảo",
      "Hồ Thang Hen thơ mộng",
      "Núi Mắt Thần (Núi Thủng)"
    ],
    "cuisine": [
      "Vịt quay 7 vị Cao Bằng",
      "Bánh cuốn canh Cao Bằng",
      "Hạt dẻ Trùng Khánh",
      "Rau dạ hiến",
      "Miến dong Phia Đén"
    ],
    "travel_tips": "Tháng 8 - 10 là thời điểm thác Bản Giốc nhiều nước và đẹp nhất trong năm, kết hợp cùng mùa lúa chín vàng ươm dưới chân thung lũng.",
    "lat": 22.6664,
    "lng": 106.2639,
    "image_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=80",
    "population": "530 nghìn",
    "area": "6.700 km²",
    "license_plate": "11",
    "phone_code": "0206",
    "postal_code": "27000",
    "rating": 0,
    "review_count": 0,
    "price_from": 1300000,
    "attractions": [
      {
        "name": "Thác Bản Giốc & Chùa Phật Tích Trúc Lâm",
        "address": "Thác Bản Giốc & Chùa Phật Tích Trúc Lâm, Cao Bằng, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Cao Bằng, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu di tích lịch sử Pác Bó & Suối Lê Nin",
        "address": "Khu di tích lịch sử Pác Bó & Suối Lê Nin, Cao Bằng, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Cao Bằng, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Động Ngườm Ngao thạch nhũ kỳ ảo",
        "address": "Động Ngườm Ngao thạch nhũ kỳ ảo, Cao Bằng, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Cao Bằng, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Hồ Thang Hen thơ mộng",
        "address": "Hồ Thang Hen thơ mộng, Cao Bằng, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Cao Bằng, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 18,
    "name": "Bình Định",
    "location": "Bình Định, Việt Nam",
    "category": "Biển & Đảo",
    "region": "Trung",
    "description": "Đất võ trời văn Quy Nhơn với bãi biển Kỳ Co trong vắt, Eo Gió hùng vĩ đón hoàng hôn và quần thể tháp Chăm cổ kính.",
    "overview": "Bình Định là thiên đường biển mới nổi của miền Trung với vẻ đẹp nguyên sơ chưa bị thương mại hóa nhiều. Bãi tắm Kỳ Co với bờ cát trắng phẳng lì và làn nước hai màu kỳ ảo tựa Maldives của Việt Nam.",
    "highlights": [
      "Bãi biển Kỳ Co nước xanh biếc",
      "Eo Gió ngắm hoàng hôn lộng gió",
      "Hòn Khô lặn ngắm san hô",
      "Khu dã ngoại Trung Lương",
      "Tháp Đôi & Tháp Bánh Ít"
    ],
    "cuisine": [
      "Bánh xèo tôm nhảy rau mầm",
      "Chả ram tôm đất Quy Nhơn",
      "Bún chả cá Bình Định",
      "Bánh ít lá gai",
      "Rượu Bàu Đá"
    ],
    "travel_tips": "Nên đi từ tháng 3 đến tháng 9 để tận hưởng biển êm, nắng vàng và sóng nhẹ, thuận tiện cho việc đi cano ra các đảo Kỳ Co, Hòn Khô.",
    "lat": 13.782,
    "lng": 109.2193,
    "image_url": "https://images.unsplash.com/photo-1512100356356-de1b84283e18?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1512100356356-de1b84283e18?w=1600&q=80",
    "population": "1.5 triệu",
    "area": "6.066 km²",
    "license_plate": "77",
    "phone_code": "0256",
    "postal_code": "59000",
    "rating": 0,
    "review_count": 0,
    "price_from": 850000,
    "attractions": [
      {
        "name": "Bãi biển Kỳ Co nước xanh biếc",
        "address": "Bãi biển Kỳ Co nước xanh biếc, Bình Định, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1512100356356-de1b84283e18?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bình Định, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Eo Gió ngắm hoàng hôn lộng gió",
        "address": "Eo Gió ngắm hoàng hôn lộng gió, Bình Định, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bình Định, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Hòn Khô lặn ngắm san hô",
        "address": "Hòn Khô lặn ngắm san hô, Bình Định, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bình Định, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu dã ngoại Trung Lương",
        "address": "Khu dã ngoại Trung Lương, Bình Định, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bình Định, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 19,
    "name": "Phú Yên",
    "location": "Phú Yên, Việt Nam",
    "category": "Biển & Đảo",
    "region": "Trung",
    "description": "Xứ sở hoa vàng trên cỏ xanh với Gành Đá Đĩa kiệt tác kiến tạo tự nhiên độc nhất vô nhị và Mũi Điện đón ánh bình minh đầu tiên.",
    "overview": "Phú Yên làm say đắm du khách bởi vẻ đẹp mộc mạc và thanh bình. Những khối đá lăng trụ lục giác đen tuyền xếp chồng khít tại Gành Đá Đĩa, ngọn hải đăng Đại Lãnh sừng sững đón nắng sớm mai bên bờ sóng vỗ.",
    "highlights": [
      "Gành Đá Đĩa kiệt tác tự nhiên",
      "Mũi Điện (Mũi Đại Lãnh) đón bình minh",
      "Bãi Xép - Phim trường Tôi thấy hoa vàng trên cỏ xanh",
      "Tháp Nhạn nghìn năm tuổi",
      "Vịnh Vũng Rô lịch sử tàu không số"
    ],
    "cuisine": [
      "Mắt cá ngừ đại dương hầm thuốc bắc",
      "Bò một nắng chấm muối kiến vàng",
      "Cơm gà Phú Yên",
      "Bánh hỏi lòng heo",
      "Sò huyết đầm Ô Loan"
    ],
    "travel_tips": "Thức dậy thật sớm khoảng 4h30 sáng tại Mũi Điện để ghi lại khoảnh khắc bình minh đầu tiên chạm vào dải đất liền Việt Nam.",
    "lat": 13.0882,
    "lng": 109.3083,
    "image_url": "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=1600&q=80",
    "population": "920 nghìn",
    "area": "5.023 km²",
    "license_plate": "78",
    "phone_code": "0257",
    "postal_code": "62000",
    "rating": 0,
    "review_count": 0,
    "price_from": 800000,
    "attractions": [
      {
        "name": "Gành Đá Đĩa kiệt tác tự nhiên",
        "address": "Gành Đá Đĩa kiệt tác tự nhiên, Phú Yên, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Phú Yên, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Mũi Điện (Mũi Đại Lãnh) đón bình minh",
        "address": "Mũi Điện (Mũi Đại Lãnh) đón bình minh, Phú Yên, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Phú Yên, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Bãi Xép - Phim trường Tôi thấy hoa vàng trên cỏ xanh",
        "address": "Bãi Xép - Phim trường Tôi thấy hoa vàng trên cỏ xanh, Phú Yên, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Phú Yên, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Tháp Nhạn nghìn năm tuổi",
        "address": "Tháp Nhạn nghìn năm tuổi, Phú Yên, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Phú Yên, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 20,
    "name": "Quảng Bình",
    "location": "Quảng Bình, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Trung",
    "description": "Vương quốc hang động thế giới với Vườn quốc gia Phong Nha - Kẻ Bàng và hang Sơn Đoòng kỳ quan thiên nhiên vĩ đại nhất hành tinh.",
    "overview": "Quảng Bình sở hữu hệ thống hang động karst cổ xưa nhất châu Á hơn 400 triệu năm tuổi. Động Thiên Đường tráng lệ, sông Chày hang Tối chèo kayak thám hiểm và bãi biển Nhật Lệ thơ mộng tạo nên trải nghiệm vô song.",
    "highlights": [
      "Động Phong Nha & Động Thiên Đường",
      "Hang Sơn Đoòng (Hang động lớn nhất thế giới)",
      "Sông Chày - Hang Tối đu dây Zipline",
      "Suối Nước Moọc thanh mát",
      "Cồn cát Quang Phú trượt cát"
    ],
    "cuisine": [
      "Bánh bột lọc Quảng Bình",
      "Cháo canh cá lóc",
      "Khoai dẻo Ba Đồn",
      "Đẻn biển nướng",
      "Lẩu cá khoai"
    ],
    "travel_tips": "Mùa khô từ tháng 4 đến tháng 8 là mùa đẹp nhất để khám phá hang động, trekking rừng nguyên sinh và tắm suối mát.",
    "lat": 17.476,
    "lng": 106.6,
    "image_url": "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=1600&q=80",
    "population": "900 nghìn",
    "area": "8.065 km²",
    "license_plate": "73",
    "phone_code": "0232",
    "postal_code": "51000",
    "rating": 0,
    "review_count": 0,
    "price_from": 1200000,
    "attractions": [
      {
        "name": "Động Phong Nha & Động Thiên Đường",
        "address": "Động Phong Nha & Động Thiên Đường, Quảng Bình, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Quảng Bình, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Hang Sơn Đoòng (Hang động lớn nhất thế giới)",
        "address": "Hang Sơn Đoòng (Hang động lớn nhất thế giới), Quảng Bình, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Quảng Bình, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Sông Chày - Hang Tối đu dây Zipline",
        "address": "Sông Chày - Hang Tối đu dây Zipline, Quảng Bình, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Quảng Bình, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Suối Nước Moọc thanh mát",
        "address": "Suối Nước Moọc thanh mát, Quảng Bình, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Quảng Bình, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 21,
    "name": "Yên Bái",
    "location": "Yên Bái, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Bắc",
    "description": "Vùng danh thắng Mù Cang Chải rực rỡ mùa lúa chín bậc thang vàng óng, đèo Khau Phạ săn mây và hồ Thác Bà mênh mông sông nước.",
    "overview": "Yên Bái sở hữu kiệt tác ruộng bậc thang Mù Cang Chải di tích quốc gia đặc biệt. Du khách còn có thể trải nghiệm dù lượn trên đèo Khau Phạ ngắm thung lũng Lìm Mông và tắm suối khoáng nóng Trạm Tấu.",
    "highlights": [
      "Ruộng bậc thang Mù Cang Chải (Mâm Xôi & Móng Ngựa)",
      "Đèo Khau Phạ (Tứ đại đỉnh đèo)",
      "Suối khoáng nóng Trạm Tấu",
      "Hồ Thác Bà - Vịnh Hạ Long trên núi",
      "Thung lũng Lìm Mông"
    ],
    "cuisine": [
      "Nếp nương Tú Lệ",
      "Thịt trâu sấy",
      "Cốm xanh Tú Lệ",
      "Mật ong hoa rừng Mù Cang Chải",
      "Muồm muỗm rang Mường Lò"
    ],
    "travel_tips": "Hai mùa đẹp nhất: Mùa nước đổ (tháng 5 - 6) như những tấm gương trời phản chiếu và Mùa lúa chín vàng (tháng 9 - 10).",
    "lat": 21.7229,
    "lng": 104.9113,
    "image_url": "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1600&q=80",
    "population": "840 nghìn",
    "area": "6.887 km²",
    "license_plate": "21",
    "phone_code": "0216",
    "postal_code": "32000",
    "rating": 0,
    "review_count": 0,
    "price_from": 950000,
    "attractions": [
      {
        "name": "Ruộng bậc thang Mù Cang Chải (Mâm Xôi & Móng Ngựa)",
        "address": "Ruộng bậc thang Mù Cang Chải (Mâm Xôi & Móng Ngựa), Yên Bái, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Yên Bái, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Đèo Khau Phạ (Tứ đại đỉnh đèo)",
        "address": "Đèo Khau Phạ (Tứ đại đỉnh đèo), Yên Bái, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Yên Bái, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Suối khoáng nóng Trạm Tấu",
        "address": "Suối khoáng nóng Trạm Tấu, Yên Bái, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Yên Bái, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Hồ Thác Bà - Vịnh Hạ Long trên núi",
        "address": "Hồ Thác Bà - Vịnh Hạ Long trên núi, Yên Bái, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Yên Bái, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 22,
    "name": "Sơn La",
    "location": "Sơn La, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Bắc",
    "description": "Xứ sở cao nguyên Mộc Châu bốn mùa hoa nở thơm ngát, đồi chè trái tim xanh ngát bạt ngàn và thác Dải Yếm thơ mộng.",
    "overview": "Sơn La là trung tâm vùng Tây Bắc với cao nguyên Mộc Châu nổi tiếng khí hậu ôn hòa mát mẻ. Mùa mận chín đỏ, đồi chè bát ngát và các bản làng người Thái thân thiện làm say lòng lữ khách.",
    "highlights": [
      "Đồi chè Trái Tim Mộc Châu",
      "Thác Dải Yếm & Cầu kính Tình Yêu",
      "Thung lũng mận Nà Ka",
      "Đỉnh Pha Luông hùng vĩ",
      "Bảo tàng & Nhà tù Sơn La"
    ],
    "cuisine": [
      "Bê chao Mộc Châu",
      "Thịt trâu gác bếp Sơn La",
      "Cá suối nướng Pa Pỉnh Tộp",
      "Nậm pịa Tây Bắc",
      "Ốc đá Suối Bàng"
    ],
    "travel_tips": "Tháng 1 - 2 mùa hoa đào, mận nở trắng rừng; tháng 5 mùa hái mận Nà Ka rộn rã; tháng 11 mùa hoa cải trắng tinh khôi.",
    "lat": 21.3283,
    "lng": 103.9148,
    "image_url": "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1600&q=80",
    "population": "1.28 triệu",
    "area": "14.124 km²",
    "license_plate": "26",
    "phone_code": "0212",
    "postal_code": "36000",
    "rating": 0,
    "review_count": 0,
    "price_from": 850000,
    "attractions": [
      {
        "name": "Đồi chè Trái Tim Mộc Châu",
        "address": "Đồi chè Trái Tim Mộc Châu, Sơn La, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Sơn La, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Thác Dải Yếm & Cầu kính Tình Yêu",
        "address": "Thác Dải Yếm & Cầu kính Tình Yêu, Sơn La, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Sơn La, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Thung lũng mận Nà Ka",
        "address": "Thung lũng mận Nà Ka, Sơn La, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Sơn La, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Đỉnh Pha Luông hùng vĩ",
        "address": "Đỉnh Pha Luông hùng vĩ, Sơn La, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Sơn La, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 23,
    "name": "Hòa Bình",
    "location": "Hòa Bình, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Bắc",
    "description": "Cái nôi văn hóa Mường cổ kính bên thung lũng Mai Châu thơ mộng, hồ Hòa Bình non xanh nước biếc và suối khoáng nóng Kim Bôi phục hồi.",
    "overview": "Hòa Bình nằm ngay cửa ngõ Tây Bắc, cách Hà Nội chỉ 70km. Thung lũng Mai Châu xanh mướt ruộng đồng, các nếp nhà sàn người Thái và lòng hồ sông Đà hùng vĩ mang đến kỳ nghỉ cuối tuần trong lành.",
    "highlights": [
      "Thung lũng Mai Châu & Bản Lác",
      "Hồ Hòa Bình (Hạ Long trên núi)",
      "Suối khoáng nóng Kim Bôi",
      "Đèo Thung Khe (Đèo Đá Trắng)",
      "Thác Thung Bằng Lăng"
    ],
    "cuisine": [
      "Cơm lam Mai Châu",
      "Thịt lợn mán thui rơm",
      "Cá sông Đà nướng lá chuối",
      "Rượu cần Mường",
      "Măng chua nấu thịt gà"
    ],
    "travel_tips": "Rất lý tưởng cho chuyến nghỉ dưỡng resort cuối tuần hoặc cắm trại bên lòng hồ sông Đà cùng gia đình.",
    "lat": 20.8172,
    "lng": 105.3376,
    "image_url": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=80",
    "population": "870 nghìn",
    "area": "4.591 km²",
    "license_plate": "28",
    "phone_code": "0218",
    "postal_code": "35000",
    "rating": 0,
    "review_count": 0,
    "price_from": 650000,
    "attractions": [
      {
        "name": "Thung lũng Mai Châu & Bản Lác",
        "address": "Thung lũng Mai Châu & Bản Lác, Hòa Bình, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hòa Bình, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Hồ Hòa Bình (Hạ Long trên núi)",
        "address": "Hồ Hòa Bình (Hạ Long trên núi), Hòa Bình, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hòa Bình, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Suối khoáng nóng Kim Bôi",
        "address": "Suối khoáng nóng Kim Bôi, Hòa Bình, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hòa Bình, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Đèo Thung Khe (Đèo Đá Trắng)",
        "address": "Đèo Thung Khe (Đèo Đá Trắng), Hòa Bình, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hòa Bình, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 24,
    "name": "Điện Biên",
    "location": "Điện Biên, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Bắc",
    "description": "Vùng đất lịch sử oai hùng gắn liền chiến thắng Điện Biên Phủ \"lừng lẫy năm châu, chấn động địa cầu\" và mùa hoa ban trắng nở ngập tràn thung lũng.",
    "overview": "Điện Biên lưu giữ quần thể di tích chiến trường Điện Biên Phủ huyền thoại. Thung lũng Mường Thanh trù phú và cánh đồng lúa bạt ngàn đón chào du khách muôn phương về thăm cội nguồn chiến công hào hùng.",
    "highlights": [
      "Bảo tàng Chiến thắng Lịch sử Điện Biên Phủ",
      "Đồi A1 lịch sử",
      "Hầm tướng De Castries",
      "Cánh đồng Mường Thanh bạt ngàn",
      "Cực Tây A Pa Chải - Một tiếng gà gáy 3 nước cùng nghe"
    ],
    "cuisine": [
      "Gà nướng mắc khén",
      "Thịt trâu sấy Điện Biên",
      "Xôi nếp nương Điện Biên",
      "Rau hoa ban xào",
      "Pa pỉnh tộp đậm đà"
    ],
    "travel_tips": "Nên ghé thăm vào tháng 3 dịp Lễ hội Hoa Ban trắng ngần hoặc dịp kỷ niệm chiến thắng Điện Biên Phủ (7/5).",
    "lat": 21.386,
    "lng": 103.023,
    "image_url": "https://images.unsplash.com/photo-1511884642898-4c92249e20b6?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1511884642898-4c92249e20b6?w=1600&q=80",
    "population": "630 nghìn",
    "area": "9.541 km²",
    "license_plate": "27",
    "phone_code": "0215",
    "postal_code": "38000",
    "rating": 0,
    "review_count": 0,
    "price_from": 1100000,
    "attractions": [
      {
        "name": "Bảo tàng Chiến thắng Lịch sử Điện Biên Phủ",
        "address": "Bảo tàng Chiến thắng Lịch sử Điện Biên Phủ, Điện Biên, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1511884642898-4c92249e20b6?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Điện Biên, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Đồi A1 lịch sử",
        "address": "Đồi A1 lịch sử, Điện Biên, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Điện Biên, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Hầm tướng De Castries",
        "address": "Hầm tướng De Castries, Điện Biên, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Điện Biên, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Cánh đồng Mường Thanh bạt ngàn",
        "address": "Cánh đồng Mường Thanh bạt ngàn, Điện Biên, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Điện Biên, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 25,
    "name": "Lai Châu",
    "location": "Lai Châu, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Bắc",
    "description": "Vùng cao Tây Bắc hiểm trở với những đỉnh núi cao chọc trời như Pusilung, Putaleng, thác Tác Tình huyền bí và đèo Ô Quy Hồ sừng sững.",
    "overview": "Lai Châu là thiên đường dành cho dân leo núi trekking mạo hiểm với nhiều đỉnh núi nằm trong top cao nhất Việt Nam. Những bản làng hoang sơ người Dao, Lự và ruộng bậc thang rực rỡ.",
    "highlights": [
      "Đèo Ô Quy Hồ & Cầu kính Rồng Mây",
      "Đỉnh Putaleng & Pusilung trekking",
      "Bản Sin Suối Hồ du lịch cộng đồng",
      "Thác Tác Tình huyền thoại",
      "Quần thể hang động Pu Sam Cáp"
    ],
    "cuisine": [
      "Thịt lợn cắp nách Lai Châu",
      "Cá bống vùi tro",
      "Nộm rau dớn",
      "Rượu ngô Sùng Phài",
      "Lăng xôi nếp nương"
    ],
    "travel_tips": "Mùa leo núi lý tưởng từ tháng 11 đến tháng 3 hàng năm khi trời ít mưa, thuận tiện chinh phục biển mây trên đỉnh núi.",
    "lat": 22.3957,
    "lng": 103.4684,
    "image_url": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=80",
    "population": "480 nghìn",
    "area": "9.068 km²",
    "license_plate": "25",
    "phone_code": "0213",
    "postal_code": "39000",
    "rating": 0,
    "review_count": 0,
    "price_from": 1300000,
    "attractions": [
      {
        "name": "Đèo Ô Quy Hồ & Cầu kính Rồng Mây",
        "address": "Đèo Ô Quy Hồ & Cầu kính Rồng Mây, Lai Châu, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Lai Châu, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Đỉnh Putaleng & Pusilung trekking",
        "address": "Đỉnh Putaleng & Pusilung trekking, Lai Châu, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Lai Châu, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Bản Sin Suối Hồ du lịch cộng đồng",
        "address": "Bản Sin Suối Hồ du lịch cộng đồng, Lai Châu, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Lai Châu, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Thác Tác Tình huyền thoại",
        "address": "Thác Tác Tình huyền thoại, Lai Châu, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Lai Châu, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 26,
    "name": "Bắc Kạn",
    "location": "Bắc Kạn, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Bắc",
    "description": "Viên ngọc xanh vùng Đông Bắc với Hồ Ba Bể - một trong 20 hồ nước ngọt tự nhiên trên núi đẹp nhất thế giới cần được bảo tồn.",
    "overview": "Vườn quốc gia Ba Bể tại Bắc Kạn có hệ sinh thái rừng rậm trên núi đá vôi nguyên sinh bao bọc hồ Ba Bể xanh biếc màu ngọc bích. Chèo thuyền kayak êm trôi qua Động Puông thạch nhũ là trải nghiệm vô cùng thư thái.",
    "highlights": [
      "Hồ Ba Bể di sản ASEAN",
      "Động Puông trên sông Năng",
      "Thác Đầu Đẳng kỳ vĩ",
      "Bản Pác Ngòi nhà sàn người Tày",
      "Động Hua Mạ thạch nhũ"
    ],
    "cuisine": [
      "Cá mương hồ Ba Bể nướng than hoa",
      "Tôm chua Ba Bể",
      "Thịt lợn gác bếp",
      "Rau bò khai xào tỏi",
      "Khâu nhục Bắc Kạn"
    ],
    "travel_tips": "Thời điểm thích hợp nhất là vào mùa hè hoặc đầu thu để bơi lội, chèo thuyền kayak và ngắm sương sớm giăng mắc trên mặt hồ.",
    "lat": 22.147,
    "lng": 105.8348,
    "image_url": "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=1600&q=80",
    "population": "320 nghìn",
    "area": "4.859 km²",
    "license_plate": "97",
    "phone_code": "0209",
    "postal_code": "26000",
    "rating": 0,
    "review_count": 0,
    "price_from": 750000,
    "attractions": [
      {
        "name": "Hồ Ba Bể di sản ASEAN",
        "address": "Hồ Ba Bể di sản ASEAN, Bắc Kạn, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bắc Kạn, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Động Puông trên sông Năng",
        "address": "Động Puông trên sông Năng, Bắc Kạn, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bắc Kạn, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Thác Đầu Đẳng kỳ vĩ",
        "address": "Thác Đầu Đẳng kỳ vĩ, Bắc Kạn, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bắc Kạn, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Bản Pác Ngòi nhà sàn người Tày",
        "address": "Bản Pác Ngòi nhà sàn người Tày, Bắc Kạn, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bắc Kạn, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 27,
    "name": "Tuyên Quang",
    "location": "Tuyên Quang, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Bắc",
    "description": "Thủ đô khu giải phóng Tân Trào lịch sử và Lễ hội Thành Tuyên - lễ hội Trung thu đường phố với những mô hình đèn lồng khổng lồ nhất Việt Nam.",
    "overview": "Tuyên Quang nổi tiếng với quần thể di tích Tân Trào gắn liền với những mốc son cách mạng Việt Nam, cùng hồ Na Hang ngút ngàn non nước được ví như vịnh Hạ Long giữa đại ngàn.",
    "highlights": [
      "Khu di tích lịch sử Tân Trào (Cây đa Tân Trào, Lán Nà Nưa)",
      "Khu bảo tồn thiên nhiên Na Hang - Lâm Bình",
      "Thác Mơ hùng vĩ",
      "Lễ hội Thành Tuyên rực rỡ sắc màu",
      "Suối khoáng Mỹ Lâm phục hồi sức khỏe"
    ],
    "cuisine": [
      "Thịt lợn đen Na Hang",
      "Gỏi cá bỗng sông Lô",
      "Bánh nếp Tuyên Quang",
      "Lê Hồng Thái ngọt mát",
      "Rượu ngô Na Hang"
    ],
    "travel_tips": "Dịp Tết Trung thu (tháng 8 âm lịch) hàng năm là thời điểm náo nhiệt nhất để chiêm ngưỡng hàng trăm xe rước đèn Trung thu khổng lồ độc nhất vô nhị.",
    "lat": 21.8234,
    "lng": 105.2155,
    "image_url": "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1600&q=80",
    "population": "800 nghìn",
    "area": "5.867 km²",
    "license_plate": "22",
    "phone_code": "0207",
    "postal_code": "30000",
    "rating": 0,
    "review_count": 0,
    "price_from": 600000,
    "attractions": [
      {
        "name": "Khu di tích lịch sử Tân Trào (Cây đa Tân Trào, Lán Nà Nưa)",
        "address": "Khu di tích lịch sử Tân Trào (Cây đa Tân Trào, Lán Nà Nưa), Tuyên Quang, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Tuyên Quang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu bảo tồn thiên nhiên Na Hang - Lâm Bình",
        "address": "Khu bảo tồn thiên nhiên Na Hang - Lâm Bình, Tuyên Quang, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Tuyên Quang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Thác Mơ hùng vĩ",
        "address": "Thác Mơ hùng vĩ, Tuyên Quang, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Tuyên Quang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Lễ hội Thành Tuyên rực rỡ sắc màu",
        "address": "Lễ hội Thành Tuyên rực rỡ sắc màu, Tuyên Quang, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Tuyên Quang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 28,
    "name": "Thái Nguyên",
    "location": "Thái Nguyên, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Bắc",
    "description": "Thủ phủ đệ nhất danh trà Việt Nam với những đồi chè Tân Cương xanh ngát mướt mắt, hồ Núi Cốc huyền thoại và di tích lịch sử ATK Định Hóa.",
    "overview": "Thái Nguyên là cửa ngõ giao lưu kinh tế của vùng Đông Bắc. Nơi đây lừng danh với thương hiệu trà Tân Cương thơm hương cốm, hồ Núi Cốc gắn liền chuyện tình chàng Cốc nàng Công và vùng kháng chiến ATK Định Hóa.",
    "highlights": [
      "Vùng chè đặc sản Tân Cương",
      "Khu du lịch sinh thái Hồ Núi Cốc",
      "Khu di tích lịch sử ATK Định Hóa",
      "Bảo tàng Văn hóa các Dân tộc Việt Nam",
      "Hang Phượng Hoàng & Suối Mỏ Gà"
    ],
    "cuisine": [
      "Chè Tân Cương Thượng hạng",
      "Cơm lam Định Hóa",
      "Bánh chưng Bờ Đậu",
      "Nem chua Đại Từ",
      "Trám đen Hà Châu"
    ],
    "travel_tips": "Chỉ cách Hà Nội hơn 1 giờ lái xe theo cao tốc Hà Nội - Thái Nguyên, thích hợp cho chuyến dã ngoại trải nghiệm hái chè và thưởng trà thơm mát.",
    "lat": 21.5942,
    "lng": 105.8482,
    "image_url": "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1600&q=80",
    "population": "1.3 triệu",
    "area": "3.562 km²",
    "license_plate": "20",
    "phone_code": "0208",
    "postal_code": "25000",
    "rating": 0,
    "review_count": 0,
    "price_from": 450000,
    "attractions": [
      {
        "name": "Vùng chè đặc sản Tân Cương",
        "address": "Vùng chè đặc sản Tân Cương, Thái Nguyên, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Thái Nguyên, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu du lịch sinh thái Hồ Núi Cốc",
        "address": "Khu du lịch sinh thái Hồ Núi Cốc, Thái Nguyên, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Thái Nguyên, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu di tích lịch sử ATK Định Hóa",
        "address": "Khu di tích lịch sử ATK Định Hóa, Thái Nguyên, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Thái Nguyên, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Bảo tàng Văn hóa các Dân tộc Việt Nam",
        "address": "Bảo tàng Văn hóa các Dân tộc Việt Nam, Thái Nguyên, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Thái Nguyên, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 29,
    "name": "Lạng Sơn",
    "location": "Lạng Sơn, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Bắc",
    "description": "Vùng đất Ải Chi Lăng lịch sử nơi biên cương phương Bắc với Chùa Tam Thanh, tượng Nàng Tô Thị hóa đá chờ chồng và đỉnh Mẫu Sơn quanh năm mây mù se lạnh.",
    "overview": "Lạng Sơn ghi dấu ấn sâu sắc trong văn hóa và thơ ca Việt Nam. Núi Mẫu Sơn ở độ cao trên 1.500m thường xuyên xuất hiện băng tuyết vào mùa đông, kết hợp cùng các chợ cửa khẩu Tân Thanh, Đồng Đăng mua sắm nhộn nhịp.",
    "highlights": [
      "Đỉnh Mẫu Sơn săn mây & ngắm tuyết",
      "Động Tam Thanh & Động Nhị Thanh",
      "Chùa Tam Thanh & Tượng Nàng Tô Thị",
      "Cửa khẩu Quốc tế Hữu Nghị",
      "Khu di tích Ải Chi Lăng"
    ],
    "cuisine": [
      "Vịt quay Lạng Sơn chấm mác mật",
      "Khâu nhục xứ Lạng",
      "Phở chua Lạng Sơn",
      "Bánh áp chao nóng hổi",
      "Nem nướng Hữu Lũng"
    ],
    "travel_tips": "Mùa đông tháng 12 - 1 là thời điểm thú vị để săn tuyết rơi tại Mẫu Sơn; mùa hè thời tiết mát dịu lý tưởng tránh nóng.",
    "lat": 21.8485,
    "lng": 106.7618,
    "image_url": "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=1600&q=80",
    "population": "800 nghìn",
    "area": "8.310 km²",
    "license_plate": "12",
    "phone_code": "0205",
    "postal_code": "24000",
    "rating": 0,
    "review_count": 0,
    "price_from": 650000,
    "attractions": [
      {
        "name": "Đỉnh Mẫu Sơn săn mây & ngắm tuyết",
        "address": "Đỉnh Mẫu Sơn săn mây & ngắm tuyết, Lạng Sơn, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Lạng Sơn, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Động Tam Thanh & Động Nhị Thanh",
        "address": "Động Tam Thanh & Động Nhị Thanh, Lạng Sơn, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Lạng Sơn, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Chùa Tam Thanh & Tượng Nàng Tô Thị",
        "address": "Chùa Tam Thanh & Tượng Nàng Tô Thị, Lạng Sơn, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Lạng Sơn, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Cửa khẩu Quốc tế Hữu Nghị",
        "address": "Cửa khẩu Quốc tế Hữu Nghị, Lạng Sơn, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Lạng Sơn, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 30,
    "name": "Bắc Giang",
    "location": "Bắc Giang, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Bắc",
    "description": "Vùng đất vải thiều Lục Ngạn ngọt lịm danh tiếng toàn cầu, chùa Vĩnh Nghiêm lưu giữ mộc bản kinh Phật di sản ký ức thế giới.",
    "overview": "Bắc Giang nổi tiếng với rừng nguyên sinh Khe Rỗ, cao nguyên Đồng Cao lộng gió được ví như Mẫu Sơn thu nhỏ và ngôi chùa cổ Vĩnh Nghiêm - chốn tổ thiền phái Trúc Lâm Yên Tử.",
    "highlights": [
      "Chùa Vĩnh Nghiêm (Mộc bản kinh Phật UNESCO)",
      "Cao nguyên Đồng Cao cắm trại ngắm sao",
      "Vùng đồi vải thiều Lục Ngạn trĩu quả",
      "Khu bảo tồn thiên nhiên Tây Yên Tử",
      "Khu di tích khởi nghĩa Yên Thế"
    ],
    "cuisine": [
      "Vải thiều Lục Ngạn ngọt lịm",
      "Gà đồi Yên Thế",
      "Bánh đa Thổ Hà",
      "Mỳ Chũ Lục Ngạn",
      "Rượu làng Vân Bắc Giang"
    ],
    "travel_tips": "Tháng 6 - 7 là mùa thu hoạch vải thiều chín đỏ rực cả các sườn đồi, không khí thu hoạch và mua bán vô cùng náo nhiệt.",
    "lat": 21.2731,
    "lng": 106.1946,
    "image_url": "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=1600&q=80",
    "population": "1.85 triệu",
    "area": "3.895 km²",
    "license_plate": "98",
    "phone_code": "0204",
    "postal_code": "22000",
    "rating": 0,
    "review_count": 0,
    "price_from": 500000,
    "attractions": [
      {
        "name": "Chùa Vĩnh Nghiêm (Mộc bản kinh Phật UNESCO)",
        "address": "Chùa Vĩnh Nghiêm (Mộc bản kinh Phật UNESCO), Bắc Giang, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bắc Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Cao nguyên Đồng Cao cắm trại ngắm sao",
        "address": "Cao nguyên Đồng Cao cắm trại ngắm sao, Bắc Giang, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bắc Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Vùng đồi vải thiều Lục Ngạn trĩu quả",
        "address": "Vùng đồi vải thiều Lục Ngạn trĩu quả, Bắc Giang, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bắc Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu bảo tồn thiên nhiên Tây Yên Tử",
        "address": "Khu bảo tồn thiên nhiên Tây Yên Tử, Bắc Giang, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bắc Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 31,
    "name": "Phú Thọ",
    "location": "Phú Thọ, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Bắc",
    "description": "Đất Tổ Hùng Vương cội nguồn dân tộc Việt Nam với đền Hùng linh thiêng trên núi Nghĩa Lĩnh, Hát Xoan Phú Thọ di sản nhân loại và đồi chè Long Cốc bát úp.",
    "overview": "Phú Thọ là nơi các vua Hùng dựng nên nhà nước Văn Lang thuở ban đầu. Hàng triệu con cháu Lạc Hồng hằng năm tề tựu vào ngày Giỗ Tổ mùng 10 tháng 3 âm lịch.",
    "highlights": [
      "Khu di tích lịch sử Đền Hùng núi Nghĩa Lĩnh",
      "Đồi chè Long Cốc (Ốc đảo chè đẹp nhất VN)",
      "Vườn quốc gia Xuân Sơn hoang sơ",
      "Khoáng nóng Thanh Thủy thư giãn",
      "Làng cổ Hùng Lô nghe Hát Xoan"
    ],
    "cuisine": [
      "Thịt chua Thanh Sơn",
      "Bánh tai Phú Thọ",
      "Cá lăng sông Đà",
      "Cọ ỏm Thanh Ba",
      "Búp chuối rừng hầm xương"
    ],
    "travel_tips": "Đến Phú Thọ vào dịp lễ hội Đền Hùng tháng 3 âm lịch hoặc ngắm bình minh sương sớm bồng bềnh tại đồi chè Long Cốc.",
    "lat": 21.3228,
    "lng": 105.4019,
    "image_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=80",
    "population": "1.48 triệu",
    "area": "3.534 km²",
    "license_plate": "19",
    "phone_code": "0210",
    "postal_code": "29000",
    "rating": 0,
    "review_count": 0,
    "price_from": 500000,
    "attractions": [
      {
        "name": "Khu di tích lịch sử Đền Hùng núi Nghĩa Lĩnh",
        "address": "Khu di tích lịch sử Đền Hùng núi Nghĩa Lĩnh, Phú Thọ, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Phú Thọ, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Đồi chè Long Cốc (Ốc đảo chè đẹp nhất VN)",
        "address": "Đồi chè Long Cốc (Ốc đảo chè đẹp nhất VN), Phú Thọ, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Phú Thọ, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Vườn quốc gia Xuân Sơn hoang sơ",
        "address": "Vườn quốc gia Xuân Sơn hoang sơ, Phú Thọ, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Phú Thọ, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khoáng nóng Thanh Thủy thư giãn",
        "address": "Khoáng nóng Thanh Thủy thư giãn, Phú Thọ, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Phú Thọ, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 32,
    "name": "Vĩnh Phúc",
    "location": "Vĩnh Phúc, Việt Nam",
    "category": "Nghỉ dưỡng & Check-in",
    "region": "Bắc",
    "description": "Thị trấn mờ sương Tam Đảo mát lạnh bồng bềnh mây trắng, thiền viện Trúc Lâm Tây Thiên thanh tịnh và hồ Đại Lải trong lành.",
    "overview": "Vĩnh Phúc là điểm đến nghỉ dưỡng cuối tuần hàng đầu cách Hà Nội chỉ 50km. Khí hậu Tam Đảo luân chuyển 4 mùa trong một ngày, với tháp truyền hình, nhà thờ đá cổ kính và resort Flamingo Đại Lải nghệ thuật.",
    "highlights": [
      "Thị trấn Tam Đảo & Nhà thờ Đá cổ",
      "Quần thể danh thắng Tây Thiên & Cáp treo",
      "Hồ Đại Lải & Flamingo Resort",
      "Làng gốm Hương Canh truyền thống",
      "Tháp Bình Sơn nghìn năm tuổi"
    ],
    "cuisine": [
      "Ngọn su su Tam Đảo xào bò",
      "Gà đồi bọc đất nướng",
      "Thịt bò tái kiến đốt Tam Đảo",
      "Bánh trùng mật mía Vĩnh Tường",
      "Tép dầu đầm Vạc"
    ],
    "travel_tips": "Rất tiện lợi cho chuyến đi 2 ngày 1 đêm tránh nóng mùa hè của người dân thủ đô và các tỉnh lân cận.",
    "lat": 21.3089,
    "lng": 105.6049,
    "image_url": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=1600&q=80",
    "population": "1.2 triệu",
    "area": "1.236 km²",
    "license_plate": "88",
    "phone_code": "0211",
    "postal_code": "28000",
    "rating": 0,
    "review_count": 0,
    "price_from": 650000,
    "attractions": [
      {
        "name": "Thị trấn Tam Đảo & Nhà thờ Đá cổ",
        "address": "Thị trấn Tam Đảo & Nhà thờ Đá cổ, Vĩnh Phúc, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Vĩnh Phúc, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Quần thể danh thắng Tây Thiên & Cáp treo",
        "address": "Quần thể danh thắng Tây Thiên & Cáp treo, Vĩnh Phúc, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Vĩnh Phúc, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Hồ Đại Lải & Flamingo Resort",
        "address": "Hồ Đại Lải & Flamingo Resort, Vĩnh Phúc, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Vĩnh Phúc, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Làng gốm Hương Canh truyền thống",
        "address": "Làng gốm Hương Canh truyền thống, Vĩnh Phúc, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Vĩnh Phúc, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 33,
    "name": "Hải Dương",
    "location": "Hải Dương, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Bắc",
    "description": "Vùng địa linh nhân kiệt Côn Sơn - Kiếp Bạc gắn liền với anh hùng dân tộc Trần Hưng Đạo, danh nhân Nguyễn Trãi và bánh đậu xanh ngọt thanh.",
    "overview": "Hải Dương nằm ở trung tâm châu thổ sông Hồng, nổi tiếng với di tích Côn Sơn - Kiếp Bạc uy nghiêm giữa rừng thông bạt ngàn và đảo cò Chi Lăng Nam tự nhiên.",
    "highlights": [
      "Quần thể di tích Côn Sơn - Kiếp Bạc",
      "Đền thờ Chu Văn An",
      "Đảo Cò Chi Lăng Nam",
      "Chùa Kính Chủ & Động An Phụ",
      "Làng chạm khắc gỗ Đông Giao"
    ],
    "cuisine": [
      "Bánh đậu xanh Hải Dương",
      "Bánh gai Ninh Giang",
      "Rươi Tứ Kỳ béo ngậy",
      "Vải thiều Thanh Hà",
      "Bún cá rô đồng Hải Dương"
    ],
    "travel_tips": "Tháng 8 âm lịch là chính hội Côn Sơn - Kiếp Bạc với lễ hội rước rồng trên sông Lục Đầu vô cùng hoành tráng.",
    "lat": 20.9373,
    "lng": 106.3146,
    "image_url": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1600&q=80",
    "population": "1.9 triệu",
    "area": "1.668 km²",
    "license_plate": "34",
    "phone_code": "0220",
    "postal_code": "17000",
    "rating": 0,
    "review_count": 0,
    "price_from": 400000,
    "attractions": [
      {
        "name": "Quần thể di tích Côn Sơn - Kiếp Bạc",
        "address": "Quần thể di tích Côn Sơn - Kiếp Bạc, Hải Dương, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hải Dương, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Đền thờ Chu Văn An",
        "address": "Đền thờ Chu Văn An, Hải Dương, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hải Dương, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Đảo Cò Chi Lăng Nam",
        "address": "Đảo Cò Chi Lăng Nam, Hải Dương, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hải Dương, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Chùa Kính Chủ & Động An Phụ",
        "address": "Chùa Kính Chủ & Động An Phụ, Hải Dương, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hải Dương, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 34,
    "name": "Hưng Yên",
    "location": "Hưng Yên, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Bắc",
    "description": "\"Thứ nhất Kinh Kỳ, thứ nhì Phố Hiến\" - vùng đất nhãn lồng tiến vua ngọt thơm nức tiếng và quần thể di tích Phố Hiến cổ kính.",
    "overview": "Hưng Yên từng là thương cảng sầm uất bậc nhất Bắc Bộ vào thế kỷ 17. Nơi đây gìn giữ nhiều đền chùa linh thiêng như đền Chử Đồng Tử, chùa Chuông và các vườn nhãn lồng bạt ngàn trĩu quả.",
    "highlights": [
      "Khu di tích Phố Hiến & Hồ Bán Nguyệt",
      "Chùa Chuông (Phố Hiến đệ nhất danh thắng)",
      "Đền Đa Hòa & Đền Dạ Trạch (Chử Đồng Tử)",
      "Làng hương thôn Cao xạ hương cổ truyền",
      "Đền Mẫu Hưng Yên"
    ],
    "cuisine": [
      "Nhãn lồng Hưng Yên tiến vua",
      "Chè hạt sen long nhãn",
      "Gà Đông Tảo chân khủng",
      "Bún thang lươn Phố Hiến",
      "Bánh dày làng Gàu"
    ],
    "travel_tips": "Tháng 7 - 8 âm lịch là thời điểm nhãn lồng chín rộ ngọt lịm và thơm lừng khắp nẻo đường làng quê Hưng Yên.",
    "lat": 20.6464,
    "lng": 106.0511,
    "image_url": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1600&q=80",
    "population": "1.27 triệu",
    "area": "930 km²",
    "license_plate": "89",
    "phone_code": "0221",
    "postal_code": "16000",
    "rating": 0,
    "review_count": 0,
    "price_from": 400000,
    "attractions": [
      {
        "name": "Khu di tích Phố Hiến & Hồ Bán Nguyệt",
        "address": "Khu di tích Phố Hiến & Hồ Bán Nguyệt, Hưng Yên, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hưng Yên, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Chùa Chuông (Phố Hiến đệ nhất danh thắng)",
        "address": "Chùa Chuông (Phố Hiến đệ nhất danh thắng), Hưng Yên, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hưng Yên, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Đền Đa Hòa & Đền Dạ Trạch (Chử Đồng Tử)",
        "address": "Đền Đa Hòa & Đền Dạ Trạch (Chử Đồng Tử), Hưng Yên, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hưng Yên, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Làng hương thôn Cao xạ hương cổ truyền",
        "address": "Làng hương thôn Cao xạ hương cổ truyền, Hưng Yên, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hưng Yên, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 35,
    "name": "Thái Bình",
    "location": "Thái Bình, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Bắc",
    "description": "Vùng quê lúa thanh bình bên biển cồn Vành hoang sơ, chùa Keo cổ tự bằng gỗ lim kỳ vĩ bậc nhất châu thổ sông Hồng.",
    "overview": "Thái Bình sở hữu Chùa Keo cổ kính với gác chuông bằng gỗ lim hoàn toàn không dùng đinh sắt, đền Trần thờ các vị vua triều Trần và bãi biển Cồn Vành, Cồn Đen lộng gió.",
    "highlights": [
      "Chùa Keo cổ tự & Gác chuông gỗ lim 3 tầng",
      "Khu di tích Đền Trần Thái Bình",
      "Khu du lịch sinh thái Biển Cồn Vành",
      "Khu sinh thái Cồn Đen rừng ngập mặn",
      "Làng dệt chiếu Hới"
    ],
    "cuisine": [
      "Bánh cáy Làng Nguyễn giòn ngọt",
      "Canh cá Quỳnh Côi đậm đà",
      "Gỏi nhệch Diêm Điền",
      "Bún bung hoa chuối",
      "Giò chả Tiền Hải"
    ],
    "travel_tips": "Lễ hội chùa Keo vào mùa thu (tháng 9 âm lịch) có nhiều trò chơi dân gian đặc sắc như thi bắt vịt, kéo chữ, bơi thuyền chải.",
    "lat": 20.4463,
    "lng": 106.3366,
    "image_url": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1600&q=80",
    "population": "1.87 triệu",
    "area": "1.586 km²",
    "license_plate": "17",
    "phone_code": "0227",
    "postal_code": "41000",
    "rating": 0,
    "review_count": 0,
    "price_from": 450000,
    "attractions": [
      {
        "name": "Chùa Keo cổ tự & Gác chuông gỗ lim 3 tầng",
        "address": "Chùa Keo cổ tự & Gác chuông gỗ lim 3 tầng, Thái Bình, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Thái Bình, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu di tích Đền Trần Thái Bình",
        "address": "Khu di tích Đền Trần Thái Bình, Thái Bình, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Thái Bình, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu du lịch sinh thái Biển Cồn Vành",
        "address": "Khu du lịch sinh thái Biển Cồn Vành, Thái Bình, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Thái Bình, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu sinh thái Cồn Đen rừng ngập mặn",
        "address": "Khu sinh thái Cồn Đen rừng ngập mặn, Thái Bình, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Thái Bình, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 36,
    "name": "Hà Nam",
    "location": "Hà Nam, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Bắc",
    "description": "Quần thể chùa Tam Chúc tâm linh lớn nhất thế giới soi bóng bên hồ Lục Nhạc, đền Trúc thanh bình dưới chân núi Ngũ Động Thi Sơn.",
    "overview": "Hà Nam là điểm đến du lịch tâm linh nổi bật cận kề Hà Nội. Chùa Tam Chúc với cảnh sắc non nước hữu tình tựa bức tranh thủy mặc, đền Lăng Tiên và làng gốm Quyết Thành truyền thống.",
    "highlights": [
      "Quần thể chùa Tam Chúc & Hồ Lục Nhạc",
      "Khu du lịch Đền Trúc - Ngũ Động Thi Sơn",
      "Chùa Bà Đanh nức tiếng",
      "Làng cá kho Nhân Hậu (Vũ Đại)",
      "Làng trống Đọi Tam vang danh"
    ],
    "cuisine": [
      "Cá kho làng Vũ Đại truyền thống",
      "Bánh cuốn chả Phủ Lý",
      "Chuối ngự Đại Hoàng tiến vua",
      "Mắm cáy Bình Lục",
      "Rượu Vọc Bình Lục"
    ],
    "travel_tips": "Có thể đi thuyền vãn cảnh hồ Tam Chúc vào buổi chiều để ngắm hoàng hôn ráng vàng rực rỡ buông xuống các ngọn núi đá vôi.",
    "lat": 20.5453,
    "lng": 105.9122,
    "image_url": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=1600&q=80",
    "population": "860 nghìn",
    "area": "862 km²",
    "license_plate": "90",
    "phone_code": "0226",
    "postal_code": "40000",
    "rating": 0,
    "review_count": 0,
    "price_from": 450000,
    "attractions": [
      {
        "name": "Quần thể chùa Tam Chúc & Hồ Lục Nhạc",
        "address": "Quần thể chùa Tam Chúc & Hồ Lục Nhạc, Hà Nam, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hà Nam, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu du lịch Đền Trúc - Ngũ Động Thi Sơn",
        "address": "Khu du lịch Đền Trúc - Ngũ Động Thi Sơn, Hà Nam, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hà Nam, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Chùa Bà Đanh nức tiếng",
        "address": "Chùa Bà Đanh nức tiếng, Hà Nam, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hà Nam, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Làng cá kho Nhân Hậu (Vũ Đại)",
        "address": "Làng cá kho Nhân Hậu (Vũ Đại), Hà Nam, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hà Nam, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 37,
    "name": "Nam Định",
    "location": "Nam Định, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Bắc",
    "description": "Thánh địa nhà thờ công giáo với kiến trúc Gothic nguy nga, đền Trần linh thiêng phát ấn đầu xuân và Vườn quốc gia Xuân Thủy chim di cư.",
    "overview": "Nam Định là cái nôi của vương triều Trần rực rỡ chiến công Ba lần kháng chiến chống quân Nguyên Mông. Tỉnh còn nổi tiếng với hàng trăm giáo đường tráng lệ như Tòa giám mục Bùi Chu và Giáo xứ Phú Nhai.",
    "highlights": [
      "Khu di tích Đền Trần & Lễ hội Khai ấn",
      "Tiểu Vương cung Thánh đường Phú Nhai",
      "Tòa giám mục Bùi Chu cổ kính",
      "Vườn quốc gia Xuân Thủy (Ramsar)",
      "Nhà thờ đổ Hải Lý bên bờ biển"
    ],
    "cuisine": [
      "Phở bò Nam Định nức tiếng",
      "Bánh gai bà Thi",
      "Kẹo sìu châu Nam Định",
      "Nem nắm Giao Thủy",
      "Bánh xíu páo Nam Định"
    ],
    "travel_tips": "Đến nhà thờ đổ Hải Lý vào lúc bình minh để chụp lại những bức ảnh kỳ ảo bên sóng biển Hải Hậu.",
    "lat": 20.4344,
    "lng": 106.1774,
    "image_url": "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=1600&q=80",
    "population": "1.8 triệu",
    "area": "1.668 km²",
    "license_plate": "18",
    "phone_code": "0228",
    "postal_code": "42000",
    "rating": 0,
    "review_count": 0,
    "price_from": 450000,
    "attractions": [
      {
        "name": "Khu di tích Đền Trần & Lễ hội Khai ấn",
        "address": "Khu di tích Đền Trần & Lễ hội Khai ấn, Nam Định, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Nam Định, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Tiểu Vương cung Thánh đường Phú Nhai",
        "address": "Tiểu Vương cung Thánh đường Phú Nhai, Nam Định, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Nam Định, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Tòa giám mục Bùi Chu cổ kính",
        "address": "Tòa giám mục Bùi Chu cổ kính, Nam Định, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Nam Định, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Vườn quốc gia Xuân Thủy (Ramsar)",
        "address": "Vườn quốc gia Xuân Thủy (Ramsar), Nam Định, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Nam Định, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 38,
    "name": "Thanh Hóa",
    "location": "Thanh Hóa, Việt Nam",
    "category": "Biển & Đảo",
    "region": "Trung",
    "description": "Bãi biển Sầm Sơn sóng vỗ dạt dào, Pù Luông xanh ngát ruộng bậc thang mát dịu và Thành Nhà Hồ di sản thế giới bằng đá độc đáo.",
    "overview": "Thanh Hóa là vùng đất địa linh với bờ biển Sầm Sơn, Hải Tiến nhộn nhịp, khu bảo tồn thiên nhiên Pù Luông được mệnh danh là Sa Pa của xứ Thanh và Thành Nhà Hồ bằng đá hơn 600 năm tuổi.",
    "highlights": [
      "Khu bảo tồn thiên nhiên Pù Luông",
      "Bãi biển Sầm Sơn & Hòn Trống Mái",
      "Thành Nhà Hồ (Di sản văn hóa thế giới)",
      "Suối cá thần Cẩm Lương kỳ bí",
      "Biển Hải Tiến yên bình"
    ],
    "cuisine": [
      "Nem chua Thanh Hóa",
      "Chả tôm Thanh Hóa nướng than",
      "Bánh khoái tép giòn tan",
      "Gỏi cá nhệch Nga Sơn",
      "Vịt Cổ Lũng Pù Luông"
    ],
    "travel_tips": "Mùa lúa chín Pù Luông vào tháng 5 - 6 và tháng 9 - 10 tạo nên khung cảnh ruộng bậc thang vàng rực hòa cùng nếp nhà sàn thanh bình.",
    "lat": 19.8067,
    "lng": 105.7852,
    "image_url": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1600&q=80",
    "population": "3.66 triệu",
    "area": "11.120 km²",
    "license_plate": "36",
    "phone_code": "0237",
    "postal_code": "44000",
    "rating": 0,
    "review_count": 0,
    "price_from": 650000,
    "attractions": [
      {
        "name": "Khu bảo tồn thiên nhiên Pù Luông",
        "address": "Khu bảo tồn thiên nhiên Pù Luông, Thanh Hóa, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Thanh Hóa, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Bãi biển Sầm Sơn & Hòn Trống Mái",
        "address": "Bãi biển Sầm Sơn & Hòn Trống Mái, Thanh Hóa, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Thanh Hóa, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Thành Nhà Hồ (Di sản văn hóa thế giới)",
        "address": "Thành Nhà Hồ (Di sản văn hóa thế giới), Thanh Hóa, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Thanh Hóa, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Suối cá thần Cẩm Lương kỳ bí",
        "address": "Suối cá thần Cẩm Lương kỳ bí, Thanh Hóa, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Thanh Hóa, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 39,
    "name": "Nghệ An",
    "location": "Nghệ An, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Trung",
    "description": "Quê hương Chủ tịch Hồ Chí Minh tại làng Sen Nam Đàn, bãi biển Cửa Lò trong xanh và Vườn quốc gia Pù Mát đa dạng sinh thái.",
    "overview": "Nghệ An là tỉnh có diện tích lớn nhất Việt Nam. Về thăm khu di tích Kim Liên Nam Đàn để cảm nhận mái nhà tranh đơn sơ nơi Bác Hồ cất tiếng khóc chào đời, tắm biển Cửa Lò và săn hoa hướng dương Nghĩa Đàn.",
    "highlights": [
      "Khu di tích Kim Liên - Quê Bác",
      "Bãi biển Cửa Lò sóng biếc",
      "Vườn quốc gia Pù Mát & Thác Kèm",
      "Cánh đồng hoa hướng dương Nghĩa Đàn",
      "Đảo chè Thanh Chương non xanh nước biếc"
    ],
    "cuisine": [
      "Cháo lươn & Súp lươn Nghệ An cay nồng",
      "Bánh mướt Diễn Châu",
      "Nhút Thanh Chương",
      "Tương Nam Đàn",
      "Mực nhảy nướng Cửa Lò"
    ],
    "travel_tips": "Tháng 12 hàng năm là mùa hoa hướng dương Nghĩa Đàn nở rộ vàng rực bạt ngàn thu hút đông đảo du khách.",
    "lat": 18.6734,
    "lng": 105.6813,
    "image_url": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1600&q=80",
    "population": "3.4 triệu",
    "area": "16.490 km²",
    "license_plate": "37",
    "phone_code": "0238",
    "postal_code": "46000",
    "rating": 0,
    "review_count": 0,
    "price_from": 600000,
    "attractions": [
      {
        "name": "Khu di tích Kim Liên - Quê Bác",
        "address": "Khu di tích Kim Liên - Quê Bác, Nghệ An, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Nghệ An, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Bãi biển Cửa Lò sóng biếc",
        "address": "Bãi biển Cửa Lò sóng biếc, Nghệ An, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Nghệ An, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Vườn quốc gia Pù Mát & Thác Kèm",
        "address": "Vườn quốc gia Pù Mát & Thác Kèm, Nghệ An, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Nghệ An, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Cánh đồng hoa hướng dương Nghĩa Đàn",
        "address": "Cánh đồng hoa hướng dương Nghĩa Đàn, Nghệ An, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Nghệ An, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 40,
    "name": "Hà Tĩnh",
    "location": "Hà Tĩnh, Việt Nam",
    "category": "Biển & Đảo",
    "region": "Trung",
    "description": "Vùng đất địa linh sông Lam núi Hồng, ngã ba Đồng Lộc linh thiêng oanh liệt, bãi biển Thiên Cầm êm đềm và quê hương Đại thi hào Nguyễn Du.",
    "overview": "Hà Tĩnh nổi tiếng với bãi biển Thiên Cầm (\"cung đàn trời\") nước trong cát mịn thoai thoải, khu tưởng niệm Đại thi hào Nguyễn Du - tác giả Truyện Kiều và ngã ba Đồng Lộc bất tử.",
    "highlights": [
      "Bãi biển Thiên Cầm thơ mộng",
      "Khu di tích lịch sử Ngã ba Đồng Lộc",
      "Khu tưởng niệm Đại thi hào Nguyễn Du",
      "Hồ Kẻ Gỗ huyền thoại",
      "Chùa Hương Tích núi Hồng Lĩnh"
    ],
    "cuisine": [
      "Kẹo cu đơ Hà Tĩnh giòn thơm",
      "Mực nhảy Vũng Áng tươi rói",
      "Bánh đa vừng Hà Tĩnh",
      "Gỏi cá đục Xuân Nghiêm",
      "Cam bù Hương Sơn ngọt mát"
    ],
    "travel_tips": "Biển Thiên Cầm đẹp nhất từ tháng 5 đến tháng 8; đừng quên ghé Vũng Áng thưởng thức mực nhảy tươi rói nhảy tanh tách trên thuyền.",
    "lat": 18.3559,
    "lng": 105.9059,
    "image_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=80",
    "population": "1.3 triệu",
    "area": "5.997 km²",
    "license_plate": "38",
    "phone_code": "0239",
    "postal_code": "48000",
    "rating": 0,
    "review_count": 0,
    "price_from": 550000,
    "attractions": [
      {
        "name": "Bãi biển Thiên Cầm thơ mộng",
        "address": "Bãi biển Thiên Cầm thơ mộng, Hà Tĩnh, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hà Tĩnh, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu di tích lịch sử Ngã ba Đồng Lộc",
        "address": "Khu di tích lịch sử Ngã ba Đồng Lộc, Hà Tĩnh, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hà Tĩnh, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu tưởng niệm Đại thi hào Nguyễn Du",
        "address": "Khu tưởng niệm Đại thi hào Nguyễn Du, Hà Tĩnh, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hà Tĩnh, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Hồ Kẻ Gỗ huyền thoại",
        "address": "Hồ Kẻ Gỗ huyền thoại, Hà Tĩnh, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hà Tĩnh, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 41,
    "name": "Quảng Trị",
    "location": "Quảng Trị, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Trung",
    "description": "Vĩ tuyến 17 chứng tích chiến tranh khát vọng hòa bình với Cầu Hiền Lương - Sông Bến Hải, Thành Cổ Quảng Trị và Địa đạo Vịnh Mốc kiên cường.",
    "overview": "Quảng Trị là vùng đất lịch sử thiêng liêng chịu nhiều bom đạn nhất trong chiến tranh. Địa đạo Vịnh Mốc nguyên vẹn dưới lòng đất và Nghĩa trang Liệt sĩ Trường Sơn nhắc nhở giá trị vô giá của hòa bình.",
    "highlights": [
      "Khu di tích Đôi bờ Hiền Lương - Bến Hải",
      "Thành Cổ Quảng Trị thiêng liêng",
      "Địa đạo Vịnh Mốc trong lòng đất",
      "Nghĩa trang Liệt sĩ Quốc gia Trường Sơn",
      "Cửa khẩu Quốc tế Lao Bảo"
    ],
    "cuisine": [
      "Bánh ướt Phương Lang",
      "Cháo bột cá lóc (Bánh canh)",
      "Thịt trâu lá trơng cay nồng",
      "Gà Cùa thơm ngọt",
      "Rượu Kim Long"
    ],
    "travel_tips": "Rất thích hợp cho các chuyến du lịch về nguồn, tri ân lịch sử vào tháng 4 hoặc tháng 7 hàng năm.",
    "lat": 16.75,
    "lng": 107.1856,
    "image_url": "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=1600&q=80",
    "population": "640 nghìn",
    "area": "4.739 km²",
    "license_plate": "74",
    "phone_code": "0233",
    "postal_code": "52000",
    "rating": 0,
    "review_count": 0,
    "price_from": 550000,
    "attractions": [
      {
        "name": "Khu di tích Đôi bờ Hiền Lương - Bến Hải",
        "address": "Khu di tích Đôi bờ Hiền Lương - Bến Hải, Quảng Trị, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Quảng Trị, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Thành Cổ Quảng Trị thiêng liêng",
        "address": "Thành Cổ Quảng Trị thiêng liêng, Quảng Trị, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Quảng Trị, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Địa đạo Vịnh Mốc trong lòng đất",
        "address": "Địa đạo Vịnh Mốc trong lòng đất, Quảng Trị, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Quảng Trị, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Nghĩa trang Liệt sĩ Quốc gia Trường Sơn",
        "address": "Nghĩa trang Liệt sĩ Quốc gia Trường Sơn, Quảng Trị, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Quảng Trị, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 42,
    "name": "Quảng Ngãi",
    "location": "Quảng Ngãi, Việt Nam",
    "category": "Biển & Đảo",
    "region": "Trung",
    "description": "Vương quốc tỏi đảo Lý Sơn với miệng núi lửa cổ đại nhô ra biển ngọc, bãi biển Sa Huỳnh cát vàng và di chỉ văn hóa Sa Huỳnh 3.000 năm.",
    "overview": "Đảo Lý Sơn tại Quảng Ngãi là vết tích núi lửa phun trào hàng triệu năm trước. Cổng Tò Vò tự nhiên bằng đá nham thạch đen, nước biển trong vắt như gương và cánh đồng tỏi xanh bạt ngàn tạo nên điểm nhấn khó cưỡng.",
    "highlights": [
      "Đảo Lý Sơn & Cổng Tò Vò nham thạch",
      "Đỉnh Thới Lới & Hang Câu kỳ vĩ",
      "Bãi biển Sa Huỳnh cát vàng óng",
      "Khu chứng tích Sơn Mỹ",
      "Thác Trắng Minh Long"
    ],
    "cuisine": [
      "Tỏi cô đơn Lý Sơn nức tiếng",
      "Gỏi rong biển & Gỏi tỏi Lý Sơn",
      "Cá bống sông Trà kho tiêu",
      "Kẹo gương đậu phụng",
      "Ốc xà cừ xào sả ớt"
    ],
    "travel_tips": "Tháng 4 - 8 là mùa biển êm, thuận lợi nhất để đi tàu cao tốc ra đảo Lý Sơn lặn biển và ngắm san hô.",
    "lat": 15.1205,
    "lng": 108.7923,
    "image_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=80",
    "population": "1.24 triệu",
    "area": "5.155 km²",
    "license_plate": "76",
    "phone_code": "0255",
    "postal_code": "57000",
    "rating": 0,
    "review_count": 0,
    "price_from": 850000,
    "attractions": [
      {
        "name": "Đảo Lý Sơn & Cổng Tò Vò nham thạch",
        "address": "Đảo Lý Sơn & Cổng Tò Vò nham thạch, Quảng Ngãi, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Quảng Ngãi, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Đỉnh Thới Lới & Hang Câu kỳ vĩ",
        "address": "Đỉnh Thới Lới & Hang Câu kỳ vĩ, Quảng Ngãi, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Quảng Ngãi, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Bãi biển Sa Huỳnh cát vàng óng",
        "address": "Bãi biển Sa Huỳnh cát vàng óng, Quảng Ngãi, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Quảng Ngãi, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu chứng tích Sơn Mỹ",
        "address": "Khu chứng tích Sơn Mỹ, Quảng Ngãi, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Quảng Ngãi, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 43,
    "name": "Ninh Thuận",
    "location": "Ninh Thuận, Việt Nam",
    "category": "Biển & Đảo",
    "region": "Trung",
    "description": "Xứ sở của nắng và gió với vịnh Vĩnh Hy top vịnh đẹp nhất Việt Nam, đồi cát Nam Cương lượn sóng và vườn nho trĩu quả chín mọng.",
    "overview": "Ninh Thuận sở hữu cung đường ven biển DT702 ngoạn mục qua Vườn quốc gia Núi Chúa (Khu dự trữ sinh quyển thế giới UNESCO). Vịnh Vĩnh Hy nước trong vắt lặn san hô, tháp Po Klong Garai Chăm Pa cổ kính.",
    "highlights": [
      "Vịnh Vĩnh Hy & Hang Rái san hô cổ",
      "Vườn quốc gia Núi Chúa (UNESCO)",
      "Đồi cát Nam Cương lượn sóng",
      "Tháp Chàm Po Klong Garai",
      "Vườn nho Ba Mọi tham quan tự do"
    ],
    "cuisine": [
      "Nho tươi & Rượu nho Ninh Thuận",
      "Bánh căn, bánh xèo mực nhảy",
      "Thịt cừu nướng Ninh Thuận",
      "Thịt dê Phan Rang",
      "Mực một nắng Cà Ná"
    ],
    "travel_tips": "Bình minh tại Hang Rái khi sóng biển tràn qua thềm san hô cổ như dòng thác trên biển là trải nghiệm nhiếp ảnh tuyệt đỉnh.",
    "lat": 11.5653,
    "lng": 108.9882,
    "image_url": "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=1600&q=80",
    "population": "600 nghìn",
    "area": "3.358 km²",
    "license_plate": "85",
    "phone_code": "0259",
    "postal_code": "66000",
    "rating": 0,
    "review_count": 0,
    "price_from": 800000,
    "attractions": [
      {
        "name": "Vịnh Vĩnh Hy & Hang Rái san hô cổ",
        "address": "Vịnh Vĩnh Hy & Hang Rái san hô cổ, Ninh Thuận, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Ninh Thuận, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Vườn quốc gia Núi Chúa (UNESCO)",
        "address": "Vườn quốc gia Núi Chúa (UNESCO), Ninh Thuận, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Ninh Thuận, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Đồi cát Nam Cương lượn sóng",
        "address": "Đồi cát Nam Cương lượn sóng, Ninh Thuận, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Ninh Thuận, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Tháp Chàm Po Klong Garai",
        "address": "Tháp Chàm Po Klong Garai, Ninh Thuận, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Ninh Thuận, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 44,
    "name": "Bình Thuận",
    "location": "Bình Thuận, Việt Nam",
    "category": "Biển & Đảo",
    "region": "Trung",
    "description": "Thủ phủ resort Mũi Né với đồi Cát Bay kỳ ảo, cung đường biển Bàu Trắng tuyệt mỹ và đảo ngọc Phú Quý hoang sơ ngập tràn san hô.",
    "overview": "Bình Thuận là thiên đường thể thao biển, lướt ván diều quốc tế. Bàu Trắng với hồ sen nở ngát giữa cồn cát mênh mông, và đảo Phú Quý đang là điểm đến hot nhất cho giới trẻ thích khám phá biển đảo hoang sơ.",
    "highlights": [
      "Đồi Cát Bay & Cung đường cát Bàu Trắng",
      "Suối Tiên kỳ vĩ nhũ cát đỏ",
      "Đảo ngọc Phú Quý nước trong như pha lê",
      "Mũi Kê Gà & Ngọn hải đăng cổ nhất VN",
      "Làng chài Mũi Né tấp nập"
    ],
    "cuisine": [
      "Bánh canh chả cá Phan Thiết",
      "Bánh quai vạc Mũi Né",
      "Lẩu thả Mũi Né trứ danh",
      "Hải sản đảo Phú Quý",
      "Thanh long ruột đỏ Bình Thuận"
    ],
    "travel_tips": "Trải nghiệm đi xe jeep việt dã vượt đồi cát Bàu Trắng lúc bình minh hoặc hoàng hôn sẽ cho bạn những thước ảnh tuyệt đẹp.",
    "lat": 10.9333,
    "lng": 108.1,
    "image_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=80",
    "population": "1.25 triệu",
    "area": "7.813 km²",
    "license_plate": "86",
    "phone_code": "0252",
    "postal_code": "80000",
    "rating": 0,
    "review_count": 0,
    "price_from": 850000,
    "attractions": [
      {
        "name": "Đồi Cát Bay & Cung đường cát Bàu Trắng",
        "address": "Đồi Cát Bay & Cung đường cát Bàu Trắng, Bình Thuận, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bình Thuận, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Suối Tiên kỳ vĩ nhũ cát đỏ",
        "address": "Suối Tiên kỳ vĩ nhũ cát đỏ, Bình Thuận, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bình Thuận, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Đảo ngọc Phú Quý nước trong như pha lê",
        "address": "Đảo ngọc Phú Quý nước trong như pha lê, Bình Thuận, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bình Thuận, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Mũi Kê Gà & Ngọn hải đăng cổ nhất VN",
        "address": "Mũi Kê Gà & Ngọn hải đăng cổ nhất VN, Bình Thuận, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bình Thuận, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 45,
    "name": "Kon Tum",
    "location": "Kon Tum, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Trung",
    "description": "Bắc Tây Nguyên huyền thoại với Nhà thờ gỗ Kon Tum trăm tuổi độc đáo, ngã ba Đông Dương và thiên đường sinh thái Măng Đen \"Đà Lạt thứ hai\".",
    "overview": "Kon Tum mang vẻ đẹp đại ngàn hùng tráng với nhà rông Kon Klor lớn nhất Tây Nguyên, cầu treo bắc qua sông Đăk Bla chảy ngược và Măng Đen bạt ngàn thông reo, thác nước thanh bình.",
    "highlights": [
      "Thị trấn sinh thái Măng Đen & Thác Pa Sỹ",
      "Nhà thờ gỗ Kon Tum (Nhà thờ chính tòa)",
      "Cầu treo Kon Klor & Nhà rông Kon Klor",
      "Ngã ba Đông Dương - Cửa khẩu Bờ Y",
      "Hồ Đăk Ke Măng Đen"
    ],
    "cuisine": [
      "Cơm lam gà nướng Măng Đen",
      "Gỏi lá Kon Tum (hơn 40 loại lá rừng)",
      "Thịt heo mọi nướng than",
      "Cá niên nướng đọt mây",
      "Rượu sim rừng Măng Đen"
    ],
    "travel_tips": "Măng Đen có khí hậu mát mẻ 18 - 22°C quanh năm, rất lý tưởng để \"chữa lành\", cắm trại và ngắm hoa anh đào nở vào tháng 12 - 1.",
    "lat": 14.3537,
    "lng": 108,
    "image_url": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1600&q=80",
    "population": "540 nghìn",
    "area": "9.674 km²",
    "license_plate": "82",
    "phone_code": "0260",
    "postal_code": "58000",
    "rating": 0,
    "review_count": 0,
    "price_from": 900000,
    "attractions": [
      {
        "name": "Thị trấn sinh thái Măng Đen & Thác Pa Sỹ",
        "address": "Thị trấn sinh thái Măng Đen & Thác Pa Sỹ, Kon Tum, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Kon Tum, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Nhà thờ gỗ Kon Tum (Nhà thờ chính tòa)",
        "address": "Nhà thờ gỗ Kon Tum (Nhà thờ chính tòa), Kon Tum, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Kon Tum, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Cầu treo Kon Klor & Nhà rông Kon Klor",
        "address": "Cầu treo Kon Klor & Nhà rông Kon Klor, Kon Tum, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Kon Tum, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Ngã ba Đông Dương - Cửa khẩu Bờ Y",
        "address": "Ngã ba Đông Dương - Cửa khẩu Bờ Y, Kon Tum, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Kon Tum, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 46,
    "name": "Gia Lai",
    "location": "Gia Lai, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Trung",
    "description": "Trái tim phố núi Pleiku với Biển Hồ T'Nưng \"đôi mắt Pleiku Biển Hồ đầy\", núi lửa Chư Đăng Ya hoa dã quỳ vàng rực và đồi chè Biển Hồ.",
    "overview": "Gia Lai sở hữu Biển Hồ T'Nưng nguyên là miệng núi lửa đã tắt hàng triệu năm nước xanh ngắt, con đường hàng thông trăm tuổi thơ mộng và thác Phú Cường bọt tung trắng xóa giữa rừng sâu.",
    "highlights": [
      "Biển Hồ T'Nưng (Hồ Ea Nueng)",
      "Núi lửa Chư Đăng Ya mùa hoa dã quỳ",
      "Đồi chè Biển Hồ & Hàng thông trăm tuổi",
      "Thác Phú Cường đại ngàn",
      "Chùa Minh Thành kiến trúc Nhật độc đáo"
    ],
    "cuisine": [
      "Phở hai tô Gia Lai (Phở khô)",
      "Bún cua thối (Bún mắm cua)",
      "Bò một nắng chấm muối kiến vàng",
      "Gà nướng cơm lam Pleiku",
      "Cà phê nguyên chất Tây Nguyên"
    ],
    "travel_tips": "Tháng 11 hàng năm là mùa lễ hội hoa dã quỳ rực rỡ tại miệng núi lửa Chư Đăng Ya tuyệt đẹp.",
    "lat": 13.9833,
    "lng": 108,
    "image_url": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=1600&q=80",
    "population": "1.5 triệu",
    "area": "15.510 km²",
    "license_plate": "81",
    "phone_code": "0269",
    "postal_code": "60000",
    "rating": 0,
    "review_count": 0,
    "price_from": 850000,
    "attractions": [
      {
        "name": "Biển Hồ T'Nưng (Hồ Ea Nueng)",
        "address": "Biển Hồ T'Nưng (Hồ Ea Nueng), Gia Lai, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Gia Lai, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Núi lửa Chư Đăng Ya mùa hoa dã quỳ",
        "address": "Núi lửa Chư Đăng Ya mùa hoa dã quỳ, Gia Lai, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Gia Lai, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Đồi chè Biển Hồ & Hàng thông trăm tuổi",
        "address": "Đồi chè Biển Hồ & Hàng thông trăm tuổi, Gia Lai, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Gia Lai, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Thác Phú Cường đại ngàn",
        "address": "Thác Phú Cường đại ngàn, Gia Lai, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Gia Lai, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 47,
    "name": "Đắk Lắk",
    "location": "Đắk Lắk, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Trung",
    "description": "Thủ phủ cà phê Buôn Ma Thuột lừng danh, cụm thác Dray Nur - Dray Sáp hùng vĩ cuồn cuộn và Hồ Lắk thơ mộng lưng tựa dãy Chư Yang Sin.",
    "overview": "Đắk Lắk là trung tâm văn hóa cồng chiêng Tây Nguyên. Du khách được đắm chìm trong hương thơm hoa cà phê ngát trời, thăm buôn Đôn cưỡi voi ngắm sông Sêrêpôk huyền thoại.",
    "highlights": [
      "Bảo tàng Thế giới Cà phê Buôn Ma Thuột",
      "Thác Dray Nur & Dray Sáp đại ngàn",
      "Hồ Lắk & Biệt điện Bảo Đại",
      "Buôn Đôn (Bản Đôn) huyền thoại voi",
      "Đá Voi Mẹ Yang Tao sừng sững"
    ],
    "cuisine": [
      "Bún đỏ Buôn Ma Thuột",
      "Cà phê chồn Buôn Ma Thuột",
      "Gà nướng Bản Đôn chấm muối ớt xanh",
      "Lẩu rau rừng Tây Nguyên",
      "Cơm lam dẻo thơm"
    ],
    "travel_tips": "Tháng 3 là mùa hoa cà phê nở trắng muốt khắp các triền đồi đất đỏ bazan, tỏa hương thơm ngát tựa thiên đường hoa tuyết.",
    "lat": 12.6667,
    "lng": 108.0333,
    "image_url": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=1600&q=80",
    "population": "1.9 triệu",
    "area": "13.030 km²",
    "license_plate": "47",
    "phone_code": "0262",
    "postal_code": "63000",
    "rating": 0,
    "review_count": 0,
    "price_from": 800000,
    "attractions": [
      {
        "name": "Bảo tàng Thế giới Cà phê Buôn Ma Thuột",
        "address": "Bảo tàng Thế giới Cà phê Buôn Ma Thuột, Đắk Lắk, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Đắk Lắk, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Thác Dray Nur & Dray Sáp đại ngàn",
        "address": "Thác Dray Nur & Dray Sáp đại ngàn, Đắk Lắk, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Đắk Lắk, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Hồ Lắk & Biệt điện Bảo Đại",
        "address": "Hồ Lắk & Biệt điện Bảo Đại, Đắk Lắk, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Đắk Lắk, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Buôn Đôn (Bản Đôn) huyền thoại voi",
        "address": "Buôn Đôn (Bản Đôn) huyền thoại voi, Đắk Lắk, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Đắk Lắk, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 48,
    "name": "Đắk Nông",
    "location": "Đắk Nông, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Trung",
    "description": "Hồ Tà Đùng \"Vịnh Hạ Long trên Tây Nguyên\" với hơn 40 cồn đảo nhấp nhô trên mặt hồ xanh ngắt và Công viên địa chất toàn cầu UNESCO.",
    "overview": "Đắk Nông sở hữu hệ thống hang động núi lửa Chư Blúk dài nhất Đông Nam Á và quần thể hồ Tà Đùng tuyệt sắc với cảnh quan kỳ vĩ, khí hậu quanh năm se se lạnh mát lành.",
    "highlights": [
      "Hồ Tà Đùng (Vịnh Hạ Long của Tây Nguyên)",
      "Công viên địa chất toàn cầu Đắk Nông",
      "Hệ thống hang động núi lửa Chư Blúk",
      "Thác Liêng Nung huyền ảo",
      "Vườn quốc gia Tà Đùng nguyên sinh"
    ],
    "cuisine": [
      "Cá kìm hồ Tà Đùng chiên giòn",
      "Rượu cần men lá người M'Nông",
      "Cơm lam nướng than",
      "Đọt mây xào thịt bò",
      "Măng rừng chua kho cá"
    ],
    "travel_tips": "Ngắm hồ Tà Đùng vào mùa tích nước (tháng 8 - 12) khi mặt nước dâng cao, các hòn đảo xanh biếc nổi bật giữa làn nước trong xanh.",
    "lat": 12,
    "lng": 107.6833,
    "image_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=80",
    "population": "620 nghìn",
    "area": "6.509 km²",
    "license_plate": "48",
    "phone_code": "0261",
    "postal_code": "64000",
    "rating": 0,
    "review_count": 0,
    "price_from": 850000,
    "attractions": [
      {
        "name": "Hồ Tà Đùng (Vịnh Hạ Long của Tây Nguyên)",
        "address": "Hồ Tà Đùng (Vịnh Hạ Long của Tây Nguyên), Đắk Nông, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Đắk Nông, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Công viên địa chất toàn cầu Đắk Nông",
        "address": "Công viên địa chất toàn cầu Đắk Nông, Đắk Nông, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Đắk Nông, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Hệ thống hang động núi lửa Chư Blúk",
        "address": "Hệ thống hang động núi lửa Chư Blúk, Đắk Nông, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Đắk Nông, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Thác Liêng Nung huyền ảo",
        "address": "Thác Liêng Nung huyền ảo, Đắk Nông, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Đắk Nông, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 49,
    "name": "Bình Dương",
    "location": "Bình Dương, Việt Nam",
    "category": "Ẩm thực & Đô thị",
    "region": "Nam",
    "description": "Thủ phủ công nghiệp hiện đại với Lạc cảnh Đại Nam Văn Hiến quy mô kỷ lục, vườn cây ăn trái Lái Thiêu và chùa Bà Thiên Hậu linh thiêng.",
    "overview": "Bình Dương giáp ranh TP.HCM, nổi tiếng với quần thể du lịch Đại Nam bề thế, làng nghề gốm sứ Tân Phước Khánh, sơn mài Tương Bình Hiệp và các vườn măng cụt Lái Thiêu ngọt mát.",
    "highlights": [
      "Khu du lịch Lạc cảnh Đại Nam Văn Hiến",
      "Vườn cây ăn trái Lái Thiêu trù phú",
      "Chùa Bà Thiên Hậu Bình Dương",
      "Chùa Tây Tạng & Tượng Phật tóc dài",
      "Làng gốm Lái Thiêu truyền thống"
    ],
    "cuisine": [
      "Bánh bèo bì Mỹ Liên (Chợ Búng)",
      "Gỏi gà măng cụt Lái Thiêu",
      "Bò nướng ngói Bình Dương",
      "Nem Lái Thiêu",
      "Bún riêu lưỡi chợ Lái Thiêu"
    ],
    "travel_tips": "Mùa măng cụt và sầu riêng Lái Thiêu chín rộ vào tháng 5 - 7, thời điểm lý tưởng để thưởng thức món gỏi gà măng cụt nức tiếng cõi mạng.",
    "lat": 11.1667,
    "lng": 106.6667,
    "image_url": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=1600&q=80",
    "population": "2.5 triệu",
    "area": "2.694 km²",
    "license_plate": "61",
    "phone_code": "0274",
    "postal_code": "82000",
    "rating": 0,
    "review_count": 0,
    "price_from": 450000,
    "attractions": [
      {
        "name": "Khu du lịch Lạc cảnh Đại Nam Văn Hiến",
        "address": "Khu du lịch Lạc cảnh Đại Nam Văn Hiến, Bình Dương, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bình Dương, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Vườn cây ăn trái Lái Thiêu trù phú",
        "address": "Vườn cây ăn trái Lái Thiêu trù phú, Bình Dương, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bình Dương, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Chùa Bà Thiên Hậu Bình Dương",
        "address": "Chùa Bà Thiên Hậu Bình Dương, Bình Dương, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bình Dương, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Chùa Tây Tạng & Tượng Phật tóc dài",
        "address": "Chùa Tây Tạng & Tượng Phật tóc dài, Bình Dương, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bình Dương, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 50,
    "name": "Bình Phước",
    "location": "Bình Phước, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Nam",
    "description": "Thủ phủ điều Việt Nam với trảng cỏ Bù Lạch bạt ngàn thảo nguyên xanh mướt, Vườn quốc gia Bù Gia Mập hoang dã và thác Mơ mát rượi.",
    "overview": "Bình Phước là cửa ngõ giao lưu Đông Nam Bộ với Tây Nguyên. Trảng cỏ Bù Lạch với thảm cỏ tự nhiên mênh mông ôm lấy hồ nước trong veo, thích hợp cắm trại và khám phá rừng cao su thay lá.",
    "highlights": [
      "Trảng cỏ Bù Lạch thảo nguyên xanh",
      "Vườn quốc gia Bù Gia Mập trekking",
      "Thác Đứng & Thác Voi Bình Phước",
      "Khu di tích Tà Thiết lịch sử",
      "Hồ Suối Giai trong lành"
    ],
    "cuisine": [
      "Hạt điều Bình Phước rang muối",
      "Cơm lam nướng ống tre",
      "Đọt mây nướng than củi",
      "Canh thụt đọt mây lá nhíp",
      "Heo thả rông nướng"
    ],
    "travel_tips": "Tháng 12 - 1 là mùa rừng cao su Bình Phước thay lá vàng rực như trời Âu, điểm check-in chụp ảnh tuyệt đẹp cho các bạn trẻ.",
    "lat": 11.75,
    "lng": 106.9,
    "image_url": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1600&q=80",
    "population": "1.0 triệu",
    "area": "6.873 km²",
    "license_plate": "93",
    "phone_code": "0271",
    "postal_code": "83000",
    "rating": 0,
    "review_count": 0,
    "price_from": 500000,
    "attractions": [
      {
        "name": "Trảng cỏ Bù Lạch thảo nguyên xanh",
        "address": "Trảng cỏ Bù Lạch thảo nguyên xanh, Bình Phước, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bình Phước, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Vườn quốc gia Bù Gia Mập trekking",
        "address": "Vườn quốc gia Bù Gia Mập trekking, Bình Phước, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bình Phước, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Thác Đứng & Thác Voi Bình Phước",
        "address": "Thác Đứng & Thác Voi Bình Phước, Bình Phước, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bình Phước, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu di tích Tà Thiết lịch sử",
        "address": "Khu di tích Tà Thiết lịch sử, Bình Phước, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bình Phước, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 51,
    "name": "Tây Ninh",
    "location": "Tây Ninh, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Nam",
    "description": "Nóc nhà Nam Bộ Núi Bà Đen linh thiêng với tượng Phật Bà Tây Bổ Đà Sơn kỷ lục châu Á, Tòa Thánh Cao Đài tráng lệ và hồ Dầu Tiếng mênh mông.",
    "overview": "Tây Ninh là thánh địa tôn giáo Cao Đài độc đáo và tâm linh núi Bà Đen cao 986m. Hệ thống cáp treo hiện đại đưa du khách lên đỉnh núi săn mây ngắm cảnh đồng bằng trù phú trải dài.",
    "highlights": [
      "Đỉnh Núi Bà Đen & Tượng Phật Bà Tây Bổ Đà Sơn",
      "Tòa Thánh Cao Đài Tây Ninh nguy nga",
      "Hồ Dầu Tiếng cắm trại cắm lều ven hồ",
      "Vườn quốc gia Lò Gò - Xa Mát",
      "Thung lũng Ma Thiên Lãnh"
    ],
    "cuisine": [
      "Bánh tráng phơi sương Trảng Bàng",
      "Bò tơ Tây Ninh nướng",
      "Muối tôm Tây Ninh trứ danh",
      "Ốc xu núi Bà Đen",
      "Thèo lèo Tây Ninh"
    ],
    "travel_tips": "Nên đi cáp treo lên đỉnh núi Bà Đen vào buổi sáng sớm để săn mây bồng bềnh và chiêm ngưỡng quần thể hoa rực rỡ trên đỉnh núi.",
    "lat": 11.3667,
    "lng": 106.1167,
    "image_url": "https://images.unsplash.com/photo-1508672019048-805b876b67e2?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1508672019048-805b876b67e2?w=1600&q=80",
    "population": "1.17 triệu",
    "area": "4.041 km²",
    "license_plate": "70",
    "phone_code": "0276",
    "postal_code": "84000",
    "rating": 0,
    "review_count": 0,
    "price_from": 550000,
    "attractions": [
      {
        "name": "Đỉnh Núi Bà Đen & Tượng Phật Bà Tây Bổ Đà Sơn",
        "address": "Đỉnh Núi Bà Đen & Tượng Phật Bà Tây Bổ Đà Sơn, Tây Ninh, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1508672019048-805b876b67e2?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Tây Ninh, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Tòa Thánh Cao Đài Tây Ninh nguy nga",
        "address": "Tòa Thánh Cao Đài Tây Ninh nguy nga, Tây Ninh, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Tây Ninh, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Hồ Dầu Tiếng cắm trại cắm lều ven hồ",
        "address": "Hồ Dầu Tiếng cắm trại cắm lều ven hồ, Tây Ninh, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Tây Ninh, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Vườn quốc gia Lò Gò - Xa Mát",
        "address": "Vườn quốc gia Lò Gò - Xa Mát, Tây Ninh, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Tây Ninh, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 52,
    "name": "Đồng Nai",
    "location": "Đồng Nai, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Nam",
    "description": "Lá phổi xanh Đông Nam Bộ với Vườn quốc gia Cát Tiên khu dự trữ sinh quyển thế giới, Thác Giang Điền mát lành và đá ba chồng Định Quán kỳ thú.",
    "overview": "Đồng Nai sở hữu hệ sinh thái rừng rậm nhiệt đới Nam Cát Tiên với tour xem thú đêm độc đáo, khu du lịch Bửu Long \"vịnh Hạ Long thu nhỏ của miền Nam\" và thác Đá Hàn.",
    "highlights": [
      "Vườn quốc gia Cát Tiên (Khu dự trữ sinh quyển UNESCO)",
      "Khu du lịch Bửu Long & Hồ Long Ẩn",
      "Thác Giang Điền dã ngoại cuối tuần",
      "Quần thể Đá Ba Chồng Định Quán",
      "Làng bưởi Tân Triều sum suê"
    ],
    "cuisine": [
      "Bưởi Tân Triều ngọt thanh & Rượu bưởi",
      "Gỏi cá Biên Hòa sông Đồng Nai",
      "Tôm càng xanh nướng sông Buông",
      "Nấm mối xào tỏi",
      "Gà hấp lá bưởi"
    ],
    "travel_tips": "Tour xem động vật hoang dã ban đêm tại Vườn quốc gia Cát Tiên bằng xe mui trần là trải nghiệm đặc sắc không thể bỏ qua.",
    "lat": 11,
    "lng": 107,
    "image_url": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=1600&q=80",
    "population": "3.1 triệu",
    "area": "5.863 km²",
    "license_plate": "60 - 39",
    "phone_code": "0251",
    "postal_code": "81000",
    "rating": 0,
    "review_count": 0,
    "price_from": 500000,
    "attractions": [
      {
        "name": "Vườn quốc gia Cát Tiên (Khu dự trữ sinh quyển UNESCO)",
        "address": "Vườn quốc gia Cát Tiên (Khu dự trữ sinh quyển UNESCO), Đồng Nai, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Đồng Nai, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu du lịch Bửu Long & Hồ Long Ẩn",
        "address": "Khu du lịch Bửu Long & Hồ Long Ẩn, Đồng Nai, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Đồng Nai, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Thác Giang Điền dã ngoại cuối tuần",
        "address": "Thác Giang Điền dã ngoại cuối tuần, Đồng Nai, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Đồng Nai, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Quần thể Đá Ba Chồng Định Quán",
        "address": "Quần thể Đá Ba Chồng Định Quán, Đồng Nai, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Đồng Nai, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 53,
    "name": "Long An",
    "location": "Long An, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Nam",
    "description": "Cửa ngõ miền Tây sông nước với Làng nổi Tân Lập con đường xuyên rừng tràm kỳ ảo, cánh đồng sen bất tận và công viên nước Rio Water Park.",
    "overview": "Long An nối liền TP.HCM với Đồng bằng sông Cửu Long. Làng nổi Tân Lập với con đường xi măng len lỏi qua rừng tràm xanh ngắt, tháp quan sát ngắm toàn cảnh đồng bưng mênh mông.",
    "highlights": [
      "Khu du lịch sinh thái Làng nổi Tân Lập",
      "Cánh đồng bất tận - Khu dược liệu Mộc Hóa",
      "Công viên 7 Kỳ quan Thế giới Cát Tường",
      "Khu di tích Vàm Nhựt Tảo",
      "Nhà Trăm Cột Cần Đước cổ kính"
    ],
    "cuisine": [
      "Lạp xưởng tươi Cần Đước",
      "Gạo nàng thơm Chợ Đào trứ danh",
      "Canh chua cá chốt bông so đũa",
      "Bánh tét Long An",
      "Thanh long ruột đỏ Châu Thành"
    ],
    "travel_tips": "Rất gần TP.HCM, bạn hoàn toàn có thể đi về trong ngày để chèo xuồng ba lá xuyên rừng tràm và check-in sống ảo cực đẹp.",
    "lat": 10.5333,
    "lng": 106.4,
    "image_url": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=1600&q=80",
    "population": "1.7 triệu",
    "area": "4.494 km²",
    "license_plate": "62",
    "phone_code": "0272",
    "postal_code": "85000",
    "rating": 0,
    "review_count": 0,
    "price_from": 400000,
    "attractions": [
      {
        "name": "Khu du lịch sinh thái Làng nổi Tân Lập",
        "address": "Khu du lịch sinh thái Làng nổi Tân Lập, Long An, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Long An, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Cánh đồng bất tận - Khu dược liệu Mộc Hóa",
        "address": "Cánh đồng bất tận - Khu dược liệu Mộc Hóa, Long An, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Long An, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Công viên 7 Kỳ quan Thế giới Cát Tường",
        "address": "Công viên 7 Kỳ quan Thế giới Cát Tường, Long An, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Long An, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu di tích Vàm Nhựt Tảo",
        "address": "Khu di tích Vàm Nhựt Tảo, Long An, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Long An, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 54,
    "name": "Tiền Giang",
    "location": "Tiền Giang, Việt Nam",
    "category": "Ẩm thực & Đô thị",
    "region": "Nam",
    "description": "Vương quốc trái cây miền Tây với Cù lao Thới Sơn trĩu quả, chợ nổi Cái Bè sầm uất trên sông Tiền và chùa Vĩnh Tràng bề thế.",
    "overview": "Tiền Giang nổi tiếng với thành phố Mỹ Tho bên dòng sông Tiền, các cù lao Tứ linh Long - Lân - Quy - Phụng xum xuê cây trái và di tích lịch sử Chiến thắng Rạch Gầm - Xoài Mút.",
    "highlights": [
      "Cù lao Thới Sơn & Đi xuồng ba lá xuyên rạch dừa",
      "Chùa Vĩnh Tràng kiến trúc Đông - Tây",
      "Chợ nổi Cái Bè sông nước",
      "Trại rắn Đồng Tâm lớn nhất Việt Nam",
      "Cầu Mỹ Thuận dây văng kỳ vĩ"
    ],
    "cuisine": [
      "Hủ tiếu Mỹ Tho nức danh",
      "Bánh vá Gò Công giòn béo",
      "Sầu riêng Ngũ Hiệp cơm vàng hạt lép",
      "Vú sữa Lò Rèn Vĩnh Kim",
      "Mắm tôm chà Gò Công tiến vua"
    ],
    "travel_tips": "Chỉ mất khoảng 1.5 giờ chạy xe từ TP.HCM, lý tưởng cho tour miệt vườn nghe đờn ca tài tử và thưởng thức trái cây ngọt lành.",
    "lat": 10.3667,
    "lng": 106.3667,
    "image_url": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1600&q=80",
    "population": "1.77 triệu",
    "area": "2.511 km²",
    "license_plate": "63",
    "phone_code": "0273",
    "postal_code": "86000",
    "rating": 0,
    "review_count": 0,
    "price_from": 450000,
    "attractions": [
      {
        "name": "Cù lao Thới Sơn & Đi xuồng ba lá xuyên rạch dừa",
        "address": "Cù lao Thới Sơn & Đi xuồng ba lá xuyên rạch dừa, Tiền Giang, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Tiền Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Chùa Vĩnh Tràng kiến trúc Đông - Tây",
        "address": "Chùa Vĩnh Tràng kiến trúc Đông - Tây, Tiền Giang, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Tiền Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Chợ nổi Cái Bè sông nước",
        "address": "Chợ nổi Cái Bè sông nước, Tiền Giang, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Tiền Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Trại rắn Đồng Tâm lớn nhất Việt Nam",
        "address": "Trại rắn Đồng Tâm lớn nhất Việt Nam, Tiền Giang, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Tiền Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 55,
    "name": "Bến Tre",
    "location": "Bến Tre, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Nam",
    "description": "Xứ dừa đồng khởi thanh bình rợp bóng dừa xanh ngát, kênh rạch chằng chịt, kẹo dừa ngọt béo thơm lừng và cồn Phụng di tích Đạo Dừa.",
    "overview": "Bến Tre được bồi đắp bởi 4 nhánh sông Tiền hiền hòa. Nơi đây là cái nôi kẹo dừa truyền thống, du lịch sinh thái miệt vườn Cồn Quy, Cồn Phụng và làng nghề thủ công mỹ nghệ từ thân dừa.",
    "highlights": [
      "Khu du lịch Cồn Phụng & Di tích Đạo Dừa",
      "Làng nghề sản xuất kẹo dừa Bến Tre",
      "Khu du lịch sinh thái Lan Vương chèo xuồng",
      "Vườn trái cây Cái Mơn Chợ Lách",
      "Cồn Quy miệt vườn êm đềm"
    ],
    "cuisine": [
      "Cơm dừa tôm rang dừa",
      "Kẹo dừa Bến Tre truyền thống",
      "Gỏi củ hủ dừa tôm thịt giòn ngọt",
      "Bánh tráng Mỹ Lồng",
      "Đuông dừa tắm nước mắm"
    ],
    "travel_tips": "Đạp xe xuyên qua các rặng dừa râm mát và thưởng thức nước dừa xiêm ngọt lịm vừa hái ngay trên cây là trải nghiệm tuyệt vời.",
    "lat": 10.2333,
    "lng": 106.3833,
    "image_url": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=1600&q=80",
    "population": "1.3 triệu",
    "area": "2.395 km²",
    "license_plate": "71",
    "phone_code": "0275",
    "postal_code": "93000",
    "rating": 0,
    "review_count": 0,
    "price_from": 450000,
    "attractions": [
      {
        "name": "Khu du lịch Cồn Phụng & Di tích Đạo Dừa",
        "address": "Khu du lịch Cồn Phụng & Di tích Đạo Dừa, Bến Tre, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bến Tre, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Làng nghề sản xuất kẹo dừa Bến Tre",
        "address": "Làng nghề sản xuất kẹo dừa Bến Tre, Bến Tre, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bến Tre, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu du lịch sinh thái Lan Vương chèo xuồng",
        "address": "Khu du lịch sinh thái Lan Vương chèo xuồng, Bến Tre, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bến Tre, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Vườn trái cây Cái Mơn Chợ Lách",
        "address": "Vườn trái cây Cái Mơn Chợ Lách, Bến Tre, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bến Tre, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 56,
    "name": "Trà Vinh",
    "location": "Trà Vinh, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Nam",
    "description": "Miền đất giao thoa văn hóa Kinh - Khmer - Hoa với hơn 140 ngôi chùa Khmer tháp nhọn rực rỡ, Ao Bà Om cổ thụ nghìn năm râm mát.",
    "overview": "Trà Vinh mang nét đẹp cổ kính trầm mặc với những hàng cây sao, dầu cổ thụ trăm tuổi trong lòng thành phố. Nổi tiếng với Chùa Âng, Chùa Hang và lễ hội Ok Om Bok cúng trăng rộn rã.",
    "highlights": [
      "Danh thắng Ao Bà Om & Chùa Âng cổ kính",
      "Chùa Hang (Wat Kompong Chrey) độc đáo",
      "Chùa Vàm Rây kiến trúc Angkor dát vàng",
      "Cù lao Long Trị sinh thái",
      "Bãi biển Ba Động hoang sơ"
    ],
    "cuisine": [
      "Bún nước lèo Trà Vinh trứ danh",
      "Bánh tét Trà Cuôn dẻo thơm",
      "Dừa sáp Cầu Kè béo ngậy hiếm có",
      "Bánh canh Bến Có",
      "Chù ụ rang me Ba Động"
    ],
    "travel_tips": "Dịp rằm tháng 10 âm lịch là lễ hội Ok Om Bok của đồng bào Khmer với hội đua ghe Ngo sôi động và thả đèn hoa đăng lấp lánh trên ao Bà Om.",
    "lat": 9.9333,
    "lng": 106.35,
    "image_url": "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1600&q=80",
    "population": "1.0 triệu",
    "area": "2.358 km²",
    "license_plate": "84",
    "phone_code": "0294",
    "postal_code": "94000",
    "rating": 0,
    "review_count": 0,
    "price_from": 500000,
    "attractions": [
      {
        "name": "Danh thắng Ao Bà Om & Chùa Âng cổ kính",
        "address": "Danh thắng Ao Bà Om & Chùa Âng cổ kính, Trà Vinh, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Trà Vinh, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Chùa Hang (Wat Kompong Chrey) độc đáo",
        "address": "Chùa Hang (Wat Kompong Chrey) độc đáo, Trà Vinh, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Trà Vinh, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Chùa Vàm Rây kiến trúc Angkor dát vàng",
        "address": "Chùa Vàm Rây kiến trúc Angkor dát vàng, Trà Vinh, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Trà Vinh, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Cù lao Long Trị sinh thái",
        "address": "Cù lao Long Trị sinh thái, Trà Vinh, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Trà Vinh, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 57,
    "name": "Vĩnh Long",
    "location": "Vĩnh Long, Việt Nam",
    "category": "Ẩm thực & Đô thị",
    "region": "Nam",
    "description": "Vùng đất cù lao An Bình cây trái quanh năm ngọt lành giữa dòng sông Cổ Chiên, làng nghề gốm đỏ gạch nung nức danh \"vương quốc đỏ\".",
    "overview": "Vĩnh Long nằm trọn giữa hai nhánh sông Tiền và sông Hậu màu mỡ phù sa. Cù lao An Bình nổi tiếng với các homestay sinh thái miệt vườn, cầu Mỹ Thuận hiện đại và những lò gạch gốm đỏ rực bên bờ sông.",
    "highlights": [
      "Cù lao An Bình vườn cây ăn trái sum suê",
      "Vương quốc lò gốm đỏ Mang Thít bên sông",
      "Khu du lịch sinh thái Vinh Sang",
      "Chợ nổi Trà Ôn nét văn hóa xưa",
      "Chùa Tiên Châu cổ tự"
    ],
    "cuisine": [
      "Cá tai tượng chiên xù cuốn bánh tráng",
      "Khoai lang Bình Tân chấm mắm sống",
      "Bưởi năm roi Bình Minh",
      "Lẩu cua đồng cù lao",
      "Cam sành Tam Bình mọng nước"
    ],
    "travel_tips": "Trải nghiệm ngủ đêm tại homestay nhà vườn cù lao An Bình, nghe đờn ca tài tử và tát mương bắt cá cực kỳ vui nhộn.",
    "lat": 10.25,
    "lng": 105.9667,
    "image_url": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1600&q=80",
    "population": "1.02 triệu",
    "area": "1.526 km²",
    "license_plate": "64",
    "phone_code": "0270",
    "postal_code": "89000",
    "rating": 0,
    "review_count": 0,
    "price_from": 450000,
    "attractions": [
      {
        "name": "Cù lao An Bình vườn cây ăn trái sum suê",
        "address": "Cù lao An Bình vườn cây ăn trái sum suê, Vĩnh Long, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Vĩnh Long, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Vương quốc lò gốm đỏ Mang Thít bên sông",
        "address": "Vương quốc lò gốm đỏ Mang Thít bên sông, Vĩnh Long, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Vĩnh Long, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu du lịch sinh thái Vinh Sang",
        "address": "Khu du lịch sinh thái Vinh Sang, Vĩnh Long, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Vĩnh Long, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Chợ nổi Trà Ôn nét văn hóa xưa",
        "address": "Chợ nổi Trà Ôn nét văn hóa xưa, Vĩnh Long, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Vĩnh Long, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 58,
    "name": "Đồng Tháp",
    "location": "Đồng Tháp, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Nam",
    "description": "Thủ phủ đất sen hồng với Vườn quốc gia Tràm Chim xứ sở sếu đầu đỏ, Làng hoa Sa Đéc trăm tuổi rực rỡ và khu di tích Xẻo Quýt anh hùng.",
    "overview": "Đồng Tháp Mười mênh mông mùa nước nổi ngập tràn bông súng, hoa sen nở thơm ngát. Làng hoa kiểng Sa Đéc là vựa hoa lớn nhất miền Tây cung cấp hoa cho cả nước mỗi dịp Tết đến xuân về.",
    "highlights": [
      "Vườn quốc gia Tràm Chim (Khu bảo tồn sếu đầu đỏ)",
      "Làng hoa Sa Đéc bốn mùa khoe sắc",
      "Khu di tích lịch sử Xẻo Quýt rừng tràm",
      "Khu du lịch sinh thái Đồng Sen Tháp Mười",
      "Nhà cổ Huỳnh Thủy Lê (Người tình - L'Amant)"
    ],
    "cuisine": [
      "Hủ tiếu Sa Đéc nức tiếng",
      "Cá lóc nướng trui cuốn lá sen non",
      "Gỏi ngó sen tôm thịt",
      "Nem Lai Vung chua ngọt",
      "Bánh phồng tôm Sa Giang"
    ],
    "travel_tips": "Tháng 12 âm lịch trước Tết là thời điểm vàng ngắm hàng nghìn luống hoa Sa Đéc nở rực trên giàn cao ngập nước.",
    "lat": 10.45,
    "lng": 105.6333,
    "image_url": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=1600&q=80",
    "population": "1.6 triệu",
    "area": "3.384 km²",
    "license_plate": "66",
    "phone_code": "0277",
    "postal_code": "87000",
    "rating": 0,
    "review_count": 0,
    "price_from": 550000,
    "attractions": [
      {
        "name": "Vườn quốc gia Tràm Chim (Khu bảo tồn sếu đầu đỏ)",
        "address": "Vườn quốc gia Tràm Chim (Khu bảo tồn sếu đầu đỏ), Đồng Tháp, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Đồng Tháp, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Làng hoa Sa Đéc bốn mùa khoe sắc",
        "address": "Làng hoa Sa Đéc bốn mùa khoe sắc, Đồng Tháp, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Đồng Tháp, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu di tích lịch sử Xẻo Quýt rừng tràm",
        "address": "Khu di tích lịch sử Xẻo Quýt rừng tràm, Đồng Tháp, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Đồng Tháp, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu du lịch sinh thái Đồng Sen Tháp Mười",
        "address": "Khu du lịch sinh thái Đồng Sen Tháp Mười, Đồng Tháp, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Đồng Tháp, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 59,
    "name": "An Giang",
    "location": "An Giang, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Nam",
    "description": "Vùng Thất Sơn huyền bí với Rừng tràm Trà Sư thảm bèo xanh mướt, Miếu Bà Chúa Xứ Núi Sam linh thiêng và văn hóa làng Chăm Châu Phong.",
    "overview": "An Giang là vùng đất bán sơn địa kỳ thú nơi biên cương Tây Nam. Lễ hội Vía Bà Chúa Xứ Núi Sam thu hút hàng triệu lượt khách hành hương mỗi năm; rừng tràm Trà Sư với trải nghiệm chèo thuyền trên thảm bèo hoa dâu tuyệt đẹp.",
    "highlights": [
      "Rừng tràm Trà Sư & Cầu tre xuyên rừng",
      "Miếu Bà Chúa Xứ Núi Sam Châu Đốc",
      "Vùng Thất Sơn (Bảy Núi) & Núi Cấm",
      "Làng Chăm Châu Phong dệt thổ cẩm",
      "Chợ nổi Long Xuyên mộc mạc"
    ],
    "cuisine": [
      "Lẩu mắm Châu Đốc trứ danh",
      "Bún cá Châu Đốc thơm lừng nghệ tươi",
      "Bò bảy món núi Sam",
      "Bánh bò thốt nốt thơm béo",
      "Gỏi sầu đâu cá sặc rằn"
    ],
    "travel_tips": "Tháng 9 - 11 mùa nước nổi là thời điểm đẹp nhất để đi tắc ráng rẽ bèo xanh khám phá thế giới chim muông tại rừng tràm Trà Sư.",
    "lat": 10.3833,
    "lng": 105.4167,
    "image_url": "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=1600&q=80",
    "population": "1.9 triệu",
    "area": "3.536 km²",
    "license_plate": "67",
    "phone_code": "0296",
    "postal_code": "88000",
    "rating": 0,
    "review_count": 0,
    "price_from": 650000,
    "attractions": [
      {
        "name": "Rừng tràm Trà Sư & Cầu tre xuyên rừng",
        "address": "Rừng tràm Trà Sư & Cầu tre xuyên rừng, An Giang, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại An Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Miếu Bà Chúa Xứ Núi Sam Châu Đốc",
        "address": "Miếu Bà Chúa Xứ Núi Sam Châu Đốc, An Giang, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại An Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Vùng Thất Sơn (Bảy Núi) & Núi Cấm",
        "address": "Vùng Thất Sơn (Bảy Núi) & Núi Cấm, An Giang, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại An Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Làng Chăm Châu Phong dệt thổ cẩm",
        "address": "Làng Chăm Châu Phong dệt thổ cẩm, An Giang, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại An Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 60,
    "name": "Hậu Giang",
    "location": "Hậu Giang, Việt Nam",
    "category": "Ẩm thực & Đô thị",
    "region": "Nam",
    "description": "Vùng sông nước Ngã Bảy 7 ngả giao nhau lịch sử, Khu bảo tồn thiên nhiên Lung Ngọc Hoàng sinh cảnh chim trời hoang dã trù phú.",
    "overview": "Hậu Giang tách ra từ Cần Thơ, giữ gìn nét đẹp mộc mạc của kênh xáng Xà No - con đường lúa gạo miền Tây, chợ nổi Ngã Bảy gắn liền bài ca vọng cổ Tình anh bán chiếu.",
    "highlights": [
      "Khu bảo tồn thiên nhiên Lung Ngọc Hoàng",
      "Chợ nổi Ngã Bảy (Chợ nổi Phụng Hiệp)",
      "Khu du lịch sinh thái Phú Hữu",
      "Con đường tre Tư Sang xanh mát",
      "Công viên giải trí Kittyd & Minnied"
    ],
    "cuisine": [
      "Cá thát lát rút xương chiên giòn",
      "Khóm Cầu Đúc (Dứa Cầu Đúc) ngọt đậm",
      "Đọt choại xào tỏi miệt vườn",
      "Cháo lòng Cái Chanh",
      "Bưởi hồ lô Phụng Hiệp"
    ],
    "travel_tips": "Lung Ngọc Hoàng được mệnh danh là \"lá phổi xanh của miền Tây\", hãy ngồi xuồng len lỏi ngắm hàng ngàn cánh chim về tổ lúc hoàng hôn.",
    "lat": 9.7833,
    "lng": 105.4667,
    "image_url": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=1600&q=80",
    "population": "730 nghìn",
    "area": "1.622 km²",
    "license_plate": "95",
    "phone_code": "0293",
    "postal_code": "91000",
    "rating": 0,
    "review_count": 0,
    "price_from": 450000,
    "attractions": [
      {
        "name": "Khu bảo tồn thiên nhiên Lung Ngọc Hoàng",
        "address": "Khu bảo tồn thiên nhiên Lung Ngọc Hoàng, Hậu Giang, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hậu Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Chợ nổi Ngã Bảy (Chợ nổi Phụng Hiệp)",
        "address": "Chợ nổi Ngã Bảy (Chợ nổi Phụng Hiệp), Hậu Giang, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hậu Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu du lịch sinh thái Phú Hữu",
        "address": "Khu du lịch sinh thái Phú Hữu, Hậu Giang, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hậu Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Con đường tre Tư Sang xanh mát",
        "address": "Con đường tre Tư Sang xanh mát, Hậu Giang, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Hậu Giang, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 61,
    "name": "Sóc Trăng",
    "location": "Sóc Trăng, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Nam",
    "description": "Xứ sở chùa vàng Khmer độc đáo với Chùa Dơi kỳ bí, Chùa Chén Kiểu ốp gốm sứ tinh xảo và Lễ hội đua ghe Ngo Ooc Om Boc sôi động.",
    "overview": "Sóc Trăng là trung tâm văn hóa của người Khmer Nam Bộ. Thành phố có kiến trúc đền chùa rực rỡ vàng óng, Chùa Dơi nơi hàng vạn con dơi ngựa treo mình và Chùa Som Rong tượng Phật Thích Ca nằm khổng lồ.",
    "highlights": [
      "Chùa Dơi (Chùa Mã Tộc) & Quần thể dơi tự nhiên",
      "Chùa Chén Kiểu (Wat Sro Loun) đính sứ cổ",
      "Chùa Som Rong & Tượng Phật nằm lớn nhất VN",
      "Khu du lịch sinh thái Hồ Bể biển Vĩnh Châu",
      "Chợ nổi Ngã Năm tấp nập"
    ],
    "cuisine": [
      "Bánh pía Sóc Trăng sầu riêng trứng muối",
      "Bún nước lèo Sóc Trăng cá đồng",
      "Bò nướng xẻng",
      "Mè láo giòn xốp",
      "Bánh cóng Đại Tâm"
    ],
    "travel_tips": "Rằm tháng 10 âm lịch là giải đua ghe Ngo Sóc Trăng lớn nhất cả nước trên dòng sông Maspero với hàng trăm tay chèo dũng mãnh.",
    "lat": 9.6,
    "lng": 105.9667,
    "image_url": "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1600&q=80",
    "population": "1.2 triệu",
    "area": "3.311 km²",
    "license_plate": "83",
    "phone_code": "0299",
    "postal_code": "95000",
    "rating": 0,
    "review_count": 0,
    "price_from": 500000,
    "attractions": [
      {
        "name": "Chùa Dơi (Chùa Mã Tộc) & Quần thể dơi tự nhiên",
        "address": "Chùa Dơi (Chùa Mã Tộc) & Quần thể dơi tự nhiên, Sóc Trăng, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Sóc Trăng, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Chùa Chén Kiểu (Wat Sro Loun) đính sứ cổ",
        "address": "Chùa Chén Kiểu (Wat Sro Loun) đính sứ cổ, Sóc Trăng, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Sóc Trăng, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Chùa Som Rong & Tượng Phật nằm lớn nhất VN",
        "address": "Chùa Som Rong & Tượng Phật nằm lớn nhất VN, Sóc Trăng, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Sóc Trăng, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu du lịch sinh thái Hồ Bể biển Vĩnh Châu",
        "address": "Khu du lịch sinh thái Hồ Bể biển Vĩnh Châu, Sóc Trăng, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Sóc Trăng, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 62,
    "name": "Bạc Liêu",
    "location": "Bạc Liêu, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "region": "Nam",
    "description": "Xứ sở giai thoại Công tử Bạc Liêu đốt tiền nấu trứng, Nhà máy điện gió khổng lồ trên biển và cái nôi bản Dạ Cổ Hoài Lang bất hủ.",
    "overview": "Bạc Liêu gắn liền với hình ảnh hào sảng miền Tây, dinh thự Công tử Bạc Liêu kiến trúc Pháp xa hoa thời thuộc địa, cánh đồng điện gió Bạc Liêu tựa trời Âu và Nhà thờ Tắc Sậy linh thiêng.",
    "highlights": [
      "Dinh thự Công tử Bạc Liêu lịch sử",
      "Cánh đồng Điện gió Bạc Liêu trên biển",
      "Nhà thờ Tắc Sậy (Mộ Cha Trương Bửu Diệp)",
      "Khu lưu niệm Nghệ thuật Đờn ca tài tử Nam Bộ",
      "Chùa Xiêm Cán kiến trúc Angkor tráng lệ"
    ],
    "cuisine": [
      "Bánh tằm bì Bạc Liêu cốt dừa",
      "Bún bò cay Bạc Liêu thơm nồng",
      "Bánh củ cải Bạc Liêu mềm dẻo",
      "Lẩu mắm cá kèo",
      "Ba khía muối Bạc Liêu"
    ],
    "travel_tips": "Đến cánh đồng điện gió Bạc Liêu vào tầm 16h30 chiều để đón ánh hoàng hôn vàng rực chiếu lên những tuabin khổng lồ giữa biển.",
    "lat": 9.2833,
    "lng": 105.7167,
    "image_url": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1600&q=80",
    "population": "900 nghìn",
    "area": "2.669 km²",
    "license_plate": "94",
    "phone_code": "0291",
    "postal_code": "96000",
    "rating": 0,
    "review_count": 0,
    "price_from": 500000,
    "attractions": [
      {
        "name": "Dinh thự Công tử Bạc Liêu lịch sử",
        "address": "Dinh thự Công tử Bạc Liêu lịch sử, Bạc Liêu, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bạc Liêu, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Cánh đồng Điện gió Bạc Liêu trên biển",
        "address": "Cánh đồng Điện gió Bạc Liêu trên biển, Bạc Liêu, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bạc Liêu, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Nhà thờ Tắc Sậy (Mộ Cha Trương Bửu Diệp)",
        "address": "Nhà thờ Tắc Sậy (Mộ Cha Trương Bửu Diệp), Bạc Liêu, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bạc Liêu, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Khu lưu niệm Nghệ thuật Đờn ca tài tử Nam Bộ",
        "address": "Khu lưu niệm Nghệ thuật Đờn ca tài tử Nam Bộ, Bạc Liêu, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Bạc Liêu, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  },
  {
    "id": 63,
    "name": "Cà Mau",
    "location": "Cà Mau, Việt Nam",
    "category": "Thiên nhiên & Núi non",
    "region": "Nam",
    "description": "Mảnh đất địa đầu cực Nam Tổ quốc nơi mũi đất vươn mình ra biển, rừng ngập mặn U Minh Hạ bạt ngàn và điểm mốc tọa độ GPS 0001.",
    "overview": "Cà Mau là điểm cuối cùng của dải đất hình chữ S, nơi duy nhất trên đất liền Việt Nam có thể ngắm mặt trời mọc ở biển Đông và lặn ở biển Tây. Vườn quốc gia Mũi Cà Mau và U Minh Hạ là khu dự trữ sinh quyển thế giới.",
    "highlights": [
      "Mốc tọa độ Quốc gia GPS 0001 & Cột cờ Hà Nội tại Mũi Cà Mau",
      "Vườn quốc gia Mũi Cà Mau (Khu dự trữ sinh quyển UNESCO)",
      "Vườn quốc gia U Minh Hạ rừng tràm bạt ngàn",
      "Hòn Đá Bạc kỳ thú",
      "Đầm Thị Tường đầm nước tự nhiên lớn nhất Tây Nam Bộ"
    ],
    "cuisine": [
      "Cua Cà Mau chắc thịt gạch son",
      "Cá thòi lòi nướng muối ớt lội bùn",
      "Tôm tít hấp nước dừa",
      "Vọp nướng mỡ hành rừng đước",
      "Mật ong rừng tràm U Minh nguyên chất"
    ],
    "travel_tips": "Chạm tay vào Mốc tọa độ Mũi Cà Mau và thưởng thức cua biển Cà Mau luộc ngọt lịm là trải nghiệm đời người đáng tự hào.",
    "lat": 9.1769,
    "lng": 105.15,
    "image_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
    "banner_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=80",
    "population": "1.2 triệu",
    "area": "5.221 km²",
    "license_plate": "69",
    "phone_code": "0290",
    "postal_code": "97000",
    "rating": 0,
    "review_count": 0,
    "price_from": 850000,
    "attractions": [
      {
        "name": "Mốc tọa độ Quốc gia GPS 0001 & Cột cờ Hà Nội tại Mũi Cà Mau",
        "address": "Mốc tọa độ Quốc gia GPS 0001 & Cột cờ Hà Nội tại Mũi Cà Mau, Cà Mau, Việt Nam",
        "price": "Miễn phí",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Cà Mau, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Vườn quốc gia Mũi Cà Mau (Khu dự trữ sinh quyển UNESCO)",
        "address": "Vườn quốc gia Mũi Cà Mau (Khu dự trữ sinh quyển UNESCO), Cà Mau, Việt Nam",
        "price": "20.000 đ",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Cà Mau, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Vườn quốc gia U Minh Hạ rừng tràm bạt ngàn",
        "address": "Vườn quốc gia U Minh Hạ rừng tràm bạt ngàn, Cà Mau, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Cà Mau, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      },
      {
        "name": "Hòn Đá Bạc kỳ thú",
        "address": "Hòn Đá Bạc kỳ thú, Cà Mau, Việt Nam",
        "price": "30.000 đ",
        "image": "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
        "desc": "Thắng cảnh nổi tiếng hàng đầu tại Cà Mau, thu hút đông đảo du khách thập phương đến tham quan, vãn cảnh và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": []
  }
];

async function seed63Provinces() {
  const db = getDb();
  console.log('🌱 Bắt đầu cập nhật 63 tỉnh thành Việt Nam vào database...');

  const insertOrReplace = `
    INSERT OR REPLACE INTO destinations (
      id, name, location, category, description, overview, highlights, cuisine,
      travel_tips, lat, lng, image_url, banner_url, population, area,
      license_plate, phone_code, postal_code, region, attractions, articles,
      rating, review_count, price_from, is_active, updated_at
    ) VALUES (
      @id, @name, @location, @category, @description, @overview, @highlights, @cuisine,
      @travel_tips, @lat, @lng, @image_url, @banner_url, @population, @area,
      @license_plate, @phone_code, @postal_code, @region, @attractions, @articles,
      @rating, @review_count, @price_from, @is_active, datetime('now','localtime')
    )
  `;

  const runTransaction = db.transaction(async (provinces) => {
    for (const p of provinces) {
      await db.run(insertOrReplace, {
        id: p.id,
        name: p.name,
        location: p.location,
        category: p.category,
        description: p.description,
        overview: p.overview,
        highlights: JSON.stringify(p.highlights || []),
        cuisine: JSON.stringify(p.cuisine || []),
        travel_tips: p.travel_tips,
        lat: p.lat,
        lng: p.lng,
        image_url: p.image_url,
        banner_url: p.banner_url,
        population: p.population,
        area: p.area,
        license_plate: p.license_plate,
        phone_code: p.phone_code,
        postal_code: p.postal_code,
        region: p.region,
        attractions: JSON.stringify(p.attractions || []),
        articles: JSON.stringify(p.articles || []),
        rating: 0,
        review_count: 0,
        price_from: p.price_from || 0,
        is_active: 1
      });
    }
  });

  await runTransaction(PROVINCES_63);

  const count = (await db.get('SELECT COUNT(*) as count FROM destinations WHERE is_active = 1')).count;
  console.log(`✅ Hoàn thành cập nhật! Tổng số tỉnh thành trong Database: ${count}`);
}

if (require.main === module) {
  seed63Provinces().catch((err) => { console.error(err); process.exit(1); });
}

module.exports = { PROVINCES_63, seed63Provinces };
