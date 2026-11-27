'use strict';

const { getDb } = require('./db');

function seedCandidatePlaces() {
  const db = getDb();

  // Create table if not exists
  db.exec(`
    CREATE TABLE IF NOT EXISTS candidate_places (
      place_id         TEXT PRIMARY KEY,
      name             TEXT NOT NULL,
      destination_id   INTEGER REFERENCES destinations(id) ON DELETE SET NULL,
      destination_name TEXT NOT NULL,
      category         TEXT NOT NULL,
      lat              REAL NOT NULL,
      lng              REAL NOT NULL,
      address          TEXT,
      avg_cost_vnd     INTEGER NOT NULL DEFAULT 0,
      avg_duration_min INTEGER NOT NULL DEFAULT 90,
      opening_hours    TEXT DEFAULT '07:00 - 22:00',
      best_time        TEXT DEFAULT 'Cả ngày',
      tags             TEXT DEFAULT '[]',
      rating           REAL NOT NULL DEFAULT 4.5,
      image_url        TEXT,
      description      TEXT,
      is_active        INTEGER NOT NULL DEFAULT 1,
      created_at       TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      updated_at       TEXT NOT NULL DEFAULT (datetime('now','localtime'))
    );

    CREATE INDEX IF NOT EXISTS idx_candidate_places_dest ON candidate_places(destination_id);
    CREATE INDEX IF NOT EXISTS idx_candidate_places_cat ON candidate_places(category);
    CREATE INDEX IF NOT EXISTS idx_candidate_places_name ON candidate_places(name);
  `);

  console.log('✅ Bảng candidate_places đã sẵn sàng.');

  // Known detailed coordinates and metadata for famous places
  const FAMOUS_PLACES = [
    // Đà Nẵng
    {
      place_id: 'poi:danang:cau-rong',
      name: 'Cầu Rồng',
      destination_name: 'Đà Nẵng',
      category: 'tham_quan',
      lat: 16.061111,
      lng: 108.226667,
      address: 'Đường Nguyễn Văn Linh, P. Phước Ninh, Q. Hải Châu, Đà Nẵng',
      avg_cost_vnd: 0,
      avg_duration_min: 60,
      opening_hours: 'Mở cả ngày (Phun lửa 21:00 Thứ 7 & CN)',
      best_time: 'Buổi tối',
      tags: ['biểu tượng', 'chụp ảnh', 'buổi tối', 'miễn phí'],
      rating: 4.8,
      image_url: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80',
      description: 'Cây cầu biểu tượng bắc qua sông Hàn với kiến trúc rồng thép phun lửa và nước vào cuối tuần.'
    },
    {
      place_id: 'poi:danang:ban-dao-son-tra',
      name: 'Bán đảo Sơn Trà',
      destination_name: 'Đà Nẵng',
      category: 'tham_quan',
      lat: 16.1189,
      lng: 108.2778,
      address: 'Bán đảo Sơn Trà, Thọ Quang, Sơn Trà, Đà Nẵng',
      avg_cost_vnd: 0,
      avg_duration_min: 150,
      opening_hours: '06:00 - 18:00',
      best_time: 'Sáng sớm hoặc chiều muộn',
      tags: ['thiên nhiên', 'chụp ảnh', 'view biển', 'vooc chà vá'],
      rating: 4.8,
      image_url: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80',
      description: 'Lá phổi xanh của Đà Nẵng với hệ sinh thái phong phú, đường ven biển ngắm toàn cảnh vịnh.'
    },
    {
      place_id: 'poi:danang:cay-da-dai-thu',
      name: 'Cây đa đại thụ',
      destination_name: 'Đà Nẵng',
      category: 'tham_quan',
      lat: 16.1386,
      lng: 108.3183,
      address: 'Rừng bán đảo Sơn Trà, Thọ Quang, Sơn Trà, Đà Nẵng',
      avg_cost_vnd: 0,
      avg_duration_min: 60,
      opening_hours: '06:00 - 17:30',
      best_time: 'Buổi sáng',
      tags: ['thiên nhiên', 'cổ thụ', 'khám phá', 'chụp ảnh'],
      rating: 4.6,
      image_url: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=700&q=80',
      description: 'Chiêm ngưỡng cây đa đại thụ ngàn năm tuổi cổ thụ hùng vĩ giữa rừng nguyên sinh Sơn Trà.'
    },
    {
      place_id: 'poi:danang:chua-linh-ung-son-tra',
      name: 'Chùa Linh Ứng Bãi Bụt',
      destination_name: 'Đà Nẵng',
      category: 'tham_quan',
      lat: 16.1003,
      lng: 108.2764,
      address: 'Bãi Bụt, Bán đảo Sơn Trà, Thọ Quang, Sơn Trà, Đà Nẵng',
      avg_cost_vnd: 0,
      avg_duration_min: 90,
      opening_hours: '06:30 - 18:30',
      best_time: 'Buổi sáng',
      tags: ['tâm linh', 'tượng phật', 'view biển', 'thanh tịnh'],
      rating: 4.9,
      image_url: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80',
      description: 'Ngôi chùa linh thiêng với tượng Phật Quan Thế Âm cao 67m nhìn ra biển Đông.'
    },
    {
      place_id: 'poi:danang:bai-bien-my-khe',
      name: 'Bãi biển Mỹ Khê',
      destination_name: 'Đà Nẵng',
      category: 'tham_quan',
      lat: 16.0592,
      lng: 108.2464,
      address: 'Đường Võ Nguyên Giáp, P. Phước Mỹ, Q. Sơn Trà, Đà Nẵng',
      avg_cost_vnd: 50000,
      avg_duration_min: 120,
      opening_hours: 'Mở cả ngày',
      best_time: 'Sáng sớm hoặc chiều mát',
      tags: ['tắm biển', 'bãi biển', 'hoàng hôn', 'hải sản'],
      rating: 4.8,
      image_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80',
      description: 'Một trong những bãi biển quyến rũ nhất hành tinh với bờ cát trắng mịn và sóng êm đềm.'
    },
    {
      place_id: 'poi:danang:ba-na-hills',
      name: 'Sun World Bà Nà Hills',
      destination_name: 'Đà Nẵng',
      category: 'vui_choi',
      lat: 15.9988,
      lng: 107.9961,
      address: 'Thôn An Sơn, Xã Hòa Ninh, Huyện Hòa Vang, Đà Nẵng',
      avg_cost_vnd: 900000,
      avg_duration_min: 300,
      opening_hours: '07:30 - 21:00',
      best_time: 'Cả ngày',
      tags: ['cầu vàng', 'cáp treo', 'làng pháp', 'vui chơi giải trí'],
      rating: 4.9,
      image_url: 'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=700&q=80',
      description: 'Khu du lịch trên đỉnh núi Chúa nổi tiếng với Cầu Vàng, Làng Pháp và khí hậu 4 mùa trong ngày.'
    },
    {
      place_id: 'poi:danang:cho-dem-son-tra',
      name: 'Chợ đêm Sơn Trà',
      destination_name: 'Đà Nẵng',
      category: 'an_uong',
      lat: 16.0617,
      lng: 108.2315,
      address: 'Đoạn đường Lý Nam Đế giao Mai Hắc Đế, An Hải Tây, Sơn Trà, Đà Nẵng',
      avg_cost_vnd: 150000,
      avg_duration_min: 90,
      opening_hours: '17:30 - 23:30',
      best_time: 'Buổi tối',
      tags: ['chợ đêm', 'ẩm thực', 'hải sản', 'mua sắm'],
      rating: 4.5,
      image_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=700&q=80',
      description: 'Khu chợ đêm sầm uất ngay gần Cầu Rồng với hàng trăm gian hàng ẩm thực đường phố và quà lưu niệm.'
    },
    {
      place_id: 'poi:danang:sevva-sky-lounge',
      name: 'Sevva Sky Lounge',
      destination_name: 'Đà Nẵng',
      category: 'ca_phe',
      lat: 16.0691,
      lng: 108.2238,
      address: 'Tầng cao khách sạn New Orient, 20 Đống Đa, Thuận Phước, Hải Châu, Đà Nẵng',
      avg_cost_vnd: 180000,
      avg_duration_min: 90,
      opening_hours: '17:00 - 00:30',
      best_time: 'Buổi tối',
      tags: ['sky lounge', 'ngắm thành phố', 'cocktail', 'lãng mạn'],
      rating: 4.6,
      image_url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=700&q=80',
      description: 'Lounge ngắm toàn cảnh thành phố Đà Nẵng và sông Hàn lung linh về đêm.'
    },
    {
      place_id: 'poi:danang:quan-mi-quang-ba-mua',
      name: 'Mì Quảng Bà Mua',
      destination_name: 'Đà Nẵng',
      category: 'an_uong',
      lat: 16.0655,
      lng: 108.2195,
      address: '19-21 Trần Bình Trọng, Hải Châu, Đà Nẵng',
      avg_cost_vnd: 50000,
      avg_duration_min: 45,
      opening_hours: '06:30 - 21:30',
      best_time: 'Buổi sáng hoặc trưa',
      tags: ['đặc sản', 'mì quảng', 'bình dân', 'ngon'],
      rating: 4.7,
      image_url: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=700&q=80',
      description: 'Thương hiệu mì Quảng trứ danh Đà Nẵng với nước lèo đậm đà, sợi mì vàng dẻo và bánh tráng mè giòn rụm.'
    },

    // Bình Thuận / Phan Thiết / Mũi Né (như ảnh 8 của người dùng)
    {
      place_id: 'poi:binhthuan:doi-cat-bay-mui-ne',
      name: 'Đồi cát bay – Mũi Né',
      destination_name: 'Bình Thuận',
      category: 'tham_quan',
      lat: 10.9416,
      lng: 108.2917,
      address: 'Đường Võ Nguyên Giáp, Mũi Né, Tp. Phan Thiết, Bình Thuận',
      avg_cost_vnd: 100000,
      avg_duration_min: 90,
      opening_hours: '05:00 - 18:30',
      best_time: 'Sáng sớm hoặc chiều hoàng hôn',
      tags: ['đồi cát', 'trượt cát', 'chụp ảnh', 'hoàng hôn'],
      rating: 4.7,
      image_url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=700&q=80',
      description: 'Đồi cát đỏ trải dài với hình dáng thay đổi theo từng cơn gió, điểm trượt cát và ngắm bình minh/hoàng hôn tuyệt đẹp.'
    },
    {
      place_id: 'poi:binhthuan:lang-chai-mui-ne',
      name: 'Làng chài Mũi Né',
      destination_name: 'Bình Thuận',
      category: 'tham_quan',
      lat: 10.9385,
      lng: 108.2750,
      address: 'Đường Huỳnh Thúc Kháng, Mũi Né, Phan Thiết, Bình Thuận',
      avg_cost_vnd: 50000,
      avg_duration_min: 60,
      opening_hours: '05:00 - 19:00',
      best_time: 'Sáng sớm (06:00 - 08:00)',
      tags: ['làng chài', 'thuyền thúng', 'hải sản tươi', 'chụp ảnh'],
      rating: 4.6,
      image_url: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=700&q=80',
      description: 'Khung cảnh thuyền thúng tấp nập cập bến với hải sản tươi sống và nét sinh hoạt mộc mạc của ngư dân.'
    },

    // Hà Nội
    {
      place_id: 'poi:hanoi:ho-hoan-kiem',
      name: 'Hồ Hoàn Kiếm & Đền Ngọc Sơn',
      destination_name: 'Hà Nội',
      category: 'tham_quan',
      lat: 21.0285,
      lng: 105.8542,
      address: 'Đinh Tiên Hoàng, Hàng Trống, Hoàn Kiếm, Hà Nội',
      avg_cost_vnd: 30000,
      avg_duration_min: 90,
      opening_hours: '07:00 - 18:00 (Hồ mở 24/7)',
      best_time: 'Sáng sớm hoặc chiều tối',
      tags: ['trái tim thủ đô', 'cầu thê húc', 'lịch sử', 'đi dạo'],
      rating: 4.9,
      image_url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700&q=80',
      description: 'Biểu tượng lịch sử nghìn năm của Thăng Long - Hà Nội với cầu Thê Húc đỏ son và tháp Rùa cổ kính.'
    },
    {
      place_id: 'poi:hanoi:pho-co-ha-noi',
      name: 'Phố Cổ Hà Nội',
      destination_name: 'Hà Nội',
      category: 'tham_quan',
      lat: 21.0340,
      lng: 105.8500,
      address: 'Quận Hoàn Kiếm, Hà Nội',
      avg_cost_vnd: 100000,
      avg_duration_min: 120,
      opening_hours: 'Mở cả ngày',
      best_time: 'Chiều tối',
      tags: ['36 phố phường', 'ẩm thực', 'kiến trúc pháp', 'mua sắm'],
      rating: 4.8,
      image_url: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80',
      description: 'Khu 36 phố phường lưu giữ nét kiến trúc cổ, nhịp sống buôn bán truyền thống và thiên đường ẩm thực đường phố.'
    },
    {
      place_id: 'poi:hanoi:pho-bat-dan',
      name: 'Phở Gia Truyền Bát Đàn',
      destination_name: 'Hà Nội',
      category: 'an_uong',
      lat: 21.0331,
      lng: 105.8475,
      address: '49 Bát Đàn, Cửa Đông, Hoàn Kiếm, Hà Nội',
      avg_cost_vnd: 60000,
      avg_duration_min: 40,
      opening_hours: '06:00 - 10:00 & 18:00 - 20:30',
      best_time: 'Buổi sáng',
      tags: ['phở truyền thống', 'ẩm thực', 'đặc sản', 'nổi tiếng'],
      rating: 4.6,
      image_url: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=700&q=80',
      description: 'Quán phở bò gia truyền nức tiếng với nước dùng trong veo, ngọt thanh từ xương hầm và thịt bò tươi thái mỏng.'
    },
    {
      place_id: 'poi:hanoi:ca-phe-giang',
      name: 'Cà phê Giảng (Cà phê trứng)',
      destination_name: 'Hà Nội',
      category: 'ca_phe',
      lat: 21.0354,
      lng: 105.8532,
      address: '39 Nguyễn Hữu Huân, Lý Thái Tổ, Hoàn Kiếm, Hà Nội',
      avg_cost_vnd: 45000,
      avg_duration_min: 60,
      opening_hours: '07:00 - 22:30',
      best_time: 'Buổi sáng hoặc chiều',
      tags: ['cà phê trứng', 'ngon', 'truyền thống', 'check-in'],
      rating: 4.8,
      image_url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=700&q=80',
      description: 'Nơi khai sinh món cà phê trứng trứ danh Hà Nội với lớp bọt trứng béo ngậy thơm nức.'
    },

    // Lâm Đồng / Đà Lạt
    {
      place_id: 'poi:dalat:ho-xuan-huong',
      name: 'Hồ Xuân Hương',
      destination_name: 'Lâm Đồng',
      category: 'tham_quan',
      lat: 11.9404,
      lng: 108.4583,
      address: 'Phường 1, Thành phố Đà Lạt, Lâm Đồng',
      avg_cost_vnd: 0,
      avg_duration_min: 60,
      opening_hours: 'Mở cả ngày',
      best_time: 'Sáng sớm hoặc chiều mát',
      tags: ['hồ nước', 'đạp vịt', 'dạo bộ', 'lãng mạn'],
      rating: 4.8,
      image_url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80',
      description: 'Viên ngọc bích giữa lòng Đà Lạt, điểm ngắm bình minh và dạo bộ đạp xe lý tưởng.'
    },
    {
      place_id: 'poi:dalat:dinh-langbiang',
      name: 'Đỉnh Langbiang',
      destination_name: 'Lâm Đồng',
      category: 'tham_quan',
      lat: 12.0441,
      lng: 108.4385,
      address: 'Thị trấn Lạc Dương, Huyện Lạc Dương, Lâm Đồng',
      avg_cost_vnd: 150000,
      avg_duration_min: 180,
      opening_hours: '07:00 - 17:00',
      best_time: 'Buổi sáng',
      tags: ['nóc nhà đà lạt', 'xe jeep', 'săn mây', 'view thung lũng'],
      rating: 4.8,
      image_url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80',
      description: 'Nóc nhà của Đà Lạt với câu chuyện tình chàng K’lang và nàng H’biang, trải nghiệm xe Jeep lên đỉnh Radar ngắm trọn thung lũng.'
    },
    {
      place_id: 'poi:dalat:thac-datanla',
      name: 'Khu du lịch Thác Datanla',
      destination_name: 'Lâm Đồng',
      category: 'vui_choi',
      lat: 11.9022,
      lng: 108.4489,
      address: 'Quốc lộ 20 Đèo Prenn, Phường 3, Đà Lạt, Lâm Đồng',
      avg_cost_vnd: 250000,
      avg_duration_min: 120,
      opening_hours: '07:30 - 17:00',
      best_time: 'Buổi sáng',
      tags: ['máng trượt alpine', 'đu dây zipline', 'thác nước', 'mạo hiểm'],
      rating: 4.7,
      image_url: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=700&q=80',
      description: 'Trải nghiệm hệ thống máng trượt uốn lượn xuyên rừng thông dài nhất Đông Nam Á và các trò chơi mạo hiểm.'
    },
    {
      place_id: 'poi:dalat:cho-dem-da-lat',
      name: 'Chợ Đêm Đà Lạt (Chợ Âm Phủ)',
      destination_name: 'Lâm Đồng',
      category: 'an_uong',
      lat: 11.9423,
      lng: 108.4373,
      address: 'Đường Nguyễn Thị Minh Khai, Phường 1, Đà Lạt, Lâm Đồng',
      avg_cost_vnd: 100000,
      avg_duration_min: 120,
      opening_hours: '17:30 - 23:30',
      best_time: 'Buổi tối',
      tags: ['bánh tráng nướng', 'sữa đậu nành', 'chợ đêm', 'quà lưu niệm'],
      rating: 4.7,
      image_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=700&q=80',
      description: 'Thiên đường quà vặt giữa không khí se lạnh: bánh tráng nướng giòn rụm, sữa đậu nành nóng và dâu tây tươi.'
    },

    // TP. Hồ Chí Minh
    {
      place_id: 'poi:tphcm:dinh-doc-lap',
      name: 'Dinh Độc Lập',
      destination_name: 'Hồ Chí Minh',
      category: 'tham_quan',
      lat: 10.7770,
      lng: 106.6953,
      address: '135 Nam Kỳ Khởi Nghĩa, P. Bến Thành, Quận 1, TP. Hồ Chí Minh',
      avg_cost_vnd: 65000,
      avg_duration_min: 90,
      opening_hours: '08:00 - 16:30',
      best_time: 'Buổi sáng',
      tags: ['di tích lịch sử', 'kiến trúc', 'quận 1', 'check-in'],
      rating: 4.8,
      image_url: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80',
      description: 'Di tích quốc gia đặc biệt chứng kiến thời khắc lịch sử thống nhất đất nước trưa ngày 30/4/1975.'
    },
    {
      place_id: 'poi:tphcm:nha-tho-duc-ba',
      name: 'Nhà thờ Đức Bà Sài Gòn',
      destination_name: 'Hồ Chí Minh',
      category: 'tham_quan',
      lat: 10.7798,
      lng: 106.6990,
      address: 'Số 1 Công xã Paris, P. Bến Nghé, Quận 1, TP. Hồ Chí Minh',
      avg_cost_vnd: 0,
      avg_duration_min: 45,
      opening_hours: 'Mở cả ngày ngắm ngoại cảnh',
      best_time: 'Sáng sớm hoặc chiều',
      tags: ['kiến trúc pháp', 'biểu tượng sài gòn', 'chụp ảnh'],
      rating: 4.8,
      image_url: 'https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?w=700&q=80',
      description: 'Tuyệt tác kiến trúc Gothic giữa lòng Sài Gòn với toàn bộ gạch xây nhập khẩu trực tiếp từ Marseille.'
    },
    {
      place_id: 'poi:tphcm:pho-di-bo-nguyen-hue',
      name: 'Phố đi bộ Nguyễn Huệ',
      destination_name: 'Hồ Chí Minh',
      category: 'tham_quan',
      lat: 10.7735,
      lng: 106.7038,
      address: 'Đường Nguyễn Huệ, P. Bến Nghé, Quận 1, TP. Hồ Chí Minh',
      avg_cost_vnd: 50000,
      avg_duration_min: 90,
      opening_hours: 'Mở cả ngày (Nhộn nhịp từ 18:00)',
      best_time: 'Buổi tối',
      tags: ['phố đi bộ', 'nhộn nhịp', 'trà sữa', 'biểu diễn nghệ thuật'],
      rating: 4.7,
      image_url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700&q=80',
      description: 'Trục đường đi bộ hiện đại sầm uất bậc nhất thành phố, nơi giao lưu văn hóa và biểu diễn nghệ thuật đường phố.'
    }
  ];

  // Insert famous places first
  const insertStmt = db.prepare(`
    INSERT INTO candidate_places (
      place_id, name, destination_id, destination_name, category,
      lat, lng, address, avg_cost_vnd, avg_duration_min,
      opening_hours, best_time, tags, rating, image_url, description
    ) VALUES (
      @place_id, @name, @destination_id, @destination_name, @category,
      @lat, @lng, @address, @avg_cost_vnd, @avg_duration_min,
      @opening_hours, @best_time, @tags, @rating, @image_url, @description
    )
    ON CONFLICT(place_id) DO UPDATE SET
      name = excluded.name,
      destination_id = excluded.destination_id,
      destination_name = excluded.destination_name,
      category = excluded.category,
      lat = excluded.lat,
      lng = excluded.lng,
      address = excluded.address,
      avg_cost_vnd = excluded.avg_cost_vnd,
      avg_duration_min = excluded.avg_duration_min,
      opening_hours = excluded.opening_hours,
      best_time = excluded.best_time,
      tags = excluded.tags,
      rating = excluded.rating,
      image_url = excluded.image_url,
      description = excluded.description,
      updated_at = datetime('now','localtime')
  `);

  const destRows = db.prepare('SELECT id, name, location, lat, lng, attractions, cuisine FROM destinations').all();
  const destMap = new Map(destRows.map(d => [d.name.toLowerCase().trim(), d]));

  db.transaction(() => {
    // 1. Insert famous places
    for (const p of FAMOUS_PLACES) {
      const matchedDest = destMap.get(p.destination_name.toLowerCase().trim());
      insertStmt.run({
        ...p,
        destination_id: matchedDest ? matchedDest.id : null,
        tags: JSON.stringify(p.tags)
      });
    }

    // 2. Insert attractions & cuisines from 34 provinces
    for (const dest of destRows) {
      const atts = JSON.parse(dest.attractions || '[]');
      const cuis = JSON.parse(dest.cuisine || '[]');

      // Attractions
      atts.forEach((att, idx) => {
        const name = typeof att === 'string' ? att.trim() : att.name?.trim();
        if (!name || /tour/i.test(name)) return;
        const place_id = `poi:${dest.id}:att:${idx}`;
        const lat = att.lat ?? att.latitude ?? (dest.lat ? dest.lat + (Math.sin(idx * 1.7) * 0.035) : 16.0);
        const lng = att.lng ?? att.longitude ?? (dest.lng ? dest.lng + (Math.cos(idx * 1.7) * 0.035) : 108.0);
        
        insertStmt.run({
          place_id,
          name,
          destination_id: dest.id,
          destination_name: dest.name,
          category: 'tham_quan',
          lat: Number(lat.toFixed(6)),
          lng: Number(lng.toFixed(6)),
          address: att.address || `${name}, ${dest.location || dest.name}`,
          avg_cost_vnd: att.price && /\d+/.test(att.price) ? parseInt(att.price.replace(/\D/g, ''), 10) : 0,
          avg_duration_min: 90,
          opening_hours: '07:30 - 18:00',
          best_time: idx % 2 === 0 ? 'Buổi sáng' : 'Buổi chiều',
          tags: JSON.stringify(['tham quan', 'văn hóa', 'cảnh đẹp', dest.name.toLowerCase()]),
          rating: Number((4.3 + (idx % 6) * 0.1).toFixed(1)),
          image_url: att.image || dest.image_url || 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80',
          description: att.desc || `Khám phá danh thắng ${name} nổi tiếng tại ${dest.name}.`
        });
      });

      // Cuisines / Restaurants
      cuis.forEach((cui, idx) => {
        const name = typeof cui === 'string' ? cui.trim() : cui.name?.trim();
        if (!name) return;
        const place_id = `poi:${dest.id}:cui:${idx}`;
        const lat = dest.lat ? dest.lat + (Math.cos(idx * 2.1) * 0.02) : 16.0;
        const lng = dest.lng ? dest.lng + (Math.sin(idx * 2.1) * 0.02) : 108.0;

        insertStmt.run({
          place_id,
          name: `Thưởng thức ${name}`,
          destination_id: dest.id,
          destination_name: dest.name,
          category: 'an_uong',
          lat: Number(lat.toFixed(6)),
          lng: Number(lng.toFixed(6)),
          address: `Khu ẩm thực ${dest.name}, ${dest.location || dest.name}`,
          avg_cost_vnd: 50000 + (idx * 20000),
          avg_duration_min: 60,
          opening_hours: '06:30 - 22:00',
          best_time: idx % 3 === 0 ? 'Buổi sáng' : idx % 3 === 1 ? 'Buổi trưa' : 'Buổi tối',
          tags: JSON.stringify(['ẩm thực', 'đặc sản', 'ăn uống', dest.name.toLowerCase()]),
          rating: Number((4.5 + (idx % 4) * 0.1).toFixed(1)),
          image_url: cui.image || dest.image_url || 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=700&q=80',
          description: cui.desc || `Thưởng thức hương vị ẩm thực đặc sản ${name} truyền thống.`
        });
      });
    }
  })();

  const total = db.prepare('SELECT count(*) as count FROM candidate_places').get().count;
  console.log(`✅ Đã nạp thành công ${total} địa điểm vào candidate_places.`);
}

if (require.main === module) {
  seedCandidatePlaces();
}

module.exports = { seedCandidatePlaces };
