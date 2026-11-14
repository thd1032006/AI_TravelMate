/**
 * AI TravelMate - Shared Demo Data
 * Cung cấp dữ liệu mẫu nhất quán giữa các trang
 */

window.DEMO_DATA = {
  currentUser: {
    id: 1,
    name: 'Nguyễn Minh',
    email: 'demo@travelmate.vn',
    avatar: 'N',
    role: 'user',
    bio: 'Yêu thích du lịch tự túc, khám phá thiên nhiên và trải nghiệm ẩm thực bản địa.',
    preferences: {
      travelStyle: 'Nghỉ dưỡng & Khám phá',
      pace: 'Cân bằng',
      budgetRange: 'Trung bình',
      interests: ['Thiên nhiên', 'Ẩm thực', 'Chụp ảnh', 'Cà phê']
    }
  },

  destinations: [
    {
      id: 1,
      name: 'Đà Lạt',
      location: 'Lâm Đồng, Việt Nam',
      category: 'Thiên nhiên & Nghỉ dưỡng',
      description: 'Thành phố ngàn hoa với khí hậu se lạnh ôn hòa quanh năm, rừng thông reo vi vu và các đồi chè mộng mơ.',
      overview: 'Đà Lạt là điểm đến lý tưởng cho những ai tìm kiếm sự bình yên giữa thiên nhiên trong lành, sương mai lãng đãng và nhịp sống chậm rãi.',
      highlights: ['Đồi Chè Cầu Đất', 'Thác Datanla', 'Hồ Tuyền Lâm & Thiền Viện', 'Quảng Trường Lâm Viên'],
      cuisine: ['Bánh tráng nướng', 'Lẩu bò Ba Toa', 'Bánh mì xíu mại', 'Kem bơ Thanh Thảo', 'Dâu tây tươi'],
      travelTips: 'Thời điểm đẹp nhất từ tháng 11 đến tháng 4. Nên chuẩn bị áo ấm vì nhiệt độ về đêm có thể giảm xuống 14-16°C.',
      lat: 11.9465,
      lng: 108.4419,
      imageUrl: 'https://images.unsplash.com/photo-1573407781507-82536b4c2746?w=800&q=80',
      rating: 4.8,
      reviewCount: 1240,
      priceFrom: '800.000'
    },
    {
      id: 2,
      name: 'Hội An',
      location: 'Quảng Nam, Việt Nam',
      category: 'Văn hóa & Lịch sử',
      description: 'Thương cảng cổ hơn 400 năm tuổi được UNESCO công nhận, nổi tiếng với phố đèn lồng lung linh và ẩm thực nức tiếng.',
      overview: 'Hội An giữ trọn vẹn nét kiến trúc giao thoa Việt - Nhật - Hoa độc đáo với những mái ngói rêu phong, con hẻm vàng và dòng sông Hoài thơ mộng.',
      highlights: ['Chùa Cầu', 'Phố Cổ Hội An', 'Làng gốm Thanh Hà', 'Rừng dừa Bảy Mẫu', 'Biển An Bàng'],
      cuisine: ['Cao Lầu', 'Mì Quảng', 'Cơm gà Bà Buội', 'Bánh mì Phượng', 'Nước mót thảo mộc'],
      travelTips: 'Nên ghé thăm vào ngày rằm âm lịch để ngắm lễ hội thả hoa đăng lung linh không dùng điện.',
      lat: 15.8801,
      lng: 108.3380,
      imageUrl: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80',
      rating: 4.9,
      reviewCount: 2180,
      priceFrom: '600.000'
    },
    {
      id: 3,
      name: 'Phú Quốc',
      location: 'Kiên Giang, Việt Nam',
      category: 'Biển & Nghỉ dưỡng',
      description: 'Hòn đảo ngọc với bãi biển cát trắng mịn màng, nước trong vắt và hoàng hôn rực rỡ nhất Việt Nam.',
      overview: 'Phú Quốc quy tụ những resort đẳng cấp quốc tế, tổ hợp vui chơi Grand World và cáp treo vượt biển dài nhất thế giới.',
      highlights: ['Bãi Sao', 'Cáp treo Hòn Thơm', 'Thị trấn Hoàng Hôn Sunset Town', 'Chợ đêm Phú Quốc'],
      cuisine: ['Bún quậy Kiến Xây', 'Gỏi cá trích', 'Nhum nướng mỡ hành', 'Hải sản Hàm Ninh'],
      travelTips: 'Mùa khô từ tháng 11 đến tháng 4 là thời gian biển êm, sóng lặng và nắng đẹp nhất.',
      lat: 10.2899,
      lng: 103.9840,
      imageUrl: 'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?w=800&q=80',
      rating: 4.7,
      reviewCount: 1890,
      priceFrom: '1.200.000'
    },
    {
      id: 4,
      name: 'Hạ Long',
      location: 'Quảng Ninh, Việt Nam',
      category: 'Thiên nhiên & Kỳ quan',
      description: 'Di sản Thiên nhiên Thế giới với hàng nghìn đảo đá vôi kỳ vĩ trồi lên từ mặt vịnh xanh ngọc bích.',
      overview: 'Trải nghiệm du thuyền qua đêm trên vịnh, chèo thuyền kayak qua các hang động kỳ ảo và ngắm bình minh trên boong tàu.',
      highlights: ['Hang Sửng Sốt', 'Đảo Ti Tốp', 'Làng chài Cửa Vạn', 'Vịnh Lan Hạ'],
      cuisine: ['Chả mực giã tay Hạ Long', 'Sá sùng', 'Hàu nướng phô mai', 'Bún bề bề'],
      travelTips: 'Thời điểm lý tưởng nhất là tháng 3 - 5 và tháng 9 - 11 khi trời trong xanh, ít mưa bão.',
      lat: 20.9101,
      lng: 107.1839,
      imageUrl: 'https://images.unsplash.com/photo-1573490529643-e3d0d2f1a1db?w=800&q=80',
      rating: 4.8,
      reviewCount: 3200,
      priceFrom: '1.500.000'
    },
    {
      id: 5,
      name: 'Hà Nội',
      location: 'Hà Nội, Việt Nam',
      category: 'Văn hóa & Ẩm thực',
      description: 'Thủ đô ngàn năm văn hiến cổ kính, 36 phố phường nhộn nhịp cùng tinh hoa văn hóa ẩm thực truyền thống.',
      overview: 'Hà Nội cuốn hút du khách bởi vẻ đẹp cổ kính xen lẫn hiện đại, hồ Gươm tĩnh lặng và những quán cà phê đường tàu độc đáo.',
      highlights: ['Hồ Hoàn Kiếm & Đền Ngọc Sơn', 'Phố Cổ Hà Nội', 'Lăng Chủ tịch Hồ Chí Minh', 'Văn Miếu Quốc Tử Giám'],
      cuisine: ['Phở bò Bát Đàn', 'Bún chả Hương Liên', 'Chả cá Lã Vọng', 'Cà phê trứng Giảng'],
      travelTips: 'Mùa thu (tháng 9 - 11) là thời điểm Hà Nội đẹp nhất với hương hoa sữa và tiết trời hanh hao dịu mát.',
      lat: 21.0285,
      lng: 105.8542,
      imageUrl: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=800&q=80',
      rating: 4.7,
      reviewCount: 2890,
      priceFrom: '400.000'
    },
    {
      id: 6,
      name: 'Sa Pa',
      location: 'Lào Cai, Việt Nam',
      category: 'Thiên nhiên & Trekking',
      description: 'Thị trấn trong sương với những thửa ruộng bậc thang kỳ vĩ uốn lượn và đỉnh Fansipan nóc nhà Đông Dương.',
      overview: 'Sa Pa là thánh địa trekking và khám phá văn hóa bản địa độc đáo của đồng bào H\'Mông, Dao Đỏ, Tày.',
      highlights: ['Đỉnh Fansipan', 'Bản Cát Cát', 'Thung lũng Mường Hoa', 'Đèo Ô Quy Hồ'],
      cuisine: ['Thắng cố', 'Lẩu cá hồi', 'Thịt lợn cắp nách nướng', 'Cơm lam', 'Rau cải mèo'],
      travelTips: 'Mùa lúa chín vàng tháng 9 - 10 hoặc mùa săn mây, ngắm băng tuyết tháng 12 - 1.',
      lat: 22.3364,
      lng: 103.8438,
      imageUrl: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80',
      rating: 4.6,
      reviewCount: 1560,
      priceFrom: '700.000'
    },
    {
      id: 7,
      name: 'Nha Trang',
      location: 'Khánh Hòa, Việt Nam',
      category: 'Biển & Thể thao nước',
      description: 'Vịnh biển đẹp top thế giới với bờ cát vàng mịn màng, nước xanh như ngọc và đời sống về đêm sôi động.',
      overview: 'Nha Trang hoàn hảo cho kỳ nghỉ kết hợp tắm biển, lặn ngắm san hô, tắm bùn khoáng nóng và vui chơi giải trí cao cấp.',
      highlights: ['VinWonders Nha Trang', 'Tháp Bà Ponagar', 'Viện Hải dương học', 'Vịnh Ninh Vân'],
      cuisine: ['Bún sứa Nha Trang', 'Nem nướng Ninh Hòa', 'Bánh căn mực', 'Hải sản làng chài'],
      travelTips: 'Nắng ấm quanh năm, đẹp nhất từ tháng 1 đến tháng 8.',
      lat: 12.2388,
      lng: 109.1967,
      imageUrl: 'https://images.unsplash.com/photo-1570366583862-f91883984fde?w=800&q=80',
      rating: 4.5,
      reviewCount: 2340,
      priceFrom: '900.000'
    },
    {
      id: 8,
      name: 'Huế',
      location: 'Thừa Thiên Huế, Việt Nam',
      category: 'Lịch sử & Ẩm thực',
      description: 'Cố đô thanh bình bên dòng sông Hương thơ mộng, lưu giữ quần thể di tích Cố đô và nhã nhạc cung đình Huế.',
      overview: 'Huế mang vẻ đẹp trầm mặc, hoài cổ với Đại Nội thâm nghiêm, các lăng tẩm uy nghi và nền ẩm thực cung đình lẫn dân dã tinh túy.',
      highlights: ['Đại Nội Huế', 'Chùa Thiên Mụ', 'Lăng Khải Định', 'Sông Hương & Cầu Tràng Tiền'],
      cuisine: ['Bún bò Huế', 'Cơm hến', 'Bánh bèo, nậm, lọc', 'Chè bột lọc heo quay'],
      travelTips: 'Nên đi xích lô dạo quanh thành phố hoặc thuê áo dài cổ phục chụp ảnh tại Đại Nội.',
      lat: 16.4637,
      lng: 107.5909,
      imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
      rating: 4.7,
      reviewCount: 1720,
      priceFrom: '500.000'
    }
  ]
};
};
