'use strict';
const { getDb } = require('./db');

const db = getDb();

const bacNinh = {
  name: 'Bắc Ninh',
  location: 'Bắc Ninh, Việt Nam',
  category: 'Văn hóa & Lịch sử',
  description: 'Cái nôi văn hóa Kinh Bắc cổ xưa, quê hương của những làn điệu Dân ca Quan họ được UNESCO công nhận.',
  overview: 'Với diện tích tổng cộng 823 km², Bắc Ninh trở thành tỉnh nhỏ nhất tại Việt Nam. Tuy nơi này nhỏ bé, nhưng lại là cái nôi của trung tâm Kinh Bắc cổ xưa, nơi tình cảm văn hóa rực rỡ đọng lại trong từng công trình kiến trúc và cách sống truyền thống. Vẻ đẹp thâm trầm, cổ kính của chùa Dâu, chùa Bút Tháp và những điệu nhạc quan họ say đắm mang đậm chất dân gian, cùng nhau tạo nên sự quyến rũ đặc biệt của Bắc Ninh - "cây cổ thụ" trong nền văn hóa đồng bằng sông Hồng.',
  population: '1.413.486 người (2022)',
  area: '823 km²',
  license_plate: '99',
  phone_code: '222',
  postal_code: '22000',
  highlights: JSON.stringify(['Chùa Phật Tích', 'Đền Bà Chúa Kho', 'Đền Đô', 'Chùa Bút Tháp', 'Chùa Dâu', 'Làng gốm Phù Lãng']),
  cuisine: JSON.stringify(['Bánh phu thê Đình Bảng', 'Nem bùi Ninh Xá', 'Gà Hồ', 'Bánh tẻ làng Chờ', 'Tương Đình Tổ']),
  travel_tips: 'Thời điểm lý tưởng nhất là mùa xuân từ tháng Giêng đến tháng 3 âm lịch, khi diễn ra hàng loạt lễ hội truyền thống đặc sắc như Hội Lim, hội đền Đô, đền Bà Chúa Kho. Di chuyển từ Hà Nội chỉ mất 40 phút xe máy hoặc buýt.',
  lat: 21.1861,
  lng: 106.0763,
  image_url: 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&q=80',
  banner_url: 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=1600&q=80',
  rating: 4.8,
  review_count: 815,
  price_from: 350000,
  attractions: JSON.stringify([
    {
      name: 'Chùa Phật Tích',
      rating: 4.9,
      reviews: 815,
      address: 'Ngõ Chùa Ca Khoai, Phật Tích, Tiên Du, Bắc Ninh',
      price: 'Miễn phí',
      image: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80',
      desc: 'Ngôi chùa cổ nghìn năm tuổi lưu giữ pho tượng Phật A Di Đà bằng đá thời Lý - bảo vật quốc gia tuyệt mỹ.'
    },
    {
      name: 'Đền Bà Chúa Kho',
      rating: 4.7,
      reviews: 712,
      address: 'Khu Cổ Mễ, phường Vũ Ninh, TP. Bắc Ninh',
      price: 'Miễn phí',
      image: 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&q=80',
      desc: 'Ngôi đền linh thiêng thu hút hàng vạn du khách về vay vốn, cầu tài lộc và bình an vào dịp đầu năm.'
    },
    {
      name: 'Đền Đô (Cổ Pháp Điện)',
      rating: 4.9,
      reviews: 650,
      address: 'Khu phố Thượng, phường Đình Bảng, TP. Từ Sơn, Bắc Ninh',
      price: '20.000 đ',
      image: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=600&q=80',
      desc: 'Nơi thờ 8 vị vua triều Lý, công trình kiến trúc cung đình uy nghiêm rợp bóng cây cổ thụ bên hồ Bán Nguyệt.'
    },
    {
      name: 'Chùa Bút Tháp',
      rating: 4.8,
      reviews: 430,
      address: 'Thôn Bút Tháp, xã Đình Tổ, huyện Thuận Thành, Bắc Ninh',
      price: 'Miễn phí',
      image: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=600&q=80',
      desc: 'Kiến trúc Phật giáo bằng gỗ độc đáo với tháp Báo Nghiêm bằng đá và tượng Phật Bà Quan Âm nghìn mắt nghìn tay.'
    },
    {
      name: 'Chùa Dâu Bắc Ninh',
      rating: 4.8,
      reviews: 520,
      address: 'Xã Thanh Khương, huyện Thuận Thành, Bắc Ninh',
      price: 'Miễn phí',
      image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
      desc: 'Được coi là trung tâm Phật giáo cổ xưa nhất của Việt Nam, khởi nguồn của dòng Phật giáo Tứ Pháp.'
    }
  ]),
  articles: JSON.stringify([
    {
      id: 1,
      title: 'Thăm những ngôi chùa ở Bắc Ninh - chỉ cách Hà Nội chưa đầy 40 km',
      author: 'Bùi Thị Hải Trang',
      image: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80',
      summary: 'Vùng đất Kinh Bắc giàu truyền thống bên cạnh những làn điệu quan họ da diết còn là đất Phật an lành. Những ngôi chùa cổ kính ở Bắc Ninh nghìn năm tuổi vẫn ngày ngày đón khách thập phương về chiêm bái...',
      likes: 128,
      shares: 45
    },
    {
      id: 2,
      title: 'TỔNG HỢP CÁC ĐỊA ĐIỂM DU LỊCH MIỀN BẮC “NHẤT ĐỊNH PHẢI ĐI” KHI DU LỊCH MIỀN BẮC (PHẦN 2)',
      author: 'Đinh Ngọc Thượng',
      image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
      summary: 'Ta còn trẻ, có sức khoẻ mà xăng lại rẻ thì tội gì không đi khám phá. Check list xem các bạn đi được bao nhiêu địa điểm rồi nhé! Hành trình khám phá di tích và đền chùa Bắc Ninh tuyệt vời.',
      likes: 256,
      shares: 89
    }
  ])
};

const exist = db.prepare('SELECT id FROM destinations WHERE name = ?').get('Bắc Ninh');
if (exist) {
  db.prepare(`UPDATE destinations SET 
    overview = @overview, population = @population, area = @area, license_plate = @license_plate,
    phone_code = @phone_code, postal_code = @postal_code, banner_url = @banner_url, attractions = @attractions,
    articles = @articles,
    highlights = @highlights, cuisine = @cuisine, travel_tips = @travel_tips, description = @description,
    image_url = @image_url, rating = @rating, review_count = @review_count, price_from = @price_from
    WHERE id = ?`).run({ ...bacNinh }, exist.id);
  console.log('Updated Bắc Ninh (ID:', exist.id, ')');
} else {
  db.prepare(`INSERT INTO destinations 
    (name, location, category, description, overview, highlights, cuisine, travel_tips, lat, lng, image_url, banner_url, population, area, license_plate, phone_code, postal_code, attractions, articles, rating, review_count, price_from)
    VALUES
    (@name, @location, @category, @description, @overview, @highlights, @cuisine, @travel_tips, @lat, @lng, @image_url, @banner_url, @population, @area, @license_plate, @phone_code, @postal_code, @attractions, @articles, @rating, @review_count, @price_from)
  `).run(bacNinh);
  console.log('Inserted Bắc Ninh successfully');
}

// Cập nhật metadata cho các tỉnh thành khác
const provinceMeta = [
  { 
    name: 'Đà Lạt', pop: '425.000 người', area: '394 km²', plate: '49', phone: '263', zip: '67000', 
    banner: 'https://images.unsplash.com/photo-1573407781507-82536b4c2746?w=1600&q=80',
    attractions: [
      { name: 'Đồi Chè Cầu Đất', rating: 4.9, reviews: 1240, address: 'Xã Xuân Trường, Đà Lạt', price: 'Miễn phí', image: 'https://images.unsplash.com/photo-1573407781507-82536b4c2746?w=600&q=80', desc: 'Đồi chè xanh ngát bạt ngàn với tuabin gió và biển mây sớm tinh mơ.' },
      { name: 'Thác Datanla', rating: 4.8, reviews: 980, address: 'Đèo Prenn, Phường 3, Đà Lạt', price: '170.000 đ', image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80', desc: 'Trải nghiệm máng trượt alpine coaster xuyên rừng thông dài nhất Đông Nam Á.' },
      { name: 'Hồ Tuyền Lâm & Thiền Viện Trúc Lâm', rating: 4.9, reviews: 1450, address: 'Khu du lịch hồ Tuyền Lâm, Phường 3, Đà Lạt', price: 'Miễn phí', image: 'https://images.unsplash.com/photo-1511497584788-87676104235f?w=600&q=80', desc: 'Mặt hồ phẳng lặng như gương nép mình bên rừng thông và thiền viện thanh tịnh.' },
      { name: 'Quảng trường Lâm Viên', rating: 4.7, reviews: 2100, address: 'Đường Trần Quốc Toản, Phường 10, Đà Lạt', price: 'Miễn phí', image: 'https://images.unsplash.com/photo-1573407781507-82536b4c2746?w=600&q=80', desc: 'Biểu tượng đóa hoa dã quỳ và nụ hoa Atiso khổng lồ bên hồ Xuân Hương.' }
    ]
  },
  { 
    name: 'Hội An', pop: '152.000 người', area: '61.4 km²', plate: '92', phone: '235', zip: '56000', 
    banner: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=1600&q=80',
    attractions: [
      { name: 'Chùa Cầu (Lai Viễn Kiều)', rating: 4.9, reviews: 2180, address: 'Đường Nguyễn Thị Minh Khai, Phường Minh An, Hội An', price: 'Miễn phí', image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=600&q=80', desc: 'Cây cầu gỗ cổ kính biểu tượng giao thoa văn hóa Việt - Nhật hơn 400 năm.' },
      { name: 'Phố cổ đèn lồng Hội An', rating: 4.9, reviews: 3400, address: 'Trung tâm Phố Cổ Hội An', price: 'Miễn phí', image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=600&q=80', desc: 'Những dãy nhà vàng rêu phong lung linh ánh đèn lồng rực rỡ bên dòng sông Hoài.' },
      { name: 'Rừng dừa Bảy Mẫu Cẩm Thanh', rating: 4.8, reviews: 1120, address: 'Xã Cẩm Thanh, TP. Hội An', price: '150.000 đ', image: 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=600&q=80', desc: 'Trải nghiệm chèo thuyền thúng xoay điêu luyện giữa rừng dừa nước bạt ngàn.' }
    ]
  },
  { 
    name: 'Hà Nội', pop: '8.435.000 người', area: '3.359 km²', plate: '29 - 33', phone: '24', zip: '10000', 
    banner: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=1600&q=80',
    attractions: [
      { name: 'Hồ Hoàn Kiếm & Đền Ngọc Sơn', rating: 4.8, reviews: 2890, address: 'Quận Hoàn Kiếm, Hà Nội', price: '30.000 đ', image: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=600&q=80', desc: 'Trái tim của thủ đô ngàn năm văn hiến với cầu Thê Húc đỏ son dẫn vào đền cổ.' },
      { name: 'Văn Miếu Quốc Tử Giám', rating: 4.9, reviews: 1870, address: '58 Quốc Tử Giám, Đống Đa, Hà Nội', price: '30.000 đ', image: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=600&q=80', desc: 'Trường đại học đầu tiên của Việt Nam lưu giữ 82 bia tiến sĩ thời Lê - Mạc.' }
    ]
  },
  { 
    name: 'Phú Quốc', pop: '146.000 người', area: '589 km²', plate: '68', phone: '297', zip: '92000', 
    banner: 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=1600&q=80',
    attractions: [
      { name: 'Bãi Sao Phú Quốc', rating: 4.8, reviews: 1890, address: 'Ấp Bãi Sao, An Thới, Phú Quốc', price: 'Miễn phí', image: 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=600&q=80', desc: 'Bãi biển cát trắng mịn như kem và nước trong vắt phẳng lặng như gương.' },
      { name: 'Cáp treo Hòn Thơm', rating: 4.9, reviews: 2450, address: 'Ga An Thới, Phú Quốc', price: '650.000 đ', image: 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=600&q=80', desc: 'Tuyến cáp treo vượt biển 3 dây dài nhất thế giới ngắm toàn cảnh quần đảo An Thới.' }
    ]
  }
];

provinceMeta.forEach(p => {
  db.prepare(`UPDATE destinations SET 
    population = ?, area = ?, license_plate = ?, phone_code = ?, postal_code = ?, banner_url = ?,
    attractions = ?
    WHERE name = ?`)
    .run(p.pop, p.area, p.plate, p.phone, p.zip, p.banner, JSON.stringify(p.attractions), p.name);
});

console.log('✅ Cập nhật dữ liệu tỉnh thành thành công!');
