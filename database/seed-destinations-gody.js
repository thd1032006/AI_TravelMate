'use strict';
/**
 * AI TravelMate - Seed Full Vietnam Destinations (Gody.vn style)
 */

const { getDb } = require('./db');
const db = getDb();

const allDestinations = [
  {
    name: 'Bắc Ninh',
    location: 'Bắc Ninh, Việt Nam',
    region: 'Bắc',
    category: 'Văn hóa & Lịch sử',
    description: 'Cái nôi văn hóa Kinh Bắc cổ xưa, quê hương của những làn điệu Dân ca Quan họ được UNESCO công nhận.',
    overview: 'Với diện tích tổng cộng 823 km², Bắc Ninh trở thành tỉnh nhỏ nhất tại Việt Nam. Tuy nơi này nhỏ bé, nhưng lại là cái nôi của trung tâm Kinh Bắc cổ xưa, nơi tình cảm văn hóa rực rỡ đọng lại trong từng công trình kiến trúc và cách sống truyền thống. Vẻ đẹp thâm trầm, cổ kính của chùa Dâu, chùa Bút Tháp và những điệu nhạc quan họ say đắm mang đậm chất dân gian, cùng nhau tạo nên sự quyến rũ đặc biệt của Bắc Ninh - "cây cổ thụ" trong nền văn hóa đồng bằng sông Hồng.',
    population: '1.413.486 người (2022)',
    area: '823 km²',
    license_plate: '99',
    phone_code: '222',
    postal_code: '22000',
    visitors: '212,405 Gody-er đã đến',
    highlights: JSON.stringify(['Chùa Phật Tích', 'Đền Bà Chúa Kho', 'Đền Đô', 'Chùa Bút Tháp', 'Chùa Dâu']),
    cuisine: JSON.stringify(['Bánh phu thê Đình Bảng', 'Nem bùi Ninh Xá', 'Gà Hồ', 'Bánh tẻ làng Chờ']),
    travel_tips: 'Thời điểm lý tưởng nhất là mùa xuân từ tháng Giêng đến tháng 3 âm lịch, khi diễn ra hàng loạt lễ hội truyền thống đặc sắc.',
    lat: 21.1861,
    lng: 106.0763,
    image_url: 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=1600&q=80',
    rating: 4.8,
    review_count: 815,
    price_from: 350000,
    attractions: JSON.stringify([
      { name: 'Chùa Phật Tích', rating: 4.9, reviews: 815, address: 'Ngõ Chùa Ca Khoai, Phật Tích, Tiên Du, Bắc Ninh', price: 'Miễn phí', image: 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&q=80', desc: 'Ngôi chùa cổ nghìn năm tuổi lưu giữ pho tượng Phật A Di Đà bằng đá thời Lý.' },
      { name: 'Đền Bà Chúa Kho', rating: 4.7, reviews: 712, address: 'Khu Cổ Mễ, phường Vũ Ninh, TP. Bắc Ninh', price: 'Miễn phí', image: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=600&q=80', desc: 'Ngôi đền linh thiêng thu hút hàng vạn du khách về vay vốn cầu tài lộc.' },
      { name: 'Đền Đô Bắc Ninh', rating: 4.9, reviews: 650, address: 'Phường Đình Bảng, TP. Từ Sơn, Bắc Ninh', price: '20.000 đ', image: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=600&q=80', desc: 'Nơi thờ 8 vị vua triều Lý bên hồ Bán Nguyệt.' },
      { name: 'Chùa Bút Tháp', rating: 4.8, reviews: 430, address: 'Thôn Bút Tháp, xã Đình Tổ, Thuận Thành, Bắc Ninh', price: 'Miễn phí', image: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=600&q=80', desc: 'Kiến trúc Phật giáo bằng gỗ độc đáo với tượng Phật Bà Quan Âm nghìn mắt nghìn tay.' },
      { name: 'Chùa Dâu Bắc Ninh', rating: 4.8, reviews: 520, address: 'Xã Thanh Khương, Thuận Thành, Bắc Ninh', price: 'Miễn phí', image: 'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=600&q=80', desc: 'Trung tâm Phật giáo cổ xưa nhất của Việt Nam.' }
    ]),
    articles: JSON.stringify([
      { id: 1, title: 'Thăm những ngôi chùa ở Bắc Ninh - chỉ cách Hà Nội chưa đầy 40 km', author: 'Bùi Thị Hải Trang', image: 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&q=80', summary: 'Vùng đất Kinh Bắc giàu truyền thống bên cạnh những làn điệu quan họ da diết còn là đất Phật an lành. Những ngôi chùa cổ kính ở Bắc Ninh nghìn năm tuổi vẫn ngày ngày đón khách thập phương về chiêm bái...', likes: 128, shares: 45 },
      { id: 2, title: 'TỔNG HỢP CÁC ĐỊA ĐIỂM DU LỊCH MIỀN BẮC “NHẤT ĐỊNH PHẢI ĐI” KHI DU LỊCH MIỀN BẮC (PHẦN 2)', author: 'Đinh Ngọc Thượng', image: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=600&q=80', summary: 'Ta còn trẻ, có sức khoẻ mà xăng lại rẻ thì tội gì không đi khám phá. Check list xem các bạn đi được bao nhiêu địa điểm rồi nhé! Hành trình khám phá di tích và đền chùa Bắc Ninh tuyệt vời.', likes: 256, shares: 89 }
    ])
  },
  {
    name: 'Đà Lạt',
    location: 'Lâm Đồng, Việt Nam',
    region: 'Trung',
    category: 'Thiên nhiên & Nghỉ dưỡng',
    description: 'Thành phố sương mù mộng mơ trên cao nguyên Langbiang với rừng thông bạt ngàn, khí hậu mát mẻ quanh năm và ngàn hoa khoe sắc.',
    overview: 'Nằm trên cao nguyên Lâm Viên ở độ cao 1.500m so với mực nước biển, Đà Lạt được mệnh danh là thành phố ngàn hoa, thành phố mùa xuân vĩnh cửu. Nơi đây sở hữu khí hậu ôn đới mát mẻ trong lành cùng cảnh sắc thiên nhiên lãng mạn với những đồi thông reo trong gió, mặt hồ phẳng lặng như gương và những dải mây bồng bềnh lúc bình minh.',
    population: '425.000 người',
    area: '394 km²',
    license_plate: '49',
    phone_code: '263',
    postal_code: '67000',
    visitors: '582,100 Gody-er đã đến',
    highlights: JSON.stringify(['Đồi Chè Cầu Đất', 'Thác Datanla', 'Hồ Tuyền Lâm', 'Quảng trường Lâm Viên', 'Núi Langbiang']),
    cuisine: JSON.stringify(['Lẩu bò Ba Toa', 'Bánh ướt lòng gà', 'Bánh mì xíu mại', 'Kem bơ Thanh Thảo', 'Sữa đậu nành nóng']),
    travel_tips: 'Nên mang theo áo khoác ấm vì nhiệt độ buổi tối thường xuống dưới 16 độ C. Buổi sáng thích hợp nhất để săn mây tại Cầu Đất.',
    lat: 11.9404,
    lng: 108.4583,
    image_url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=1600&q=80',
    rating: 4.9,
    review_count: 1450,
    price_from: 800000,
    attractions: JSON.stringify([
      { name: 'Đồi Chè Cầu Đất', rating: 4.9, reviews: 1240, address: 'Xã Xuân Trường, Đà Lạt', price: 'Miễn phí', image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80', desc: 'Đồi chè xanh ngát bạt ngàn với tuabin gió và biển mây sớm tinh mơ.' },
      { name: 'Thác Datanla', rating: 4.8, reviews: 980, address: 'Đèo Prenn, Phường 3, Đà Lạt', price: '170.000 đ', image: 'https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80', desc: 'Trải nghiệm máng trượt alpine coaster xuyên rừng thông dài nhất Đông Nam Á.' },
      { name: 'Hồ Tuyền Lâm & Thiền Viện Trúc Lâm', rating: 4.9, reviews: 1450, address: 'Phường 3, Đà Lạt', price: 'Miễn phí', image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80', desc: 'Mặt hồ phẳng lặng nép mình bên rừng thông và thiền viện thanh tịnh.' },
      { name: 'Quảng trường Lâm Viên', rating: 4.7, reviews: 2100, address: 'Đường Trần Quốc Toản, Phường 10, Đà Lạt', price: 'Miễn phí', image: 'https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=600&q=80', desc: 'Biểu tượng bông hoa dã quỳ và nụ hoa Atiso khổng lồ bên hồ Xuân Hương.' }
    ]),
    articles: JSON.stringify([])
  },
  {
    name: 'Huế',
    location: 'Thừa Thiên Huế, Việt Nam',
    region: 'Trung',
    category: 'Văn hóa & Lịch sử',
    description: 'Cố đô ngàn năm di sản bên dòng sông Hương thơ mộng, lưu giữ dấu ấn vàng son của triều đại phong kiến nhà Nguyễn.',
    overview: 'Huế mang vẻ đẹp trầm mặc, hoài cổ với Đại Nội thâm nghiêm, các lăng tẩm uy nghi và nền ẩm thực cung đình lẫn dân dã tinh túy. Dòng sông Hương êm đềm, chùa Thiên Mụ thơ mộng và văn hóa triều Nguyễn huyền bí tạo nên sức hút đặc biệt đối với du khách thập phương.',
    population: '1.154.000 người',
    area: '4.902 km²',
    license_plate: '75',
    phone_code: '234',
    postal_code: '49000',
    visitors: '396,600 Gody-er đã đến',
    highlights: JSON.stringify(['Đại Nội Kinh Thành Huế', 'Chùa Thiên Mụ', 'Lăng Khải Định', 'Sông Hương & Cầu Tràng Tiền', 'Lăng Tự Đức']),
    cuisine: JSON.stringify(['Bún bò Huế', 'Cơm hến hoa chuối', 'Bánh bèo - nậm - lọc', 'Chè bột lọc heo quay']),
    travel_tips: 'Nên thuê áo dài cổ phục chụp ảnh tại Đại Nội. Trải nghiệm nghe ca Huế trên thuyền rồng sông Hương vào buổi tối rất lãng mạn.',
    lat: 16.4637,
    lng: 107.5909,
    image_url: 'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=1600&q=80',
    rating: 4.8,
    review_count: 980,
    price_from: 650000,
    attractions: JSON.stringify([
      { name: 'Đại Nội Huế (Hoàng Thành)', rating: 4.9, reviews: 2450, address: 'Đường 23/8, Phường Thuận Hòa, TP. Huế', price: '200.000 đ', image: 'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=600&q=80', desc: 'Quần thể di tích Cố đô Huế với cổng Ngọ Môn, điện Thái Hòa và Tử Cấm Thành uy nghi.' },
      { name: 'Chùa Thiên Mụ', rating: 4.8, reviews: 1890, address: 'Đồi Hà Khê, Kim Long, TP. Huế', price: 'Miễn phí', image: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=600&q=80', desc: 'Ngôi chùa cổ kính hơn 400 năm tuổi soi bóng xuống dòng sông Hương hiền hòa.' },
      { name: 'Lăng Khải Định (Ứng Lăng)', rating: 4.9, reviews: 1560, address: 'Xã Thủy Bằng, TP. Huế', price: '150.000 đ', image: 'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=600&q=80', desc: 'Đỉnh cao nghệ thuật ghép sành sứ và pha trộn kiến trúc Á - Âu độc nhất vô nhị.' }
    ]),
    articles: JSON.stringify([])
  },
  {
    name: 'Hạ Long',
    location: 'Quảng Ninh, Việt Nam',
    region: 'Bắc',
    category: 'Biển & Đảo',
    description: 'Kỳ quan thiên nhiên thế giới được UNESCO vinh danh với hàng ngàn hòn đảo đá vôi kỳ vĩ nhấp nhô trên mặt biển ngọc bích.',
    overview: 'Vịnh Hạ Long là di sản thiên nhiên thế giới nổi tiếng với hệ thống đảo đá vôi, hang động thạch nhũ lung linh và những làng chài nổi bình yên. Du thuyền ngủ đêm trên vịnh, chèo thuyền kayak qua các hang luồn là trải nghiệm tuyệt vời khó quên.',
    population: '340.000 người',
    area: '1.119 km²',
    license_plate: '14',
    phone_code: '203',
    postal_code: '20000',
    visitors: '730,400 Gody-er đã đến',
    highlights: JSON.stringify(['Vịnh Hạ Long', 'Hang Sửng Sốt', 'Đảo Ti Tốp', 'Bảo tàng Quảng Ninh', 'Vịnh Bái Tử Long']),
    cuisine: JSON.stringify(['Chả mực giã tay Hạ Long', 'Sá sùng xào tỏi', 'Sam biển', 'Bún bề bề nóng hổi']),
    travel_tips: 'Thời điểm đẹp nhất từ tháng 3 đến tháng 5 và từ tháng 9 đến tháng 11 khi trời trong xanh, nắng dịu và ít mưa bão.',
    lat: 20.9501,
    lng: 107.0734,
    image_url: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=1600&q=80',
    rating: 4.9,
    review_count: 3200,
    price_from: 1500000,
    attractions: JSON.stringify([
      { name: 'Vịnh Hạ Long & Hang Sửng Sốt', rating: 4.9, reviews: 3100, address: 'TP. Hạ Long, Quảng Ninh', price: '290.000 đ', image: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80', desc: 'Kỳ quan đá vôi muôn hình vạn trạng giữa lòng biển xanh ngọc.' },
      { name: 'Đảo Ti Tốp', rating: 4.8, reviews: 1840, address: 'Vịnh Hạ Long, Quảng Ninh', price: 'Bao gồm trong vé vịnh', image: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80', desc: 'Bãi tắm cát trắng mịn hình vành trăng khuyết và đỉnh núi ngắm toàn cảnh 360 độ.' },
      { name: 'Bảo tàng Quảng Ninh', rating: 4.9, reviews: 2600, address: 'Trần Quốc Nghiễn, Tuần Châu, TP. Hạ Long', price: '40.000 đ', image: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80', desc: 'Công trình kiến trúc kính đen huyền bí lấy cảm hứng từ than đá.' }
    ]),
    articles: JSON.stringify([])
  },
  {
    name: 'Phú Quốc',
    location: 'Kiên Giang, Việt Nam',
    region: 'Nam',
    category: 'Biển & Đảo',
    description: 'Đảo ngọc thiên đường với những bãi biển cát trắng mịn màng, hoàng hôn rực rỡ nhất Việt Nam và khu nghỉ dưỡng đẳng cấp.',
    overview: 'Phú Quốc là hòn đảo lớn nhất Việt Nam nằm trong vịnh Thái Lan. Nơi đây quyến rũ du khách bởi những bãi biển hoang sơ tuyệt đẹp như Bãi Sao, Bãi Khem, hệ sinh thái san hô rực rỡ và đặc sản hồ tiêu, nước mắm truyền thống vang danh.',
    population: '146.000 người',
    area: '589 km²',
    license_plate: '68',
    phone_code: '297',
    postal_code: '92000',
    visitors: '680,200 Gody-er đã đến',
    highlights: JSON.stringify(['Bãi Sao', 'Cáp treo Hòn Thơm', 'Thị trấn Hoàng Hôn Sunset Town', 'VinWonders & Safari', 'Làng chài Rạch Vẹm']),
    cuisine: JSON.stringify(['Gỏi cá trích', 'Bún quậy Kiến Xây', 'Còi biên mai nướng', 'Nước mắm truyền thống']),
    travel_tips: 'Mùa khô từ tháng 11 đến tháng 4 năm sau là mùa đẹp nhất ở Phú Quốc với biển êm dịu, nước xanh ngọc trong vắt.',
    lat: 10.2899,
    lng: 103.9840,
    image_url: 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=1600&q=80',
    rating: 4.8,
    review_count: 1890,
    price_from: 1200000,
    attractions: JSON.stringify([
      { name: 'Bãi Sao Phú Quốc', rating: 4.8, reviews: 1890, address: 'Ấp Bãi Sao, An Thới, TP. Phú Quốc', price: 'Miễn phí', image: 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=600&q=80', desc: 'Bãi biển cát trắng mịn như kem và nước trong vắt phẳng lặng.' },
      { name: 'Cáp treo Hòn Thơm', rating: 4.9, reviews: 2450, address: 'Ga An Thới, Phú Quốc', price: '650.000 đ', image: 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=600&q=80', desc: 'Tuyến cáp treo vượt biển 3 dây dài nhất thế giới ngắm toàn cảnh quần đảo An Thới.' }
    ]),
    articles: JSON.stringify([])
  },
  {
    name: 'Hội An',
    location: 'Quảng Nam, Việt Nam',
    region: 'Trung',
    category: 'Văn hóa & Lịch sử',
    description: 'Thương cảng cổ thế kỷ 16 với những mái ngói rêu phong, phố đèn lồng lung linh và không gian hoài niệm say đắm lòng người.',
    overview: 'Đô thị cổ Hội An là Di sản Văn hóa Thế giới với vẻ đẹp mộc mạc của những ngôi nhà cổ tường vàng, hoa giấy nở rực rỡ và nhịp sống bình dị bên dòng sông Hoài thơ mộng.',
    population: '152.000 người',
    area: '61.4 km²',
    license_plate: '92',
    phone_code: '235',
    postal_code: '56000',
    visitors: '820,300 Gody-er đã đến',
    highlights: JSON.stringify(['Chùa Cầu', 'Phố cổ đèn lồng', 'Rừng dừa Bảy Mẫu', 'Làng gốm Thanh Hà', 'Biển An Bàng']),
    cuisine: JSON.stringify(['Cao lầu Hội An', 'Cơm gà bà Buội', 'Mì Quảng', 'Bánh mì Phượng', 'Nước Mót thảo mộc']),
    travel_tips: 'Nên đi dạo phố cổ lúc hoàng hôn khi đèn lồng bắt đầu thắp sáng và thả đèn hoa đăng trên sông Hoài.',
    lat: 15.8801,
    lng: 108.3380,
    image_url: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=1600&q=80',
    rating: 4.9,
    review_count: 2150,
    price_from: 600000,
    attractions: JSON.stringify([
      { name: 'Chùa Cầu (Lai Viễn Kiều)', rating: 4.9, reviews: 2180, address: 'Đường Nguyễn Thị Minh Khai, Hội An', price: 'Miễn phí', image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=600&q=80', desc: 'Cây cầu gỗ cổ kính biểu tượng giao thoa văn hóa Việt - Nhật hơn 400 năm.' },
      { name: 'Rừng dừa Bảy Mẫu Cẩm Thanh', rating: 4.8, reviews: 1120, address: 'Xã Cẩm Thanh, Hội An', price: '150.000 đ', image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=600&q=80', desc: 'Trải nghiệm chèo thuyền thúng xoay điêu luyện giữa rừng dừa nước bạt ngàn.' }
    ]),
    articles: JSON.stringify([])
  },
  {
    name: 'Đà Nẵng',
    location: 'Đà Nẵng, Việt Nam',
    region: 'Trung',
    category: 'Biển & Đảo',
    description: 'Thành phố đáng sống nhất Việt Nam với bãi biển Mỹ Khê xinh đẹp, cầu Rồng phun lửa và khu du lịch Bà Nà Hills tuyệt mỹ.',
    overview: 'Đà Nẵng là trung tâm kinh tế du lịch lớn nhất miền Trung. Thành phố sở hữu bãi biển Mỹ Khê từng lọt top đẹp nhất hành tinh, bán đảo Sơn Trà hoang sơ và Cầu Vàng Bà Nà Hills vang danh khắp thế giới.',
    population: '1.220.000 người',
    area: '1.285 km²',
    license_plate: '43',
    phone_code: '236',
    postal_code: '55000',
    visitors: '915,000 Gody-er đã đến',
    highlights: JSON.stringify(['Cầu Vàng Bà Nà Hills', 'Bãi biển Mỹ Khê', 'Bán đảo Sơn Trà & Chùa Linh Ứng', 'Cầu Rồng', 'Ngũ Hành Sơn']),
    cuisine: JSON.stringify(['Bánh tráng cuốn thịt heo hai đầu da', 'Mì Quảng ếch', 'Gỏi cá Nam Ô', 'Bún chả cá Đà Nẵng']),
    travel_tips: 'Cuối tuần lúc 21h00 hãy đến Cầu Rồng để chiêm ngưỡng màn phun lửa và phun nước độc đáo.',
    lat: 16.0544,
    lng: 108.2022,
    image_url: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=1600&q=80',
    rating: 4.9,
    review_count: 2890,
    price_from: 950000,
    attractions: JSON.stringify([
      { name: 'Cầu Vàng Bà Nà Hills', rating: 4.9, reviews: 3400, address: 'Xã Hòa Ninh, Hòa Vang, Đà Nẵng', price: '900.000 đ', image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=600&q=80', desc: 'Bàn tay khổng lồ nâng đỡ dải lụa vàng giữa mây trời chốn bồng lai.' },
      { name: 'Bán đảo Sơn Trà & Chùa Linh Ứng', rating: 4.8, reviews: 2100, address: 'Bán đảo Sơn Trà, Đà Nẵng', price: 'Miễn phí', image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=600&q=80', desc: 'Tượng Phật Bà Quan Âm cao 67m ngắm nhìn toàn cảnh biển Đà Nẵng.' }
    ]),
    articles: JSON.stringify([])
  },
  {
    name: 'Nha Trang',
    location: 'Khánh Hòa, Việt Nam',
    region: 'Trung',
    category: 'Biển & Đảo',
    description: 'Vịnh biển đẹp top thế giới với bờ cát vàng mịn màng, nước xanh như ngọc và đời sống về đêm sôi động.',
    overview: 'Thành phố biển Nha Trang nổi tiếng với vịnh biển thơ mộng, các đảo san hô tuyệt đẹp như Hòn Mun, Hòn Tằm, tháp bà Ponagar cổ kính và khu vui chơi VinWonders đẳng cấp.',
    population: '535.000 người',
    area: '251 km²',
    license_plate: '79',
    phone_code: '258',
    postal_code: '65000',
    visitors: '610,000 Gody-er đã đến',
    highlights: JSON.stringify(['VinWonders Nha Trang', 'Tháp Bà Ponagar', 'Hòn Mun & Hòn Tằm', 'Viện Hải dương học', 'Bãi Dài']),
    cuisine: JSON.stringify(['Nem nướng Ninh Hòa', 'Bún sứa Nha Trang', 'Bánh căn hải sản', 'Bò nướng Lạc Cảnh']),
    travel_tips: 'Thời điểm du lịch đẹp nhất từ tháng 1 đến tháng 8, trời trong xanh và biển êm ả.',
    lat: 12.2388,
    lng: 109.1967,
    image_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=80',
    rating: 4.7,
    review_count: 2340,
    price_from: 900000,
    attractions: JSON.stringify([
      { name: 'VinWonders Nha Trang (Hòn Tre)', rating: 4.9, reviews: 2900, address: 'Đảo Hòn Tre, Vĩnh Nguyên, Nha Trang', price: '880.000 đ', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80', desc: 'Công viên giải trí kỷ lục với bánh xe bầu trời và vịnh phao nổi lớn nhất thế giới.' },
      { name: 'Tháp Bà Ponagar', rating: 4.8, reviews: 1950, address: 'Đường 2/4, Vĩnh Phước, Nha Trang', price: '30.000 đ', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80', desc: 'Quần thể đền tháp Chăm Pa cổ kính trên đồi Cù Lao.' }
    ]),
    articles: JSON.stringify([])
  },
  {
    name: 'Ninh Bình',
    location: 'Ninh Bình, Việt Nam',
    region: 'Bắc',
    category: 'Thiên nhiên & Nghỉ dưỡng',
    description: 'Cố đô Hoa Lư lịch sử cùng di sản kép Tràng An - Tam Cốc với non nước hữu tình tựa bức tranh thủy mặc.',
    overview: 'Ninh Bình được ví như "Hạ Long trên cạn" với những dãy núi đá vôi sừng sững bên dòng sông Ngô Đồng uốn lượn, hang Múa với góc check-in triệu like và ngôi chùa Bái Đính nguy nga tráng lệ.',
    population: '982.000 người',
    area: '1.387 km²',
    license_plate: '35',
    phone_code: '229',
    postal_code: '43000',
    visitors: '480,000 Gody-er đã đến',
    highlights: JSON.stringify(['Quần thể danh thắng Tràng An', 'Hang Múa', 'Chùa Bái Đính', 'Tam Cốc - Bích Động', 'Cố đô Hoa Lư']),
    cuisine: JSON.stringify(['Thịt dê núi Ninh Bình', 'Cơm cháy chà bông', 'Ốc núi đá', 'Xôi trứng kiến']),
    travel_tips: 'Mùa lúa chín Tam Cốc vào cuối tháng 5 đến đầu tháng 6 là thời điểm vàng để chụp ảnh.',
    lat: 20.2506,
    lng: 105.9745,
    image_url: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=1600&q=80',
    rating: 4.9,
    review_count: 1980,
    price_from: 750000,
    attractions: JSON.stringify([
      { name: 'Quần thể danh thắng Tràng An', rating: 4.9, reviews: 2600, address: 'Huyện Hoa Lư, Ninh Bình', price: '250.000 đ', image: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=600&q=80', desc: 'Di sản thế giới kép với hành trình chèo thuyền qua các hang động kỳ thú.' },
      { name: 'Hang Múa', rating: 4.8, reviews: 1800, address: 'Thôn Khê Đầu Hạ, Hoa Lư, Ninh Bình', price: '100.000 đ', image: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=600&q=80', desc: 'Nấc thang lên thiên đường với tượng rồng đá uốn lượn ngắm trọn Tam Cốc.' }
    ]),
    articles: JSON.stringify([])
  },
  {
    name: 'Hà Nội',
    location: 'Hà Nội, Việt Nam',
    region: 'Bắc',
    category: 'Văn hóa & Lịch sử',
    description: 'Thủ đô ngàn năm văn hiến với 36 phố phường rêu phong, Hồ Gươm cổ kính và nét văn hóa ẩm thực tinh hoa đất Tràng An.',
    overview: 'Trái tim của cả nước lưu giữ trầm tích lịch sử hàng ngàn năm cùng không gian văn hóa đậm đà bản sắc. Từ Hồ Gươm, cầu Long Biên chứng nhân lịch sử đến những con ngõ nhỏ thơm lừng mùi phở bò gia truyền.',
    population: '8.435.000 người',
    area: '3.359 km²',
    license_plate: '29 - 33',
    phone_code: '24',
    postal_code: '10000',
    visitors: '1,250,000 Gody-er đã đến',
    highlights: JSON.stringify(['Hồ Hoàn Kiếm & Đền Ngọc Sơn', 'Phố cổ 36 phố phường', 'Văn Miếu Quốc Tử Giám', 'Hoàng thành Thăng Long', 'Cầu Long Biên']),
    cuisine: JSON.stringify(['Phở bò Hà Nội', 'Bún chả Hương Liên', 'Bún đậu mắm tôm', 'Cà phê trứng Giảng', 'Chả cá Lã Vọng']),
    travel_tips: 'Mùa thu Hà Nội từ tháng 9 đến tháng 11 là mùa lãng mạn nhất với gió heo may và hương hoa sữa nồng nàn.',
    lat: 21.0285,
    lng: 105.8542,
    image_url: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=1600&q=80',
    rating: 4.8,
    review_count: 3890,
    price_from: 500000,
    attractions: JSON.stringify([
      { name: 'Hồ Hoàn Kiếm & Đền Ngọc Sơn', rating: 4.8, reviews: 2890, address: 'Quận Hoàn Kiếm, Hà Nội', price: '30.000 đ', image: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=600&q=80', desc: 'Trái tim của thủ đô ngàn năm văn hiến với cầu Thê Húc đỏ son.' },
      { name: 'Văn Miếu Quốc Tử Giám', rating: 4.9, reviews: 1870, address: '58 Quốc Tử Giám, Đống Đa, Hà Nội', price: '30.000 đ', image: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=600&q=80', desc: 'Trường đại học đầu tiên của Việt Nam lưu giữ 82 bia tiến sĩ.' }
    ]),
    articles: JSON.stringify([])
  },
  {
    name: 'Sa Pa',
    location: 'Lào Cai, Việt Nam',
    region: 'Bắc',
    category: 'Thiên nhiên & Nghỉ dưỡng',
    description: 'Thị xã trong mây nơi nóc nhà Đông Dương Fansipan sừng sững, những thửa ruộng bậc thang kỳ vĩ và bản sắc văn hóa vùng cao.',
    overview: 'Nằm ở độ cao 1.600m, Sa Pa quyến rũ bởi cảnh quan núi rừng Tây Bắc hùng vĩ, mây mù bao phủ quanh năm, đỉnh Fansipan 3.143m và chợ phiên rực rỡ sắc màu thổ cẩm của đồng bào dân tộc H’Mông, Dao.',
    population: '82.000 người',
    area: '681 km²',
    license_plate: '24',
    phone_code: '214',
    postal_code: '33000',
    visitors: '540,000 Gody-er đã đến',
    highlights: JSON.stringify(['Đỉnh Fansipan', 'Bản Cát Cát', 'Thung lũng Mường Hoa', 'Đèo Ô Quy Hồ', 'Nhà thờ đá Sa Pa']),
    cuisine: JSON.stringify(['Lẩu cá hồi - cá tầm', 'Thắng cố ngựa', 'Thịt lợn cắp nách nướng', 'Cơm lam nướng than']),
    travel_tips: 'Mùa lúa chín vào tháng 9-10; mùa hoa mận hoa đào nở rộ từ tháng 12 đến tháng 2; săn tuyết rơi vào đỉnh điểm mùa đông.',
    lat: 22.3364,
    lng: 103.8438,
    image_url: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=1600&q=80',
    rating: 4.8,
    review_count: 2200,
    price_from: 850000,
    attractions: JSON.stringify([
      { name: 'Đỉnh Fansipan', rating: 4.9, reviews: 3100, address: 'Thị xã Sa Pa, Lào Cai', price: '850.000 đ', image: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=600&q=80', desc: 'Chạm tay vào cột mốc Nóc nhà Đông Dương ở độ cao 3.143m.' },
      { name: 'Bản Cát Cát', rating: 4.7, reviews: 1980, address: 'Xã San Sả Hồ, Sa Pa', price: '90.000 đ', image: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=600&q=80', desc: 'Bản làng cổ của người H’Mông bên dòng thác Tiên Sa thơ mộng.' }
    ]),
    articles: JSON.stringify([])
  }
];

// Tiến hành Upsert vào Database
allDestinations.forEach(d => {
  const exist = db.prepare('SELECT id FROM destinations WHERE name = ?').get(d.name);
  if (exist) {
    db.prepare(`UPDATE destinations SET 
      location = @location, region = @region, category = @category, description = @description,
      overview = @overview, highlights = @highlights, cuisine = @cuisine, travel_tips = @travel_tips,
      lat = @lat, lng = @lng, image_url = @image_url, banner_url = @banner_url, population = @population,
      area = @area, license_plate = @license_plate, phone_code = @phone_code, postal_code = @postal_code,
      attractions = @attractions, rating = @rating, review_count = @review_count, price_from = @price_from,
      articles = COALESCE(@articles, articles)
      WHERE id = ?`).run({ ...d }, exist.id);
    console.log(`Updated: ${d.name} (ID: ${exist.id})`);
  } else {
    db.prepare(`INSERT INTO destinations 
      (name, location, region, category, description, overview, highlights, cuisine, travel_tips, lat, lng, image_url, banner_url, population, area, license_plate, phone_code, postal_code, attractions, articles, rating, review_count, price_from)
      VALUES
      (@name, @location, @region, @category, @description, @overview, @highlights, @cuisine, @travel_tips, @lat, @lng, @image_url, @banner_url, @population, @area, @license_plate, @phone_code, @postal_code, @attractions, @articles, @rating, @review_count, @price_from)
    `).run(d);
    console.log(`Inserted: ${d.name}`);
  }
});

console.log('✅ Cập nhật thành công toàn bộ điểm đến chuẩn Gody.vn!');
