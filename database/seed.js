'use strict';
/**
 * AI TravelMate - Database Seed (Dữ liệu mẫu)
 * Chạy: node database/seed.js
 */

const { connect, initSchema, getDb } = require('./db');
const bcrypt = require('bcryptjs');

// ============================================================
// DỮ LIỆU MẪU
// ============================================================

const SAMPLE_USERS = [
  {
    name: 'Nguyễn Minh',
    email: 'demo@travelmate.vn',
    password: 'demo123',
    avatar: 'N',
    bio: 'Yêu thích du lịch tự túc, khám phá thiên nhiên và trải nghiệm ẩm thực bản địa.',
    role: 'user',
    travel_style: 'Nghỉ dưỡng & Khám phá',
    pace: 'Cân bằng',
    budget_range: 'Trung bình',
    interests: JSON.stringify(['Thiên nhiên', 'Ẩm thực', 'Chụp ảnh', 'Cà phê']),
  },
  {
    name: 'Trần Thị Lan',
    email: 'lan@travelmate.vn',
    password: 'pass123',
    avatar: 'L',
    bio: 'Mê phượt và khám phá văn hóa các vùng miền.',
    role: 'user',
    travel_style: 'Phượt & Khám phá',
    pace: 'Nhanh',
    budget_range: 'Tiết kiệm',
    interests: JSON.stringify(['Văn hóa', 'Phượt', 'Leo núi']),
  },
  {
    name: 'Phạm Văn Hùng',
    email: 'hung@travelmate.vn',
    password: 'pass123',
    avatar: 'H',
    bio: 'Thích trekking và chinh phục các đỉnh núi cao.',
    role: 'user',
    travel_style: 'Mạo hiểm & Trekking',
    pace: 'Nhanh',
    budget_range: 'Trung bình',
    interests: JSON.stringify(['Trekking', 'Mạo hiểm', 'Thiên nhiên']),
  },
  {
    name: 'Nguyễn Thị Mai',
    email: 'mai@travelmate.vn',
    password: 'pass123',
    avatar: 'M',
    bio: 'Yêu thích du lịch sang trọng và nghỉ dưỡng cao cấp.',
    role: 'user',
    travel_style: 'Sang trọng & Nghỉ dưỡng',
    pace: 'Chậm',
    budget_range: 'Cao cấp',
    interests: JSON.stringify(['Nghỉ dưỡng', 'Spa', 'Biển']),
  },
  {
    name: 'Lê Minh Tuấn',
    email: 'tuan@travelmate.vn',
    password: 'pass123',
    avatar: 'T',
    bio: 'Yêu thích du lịch cuối tuần và khám phá ẩm thực.',
    role: 'user',
    travel_style: 'Gia đình & Nghỉ dưỡng',
    pace: 'Cân bằng',
    budget_range: 'Trung bình',
    interests: JSON.stringify(['Ẩm thực', 'Biển đảo', 'Thư giãn']),
  },
  {
    name: 'Admin TravelMate',
    email: 'admin@travelmate.vn',
    password: 'admin123',
    avatar: 'A',
    role: 'admin',
    bio: 'Quản trị viên hệ thống AI TravelMate.',
    interests: JSON.stringify([]),
  },
];

const SAMPLE_DESTINATIONS = [
  {
    name: 'Đà Lạt',
    location: 'Lâm Đồng, Việt Nam',
    category: 'Thiên nhiên & Nghỉ dưỡng',
    description: 'Thành phố ngàn hoa với khí hậu se lạnh ôn hòa quanh năm, rừng thông reo vi vu và các đồi chè mộng mơ.',
    overview: 'Đà Lạt là điểm đến lý tưởng cho những ai tìm kiếm sự bình yên giữa thiên nhiên trong lành, sương mai lãng đãng và nhịp sống chậm rãi. Được mệnh danh là "thành phố ngàn hoa", Đà Lạt quyến rũ du khách bởi khí hậu mát mẻ quanh năm, những vườn hoa rực rỡ, hồ nước xanh ngắt và kiến trúc Pháp cổ kính.',
    highlights: JSON.stringify(['Đồi Chè Cầu Đất', 'Thác Datanla', 'Hồ Tuyền Lâm & Thiền Viện', 'Quảng Trường Lâm Viên', 'Langbiang', 'Hồ Xuân Hương']),
    cuisine: JSON.stringify(['Bánh tráng nướng', 'Lẩu bò Ba Toa', 'Bánh mì xíu mại', 'Kem bơ Thanh Thảo', 'Dâu tây tươi', 'Sữa đậu nành nóng']),
    travel_tips: 'Thời điểm đẹp nhất từ tháng 11 đến tháng 4. Nên chuẩn bị áo ấm vì nhiệt độ về đêm có thể giảm xuống 14-16°C. Thuê xe máy là cách di chuyển tiện lợi nhất để khám phá các điểm xa trung tâm.',
    lat: 11.9465,
    lng: 108.4419,
    image_url: 'https://images.unsplash.com/photo-1573407781507-82536b4c2746?w=800&q=80',
    rating: 4.8,
    review_count: 1240,
    price_from: 800000,
  },
  {
    name: 'Hội An',
    location: 'Quảng Nam, Việt Nam',
    category: 'Văn hóa & Lịch sử',
    description: 'Thương cảng cổ hơn 400 năm tuổi được UNESCO công nhận, nổi tiếng với phố đèn lồng lung linh và ẩm thực nức tiếng.',
    overview: 'Hội An giữ trọn vẹn nét kiến trúc giao thoa Việt - Nhật - Hoa độc đáo với những mái ngói rêu phong, con hẻm vàng và dòng sông Hoài thơ mộng. Phố cổ đèn lồng vào mỗi tối rằm, những món ăn truyền thống đậm vị và làng nghề thủ công truyền thống tạo nên sức hấp dẫn khó cưỡng.',
    highlights: JSON.stringify(['Chùa Cầu', 'Phố Cổ Hội An', 'Làng gốm Thanh Hà', 'Rừng dừa Bảy Mẫu', 'Biển An Bàng', 'Hội quán Phúc Kiến']),
    cuisine: JSON.stringify(['Cao Lầu', 'Mì Quảng', 'Cơm gà Bà Buội', 'Bánh mì Phượng', 'Nước mót thảo mộc', 'Bánh bao bánh vạc']),
    travel_tips: 'Nên ghé thăm vào ngày rằm âm lịch để ngắm lễ hội thả hoa đăng lung linh không dùng điện. Thuê xe đạp là cách tốt nhất để khám phá phố cổ và làng mạc xung quanh.',
    lat: 15.8801,
    lng: 108.3380,
    image_url: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80',
    rating: 4.9,
    review_count: 2180,
    price_from: 600000,
  },
  {
    name: 'Phú Quốc',
    location: 'Kiên Giang, Việt Nam',
    category: 'Biển & Nghỉ dưỡng',
    description: 'Hòn đảo ngọc với bãi biển cát trắng mịn màng, nước trong vắt và hoàng hôn rực rỡ nhất Việt Nam.',
    overview: 'Phú Quốc quy tụ những resort đẳng cấp quốc tế, tổ hợp vui chơi Grand World và cáp treo vượt biển dài nhất thế giới. Đây là thiên đường nghỉ dưỡng lý tưởng với bãi biển hoang sơ, rừng nguyên sinh và làng chài truyền thống, kết hợp cùng hệ thống tiện nghi hiện đại.',
    highlights: JSON.stringify(['Bãi Sao', 'Cáp treo Hòn Thơm', 'Thị trấn Hoàng Hôn Sunset Town', 'Chợ đêm Phú Quốc', 'VinWonders Phú Quốc', 'Làng chài Hàm Ninh']),
    cuisine: JSON.stringify(['Bún quậy Kiên Xây', 'Gỏi cá trích', 'Nhum nướng mỡ hành', 'Hải sản Hàm Ninh', 'Nước mắm Phú Quốc', 'Rượu sim']),
    travel_tips: 'Mùa khô từ tháng 11 đến tháng 4 là thời gian biển êm, sóng lặng và nắng đẹp nhất. Thuê xe máy hoặc xe điện để khám phá đảo. Đặt cáp treo và VinWonders trước để tránh hàng chờ.',
    lat: 10.2899,
    lng: 103.9840,
    image_url: 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=800&q=80',
    rating: 4.7,
    review_count: 1890,
    price_from: 1200000,
  },
  {
    name: 'Hạ Long',
    location: 'Quảng Ninh, Việt Nam',
    category: 'Thiên nhiên & Kỳ quan',
    description: 'Di sản thiên nhiên thế giới UNESCO với hơn 1.900 đảo đá vôi kỳ vĩ nhô lên từ làn nước xanh ngọc bích.',
    overview: 'Vịnh Hạ Long là biểu tượng thiên nhiên hùng vĩ của Việt Nam với hàng nghìn đảo đá lớn nhỏ ẩn hiện trong màn sương huyền ảo. Du thuyền nghỉ đêm trên vịnh, thăm hang động kỳ bí và tắm biển hoang sơ là những trải nghiệm không thể bỏ qua.',
    highlights: JSON.stringify(['Hang Sửng Sốt', 'Đảo Ti Tốp', 'Hang Đầu Gỗ', 'Làng chài Vung Viêng', 'Đảo Cát Bà', 'Hang Thiên Cung']),
    cuisine: JSON.stringify(['Hải sản tươi sống', 'Chả mực Hạ Long', 'Sá sùng nướng', 'Bánh cuốn Hạ Long', 'Tu hài hấp', 'Ghẹ hấp sả']),
    travel_tips: 'Nên đặt tour du thuyền 2 ngày 1 đêm để có trải nghiệm trọn vẹn. Mùa đẹp nhất từ tháng 10 đến tháng 4. Tránh mùa hè vì đông khách và nhiều tàu.',
    lat: 20.9101,
    lng: 107.1839,
    image_url: 'https://images.unsplash.com/photo-1573490529643-e3d0d2f1a1db?w=800&q=80',
    rating: 4.8,
    review_count: 3200,
    price_from: 1500000,
  },
  {
    name: 'Hà Nội',
    location: 'Hà Nội, Việt Nam',
    category: 'Văn hóa & Lịch sử',
    description: 'Thủ đô nghìn năm văn hiến với 36 phố phường cổ kính, hồ Hoàn Kiếm thơ mộng và ẩm thực đặc sắc.',
    overview: 'Hà Nội cuốn hút du khách bởi vẻ đẹp cổ kính xen lẫn hiện đại, hồ Gươm tĩnh lặng và những quán cà phê đường tàu độc đáo. Phố cổ 36 phường với những ngôi nhà ống đặc trưng, mùi hương hoa sữa thoang thoảng và nhịp sống sôi động tạo nên bức tranh Hà Nội rất riêng.',
    highlights: JSON.stringify(['Hồ Hoàn Kiếm & Đền Ngọc Sơn', 'Phố Cổ Hà Nội', 'Lăng Chủ tịch Hồ Chí Minh', 'Văn Miếu Quốc Tử Giám', 'Phố Tràng Tiền', 'Cà phê đường tàu']),
    cuisine: JSON.stringify(['Phở bò Bát Đàn', 'Bún chả Hương Liên', 'Chả cá Lã Vọng', 'Cà phê trứng Giảng', 'Bún riêu', 'Bánh cuốn Thanh Trì']),
    travel_tips: 'Mùa thu (tháng 9 - 11) là thời điểm Hà Nội đẹp nhất với hương hoa sữa và tiết trời hanh hao dịu mát. Đi xe ôm công nghệ hoặc thuê xe đạp để khám phá phố cổ.',
    lat: 21.0285,
    lng: 105.8542,
    image_url: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=800&q=80',
    rating: 4.7,
    review_count: 2890,
    price_from: 400000,
  },
  {
    name: 'Sa Pa',
    location: 'Lào Cai, Việt Nam',
    category: 'Thiên nhiên & Trekking',
    description: 'Thị trấn trong sương với những thửa ruộng bậc thang kỳ vĩ uốn lượn và đỉnh Fansipan nóc nhà Đông Dương.',
    overview: 'Sa Pa là thánh địa trekking và khám phá văn hóa bản địa độc đáo của đồng bào H\'Mông, Dao Đỏ, Tày. Ruộng bậc thang Mù Cang Chải, bản Cát Cát thơ mộng và cáp treo Fansipan là những điểm đến không thể bỏ qua.',
    highlights: JSON.stringify(['Đỉnh Fansipan', 'Bản Cát Cát', 'Thung lũng Mường Hoa', 'Đèo Ô Quy Hồ', 'Ruộng bậc thang Sa Pa', 'Chợ phiên Bắc Hà']),
    cuisine: JSON.stringify(['Thắng cố', 'Lẩu cá hồi', 'Thịt lợn cắp nách nướng', 'Cơm lam', 'Rau cải mèo', 'Măng rừng']),
    travel_tips: 'Mùa lúa chín vàng tháng 9 - 10 hoặc mùa săn mây, ngắm băng tuyết tháng 12 - 1. Chuẩn bị quần áo ấm và giày trekking chống trơn nếu định leo núi.',
    lat: 22.3364,
    lng: 103.8438,
    image_url: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80',
    rating: 4.6,
    review_count: 1560,
    price_from: 700000,
  },
  {
    name: 'Nha Trang',
    location: 'Khánh Hòa, Việt Nam',
    category: 'Biển & Thể thao nước',
    description: 'Vịnh biển đẹp top thế giới với bờ cát vàng mịn màng, nước xanh như ngọc và đời sống về đêm sôi động.',
    overview: 'Nha Trang hoàn hảo cho kỳ nghỉ kết hợp tắm biển, lặn ngắm san hô, tắm bùn khoáng nóng và vui chơi giải trí cao cấp. Bãi biển dài 6km với nước trong xanh, các hòn đảo hoang sơ và hệ thống resort, khách sạn đẳng cấp tạo nên điểm đến du lịch biển hàng đầu.',
    highlights: JSON.stringify(['VinWonders Nha Trang', 'Tháp Bà Ponagar', 'Viện Hải dương học', 'Vịnh Ninh Vân', 'Hòn Mun', 'Đảo Khỉ']),
    cuisine: JSON.stringify(['Bún sứa Nha Trang', 'Nem nướng Ninh Hòa', 'Bánh căn mực', 'Hải sản làng chài', 'Bún cá', 'Chả cá Nha Trang']),
    travel_tips: 'Nắng ấm quanh năm, đẹp nhất từ tháng 1 đến tháng 8. Tránh tháng 10-11 vì thường có bão. Đặt tour lặn biển hoặc tắm bùn trước để có giá tốt.',
    lat: 12.2388,
    lng: 109.1967,
    image_url: 'https://images.unsplash.com/photo-1570366583862-f91883984fde?w=800&q=80',
    rating: 4.5,
    review_count: 2340,
    price_from: 900000,
  },
  {
    name: 'Huế',
    location: 'Thừa Thiên Huế, Việt Nam',
    category: 'Lịch sử & Ẩm thực',
    description: 'Cố đô thanh bình bên dòng sông Hương thơ mộng, lưu giữ quần thể di tích Cố đô và nhã nhạc cung đình Huế.',
    overview: 'Huế mang vẻ đẹp trầm mặc, hoài cổ với Đại Nội thâm nghiêm, các lăng tẩm uy nghi và nền ẩm thực cung đình lẫn dân dã tinh túy. Dòng sông Hương êm đềm, chùa Thiên Mụ thơ mộng và văn hóa triều Nguyễn huyền bí tạo nên sức hút đặc biệt.',
    highlights: JSON.stringify(['Đại Nội Huế', 'Chùa Thiên Mụ', 'Lăng Khải Định', 'Sông Hương & Cầu Trùng Tiền', 'Lăng Minh Mạng', 'Lăng Tự Đức']),
    cuisine: JSON.stringify(['Bún bò Huế', 'Cơm hến', 'Bánh bèo, nậm, lọc', 'Chè bột lọc heo quay', 'Bánh khoái', 'Mè xửng']),
    travel_tips: 'Nên đi xích lô dạo quanh thành phố hoặc thuê áo dài cổ phục chụp ảnh tại Đại Nội. Mùa khô từ tháng 2 đến tháng 8 là thời gian đẹp nhất.',
    lat: 16.4637,
    lng: 107.5909,
    image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
    rating: 4.7,
    review_count: 1720,
    price_from: 500000,
  },
];

const SAMPLE_NEWS = [
  {
    title: 'Top 10 điểm du lịch Việt Nam không thể bỏ qua năm 2026',
    slug: 'top-10-diem-du-lich-viet-nam-2026',
    summary: 'Khám phá danh sách những địa danh du lịch hấp dẫn nhất Việt Nam được bình chọn bởi hàng triệu du khách trong và ngoài nước.',
    image_url: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=800&q=80',
    category: 'Điểm đến',
    author: 'Ban biên tập TravelMate',
    view_count: 15420,
  },
  {
    title: 'Mẹo đặt vé máy bay giá rẻ cho mùa hè 2026',
    slug: 'meo-dat-ve-may-bay-gia-re-mua-he-2026',
    summary: 'Những bí kíp hữu ích giúp bạn săn được vé máy bay giá tốt nhất, tiết kiệm chi phí du lịch đáng kể.',
    image_url: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80',
    category: 'Mẹo du lịch',
    author: 'Minh Anh',
    view_count: 8930,
  },
  {
    title: 'Lễ hội hoa Đà Lạt 2026 - Cẩm nang chi tiết từ A đến Z',
    slug: 'le-hoi-hoa-da-lat-2026',
    summary: 'Tất cả những gì bạn cần biết về Lễ hội hoa Đà Lạt lần thứ 10: lịch trình, địa điểm, và bí quyết du lịch tiết kiệm.',
    image_url: 'https://images.unsplash.com/photo-1573407781507-82536b4c2746?w=800&q=80',
    category: 'Sự kiện',
    author: 'Thu Hà',
    view_count: 12300,
  },
  {
    title: 'Du lịch bền vững - Xu hướng không thể bỏ qua của người trẻ Việt',
    slug: 'du-lich-ben-vung-xu-huong-nguoi-tre',
    summary: 'Thế hệ Z đang thay đổi cách du lịch như thế nào? Khám phá xu hướng du lịch xanh và bền vững đang được giới trẻ Việt Nam yêu thích.',
    image_url: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80',
    category: 'Xu hướng',
    author: 'Lan Phương',
    view_count: 6780,
  },
];

// ============================================================
// HÀM SEED
// ============================================================

async function seed() {
  console.log('🌱 Bắt đầu seed dữ liệu...\n');

  // Khởi tạo DB và schema
  initSchema();
  const db = getDb();

  // ── USERS ──────────────────────────────────────────────
  console.log('👥 Thêm dữ liệu users...');
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users
      (name, email, password, avatar, bio, role, travel_style, pace, budget_range, interests)
    VALUES
      (@name, @email, @password, @avatar, @bio, @role, @travel_style, @pace, @budget_range, @interests)
  `);

  const seedUsers = db.transaction((users) => {
    for (const u of users) {
      const hash = bcrypt.hashSync(u.password, 10);
      insertUser.run({
        name: u.name,
        email: u.email,
        password: hash,
        avatar: u.avatar || u.name[0].toUpperCase(),
        bio: u.bio || null,
        role: u.role || 'user',
        travel_style: u.travel_style || null,
        pace: u.pace || null,
        budget_range: u.budget_range || null,
        interests: u.interests || null,
      });
    }
  });
  seedUsers(SAMPLE_USERS);
  console.log(`   ✅ ${SAMPLE_USERS.length} users đã được thêm`);

  // ── DESTINATIONS ────────────────────────────────────────
  console.log('📍 Thêm dữ liệu destinations...');
  const insertDest = db.prepare(`
    INSERT OR IGNORE INTO destinations
      (name, location, category, description, overview, highlights, cuisine,
       travel_tips, lat, lng, image_url, rating, review_count, price_from)
    VALUES
      (@name, @location, @category, @description, @overview, @highlights, @cuisine,
       @travel_tips, @lat, @lng, @image_url, @rating, @review_count, @price_from)
  `);

  const seedDests = db.transaction((dests) => {
    for (const d of dests) insertDest.run(d);
  });
  seedDests(SAMPLE_DESTINATIONS);
  console.log(`   ✅ ${SAMPLE_DESTINATIONS.length} destinations đã được thêm`);

  // ── SAMPLE TRIPS ─────────────────────────────────────
  console.log('✈️  Thêm dữ liệu trips...');
  const user1 = db.prepare('SELECT id FROM users WHERE email = ?').get('demo@travelmate.vn');
  const dest1 = db.prepare('SELECT id FROM destinations WHERE name = ?').get('Đà Lạt');
  const dest2 = db.prepare('SELECT id FROM destinations WHERE name = ?').get('Hội An');

  if (user1 && dest1) {
    const insertTrip = db.prepare(`
      INSERT OR IGNORE INTO trips
        (user_id, destination_id, title, destination, starting_location, cover_image,
         start_date, end_date, duration, total_budget, status, is_public,
         participants, travel_style, travel_pace, interests, notes, days)
      VALUES
        (@user_id, @destination_id, @title, @destination, @starting_location, @cover_image,
         @start_date, @end_date, @duration, @total_budget, @status, @is_public,
         @participants, @travel_style, @travel_pace, @interests, @notes, @days)
    `);

    const trip1Days = JSON.stringify([
      {
        day: 1, date: '2026-12-01', title: 'Check-in & Dạo quanh trung tâm thành phố',
        activities: [
          { time: '08:00', place: 'Sân bay Liên Khương', description: 'Đến Đà Lạt, di chuyển về trung tâm bằng shuttle bus', type: 'transport', estimatedCost: 100000 },
          { time: '10:30', place: 'Khách sạn Colline Đà Lạt', description: 'Gửi hành lý và thưởng thức ly trà atiso chào đón', type: 'accommodation', estimatedCost: 1200000 },
          { time: '14:30', place: 'Hồ Xuân Hương & Quảng trường Lâm Viên', description: 'Đi dạo ngắm hoa dã quỳ, chụp ảnh tại nụ hoa Atiso khổng lồ', type: 'sightseeing', estimatedCost: 0 },
          { time: '18:30', place: 'Lẩu Bò Ba Toa Nhà Gỗ', description: 'Thưởng thức nồi lẩu bò nghi ngút khói giữa tiết trời se lạnh', type: 'food', estimatedCost: 200000 },
        ]
      },
      {
        day: 2, date: '2026-12-02', title: 'Săn mây Cầu Đất & Thác Datanla kỳ vĩ',
        activities: [
          { time: '05:00', place: 'Đồi Chè Cầu Đất Panorama', description: 'Thức sớm đón bình minh biển mây bồng bềnh, chụp ảnh tua-bin gió', type: 'adventure', estimatedCost: 120000 },
          { time: '08:30', place: 'Cà phê Cầu Đất Farm', description: 'Thưởng thức cà phê Arabica nguyên chất thơm lừng giữa đồi chè', type: 'food', estimatedCost: 65000 },
          { time: '14:00', place: 'Khu du lịch Thác Datanla', description: 'Trải nghiệm máng trượt xuyên rừng thông dài nhất Đông Nam Á', type: 'adventure', estimatedCost: 220000 },
        ]
      },
      {
        day: 3, date: '2026-12-03', title: 'Chinh phục Langbiang & Thiền viện thanh tịnh',
        activities: [
          { time: '08:00', place: 'Núi Langbiang', description: 'Leo núi ngắm toàn cảnh Đà Lạt từ độ cao 2.167m', type: 'adventure', estimatedCost: 150000 },
          { time: '15:00', place: 'Thiền viện Trúc Lâm', description: 'Tham quan thiền viện yên bình bên hồ Tuyền Lâm', type: 'culture', estimatedCost: 0 },
        ]
      },
      {
        day: 4, date: '2026-12-04', title: 'Mua sắm & Trở về',
        activities: [
          { time: '09:00', place: 'Chợ Đà Lạt', description: 'Mua sắm đặc sản: mứt, trà, hoa khô, dâu tây', type: 'shopping', estimatedCost: 500000 },
          { time: '14:00', place: 'Sân bay Liên Khương', description: 'Bay về TP.HCM', type: 'transport', estimatedCost: 500000 },
        ]
      }
    ]);

    insertTrip.run({
      user_id: user1.id,
      destination_id: dest1.id,
      title: 'Khám phá Đà Lạt 4N3Đ - Thành phố sương mù',
      destination: 'Đà Lạt',
      starting_location: 'TP. Hồ Chí Minh',
      cover_image: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&q=80',
      start_date: '2026-12-01',
      end_date: '2026-12-04',
      duration: 4,
      total_budget: 4500000,
      status: 'upcoming',
      is_public: 1,
      participants: 2,
      travel_style: 'Nghỉ dưỡng & Khám phá',
      travel_pace: 'Cân bằng',
      interests: JSON.stringify(['Thiên nhiên', 'Ẩm thực', 'Chụp ảnh', 'Cà phê']),
      notes: 'Ưu tiên các quán cà phê ngắm hoàng hôn và điểm tham quan thiên nhiên.',
      days: trip1Days,
    });
    console.log('   ✅ Trip 1 (Đà Lạt) đã được thêm');
  }

  // ── COMMUNITY TRIPS ─────────────────────────────────
  console.log('🌍 Thêm dữ liệu community trips...');
  const allUsers = db.prepare('SELECT id FROM users WHERE role = ? LIMIT 5').all('user');

  if (allUsers.length >= 2) {
    const insertComm = db.prepare(`
      INSERT OR IGNORE INTO community_trips
        (trip_id, user_id, title, destinations, cover_image, duration,
         total_budget, description, tags, likes, saves, views)
      VALUES
        (@trip_id, @user_id, @title, @destinations, @cover_image, @duration,
         @total_budget, @description, @tags, @likes, @saves, @views)
    `);

    const communityData = [
      {
        trip_id: null,
        user_id: allUsers[1]?.id || allUsers[0].id,
        title: 'Hành trình Bắc Trung Nam 15 ngày',
        destinations: JSON.stringify(['Hà Nội', 'Hạ Long', 'Huế', 'Hội An', 'TP.HCM']),
        cover_image: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=800&q=80',
        duration: 15,
        total_budget: 12000000,
        description: 'Hành trình xuyên Việt khám phá từ Bắc vào Nam qua những địa danh nổi tiếng nhất.',
        tags: JSON.stringify(['Khám phá', 'Văn hóa', 'Phượt']),
        likes: 234,
        saves: 89,
        views: 1820,
      },
      {
        trip_id: null,
        user_id: allUsers[2]?.id || allUsers[0].id,
        title: 'Sa Pa Trek 5 ngày - Chinh phục Fansipan',
        destinations: JSON.stringify(['Sa Pa', 'Fansipan']),
        cover_image: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80',
        duration: 5,
        total_budget: 4500000,
        description: 'Trải nghiệm trekking Sa Pa và chinh phục đỉnh Fansipan - nóc nhà Đông Dương.',
        tags: JSON.stringify(['Trekking', 'Mạo hiểm', 'Thiên nhiên']),
        likes: 189,
        saves: 67,
        views: 1245,
      },
      {
        trip_id: null,
        user_id: allUsers[3]?.id || allUsers[0].id,
        title: 'Phú Quốc Luxury 7 ngày',
        destinations: JSON.stringify(['Phú Quốc']),
        cover_image: 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=800&q=80',
        duration: 7,
        total_budget: 15000000,
        description: 'Trải nghiệm đảo ngọc Phú Quốc theo phong cách luxury với resort 5 sao và spa.',
        tags: JSON.stringify(['Sang trọng', 'Biển', 'Nghỉ dưỡng']),
        likes: 312,
        saves: 134,
        views: 2890,
      },
      {
        trip_id: null,
        user_id: allUsers[4]?.id || allUsers[0].id,
        title: 'Hà Nội - Hạ Long 3 ngày cuối tuần',
        destinations: JSON.stringify(['Hà Nội', 'Hạ Long']),
        cover_image: 'https://images.unsplash.com/photo-1573490529643-e3d0d2f1a1db?w=800&q=80',
        duration: 3,
        total_budget: 3800000,
        description: 'Combo Hà Nội - Hạ Long lý tưởng cho chuyến đi ngắn ngày cuối tuần.',
        tags: JSON.stringify(['Cuối tuần', 'Biển đảo', 'Thư giãn']),
        likes: 156,
        saves: 78,
        views: 1120,
      },
    ];

    const seedComm = db.transaction((items) => {
      for (const c of items) insertComm.run(c);
    });
    seedComm(communityData);
    console.log(`   ✅ ${communityData.length} community trips đã được thêm`);
  }

  // ── NEWS ─────────────────────────────────────────────
  console.log('📰 Thêm dữ liệu news...');
  const insertNews = db.prepare(`
    INSERT OR IGNORE INTO news
      (title, slug, summary, image_url, category, author, view_count)
    VALUES
      (@title, @slug, @summary, @image_url, @category, @author, @view_count)
  `);
  const seedNews = db.transaction((items) => {
    for (const n of items) insertNews.run(n);
  });
  seedNews(SAMPLE_NEWS);
  console.log(`   ✅ ${SAMPLE_NEWS.length} bài tin tức đã được thêm`);

  // ── SAMPLE REVIEWS ────────────────────────────────────
  console.log('⭐ Thêm dữ liệu reviews...');
  const u1 = db.prepare('SELECT id FROM users WHERE email = ?').get('demo@travelmate.vn');
  const d1 = db.prepare('SELECT id FROM destinations WHERE name = ?').get('Đà Lạt');
  const d2 = db.prepare('SELECT id FROM destinations WHERE name = ?').get('Hội An');

  if (u1 && d1) {
    const insertReview = db.prepare(`
      INSERT OR IGNORE INTO reviews
        (user_id, destination_id, rating, title, content)
      VALUES
        (@user_id, @destination_id, @rating, @title, @content)
    `);
    insertReview.run({
      user_id: u1.id,
      destination_id: d1.id,
      rating: 5,
      title: 'Đà Lạt - Thành phố của những giấc mơ',
      content: 'Chuyến đi Đà Lạt lần này thực sự tuyệt vời! Khí hậu mát mẻ, cảnh đẹp và ẩm thực ngon. Đặc biệt là lẩu bò Ba Toa và cà phê Cầu Đất - nhất định phải thử!'
    });
    if (d2) {
      insertReview.run({
        user_id: u1.id,
        destination_id: d2.id,
        rating: 5,
        title: 'Hội An - Viên ngọc của miền Trung',
        content: 'Phố cổ Hội An lung linh vào ban đêm với hàng nghìn đèn lồng thắp sáng. Bánh mì Phượng và Cao Lầu là hai món nhất định phải ăn khi đến đây!'
      });
    }
    console.log('   ✅ Reviews mẫu đã được thêm');
  }

  // ── KẾT QUẢ ─────────────────────────────────────────
  console.log('\n📊 Thống kê database sau khi seed:');
  const tables = ['users', 'destinations', 'trips', 'community_trips', 'news', 'reviews'];
  for (const tbl of tables) {
    const count = db.prepare(`SELECT COUNT(*) as cnt FROM ${tbl}`).get();
    console.log(`   ${tbl}: ${count.cnt} records`);
  }

  console.log('\n✅ Seed dữ liệu hoàn tất!');
  console.log('🔑 Tài khoản demo:');
  console.log('   Email: demo@travelmate.vn | Mật khẩu: demo123');
  console.log('   Admin: admin@travelmate.vn | Mật khẩu: admin123');
}

seed().catch(err => {
  console.error('❌ Lỗi seed:', err);
  process.exit(1);
});
