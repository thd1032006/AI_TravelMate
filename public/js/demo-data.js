/**
 * AI TravelMate - Shared Demo Data
 * Cung cấp dữ liệu mẫu nhất quán giữa các trang
 */

window.DEMO_DATA = {
  currentUser: null,

  destinations: [
  {
    "id": 1,
    "name": "Hà Nội",
    "location": "Thành phố Hà Nội, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "description": "Hà Nội là Thủ đô của nước Cộng hòa xã hội chủ nghĩa Việt Nam, đồng thời là trung tâm chính trị, hành chính, kinh tế, văn hóa, giáo dục và khoa học lớn của cả nước. Thành phố nổi tiếng với lịch sử hơn một nghìn năm, hệ thống di tích lịch sử phong phú, kiến trúc cổ kính, những khu phố buôn bán truyền thống và nền ẩm thực đặc sắc của vùng đồng bằng Bắc Bộ.\n\nHà Nội mang trong mình sự kết hợp giữa nét đẹp truyền thống và nhịp sống hiện đại. Khu vực trung tâm nổi bật với Hồ Hoàn Kiếm, phố cổ, Hoàng thành Thăng Long, Văn Miếu – Quốc Tử Giám và các công trình kiến trúc Pháp. Trong khi đó, khu vực ngoại thành sở hữu nhiều cảnh quan thiên nhiên, làng cổ, làng nghề và không gian văn hóa truyền thống như Ba Vì, Đường Lâm, Bát Tràng, Vạn Phúc.\n\nĐây là điểm đến phù hợp với nhiều loại hình du lịch: tham quan di sản, khám phá văn hóa, du lịch tâm linh, trải nghiệm làng nghề, thưởng thức ẩm thực và nghỉ dưỡng sinh thái.",
    "overview": "Hà Nội là Thủ đô của nước Cộng hòa xã hội chủ nghĩa Việt Nam, đồng thời là trung tâm chính trị, hành chính, kinh tế, văn hóa, giáo dục và khoa học lớn của cả nước. Thành phố nổi tiếng với lịch sử hơn một nghìn năm, hệ thống di tích lịch sử phong phú, kiến trúc cổ kính, những khu phố buôn bán truyền thống và nền ẩm thực đặc sắc của vùng đồng bằng Bắc Bộ.\n\nHà Nội mang trong mình sự kết hợp giữa nét đẹp truyền thống và nhịp sống hiện đại. Khu vực trung tâm nổi bật với Hồ Hoàn Kiếm, phố cổ, Hoàng thành Thăng Long, Văn Miếu – Quốc Tử Giám và các công trình kiến trúc Pháp. Trong khi đó, khu vực ngoại thành sở hữu nhiều cảnh quan thiên nhiên, làng cổ, làng nghề và không gian văn hóa truyền thống như Ba Vì, Đường Lâm, Bát Tràng, Vạn Phúc.\n\nĐây là điểm đến phù hợp với nhiều loại hình du lịch: tham quan di sản, khám phá văn hóa, du lịch tâm linh, trải nghiệm làng nghề, thưởng thức ẩm thực và nghỉ dưỡng sinh thái.",
    "highlights": [
      "Hồ Hoàn Kiếm",
      "Phố cổ Hà Nội",
      "Văn Miếu – Quốc Tử Giám",
      "Hoàng thành Thăng Long",
      "Lăng Chủ tịch Hồ Chí Minh và Quảng trường Ba Đình",
      "Hồ Tây và chùa Trấn Quốc",
      "Chùa Hương",
      "Làng cổ Đường Lâm",
      "Làng gốm Bát Tràng",
      "Vườn quốc gia Ba Vì",
      "Làng lụa Vạn Phúc",
      "Làng hương Quảng Phú Cầu"
    ],
    "cuisine": [
      {
        "name": "Phở Hà Nội",
        "desc": "Món ăn nổi tiếng với nước dùng được ninh từ xương trong nhiều giờ, có vị ngọt tự nhiên. Bánh phở mềm, kết hợp với thịt bò hoặc thịt gà, hành lá và các loại rau thơm."
      },
      {
        "name": "Bún chả",
        "desc": "Gồm thịt lợn được tẩm ướp rồi nướng trên than hoa, ăn kèm bún, rau sống và nước chấm chua ngọt. Hương thơm của thịt nướng là điểm đặc trưng của món ăn."
      },
      {
        "name": "Chả cá Hà Nội",
        "desc": "Cá được cắt miếng, tẩm ướp nghệ và các loại gia vị, sau đó chiên hoặc đảo nóng với thì là, hành lá. Món ăn thường dùng cùng bún, lạc rang và mắm tôm."
      },
      {
        "name": "Bún thang",
        "desc": "Món bún có nước dùng thanh, kết hợp nhiều nguyên liệu như thịt gà, giò lụa, trứng tráng thái sợi và nấm hương. Đây là món ăn thể hiện sự cầu kỳ trong ẩm thực Hà Nội."
      },
      {
        "name": "Bánh cuốn Thanh Trì",
        "desc": "Bánh được tráng mỏng, mềm, có thể ăn cùng chả quế, hành phi và nước mắm pha."
      },
      {
        "name": "Bún riêu cua",
        "desc": "Nước dùng có vị chua dịu từ cà chua, kết hợp riêu cua đồng, đậu phụ và các loại rau ăn kèm."
      },
      {
        "name": "Bánh tôm Hồ Tây",
        "desc": "Tôm được phủ lớp bột rồi chiên vàng giòn, thường ăn cùng rau sống và nước chấm."
      },
      {
        "name": "Bún ốc",
        "desc": "Nổi bật với nước dùng chua thanh, ốc giòn, cà chua và các loại rau thơm. Đặc sản và quà tặng:"
      },
      {
        "name": "Cốm làng Vòng",
        "desc": "Làm từ lúa nếp non, có màu xanh tự nhiên, mùi thơm dịu và vị dẻo ngọt."
      },
      {
        "name": "Chả cốm",
        "desc": "Kết hợp cốm non với thịt lợn xay, tạo nên món ăn có lớp ngoài thơm và phần bên trong mềm dẻo."
      },
      {
        "name": "Ô mai Hà Nội",
        "desc": "Được chế biến từ nhiều loại quả, có đủ hương vị chua, cay, ngọt và mặn."
      },
      {
        "name": "Bánh phu thê",
        "desc": "Loại bánh truyền thống thường xuất hiện trong lễ cưới hỏi, có lớp vỏ dẻo và nhân đậu xanh."
      },
      {
        "name": "Trà sen Tây Hồ",
        "desc": "Trà được ướp với hương sen, có mùi thơm nhẹ và vị thanh."
      },
      {
        "name": "Giò chả Ước Lễ",
        "desc": "Nổi tiếng với kỹ thuật chế biến truyền thống, có độ giòn và vị đậm đà."
      }
    ],
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\nMùa thu từ tháng 9 đến tháng 11 là thời gian thuận lợi nhất để khám phá Hà Nội với tiết trời heo may mát mẻ, nắng vàng dịu và hương hoa sữa nồng nàn. Mùa xuân từ tháng 2 đến tháng 4 phù hợp cho những chuyến du lịch văn hóa, tâm linh, tham quan đình chùa cổ kính và trẩy hội đầu năm.\n\n7.2. Phương tiện di chuyển\nĐến Hà Nội: Du khách có thể dễ dàng đến Hà Nội bằng đường hàng không qua Cảng hàng không quốc tế Nội Bài, đường sắt tới Ga Hà Nội, hoặc xe khách liên tỉnh đến các bến xe Mỹ Đình, Giáp Bát, Nước Ngầm, Gia Lâm.\nTrong thành phố: Hệ thống phương tiện công cộng gồm xe buýt, tàu điện đô thị (tuyến Cát Linh – Hà Đông, tuyến Nhổn – Ga Hà Nội), taxi, xe công nghệ và dịch vụ xe đạp công cộng phủ sóng rộng khắp. Khu vực phố cổ rất lý tưởng để đi bộ và khám phá ngõ ngách.\nĐến ngoại thành: Nên lựa chọn xe buýt chuyên tuyến, taxi, xe ô tô cá nhân hoặc thuê xe máy khi tham quan Ba Vì, Làng cổ Đường Lâm, Chùa Hương và các làng nghề.\n\n7.3. Mạng và Internet\nHạ tầng viễn thông phát triển mạnh mẽ với sóng 4G/5G phủ sóng toàn bộ nội đô và ngoại thành từ các nhà mạng Viettel, VinaPhone, MobiFone. Hầu hết các khách sạn, quán cà phê, nhà hàng và địa điểm công cộng đều cung cấp Wi-Fi miễn phí.\n\n7.4. Tiền tệ và chi phí\nSử dụng Việt Nam đồng (VND). Thẻ ngân hàng, mã QR (VietQR) và ví điện tử được chấp nhận tại hầu hết các cơ sở kinh doanh, nhà hàng, quán ăn từ bình dân đến cao cấp. Nên mang theo một lượng tiền mặt vừa phải khi mua sắm tại chợ truyền thống và hàng quán vỉa hè.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không thể bỏ lỡ Phở Hà Nội, Bún chả nướng than hoa, Chả cá Lã Vọng, Bún thang, Bánh cuốn Thanh Trì, Bún riêu cua bắp bò, Cốm Làng Vòng, Bánh cốm Hàng Than, Ô mai Phố Cổ và Trà sen Tây Hồ thơm ngát.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHành trình du lịch Hà Nội sẽ trọn vẹn hơn khi kết hợp trải nghiệm xem biểu diễn Múa rối nước Thăng Long, nghe Ca trù, thưởng thức cà phê trứng bên bờ hồ Gươm, và hòa mình vào các lễ hội truyền thống đầu xuân như Lễ hội Chùa Hương, Lễ hội Gióng Đền Sóc, Hội Đống Đa.\n\n7.7. Kinh nghiệm tham quan thực tế\nNên dành tối thiểu 2 đến 3 ngày để khám phá khu vực trung tâm phố cổ và thêm 1 đến 2 ngày cho các điểm ngoại thành. Khi viếng Lăng Bác, Văn Miếu, đền chùa cần mặc trang phục lịch sự kín đáo, tránh nói cười lớn tiếng. Khu phố đi bộ hồ Gươm mở cửa từ tối thứ Sáu đến hết Chủ nhật hàng tuần.",
    "lat": 21.0285,
    "lng": 105.8542,
    "image_url": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80",
    "rating": 5,
    "review_count": 2,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-16 09:39:31",
    "population": "Khoảng 8,8 triệu người",
    "area": "Khoảng 3.359,84 km²",
    "license_plate": "Nhóm mã 29, 30, 31, 32, 33, 40",
    "phone_code": "024",
    "postal_code": "10000",
    "banner_url": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1600&q=85",
    "attractions": [
      {
        "name": "Hồ Hoàn Kiếm",
        "address": "Hồ Hoàn Kiếm, Thành phố Hà Nội",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700&q=80",
        "desc": "Không gian cảnh quan nằm giữa trung tâm Hà Nội, gắn với truyền thuyết vua Lê trả gươm. Nổi bật với Tháp Rùa, cầu Thê Húc và đền Ngọc Sơn. Đây là địa điểm phù hợp để đi bộ, ngắm cảnh và tìm hiểu biểu tượng văn hóa của Thủ đô."
      },
      {
        "name": "Phố cổ Hà Nội",
        "address": "Phố cổ Hà Nội, Thành phố Hà Nội",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Khu vực lưu giữ cấu trúc phố nghề truyền thống, những ngôi nhà ống và các tuyến phố buôn bán lâu đời. Du khách có thể khám phá kiến trúc, văn hóa sinh hoạt và ẩm thực đường phố."
      },
      {
        "name": "Văn Miếu – Quốc Tử Giám",
        "address": "Văn Miếu – Quốc Tử Giám, Thành phố Hà Nội",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Quần thể di tích lịch sử – văn hóa gắn với truyền thống giáo dục và khoa cử Việt Nam. Nổi bật với Khuê Văn Các, giếng Thiên Quang và hệ thống bia tiến sĩ."
      },
      {
        "name": "Hoàng thành Thăng Long",
        "address": "Hoàng thành Thăng Long, Thành phố Hà Nội",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Di sản văn hóa thế giới, lưu giữ dấu tích trung tâm quyền lực của nhiều triều đại Việt Nam. Du khách có thể tìm hiểu kiến trúc cung đình, khảo cổ học và lịch sử kinh đô Thăng Long."
      },
      {
        "name": "Lăng Chủ tịch Hồ Chí Minh và Quảng trường Ba Đình",
        "address": "Lăng Chủ tịch Hồ Chí Minh và Quảng trường Ba Đình, Thành phố Hà Nội",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80",
        "desc": "Khu vực có ý nghĩa lịch sử đặc biệt, gắn với sự kiện Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập năm 1945."
      },
      {
        "name": "Hồ Tây và chùa Trấn Quốc",
        "address": "Hồ Tây và chùa Trấn Quốc, Thành phố Hà Nội",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Hồ nước lớn của thành phố, nổi bật với cảnh quan thoáng đãng, các tuyến đường ven hồ và ngôi chùa cổ Trấn Quốc."
      },
      {
        "name": "Chùa Hương",
        "address": "Chùa Hương, Thành phố Hà Nội",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80",
        "desc": "Quần thể di tích và danh thắng nổi tiếng, kết hợp cảnh quan núi đá vôi, hang động, suối và hoạt động hành hương."
      },
      {
        "name": "Làng cổ Đường Lâm",
        "address": "Làng cổ Đường Lâm, Thành phố Hà Nội",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=700&q=80",
        "desc": "Nổi bật với những ngôi nhà cổ bằng đá ong, cổng làng, đình làng và kiến trúc nông thôn truyền thống vùng Bắc Bộ."
      },
      {
        "name": "Làng gốm Bát Tràng",
        "address": "Làng gốm Bát Tràng, Thành phố Hà Nội",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=700&q=80",
        "desc": "Điểm đến dành cho du khách yêu thích thủ công mỹ nghệ, có thể tìm hiểu lịch sử nghề gốm và trải nghiệm tạo hình sản phẩm."
      },
      {
        "name": "Vườn quốc gia Ba Vì",
        "address": "Vườn quốc gia Ba Vì, Thành phố Hà Nội",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Khu vực sinh thái núi rừng với hệ thực vật đa dạng, khí hậu mát mẻ hơn khu vực nội đô và nhiều tuyến tham quan thiên nhiên."
      },
      {
        "name": "Làng lụa Vạn Phúc",
        "address": "Làng lụa Vạn Phúc, Thành phố Hà Nội",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1607344645866-009c320b5ab8?w=700&q=80",
        "desc": "Không gian làng nghề truyền thống, nổi bật với sản phẩm lụa tơ tằm và các hoạt động tìm hiểu quy trình dệt lụa."
      },
      {
        "name": "Làng hương Quảng Phú Cầu",
        "address": "Làng hương Quảng Phú Cầu, Thành phố Hà Nội",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=700&q=80",
        "desc": "Điểm tham quan nổi tiếng với nghề làm hương truyền thống và những không gian phơi hương có màu sắc đặc trưng."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Thành phố Hà Nội từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Hà Nội.\",\"likes\":321,\"shares\":96},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Hà Nội\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Thành phố Hà Nội.\",\"likes\":195,\"shares\":27}]",
    "region": "Bắc",
    "sections": {
      "lead": "Hà Nội là Thủ đô của nước Cộng hòa xã hội chủ nghĩa Việt Nam, đồng thời là trung tâm chính trị, hành chính, kinh tế, văn hóa, giáo dục và khoa học lớn của cả nước. Thành phố nổi tiếng với lịch sử hơn một nghìn năm, hệ thống di tích lịch sử phong phú, kiến trúc cổ kính, những khu phố buôn bán truyền thống và nền ẩm thực đặc sắc của vùng đồng bằng Bắc Bộ.\n\nHà Nội mang trong mình sự kết hợp giữa nét đẹp truyền thống và nhịp sống hiện đại. Khu vực trung tâm nổi bật với Hồ Hoàn Kiếm, phố cổ, Hoàng thành Thăng Long, Văn Miếu – Quốc Tử Giám và các công trình kiến trúc Pháp. Trong khi đó, khu vực ngoại thành sở hữu nhiều cảnh quan thiên nhiên, làng cổ, làng nghề và không gian văn hóa truyền thống như Ba Vì, Đường Lâm, Bát Tràng, Vạn Phúc.\n\nĐây là điểm đến phù hợp với nhiều loại hình du lịch: tham quan di sản, khám phá văn hóa, du lịch tâm linh, trải nghiệm làng nghề, thưởng thức ẩm thực và nghỉ dưỡng sinh thái.",
      "geography": {
        "location": "Hà Nội nằm ở trung tâm vùng đồng bằng sông Hồng, có vị trí quan trọng trong mạng lưới giao thông và liên kết kinh tế khu vực phía Bắc. Thành phố là đầu mối kết nối các tỉnh miền núi phía Bắc với vùng đồng bằng, duyên hải và các trung tâm kinh tế lớn.\n\nHà Nội tiếp giáp với các địa phương như Phú Thọ, Thái Nguyên, Bắc Ninh, Hưng Yên và Ninh Bình theo địa giới hành chính sau sắp xếp năm 2025.",
        "terrain": "Địa hình Hà Nội tương đối đa dạng, gồm ba dạng chính:\n\n• Khu vực đồng bằng: Chiếm phần lớn diện tích, tập trung ở trung tâm và phía nam thành phố. Địa hình bằng phẳng, thuận lợi cho phát triển đô thị, nông nghiệp và hệ thống giao thông.\n\n• Khu vực gò đồi: Phân bố chủ yếu ở phía tây và phía bắc, tạo nên các vùng cảnh quan chuyển tiếp giữa đồng bằng và miền núi.\n\n• Khu vực núi thấp: Nổi bật tại Ba Vì và một số khu vực Sóc Sơn, có rừng tự nhiên, hồ nước và hệ sinh thái đa dạng.",
        "rivers": "Hệ thống sông ngòi của Hà Nội gắn liền với lưu vực sông Hồng. Các con sông quan trọng gồm sông Hồng, sông Đuống, sông Đáy, sông Nhuệ, sông Tích và sông Cà Lồ.\n\nNgoài ra, thành phố có nhiều hồ tự nhiên và hồ điều hòa như Hồ Tây, Hồ Hoàn Kiếm, hồ Trúc Bạch, hồ Đồng Mô. Những mặt nước này vừa góp phần điều hòa môi trường, vừa tạo nên cảnh quan đặc trưng của Thủ đô.",
        "origin": "Tên gọi \"Hà Nội\" (chữ Hán: 河内) có nghĩa là \"vùng đất nằm bên trong các dòng sông\" (Hà: sông, Nội: bên trong), do vua Minh Mạng đặt định danh vào năm 1831 dưới triều Nguyễn, mô tả vị trí địa lý được bao bọc bởi dòng sông Hồng và sông Đáy."
      },
      "facts": {
        "population": "Khoảng 8,8 triệu người",
        "area": "Khoảng 3.359,84 km²",
        "terrain": "Đồng bằng, gò đồi & núi thấp",
        "elevation": "5 - 1.296m (đỉnh Vua Ba Vì)",
        "licensePlate": "Nhóm mã 29, 30, 31, 32, 33, 40",
        "phoneCode": "024",
        "postalCode": "10000"
      },
      "history": "Hà Nội là vùng đất có lịch sử lâu đời, gắn liền với quá trình hình thành và phát triển của quốc gia Việt Nam.\n\nNăm 1010, vua Lý Thái Tổ quyết định dời đô từ Hoa Lư về Đại La và đặt tên kinh đô mới là Thăng Long. Từ đây, Thăng Long trở thành trung tâm chính trị, kinh tế và văn hóa của đất nước trong nhiều triều đại phong kiến.\n\nDưới thời Lý, Trần, Lê và các triều đại tiếp theo, Thăng Long phát triển mạnh mẽ với hệ thống thành quách, cung điện, đền chùa, phố nghề và các hoạt động giao thương. Đây cũng là giai đoạn hình thành nhiều giá trị văn hóa, nghệ thuật và kiến trúc đặc trưng của vùng kinh kỳ.\n\nĐến năm 1831, dưới thời vua Minh Mạng, tên gọi Hà Nội được sử dụng. Trong thời kỳ Pháp thuộc, thành phố xuất hiện nhiều công trình kiến trúc mang phong cách châu Âu, tiêu biểu là Nhà hát Lớn, cầu Long Biên và các khu phố Pháp.\n\nNgày 2/9/1945, tại Quảng trường Ba Đình, Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập, khai sinh nước Việt Nam Dân chủ Cộng hòa. Sau khi đất nước thống nhất năm 1975, Hà Nội tiếp tục giữ vai trò Thủ đô của nước Việt Nam thống nhất.\n\nNgày nay, những di tích như Hoàng thành Thăng Long, Văn Miếu – Quốc Tử Giám, khu di tích Chủ tịch Hồ Chí Minh, Nhà tù Hỏa Lò và khu phố cổ là những địa điểm quan trọng giúp du khách tìm hiểu lịch sử Thủ đô.",
      "culture": "Văn hóa Hà Nội được hình thành qua hàng nghìn năm lịch sử, chịu ảnh hưởng của nhiều vùng văn hóa nhưng vẫn giữ được bản sắc riêng. Người Hà Nội thường được nhắc đến với nét thanh lịch, tinh tế trong giao tiếp, cách ứng xử và nếp sống sinh hoạt thường ngày.\n\nThành phố sở hữu hệ thống di sản văn hóa phong phú bậc nhất Việt Nam, bao gồm các công trình kiến trúc cổ kính, đình, đền, chùa, miếu mạo, làng cổ, phố nghề và nhiều loại hình nghệ thuật dân gian độc đáo như ca trù, múa rối nước, chèo, tuồng và hát xẩm.",
      "craftVillages": [
        {
          "name": "Làng gốm Bát Tràng",
          "desc": "Nổi tiếng với nghề sản xuất gốm sứ truyền thống nghìn năm, cung cấp đồ gia dụng, đồ trang trí, đồ thờ và tác phẩm mỹ nghệ tinh xảo."
        },
        {
          "name": "Làng lụa Vạn Phúc",
          "desc": "Cái nôi dệt lụa tơ tằm cổ truyền nức tiếng với lụa vân mềm mại, hoa văn tinh tế và độ bền đẹp vượt thời gian."
        },
        {
          "name": "Làng cốm Vòng",
          "desc": "Gắn liền với nghệ thuật làm cốm từ lúa nếp hoa vàng non, tạo nên thức quà thanh tao biểu tượng của mùa thu Thủ đô."
        },
        {
          "name": "Làng hương Quảng Phú Cầu",
          "desc": "Làng nghề làm tăm hương truyền thống hơn một thế kỷ, nổi bật với những bó hương xòe rộng rực rỡ sắc màu."
        },
        {
          "name": "Làng sơn mài Hạ Thái",
          "desc": "Nổi tiếng với nghệ thuật chế tác đồ sơn mài thủ công kết hợp kỹ thuật truyền thống và đường nét mỹ thuật đương đại."
        },
        {
          "name": "Làng thêu Quất Động",
          "desc": "Làng nghề thêu tay truyền thống trứ danh, lưu giữ kỹ nghệ thêu tranh phong cảnh, hoa sen và chân dung sống động."
        }
      ],
      "weather": "Hà Nội có khí hậu nhiệt đới gió mùa, đặc trưng bởi bốn mùa tương đối rõ rệt.\n\nMùa xuân (tháng 2–4): Thời tiết ấm dần, độ ẩm cao, thường xuất hiện mưa phùn và sương nhẹ. Đây là thời điểm phù hợp để tham quan di tích lịch sử, đình chùa và tham gia các hoạt động du xuân, lễ hội.\n\nMùa hè (tháng 5–8): Nhiệt độ cao, có những đợt nắng nóng và mưa lớn. Du khách nên ưu tiên tham quan bảo tàng, các điểm du lịch trong nhà hoặc lựa chọn những khu vực có nhiều cây xanh, hồ nước.\n\nMùa thu (tháng 9–11): Thời tiết thường mát mẻ, ít oi bức, cảnh quan đô thị đẹp và dễ chịu. Đây là một trong những thời điểm thuận lợi nhất để khám phá phố cổ, Hồ Tây và các tuyến tham quan ngoài trời.\n\nMùa đông (tháng 12–1): Thời tiết lạnh, tương đối khô, đôi khi có những đợt rét đậm. Đây là thời điểm thích hợp để thưởng thức các món ăn nóng đặc trưng như phở, bún riêu, cháo sườn và các món nướng.",
      "cuisine": [
        {
          "name": "Phở Hà Nội",
          "desc": "Món ăn nổi tiếng với nước dùng được ninh từ xương trong nhiều giờ, có vị ngọt tự nhiên. Bánh phở mềm, kết hợp với thịt bò hoặc thịt gà, hành lá và các loại rau thơm."
        },
        {
          "name": "Bún chả",
          "desc": "Gồm thịt lợn được tẩm ướp rồi nướng trên than hoa, ăn kèm bún, rau sống và nước chấm chua ngọt. Hương thơm của thịt nướng là điểm đặc trưng của món ăn."
        },
        {
          "name": "Chả cá Hà Nội",
          "desc": "Cá được cắt miếng, tẩm ướp nghệ và các loại gia vị, sau đó chiên hoặc đảo nóng với thì là, hành lá. Món ăn thường dùng cùng bún, lạc rang và mắm tôm."
        },
        {
          "name": "Bún thang",
          "desc": "Món bún có nước dùng thanh, kết hợp nhiều nguyên liệu như thịt gà, giò lụa, trứng tráng thái sợi và nấm hương. Đây là món ăn thể hiện sự cầu kỳ trong ẩm thực Hà Nội."
        },
        {
          "name": "Bánh cuốn Thanh Trì",
          "desc": "Bánh được tráng mỏng, mềm, có thể ăn cùng chả quế, hành phi và nước mắm pha."
        },
        {
          "name": "Bún riêu cua",
          "desc": "Nước dùng có vị chua dịu từ cà chua, kết hợp riêu cua đồng, đậu phụ và các loại rau ăn kèm."
        },
        {
          "name": "Bánh tôm Hồ Tây",
          "desc": "Tôm được phủ lớp bột rồi chiên vàng giòn, thường ăn cùng rau sống và nước chấm."
        },
        {
          "name": "Bún ốc",
          "desc": "Nổi bật với nước dùng chua thanh, ốc giòn, cà chua và các loại rau thơm. Đặc sản và quà tặng:"
        },
        {
          "name": "Cốm làng Vòng",
          "desc": "Làm từ lúa nếp non, có màu xanh tự nhiên, mùi thơm dịu và vị dẻo ngọt."
        },
        {
          "name": "Chả cốm",
          "desc": "Kết hợp cốm non với thịt lợn xay, tạo nên món ăn có lớp ngoài thơm và phần bên trong mềm dẻo."
        },
        {
          "name": "Ô mai Hà Nội",
          "desc": "Được chế biến từ nhiều loại quả, có đủ hương vị chua, cay, ngọt và mặn."
        },
        {
          "name": "Bánh phu thê",
          "desc": "Loại bánh truyền thống thường xuất hiện trong lễ cưới hỏi, có lớp vỏ dẻo và nhân đậu xanh."
        },
        {
          "name": "Trà sen Tây Hồ",
          "desc": "Trà được ướp với hương sen, có mùi thơm nhẹ và vị thanh."
        },
        {
          "name": "Giò chả Ước Lễ",
          "desc": "Nổi tiếng với kỹ thuật chế biến truyền thống, có độ giòn và vị đậm đà."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Gióng",
          "desc": "Được tổ chức tại đền Phù Đổng và đền Sóc, gắn với truyền thuyết Thánh Gióng đánh giặc cứu nước. Lễ hội có các nghi thức rước, tế và diễn xướng dân gian, thể hiện tinh thần chống ngoại xâm và truyền thống yêu nước.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội chùa Hương",
          "desc": "Diễn ra tại quần thể danh thắng Hương Sơn, nổi bật với hoạt động đi thuyền trên suối Yến, tham quan chùa, động và hành hương về không gian tâm linh giữa núi rừng.",
          "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80"
        },
        {
          "name": "Lễ hội Cổ Loa",
          "desc": "Gắn với di tích thành Cổ Loa và truyền thuyết An Dương Vương, phản ánh lịch sử nhà nước Âu Lạc và những giá trị văn hóa thời kỳ đầu dựng nước.",
          "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80"
        },
        {
          "name": "Lễ hội Gò Đống Đa",
          "desc": "Được tổ chức nhằm tưởng nhớ chiến thắng Ngọc Hồi – Đống Đa năm 1789 của vua Quang Trung.",
          "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80"
        },
        {
          "name": "Lễ hội Hai Bà Trưng",
          "desc": "Gắn với việc tưởng nhớ Hai Bà Trưng, những nhân vật lịch sử tiêu biểu trong cuộc khởi nghĩa chống ách đô hộ phương Bắc.",
          "image": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Và",
          "desc": "Một lễ hội truyền thống gắn với tín ngưỡng thờ Đức Thánh Tản Viên Sơn, phản ánh đời sống văn hóa tâm linh của cư dân vùng xứ Đoài.",
          "image": "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\nMùa thu từ tháng 9 đến tháng 11 là thời gian thuận lợi nhất để khám phá Hà Nội với tiết trời heo may mát mẻ, nắng vàng dịu và hương hoa sữa nồng nàn. Mùa xuân từ tháng 2 đến tháng 4 phù hợp cho những chuyến du lịch văn hóa, tâm linh, tham quan đình chùa cổ kính và trẩy hội đầu năm.\n\n7.2. Phương tiện di chuyển\nĐến Hà Nội: Du khách có thể dễ dàng đến Hà Nội bằng đường hàng không qua Cảng hàng không quốc tế Nội Bài, đường sắt tới Ga Hà Nội, hoặc xe khách liên tỉnh đến các bến xe Mỹ Đình, Giáp Bát, Nước Ngầm, Gia Lâm.\nTrong thành phố: Hệ thống phương tiện công cộng gồm xe buýt, tàu điện đô thị (tuyến Cát Linh – Hà Đông, tuyến Nhổn – Ga Hà Nội), taxi, xe công nghệ và dịch vụ xe đạp công cộng phủ sóng rộng khắp. Khu vực phố cổ rất lý tưởng để đi bộ và khám phá ngõ ngách.\nĐến ngoại thành: Nên lựa chọn xe buýt chuyên tuyến, taxi, xe ô tô cá nhân hoặc thuê xe máy khi tham quan Ba Vì, Làng cổ Đường Lâm, Chùa Hương và các làng nghề.\n\n7.3. Mạng và Internet\nHạ tầng viễn thông phát triển mạnh mẽ với sóng 4G/5G phủ sóng toàn bộ nội đô và ngoại thành từ các nhà mạng Viettel, VinaPhone, MobiFone. Hầu hết các khách sạn, quán cà phê, nhà hàng và địa điểm công cộng đều cung cấp Wi-Fi miễn phí.\n\n7.4. Tiền tệ và chi phí\nSử dụng Việt Nam đồng (VND). Thẻ ngân hàng, mã QR (VietQR) và ví điện tử được chấp nhận tại hầu hết các cơ sở kinh doanh, nhà hàng, quán ăn từ bình dân đến cao cấp. Nên mang theo một lượng tiền mặt vừa phải khi mua sắm tại chợ truyền thống và hàng quán vỉa hè.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không thể bỏ lỡ Phở Hà Nội, Bún chả nướng than hoa, Chả cá Lã Vọng, Bún thang, Bánh cuốn Thanh Trì, Bún riêu cua bắp bò, Cốm Làng Vòng, Bánh cốm Hàng Than, Ô mai Phố Cổ và Trà sen Tây Hồ thơm ngát.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHành trình du lịch Hà Nội sẽ trọn vẹn hơn khi kết hợp trải nghiệm xem biểu diễn Múa rối nước Thăng Long, nghe Ca trù, thưởng thức cà phê trứng bên bờ hồ Gươm, và hòa mình vào các lễ hội truyền thống đầu xuân như Lễ hội Chùa Hương, Lễ hội Gióng Đền Sóc, Hội Đống Đa.\n\n7.7. Kinh nghiệm tham quan thực tế\nNên dành tối thiểu 2 đến 3 ngày để khám phá khu vực trung tâm phố cổ và thêm 1 đến 2 ngày cho các điểm ngoại thành. Khi viếng Lăng Bác, Văn Miếu, đền chùa cần mặc trang phục lịch sự kín đáo, tránh nói cười lớn tiếng. Khu phố đi bộ hồ Gươm mở cửa từ tối thứ Sáu đến hết Chủ nhật hàng tuần."
    },
    "tourism_types": [
      {
        "code": "HER",
        "name": "Di sản & Văn hóa",
        "icon": "🏛️",
        "priority": 1
      },
      {
        "code": "URB",
        "name": "Đô thị & Giải trí",
        "icon": "🏙️",
        "priority": 1
      },
      {
        "code": "ECO",
        "name": "Khám phá & Sinh thái",
        "icon": "🌿",
        "priority": 2
      }
    ]
  },
  {
    "id": 2,
    "name": "Cao Bằng",
    "location": "Cao Bằng, Việt Nam",
    "category": "Sinh thái & Núi rừng",
    "description": "Cao Bằng là tỉnh miền núi biên giới nằm ở vùng Đông Bắc Việt Nam, nổi tiếng với cảnh quan sơn thủy hữu tình bậc nhất cả nước và chiều sâu lịch sử cách mạng thiêng liêng. Tỉnh sở hữu Công viên địa chất toàn cầu UNESCO Non nước Cao Bằng, thác Bản Giốc hùng vĩ và Khu di tích quốc gia đặc biệt Pác Bó – nơi Chủ tịch Hồ Chí Minh trở về Tổ quốc năm 1941.\nTheo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Cao Bằng được giữ nguyên diện tích tự nhiên và quy mô dân số, không sáp nhập với địa phương khác.\nVới địa hình núi đá vôi trùng điệp, hệ thống sông hồ xanh ngọc, những làng đá cổ kính và bản sắc văn hóa Tày – Nùng – Mông – Dao đậm đà, Cao Bằng là điểm đến hàng đầu cho du lịch khám phá thiên nhiên, địa chất, lịch sử về nguồn và trải nghiệm văn hóa bản địa.",
    "overview": "Cao Bằng là tỉnh miền núi biên giới nằm ở vùng Đông Bắc Việt Nam, nổi tiếng với cảnh quan sơn thủy hữu tình bậc nhất cả nước và chiều sâu lịch sử cách mạng thiêng liêng. Tỉnh sở hữu Công viên địa chất toàn cầu UNESCO Non nước Cao Bằng, thác Bản Giốc hùng vĩ và Khu di tích quốc gia đặc biệt Pác Bó – nơi Chủ tịch Hồ Chí Minh trở về Tổ quốc năm 1941.\nTheo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Cao Bằng được giữ nguyên diện tích tự nhiên và quy mô dân số, không sáp nhập với địa phương khác.\nVới địa hình núi đá vôi trùng điệp, hệ thống sông hồ xanh ngọc, những làng đá cổ kính và bản sắc văn hóa Tày – Nùng – Mông – Dao đậm đà, Cao Bằng là điểm đến hàng đầu cho du lịch khám phá thiên nhiên, địa chất, lịch sử về nguồn và trải nghiệm văn hóa bản địa.",
    "highlights": [
      "Thác Bản Giốc",
      "Động Ngườm Ngao",
      "Khu di tích quốc gia đặc biệt Pác Bó",
      "Núi Mắt Thần và Hồ Thang Hen",
      "Chùa Phật Tích Trúc Lâm Bản Giốc",
      "Làng đá cổ Khuổi Ky",
      "Vườn quốc gia Phia Oắc – Phia Đén",
      "Đèo Mẻ Pia",
      "Khu di tích rừng Trần Hưng Đạo"
    ],
    "cuisine": [
      {
        "name": "Bánh cuốn canh xương Cao Bằng",
        "desc": "Bánh cuốn tráng nóng nhân thịt băm hoặc trứng, không chấm nước mắm mà ăn cùng bát nước ninh xương ngọt thanh, kèm giò và măng ớt."
      },
      {
        "name": "Phở chua Cao Bằng",
        "desc": "Bánh phở trộn thịt ba chỉ rán, thịt vịt quay, gan lợn, khoai tây chiên giòn, lạc rang và nước sốt chua ngọt đặc trưng."
      },
      {
        "name": "Phở vịt quay",
        "desc": "Nước dùng thơm vị thảo mộc kết hợp thịt vịt quay lá mắc mật giòn da."
      },
      {
        "name": "Cá trầm hương nướng",
        "desc": "Loại cá quý sống trên sông Quây Sơn, thịt thơm ngọt, thường nhồi rau thơm nướng than hồng."
      },
      {
        "name": "Vịt quay 7 vị",
        "desc": "Tẩm ướp cầu kỳ từ 7 loại gia vị và thảo dược rừng."
      },
      {
        "name": "Xôi trám đen",
        "desc": "Xôi nếp nương đồ cùng thịt quả trám đen bùi ngậy, màu tím hồng hấp dẫn."
      },
      {
        "name": "Hạt dẻ Trùng Khánh",
        "desc": "Hạt to, vỏ nâu bóng, khi luộc hoặc rang có vị bùi, béo và thơm nức."
      },
      {
        "name": "Bánh khảo Cao Bằng",
        "desc": "Làm từ bột gạo nếp rang, đường phên, nhân lạc, vừng, mỡ lợn; món quà truyền thống ngày Tết."
      },
      {
        "name": "Miến dong Phia Đén",
        "desc": "Sợi miến đen tự nhiên, dai giòn, không bị nát khi nấu."
      },
      {
        "name": "Lạp xưởng hun khói và thịt lợn gác bếp",
        "desc": "Thơm mùi khói củi và gia vị vùng cao."
      },
      {
        "name": "Chè dây, thạch đen Thạch An và lê Bảo Lạc",
        "desc": "Sản vật tự nhiên tốt cho sức khỏe."
      }
    ],
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\nTháng 9–10 và tháng 2–4.\n\n7.2. Phương tiện di chuyển\nĐến Cao Bằng: Đi xe khách giường nằm hoặc limousine từ Hà Nội.\nTrong tỉnh: Thuê xe máy tại trung tâm để đi theo 3 tuyến khám phá Công viên địa chất.\n\n7.3. Mạng và Internet\nSóng 4G ổn định tại trung tâm và các điểm du lịch lớn; một số cung đèo hẻo lánh gần biên giới sóng yếu.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Chi phí du lịch Cao Bằng rất hợp lý, nhiều homestay nhà sàn đá đẹp và thân thiện.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nNên dành ít nhất 3 ngày 2 đêm để đi trọn vẹn các điểm nổi bật.\nKhi tham quan thác Bản Giốc, nên đi thuyền tre sát chân thác vào buổi sáng nắng đẹp để ngắm cầu vồng.\nChuẩn bị giày bám tốt khi tham quan động Ngườm Ngao hoặc trekking tại khu vực Phia Oắc.",
    "lat": 22.6666,
    "lng": 106.2625,
    "image_url": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "573.119 người",
    "area": "6.700,39 km²",
    "license_plate": "Mã 11",
    "phone_code": "0206",
    "postal_code": "270000",
    "banner_url": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=1600&q=85",
    "attractions": [
      {
        "name": "Thác Bản Giốc",
        "address": "Thác Bản Giốc, Tỉnh Cao Bằng",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Một trong những thác nước tự nhiên lớn và đẹp nhất Đông Nam Á, nằm trên dòng sông Quây Sơn biên giới Việt – Trung."
      },
      {
        "name": "Động Ngườm Ngao",
        "address": "Động Ngườm Ngao, Tỉnh Cao Bằng",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=700&q=80",
        "desc": "Hang động đá vôi kỳ vĩ với hệ thống thạch nhũ lung linh hình đài sen, ruộng bậc thang và thác vàng."
      },
      {
        "name": "Khu di tích quốc gia đặc biệt Pác Bó",
        "address": "Khu di tích quốc gia đặc biệt Pác Bó, Tỉnh Cao Bằng",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Gồm hang Cốc Bó, suối Lê-nin, núi Các Mác, bàn đá nơi Chủ tịch Hồ Chí Minh làm việc."
      },
      {
        "name": "Núi Mắt Thần và Hồ Thang Hen",
        "address": "Núi Mắt Thần và Hồ Thang Hen, Tỉnh Cao Bằng",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=700&q=80",
        "desc": "Thung lũng thảo nguyên xanh mướt với ngọn núi có lỗ thủng tròn tự nhiên độc đáo."
      },
      {
        "name": "Chùa Phật Tích Trúc Lâm Bản Giốc",
        "address": "Chùa Phật Tích Trúc Lâm Bản Giốc, Tỉnh Cao Bằng",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Ngôi chùa uy nghiêm tựa lưng vào núi Phia Nhằm, tầm nhìn bao quát toàn cảnh thác Bản Giốc."
      },
      {
        "name": "Làng đá cổ Khuổi Ky",
        "address": "Làng đá cổ Khuổi Ky, Tỉnh Cao Bằng",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=700&q=80",
        "desc": "Làng du lịch cộng đồng độc đáo với những ngôi nhà sàn xây bằng đá cổ kính."
      },
      {
        "name": "Vườn quốc gia Phia Oắc – Phia Đén",
        "address": "Vườn quốc gia Phia Oắc – Phia Đén, Tỉnh Cao Bằng",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Khu rừng nguyên sinh với biệt thự cổ thời Pháp, rừng rêu và điểm săn băng tuyết."
      },
      {
        "name": "Đèo Mẻ Pia",
        "address": "Đèo Mẻ Pia, Tỉnh Cao Bằng",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Cung đèo 14 tầng uốn lượn ngoạn mục bậc nhất miền núi phía Bắc."
      },
      {
        "name": "Khu di tích rừng Trần Hưng Đạo",
        "address": "Khu di tích rừng Trần Hưng Đạo, Tỉnh Cao Bằng",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80",
        "desc": "Nơi thành lập Đội Việt Nam Tuyên truyền Giải phóng quân."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Cao Bằng từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Cao Bằng.\",\"likes\":203,\"shares\":53},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Cao Bằng\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Cao Bằng.\",\"likes\":258,\"shares\":77}]",
    "region": "Bắc",
    "sections": {
      "lead": "Cao Bằng là tỉnh miền núi biên giới nằm ở vùng Đông Bắc Việt Nam, nổi tiếng với cảnh quan sơn thủy hữu tình bậc nhất cả nước và chiều sâu lịch sử cách mạng thiêng liêng. Tỉnh sở hữu Công viên địa chất toàn cầu UNESCO Non nước Cao Bằng, thác Bản Giốc hùng vĩ và Khu di tích quốc gia đặc biệt Pác Bó – nơi Chủ tịch Hồ Chí Minh trở về Tổ quốc năm 1941.\nTheo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Cao Bằng được giữ nguyên diện tích tự nhiên và quy mô dân số, không sáp nhập với địa phương khác.\nVới địa hình núi đá vôi trùng điệp, hệ thống sông hồ xanh ngọc, những làng đá cổ kính và bản sắc văn hóa Tày – Nùng – Mông – Dao đậm đà, Cao Bằng là điểm đến hàng đầu cho du lịch khám phá thiên nhiên, địa chất, lịch sử về nguồn và trải nghiệm văn hóa bản địa.",
      "geography": {
        "location": "Cao Bằng nằm ở vùng Đông Bắc, có đường biên giới dài hơn 333 km giáp Khu tự trị dân tộc Choang Quảng Tây ở phía Bắc và Đông Bắc. Sau sắp xếp năm 2025, tỉnh tiếp giáp với Tuyên Quang, Thái Nguyên và Lạng Sơn.\nDự án cao tốc Đồng Đăng – Trà Lĩnh từng bước hoàn thiện mở ra trục kết nối hiện đại giữa Cao Bằng với Lạng Sơn, Hà Nội và mạng lưới cửa khẩu quốc tế.",
        "terrain": "Trên 90% diện tích Cao Bằng là đồi núi, bị chia cắt mạnh tạo nên nhiều cảnh quan địa chất đặc sắc:\nĐịa hình núi đá vôi phía Đông: Tập trung ở Trùng Khánh, Quảng Hòa, Hạ Lang, Hà Quảng với những dãy núi chập chùng, hang động kỳ vĩ, hố sụt và hồ trên núi.\nĐịa hình núi đất và núi cao phía Tây: Nổi bật là khối núi Phia Oắc – Phia Đén với hệ sinh thái rừng rêu á nhiệt đới và nhiều cung đèo ngoạn mục như đèo Mẻ Pia 14 tầng.\nThung lũng ven sông: Hẹp nhưng bằng phẳng dọc sông Bằng, sông Quây Sơn, là nơi tập trung dân cư và cánh đồng lúa trù phú.",
        "rivers": "Cao Bằng có mạng lưới sông suối trong xanh chảy len lỏi qua núi đá vôi, tiêu biểu là sông Bằng Giang, sông Gâm, sông Quây Sơn và suối Lê-nin xanh ngọc bích tại Pác Bó. Tỉnh còn có quần thể 36 hồ Thang Hen nối thông nhau qua hệ thống hang ngầm độc đáo.",
        "origin": "\"Cao\" là đỉnh cao, vùng núi cao; \"Bằng\" là bằng phẳng; nghĩa là \"vùng cao nguyên bằng phẳng giữa muôn trùng núi non\" (đặc trưng của thung lũng karst đan xen núi đá vôi)."
      },
      "facts": {
        "population": "573.119 người",
        "area": "6.700,39 km²",
        "terrain": "Karst đá vôi kỳ vĩ, hố sụt & thung lũng",
        "elevation": "300 - 1.931m (đỉnh Phia Oắc)",
        "licensePlate": "Mã 11",
        "phoneCode": "0206",
        "postalCode": "270000"
      },
      "history": "Cao Bằng có lịch sử hình thành lâu đời, từng là căn cứ địa của nhà Mạc trong gần một thế kỷ với dấu tích thành Nà Lữ, đền Vua Lê. Nơi đây cũng gắn liền với tên tuổi anh hùng Nùng Trí Cao thế kỷ XI.\nTrong lịch sử cách mạng Việt Nam hiện đại, Cao Bằng giữ vị trí đặc biệt thiêng liêng. Ngày 28/1/1941, lãnh tụ Nguyễn Ái Quốc vượt qua cột mốc 108 trở về Tổ quốc, chọn hang Cốc Bó làm nơi ở và làm việc, trực tiếp lãnh đạo cách mạng Việt Nam và chủ trì Hội nghị Trung ương lần thứ 8.\nNgày 22/12/1944, tại khu rừng Trần Hưng Đạo, Đội Việt Nam Tuyên truyền Giải phóng quân – tiền thân của Quân đội nhân dân Việt Nam – được thành lập. Năm 1950, chiến thắng Đông Khê trên đất Cao Bằng đã mở màn thắng lợi cho Chiến dịch Biên giới.",
      "culture": "Cao Bằng là vùng đất giàu bản sắc văn hóa với hơn 95% dân số là đồng bào các dân tộc thiểu số, gìn giữ nguyên vẹn nhiều làng nghề, kiến trúc đá và nghệ thuật diễn xướng cổ truyền.\nCác nét văn hóa tiêu biểu\nKhông gian văn hóa làng đá Khuổi Ky: Ngôi làng nhà sàn bằng đá có tuổi đời hơn 400 năm của người Tày gần thác Bản Giốc, mang giá trị kiến trúc độc nhất vô nhị.\nHát Then – Đàn Tính và văn hóa Lô Lô Đen: Nghệ thuật hát Then, hát Sli, hát Lượn vang vọng trong mọi dịp lễ tết; người Lô Lô Đen tại Bảo Lạc nổi bật với trang phục ghép vải tinh xảo và lễ cầu mưa.\nDi sản Công viên địa chất toàn cầu UNESCO: Kết nối hàng chục điểm di sản địa chất, sinh thái và văn hóa bản địa theo các tuyến trải nghiệm chuyên biệt.",
      "craftVillages": [
        {
          "name": "Làng rèn Phúc Sen",
          "desc": "Nghề rèn thủ công hàng trăm năm tuổi của người Nùng An, nổi tiếng với các loại dao bếp, nông cụ sắc bén từ thép nhíp ô tô."
        },
        {
          "name": "Làng giấy bản Dìa Trên và làng hương Phia Thắp",
          "desc": "Sản xuất giấy dó truyền thống và hương thảo mộc từ nguyên liệu rừng tự nhiên."
        },
        {
          "name": "Làng dệt thổ cẩm Luống Nọi",
          "desc": "Gìn giữ kỹ thuật trồng bông, dệt vải, nhuộm chàm thủ công của người Tày."
        }
      ],
      "weather": "Cao Bằng có khí hậu ôn hòa vùng núi cao, không khí trong lành quanh năm, bốn mùa phân hóa rõ rệt.\nMùa xuân: Thời tiết mát mẻ, hoa mận, hoa lê, hoa đào nở khắp núi rừng; mùa lễ hội Nàng Hai, lễ hội Lồng Tồng sôi động.\nMùa hè: Nước thác Bản Giốc đổ mạnh, tung bọt trắng xóa; đỉnh Phia Oắc mát lạnh là điểm tránh nóng lý tưởng.\nMùa thu: Thời điểm đẹp nhất trong năm: nước sông Quây Sơn xanh ngọc bích, lúa chín vàng rực dưới chân thác Bản Giốc, mùa hạt dẻ Trùng Khánh và hoa tam giác mạch.\nMùa đông: Trời lạnh, khô ráo, đỉnh Phia Oắc thường xuất hiện băng giá; thích hợp thưởng thức các món ăn nóng và khám phá văn hóa bản làng.",
      "cuisine": [
        {
          "name": "Bánh cuốn canh xương Cao Bằng",
          "desc": "Bánh cuốn tráng nóng nhân thịt băm hoặc trứng, không chấm nước mắm mà ăn cùng bát nước ninh xương ngọt thanh, kèm giò và măng ớt."
        },
        {
          "name": "Phở chua Cao Bằng",
          "desc": "Bánh phở trộn thịt ba chỉ rán, thịt vịt quay, gan lợn, khoai tây chiên giòn, lạc rang và nước sốt chua ngọt đặc trưng."
        },
        {
          "name": "Phở vịt quay",
          "desc": "Nước dùng thơm vị thảo mộc kết hợp thịt vịt quay lá mắc mật giòn da."
        },
        {
          "name": "Cá trầm hương nướng",
          "desc": "Loại cá quý sống trên sông Quây Sơn, thịt thơm ngọt, thường nhồi rau thơm nướng than hồng."
        },
        {
          "name": "Vịt quay 7 vị",
          "desc": "Tẩm ướp cầu kỳ từ 7 loại gia vị và thảo dược rừng."
        },
        {
          "name": "Xôi trám đen",
          "desc": "Xôi nếp nương đồ cùng thịt quả trám đen bùi ngậy, màu tím hồng hấp dẫn."
        },
        {
          "name": "Hạt dẻ Trùng Khánh",
          "desc": "Hạt to, vỏ nâu bóng, khi luộc hoặc rang có vị bùi, béo và thơm nức."
        },
        {
          "name": "Bánh khảo Cao Bằng",
          "desc": "Làm từ bột gạo nếp rang, đường phên, nhân lạc, vừng, mỡ lợn; món quà truyền thống ngày Tết."
        },
        {
          "name": "Miến dong Phia Đén",
          "desc": "Sợi miến đen tự nhiên, dai giòn, không bị nát khi nấu."
        },
        {
          "name": "Lạp xưởng hun khói và thịt lợn gác bếp",
          "desc": "Thơm mùi khói củi và gia vị vùng cao."
        },
        {
          "name": "Chè dây, thạch đen Thạch An và lê Bảo Lạc",
          "desc": "Sản vật tự nhiên tốt cho sức khỏe."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Thác Bản Giốc",
          "desc": "Sự kiện văn hóa – du lịch lớn với lễ rước nước cầu quốc thái dân an, trình diễn hát Then và các trò chơi dân gian.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Về nguồn Pác Bó",
          "desc": "Gắn với lễ rước nước từ đầu nguồn suối Lê-nin, tưởng nhớ Chủ tịch Hồ Chí Minh.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Nàng Hai",
          "desc": "Di sản văn hóa phi vật thể quốc gia của người Tày, cầu mùa màng bội thu.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Đền Kỳ Sầm",
          "desc": "Tưởng nhớ danh tướng Nùng Trí Cao.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Chợ tình Phong Lưu",
          "desc": "Không gian gặp gỡ, hát giao duyên đặc sắc của các dân tộc vùng cao.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\nTháng 9–10 và tháng 2–4.\n\n7.2. Phương tiện di chuyển\nĐến Cao Bằng: Đi xe khách giường nằm hoặc limousine từ Hà Nội.\nTrong tỉnh: Thuê xe máy tại trung tâm để đi theo 3 tuyến khám phá Công viên địa chất.\n\n7.3. Mạng và Internet\nSóng 4G ổn định tại trung tâm và các điểm du lịch lớn; một số cung đèo hẻo lánh gần biên giới sóng yếu.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Chi phí du lịch Cao Bằng rất hợp lý, nhiều homestay nhà sàn đá đẹp và thân thiện.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nNên dành ít nhất 3 ngày 2 đêm để đi trọn vẹn các điểm nổi bật.\nKhi tham quan thác Bản Giốc, nên đi thuyền tre sát chân thác vào buổi sáng nắng đẹp để ngắm cầu vồng.\nChuẩn bị giày bám tốt khi tham quan động Ngườm Ngao hoặc trekking tại khu vực Phia Oắc."
    },
    "tourism_types": "[{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1}]"
  },
  {
    "id": 3,
    "name": "Tuyên Quang",
    "location": "Tuyên Quang, Việt Nam",
    "category": "Sinh thái & Núi rừng",
    "description": "Tuyên Quang là tỉnh miền núi biên giới nằm ở trung tâm vùng Đông Bắc – Trung du và miền núi phía Bắc. Theo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Tuyên Quang mới được thành lập trên cơ sở sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của tỉnh Tuyên Quang cũ và tỉnh Hà Giang cũ, với trung tâm chính trị – hành chính đặt tại khu vực Tuyên Quang.\nSự hợp nhất giữa hai địa phương liền kề đã kiến tạo một không gian du lịch và di sản có sức hút bậc nhất miền Bắc, kết nối trọn vẹn từ 'Thủ đô Khu giải phóng – Thủ đô Kháng chiến' Tân Trào và hồ sinh thái Na Hang – Lâm Bình lên đến vùng cực Bắc Tổ quốc với Công viên địa chất toàn cầu UNESCO Cao nguyên đá Đồng Văn, đèo Mã Pí Lèng và ruộng bậc thang Hoàng Su Phì.\nTuyên Quang mới hội tụ đầy đủ lợi thế cho du lịch khám phá địa chất, phượt cung đường đèo biên giới, du lịch về nguồn lịch sử cách mạng, nghỉ dưỡng sinh thái hồ – thác – khoáng nóng và trải nghiệm lễ hội văn hóa độc đáo của hơn 22 dân tộc anh em.",
    "overview": "Tuyên Quang là tỉnh miền núi biên giới nằm ở trung tâm vùng Đông Bắc – Trung du và miền núi phía Bắc. Theo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Tuyên Quang mới được thành lập trên cơ sở sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của tỉnh Tuyên Quang cũ và tỉnh Hà Giang cũ, với trung tâm chính trị – hành chính đặt tại khu vực Tuyên Quang.\nSự hợp nhất giữa hai địa phương liền kề đã kiến tạo một không gian du lịch và di sản có sức hút bậc nhất miền Bắc, kết nối trọn vẹn từ 'Thủ đô Khu giải phóng – Thủ đô Kháng chiến' Tân Trào và hồ sinh thái Na Hang – Lâm Bình lên đến vùng cực Bắc Tổ quốc với Công viên địa chất toàn cầu UNESCO Cao nguyên đá Đồng Văn, đèo Mã Pí Lèng và ruộng bậc thang Hoàng Su Phì.\nTuyên Quang mới hội tụ đầy đủ lợi thế cho du lịch khám phá địa chất, phượt cung đường đèo biên giới, du lịch về nguồn lịch sử cách mạng, nghỉ dưỡng sinh thái hồ – thác – khoáng nóng và trải nghiệm lễ hội văn hóa độc đáo của hơn 22 dân tộc anh em.",
    "highlights": [
      "Công viên địa chất toàn cầu UNESCO Cao nguyên đá Đồng Văn",
      "Cột cờ Quốc gia Lũng Cú và Làng Lô Lô Chải",
      "Đèo Mã Pí Lèng và Hẻm vực Tu Sản – Sông Nho Quế",
      "Ruộng bậc thang Hoàng Su Phì",
      "Khu di tích quốc gia đặc biệt Tân Trào",
      "Khu du lịch sinh thái Na Hang – Lâm Bình",
      "Khu du lịch suối khoáng Mỹ Lâm",
      "Thác Bản Ba và Hang Động Song Long",
      "Làng văn hóa Du Già và Cổng trời Quản Bạ"
    ],
    "cuisine": [
      {
        "name": "Cháo ấu tẩu",
        "desc": "Nấu từ củ ấu tẩu ninh nhừ cùng gạo nếp, chân giò và trứng gà; có vị đắng nhẹ đặc trưng, béo ngậy và giải cảm rất tốt."
      },
      {
        "name": "Thắng cố và mèn mén",
        "desc": "Món ăn truyền thống tại các phiên chợ vùng cao Đồng Văn, Mèo Vạc, kết hợp thịt ngựa/bò ninh cùng thảo quả, quế, hồi."
      },
      {
        "name": "Bánh cuốn trứng chan nước xương",
        "desc": "Bánh cuốn tráng nóng nhân trứng gà, ăn kèm bát nước ninh xương ngọt thanh có chả và hành mùi."
      },
      {
        "name": "Phở vịt quay và phở Tráng Kìm",
        "desc": "Sợi phở tráng tay mềm dai, nước dùng thơm đậm đà."
      },
      {
        "name": "Gỏi cá bỗng sông Lô và cá lăng nướng",
        "desc": "Cá sông thịt chắc ngọt, chế biến thành gỏi, chả cá hoặc lẩu măng chua."
      },
      {
        "name": "Lợn đen Na Hang và gà đồi nướng",
        "desc": "Thịt thơm chắc, ướp gia vị núi rừng."
      },
      {
        "name": "Bánh gai Chiêm Hóa và bánh trứng kiến",
        "desc": "Bánh gai lá gai dẻo mịn; bánh trứng kiến làm theo mùa xuân có vị béo bùi độc đáo."
      },
      {
        "name": "Xôi ngũ sắc và cơm lam Bắc Mê",
        "desc": "Nhuộm màu hoàn toàn từ lá rừng tự nhiên."
      },
      {
        "name": "Cam sành Hàm Yên",
        "desc": "Vỏ sần, múi mọng nước, vị ngọt thanh nổi tiếng."
      },
      {
        "name": "Mật ong hoa bạc hà Mèo Vạc",
        "desc": "Mật ong màu xanh vàng dịu, hương thơm mát đặc trưng chỉ có trên cao nguyên đá."
      },
      {
        "name": "Chè Shan tuyết cổ thụ",
        "desc": "Búp chè phủ tuyết trắng, nước vàng sánh, hậu ngọt sâu."
      },
      {
        "name": "Thịt trâu, thịt lợn gác bếp và lạp xưởng hun khói",
        "desc": "Đặc sản vùng cao dễ bảo quản."
      },
      {
        "name": "Rượu ngô men lá Na Hang và rượu ngô Thanh Vân",
        "desc": "Ủ men lá truyền thống, hương thơm êm dịu."
      },
      {
        "name": "Bánh tam giác mạch, hồng không hạt Quản Bạ và cam sành Bắc Quang",
        "desc": "Thức quà đặc sản theo mùa."
      }
    ],
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\nTháng 9–11 và tháng 1–3.\n\n7.2. Phương tiện di chuyển\nĐến Tuyên Quang: Đi ô tô theo cao tốc Nội Bài – Lào Cai rẽ cao tốc Phú Thọ – Tuyên Quang.\nDi chuyển khám phá: Đi cung Hà Giang Loop nên thuê xe máy hoặc đặt tour Easy Rider bản địa; tham quan hồ Na Hang sử dụng thuyền du lịch.\n\n7.3. Mạng và Internet\nKhu vực đô thị và trung tâm thị trấn phủ sóng 4G tốt; một số đoạn đèo sâu tại Đồng Văn, Mèo Vạc, Hoàng Su Phì sóng yếu.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Nên mang tiền mặt khi đi chợ phiên vùng cao; có đa dạng dịch vụ từ homestay bản địa đến resort sinh thái.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nKhông nên ghép Tân Trào, Na Hang và Cao nguyên đá Đồng Văn vào chuyến đi 2 ngày vì quãng đường di chuyển dài; nên chia thành tuyến phía Nam và tuyến Cao nguyên đá cực Bắc.\nKhi chạy xe máy trên đèo Mã Pí Lèng, dốc Thẩm Mã, luôn giữ tốc độ chậm, bấm còi ở khúc cua khuất và tránh đi đêm.\nĐặt phòng sớm vào dịp Lễ hội Thành Tuyên và mùa hoa tam giác mạch.",
    "lat": 21.8236,
    "lng": 105.218,
    "image_url": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "1.865.270 người",
    "area": "13.795,50 km²",
    "license_plate": "Nhóm mã 22, 23",
    "phone_code": "0207, 0219",
    "postal_code": "300000, 310000",
    "banner_url": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=85",
    "attractions": [
      {
        "name": "Công viên địa chất toàn cầu UNESCO Cao nguyên đá Đồng Văn",
        "address": "Công viên địa chất toàn cầu UNESCO Cao nguyên đá Đồng Văn, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Di sản địa chất kỳ vĩ với Dốc Thẩm Mã, Phố cổ Đồng Văn, Dinh thự họ Vương và Núi Đôi Quản Bạ."
      },
      {
        "name": "Cột cờ Quốc gia Lũng Cú và Làng Lô Lô Chải",
        "address": "Cột cờ Quốc gia Lũng Cú và Làng Lô Lô Chải, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80",
        "desc": "Điểm cực Bắc thiêng liêng của Tổ quốc cùng ngôi làng cổ tích bên chân núi Rồng."
      },
      {
        "name": "Đèo Mã Pí Lèng và Hẻm vực Tu Sản – Sông Nho Quế",
        "address": "Đèo Mã Pí Lèng và Hẻm vực Tu Sản – Sông Nho Quế, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Cung đèo hùng vĩ bậc nhất Việt Nam, trải nghiệm đi thuyền trên dòng Nho Quế xanh ngọc."
      },
      {
        "name": "Ruộng bậc thang Hoàng Su Phì",
        "address": "Ruộng bậc thang Hoàng Su Phì, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Di tích danh thắng quốc gia tuyệt đẹp vào mùa nước đổ và mùa lúa chín."
      },
      {
        "name": "Khu di tích quốc gia đặc biệt Tân Trào",
        "address": "Khu di tích quốc gia đặc biệt Tân Trào, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Gồm Đình Tân Trào, Cây đa Tân Trào, Lán Nà Nưa – cái nôi của Cách mạng Tháng Tám."
      },
      {
        "name": "Khu du lịch sinh thái Na Hang – Lâm Bình",
        "address": "Khu du lịch sinh thái Na Hang – Lâm Bình, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Được ví như 'Hạ Long giữa đại ngàn' với cọc Vài Phạ, thác Khuổi Nhi và rừng nguyên sinh."
      },
      {
        "name": "Khu du lịch suối khoáng Mỹ Lâm",
        "address": "Khu du lịch suối khoáng Mỹ Lâm, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Nguồn khoáng nóng sunfua tự nhiên lý tưởng cho nghỉ dưỡng, chăm sóc sức khỏe."
      },
      {
        "name": "Thác Bản Ba và Hang Động Song Long",
        "address": "Thác Bản Ba và Hang Động Song Long, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=700&q=80",
        "desc": "Điểm đến sinh thái hoang sơ với hệ thống thác 3 tầng và thạch nhũ đẹp mắt."
      },
      {
        "name": "Làng văn hóa Du Già và Cổng trời Quản Bạ",
        "address": "Làng văn hóa Du Già và Cổng trời Quản Bạ, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=700&q=80",
        "desc": "Không gian bản làng yên bình, suối thác trong xanh được khách quốc tế đặc biệt yêu thích."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Tuyên Quang từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Tuyên Quang.\",\"likes\":367,\"shares\":116},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Tuyên Quang\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Tuyên Quang.\",\"likes\":121,\"shares\":71}]",
    "region": "Bắc",
    "sections": {
      "lead": "Tuyên Quang là tỉnh miền núi biên giới nằm ở trung tâm vùng Đông Bắc – Trung du và miền núi phía Bắc. Theo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Tuyên Quang mới được thành lập trên cơ sở sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của tỉnh Tuyên Quang cũ và tỉnh Hà Giang cũ, với trung tâm chính trị – hành chính đặt tại khu vực Tuyên Quang.\nSự hợp nhất giữa hai địa phương liền kề đã kiến tạo một không gian du lịch và di sản có sức hút bậc nhất miền Bắc, kết nối trọn vẹn từ 'Thủ đô Khu giải phóng – Thủ đô Kháng chiến' Tân Trào và hồ sinh thái Na Hang – Lâm Bình lên đến vùng cực Bắc Tổ quốc với Công viên địa chất toàn cầu UNESCO Cao nguyên đá Đồng Văn, đèo Mã Pí Lèng và ruộng bậc thang Hoàng Su Phì.\nTuyên Quang mới hội tụ đầy đủ lợi thế cho du lịch khám phá địa chất, phượt cung đường đèo biên giới, du lịch về nguồn lịch sử cách mạng, nghỉ dưỡng sinh thái hồ – thác – khoáng nóng và trải nghiệm lễ hội văn hóa độc đáo của hơn 22 dân tộc anh em.",
      "geography": {
        "location": "Tuyên Quang mới kéo dài từ vùng trung du hạ lưu sông Lô lên tận điểm cực Bắc Tổ quốc tại Lũng Cú, có đường biên giới dài hơn 277 km giáp tỉnh Vân Nam và Quảng Tây. Sau sáp nhập, tỉnh tiếp giáp với Cao Bằng, Lào Cai, Phú Thọ, Thái Nguyên và Trung Quốc.\nTuyến cao tốc Tuyên Quang – Phú Thọ và cao tốc Tuyên Quang – Hà Giang tạo thành trục giao thông xuyên suốt, rút ngắn đáng kể thời gian di chuyển từ Hà Nội lên vùng biên giới cực Bắc.",
        "terrain": "Địa hình Tuyên Quang mới phân hóa đa dạng từ vùng núi cao đá vôi hiểm trở phía Bắc đến đồi núi trung du và thung lũng phía Nam:\nVùng cao nguyên đá vôi phía Bắc: Tập trung ở Đồng Văn, Mèo Vạc, Yên Minh, Quản Bạ với độ cao 1.000–1.600 m, địa hình karst tai mèo hùng vĩ, hẻm vực Tu Sản sâu bậc nhất Đông Nam Á.\nVùng núi đất cao phía Tây: Nổi bật là dãy Tây Côn Lĩnh, Chiêu Lầu Thi và hệ thống ruộng bậc thang Hoàng Su Phì – Xín Mần.\nVùng núi đá vôi và lòng hồ giữa tỉnh: Khu vực Na Hang – Lâm Bình với hàng trăm ngọn núi đá vôi bao quanh mặt hồ xanh biếc.\nVùng đồi trung du và thung lũng phía Nam: Khu vực Sơn Dương, Yên Sơn, Hàm Yên có đồi thấp, vườn cam bạt ngàn và các bãi bồi màu mỡ ven sông.",
        "rivers": "Hai dòng sông huyết mạch là sông Lô và sông Gâm chảy từ vùng núi phía Bắc xuyên suốt địa bàn tỉnh, hội lưu tạo nên lòng hồ thủy điện Tuyên Quang rộng hơn 8.000 ha. Ở vùng cực Bắc còn có sông Nho Quế xanh ngọc chảy qua hẻm vực Tu Sản và sông Miện thơ mộng. Ngoài ra còn có nguồn suối khoáng nóng Mỹ Lâm nổi tiếng.",
        "origin": "Nghĩa là \"tuyên dương sự sáng suốt, rạng rỡ\", gắn liền với vùng đất cổ từng là thủ phủ của phủ An Bình thời Lý, Trần và cái nôi cách mạng Tân Trào."
      },
      "facts": {
        "population": "1.865.270 người",
        "area": "13.795,50 km²",
        "terrain": "Cao nguyên đá tai mèo, núi đất & lòng hồ",
        "elevation": "100 - 2.428m (đỉnh Tây Côn Lĩnh)",
        "licensePlate": "Nhóm mã 22, 23",
        "phoneCode": "0207, 0219",
        "postalCode": "300000, 310000"
      },
      "history": "Tuyên Quang mới mang trong mình hai mạch lịch sử đặc biệt sâu sắc: lịch sử giữ gìn phên giậu cực Bắc của vùng Hà Giang cũ và lịch sử 'Thủ đô Khu giải phóng' của vùng Tuyên Quang cũ.\nTại khu vực Tuyên Quang cũ, Thành nhà Mạc thế kỷ XVI ghi dấu một giai đoạn lịch sử đặc biệt. Trong Cách mạng Tháng Tám năm 1945 và kháng chiến chống Pháp, Tân Trào được chọn làm Thủ đô Khu giải phóng và Thủ đô Kháng chiến – nơi diễn ra Quốc dân Đại hội, nơi Bác Hồ ở và làm việc tại lán Nà Nưa, và nơi tổ chức Đại hội Đảng toàn quốc lần thứ II.\nTại khu vực Hà Giang cũ, vùng đất cực Bắc gắn liền với lịch sử định cư bền bỉ của người Mông, Tày, Dao, Lô Lô, Pà Thẻn, Pu Péo cùng các di tích lịch sử kiến trúc độc đáo như Dinh thự họ Vương, Phố cổ Đồng Văn và Cột cờ Lũng Cú – biểu tượng thiêng liêng khẳng định chủ quyền quốc gia.",
      "culture": "Tuyên Quang sau sáp nhập là một trong những địa phương đa dạng sắc tộc nhất cả nước với hơn 22 dân tộc, tạo nên kho tàng di sản văn hóa sống động.\nCác nét văn hóa tiêu biểu\nVăn hóa Cao nguyên đá và chợ phiên vùng cao: Nổi bật với chợ tình Khâu Vai, chợ phiên Đồng Văn – Mèo Vạc, kiến trúc nhà trình tường đất, tường rào đá xếp tay và văn hóa người Lô Lô Chải.\nNghệ thuật Hát Then – Đàn Tính và Hát Sình Ca: Hát Then của người Tày, Nùng là Di sản văn hóa phi vật thể đại diện của nhân loại; hát Sình Ca của người Cao Lan mang âm hưởng ngọt ngào sâu lắng.\nLễ hội Thành Tuyên và văn hóa Tín ngưỡng thờ Mẫu: Lễ hội Thành Tuyên với hàng trăm mô hình đèn Trung thu khổng lồ là thương hiệu văn hóa độc nhất vô nhị tại Việt Nam; hệ thống đền Hạ, đền Thượng, đền Ỷ La là trung tâm tín ngưỡng thờ Mẫu lớn.",
      "craftVillages": [
        {
          "name": "Làng dệt lanh Lùng Tám",
          "desc": "Nghề se sợi lanh, dệt vải, vẽ sáp ong và nhuộm chàm truyền thống của phụ nữ Mông."
        },
        {
          "name": "Làng nghề làm giấy bản và chạm bạc",
          "desc": "Gìn giữ kỹ thuật thủ công cổ truyền của người Dao, Mông."
        },
        {
          "name": "Làng nghề đan lát, nấu rượu ngô men lá",
          "desc": "Nổi tiếng với rượu ngô men lá Na Hang và rượu ngô Thanh Vân thơm nồng."
        },
        {
          "name": "Làng nghề chè đặc sản",
          "desc": "Sản xuất chè Shan tuyết cổ thụ hữu cơ và chè xanh chất lượng cao."
        }
      ],
      "weather": "Do trải dài theo vĩ độ và độ cao, khí hậu Tuyên Quang mới mang sắc thái nhiệt đới gió mùa vùng trung du ở phía Nam và cận ôn đới núi cao mát lạnh ở phía Bắc.\nMùa xuân: Mùa hoa đào phai, hoa mận trắng, hoa lê và hoa cải vàng rực rỡ khắp cao nguyên đá Đồng Văn; các lễ hội Lồng Tồng, lễ hội Gầu Tào diễn ra sôi động.\nMùa hè: Tháng 5–6 là mùa nước đổ đẹp như gương trên ruộng bậc thang Hoàng Su Phì; vùng hồ Na Hang – Lâm Bình mát mẻ, thích hợp đi thuyền ngắm thác Khuổi Nhi.\nMùa thu: Thời điểm rực rỡ nhất trong năm: tháng 8 âm lịch tưng bừng Lễ hội Thành Tuyên; tháng 9–10 lúa chín vàng Hoàng Su Phì; tháng 10–11 hoa tam giác mạch phủ tím Cao nguyên đá.\nMùa đông: Phía Bắc rét đậm, có sương mù và đôi khi có băng giá; phía Nam se lạnh, rất thích hợp tắm khoáng nóng Mỹ Lâm và thưởng thức cháo ấu tẩu, thắng cố.",
      "cuisine": [
        {
          "name": "Cháo ấu tẩu",
          "desc": "Nấu từ củ ấu tẩu ninh nhừ cùng gạo nếp, chân giò và trứng gà; có vị đắng nhẹ đặc trưng, béo ngậy và giải cảm rất tốt."
        },
        {
          "name": "Thắng cố và mèn mén",
          "desc": "Món ăn truyền thống tại các phiên chợ vùng cao Đồng Văn, Mèo Vạc, kết hợp thịt ngựa/bò ninh cùng thảo quả, quế, hồi."
        },
        {
          "name": "Bánh cuốn trứng chan nước xương",
          "desc": "Bánh cuốn tráng nóng nhân trứng gà, ăn kèm bát nước ninh xương ngọt thanh có chả và hành mùi."
        },
        {
          "name": "Phở vịt quay và phở Tráng Kìm",
          "desc": "Sợi phở tráng tay mềm dai, nước dùng thơm đậm đà."
        },
        {
          "name": "Gỏi cá bỗng sông Lô và cá lăng nướng",
          "desc": "Cá sông thịt chắc ngọt, chế biến thành gỏi, chả cá hoặc lẩu măng chua."
        },
        {
          "name": "Lợn đen Na Hang và gà đồi nướng",
          "desc": "Thịt thơm chắc, ướp gia vị núi rừng."
        },
        {
          "name": "Bánh gai Chiêm Hóa và bánh trứng kiến",
          "desc": "Bánh gai lá gai dẻo mịn; bánh trứng kiến làm theo mùa xuân có vị béo bùi độc đáo."
        },
        {
          "name": "Xôi ngũ sắc và cơm lam Bắc Mê",
          "desc": "Nhuộm màu hoàn toàn từ lá rừng tự nhiên."
        },
        {
          "name": "Cam sành Hàm Yên",
          "desc": "Vỏ sần, múi mọng nước, vị ngọt thanh nổi tiếng."
        },
        {
          "name": "Mật ong hoa bạc hà Mèo Vạc",
          "desc": "Mật ong màu xanh vàng dịu, hương thơm mát đặc trưng chỉ có trên cao nguyên đá."
        },
        {
          "name": "Chè Shan tuyết cổ thụ",
          "desc": "Búp chè phủ tuyết trắng, nước vàng sánh, hậu ngọt sâu."
        },
        {
          "name": "Thịt trâu, thịt lợn gác bếp và lạp xưởng hun khói",
          "desc": "Đặc sản vùng cao dễ bảo quản."
        },
        {
          "name": "Rượu ngô men lá Na Hang và rượu ngô Thanh Vân",
          "desc": "Ủ men lá truyền thống, hương thơm êm dịu."
        },
        {
          "name": "Bánh tam giác mạch, hồng không hạt Quản Bạ và cam sành Bắc Quang",
          "desc": "Thức quà đặc sản theo mùa."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Thành Tuyên",
          "desc": "Lễ hội Trung thu lớn và độc đáo nhất Việt Nam với hàng trăm mô hình đèn khổng lồ diễu hành trên phố.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Hoa Tam giác mạch",
          "desc": "Tôn vinh vẻ đẹp loài hoa biểu tượng của Cao nguyên đá Đồng Văn.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Chợ tình Khâu Vai",
          "desc": "Phiên chợ phong lưu trăm năm tuổi mang giá trị nhân văn sâu sắc.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Nhảy lửa của người Pà Thẻn",
          "desc": "Nghi lễ tâm linh kỳ bí, thể hiện sức mạnh và niềm tin của cộng đồng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Lồng Tồng và Lễ hội Đền Hạ – Đền Thượng",
          "desc": "Gắn với tín ngưỡng nông nghiệp và thờ Mẫu đầu xuân.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\nTháng 9–11 và tháng 1–3.\n\n7.2. Phương tiện di chuyển\nĐến Tuyên Quang: Đi ô tô theo cao tốc Nội Bài – Lào Cai rẽ cao tốc Phú Thọ – Tuyên Quang.\nDi chuyển khám phá: Đi cung Hà Giang Loop nên thuê xe máy hoặc đặt tour Easy Rider bản địa; tham quan hồ Na Hang sử dụng thuyền du lịch.\n\n7.3. Mạng và Internet\nKhu vực đô thị và trung tâm thị trấn phủ sóng 4G tốt; một số đoạn đèo sâu tại Đồng Văn, Mèo Vạc, Hoàng Su Phì sóng yếu.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Nên mang tiền mặt khi đi chợ phiên vùng cao; có đa dạng dịch vụ từ homestay bản địa đến resort sinh thái.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nKhông nên ghép Tân Trào, Na Hang và Cao nguyên đá Đồng Văn vào chuyến đi 2 ngày vì quãng đường di chuyển dài; nên chia thành tuyến phía Nam và tuyến Cao nguyên đá cực Bắc.\nKhi chạy xe máy trên đèo Mã Pí Lèng, dốc Thẩm Mã, luôn giữ tốc độ chậm, bấm còi ở khúc cua khuất và tránh đi đêm.\nĐặt phòng sớm vào dịp Lễ hội Thành Tuyên và mùa hoa tam giác mạch."
    },
    "tourism_types": "[{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1}]"
  },
  {
    "id": 4,
    "name": "Điện Biên",
    "location": "Điện Biên, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "description": "Điện Biên là tỉnh miền núi biên giới nằm ở cực Tây vùng Tây Bắc Việt Nam, nổi tiếng toàn cầu với Chiến thắng lịch sử Điện Biên Phủ năm 1954 'lừng lẫy năm châu, chấn động địa cầu'. Bên cạnh chiều sâu lịch sử hào hùng, tỉnh còn sở hữu thiên nhiên hùng vĩ, cánh đồng Mường Thanh rộng lớn bậc nhất Tây Bắc và bản sắc văn hóa phong phú của 19 dân tộc.\nTheo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Điện Biên được giữ nguyên hiện trạng diện tích và dân số, không sáp nhập với tỉnh khác.\nLà tỉnh duy nhất của Việt Nam có chung đường biên giới với cả Lào và Trung Quốc, Điện Biên là điểm đến đặc sắc cho du lịch về nguồn – lịch sử, khám phá cực Tây Tổ quốc, du lịch sinh thái núi rừng và trải nghiệm văn hóa hoa ban.",
    "overview": "Điện Biên là tỉnh miền núi biên giới nằm ở cực Tây vùng Tây Bắc Việt Nam, nổi tiếng toàn cầu với Chiến thắng lịch sử Điện Biên Phủ năm 1954 'lừng lẫy năm châu, chấn động địa cầu'. Bên cạnh chiều sâu lịch sử hào hùng, tỉnh còn sở hữu thiên nhiên hùng vĩ, cánh đồng Mường Thanh rộng lớn bậc nhất Tây Bắc và bản sắc văn hóa phong phú của 19 dân tộc.\nTheo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Điện Biên được giữ nguyên hiện trạng diện tích và dân số, không sáp nhập với tỉnh khác.\nLà tỉnh duy nhất của Việt Nam có chung đường biên giới với cả Lào và Trung Quốc, Điện Biên là điểm đến đặc sắc cho du lịch về nguồn – lịch sử, khám phá cực Tây Tổ quốc, du lịch sinh thái núi rừng và trải nghiệm văn hóa hoa ban.",
    "highlights": [
      "Bảo tàng Chiến thắng lịch sử Điện Biên Phủ",
      "Đồi A1 và Nghĩa trang Liệt sĩ A1",
      "Hầm Đờ Cát và Cầu Mường Thanh",
      "Sở chỉ huy Chiến dịch Điện Biên Phủ",
      "Cột mốc cực Tây A Pa Chải",
      "Đèo Pha Đin",
      "Hồ Pá Khoang",
      "Cao nguyên đá Tủa Chùa",
      "Cánh đồng Mường Thanh"
    ],
    "cuisine": [
      {
        "name": "Gà nướng mắc khén",
        "desc": "Gà bản tẩm ướp mắc khén, sả, gừng, ớt tươi rồi nướng than hồng cho da giòn, thịt thơm lừng."
      },
      {
        "name": "Pa pỉnh tộp",
        "desc": "Cá chép hoặc cá trôi suối nướng gập cùng thảo mộc và gia vị đặc trưng Tây Bắc."
      },
      {
        "name": "Xôi nếp nương Điện Biên",
        "desc": "Hạt nếp mẩy, dẻo thơm, không dính tay, ăn kèm thịt nướng hoặc chẩm chéo."
      },
      {
        "name": "Bắp cải cuốn nhót xanh",
        "desc": "Món ăn vặt độc đáo gồm lá bắp cải cuốn nhót xanh, rau mùi, gừng, chấm chẩm chéo cay nồng."
      },
      {
        "name": "Vịt om hoa chuối",
        "desc": "Vịt bản nấu cùng hoa chuối rừng, gạo nếp giã nhỏ và mắc khén tạo vị bùi béo."
      },
      {
        "name": "Nậm pịa",
        "desc": "Món ăn truyền thống kén người ăn nhưng đậm đà bản sắc ẩm thực Thái."
      },
      {
        "name": "Gạo Điện Biên",
        "desc": "Trồng trên cánh đồng Mường Thanh màu mỡ, hạt bóng, dẻo thơm nổi tiếng cả nước."
      },
      {
        "name": "Thịt trâu, thịt lợn gác bếp",
        "desc": "Đặc sản hun khói đậm hương mắc khén."
      },
      {
        "name": "Chẩm chéo",
        "desc": "Gia vị chấm đặc trưng từ muối, ớt nướng, tỏi, mắc khén và rau thơm."
      },
      {
        "name": "Sâu chít Điện Biên",
        "desc": "Đặc sản quý thường dùng ngâm rượu bổ dưỡng."
      },
      {
        "name": "Cà phê Mường Ảng và chè Shan tuyết Tủa Chùa",
        "desc": "Nông sản vùng cao chất lượng cao."
      }
    ],
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\nTháng 3, tháng 5, tháng 9–10 và tháng 11–12.\n\n7.2. Phương tiện di chuyển\nĐến Điện Biên: Bay thẳng từ Hà Nội hoặc TP. Hồ Chí Minh đến sân bay Điện Biên; hoặc đi xe khách giường nằm theo quốc lộ 6 qua đèo Pha Đin.\nTrong tỉnh: Taxi, xe máy thuê tại trung tâm để tham quan cụm di tích; đi A Pa Chải hoặc Tủa Chùa nên dùng xe máy số/côn tay hoặc ô tô gầm cao.\n\n7.3. Mạng và Internet\nKhu vực TP. Điện Biên Phủ cũ và các thị trấn có 4G/Wi-Fi đầy đủ; khu vực biên giới Mường Nhé – A Pa Chải sóng chập chờn.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Chi phí lưu trú, ăn uống ở mức phải chăng; vé tham quan các điểm di tích lịch sử có mức giá thấp, minh bạch.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nNên đặt vé tham quan bức tranh Panorama tại Bảo tàng Chiến thắng lịch sử Điện Biên Phủ sớm để tránh đông vào mùa cao điểm tháng 3 và tháng 5.\nNếu chinh phục Cột mốc số 0 – A Pa Chải, bắt buộc mang theo CCCD bản gốc để làm thủ tục đăng ký với Đồn Biên phòng A Pa Chải.\nKết hợp tham quan bản văn hóa người Thái vào buổi tối để trải nghiệm ẩm thực và giao lưu múa xòe.",
    "lat": 21.386,
    "lng": 103.0233,
    "image_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "673.091 người",
    "area": "9.539,93 km²",
    "license_plate": "Mã 27",
    "phone_code": "0215",
    "postal_code": "380000",
    "banner_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85",
    "attractions": [
      {
        "name": "Bảo tàng Chiến thắng lịch sử Điện Biên Phủ",
        "address": "Bảo tàng Chiến thắng lịch sử Điện Biên Phủ, Tỉnh Điện Biên",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Nổi bật với bức tranh Panorama 'Chiến dịch Điện Biên Phủ' quy mô hàng đầu thế giới, tái hiện sống động 56 ngày đêm lịch sử."
      },
      {
        "name": "Đồi A1 và Nghĩa trang Liệt sĩ A1",
        "address": "Đồi A1 và Nghĩa trang Liệt sĩ A1, Tỉnh Điện Biên",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80",
        "desc": "Cứ điểm ác liệt nhất của chiến dịch năm 1954, lưu giữ hố bộc phá ngàn cân, hầm ngầm và xác xe tăng."
      },
      {
        "name": "Hầm Đờ Cát và Cầu Mường Thanh",
        "address": "Hầm Đờ Cát và Cầu Mường Thanh, Tỉnh Điện Biên",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Trung tâm chỉ huy của tập đoàn cứ điểm Pháp nằm giữa lòng chảo Mường Thanh."
      },
      {
        "name": "Sở chỉ huy Chiến dịch Điện Biên Phủ",
        "address": "Sở chỉ huy Chiến dịch Điện Biên Phủ, Tỉnh Điện Biên",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Khu rừng nguyên sinh nơi Đại tướng Võ Nguyên Giáp và Bộ Chỉ huy làm việc suốt chiến dịch."
      },
      {
        "name": "Cột mốc cực Tây A Pa Chải",
        "address": "Cột mốc cực Tây A Pa Chải, Tỉnh Điện Biên",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Ngã ba biên giới Việt Nam – Lào – Trung Quốc, điểm đến mơ ước của giới xê dịch."
      },
      {
        "name": "Đèo Pha Đin",
        "address": "Đèo Pha Đin, Tỉnh Điện Biên",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700&q=80",
        "desc": "Cung đèo huyền thoại nối Sơn La và Điện Biên, gắn với lịch sử vận tải lương thực, vũ khí trong kháng chiến."
      },
      {
        "name": "Hồ Pá Khoang",
        "address": "Hồ Pá Khoang, Tỉnh Điện Biên",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Quần thể sinh thái hồ nước và đảo rừng xanh mát, lý tưởng cho nghỉ dưỡng và chèo thuyền."
      },
      {
        "name": "Cao nguyên đá Tủa Chùa",
        "address": "Cao nguyên đá Tủa Chùa, Tỉnh Điện Biên",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=700&q=80",
        "desc": "Nổi tiếng với rừng chè Shan tuyết cổ thụ hàng trăm năm tuổi, chợ phiên Xá Nhè và những thung lũng đá tai mèo hoang sơ."
      },
      {
        "name": "Cánh đồng Mường Thanh",
        "address": "Cánh đồng Mường Thanh, Tỉnh Điện Biên",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Vựa lúa lớn nhất Tây Bắc, tuyệt đẹp vào mùa lúa xanh và mùa gặt."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Điện Biên từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Điện Biên.\",\"likes\":285,\"shares\":77},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Điện Biên\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Điện Biên.\",\"likes\":279,\"shares\":71}]",
    "region": "Bắc",
    "sections": {
      "lead": "Điện Biên là tỉnh miền núi biên giới nằm ở cực Tây vùng Tây Bắc Việt Nam, nổi tiếng toàn cầu với Chiến thắng lịch sử Điện Biên Phủ năm 1954 'lừng lẫy năm châu, chấn động địa cầu'. Bên cạnh chiều sâu lịch sử hào hùng, tỉnh còn sở hữu thiên nhiên hùng vĩ, cánh đồng Mường Thanh rộng lớn bậc nhất Tây Bắc và bản sắc văn hóa phong phú của 19 dân tộc.\nTheo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Điện Biên được giữ nguyên hiện trạng diện tích và dân số, không sáp nhập với tỉnh khác.\nLà tỉnh duy nhất của Việt Nam có chung đường biên giới với cả Lào và Trung Quốc, Điện Biên là điểm đến đặc sắc cho du lịch về nguồn – lịch sử, khám phá cực Tây Tổ quốc, du lịch sinh thái núi rừng và trải nghiệm văn hóa hoa ban.",
      "geography": {
        "location": "Điện Biên nằm ở vị trí cực Tây của đất nước, phía Bắc giáp tỉnh Vân Nam, phía Tây và Tây Nam giáp nước CHDCND Lào. Trong nước, tỉnh tiếp giáp với Lai Châu ở phía Bắc và Sơn La ở phía Đông.\nĐiện Biên sở hữu Cảng hàng không Điện Biên và cửa khẩu quốc tế Tây Trang, là cửa ngõ giao thương quan trọng giữa Tây Bắc Việt Nam với Bắc Lào và Tây Nam Trung Quốc.",
        "terrain": "Địa hình Điện Biên chủ yếu là đồi núi dốc hiểm trở xen kẽ các thung lũng lòng chảo:\nVùng núi cao và dãy núi dài: Chạy theo hướng Tây Bắc – Đông Nam, tiêu biểu là dãy Pu Đen Đinh và đèo Pha Đin – một trong tứ đại đỉnh đèo miền Bắc.\nCánh đồng lòng chảo Mường Thanh: Rộng hơn 140 km², là cánh đồng lớn nhất vùng Tây Bắc, đóng vai trò trung tâm kinh tế, dân cư và lịch sử của tỉnh.\nHệ thống cao nguyên đá và thung lũng hẹp: Nổi bật là cao nguyên đá Tủa Chùa và các thung lũng dọc lưu vực sông Mã, sông Nậm Rốm.",
        "rivers": "Điện Biên có hệ thống sông suối thuộc ba lưu vực chính là sông Đà, sông Mã và sông Mê Kông. Sông Nậm Rốm chảy xuyên qua lòng chảo Mường Thanh mang phù sa tưới tiêu cho vựa lúa Điện Biên. Ngoài ra, tỉnh có hồ Pá Khoang rộng lớn với cảnh quan rừng núi bao quanh, rất thuận lợi cho du lịch sinh thái.",
        "origin": "Tên gọi do vua Thiệu Trị đặt năm 1841 triều Nguyễn, với ý nghĩa \"Điện\" là vững chãi, kiên định; \"Biên\" là biên cương, bờ cõi; mang ý nghĩa là \"pháo đài vững chắc bảo vệ biên cương của Tổ quốc\"."
      },
      "facts": {
        "population": "673.091 người",
        "area": "9.539,93 km²",
        "terrain": "Núi dốc hiểm trở xen kẽ lòng chảo",
        "elevation": "300 - 1.864m (đỉnh Pu Đen Đinh)",
        "licensePlate": "Mã 27",
        "phoneCode": "0215",
        "postalCode": "380000"
      },
      "history": "Vùng đất Điện Biên xưa có tên là Mường Thanh, gắn với truyền thuyết lập bản dựng mường của người Thái và công cuộc bảo vệ biên cương của thủ lĩnh Hoàng Công Chất thế kỷ XVIII.\nDấu mốc chói lọi nhất trong lịch sử hiện đại là Chiến dịch Điện Biên Phủ kéo dài 56 ngày đêm dưới sự chỉ huy của Đại tướng Võ Nguyên Giáp. Chiến thắng này đã chấm dứt ách thống trị của thực dân Pháp tại Đông Dương, mở ra kỷ nguyên mới cho lịch sử dân tộc.\nNgày nay, Quần thể di tích Chiến trường Điện Biên Phủ là Di tích quốc gia đặc biệt, quy tụ hàng chục điểm di tích gốc như Đồi A1, Hầm Đờ Cát, Cầu Mường Thanh, Sở chỉ huy Chiến dịch tại Mường Phăng, Tượng đài Chiến thắng và Bảo tàng Chiến thắng lịch sử Điện Biên Phủ.",
      "culture": "Điện Biên là mái nhà chung của 19 dân tộc anh em, trong đó dân tộc Thái và dân tộc Mông chiếm tỷ lệ cao nhất, tạo nên bản sắc văn hóa vừa hào hùng vừa trữ tình.\nCác nét văn hóa tiêu biểu\nVăn hóa hoa ban và Xòe Thái: Hoa ban là biểu tượng của núi rừng Điện Biên; nghệ thuật Xòe Thái với 6 điệu xòe cổ là linh hồn trong các dịp lễ hội cộng đồng.\nVăn hóa người Mông vùng cao Tủa Chùa, Mường Nhé: Gắn với chợ phiên vùng cao, tiếng khèn Mông, nghề nấu rượu Mông Pê và kỹ thuật canh tác trên nương đá.\nVăn hóa người Khơ Mú, Hà Nhì, Lào, Cống, Si La: Mỗi dân tộc đều gìn giữ ngôn ngữ, lễ tết, trang phục và kiến trúc nhà ở truyền thống đặc trưng.",
      "craftVillages": [
        {
          "name": "Nghề dệt thổ cẩm người Thái và người Lào",
          "desc": "Tạo ra khăn piêu, váy áo, đệm gối hoa văn sắc sảo."
        },
        {
          "name": "Nghề đan lát mây tre",
          "desc": "Làm mâm mây, ép khẩu, giỏ cá phục vụ đời sống và làm quà lưu niệm."
        },
        {
          "name": "Nghề rèn truyền thống của người Mông",
          "desc": "Nổi tiếng với kỹ thuật rèn thép thủ công tinh xảo."
        }
      ],
      "weather": "Điện Biên có khí hậu nhiệt đới gió mùa núi cao, mùa đông lạnh ít mưa, mùa hè nóng ẩm mưa nhiều.\nMùa xuân: Thời tiết ấm áp, khô ráo; tháng 3 là mùa hoa ban nở trắng rừng và diễn ra Lễ hội Hoa Ban lớn nhất năm.\nMùa hè: Nắng nóng vào ban ngày, mưa nhiều từ tháng 6 đến tháng 8; tháng 5 trùng dịp kỷ niệm Chiến thắng Điện Biên Phủ với nhiều hoạt động trang trọng.\nMùa thu: Trời trong xanh, mát mẻ; tháng 9–10 cánh đồng Mường Thanh vàng rực mùa lúa chín; tháng 11 hoa dã quỳ nở vàng dọc các sườn đồi.\nMùa đông: Lạnh và khô, sương mù buổi sáng, thuận lợi cho hành trình chinh phục A Pa Chải và săn mây đèo Pha Đin.",
      "cuisine": [
        {
          "name": "Gà nướng mắc khén",
          "desc": "Gà bản tẩm ướp mắc khén, sả, gừng, ớt tươi rồi nướng than hồng cho da giòn, thịt thơm lừng."
        },
        {
          "name": "Pa pỉnh tộp",
          "desc": "Cá chép hoặc cá trôi suối nướng gập cùng thảo mộc và gia vị đặc trưng Tây Bắc."
        },
        {
          "name": "Xôi nếp nương Điện Biên",
          "desc": "Hạt nếp mẩy, dẻo thơm, không dính tay, ăn kèm thịt nướng hoặc chẩm chéo."
        },
        {
          "name": "Bắp cải cuốn nhót xanh",
          "desc": "Món ăn vặt độc đáo gồm lá bắp cải cuốn nhót xanh, rau mùi, gừng, chấm chẩm chéo cay nồng."
        },
        {
          "name": "Vịt om hoa chuối",
          "desc": "Vịt bản nấu cùng hoa chuối rừng, gạo nếp giã nhỏ và mắc khén tạo vị bùi béo."
        },
        {
          "name": "Nậm pịa",
          "desc": "Món ăn truyền thống kén người ăn nhưng đậm đà bản sắc ẩm thực Thái."
        },
        {
          "name": "Gạo Điện Biên",
          "desc": "Trồng trên cánh đồng Mường Thanh màu mỡ, hạt bóng, dẻo thơm nổi tiếng cả nước."
        },
        {
          "name": "Thịt trâu, thịt lợn gác bếp",
          "desc": "Đặc sản hun khói đậm hương mắc khén."
        },
        {
          "name": "Chẩm chéo",
          "desc": "Gia vị chấm đặc trưng từ muối, ớt nướng, tỏi, mắc khén và rau thơm."
        },
        {
          "name": "Sâu chít Điện Biên",
          "desc": "Đặc sản quý thường dùng ngâm rượu bổ dưỡng."
        },
        {
          "name": "Cà phê Mường Ảng và chè Shan tuyết Tủa Chùa",
          "desc": "Nông sản vùng cao chất lượng cao."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Hoa Ban",
          "desc": "Sự kiện văn hóa – du lịch lớn nhất tỉnh, tôn vinh loài hoa biểu tượng của Tây Bắc với diễu hành đường phố, trình diễn dân ca, dân vũ.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Thành Bản Phủ",
          "desc": "Tưởng nhớ công lao của thủ lĩnh Hoàng Công Chất và nghĩa quân bảo vệ vùng Mường Thanh.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Đua thuyền đuôi én",
          "desc": "Tổ chức dịp đầu năm mới trên lòng hồ thủy điện Sơn La, gắn với văn hóa sông nước của người Thái Trắng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Tết té nước Bun Huột Nặm",
          "desc": "Diễn ra vào tháng 4 với nghi thức té nước cầu may mắn và mùa màng bội thu.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\nTháng 3, tháng 5, tháng 9–10 và tháng 11–12.\n\n7.2. Phương tiện di chuyển\nĐến Điện Biên: Bay thẳng từ Hà Nội hoặc TP. Hồ Chí Minh đến sân bay Điện Biên; hoặc đi xe khách giường nằm theo quốc lộ 6 qua đèo Pha Đin.\nTrong tỉnh: Taxi, xe máy thuê tại trung tâm để tham quan cụm di tích; đi A Pa Chải hoặc Tủa Chùa nên dùng xe máy số/côn tay hoặc ô tô gầm cao.\n\n7.3. Mạng và Internet\nKhu vực TP. Điện Biên Phủ cũ và các thị trấn có 4G/Wi-Fi đầy đủ; khu vực biên giới Mường Nhé – A Pa Chải sóng chập chờn.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Chi phí lưu trú, ăn uống ở mức phải chăng; vé tham quan các điểm di tích lịch sử có mức giá thấp, minh bạch.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nNên đặt vé tham quan bức tranh Panorama tại Bảo tàng Chiến thắng lịch sử Điện Biên Phủ sớm để tránh đông vào mùa cao điểm tháng 3 và tháng 5.\nNếu chinh phục Cột mốc số 0 – A Pa Chải, bắt buộc mang theo CCCD bản gốc để làm thủ tục đăng ký với Đồn Biên phòng A Pa Chải.\nKết hợp tham quan bản văn hóa người Thái vào buổi tối để trải nghiệm ẩm thực và giao lưu múa xòe."
    },
    "tourism_types": "[{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":2}]"
  },
  {
    "id": 5,
    "name": "Lai Châu",
    "location": "Lai Châu, Việt Nam",
    "category": "Sinh thái & Núi rừng",
    "description": "Lai Châu là tỉnh miền núi biên giới nằm ở khu vực Tây Bắc Việt Nam, nổi bật với những dãy núi cao hùng vĩ, nhiều đỉnh núi nằm trong nhóm cao nhất cả nước, các cung đường đèo ngoạn mục và không gian văn hóa đậm bản sắc của 20 dân tộc anh em.\nTrong đợt sắp xếp đơn vị hành chính cấp tỉnh năm 2025 theo Nghị quyết 202/2025/QH15, tỉnh Lai Châu được giữ nguyên diện tích tự nhiên và quy mô dân số, không thực hiện sáp nhập với địa phương khác.\nSở hữu địa hình hiểm trở nhưng giàu tiềm năng sinh thái, Lai Châu gây ấn tượng mạnh với đèo Ô Quy Hồ, cao nguyên Sìn Hồ, đỉnh Pu Si Lung, Pu Ta Leng, Bạch Mộc Lương Tử, cùng các bản du lịch cộng đồng như Sin Suối Hồ, Sì Thâu Chải. Đây là điểm đến lý tưởng cho du lịch mạo hiểm, trekking săn mây, khám phá thiên nhiên nguyên sơ và trải nghiệm văn hóa vùng cao Tây Bắc.",
    "overview": "Lai Châu là tỉnh miền núi biên giới nằm ở khu vực Tây Bắc Việt Nam, nổi bật với những dãy núi cao hùng vĩ, nhiều đỉnh núi nằm trong nhóm cao nhất cả nước, các cung đường đèo ngoạn mục và không gian văn hóa đậm bản sắc của 20 dân tộc anh em.\nTrong đợt sắp xếp đơn vị hành chính cấp tỉnh năm 2025 theo Nghị quyết 202/2025/QH15, tỉnh Lai Châu được giữ nguyên diện tích tự nhiên và quy mô dân số, không thực hiện sáp nhập với địa phương khác.\nSở hữu địa hình hiểm trở nhưng giàu tiềm năng sinh thái, Lai Châu gây ấn tượng mạnh với đèo Ô Quy Hồ, cao nguyên Sìn Hồ, đỉnh Pu Si Lung, Pu Ta Leng, Bạch Mộc Lương Tử, cùng các bản du lịch cộng đồng như Sin Suối Hồ, Sì Thâu Chải. Đây là điểm đến lý tưởng cho du lịch mạo hiểm, trekking săn mây, khám phá thiên nhiên nguyên sơ và trải nghiệm văn hóa vùng cao Tây Bắc.",
    "highlights": [
      "Đèo Ô Quy Hồ và Cầu kính Rồng Mây",
      "Cao nguyên Sìn Hồ",
      "Bản du lịch cộng đồng Sin Suối Hồ",
      "Bản Sì Thâu Chải",
      "Đỉnh Pu Ta Leng và Bạch Mộc Lương Tử",
      "Đồi chè Tân Uyên",
      "Động Pu Sam Cáp",
      "Khu di tích Đền thờ Vua Lê Thái Tổ"
    ],
    "cuisine": [
      {
        "name": "Lợn cắp nách",
        "desc": "Lợn bản nuôi thả rông, thịt chắc, ít mỡ, thường được quay nguyên con, nướng mắc khén hoặc hấp chấm chẩm chéo."
      },
      {
        "name": "Cá bống vùi tro",
        "desc": "Cá bống suối tẩm ướp gừng, sả, ớt, lá dong rồi vùi trong tro nóng cho chín thơm, giữ trọn vị ngọt tự nhiên."
      },
      {
        "name": "Xôi tím Lai Châu",
        "desc": "Gạo nếp nương ngâm nước lá khẩu cắm tạo màu tím bắt mắt, đồ chín dẻo thơm, ăn kèm muối vừng hoặc thịt nướng."
      },
      {
        "name": "Canh tiết lá đắng",
        "desc": "Món ăn truyền thống của người Thái, kết hợp vị đắng nhẹ của lá đắng với vị ngọt béo của tiết và thịt băm."
      },
      {
        "name": "Nộm rau dớn",
        "desc": "Rau dớn rừng hái ven suối, chần sơ rồi trộn lạc rang, chanh, tỏi, ớt và rau thơm."
      },
      {
        "name": "Pa pỉnh tộp",
        "desc": "Cá tươi mổ lưng, nhồi đầy gia vị mắc khén, sả, rau thơm rồi kẹp tre nướng trên than hồng."
      },
      {
        "name": "Thịt trâu gác bếp",
        "desc": "Thịt bắp trâu tẩm ướp gia vị Tây Bắc, hun khói bếp củi nhiều ngày."
      },
      {
        "name": "Chè cổ thụ Sìn Hồ và chè Ô Long Tam Đường",
        "desc": "Hương thơm thanh khiết, hậu ngọt sâu."
      },
      {
        "name": "Miến dong Bình Lư",
        "desc": "Đặc sản làng nghề truyền thống, dễ bảo quản."
      },
      {
        "name": "Mật ong rừng và sâm Lai Châu",
        "desc": "Dược liệu quý có giá trị cao của vùng núi cao."
      },
      {
        "name": "Rượu ngô Sùng Phài",
        "desc": "Ủ bằng men lá rừng truyền thống, vị êm và thơm nồng."
      }
    ],
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\nTháng 9–11 và tháng 2–4.\n\n7.2. Phương tiện di chuyển\nĐến Lai Châu: Di chuyển bằng xe khách giường nằm từ Hà Nội hoặc đi xe cá nhân.\nTrong tỉnh: Thuê xe máy hoặc ô tô gầm cao để di chuyển qua các tuyến đèo dốc; các điểm trekking cần đi cùng người dẫn đường bản địa.\n\n7.3. Mạng và Internet\nKhu vực trung tâm thành phố, thị trấn và các điểm du lịch lớn có sóng 4G ổn định; vùng sâu hoặc cung đường trekking núi cao sóng yếu hoặc không có sóng.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Chi phí ăn ở, homestay bản địa khá hợp lý; nên mang theo tiền mặt khi vào bản làng hoặc chợ phiên vùng cao.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nKiểm tra kỹ phanh xe, lốp xe trước khi đổ đèo Ô Quy Hồ hoặc lên cao nguyên Sìn Hồ.\nMang theo áo ấm kể cả vào mùa hè khi nghỉ đêm tại Sìn Hồ hoặc đi trekking.\nNên đặt trước porter và giấy phép khi chinh phục các đỉnh núi giáp biên giới như Pu Si Lung.\nTôn trọng phong tục tập quán, xin phép trước khi chụp ảnh cận mặt người dân bản địa.",
    "lat": 22.3964,
    "lng": 103.4684,
    "image_url": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "512.601 người",
    "area": "9.068,73 km²",
    "license_plate": "Mã 25",
    "phone_code": "0213",
    "postal_code": "390000",
    "banner_url": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=85",
    "attractions": [
      {
        "name": "Đèo Ô Quy Hồ và Cầu kính Rồng Mây",
        "address": "Đèo Ô Quy Hồ và Cầu kính Rồng Mây, Tỉnh Lai Châu",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Một trong 'tứ đại đỉnh đèo' Tây Bắc, nổi tiếng với biển mây bồng bềnh và tổ hợp cầu kính ở độ cao hơn 2.200 m."
      },
      {
        "name": "Cao nguyên Sìn Hồ",
        "address": "Cao nguyên Sìn Hồ, Tỉnh Lai Châu",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Được mệnh danh là 'Sa Pa thứ hai' với khí hậu mát mẻ quanh năm, chợ phiên vùng cao và dịch vụ tắm lá thuốc người Dao."
      },
      {
        "name": "Bản du lịch cộng đồng Sin Suối Hồ",
        "address": "Bản du lịch cộng đồng Sin Suối Hồ, Tỉnh Lai Châu",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=700&q=80",
        "desc": "Bản người Mông đạt giải thưởng Du lịch cộng đồng ASEAN, nổi bật với vườn địa lan, thác Trái Tim và cảnh quan sạch đẹp."
      },
      {
        "name": "Bản Sì Thâu Chải",
        "address": "Bản Sì Thâu Chải, Tỉnh Lai Châu",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80",
        "desc": "Bản người Dao nằm trên sườn núi cao, là điểm bay dù lượn và ngắm toàn cảnh thung lũng Tam Đường."
      },
      {
        "name": "Đỉnh Pu Ta Leng và Bạch Mộc Lương Tử",
        "address": "Đỉnh Pu Ta Leng và Bạch Mộc Lương Tử, Tỉnh Lai Châu",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Hai cung trekking săn mây, ngắm hoa đỗ quyên hàng đầu miền Bắc."
      },
      {
        "name": "Đồi chè Tân Uyên",
        "address": "Đồi chè Tân Uyên, Tỉnh Lai Châu",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=700&q=80",
        "desc": "Không gian xanh mướt trải dài ven quốc lộ 32, thích hợp chụp ảnh và tham quan nông nghiệp."
      },
      {
        "name": "Động Pu Sam Cáp",
        "address": "Động Pu Sam Cáp, Tỉnh Lai Châu",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=700&q=80",
        "desc": "Quần thể hang động đá vôi kỳ vĩ với hệ thống nhũ đá đa dạng gần trung tâm tỉnh."
      },
      {
        "name": "Khu di tích Đền thờ Vua Lê Thái Tổ",
        "address": "Khu di tích Đền thờ Vua Lê Thái Tổ, Tỉnh Lai Châu",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Lưu giữ bảo vật quốc gia bia cổ Lê Lợi khắc trên vách đá bên bờ sông Đà."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Lai Châu từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Lai Châu.\",\"likes\":123,\"shares\":61},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Lai Châu\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Lai Châu.\",\"likes\":197,\"shares\":39}]",
    "region": "Bắc",
    "sections": {
      "lead": "Lai Châu là tỉnh miền núi biên giới nằm ở khu vực Tây Bắc Việt Nam, nổi bật với những dãy núi cao hùng vĩ, nhiều đỉnh núi nằm trong nhóm cao nhất cả nước, các cung đường đèo ngoạn mục và không gian văn hóa đậm bản sắc của 20 dân tộc anh em.\nTrong đợt sắp xếp đơn vị hành chính cấp tỉnh năm 2025 theo Nghị quyết 202/2025/QH15, tỉnh Lai Châu được giữ nguyên diện tích tự nhiên và quy mô dân số, không thực hiện sáp nhập với địa phương khác.\nSở hữu địa hình hiểm trở nhưng giàu tiềm năng sinh thái, Lai Châu gây ấn tượng mạnh với đèo Ô Quy Hồ, cao nguyên Sìn Hồ, đỉnh Pu Si Lung, Pu Ta Leng, Bạch Mộc Lương Tử, cùng các bản du lịch cộng đồng như Sin Suối Hồ, Sì Thâu Chải. Đây là điểm đến lý tưởng cho du lịch mạo hiểm, trekking săn mây, khám phá thiên nhiên nguyên sơ và trải nghiệm văn hóa vùng cao Tây Bắc.",
      "geography": {
        "location": "Lai Châu nằm ở phía Tây Bắc của Việt Nam, có đường biên giới dài hơn 265 km giáp tỉnh Vân Nam ở phía Bắc. Sau sắp xếp đơn vị hành chính năm 2025, tỉnh tiếp giáp với Lào Cai, Sơn La và Điện Biên.\nVị trí phên giậu Tây Bắc mang lại cho Lai Châu vai trò chiến lược về quốc phòng – an ninh, đồng thời kết nối hành lang du lịch Tây Bắc qua quốc lộ 4D, quốc lộ 12 và cửa khẩu quốc tế Ma Lù Thàng.",
        "terrain": "Địa hình Lai Châu chủ yếu là núi cao, bị chia cắt mạnh bởi các thung lũng sâu và dãy núi lớn:\nVùng núi cao hiểm trở: Tập trung ở phía Đông và Đông Bắc gắn với dãy Hoàng Liên Sơn, nơi có nhiều đỉnh cao trên 2.800–3.000 m như Pu Si Lung, Pu Ta Leng, Bạch Mộc Lương Tử, Tả Liên Sơn.\nCao nguyên và thung lũng: Nổi bật là cao nguyên Sìn Hồ ở độ cao trung bình khoảng 1.500 m, thung lũng Tam Đường, Than Uyên và Mường So với ruộng bậc thang và bãi đất bằng canh tác.\nVùng đồi núi dốc ven sông: Chạy dọc lưu vực sông Đà và sông Nậm Na, tạo nên cảnh quan hồ thủy điện xen lẫn vách đá dựng đứng.",
        "rivers": "Lai Châu là vùng thượng nguồn quan trọng của hệ thống sông Đà – con sông có trữ năng thủy điện lớn bậc nhất Việt Nam. Ngoài ra còn có sông Nậm Na, sông Nậm Mu cùng nhiều suối thác tự nhiên như thác Tác Tình, thác Trái Tim.",
        "origin": "Tên gọi có gốc từ tiếng Thái \"Mường Lay\" (nơi giao nhau của các ngòi nước, sông suối) kết hợp với chữ Hán \"Châu\" (đơn vị hành chính miền biên viễn), chỉ vùng đất ngã ba sông nơi núi cao hiểm trở."
      },
      "facts": {
        "population": "512.601 người",
        "area": "9.068,73 km²",
        "terrain": "Núi cao hiểm trở, cao nguyên & thung lũng",
        "elevation": "400 - 3.083m (đỉnh Pu Si Lung)",
        "licensePlate": "Mã 25",
        "phoneCode": "0213",
        "postalCode": "390000"
      },
      "history": "Vùng đất Lai Châu có lịch sử lâu đời gắn với quá trình định cư của các dân tộc Thái, Mông, Dao, Hà Nhì, Lự, La Hủ, Cống, Mảng. Từ thời phong kiến, nơi đây thuộc xứ Hưng Hóa – vùng biên ải trọng yếu bảo vệ lãnh thổ phía Tây Bắc.\nNửa cuối thế kỷ XIX, vùng đất này từng chứng kiến nhiều cuộc nổi dậy chống thực dân Pháp. Trong kháng chiến chống Pháp, quân và dân Lai Châu đã phối hợp chặt chẽ với bộ đội chủ lực giải phóng địa bàn cuối năm 1953, góp phần quan trọng tạo thế bao vây chiến lược cho Chiến dịch Điện Biên Phủ năm 1954.\nNăm 2004, tỉnh Lai Châu cũ được chia tách thành hai tỉnh Lai Châu và Điện Biên. Trải qua hơn hai thập kỷ xây dựng, Lai Châu ngày nay vẫn bảo tồn được nhiều dấu ấn lịch sử như bia Lê Lợi, di tích lịch sử Bản Lướt và các không gian văn hóa cổ truyền của người Thái Trắng.",
      "culture": "Lai Châu là nơi hội tụ của 20 dân tộc anh em, trong đó người Thái, Mông, Dao, Hà Nhì, Lự, Khơ Mú chiếm tỷ lệ lớn, tạo nên bức tranh văn hóa đa sắc màu và giàu tính nguyên bản.\nCác nét văn hóa tiêu biểu\nVăn hóa người Thái: Nổi bật với nghệ thuật Xòe Thái, kiến trúc nhà sàn, chữ Thái cổ và lễ hội Then Kin Pang.\nVăn hóa người Mông và người Dao: Đặc sắc qua trang phục thổ cẩm sặc sỡ, nghệ thuật thổi khèn, lễ Cấp sắc của người Dao và đời sống gắn liền với núi cao tại Sìn Hồ, Sin Suối Hồ.\nVăn hóa các dân tộc ít người: Người Lự ở Bản Hon nổi tiếng với tục nhuộm răng đen và nghề dệt thổ cẩm tinh xảo; người Hà Nhì ở Mường Tè nổi bật với nhà trình tường và lễ hội cúng rừng.",
      "craftVillages": [
        {
          "name": "Nghề dệt thổ cẩm người Lự",
          "desc": "Sử dụng bông tự trồng, nhuộm chàm và dệt thủ công tạo ra hoa văn hình học tinh tế."
        },
        {
          "name": "Nghề rèn đúc nông cụ và chạm bạc",
          "desc": "Tạo ra dao đi rừng, lưỡi cày và trang sức bạc truyền thống của người Mông, Dao."
        },
        {
          "name": "Nghề làm miến dong Bình Lư",
          "desc": "Sản xuất từ củ dong riềng vùng cao, sợi miến dai trong, thơm tự nhiên."
        }
      ],
      "weather": "Lai Châu có khí hậu nhiệt đới gió mùa vùng núi cao, phân hóa rõ rệt theo độ cao và hai mùa mưa – khô.\nMùa xuân: Trời mát mẻ, hoa đào, hoa mận, hoa ban nở rộ khắp các bản làng và sườn núi. Đây là mùa lễ hội lớn nhất trong năm.\nMùa hè: Có mưa nhiều, đôi khi xảy ra sạt lở cục bộ ở vùng núi dốc; tuy nhiên thác nước dồi dào và cao nguyên Sìn Hồ rất mát mẻ, phù hợp tránh nóng.\nMùa thu: Thời tiết khô ráo, nắng vàng nhẹ, ruộng bậc thang Than Uyên, Tân Uyên, Tam Đường chín rộ; đây là thời điểm đẹp nhất để săn mây và leo núi.\nMùa đông: Trời lạnh, nhiều sương mù, các đỉnh núi cao trên 2.500 m đôi khi có băng giá; thích hợp trải nghiệm ẩm thực nóng và tắm lá thuốc người Dao.",
      "cuisine": [
        {
          "name": "Lợn cắp nách",
          "desc": "Lợn bản nuôi thả rông, thịt chắc, ít mỡ, thường được quay nguyên con, nướng mắc khén hoặc hấp chấm chẩm chéo."
        },
        {
          "name": "Cá bống vùi tro",
          "desc": "Cá bống suối tẩm ướp gừng, sả, ớt, lá dong rồi vùi trong tro nóng cho chín thơm, giữ trọn vị ngọt tự nhiên."
        },
        {
          "name": "Xôi tím Lai Châu",
          "desc": "Gạo nếp nương ngâm nước lá khẩu cắm tạo màu tím bắt mắt, đồ chín dẻo thơm, ăn kèm muối vừng hoặc thịt nướng."
        },
        {
          "name": "Canh tiết lá đắng",
          "desc": "Món ăn truyền thống của người Thái, kết hợp vị đắng nhẹ của lá đắng với vị ngọt béo của tiết và thịt băm."
        },
        {
          "name": "Nộm rau dớn",
          "desc": "Rau dớn rừng hái ven suối, chần sơ rồi trộn lạc rang, chanh, tỏi, ớt và rau thơm."
        },
        {
          "name": "Pa pỉnh tộp",
          "desc": "Cá tươi mổ lưng, nhồi đầy gia vị mắc khén, sả, rau thơm rồi kẹp tre nướng trên than hồng."
        },
        {
          "name": "Thịt trâu gác bếp",
          "desc": "Thịt bắp trâu tẩm ướp gia vị Tây Bắc, hun khói bếp củi nhiều ngày."
        },
        {
          "name": "Chè cổ thụ Sìn Hồ và chè Ô Long Tam Đường",
          "desc": "Hương thơm thanh khiết, hậu ngọt sâu."
        },
        {
          "name": "Miến dong Bình Lư",
          "desc": "Đặc sản làng nghề truyền thống, dễ bảo quản."
        },
        {
          "name": "Mật ong rừng và sâm Lai Châu",
          "desc": "Dược liệu quý có giá trị cao của vùng núi cao."
        },
        {
          "name": "Rượu ngô Sùng Phài",
          "desc": "Ủ bằng men lá rừng truyền thống, vị êm và thơm nồng."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Gầu Tào",
          "desc": "Tổ chức dịp đầu xuân để cầu phúc, cầu mùa, nổi bật với nghi thức dựng cây nêu, múa khèn, đánh pao.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Then Kin Pang",
          "desc": "Tạ ơn thần linh và cầu bình an, gồm các nghi lễ cúng Then, múa xòe, té nước.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Nàng Han",
          "desc": "Tưởng nhớ nữ anh hùng Nàng Han có công bảo vệ bản mường.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Hạn Khuống và Xòe Chiêng",
          "desc": "Không gian giao duyên, hát đối và trình diễn nhạc cụ dân tộc đặc sắc.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Đền thờ Vua Lê Thái Tổ",
          "desc": "Gắn với di tích bia Lê Lợi, tưởng nhớ công lao dẹp loạn và bảo vệ biên cương.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\nTháng 9–11 và tháng 2–4.\n\n7.2. Phương tiện di chuyển\nĐến Lai Châu: Di chuyển bằng xe khách giường nằm từ Hà Nội hoặc đi xe cá nhân.\nTrong tỉnh: Thuê xe máy hoặc ô tô gầm cao để di chuyển qua các tuyến đèo dốc; các điểm trekking cần đi cùng người dẫn đường bản địa.\n\n7.3. Mạng và Internet\nKhu vực trung tâm thành phố, thị trấn và các điểm du lịch lớn có sóng 4G ổn định; vùng sâu hoặc cung đường trekking núi cao sóng yếu hoặc không có sóng.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Chi phí ăn ở, homestay bản địa khá hợp lý; nên mang theo tiền mặt khi vào bản làng hoặc chợ phiên vùng cao.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nKiểm tra kỹ phanh xe, lốp xe trước khi đổ đèo Ô Quy Hồ hoặc lên cao nguyên Sìn Hồ.\nMang theo áo ấm kể cả vào mùa hè khi nghỉ đêm tại Sìn Hồ hoặc đi trekking.\nNên đặt trước porter và giấy phép khi chinh phục các đỉnh núi giáp biên giới như Pu Si Lung.\nTôn trọng phong tục tập quán, xin phép trước khi chụp ảnh cận mặt người dân bản địa."
    },
    "tourism_types": "[{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":2}]"
  },
  {
    "id": 6,
    "name": "Sơn La",
    "location": "Sơn La, Việt Nam",
    "category": "Sinh thái & Núi rừng",
    "description": "Sơn La là tỉnh miền núi lớn thuộc vùng Tây Bắc Việt Nam, sở hữu diện tích tự nhiên lớn thứ ba cả nước và lớn nhất khu vực miền Bắc. Nơi đây nổi tiếng với cao nguyên Mộc Châu xanh mát, thiên đường săn mây Tà Xùa, lòng hồ thủy điện Sơn La hùng vĩ và vùng trồng cây ăn quả quy mô hàng đầu phía Bắc.\nTrong đợt sắp xếp đơn vị hành chính cấp tỉnh năm 2025 theo Nghị quyết 202/2025/QH15, tỉnh Sơn La giữ nguyên toàn bộ diện tích và dân số, không sáp nhập với địa phương khác.\nSơn La hội tụ đầy đủ lợi thế cho du lịch nghỉ dưỡng cao nguyên, du lịch nông nghiệp trải nghiệm, săn mây khám phá thiên nhiên, du lịch văn hóa 12 dân tộc và tham quan di tích lịch sử cách mạng.",
    "overview": "Sơn La là tỉnh miền núi lớn thuộc vùng Tây Bắc Việt Nam, sở hữu diện tích tự nhiên lớn thứ ba cả nước và lớn nhất khu vực miền Bắc. Nơi đây nổi tiếng với cao nguyên Mộc Châu xanh mát, thiên đường săn mây Tà Xùa, lòng hồ thủy điện Sơn La hùng vĩ và vùng trồng cây ăn quả quy mô hàng đầu phía Bắc.\nTrong đợt sắp xếp đơn vị hành chính cấp tỉnh năm 2025 theo Nghị quyết 202/2025/QH15, tỉnh Sơn La giữ nguyên toàn bộ diện tích và dân số, không sáp nhập với địa phương khác.\nSơn La hội tụ đầy đủ lợi thế cho du lịch nghỉ dưỡng cao nguyên, du lịch nông nghiệp trải nghiệm, săn mây khám phá thiên nhiên, du lịch văn hóa 12 dân tộc và tham quan di tích lịch sử cách mạng.",
    "highlights": [
      "Cao nguyên Mộc Châu",
      "Thiên đường mây Tà Xùa",
      "Thác Dải Yếm và Thác Nàng Tiên",
      "Di tích quốc gia đặc biệt Nhà tù Sơn La",
      "Bản Ngọc Chiến",
      "Lòng hồ Thủy điện Sơn La",
      "Rừng đặc dụng Xuân Nha và hang Dơi Mộc Châu"
    ],
    "cuisine": [
      {
        "name": "Bê chao Mộc Châu",
        "desc": "Thịt bê non cắt miếng vừa ăn, tẩm ướp sả, gừng rồi chao nhanh trong dầu sôi, ngoài giòn trong mềm ngọt, chấm tương bần."
      },
      {
        "name": "Cá hồi tươi Mộc Châu",
        "desc": "Nuôi trong nguồn nước suối lạnh, chế biến thành gỏi sashimi, lẩu, da cá chiên giòn."
      },
      {
        "name": "Pa pỉnh tộp và gà nướng mắc khén",
        "desc": "Món nướng đặc trưng của người Thái vùng lòng chảo và ven sông Đà."
      },
      {
        "name": "Nậm pịa",
        "desc": "Món ăn truyền thống của người Thái, có vị đắng nhẹ ban đầu và ngọt hậu đặc trưng."
      },
      {
        "name": "Ốc suối Bàng",
        "desc": "Loại ốc đá chỉ xuất hiện vào mùa mưa, thịt giòn thơm mùi lá thuốc rừng."
      },
      {
        "name": "Cơm lam và xôi ngũ sắc",
        "desc": "Thơm dẻo mùi gạo nếp nương và ống tre tươi."
      },
      {
        "name": "Mận hậu Mộc Châu, xoài tròn Yên Châu, nhãn sông Mã",
        "desc": "Trái cây đặc sản nổi tiếng theo mùa."
      },
      {
        "name": "Sữa tươi, bánh sữa, sữa chua Mộc Châu",
        "desc": "Thức quà quen thuộc của du khách khi rời cao nguyên."
      },
      {
        "name": "Chè Tà Xùa cổ thụ và chè Ô Long Mộc Châu",
        "desc": "Hương vị thanh tao, được ưa chuộng làm quà biếu."
      },
      {
        "name": "Cà phê Arabica Sơn La",
        "desc": "Thương hiệu cà phê chất lượng cao của vùng núi Tây Bắc."
      },
      {
        "name": "Thịt trâu gác bếp, chẩm chéo và măng khô",
        "desc": "Đặc sản bản địa dễ đóng gói mang về."
      }
    ],
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\nMộc Châu đẹp quanh năm; Tà Xùa đẹp nhất từ tháng 10 đến tháng 4 để săn mây.\n\n7.2. Phương tiện di chuyển\nĐến Sơn La: Đi ô tô cá nhân hoặc xe khách limousine từ Hà Nội theo quốc lộ 6.\nTrong tỉnh: Thuê xe máy để tự do khám phá đồi chè, thung lũng mận, Tà Xùa; đi lòng hồ Quỳnh Nhai sử dụng thuyền du lịch địa phương.\n\n7.3. Mạng và Internet\nPhủ sóng 4G/5G tốt tại Mộc Châu, TP. Sơn La cũ và các điểm du lịch chính; khu vực đỉnh núi Tà Xùa sóng yếu cục bộ.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Mộc Châu có đa dạng lựa chọn từ homestay bình dân đến resort cao cấp; các vùng khác chi phí rất hợp lý.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nTuyến quốc lộ 6 qua đèo Thung Khe, Vân Hồ thường có sương mù dày vào sáng sớm và chiều tối, cần bật đèn sương mù và đi chậm.\nĐặt phòng sớm tại Mộc Châu và Tà Xùa vào dịp cuối tuần, mùa hoa mận và lễ 2/9.\nKhi săn mây Tà Xùa, nên ở lại ít nhất 1 đêm để đón bình minh sớm trên sống lưng khủng long Háng Đồng.",
    "lat": 21.3276,
    "lng": 103.9148,
    "image_url": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "1.404.587 người",
    "area": "14.109,83 km²",
    "license_plate": "Mã 26",
    "phone_code": "0212",
    "postal_code": "360000",
    "banner_url": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1600&q=85",
    "attractions": [
      {
        "name": "Cao nguyên Mộc Châu",
        "address": "Cao nguyên Mộc Châu, Tỉnh Sơn La",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Điểm đến thiên nhiên khu vực hàng đầu thế giới với Đồi chè Trái tim, Rừng thông bản Áng, Thung lũng mận Nà Ka và Cầu kính Bạch Long."
      },
      {
        "name": "Thiên đường mây Tà Xùa",
        "address": "Thiên đường mây Tà Xùa, Tỉnh Sơn La",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Nổi tiếng với Sống lưng khủng long Háng Đồng, Mỏm cá heo, Cây cô đơn và biển mây bồng bềnh."
      },
      {
        "name": "Thác Dải Yếm và Thác Nàng Tiên",
        "address": "Thác Dải Yếm và Thác Nàng Tiên, Tỉnh Sơn La",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Những dòng thác mềm mại, xanh ngọc giữa núi rừng Mộc Châu – Vân Hồ."
      },
      {
        "name": "Di tích quốc gia đặc biệt Nhà tù Sơn La",
        "address": "Di tích quốc gia đặc biệt Nhà tù Sơn La, Tỉnh Sơn La",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Công trình lịch sử ghi dấu ý chí kiên cường của các chiến sĩ cách mạng và hình ảnh cây đào Tô Hiệu."
      },
      {
        "name": "Bản Ngọc Chiến",
        "address": "Bản Ngọc Chiến, Tỉnh Sơn La",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=700&q=80",
        "desc": "Được ví như 'miền cổ tích' với suối khoáng nóng tự nhiên, nhà gỗ pơ mu và ruộng bậc thang yên bình."
      },
      {
        "name": "Lòng hồ Thủy điện Sơn La",
        "address": "Lòng hồ Thủy điện Sơn La, Tỉnh Sơn La",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Không gian sơn thủy hữu tình được ví như 'vịnh Hạ Long trên cạn' của Tây Bắc, nổi bật với đền Nàng Han và vịnh Uy Phong."
      },
      {
        "name": "Rừng đặc dụng Xuân Nha và hang Dơi Mộc Châu",
        "address": "Rừng đặc dụng Xuân Nha và hang Dơi Mộc Châu, Tỉnh Sơn La",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=700&q=80",
        "desc": "Phù hợp cho du khách yêu thích khám phá sinh thái và địa chất."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Sơn La từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Sơn La.\",\"likes\":335,\"shares\":86},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Sơn La\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Sơn La.\",\"likes\":278,\"shares\":21}]",
    "region": "Bắc",
    "sections": {
      "lead": "Sơn La là tỉnh miền núi lớn thuộc vùng Tây Bắc Việt Nam, sở hữu diện tích tự nhiên lớn thứ ba cả nước và lớn nhất khu vực miền Bắc. Nơi đây nổi tiếng với cao nguyên Mộc Châu xanh mát, thiên đường săn mây Tà Xùa, lòng hồ thủy điện Sơn La hùng vĩ và vùng trồng cây ăn quả quy mô hàng đầu phía Bắc.\nTrong đợt sắp xếp đơn vị hành chính cấp tỉnh năm 2025 theo Nghị quyết 202/2025/QH15, tỉnh Sơn La giữ nguyên toàn bộ diện tích và dân số, không sáp nhập với địa phương khác.\nSơn La hội tụ đầy đủ lợi thế cho du lịch nghỉ dưỡng cao nguyên, du lịch nông nghiệp trải nghiệm, săn mây khám phá thiên nhiên, du lịch văn hóa 12 dân tộc và tham quan di tích lịch sử cách mạng.",
      "geography": {
        "location": "Sơn La nằm ở vị trí trung tâm vùng Tây Bắc, có đường biên giới dài khoảng 274 km giáp hai tỉnh Hủa Phăn và Luông Pha Băng ở phía Tây Nam. Sau sắp xếp năm 2025, tỉnh tiếp giáp với Điện Biên, Lai Châu, Lào Cai, Phú Thọ và Thanh Hóa.\nTuyến quốc lộ 6 chạy dọc toàn tỉnh là huyết mạch giao thông kết nối Hà Nội với khu vực Tây Bắc, giúp Mộc Châu trở thành điểm nghỉ dưỡng cuối tuần rất thuận tiện.",
        "terrain": "Địa hình Sơn La có độ cao trung bình 600–700 m, nổi bật với hai cao nguyên lớn xen kẽ các dãy núi cao và thung lũng sông:\nCao nguyên Mộc Châu và Nà Sản: Địa hình tương đối bằng phẳng, đất đỏ bazan màu mỡ, khí hậu ôn hòa, thuận lợi phát triển chè, bò sữa, cây ăn quả ôn đới và du lịch nghỉ dưỡng.\nVùng núi cao Bắc Yên – Mường La: Có dãy Tà Xùa, đỉnh Phu Sa Phìn cao trên 2.800 m, nổi tiếng với sống lưng khủng long và biển mây.\nThung lũng dọc sông Đà và sông Mã: Hình thành các vùng hồ thủy điện rộng lớn và cánh đồng bậc thang tại Ngọc Chiến, Quỳnh Nhai.",
        "rivers": "Sơn La có hai hệ thống sông lớn là sông Đà và sông Mã. Trên dòng sông Đà có công trình Thủy điện Sơn La – nhà máy thủy điện lớn nhất Đông Nam Á, tạo nên vùng lòng hồ Quỳnh Nhai rộng mênh mông với hàng chục đảo lớn nhỏ. Ngoài ra tỉnh còn sở hữu nhiều thác nước đẹp như thác Dải Yếm, thác Nàng Tiên, thác Chiềng Khoa và các mạch suối khoáng nóng tự nhiên tại Ngọc Chiến, Bản Mòng.",
        "origin": "\"Sơn\" là núi, \"La\" là trải dài, bao la; nghĩa là \"vùng non ngàn trải rộng\", định danh cho xứ sở cao nguyên trùng điệp của miền Tây Bắc."
      },
      "facts": {
        "population": "1.404.587 người",
        "area": "14.109,83 km²",
        "terrain": "Cao nguyên bazan, núi cao & lòng hồ",
        "elevation": "600 - 2.865m (đỉnh Tà Xùa)",
        "licensePlate": "Mã 26",
        "phoneCode": "0212",
        "postalCode": "360000"
      },
      "history": "Sơn La là vùng đất có lịch sử định cư lâu đời của người Thái, Mông, Kinh, Mường, Dao, Xinh Mun, Khơ Mú. Văn bia Quế Lâm Ngự Chế của vua Lê Thái Tông khắc trên vách núi Cằm năm 1440 là minh chứng lịch sử quan trọng về chủ quyền và văn hóa vùng đất này.\nTrong thời kỳ Pháp thuộc, thực dân Pháp xây dựng Nhà tù Sơn La để giam cầm các chiến sĩ cách mạng Việt Nam. Nơi đây đã trở thành 'trường học cách mạng' rèn luyện nhiều lãnh đạo tiền bối như Tô Hiệu, Lê Duẩn, Trường Chinh; hình ảnh cây đào Tô Hiệu trở thành biểu tượng bất khuất của tinh thần yêu nước.\nTrong kháng chiến chống Pháp và xây dựng chủ nghĩa xã hội, Sơn La đóng góp sức người, sức của cho Chiến dịch Điện Biên Phủ và ngày nay vươn lên thành trung tâm nông nghiệp công nghệ cao và năng lượng tái tạo hàng đầu Tây Bắc.",
      "culture": "Sơn La là nơi chung sống của 12 dân tộc anh em, tạo nên đời sống văn hóa cộng đồng đặc sắc và hiếu khách.\nCác nét văn hóa tiêu biểu\nNghệ thuật Xòe Thái và văn hóa bản Mường: Gắn liền với nhà sàn truyền thống, điệu múa sạp, khăn piêu và đời sống cộng đồng đoàn kết.\nVăn hóa người Mông ở Mộc Châu, Vân Hồ, Tà Xùa: Nổi bật với Tết Độc lập 2/9 sôi động, các trò chơi dân gian và tiếng khèn Mông.\nKhông gian văn hóa suối khoáng Ngọc Chiến: Gìn giữ kiến trúc nhà lợp gỗ pơ mu cổ kính và lối sống hài hòa với thiên nhiên.",
      "craftVillages": [
        {
          "name": "Nghề thêu khăn piêu và dệt thổ cẩm người Thái",
          "desc": "Sản phẩm tinh xảo với hoa văn rực rỡ, mang ý nghĩa văn hóa sâu sắc."
        },
        {
          "name": "Nghề chế biến chè và sản phẩm từ sữa",
          "desc": "Tạo nên thương hiệu chè Shan tuyết, chè Ô Long, bánh sữa, sữa chua nổi tiếng toàn quốc."
        },
        {
          "name": "Nghề làm giấy dó cổ truyền",
          "desc": "Gìn giữ phương pháp làm giấy thủ công từ vỏ cây dó của người Mông."
        }
      ],
      "weather": "Sơn La có khí hậu cận ôn đới ở vùng cao nguyên và nhiệt đới gió mùa ở vùng thung lũng, tạo nên cảnh sắc bốn mùa hoa trái quanh năm.\nMùa xuân: Mùa hoa mận trắng xóa thung lũng Nà Ka, hoa đào rừng, hoa ban nở rộ; thời tiết se lạnh, trong lành.\nMùa hè: Cao nguyên Mộc Châu mát mẻ hơn hẳn đồng bằng; tháng 5–6 là mùa thu hoạch mận hậu, đào chín rộ; thác nước đầy nước hùng vĩ.\nMùa thu: Trời khô ráo, nắng nhẹ; mùa hồng chín đỏ, mùa hoa cải trắng và dã quỳ nở rộ; lý tưởng để săn mây Tà Xùa.\nMùa đông: Trời lạnh, nhiều sương mù, cao điểm săn mây tại Tà Xùa, Xím Vàng và tắm khoáng nóng Ngọc Chiến.",
      "cuisine": [
        {
          "name": "Bê chao Mộc Châu",
          "desc": "Thịt bê non cắt miếng vừa ăn, tẩm ướp sả, gừng rồi chao nhanh trong dầu sôi, ngoài giòn trong mềm ngọt, chấm tương bần."
        },
        {
          "name": "Cá hồi tươi Mộc Châu",
          "desc": "Nuôi trong nguồn nước suối lạnh, chế biến thành gỏi sashimi, lẩu, da cá chiên giòn."
        },
        {
          "name": "Pa pỉnh tộp và gà nướng mắc khén",
          "desc": "Món nướng đặc trưng của người Thái vùng lòng chảo và ven sông Đà."
        },
        {
          "name": "Nậm pịa",
          "desc": "Món ăn truyền thống của người Thái, có vị đắng nhẹ ban đầu và ngọt hậu đặc trưng."
        },
        {
          "name": "Ốc suối Bàng",
          "desc": "Loại ốc đá chỉ xuất hiện vào mùa mưa, thịt giòn thơm mùi lá thuốc rừng."
        },
        {
          "name": "Cơm lam và xôi ngũ sắc",
          "desc": "Thơm dẻo mùi gạo nếp nương và ống tre tươi."
        },
        {
          "name": "Mận hậu Mộc Châu, xoài tròn Yên Châu, nhãn sông Mã",
          "desc": "Trái cây đặc sản nổi tiếng theo mùa."
        },
        {
          "name": "Sữa tươi, bánh sữa, sữa chua Mộc Châu",
          "desc": "Thức quà quen thuộc của du khách khi rời cao nguyên."
        },
        {
          "name": "Chè Tà Xùa cổ thụ và chè Ô Long Mộc Châu",
          "desc": "Hương vị thanh tao, được ưa chuộng làm quà biếu."
        },
        {
          "name": "Cà phê Arabica Sơn La",
          "desc": "Thương hiệu cà phê chất lượng cao của vùng núi Tây Bắc."
        },
        {
          "name": "Thịt trâu gác bếp, chẩm chéo và măng khô",
          "desc": "Đặc sản bản địa dễ đóng gói mang về."
        }
      ],
      "festivals": [
        {
          "name": "Ngày hội hái quả Mộc Châu",
          "desc": "Tổ chức tại thung lũng mận Nà Ka với nhiều hoạt động trải nghiệm hái mận, thi trình bày quả và văn nghệ dân tộc.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Tết Độc lập 2/9 của người Mông",
          "desc": "Ngày hội văn hóa lớn nhất trong năm của đồng bào Mông Tây Bắc, thu hút hàng vạn du khách.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Hoa Ban Sơn La",
          "desc": "Tôn vinh bản sắc văn hóa dân tộc Thái và cảnh sắc núi rừng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Đua thuyền truyền thống Quỳnh Nhai",
          "desc": "Diễn ra trên lòng hồ thủy điện Sơn La.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Hết Chá",
          "desc": "Lễ tạ ơn của người Thái Trắng với nhiều trò diễn dân gian hài hước, sâu sắc.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\nMộc Châu đẹp quanh năm; Tà Xùa đẹp nhất từ tháng 10 đến tháng 4 để săn mây.\n\n7.2. Phương tiện di chuyển\nĐến Sơn La: Đi ô tô cá nhân hoặc xe khách limousine từ Hà Nội theo quốc lộ 6.\nTrong tỉnh: Thuê xe máy để tự do khám phá đồi chè, thung lũng mận, Tà Xùa; đi lòng hồ Quỳnh Nhai sử dụng thuyền du lịch địa phương.\n\n7.3. Mạng và Internet\nPhủ sóng 4G/5G tốt tại Mộc Châu, TP. Sơn La cũ và các điểm du lịch chính; khu vực đỉnh núi Tà Xùa sóng yếu cục bộ.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Mộc Châu có đa dạng lựa chọn từ homestay bình dân đến resort cao cấp; các vùng khác chi phí rất hợp lý.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nTuyến quốc lộ 6 qua đèo Thung Khe, Vân Hồ thường có sương mù dày vào sáng sớm và chiều tối, cần bật đèn sương mù và đi chậm.\nĐặt phòng sớm tại Mộc Châu và Tà Xùa vào dịp cuối tuần, mùa hoa mận và lễ 2/9.\nKhi săn mây Tà Xùa, nên ở lại ít nhất 1 đêm để đón bình minh sớm trên sống lưng khủng long Háng Đồng."
    },
    "tourism_types": "[{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1}]"
  },
  {
    "id": 7,
    "name": "Lào Cai",
    "location": "Lào Cai, Việt Nam",
    "category": "Sinh thái & Núi rừng",
    "description": "Lào Cai là tỉnh miền núi biên giới nằm ở khu vực Tây Bắc – Trung du và miền núi phía Bắc. Theo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Lào Cai mới được thành lập từ việc hợp nhất toàn bộ diện tích tự nhiên và quy mô dân số của tỉnh Lào Cai cũ và tỉnh Yên Bái cũ, với trung tâm chính trị – hành chính đặt tại khu vực Yên Bái.\nViệc sáp nhập hai tỉnh nằm dọc trục sông Hồng và tuyến cao tốc Nội Bài – Lào Cai đã tạo nên một 'thủ phủ du lịch núi cao và ruộng bậc thang' hàng đầu cả nước. Lào Cai cũ đóng góp Khu du lịch quốc gia Sa Pa, đỉnh Fansipan – 'Nóc nhà Đông Dương', cao nguyên trắng Bắc Hà, thiên đường mây Y Tý và cửa khẩu quốc tế Lào Cai; trong khi Yên Bái cũ bổ sung Danh thắng quốc gia đặc biệt Ruộng bậc thang Mù Cang Chải, thung lũng Mường Lò, vùng chè cổ thụ Suối Giàng, đèo Khau Phạ và hồ Thác Bà.\nLào Cai mới là điểm đến toàn diện cho du lịch nghỉ dưỡng núi cao, trekking chinh phục đỉnh cao, ngắm ruộng bậc thang, khám phá chợ phiên đa sắc tộc, du lịch tâm linh dọc sông Hồng và giao thương biên giới.",
    "overview": "Lào Cai là tỉnh miền núi biên giới nằm ở khu vực Tây Bắc – Trung du và miền núi phía Bắc. Theo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Lào Cai mới được thành lập từ việc hợp nhất toàn bộ diện tích tự nhiên và quy mô dân số của tỉnh Lào Cai cũ và tỉnh Yên Bái cũ, với trung tâm chính trị – hành chính đặt tại khu vực Yên Bái.\nViệc sáp nhập hai tỉnh nằm dọc trục sông Hồng và tuyến cao tốc Nội Bài – Lào Cai đã tạo nên một 'thủ phủ du lịch núi cao và ruộng bậc thang' hàng đầu cả nước. Lào Cai cũ đóng góp Khu du lịch quốc gia Sa Pa, đỉnh Fansipan – 'Nóc nhà Đông Dương', cao nguyên trắng Bắc Hà, thiên đường mây Y Tý và cửa khẩu quốc tế Lào Cai; trong khi Yên Bái cũ bổ sung Danh thắng quốc gia đặc biệt Ruộng bậc thang Mù Cang Chải, thung lũng Mường Lò, vùng chè cổ thụ Suối Giàng, đèo Khau Phạ và hồ Thác Bà.\nLào Cai mới là điểm đến toàn diện cho du lịch nghỉ dưỡng núi cao, trekking chinh phục đỉnh cao, ngắm ruộng bậc thang, khám phá chợ phiên đa sắc tộc, du lịch tâm linh dọc sông Hồng và giao thương biên giới.",
    "highlights": [
      "Khu du lịch quốc gia Sa Pa và Đỉnh Fansipan",
      "Ruộng bậc thang Mù Cang Chải",
      "Đèo Khau Phạ và Thung lũng Tú Lệ",
      "Cao nguyên trắng Bắc Hà",
      "Y Tý – Bát Xát",
      "Hồ Thác Bà",
      "Vùng chè cổ thụ Suối Giàng và Suối khoáng nóng Trạm Tấu",
      "Cánh đồng Mường Lò – Nghĩa Lộ",
      "Trục tâm linh Đền Thượng – Đền Bảo Hà – Đền Đông Cuông"
    ],
    "cuisine": [
      {
        "name": "Lẩu cá hồi và cá tầm Sa Pa",
        "desc": "Cá nước lạnh thịt săn chắc, ăn lẩu chua cay hoặc làm gỏi sashimi giữa tiết trời se lạnh."
      },
      {
        "name": "Thắng cố và phở chua Bắc Hà",
        "desc": "Đặc sản trứ danh của chợ phiên vùng cao Bắc Hà."
      },
      {
        "name": "Đồ nướng Sa Pa và lợn cắp nách",
        "desc": "Xiên thịt cuốn cải mèo, cơm lam, trứng nướng than hồng ấm bụng."
      },
      {
        "name": "Xôi ngũ sắc và rêu suối nướng Mường Lò",
        "desc": "Món ăn truyền thống tinh tế của đồng bào Thái Nghĩa Lộ."
      },
      {
        "name": "Muồm muỗm rang Mường Lò và cá sông Hồng/hồ Thác Bà",
        "desc": "Cá lăng, cá chiên nướng giòn hoặc om măng chua."
      },
      {
        "name": "Bánh chưng đen Mường Lò",
        "desc": "Vỏ bánh nhuộm tro cây núc nác, nhân thịt lợn bản thơm ngậy."
      },
      {
        "name": "Cốm Tú Lệ và gạo nếp Tan Tú Lệ",
        "desc": "Hạt cốm xanh mềm, thơm nức mùi lúa non vùng cao."
      },
      {
        "name": "Chè Shan tuyết cổ thụ Suối Giàng",
        "desc": "Đặc sản trà quý từ những cây chè cổ thụ trên độ cao 1.400 m."
      },
      {
        "name": "Mận Tam Hoa Bắc Hà, đào Sa Pa và quế Văn Yên",
        "desc": "Nông sản đặc trưng theo mùa."
      },
      {
        "name": "Tương ớt Mường Khương",
        "desc": "Cay nồng, thơm mùi thảo quả và hạt mùi."
      },
      {
        "name": "Rượu ngô Bản Phố, rượu San Lùng và thịt trâu gác bếp",
        "desc": "Đặc sản Tây Bắc được ưa chuộng làm quà."
      },
      {
        "name": "Tranh đá quý Lục Yên và đồ thổ cẩm Sa Pa",
        "desc": "Quà lưu niệm thủ công mỹ nghệ cao cấp."
      }
    ],
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\nSa Pa đẹp quanh năm; Mù Cang Chải và Y Tý đẹp nhất vào tháng 5–6 và tháng 9–10; Bắc Hà sôi động vào tháng 6.\n\n7.2. Phương tiện di chuyển\nĐến Lào Cai: Đi ô tô/xe limousine theo cao tốc Nội Bài – Lào Cai; hoặc đi tàu hỏa đêm Hà Nội – Lào Cai.\nTrong tỉnh: Kết nối giữa khu vực Lào Cai cũ và Yên Bái cũ rất thuận tiện qua cao tốc Nội Bài – Lào Cai và quốc lộ 32. Đi Y Tý, Mù Cang Chải, Trạm Tấu nên sử dụng xe máy hoặc ô tô gầm cao.\n\n7.3. Mạng và Internet\nPhủ sóng 4G/5G mạnh tại Sa Pa, khu vực TP. Lào Cai cũ, TP. Yên Bái cũ và Nghĩa Lộ; một số bản sâu ở Y Tý, Trạm Tấu sóng yếu.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Sa Pa và Mù Cang Chải có đủ phân khúc từ homestay bình dân đến khu nghỉ dưỡng 5 sao quốc tế.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nNên đặt vé cáp treo Fansipan trực tuyến và kiểm tra dự báo thời tiết trước khi lên đỉnh để tránh ngày mù sương dày.\nChợ phiên Bắc Hà chỉ họp vào sáng Chủ Nhật hàng tuần; cần sắp xếp lịch trình phù hợp.\nNếu đi Mù Cang Chải mùa lúa chín, nên đặt homestay trước 3–4 tuần.",
    "lat": 22.4856,
    "lng": 103.9707,
    "image_url": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "1.778.785 người",
    "area": "13.256,92 km²",
    "license_plate": "Nhóm mã 24, 21",
    "phone_code": "0214, 0216",
    "postal_code": "330000, 320000",
    "banner_url": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=1600&q=85",
    "attractions": [
      {
        "name": "Khu du lịch quốc gia Sa Pa và Đỉnh Fansipan",
        "address": "Khu du lịch quốc gia Sa Pa và Đỉnh Fansipan, Tỉnh Lào Cai",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Biểu tượng du lịch Tây Bắc với Nhà thờ Đá, bản Cát Cát, thung lũng Mường Hoa, cáp treo lên đỉnh Fansipan 3.143 m."
      },
      {
        "name": "Ruộng bậc thang Mù Cang Chải",
        "address": "Ruộng bậc thang Mù Cang Chải, Tỉnh Lào Cai",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Di tích danh thắng quốc gia đặc biệt với Đồi Mâm Xôi, Đồi Móng Ngựa, Cầu Ba Nhà và Rừng trúc Mồ Dề."
      },
      {
        "name": "Đèo Khau Phạ và Thung lũng Tú Lệ",
        "address": "Đèo Khau Phạ và Thung lũng Tú Lệ, Tỉnh Lào Cai",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Một trong tứ đại đỉnh đèo Việt Nam, điểm bay dù lượn hàng đầu cả nước."
      },
      {
        "name": "Cao nguyên trắng Bắc Hà",
        "address": "Cao nguyên trắng Bắc Hà, Tỉnh Lào Cai",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=700&q=80",
        "desc": "Nổi tiếng với Dinh thự Hoàng A Tưởng, chợ phiên Bắc Hà và mùa hoa mận trắng."
      },
      {
        "name": "Y Tý – Bát Xát",
        "address": "Y Tý – Bát Xát, Tỉnh Lào Cai",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Thiên đường săn mây, rừng già nguyên sinh và bản làng nhà trình tường của người Hà Nhì."
      },
      {
        "name": "Hồ Thác Bà",
        "address": "Hồ Thác Bà, Tỉnh Lào Cai",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Hồ nhân tạo rộng lớn với hơn 1.300 đảo xanh và hang động Thủy Tiên."
      },
      {
        "name": "Vùng chè cổ thụ Suối Giàng và Suối khoáng nóng Trạm Tấu",
        "address": "Vùng chè cổ thụ Suối Giàng và Suối khoáng nóng Trạm Tấu, Tỉnh Lào Cai",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=700&q=80",
        "desc": "Điểm nghỉ dưỡng, trekking đỉnh Tà Xùa, Tà Chì Nhù và thưởng trà giữa mây ngàn."
      },
      {
        "name": "Cánh đồng Mường Lò – Nghĩa Lộ",
        "address": "Cánh đồng Mường Lò – Nghĩa Lộ, Tỉnh Lào Cai",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80",
        "desc": "Cái nôi văn hóa Thái Đen với ẩm thực phong phú và điệu xòe cổ."
      },
      {
        "name": "Trục tâm linh Đền Thượng – Đền Bảo Hà – Đền Đông Cuông",
        "address": "Trục tâm linh Đền Thượng – Đền Bảo Hà – Đền Đông Cuông, Tỉnh Lào Cai",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Hệ thống di tích tâm linh nổi tiếng dọc lưu vực sông Hồng."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Lào Cai từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Lào Cai.\",\"likes\":400,\"shares\":103},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Lào Cai\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Lào Cai.\",\"likes\":310,\"shares\":35}]",
    "region": "Bắc",
    "sections": {
      "lead": "Lào Cai là tỉnh miền núi biên giới nằm ở khu vực Tây Bắc – Trung du và miền núi phía Bắc. Theo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Lào Cai mới được thành lập từ việc hợp nhất toàn bộ diện tích tự nhiên và quy mô dân số của tỉnh Lào Cai cũ và tỉnh Yên Bái cũ, với trung tâm chính trị – hành chính đặt tại khu vực Yên Bái.\nViệc sáp nhập hai tỉnh nằm dọc trục sông Hồng và tuyến cao tốc Nội Bài – Lào Cai đã tạo nên một 'thủ phủ du lịch núi cao và ruộng bậc thang' hàng đầu cả nước. Lào Cai cũ đóng góp Khu du lịch quốc gia Sa Pa, đỉnh Fansipan – 'Nóc nhà Đông Dương', cao nguyên trắng Bắc Hà, thiên đường mây Y Tý và cửa khẩu quốc tế Lào Cai; trong khi Yên Bái cũ bổ sung Danh thắng quốc gia đặc biệt Ruộng bậc thang Mù Cang Chải, thung lũng Mường Lò, vùng chè cổ thụ Suối Giàng, đèo Khau Phạ và hồ Thác Bà.\nLào Cai mới là điểm đến toàn diện cho du lịch nghỉ dưỡng núi cao, trekking chinh phục đỉnh cao, ngắm ruộng bậc thang, khám phá chợ phiên đa sắc tộc, du lịch tâm linh dọc sông Hồng và giao thương biên giới.",
      "geography": {
        "location": "Lào Cai mới nằm dọc theo thung lũng sông Hồng, phía Bắc giáp tỉnh Vân Nam với đường biên giới dài hơn 182 km và cặp cửa khẩu quốc tế Lào Cai – Hà Khẩu. Sau sáp nhập, tỉnh tiếp giáp với Lai Châu, Sơn La, Phú Thọ, Tuyên Quang và Trung Quốc.\nTuyến cao tốc Nội Bài – Lào Cai và đường sắt Hà Nội – Lào Cai chạy xuyên suốt dọc chiều dài tỉnh, biến Lào Cai mới thành hành lang kinh tế – du lịch Côn Minh – Lào Cai – Hà Nội – Hải Phòng đặc biệt thuận tiện.",
        "terrain": "Địa hình Lào Cai mới vô cùng hùng vĩ, nổi bật với dãy Hoàng Liên Sơn đồ sộ chạy dọc phía Tây và các thung lũng sông lớn:\nDãy núi cao Hoàng Liên Sơn: Nơi hội tụ nhiều đỉnh núi cao nhất Việt Nam như Fansipan, Lảo Thẩn, Nhìu Cồ San, Tà Chì Nhù, Tà Xùa – Trạm Tấu.\nVùng ruộng bậc thang và cao nguyên: Nổi bật là ruộng bậc thang Mù Cang Chải, Tú Lệ, Y Tý, Tả Van, Lao Chải và cao nguyên Bắc Hà.\nThung lũng lòng chảo và vùng hồ: Cánh đồng Mường Lò – Nghĩa Lộ và vùng hồ Thác Bà với hơn 1.300 hòn đảo xanh mát.",
        "rivers": "Sông Hồng chảy vào đất Việt tại Lũng Pô rồi xuyên dọc qua toàn tỉnh Lào Cai mới, mang lại nguồn phù sa và cảnh quan dọc hai bờ. Bên cạnh đó còn có sông Chảy, sông Nậm Thi, suối Mường Hoa và hệ thống thác nước hùng vĩ như Thác Bạc, Thác Tình Yêu, Thác Mơ Mù Cang Chải cùng các mỏ suối khoáng nóng tại Trạm Tấu, Văn Chấn.",
        "origin": "Tên gọi bắt nguồn từ âm tiếng Hán - H'Mông cổ \"Lão Nhai\" (老街 - nghĩa là \"Phố Cổ\" ven bờ sông Hồng), qua cách phát âm của người Pháp và người địa phương dần biến âm thành \"Lào Cai\"."
      },
      "facts": {
        "population": "1.778.785 người",
        "area": "13.256,92 km²",
        "terrain": "Dãy Hoàng Liên Sơn đồ sộ, ruộng bậc thang & thung lũng",
        "elevation": "80 - 3.143m (đỉnh Fansipan)",
        "licensePlate": "Nhóm mã 24, 21",
        "phoneCode": "0214, 0216",
        "postalCode": "330000, 320000"
      },
      "history": "Dọc theo lưu vực sông Hồng, vùng đất Lào Cai – Yên Bái là cửa ngõ giao lưu văn hóa và thương mại lâu đời từ thời tiền sử. Di tích thành cổ Nghị Lang, đền Thượng, đền Bảo Hà và đền Đông Cuông phản ánh lịch sử bảo vệ biên cương và đời sống tín ngưỡng sâu đậm suốt nhiều thế kỷ.\nĐầu thế kỷ XX, tuyến đường sắt Hải Phòng – Vân Nam hoàn thành đã thúc đẩy sự hình thành đô thị Lào Cai, Yên Bái và khu nghỉ dưỡng Sa Pa thời Pháp. Năm 1930, cuộc Khởi nghĩa Yên Bái do Nguyễn Thái Học lãnh đạo đã ghi dấu mốc bi tráng trong phong trào yêu nước chống thực dân Pháp.\nTrong hai cuộc kháng chiến và công cuộc bảo vệ biên giới phía Bắc, quân dân Lào Cai và Yên Bái luôn kiên cường bám trụ. Sự sáp nhập năm 2025 khôi phục không gian kết nối lịch sử – địa lý tự nhiên của hành lang sông Hồng, tạo động lực phát triển vượt bậc.",
      "culture": "Lào Cai mới là vùng đất hội tụ của hơn 30 dân tộc anh em, sở hữu nhiều di sản văn hóa cấp quốc gia và thế giới.\nCác nét văn hóa tiêu biểu\nNghệ thuật Xòe Thái Mường Lò: Cái nôi của Nghệ thuật Xòe Thái – Di sản văn hóa phi vật thể đại diện của nhân loại được UNESCO ghi danh.\nVăn hóa chợ phiên vùng cao và nghệ thuật khèn Mông: Nổi bật với chợ phiên Bắc Hà, Cán Cấu, Mù Cang Chải, lễ hội Gầu Tào và nghệ thuật vẽ sáp ong trên vải của người Mông.\nTín ngưỡng thờ Mẫu và đền phủ dọc sông Hồng: Kết nối trục du lịch tâm linh nổi tiếng bậc nhất miền Bắc: Đền Đông Cuông – Đền Tuần Quán – Đền Bảo Hà – Đền Thượng.\nKiến trúc nhà trình tường của người Hà Nhì: Những ngôi nhà đất hình nấm độc đáo chống chọi sương gió vùng biên ải.",
      "craftVillages": [
        {
          "name": "Nghề làm tranh đá quý Lục Yên",
          "desc": "Chế tác tranh nghệ thuật từ các loại đá quý tự nhiên khai thác tại 'vùng đất ngọc' Lục Yên."
        },
        {
          "name": "Nghề làm cốm Tú Lệ và chè Shan tuyết Suối Giàng",
          "desc": "Sản xuất cốm nếp tan Tú Lệ thơm dẻo và sao chè cổ thụ hàng trăm năm tuổi."
        },
        {
          "name": "Nghề dệt thổ cẩm, nhuộm chàm",
          "desc": "Tạo nên trang phục, túi xách, khăn thổ cẩm tinh xảo của người Mông Đen, Dao Đỏ."
        },
        {
          "name": "Nghề nấu rượu ngô Bản Phố và rượu thóc San Lùng",
          "desc": "Các dòng rượu truyền thống nổi tiếng khắp Tây Bắc."
        }
      ],
      "weather": "Khí hậu Lào Cai mới phân hóa rõ theo độ cao, nổi bật với khí hậu ôn đới mát mẻ quanh năm ở Sa Pa, Y Tý, Mù Cang Chải, Suối Giàng và khí hậu nhiệt đới gió mùa ở vùng thung lũng sông Hồng.\nMùa xuân: Hoa đào, hoa mận trắng Bắc Hà, hoa tớ dày nở hồng khắp Mù Cang Chải; mùa lễ hội đền phủ và du xuân săn mây.\nMùa hè: Sa Pa, Suối Giàng và hồ Thác Bà là điểm tránh nóng tuyệt vời; tháng 5–6 là mùa nước đổ lấp lánh trên ruộng bậc thang Mù Cang Chải và Sa Pa; mùa thu hoạch mận Tam Hoa Bắc Hà.\nMùa thu: Mùa đẹp nhất năm: ruộng bậc thang Mù Cang Chải, Tú Lệ, Y Tý, Tả Van vàng rực mùa lúa chín; lễ hội bay dù lượn trên đèo Khau Phạ; săn mây và hoa chi pâu trên đỉnh Tà Chì Nhù.\nMùa đông: Sa Pa, Fansipan, Y Tý rất lạnh, thường có sương muối, băng giá và đôi khi có tuyết rơi; lý tưởng để tắm lá thuốc Dao Đỏ và tắm suối khoáng nóng Trạm Tấu.",
      "cuisine": [
        {
          "name": "Lẩu cá hồi và cá tầm Sa Pa",
          "desc": "Cá nước lạnh thịt săn chắc, ăn lẩu chua cay hoặc làm gỏi sashimi giữa tiết trời se lạnh."
        },
        {
          "name": "Thắng cố và phở chua Bắc Hà",
          "desc": "Đặc sản trứ danh của chợ phiên vùng cao Bắc Hà."
        },
        {
          "name": "Đồ nướng Sa Pa và lợn cắp nách",
          "desc": "Xiên thịt cuốn cải mèo, cơm lam, trứng nướng than hồng ấm bụng."
        },
        {
          "name": "Xôi ngũ sắc và rêu suối nướng Mường Lò",
          "desc": "Món ăn truyền thống tinh tế của đồng bào Thái Nghĩa Lộ."
        },
        {
          "name": "Muồm muỗm rang Mường Lò và cá sông Hồng/hồ Thác Bà",
          "desc": "Cá lăng, cá chiên nướng giòn hoặc om măng chua."
        },
        {
          "name": "Bánh chưng đen Mường Lò",
          "desc": "Vỏ bánh nhuộm tro cây núc nác, nhân thịt lợn bản thơm ngậy."
        },
        {
          "name": "Cốm Tú Lệ và gạo nếp Tan Tú Lệ",
          "desc": "Hạt cốm xanh mềm, thơm nức mùi lúa non vùng cao."
        },
        {
          "name": "Chè Shan tuyết cổ thụ Suối Giàng",
          "desc": "Đặc sản trà quý từ những cây chè cổ thụ trên độ cao 1.400 m."
        },
        {
          "name": "Mận Tam Hoa Bắc Hà, đào Sa Pa và quế Văn Yên",
          "desc": "Nông sản đặc trưng theo mùa."
        },
        {
          "name": "Tương ớt Mường Khương",
          "desc": "Cay nồng, thơm mùi thảo quả và hạt mùi."
        },
        {
          "name": "Rượu ngô Bản Phố, rượu San Lùng và thịt trâu gác bếp",
          "desc": "Đặc sản Tây Bắc được ưa chuộng làm quà."
        },
        {
          "name": "Tranh đá quý Lục Yên và đồ thổ cẩm Sa Pa",
          "desc": "Quà lưu niệm thủ công mỹ nghệ cao cấp."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Đua ngựa truyền thống Bắc Hà",
          "desc": "Giải đua ngựa không yên độc đáo của các 'kỵ sĩ nông dân' vùng cao nguyên trắng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Dù lượn 'Bay trên mùa vàng' Khau Phạ – Mù Cang Chải",
          "desc": "Sự kiện du lịch mạo hiểm và nhiếp ảnh nổi tiếng quốc tế.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Văn hóa – Du lịch Mường Lò",
          "desc": "Trình diễn màn Đại Xòe Thái quy mô hàng nghìn người.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Đền Bảo Hà và Lễ hội Đền Đông Cuông",
          "desc": "Những lễ hội tín ngưỡng thờ Mẫu, thờ Thánh lớn bậc nhất vùng Tây Bắc.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Roóng Poọc và Lễ hội Gầu Tào",
          "desc": "Gắn với tín ngưỡng cầu mùa dịp đầu xuân.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\nSa Pa đẹp quanh năm; Mù Cang Chải và Y Tý đẹp nhất vào tháng 5–6 và tháng 9–10; Bắc Hà sôi động vào tháng 6.\n\n7.2. Phương tiện di chuyển\nĐến Lào Cai: Đi ô tô/xe limousine theo cao tốc Nội Bài – Lào Cai; hoặc đi tàu hỏa đêm Hà Nội – Lào Cai.\nTrong tỉnh: Kết nối giữa khu vực Lào Cai cũ và Yên Bái cũ rất thuận tiện qua cao tốc Nội Bài – Lào Cai và quốc lộ 32. Đi Y Tý, Mù Cang Chải, Trạm Tấu nên sử dụng xe máy hoặc ô tô gầm cao.\n\n7.3. Mạng và Internet\nPhủ sóng 4G/5G mạnh tại Sa Pa, khu vực TP. Lào Cai cũ, TP. Yên Bái cũ và Nghĩa Lộ; một số bản sâu ở Y Tý, Trạm Tấu sóng yếu.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Sa Pa và Mù Cang Chải có đủ phân khúc từ homestay bình dân đến khu nghỉ dưỡng 5 sao quốc tế.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nNên đặt vé cáp treo Fansipan trực tuyến và kiểm tra dự báo thời tiết trước khi lên đỉnh để tránh ngày mù sương dày.\nChợ phiên Bắc Hà chỉ họp vào sáng Chủ Nhật hàng tuần; cần sắp xếp lịch trình phù hợp.\nNếu đi Mù Cang Chải mùa lúa chín, nên đặt homestay trước 3–4 tuần."
    },
    "tourism_types": "[{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1}]"
  },
  {
    "id": 8,
    "name": "Thái Nguyên",
    "location": "Thái Nguyên, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "description": "Thái Nguyên là tỉnh trung tâm vùng Trung du và miền núi phía Bắc, giữ vai trò cửa ngõ giao lưu kinh tế – giáo dục – du lịch giữa Thủ đô Hà Nội với khu vực chiến khu Việt Bắc. Theo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Thái Nguyên mới được thành lập trên cơ sở sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của tỉnh Thái Nguyên cũ và tỉnh Bắc Kạn cũ, với trung tâm chính trị – hành chính đặt tại khu vực Thái Nguyên.\nSự hợp nhất này tạo nên một địa phương sở hữu chuỗi giá trị du lịch bổ trợ hoàn hảo: Thái Nguyên cũ nổi bật với 'Đệ nhất danh trà' Tân Cương, hồ Núi Cốc, ATK Định Hóa và Bảo tàng Văn hóa các dân tộc Việt Nam; trong khi Bắc Kạn cũ mang đến viên ngọc sinh thái Hồ Ba Bể, động Puông, thác Đầu Đẳng, ATK Chợ Đồn và văn hóa Tày – Nùng – Dao nguyên sơ.\nThái Nguyên mới đặc biệt phù hợp với du lịch sinh thái hồ – rừng, du lịch nông nghiệp trải nghiệm văn hóa trà, du lịch lịch sử về nguồn Chiến khu Việt Bắc và du lịch cộng đồng vùng cao.",
    "overview": "Thái Nguyên là tỉnh trung tâm vùng Trung du và miền núi phía Bắc, giữ vai trò cửa ngõ giao lưu kinh tế – giáo dục – du lịch giữa Thủ đô Hà Nội với khu vực chiến khu Việt Bắc. Theo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Thái Nguyên mới được thành lập trên cơ sở sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của tỉnh Thái Nguyên cũ và tỉnh Bắc Kạn cũ, với trung tâm chính trị – hành chính đặt tại khu vực Thái Nguyên.\nSự hợp nhất này tạo nên một địa phương sở hữu chuỗi giá trị du lịch bổ trợ hoàn hảo: Thái Nguyên cũ nổi bật với 'Đệ nhất danh trà' Tân Cương, hồ Núi Cốc, ATK Định Hóa và Bảo tàng Văn hóa các dân tộc Việt Nam; trong khi Bắc Kạn cũ mang đến viên ngọc sinh thái Hồ Ba Bể, động Puông, thác Đầu Đẳng, ATK Chợ Đồn và văn hóa Tày – Nùng – Dao nguyên sơ.\nThái Nguyên mới đặc biệt phù hợp với du lịch sinh thái hồ – rừng, du lịch nông nghiệp trải nghiệm văn hóa trà, du lịch lịch sử về nguồn Chiến khu Việt Bắc và du lịch cộng đồng vùng cao.",
    "highlights": [
      "Vườn quốc gia Ba Bể và Hồ Ba Bể",
      "Vùng chè đặc sản Tân Cương",
      "Khu du lịch Hồ Núi Cốc",
      "Cụm di tích quốc gia đặc biệt ATK Định Hóa và ATK Chợ Đồn",
      "Bảo tàng Văn hóa các dân tộc Việt Nam",
      "Khu du lịch sinh thái Hang Phượng Hoàng – Suối Mỏ Gà",
      "Bản du lịch cộng đồng Thái Hải",
      "Suối Kẹm – La Bằng và Đỉnh Phja Bjoóc"
    ],
    "cuisine": [
      {
        "name": "Cá nướng hồ Ba Bể",
        "desc": "Cá mương, cá bống nhỏ đánh bắt tự nhiên trong hồ, kẹp tre nướng than hoa ăn giòn thơm cả xương."
      },
      {
        "name": "Khâu nhục và thịt lợn gác bếp Bắc Kạn",
        "desc": "Thịt ba chỉ hấp cách thủy mềm tan đậm vị thảo mộc."
      },
      {
        "name": "Bánh coóc mò và bánh trời",
        "desc": "Bánh nếp truyền thống của người Tày, Nùng vùng Ba Bể, Chợ Đồn."
      },
      {
        "name": "Bánh chưng Bờ Đậu",
        "desc": "Bánh vuông vắn, nhân đậu xanh thịt mỡ đậm đà, vỏ xanh thơm mùi lá dong."
      },
      {
        "name": "Cơm lam Định Hóa và xôi trám đen",
        "desc": "Nếp nương nướng ống tre ăn kèm muối vừng hoặc thịt nướng."
      },
      {
        "name": "Tôm cuốn thừa",
        "desc": "Món ăn dân dã gồm tôm đồng, thịt ba chỉ, trứng rán, rau thơm cuốn bún chấm nước mắm tỏi ớt."
      },
      {
        "name": "Gà đồi Phú Bình và các món từ cá hồ Núi Cốc",
        "desc": "Thịt chắc ngọt, chế biến đa dạng."
      },
      {
        "name": "Chè Tân Cương",
        "desc": "Thương hiệu trà nổi tiếng hàng đầu Việt Nam."
      },
      {
        "name": "Tôm chua Ba Bể",
        "desc": "Tôm hồ lên men tự nhiên cùng cơm nếp, riềng, tỏi, ớt, ăn kèm thịt luộc cực kỳ đưa cơm."
      },
      {
        "name": "Miến dong Na Rì và măng khô rừng Bắc Kạn",
        "desc": "Đặc sản vùng cao chất lượng cao."
      },
      {
        "name": "Tương nếp Úc Kỳ",
        "desc": "Tương truyền thống sánh vàng, vị ngọt bùi tự nhiên."
      },
      {
        "name": "Hồng không hạt Bắc Kạn và bí xanh thơm Ba Bể",
        "desc": "Nông sản đặc hữu nổi tiếng theo mùa."
      }
    ],
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\nTháng 1–3, tháng 5–8 và tháng 9–11.\n\n7.2. Phương tiện di chuyển\nĐến Thái Nguyên: Từ Hà Nội đi cao tốc Hà Nội – Thái Nguyên chỉ mất khoảng 1–1,5 giờ đến trung tâm tỉnh; đi tiếp lên Hồ Ba Bể mất khoảng 3–3,5 giờ theo quốc lộ 3 và ĐT 258.\nTrong tỉnh: Ô tô cá nhân, xe máy hoặc xe khách liên huyện; tham quan lòng hồ Ba Bể và hồ Núi Cốc bằng xuồng máy hoặc thuyền độc mộc.\n\n7.3. Mạng và Internet\nKhu vực Thái Nguyên cũ phủ sóng 4G/5G toàn diện; khu vực Vườn quốc gia Ba Bể có Wi-Fi tại các homestay và sóng 4G ổn định ở khu vực bản Pác Ngòi.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Chi phí du lịch rất hợp lý; homestay nhà sàn ven hồ Ba Bể và khu trải nghiệm trà Tân Cương có mức giá phải chăng.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nNên kết hợp lịch trình 2–3 ngày: Ngày 1 tham quan đồi chè Tân Cương, Bảo tàng Văn hóa các dân tộc Việt Nam, ATK Định Hóa; Ngày 2–3 khám phá Hồ Ba Bể, động Puông, thác Đầu Đẳng và ngủ homestay bản Pác Ngòi.\nKhi mua chè Tân Cương, nên ghé trực tiếp các hợp tác xã trà uy tín tại xã Tân Cương để thưởng trà thử và tham quan quy trình sao chè.\nĐi thuyền trên hồ Ba Bể vào sáng sớm để ngắm sương bảng lảng trên mặt hồ và đảo Bà Góa.",
    "lat": 21.5942,
    "lng": 105.8482,
    "image_url": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "1.799.489 người",
    "area": "8.375,21 km²",
    "license_plate": "Nhóm mã 20, 97",
    "phone_code": "0208, 0209",
    "postal_code": "250000, 260000",
    "banner_url": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1600&q=85",
    "attractions": [
      {
        "name": "Vườn quốc gia Ba Bể và Hồ Ba Bể",
        "address": "Vườn quốc gia Ba Bể và Hồ Ba Bể, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Khu Ramsar thế giới với mặt hồ xanh biếc giữa núi đá vôi, Đảo Bà Góa, Ao Tiên, Động Puông, Động Hua Mạ và Thác Đầu Đẳng."
      },
      {
        "name": "Vùng chè đặc sản Tân Cương",
        "address": "Vùng chè đặc sản Tân Cương, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Không gian đồi chè xanh mướt, Không gian văn hóa Trà và các điểm du lịch cộng đồng trải nghiệm hái – sao chè."
      },
      {
        "name": "Khu du lịch Hồ Núi Cốc",
        "address": "Khu du lịch Hồ Núi Cốc, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Hồ nước rộng lớn gắn liền với truyền thuyết nàng Công – chàng Cốc, phù hợp nghỉ dưỡng gia đình."
      },
      {
        "name": "Cụm di tích quốc gia đặc biệt ATK Định Hóa và ATK Chợ Đồn",
        "address": "Cụm di tích quốc gia đặc biệt ATK Định Hóa và ATK Chợ Đồn, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Địa chỉ đỏ về nguồn thiêng liêng với Đồi Tỉn Keo, lán Khuôn Tát, Nhà tưởng niệm Bác Hồ và di tích Bản Ca."
      },
      {
        "name": "Bảo tàng Văn hóa các dân tộc Việt Nam",
        "address": "Bảo tàng Văn hóa các dân tộc Việt Nam, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80",
        "desc": "Công trình kiến trúc và trưng bày văn hóa 54 dân tộc quy mô hàng đầu cả nước."
      },
      {
        "name": "Khu du lịch sinh thái Hang Phượng Hoàng – Suối Mỏ Gà",
        "address": "Khu du lịch sinh thái Hang Phượng Hoàng – Suối Mỏ Gà, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=700&q=80",
        "desc": "Hang động 3 tầng hùng vĩ trên núi đá vôi và dòng suối trong mát dưới chân núi."
      },
      {
        "name": "Bản du lịch cộng đồng Thái Hải",
        "address": "Bản du lịch cộng đồng Thái Hải, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=700&q=80",
        "desc": "Khu bảo tồn làng nhà sàn dân tộc Tày đạt giải thưởng 'Làng du lịch tốt nhất thế giới' của UNWTO."
      },
      {
        "name": "Suối Kẹm – La Bằng và Đỉnh Phja Bjoóc",
        "address": "Suối Kẹm – La Bằng và Đỉnh Phja Bjoóc, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Điểm tắm suối chân núi Tam Đảo và cung trekking săn mây nguyên sơ."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Thái Nguyên từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Thái Nguyên.\",\"likes\":288,\"shares\":85},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Thái Nguyên\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Thái Nguyên.\",\"likes\":162,\"shares\":70}]",
    "region": "Bắc",
    "sections": {
      "lead": "Thái Nguyên là tỉnh trung tâm vùng Trung du và miền núi phía Bắc, giữ vai trò cửa ngõ giao lưu kinh tế – giáo dục – du lịch giữa Thủ đô Hà Nội với khu vực chiến khu Việt Bắc. Theo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Thái Nguyên mới được thành lập trên cơ sở sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của tỉnh Thái Nguyên cũ và tỉnh Bắc Kạn cũ, với trung tâm chính trị – hành chính đặt tại khu vực Thái Nguyên.\nSự hợp nhất này tạo nên một địa phương sở hữu chuỗi giá trị du lịch bổ trợ hoàn hảo: Thái Nguyên cũ nổi bật với 'Đệ nhất danh trà' Tân Cương, hồ Núi Cốc, ATK Định Hóa và Bảo tàng Văn hóa các dân tộc Việt Nam; trong khi Bắc Kạn cũ mang đến viên ngọc sinh thái Hồ Ba Bể, động Puông, thác Đầu Đẳng, ATK Chợ Đồn và văn hóa Tày – Nùng – Dao nguyên sơ.\nThái Nguyên mới đặc biệt phù hợp với du lịch sinh thái hồ – rừng, du lịch nông nghiệp trải nghiệm văn hóa trà, du lịch lịch sử về nguồn Chiến khu Việt Bắc và du lịch cộng đồng vùng cao.",
      "geography": {
        "location": "Thái Nguyên mới nằm ở vị trí trung tâm vùng Việt Bắc, là cầu nối trực tiếp giữa Đồng bằng sông Hồng với các tỉnh biên giới phía Bắc. Sau sáp nhập, tỉnh tiếp giáp với TP. Hà Nội, Bắc Ninh, Lạng Sơn, Cao Bằng, Tuyên Quang và Phú Thọ.\nTuyến cao tốc Hà Nội – Thái Nguyên và trục quốc lộ 3 nối dài lên Chợ Mới – Bắc Kạn giúp kết nối thuận tiện giữa khu vực công nghiệp – đô thị phía Nam với vùng sinh thái núi rừng phía Bắc.",
        "terrain": "Địa hình Thái Nguyên mới chuyển tiếp rõ nét từ vùng núi đá vôi và cánh cung núi cao phía Bắc xuống đồi bát úp trung du và đồng bằng nhỏ phía Nam:\nVùng núi cao và karst đá vôi phía Bắc: Nổi bật với cánh cung Ngân Sơn – Yên Lạc, hệ thống núi đá vôi và hồ kiến tạo tự nhiên Ba Bể cùng nhiều hang động, sông ngầm kỳ thú.\nDãy núi Tam Đảo và vùng núi phía Tây: Sườn Đông dãy Tam Đảo có khí hậu mát mẻ, nhiều suối thác đẹp như suối Kẹm, hang Phượng Hoàng.\nVùng đồi bát úp trung du: Đặc trưng tại Tân Cương, Đại Từ, Phú Lương, Đồng Hỷ – nơi hình thành những đồi chè xanh mướt uốn lượn.\nVùng đồng bằng ven sông phía Nam: Phân bố tại Phổ Yên, Phú Bình, thuận lợi phát triển công nghiệp, đô thị và nông nghiệp.",
        "rivers": "Sông Cầu là dòng sông chính chảy xuyên suốt từ vùng núi Bắc Kạn cũ qua trung tâm Thái Nguyên cũ. Bên cạnh đó còn có sông Năng, sông Công, sông Phó Đáy. Điểm nhấn đặc biệt về mặt nước của tỉnh mới là hai danh thắng hồ nổi tiếng: Hồ Ba Bể và Hồ Núi Cốc.",
        "origin": "\"Thái\" là to lớn, rộng mở, yên bình; \"Nguyên\" là đồng bằng, thảo nguyên rộng; mang ý nghĩa \"vùng đất rộng lớn, trù phú và thanh bình\"."
      },
      "facts": {
        "population": "1.799.489 người",
        "area": "8.375,21 km²",
        "terrain": "Karst núi đá hồ Ba Bể, đồi bát úp & đồng bằng",
        "elevation": "50 - 1.590m (đỉnh Tam Đảo)",
        "licensePlate": "Nhóm mã 20, 97",
        "phoneCode": "0208, 0209",
        "postalCode": "250000, 260000"
      },
      "history": "Thái Nguyên mới là vùng đất lịch sử hào hùng, nổi danh với danh xưng 'Thủ đô gió ngàn' – trung tâm của Chiến khu Việt Bắc trong kháng chiến chống thực dân Pháp.\nCụm Di tích quốc gia đặc biệt An toàn khu Định Hóa và ATK Chợ Đồn là nơi Chủ tịch Hồ Chí Minh, Trung ương Đảng và Chính phủ ở, làm việc và đưa ra nhiều quyết sách lịch sử, trong đó có quyết định mở Chiến dịch Điện Biên Phủ.\nNgoài ra, Thái Nguyên còn lưu giữ nhiều dấu ấn lịch sử thời phong kiến và hiện đại như đền Đuổm, chùa Hang, di tích Khởi nghĩa Thái Nguyên, Khu di tích lịch sử quốc gia 60 liệt sĩ Thanh niên xung phong Đại đội 915 và Di tích Nà Tu.",
      "culture": "Thái Nguyên mới là nơi hội tụ văn hóa của hơn 30 dân tộc, kết hợp giữa không gian văn hóa trà tinh tế và bản sắc vùng cao Việt Bắc.\nCác nét văn hóa tiêu biểu\nVăn hóa Trà Thái Nguyên: Gắn với vùng chè Tân Cương, La Bằng, Trại Cài; nghệ thuật sao chè thủ công và thưởng trà đã trở thành nét văn hóa đặc trưng cấp quốc gia.\nVăn hóa Tày – Nùng vùng hồ Ba Bể: Nổi bật với bản nhà sàn Pác Ngòi bên hồ, hát Then – đàn Tính, múa bát của người Tày và điệu múa khèn Mông.\nKhông gian Bảo tàng Văn hóa các dân tộc Việt Nam: Lưu giữ và trưng bày toàn diện bản sắc của 54 dân tộc anh em ngay tại trung tâm tỉnh.",
      "craftVillages": [
        {
          "name": "Làng nghề chè Tân Cương, La Bằng, Khe Cốc",
          "desc": "Nổi tiếng với kỹ thuật hái chè 'một tôm hai lá' và sao sấy tạo hương cốm non đặc trưng."
        },
        {
          "name": "Làng nghề bánh chưng Bờ Đậu",
          "desc": "Gói bánh chưng bằng gạo nếp cái hoa vàng, thịt lợn bản và nước giếng tự nhiên, nổi tiếng khắp miền Bắc."
        },
        {
          "name": "Làng nghề miến dong Côn Minh – Na Rì",
          "desc": "Sản xuất miến dong nguyên chất sợi dai, trong, không chất tẩy."
        },
        {
          "name": "Làng nghề dệt thổ cẩm và làm đồ thủ công mây tre",
          "desc": "Phục vụ sinh hoạt và du lịch cộng đồng."
        }
      ],
      "weather": "Thái Nguyên mới có khí hậu nhiệt đới gió mùa, phía Bắc mát mẻ và lạnh hơn vào mùa đông so với vùng trung du phía Nam.\nMùa xuân: Thời tiết mát dịu, mưa phùn nhẹ; mùa lễ hội Lồng Tồng Ba Bể, lễ hội Đền Đuổm, lễ hội chùa Hang và mùa thu hoạch chè xuân ngon nhất năm.\nMùa hè: Nóng ở khu vực đô thị phía Nam nhưng cực kỳ mát mẻ tại Hồ Ba Bể, suối Kẹm và vùng sườn Đông Tam Đảo; thác Đầu Đẳng đổ nước trắng xóa.\nMùa thu: Trời trong xanh, nắng dịu, mặt hồ Ba Bể và hồ Núi Cốc phẳng lặng như gương; thời điểm lý tưởng tham quan đồi chè và di tích ATK.\nMùa đông: Trời lạnh, khô ráo, nhiều sương sớm trên hồ Ba Bể và vùng đồi chè Tân Cương; thích hợp thưởng trà nóng và ẩm thực nướng vùng cao.",
      "cuisine": [
        {
          "name": "Cá nướng hồ Ba Bể",
          "desc": "Cá mương, cá bống nhỏ đánh bắt tự nhiên trong hồ, kẹp tre nướng than hoa ăn giòn thơm cả xương."
        },
        {
          "name": "Khâu nhục và thịt lợn gác bếp Bắc Kạn",
          "desc": "Thịt ba chỉ hấp cách thủy mềm tan đậm vị thảo mộc."
        },
        {
          "name": "Bánh coóc mò và bánh trời",
          "desc": "Bánh nếp truyền thống của người Tày, Nùng vùng Ba Bể, Chợ Đồn."
        },
        {
          "name": "Bánh chưng Bờ Đậu",
          "desc": "Bánh vuông vắn, nhân đậu xanh thịt mỡ đậm đà, vỏ xanh thơm mùi lá dong."
        },
        {
          "name": "Cơm lam Định Hóa và xôi trám đen",
          "desc": "Nếp nương nướng ống tre ăn kèm muối vừng hoặc thịt nướng."
        },
        {
          "name": "Tôm cuốn thừa",
          "desc": "Món ăn dân dã gồm tôm đồng, thịt ba chỉ, trứng rán, rau thơm cuốn bún chấm nước mắm tỏi ớt."
        },
        {
          "name": "Gà đồi Phú Bình và các món từ cá hồ Núi Cốc",
          "desc": "Thịt chắc ngọt, chế biến đa dạng."
        },
        {
          "name": "Chè Tân Cương",
          "desc": "Thương hiệu trà nổi tiếng hàng đầu Việt Nam."
        },
        {
          "name": "Tôm chua Ba Bể",
          "desc": "Tôm hồ lên men tự nhiên cùng cơm nếp, riềng, tỏi, ớt, ăn kèm thịt luộc cực kỳ đưa cơm."
        },
        {
          "name": "Miến dong Na Rì và măng khô rừng Bắc Kạn",
          "desc": "Đặc sản vùng cao chất lượng cao."
        },
        {
          "name": "Tương nếp Úc Kỳ",
          "desc": "Tương truyền thống sánh vàng, vị ngọt bùi tự nhiên."
        },
        {
          "name": "Hồng không hạt Bắc Kạn và bí xanh thơm Ba Bể",
          "desc": "Nông sản đặc hữu nổi tiếng theo mùa."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Lồng Tồng Ba Bể",
          "desc": "Lễ hội lớn nhất vùng hồ Ba Bể với đua thuyền độc mộc, tung còn, hát Then và chọi bò.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Đền Đuổm",
          "desc": "Tưởng nhớ danh tướng Dương Tự Minh, nổi tiếng với lễ rước đất, rước nước và giã bánh dày.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Lồng Tồng ATK Định Hóa",
          "desc": "Tái hiện không gian văn hóa Việt Bắc tại Thủ đô gió ngàn.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Trà Thái Nguyên",
          "desc": "Sự kiện tôn vinh cây chè, nghệ nhân làm trà và văn hóa thưởng trà Việt Nam.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Chùa Hang và Chợ tình Xuân Dương",
          "desc": "Gắn với tín ngưỡng và sinh hoạt giao duyên hát Sli của người Nùng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\nTháng 1–3, tháng 5–8 và tháng 9–11.\n\n7.2. Phương tiện di chuyển\nĐến Thái Nguyên: Từ Hà Nội đi cao tốc Hà Nội – Thái Nguyên chỉ mất khoảng 1–1,5 giờ đến trung tâm tỉnh; đi tiếp lên Hồ Ba Bể mất khoảng 3–3,5 giờ theo quốc lộ 3 và ĐT 258.\nTrong tỉnh: Ô tô cá nhân, xe máy hoặc xe khách liên huyện; tham quan lòng hồ Ba Bể và hồ Núi Cốc bằng xuồng máy hoặc thuyền độc mộc.\n\n7.3. Mạng và Internet\nKhu vực Thái Nguyên cũ phủ sóng 4G/5G toàn diện; khu vực Vườn quốc gia Ba Bể có Wi-Fi tại các homestay và sóng 4G ổn định ở khu vực bản Pác Ngòi.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Chi phí du lịch rất hợp lý; homestay nhà sàn ven hồ Ba Bể và khu trải nghiệm trà Tân Cương có mức giá phải chăng.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nNên kết hợp lịch trình 2–3 ngày: Ngày 1 tham quan đồi chè Tân Cương, Bảo tàng Văn hóa các dân tộc Việt Nam, ATK Định Hóa; Ngày 2–3 khám phá Hồ Ba Bể, động Puông, thác Đầu Đẳng và ngủ homestay bản Pác Ngòi.\nKhi mua chè Tân Cương, nên ghé trực tiếp các hợp tác xã trà uy tín tại xã Tân Cương để thưởng trà thử và tham quan quy trình sao chè.\nĐi thuyền trên hồ Ba Bể vào sáng sớm để ngắm sương bảng lảng trên mặt hồ và đảo Bà Góa."
    },
    "tourism_types": "[{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":2}]"
  },
  {
    "id": 9,
    "name": "Phú Thọ",
    "location": "Phú Thọ, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "description": "Phú Thọ là tỉnh có vị trí cửa ngõ chiến lược nối liền Thủ đô Hà Nội với toàn vùng Tây Bắc và Bắc Trung Bộ. Theo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Phú Thọ mới được thành lập trên cơ sở sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của 3 tỉnh: Phú Thọ cũ, Vĩnh Phúc cũ và Hòa Bình cũ, với trung tâm chính trị – hành chính đặt tại khu vực Phú Thọ.\nCuộc hợp nhất lịch sử giữa ba vùng đất giàu truyền thống đã tạo nên một siêu không gian văn hóa – du lịch bậc nhất miền Bắc. Phú Thọ cũ là vùng 'Đất Tổ' cội nguồn dân tộc với Khu di tích Đền Hùng, Hát Xoan, Đồi chè Long Cốc và Vườn quốc gia Xuân Sơn; Vĩnh Phúc cũ đóng góp thiên đường nghỉ dưỡng núi Tam Đảo, Thiền viện Trúc Lâm Tây Thiên và hồ Đại Lải; còn Hòa Bình cũ bổ sung cái nôi văn hóa Mường, thung lũng Mai Châu thơ mộng, lòng hồ Thủy điện Hòa Bình và suối khoáng nóng Kim Bôi.\nVới quy mô dân số hơn 4 triệu người và hệ sinh thái tài nguyên đồ sộ, Phú Thọ mới đáp ứng trọn vẹn mọi loại hình du lịch: hành hương về nguồn cội dân tộc, nghỉ dưỡng núi cao – hồ – khoáng nóng, khám phá văn hóa Mường – Thái, du lịch sinh thái và ẩm thực đa vùng.",
    "overview": "Phú Thọ là tỉnh có vị trí cửa ngõ chiến lược nối liền Thủ đô Hà Nội với toàn vùng Tây Bắc và Bắc Trung Bộ. Theo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Phú Thọ mới được thành lập trên cơ sở sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của 3 tỉnh: Phú Thọ cũ, Vĩnh Phúc cũ và Hòa Bình cũ, với trung tâm chính trị – hành chính đặt tại khu vực Phú Thọ.\nCuộc hợp nhất lịch sử giữa ba vùng đất giàu truyền thống đã tạo nên một siêu không gian văn hóa – du lịch bậc nhất miền Bắc. Phú Thọ cũ là vùng 'Đất Tổ' cội nguồn dân tộc với Khu di tích Đền Hùng, Hát Xoan, Đồi chè Long Cốc và Vườn quốc gia Xuân Sơn; Vĩnh Phúc cũ đóng góp thiên đường nghỉ dưỡng núi Tam Đảo, Thiền viện Trúc Lâm Tây Thiên và hồ Đại Lải; còn Hòa Bình cũ bổ sung cái nôi văn hóa Mường, thung lũng Mai Châu thơ mộng, lòng hồ Thủy điện Hòa Bình và suối khoáng nóng Kim Bôi.\nVới quy mô dân số hơn 4 triệu người và hệ sinh thái tài nguyên đồ sộ, Phú Thọ mới đáp ứng trọn vẹn mọi loại hình du lịch: hành hương về nguồn cội dân tộc, nghỉ dưỡng núi cao – hồ – khoáng nóng, khám phá văn hóa Mường – Thái, du lịch sinh thái và ẩm thực đa vùng.",
    "highlights": [
      "Khu di tích lịch sử quốc gia đặc biệt Đền Hùng",
      "Khu du lịch Tam Đảo",
      "Khu danh thắng Tây Thiên – Thiền viện Trúc Lâm Tây Thiên",
      "Thung lũng Mai Châu – Bản Lác – Đèo Thung Khe",
      "Khu du lịch Quốc gia Hồ Hòa Bình và Thung Nai",
      "Đồi chè Long Cốc",
      "Khu nghỉ dưỡng Hồ Đại Lải",
      "Suối khoáng nóng Thanh Thủy và Kim Bôi",
      "Vườn quốc gia Xuân Sơn và Hang Kia – Pà Cò"
    ],
    "cuisine": [
      {
        "name": "Cá lăng sông Lô – Việt Trì",
        "desc": "Chế biến thành chả cá, cá nướng riềng mẻ, lẩu cá lăng chua cay cực kỳ thơm ngọt."
      },
      {
        "name": "Thịt chua Thanh Sơn",
        "desc": "Thịt lợn mán lên men tự nhiên với thính ngô rang, ăn kèm lá sung, lá ổi chấm tương ớt."
      },
      {
        "name": "Cơm lam và gà đồi nướng Mai Châu",
        "desc": "Gạo nếp nương nướng trong ống tre non, thơm dẻo ăn cùng muối vừng và gà bản nướng lá chanh."
      },
      {
        "name": "Cá nướng sông Đà và chả cuốn lá bưởi",
        "desc": "Cá sông tươi kẹp tre nướng than hoa; thịt ba chỉ băm cuốn lá bưởi rán thơm lừng."
      },
      {
        "name": "Lợn mán thui luộc",
        "desc": "Bày trên lá chuối rừng gồm thịt hấp, nướng, dồi, lòng chấm muối hạt dổi."
      },
      {
        "name": "Ngọn su su Tam Đảo và bò tái kiến đốt",
        "desc": "Ngọn su su xào tỏi giòn ngọt; bò tái kiến đốt là món đặc sản độc lạ vùng núi Tam Đảo."
      },
      {
        "name": "Bánh tai, rêu đá nướng và canh lá lồm",
        "desc": "Những món ăn dân dã đậm bản sắc trung du và xứ Mường."
      },
      {
        "name": "Bưởi Đoan Hùng và hồng không hạt Gia Thanh",
        "desc": "Trái cây tiến vua nổi tiếng vị ngọt mát."
      },
      {
        "name": "Cam Cao Phong và quýt cổ Nam Sơn",
        "desc": "Mọng nước, thơm dịu, chính vụ từ tháng 10 đến tháng 1."
      },
      {
        "name": "Rượu cần Hòa Bình",
        "desc": "Ủ bằng men lá truyền thống của người Mường, thức quà đậm tình cộng đồng."
      },
      {
        "name": "Bánh trùng mật mía Vĩnh Tường và dứa Tam Dương",
        "desc": "Đặc sản truyền thống vùng Vĩnh Phúc cũ."
      },
      {
        "name": "Thịt chua Thanh Sơn, chè Long Cốc và mật ong rừng Xuân Sơn",
        "desc": "Dễ đóng gói làm quà biếu."
      }
    ],
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\nĐẹp quanh năm nhờ địa hình đa dạng: mùa xuân đi lễ hội Đền Hùng – Tây Thiên – Khai hạ Mường; mùa hè nghỉ dưỡng Tam Đảo – Đại Lải – Hồ Hòa Bình; mùa thu ngắm đồi chè Long Cốc, Mai Châu; mùa đông tắm khoáng nóng Thanh Thủy – Kim Bôi.\n\n7.2. Phương tiện di chuyển\nĐến Phú Thọ: Rất thuận tiện từ Hà Nội: đi Việt Trì – Đền Hùng khoảng 1,5 giờ qua cao tốc Nội Bài – Lào Cai; đi Tam Đảo – Đại Lải khoảng 1–1,5 giờ; đi Hòa Bình – Kim Bôi khoảng 1,5–2 giờ và Mai Châu khoảng 3 giờ qua đại lộ Thăng Long – quốc lộ 6.\nTrong tỉnh: Ô tô cá nhân, xe máy, taxi, xe buýt liên vùng; khám phá lòng hồ Hòa Bình bằng tàu du lịch từ cảng Bích Hạ hoặc Thung Nai.\n\n7.3. Mạng và Internet\nPhủ sóng 4G/5G rất tốt trên hầu hết địa bàn tỉnh, đặc biệt tại các khu đô thị, khu du lịch nghỉ dưỡng và trục giao thông chính.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Hệ thống lưu trú cực kỳ đa dạng từ homestay nhà sàn Mai Châu, Long Cốc đến các resort 5 sao quốc tế tại Đại Lải, Tam Đảo, Thanh Thủy, Kim Bôi và Hồ Hòa Bình.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nVì tỉnh mới có diện tích rộng với nhiều cụm điểm đến lớn, nên chia thành các chuyến đi ngắn cuối tuần theo từng cụm: Cụm Đất Tổ, Cụm Tam Đảo – Tây Thiên – Đại Lải, hoặc Cụm Xứ Mường.\nNếu đi Đền Hùng dịp chính hội 10/3 âm lịch hoặc lên Tam Đảo cuối tuần, nên xuất phát sớm và đặt phòng trước để tránh ùn tắc.\nĐường lên thị trấn Tam Đảo có nhiều khúc cua dốc, không nên đi xe tay ga đời cũ hoặc thiếu kinh nghiệm đổ đèo.",
    "lat": 21.3995,
    "lng": 105.228,
    "image_url": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "4.022.638 người",
    "area": "9.361,38 km²",
    "license_plate": "Nhóm mã 19, 88, 28",
    "phone_code": "0210, 0211, 0218",
    "postal_code": "290000, 280000, 350000",
    "banner_url": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=1600&q=85",
    "attractions": [
      {
        "name": "Khu di tích lịch sử quốc gia đặc biệt Đền Hùng",
        "address": "Khu di tích lịch sử quốc gia đặc biệt Đền Hùng, Tỉnh Phú Thọ",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Quần thể đền Hạ, đền Trung, đền Thượng, đền Giếng trên núi Nghĩa Lĩnh – nơi thờ các Vua Hùng dựng nước."
      },
      {
        "name": "Khu du lịch Tam Đảo",
        "address": "Khu du lịch Tam Đảo, Tỉnh Phú Thọ",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Thị trấn trong mây có khí hậu 4 mùa trong một ngày, nổi tiếng với Nhà thờ Đá, Cầu Mây, Thác Bạc và Quảng trường Tam Đảo."
      },
      {
        "name": "Khu danh thắng Tây Thiên – Thiền viện Trúc Lâm Tây Thiên",
        "address": "Khu danh thắng Tây Thiên – Thiền viện Trúc Lâm Tây Thiên, Tỉnh Phú Thọ",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Quần thể di tích tâm linh kết hợp cáp treo ngắm rừng quốc gia Tam Đảo."
      },
      {
        "name": "Thung lũng Mai Châu – Bản Lác – Đèo Thung Khe",
        "address": "Thung lũng Mai Châu – Bản Lác – Đèo Thung Khe, Tỉnh Phú Thọ",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Điểm du lịch cộng đồng nổi tiếng quốc tế với cánh đồng lúa yên bình, nhà sàn người Thái và đèo Đá Trắng."
      },
      {
        "name": "Khu du lịch Quốc gia Hồ Hòa Bình và Thung Nai",
        "address": "Khu du lịch Quốc gia Hồ Hòa Bình và Thung Nai, Tỉnh Phú Thọ",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Hồ nước rộng lớn với Đền Chúa Thác Bờ, động Thác Bờ, đảo Dừa và công trình Thủy điện Hòa Bình."
      },
      {
        "name": "Đồi chè Long Cốc",
        "address": "Đồi chè Long Cốc, Tỉnh Phú Thọ",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=700&q=80",
        "desc": "Hàng trăm quả đồi chè hình bát úp nối tiếp nhau tuyệt đẹp, điểm săn bình minh hàng đầu miền Bắc."
      },
      {
        "name": "Khu nghỉ dưỡng Hồ Đại Lải",
        "address": "Khu nghỉ dưỡng Hồ Đại Lải, Tỉnh Phú Thọ",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=700&q=80",
        "desc": "Tổ hợp nghỉ dưỡng sinh thái cao cấp, sân golf và không gian nghệ thuật giữa rừng thông."
      },
      {
        "name": "Suối khoáng nóng Thanh Thủy và Kim Bôi",
        "address": "Suối khoáng nóng Thanh Thủy và Kim Bôi, Tỉnh Phú Thọ",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=700&q=80",
        "desc": "Hai trung tâm nghỉ dưỡng khoáng nóng thiên nhiên nổi tiếng bậc nhất miền Bắc."
      },
      {
        "name": "Vườn quốc gia Xuân Sơn và Hang Kia – Pà Cò",
        "address": "Vườn quốc gia Xuân Sơn và Hang Kia – Pà Cò, Tỉnh Phú Thọ",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Điểm đến sinh thái rừng nguyên sinh, hang động và săn mây vùng cao."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Phú Thọ từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Phú Thọ.\",\"likes\":159,\"shares\":55},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Phú Thọ\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Phú Thọ.\",\"likes\":183,\"shares\":21}]",
    "region": "Bắc",
    "sections": {
      "lead": "Phú Thọ là tỉnh có vị trí cửa ngõ chiến lược nối liền Thủ đô Hà Nội với toàn vùng Tây Bắc và Bắc Trung Bộ. Theo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Phú Thọ mới được thành lập trên cơ sở sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của 3 tỉnh: Phú Thọ cũ, Vĩnh Phúc cũ và Hòa Bình cũ, với trung tâm chính trị – hành chính đặt tại khu vực Phú Thọ.\nCuộc hợp nhất lịch sử giữa ba vùng đất giàu truyền thống đã tạo nên một siêu không gian văn hóa – du lịch bậc nhất miền Bắc. Phú Thọ cũ là vùng 'Đất Tổ' cội nguồn dân tộc với Khu di tích Đền Hùng, Hát Xoan, Đồi chè Long Cốc và Vườn quốc gia Xuân Sơn; Vĩnh Phúc cũ đóng góp thiên đường nghỉ dưỡng núi Tam Đảo, Thiền viện Trúc Lâm Tây Thiên và hồ Đại Lải; còn Hòa Bình cũ bổ sung cái nôi văn hóa Mường, thung lũng Mai Châu thơ mộng, lòng hồ Thủy điện Hòa Bình và suối khoáng nóng Kim Bôi.\nVới quy mô dân số hơn 4 triệu người và hệ sinh thái tài nguyên đồ sộ, Phú Thọ mới đáp ứng trọn vẹn mọi loại hình du lịch: hành hương về nguồn cội dân tộc, nghỉ dưỡng núi cao – hồ – khoáng nóng, khám phá văn hóa Mường – Thái, du lịch sinh thái và ẩm thực đa vùng.",
      "geography": {
        "location": "Phú Thọ mới nằm ở vị trí bản lề giữa Đồng bằng sông Hồng, vùng Tây Bắc và Bắc Trung Bộ. Sau sáp nhập năm 2025, tỉnh tiếp giáp tới 7 tỉnh, thành phố: TP. Hà Nội, Thái Nguyên, Tuyên Quang, Lào Cai, Sơn La, Thanh Hóa và Ninh Bình.\nTỉnh sở hữu mạng lưới giao thông cực kỳ phát triển gồm cao tốc Nội Bài – Lào Cai, cao tốc Hòa Lạc – Hòa Bình, quốc lộ 2, quốc lộ 6, quốc lộ 32 và đường sắt Hà Nội – Lào Cai, cách trung tâm Hà Nội và sân bay quốc tế Nội Bài chỉ từ 45 phút đến 1,5 giờ di chuyển.",
        "terrain": "Địa hình Phú Thọ mới kết hợp đủ ba sắc thái: núi cao hiểm trở, đồi trung du bát úp và đồng bằng phù sa ven sông:\nVùng núi cao và cao nguyên đá vôi: Gồm dãy núi Tam Đảo cao trên 1.500 m, vùng núi Xuân Sơn và vùng núi đá vôi Mai Châu, Lũng Vân, Pà Cò – Hang Kia.\nVùng đồi trung du bát úp: Đặc trưng tại Thanh Sơn, Tân Sơn, Đoan Hùng và Lập Thạch, Sông Lô với những đồi chè Long Cốc, đồi cọ xanh ngút ngàn.\nVùng thung lũng và đồng bằng phù sa: Nổi bật là vùng ngã ba sông Bạch Hạc – Việt Trì, đồng bằng Vĩnh Yên – Phúc Yên và thung lũng Mai Châu, Lạc Sơn trù phú.",
        "rivers": "Phú Thọ mới là vùng đất hội tụ của 3 dòng sông lớn nhất miền Bắc tại Ngã ba Bạch Hạc: sông Hồng, sông Đà và sông Lô, cùng sông Phó Đáy và sông Bôi. Trên dòng sông Đà có công trình Thủy điện Hòa Bình tạo nên lòng hồ Hòa Bình rộng lớn với 47 hòn đảo xanh; ngoài ra còn có hồ Đại Lải, đầm Ao Châu, đầm Vân Hội và hai nguồn khoáng nóng nổi tiếng hàng đầu miền Bắc là Thanh Thủy và Kim Bôi.",
        "origin": "\"Phú\" là giàu có, phồn vinh; \"Thọ\" là trường thọ, bền vững muôn đời; tên gọi mang lời chúc thái bình thịnh trị cho vùng đất cội nguồn Đất Tổ dựng nước của dân tộc."
      },
      "facts": {
        "population": "4.022.638 người",
        "area": "9.361,38 km²",
        "terrain": "Núi cao Tam Đảo - Lũng Vân, đồi trung du & ngã ba sông",
        "elevation": "15 - 1.591m (đỉnh Tam Đảo)",
        "licensePlate": "Nhóm mã 19, 88, 28",
        "phoneCode": "0210, 0211, 0218",
        "postalCode": "290000, 280000, 350000"
      },
      "history": "Phú Thọ mới là cái nôi thiêng liêng của lịch sử dân tộc Việt Nam. Khu vực Phú Thọ cũ gắn liền với thời đại các Vua Hùng dựng nước Văn Lang, lưu giữ Khu di tích lịch sử quốc gia đặc biệt Đền Hùng và Tín ngưỡng thờ cúng Hùng Vương.\nKhu vực Hòa Bình cũ là nơi phát hiện nền 'Văn hóa Hòa Bình' nổi tiếng thế giới thời đại đồ đá và là trung tâm của bốn vùng Mường lớn. Trong thế kỷ XX, công trình Thủy điện Hòa Bình là biểu tượng thế kỷ của ngành năng lượng Việt Nam.\nKhu vực Vĩnh Phúc cũ ghi dấu lịch sử qua trung tâm Phật giáo cổ Tây Thiên, Tháp Bình Sơn, chiến khu Ngọc Thanh và truyền thống hiếu học, khoa bảng lâu đời vùng trấn Sơn Tây xưa.",
      "culture": "Sự hợp nhất 3 tỉnh tạo nên một vùng đất có chiều sâu văn hóa hiếm có, giao thoa giữa văn hóa Việt cổ với văn hóa Mường, Thái, Dao, Sán Dìu, Cao Lan.\nCác nét văn hóa tiêu biểu\nTín ngưỡng thờ cúng Hùng Vương và Hát Xoan Phú Thọ: Cả hai đều được UNESCO ghi danh là Di sản văn hóa phi vật thể đại diện của nhân loại.\nVăn hóa Mường và sử thi 'Đẻ đất đẻ nước': Gắn với lễ hội Khai hạ dân tộc Mường, nghệ thuật Chiêng Mường, Mo Mường và kiến trúc nhà sàn.\nVăn hóa Thái Mai Châu: Nổi bật với múa xòe, múa sạp, dệt thổ cẩm và mô hình du lịch cộng đồng Bản Lác – Bản Pom Coọng.\nVăn hóa Phật giáo – Tín ngưỡng Quốc Mẫu Tây Thiên: Tạo nên không gian tâm linh 'Đến với Phật, về với Mẫu' nổi tiếng cả nước.",
      "craftVillages": [
        {
          "name": "Làng gốm Hương Canh và làng rèn Lý Nhân",
          "desc": "Gốm sành không tráng men giữ nhiệt tốt; nghề rèn truyền thống hàng trăm năm tuổi."
        },
        {
          "name": "Làng nghề nón lá Sai Nga, bánh chưng làng Trù và thịt chua Thanh Sơn",
          "desc": "Gìn giữ hương vị và kỹ thuật thủ công vùng Đất Tổ."
        },
        {
          "name": "Làng nghề dệt thổ cẩm Bản Lác – Mai Châu và dệt cạp váy Mường",
          "desc": "Sản phẩm thủ công tinh xảo mang đậm hoa văn bản địa."
        },
        {
          "name": "Làng nghề chè Long Cốc và bưởi Đoan Hùng",
          "desc": "Nông sản đặc trưng gắn với du lịch trải nghiệm."
        }
      ],
      "weather": "Phú Thọ mới có khí hậu nhiệt đới gió mùa đa dạng: mát lạnh quanh năm trên đỉnh Tam Đảo và vùng cao Lũng Vân, ôn hòa ở Mai Châu và bốn mùa rõ rệt tại vùng trung du – đồng bằng.\nMùa xuân: Mùa hành hương lớn nhất cả nước: Giỗ Tổ Hùng Vương, lễ hội Tây Thiên, lễ hội Khai hạ dân tộc Mường; hoa mận, hoa đào nở rộ tại Pà Cò – Hang Kia.\nMùa hè: Tam Đảo, hồ Đại Lải, Vườn quốc gia Xuân Sơn và lòng hồ Hòa Bình là những điểm tránh nóng lý tưởng ngay gần Hà Nội.\nMùa thu: Thời tiết mát mẻ, nắng dịu; mùa săn mây và ngắm sương sớm tuyệt đẹp tại đồi chè Long Cốc, Hang Kia và mùa lúa chín vàng thung lũng Mai Châu.\nMùa đông: Thời điểm hoàn hảo để nghỉ dưỡng, tắm suối khoáng nóng Thanh Thủy, Kim Bôi và thưởng thức đặc sản lợn mán, gà đồi, lẩu cá sông Đà.",
      "cuisine": [
        {
          "name": "Cá lăng sông Lô – Việt Trì",
          "desc": "Chế biến thành chả cá, cá nướng riềng mẻ, lẩu cá lăng chua cay cực kỳ thơm ngọt."
        },
        {
          "name": "Thịt chua Thanh Sơn",
          "desc": "Thịt lợn mán lên men tự nhiên với thính ngô rang, ăn kèm lá sung, lá ổi chấm tương ớt."
        },
        {
          "name": "Cơm lam và gà đồi nướng Mai Châu",
          "desc": "Gạo nếp nương nướng trong ống tre non, thơm dẻo ăn cùng muối vừng và gà bản nướng lá chanh."
        },
        {
          "name": "Cá nướng sông Đà và chả cuốn lá bưởi",
          "desc": "Cá sông tươi kẹp tre nướng than hoa; thịt ba chỉ băm cuốn lá bưởi rán thơm lừng."
        },
        {
          "name": "Lợn mán thui luộc",
          "desc": "Bày trên lá chuối rừng gồm thịt hấp, nướng, dồi, lòng chấm muối hạt dổi."
        },
        {
          "name": "Ngọn su su Tam Đảo và bò tái kiến đốt",
          "desc": "Ngọn su su xào tỏi giòn ngọt; bò tái kiến đốt là món đặc sản độc lạ vùng núi Tam Đảo."
        },
        {
          "name": "Bánh tai, rêu đá nướng và canh lá lồm",
          "desc": "Những món ăn dân dã đậm bản sắc trung du và xứ Mường."
        },
        {
          "name": "Bưởi Đoan Hùng và hồng không hạt Gia Thanh",
          "desc": "Trái cây tiến vua nổi tiếng vị ngọt mát."
        },
        {
          "name": "Cam Cao Phong và quýt cổ Nam Sơn",
          "desc": "Mọng nước, thơm dịu, chính vụ từ tháng 10 đến tháng 1."
        },
        {
          "name": "Rượu cần Hòa Bình",
          "desc": "Ủ bằng men lá truyền thống của người Mường, thức quà đậm tình cộng đồng."
        },
        {
          "name": "Bánh trùng mật mía Vĩnh Tường và dứa Tam Dương",
          "desc": "Đặc sản truyền thống vùng Vĩnh Phúc cũ."
        },
        {
          "name": "Thịt chua Thanh Sơn, chè Long Cốc và mật ong rừng Xuân Sơn",
          "desc": "Dễ đóng gói làm quà biếu."
        }
      ],
      "festivals": [
        {
          "name": "Giỗ Tổ Hùng Vương – Lễ hội Đền Hùng",
          "desc": "Quốc lễ thiêng liêng của cả dân tộc Việt Nam, thu hút hàng triệu đồng bào và kiều bào hành hương về Đất Tổ.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Tây Thiên",
          "desc": "Lễ hội văn hóa tâm linh lớn tưởng nhớ Quốc Mẫu Lăng Thị Tiêu.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Khai hạ dân tộc Mường",
          "desc": "Lễ hội dân gian lớn nhất của người Mường với lễ rước kiệu, hòa tấu chiêng Mường và thi ném còn.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Chọi trâu Hải Lựu",
          "desc": "Lễ hội cổ xưa hàng đầu Việt Nam mang tinh thần thượng võ.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Đền Mẫu Âu Cơ và Lễ hội Chùa Tiên",
          "desc": "Những không gian tâm linh thu hút đông đảo khách du xuân.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\nĐẹp quanh năm nhờ địa hình đa dạng: mùa xuân đi lễ hội Đền Hùng – Tây Thiên – Khai hạ Mường; mùa hè nghỉ dưỡng Tam Đảo – Đại Lải – Hồ Hòa Bình; mùa thu ngắm đồi chè Long Cốc, Mai Châu; mùa đông tắm khoáng nóng Thanh Thủy – Kim Bôi.\n\n7.2. Phương tiện di chuyển\nĐến Phú Thọ: Rất thuận tiện từ Hà Nội: đi Việt Trì – Đền Hùng khoảng 1,5 giờ qua cao tốc Nội Bài – Lào Cai; đi Tam Đảo – Đại Lải khoảng 1–1,5 giờ; đi Hòa Bình – Kim Bôi khoảng 1,5–2 giờ và Mai Châu khoảng 3 giờ qua đại lộ Thăng Long – quốc lộ 6.\nTrong tỉnh: Ô tô cá nhân, xe máy, taxi, xe buýt liên vùng; khám phá lòng hồ Hòa Bình bằng tàu du lịch từ cảng Bích Hạ hoặc Thung Nai.\n\n7.3. Mạng và Internet\nPhủ sóng 4G/5G rất tốt trên hầu hết địa bàn tỉnh, đặc biệt tại các khu đô thị, khu du lịch nghỉ dưỡng và trục giao thông chính.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Hệ thống lưu trú cực kỳ đa dạng từ homestay nhà sàn Mai Châu, Long Cốc đến các resort 5 sao quốc tế tại Đại Lải, Tam Đảo, Thanh Thủy, Kim Bôi và Hồ Hòa Bình.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nVì tỉnh mới có diện tích rộng với nhiều cụm điểm đến lớn, nên chia thành các chuyến đi ngắn cuối tuần theo từng cụm: Cụm Đất Tổ, Cụm Tam Đảo – Tây Thiên – Đại Lải, hoặc Cụm Xứ Mường.\nNếu đi Đền Hùng dịp chính hội 10/3 âm lịch hoặc lên Tam Đảo cuối tuần, nên xuất phát sớm và đặt phòng trước để tránh ùn tắc.\nĐường lên thị trấn Tam Đảo có nhiều khúc cua dốc, không nên đi xe tay ga đời cũ hoặc thiếu kinh nghiệm đổ đèo."
    },
    "tourism_types": "[{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1}]"
  },
  {
    "id": 10,
    "name": "Bắc Ninh",
    "location": "Tỉnh Bắc Ninh, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "description": "Bắc Ninh là tỉnh thuộc vùng Đồng bằng sông Hồng, được hình thành từ việc sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của tỉnh Bắc Ninh cũ và tỉnh Bắc Giang cũ theo Nghị quyết 202/2025/QH15.\n\nSau sáp nhập, Bắc Ninh sở hữu không gian địa lý và tài nguyên du lịch đa dạng hơn, kết hợp giữa vùng văn hóa Kinh Bắc với những cảnh quan núi rừng, hồ nước, vườn cây ăn quả và các di tích lịch sử của khu vực Bắc Giang cũ.\n\nBắc Ninh cũ nổi tiếng với dân ca Quan họ, các ngôi chùa cổ, đình làng, làng tranh Đông Hồ và những di tích gắn với lịch sử các triều đại phong kiến. Trong khi đó, Bắc Giang cũ nổi bật với khu du lịch tâm linh – sinh thái Tây Yên Tử, chùa Vĩnh Nghiêm, chùa Bổ Đà, hồ Cấm Sơn, hồ Khuôn Thần, vùng cây ăn quả Lục Ngạn và di tích khởi nghĩa Yên Thế.\n\nSự kết hợp giữa hai vùng đất tạo nên một điểm đến có chiều sâu văn hóa, lịch sử và sinh thái. Bắc Ninh mới có tiềm năng phát triển du lịch di sản, du lịch tâm linh, du lịch cộng đồng, du lịch nông nghiệp và trải nghiệm làng nghề truyền thống.",
    "overview": "Bắc Ninh là tỉnh thuộc vùng Đồng bằng sông Hồng, được hình thành từ việc sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của tỉnh Bắc Ninh cũ và tỉnh Bắc Giang cũ theo Nghị quyết 202/2025/QH15.\n\nSau sáp nhập, Bắc Ninh sở hữu không gian địa lý và tài nguyên du lịch đa dạng hơn, kết hợp giữa vùng văn hóa Kinh Bắc với những cảnh quan núi rừng, hồ nước, vườn cây ăn quả và các di tích lịch sử của khu vực Bắc Giang cũ.\n\nBắc Ninh cũ nổi tiếng với dân ca Quan họ, các ngôi chùa cổ, đình làng, làng tranh Đông Hồ và những di tích gắn với lịch sử các triều đại phong kiến. Trong khi đó, Bắc Giang cũ nổi bật với khu du lịch tâm linh – sinh thái Tây Yên Tử, chùa Vĩnh Nghiêm, chùa Bổ Đà, hồ Cấm Sơn, hồ Khuôn Thần, vùng cây ăn quả Lục Ngạn và di tích khởi nghĩa Yên Thế.\n\nSự kết hợp giữa hai vùng đất tạo nên một điểm đến có chiều sâu văn hóa, lịch sử và sinh thái. Bắc Ninh mới có tiềm năng phát triển du lịch di sản, du lịch tâm linh, du lịch cộng đồng, du lịch nông nghiệp và trải nghiệm làng nghề truyền thống.",
    "highlights": [
      "Dong Ho Painting Village",
      "Đền Đô",
      "Chùa Dâu",
      "Chùa Phật Tích",
      "Chùa Bút Tháp",
      "Làng tranh Đông Hồ",
      "Làng gốm Phù Lãng",
      "Chùa Vĩnh Nghiêm",
      "Khu du lịch tâm linh – sinh thái Tây Yên Tử",
      "Chùa Bổ Đà",
      "Hồ Cấm Sơn",
      "Hồ Khuôn Thần",
      "Khu di tích khởi nghĩa Yên Thế",
      "Vườn vải Lục Ngạn",
      "Suối Mỡ"
    ],
    "cuisine": [
      {
        "name": "Bánh phu thê Đình Bảng",
        "desc": "Loại bánh truyền thống có lớp vỏ dẻo, trong, được làm từ bột nếp, kết hợp nhân đậu xanh, dừa và hạt sen. Bánh thường xuất hiện trong các dịp cưới hỏi, thể hiện ý nghĩa gắn bó và thủy chung."
      },
      {
        "name": "Nem Bùi",
        "desc": "Món ăn được làm từ thịt lợn, bì thái sợi, thính gạo rang và các loại gia vị. Nem có hương thơm đặc trưng, thường ăn cùng lá sung và tương ớt."
      },
      {
        "name": "Cháo cá Tích Nghi",
        "desc": "Món cháo sử dụng cá tươi, nấu cùng gạo và các loại gia vị, có vị ngọt tự nhiên và thường được ăn nóng."
      },
      {
        "name": "Bún cá rô đồng",
        "desc": "Sử dụng cá rô đồng chế biến thành cá chiên hoặc cá rim, ăn với bún và nước dùng thanh."
      },
      {
        "name": "Gà đồi Yên Thế",
        "desc": "Gà được nuôi thả trên các khu vực đồi, có thịt chắc và thơm, thường được chế biến thành món luộc, hấp hoặc nướng."
      },
      {
        "name": "Cua da",
        "desc": "Đặc sản theo mùa của khu vực sông Cầu, thường được hấp hoặc chế biến với gia vị để giữ vị ngọt tự nhiên."
      },
      {
        "name": "Xôi trứng kiến",
        "desc": "Món ăn đặc trưng của một số cộng đồng vùng núi, sử dụng trứng kiến kết hợp xôi nếp, hành phi và gia vị."
      },
      {
        "name": "Bánh đa Kế",
        "desc": "Bánh đa có độ giòn, thường được nướng cùng vừng và lạc, tạo hương thơm đặc trưng. Đặc sản và quà tặng:"
      },
      {
        "name": "Vải thiều Lục Ngạn",
        "desc": "Loại trái cây nổi tiếng với cùi dày, hạt nhỏ, vị ngọt và hương thơm đặc trưng."
      },
      {
        "name": "Mỳ Chũ",
        "desc": "Sợi mỳ làm từ gạo, thường được sử dụng để nấu các món mỳ nước hoặc xào."
      },
      {
        "name": "Rượu làng Vân",
        "desc": "Rượu truyền thống được nấu từ gạo nếp và men gia truyền."
      },
      {
        "name": "Bánh đa Kế",
        "desc": "Sản phẩm đặc trưng của vùng Bắc Giang cũ."
      },
      {
        "name": "Bánh phu thê Đình Bảng",
        "desc": "Món bánh truyền thống phù hợp làm quà."
      },
      {
        "name": "Tương Đình Tổ",
        "desc": "Sản phẩm tương truyền thống, có vị đậm và được sử dụng làm nước chấm hoặc gia vị."
      },
      {
        "name": "Chè Bản Ven",
        "desc": "Sản phẩm chè được trồng tại vùng đồi trung du của Bắc Giang cũ."
      }
    ],
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\nMùa xuân từ tháng Giêng đến tháng 3 âm lịch là mùa trẩy hội rộn rã nhất Kinh Bắc với Hội Lim, Hội Đền Đô, Hội Chùa Dâu, Hội Yên Thế. Mùa hè tháng 6 – 7 là thời điểm lý tưởng về Lục Ngạn ngắm những đồi vải chín đỏ rực. Mùa thu – đông từ tháng 9 đến tháng 12 thích hợp cắm trại tại Đồng Cao và vãn cảnh Tây Yên Tử.\n\n7.2. Phương tiện di chuyển\nĐến Bắc Ninh: Nằm sát Thủ đô Hà Nội, du khách có thể di chuyển bằng ô tô, xe buýt liên tỉnh hoặc xe máy qua Quốc lộ 1A, Quốc lộ 18 hoặc cao tốc Hà Nội – Bắc Giang chỉ mất từ 40 đến 60 phút.\nDi chuyển trong tỉnh: Taxi, xe buýt nội tỉnh hoặc thuê xe máy thuận tiện để đi lại giữa các làng quan họ, làng nghề truyền thống và các điểm du lịch sinh thái miền núi.\n\n7.3. Mạng và Internet\nSóng viễn thông 4G/5G chất lượng cao phủ khắp các huyện thị đồng bằng và trung tâm khu du lịch. Tại một số vùng núi cao Lục Ngạn, Sơn Động sóng vẫn được đảm bảo ổn định.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Giá cả dịch vụ tại Bắc Ninh rất hợp lý và bình dân. Chuyển khoản QR phổ biến tại hầu hết hàng quán. Nên chuẩn bị tiền mặt khi mua trái cây tại vườn hoặc mua sắm tại các chợ làng quê.\n\n7.5. Những món ăn và đặc sản nên thử\nBánh phu thê Đình Bảng dẻo thơm nhân đậu xanh, Nem bùi Ninh Xá, Gà đồi Yên Thế thịt săn chắc, Mỳ Chũ nguyên chất gạo Bao Thai, Bánh đa Kế nướng giòn thơm lừng vừng lạc, Vải thiều Lục Ngạn ngọt lịm, Bánh tẻ Làng Chờ, Rượu làng Vân trứ danh.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nThưởng thức những canh hát Quan họ mượt mà tại nhà chứa Quan họ cổ, nghe tiếng chuông chùa Bút Tháp thanh tịnh, chiêm bái mộc bản kinh Phật tại Chùa Vĩnh Nghiêm và hòa mình vào hào khí Lễ hội Khởi nghĩa Yên Thế.\n\n7.7. Kinh nghiệm tham quan thực tế\nKhi về dự Hội Lim hoặc Chùa Dâu, nên đến sớm để có chỗ đỗ xe thuận lợi. Vào mùa thu hoạch vải thiều, du khách nên liên hệ trước với các nhà vườn sinh thái tại Lục Ngạn để được trải nghiệm tự tay hái vải và thưởng thức tại vườn.",
    "lat": 21.1861,
    "lng": 106.0763,
    "image_url": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "3.619.433 người",
    "area": "Khoảng 4.718,60 km²",
    "license_plate": "Nhóm mã 99, 98",
    "phone_code": "0222, 0204",
    "postal_code": "790000",
    "banner_url": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=1600&q=85",
    "attractions": [
      {
        "name": "Dong Ho Painting Village",
        "address": "Dong Ho Painting Village, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do / Vé cáp treo hoặc ban quản lý",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "The beauty of traditional culture of Kinh Bac | LvTravel Những giá trị tiêu biểu, nổi bật toàn cầu của hệ thống di tích và danh thắng Tây Yên Tử | Khám phá &amp; Trải nghiệm | Thông tin du lịch Bắc Giang"
      },
      {
        "name": "Đền Đô",
        "address": "Đền Đô, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do / Vé cáp treo hoặc ban quản lý",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80",
        "desc": "Di tích lịch sử gắn với tám vị vua triều Lý, có kiến trúc truyền thống, hồ bán nguyệt, sân tế và nhiều công trình thờ tự."
      },
      {
        "name": "Chùa Dâu",
        "address": "Chùa Dâu, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do / Vé cáp treo hoặc ban quản lý",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Một trong những trung tâm Phật giáo cổ của Việt Nam, nổi bật với lịch sử lâu đời và kiến trúc truyền thống."
      },
      {
        "name": "Chùa Phật Tích",
        "address": "Chùa Phật Tích, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do / Vé cáp treo hoặc ban quản lý",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Nổi tiếng với tượng Phật A Di Đà bằng đá và hệ thống di vật kiến trúc có giá trị lịch sử."
      },
      {
        "name": "Chùa Bút Tháp",
        "address": "Chùa Bút Tháp, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do / Vé cáp treo hoặc ban quản lý",
        "image": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700&q=80",
        "desc": "Công trình kiến trúc Phật giáo cổ, nổi bật với tượng Quan Âm nghìn mắt nghìn tay và nghệ thuật điêu khắc gỗ."
      },
      {
        "name": "Làng tranh Đông Hồ",
        "address": "Làng tranh Đông Hồ, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do / Vé cáp treo hoặc ban quản lý",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Điểm tham quan văn hóa, nơi du khách có thể tìm hiểu cách làm tranh dân gian, quy trình in tranh và ý nghĩa của các hình tượng truyền thống."
      },
      {
        "name": "Làng gốm Phù Lãng",
        "address": "Làng gốm Phù Lãng, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do / Vé cáp treo hoặc ban quản lý",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Nổi bật với những sản phẩm gốm thủ công mang màu men truyền thống."
      },
      {
        "name": "Chùa Vĩnh Nghiêm",
        "address": "Chùa Vĩnh Nghiêm, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do / Vé cáp treo hoặc ban quản lý",
        "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80",
        "desc": "Trung tâm Phật giáo Trúc Lâm, nơi lưu giữ hệ thống mộc bản có giá trị văn hóa và lịch sử."
      },
      {
        "name": "Khu du lịch tâm linh – sinh thái Tây Yên Tử",
        "address": "Khu du lịch tâm linh – sinh thái Tây Yên Tử, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do / Vé cáp treo hoặc ban quản lý",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Không gian du lịch kết hợp giữa núi rừng, chùa tháp, cảnh quan tự nhiên và các hoạt động hành hương."
      },
      {
        "name": "Chùa Bổ Đà",
        "address": "Chùa Bổ Đà, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do / Vé cáp treo hoặc ban quản lý",
        "image": "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=700&q=80",
        "desc": "Quần thể di tích Phật giáo có kiến trúc độc đáo, nổi tiếng với vườn tháp cổ và hệ thống mộc bản."
      },
      {
        "name": "Hồ Cấm Sơn",
        "address": "Hồ Cấm Sơn, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do / Vé cáp treo hoặc ban quản lý",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Hồ nước lớn giữa cảnh quan núi rừng, phù hợp với tham quan, nghỉ dưỡng và trải nghiệm sinh thái."
      },
      {
        "name": "Hồ Khuôn Thần",
        "address": "Hồ Khuôn Thần, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do / Vé cáp treo hoặc ban quản lý",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Điểm du lịch sinh thái với mặt hồ rộng, rừng thông và không gian yên bình."
      },
      {
        "name": "Khu di tích khởi nghĩa Yên Thế",
        "address": "Khu di tích khởi nghĩa Yên Thế, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do / Vé cáp treo hoặc ban quản lý",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Gắn với phong trào đấu tranh chống thực dân Pháp của Hoàng Hoa Thám và nghĩa quân Yên Thế."
      },
      {
        "name": "Vườn vải Lục Ngạn",
        "address": "Vườn vải Lục Ngạn, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do / Vé cáp treo hoặc ban quản lý",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Điểm trải nghiệm nông nghiệp nổi bật, đặc biệt vào mùa thu hoạch vải thiều."
      },
      {
        "name": "Suối Mỡ",
        "address": "Suối Mỡ, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do / Vé cáp treo hoặc ban quản lý",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Khu du lịch sinh thái và tâm linh, có thác nước, suối tự nhiên và hệ thống đền thờ gắn với tín ngưỡng thờ Mẫu. Các điểm đến Tây Yên Tử, Vĩnh Nghiêm, Bổ Đà, Suối Mỡ và những di tích Bắc Ninh cũ được đưa chung vào hồ sơ tỉnh mới. hoinongdan.bacninh.gov.vn+2"
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Bắc Ninh từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Bắc Ninh.\",\"likes\":265,\"shares\":92},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Bắc Ninh\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Bắc Ninh.\",\"likes\":308,\"shares\":36}]",
    "region": "Bắc",
    "sections": {
      "lead": "Bắc Ninh là tỉnh thuộc vùng Đồng bằng sông Hồng, được hình thành từ việc sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của tỉnh Bắc Ninh cũ và tỉnh Bắc Giang cũ theo Nghị quyết 202/2025/QH15.\n\nSau sáp nhập, Bắc Ninh sở hữu không gian địa lý và tài nguyên du lịch đa dạng hơn, kết hợp giữa vùng văn hóa Kinh Bắc với những cảnh quan núi rừng, hồ nước, vườn cây ăn quả và các di tích lịch sử của khu vực Bắc Giang cũ.\n\nBắc Ninh cũ nổi tiếng với dân ca Quan họ, các ngôi chùa cổ, đình làng, làng tranh Đông Hồ và những di tích gắn với lịch sử các triều đại phong kiến. Trong khi đó, Bắc Giang cũ nổi bật với khu du lịch tâm linh – sinh thái Tây Yên Tử, chùa Vĩnh Nghiêm, chùa Bổ Đà, hồ Cấm Sơn, hồ Khuôn Thần, vùng cây ăn quả Lục Ngạn và di tích khởi nghĩa Yên Thế.\n\nSự kết hợp giữa hai vùng đất tạo nên một điểm đến có chiều sâu văn hóa, lịch sử và sinh thái. Bắc Ninh mới có tiềm năng phát triển du lịch di sản, du lịch tâm linh, du lịch cộng đồng, du lịch nông nghiệp và trải nghiệm làng nghề truyền thống.",
      "geography": {
        "location": "Bắc Ninh nằm ở phía Bắc vùng đồng bằng sông Hồng, tiếp giáp Hà Nội ở phía Tây và Tây Nam, giáp Hải Phòng và Hải Dương ở phía Đông Nam, giáp Lạng Sơn ở phía Bắc và giáp Thái Nguyên ở phía Tây Bắc. Tỉnh có vị trí kết nối hành lang kinh tế trọng điểm miền Bắc.",
        "terrain": "Địa hình Bắc Ninh phong phú với sự chuyển tiếp hài hòa giữa đồng bằng trù phú và trung du, đồi núi thấp:\n\n• Khu vực đồng bằng châu thổ: Địa hình bằng phẳng, đất đai phù sa màu mỡ, gắn liền với các vùng trồng lúa, rau màu và các làng nghề cổ truyền Kinh Bắc.\n\n• Khu vực trung du và đồi núi: Phân bố ở khu vực phía bắc và đông bắc với đồi bát úp, thung lũng thoai thoải tại Yên Thế, Hiệp Hòa, Lục Nam.\n\n• Khu vực miền núi cao: Tập trung ở Lục Ngạn, Sơn Động với rừng tự nhiên Tây Yên Tử và cao nguyên Đồng Cao.",
        "rivers": "Hệ thống sông ngòi phong phú gồm sông Cầu (sông Như Nguyệt hào hùng), sông Đuống (sông Thiên Đức), sông Thương, sông Lục Nam, cung cấp nguồn nước ngọt và phù sa dồi dào cho nông nghiệp và sinh hoạt.",
        "origin": "Tên gọi \"Bắc Ninh\" có ý nghĩa là \"sự yên ổn, an lành nơi phương Bắc\", định danh vùng phên dậu chiến lược bảo vệ kinh thành Thăng Long trong suốt chiều dài lịch sử dựng nước và giữ nước."
      },
      "facts": {
        "population": "3.619.433 người",
        "area": "Khoảng 4.718,60 km²",
        "terrain": "Đồng bằng phù sa, đồi núi thấp & rừng núi cao",
        "elevation": "5 - 1.068m (đỉnh Phật Sơn Tây Yên Tử)",
        "licensePlate": "Nhóm mã 99, 98",
        "phoneCode": "0222, 0204",
        "postalCode": "790000"
      },
      "history": "Bắc Ninh là vùng đất có lịch sử lâu đời, gắn với quá trình hình thành văn hóa Kinh Bắc – một trong những cái nôi văn hóa tiêu biểu của đồng bằng Bắc Bộ.\n\nKhu vực Bắc Ninh cũ từng thuộc vùng Kinh Bắc, nổi tiếng với truyền thống khoa bảng, hệ thống đình chùa, làng cổ và hoạt động giao lưu văn hóa. Nơi đây gắn với nhiều di tích như đền Đô, chùa Dâu, chùa Phật Tích, chùa Bút Tháp và làng tranh Đông Hồ.\n\nĐây cũng là vùng đất gắn liền với sự hình thành và phát triển của dân ca Quan họ, loại hình nghệ thuật dân gian đã được UNESCO ghi danh là Di sản văn hóa phi vật thể đại diện của nhân loại.\n\nTrong khi đó, vùng Bắc Giang cũ có bề dày lịch sử gắn với Phật giáo Trúc Lâm, đặc biệt là hệ thống chùa Vĩnh Nghiêm và Tây Yên Tử. Chùa Vĩnh Nghiêm từng là trung tâm đào tạo tăng đồ, truyền bá Phật giáo Trúc Lâm và lưu giữ kho mộc bản có giá trị lịch sử, văn hóa đặc biệt.\n\nNgoài ra, Bắc Giang cũ còn gắn với cuộc khởi nghĩa Yên Thế do Hoàng Hoa Thám lãnh đạo, kéo dài từ cuối thế kỷ XIX đến đầu thế kỷ XX. Hệ thống di tích khởi nghĩa hiện nay là nguồn tài nguyên quan trọng cho du lịch lịch sử.\n\nSau sáp nhập năm 2025, Bắc Ninh mới kế thừa đồng thời hai dòng di sản lớn: văn hóa Kinh Bắc và di sản Phật giáo – lịch sử vùng trung du Bắc Giang.",
      "culture": "Bắc Ninh là cái nôi rực rỡ của nền văn minh lúa nước sông Hồng, quê hương của Dân ca Quan họ – Di sản văn hóa phi vật thể đại diện của nhân loại.\n\nVùng đất Kinh Bắc còn lưu giữ hệ thống chùa cổ Phật giáo Trúc Lâm, truyền thống hiếu học khoa bảng vẻ vang, tinh thần thượng võ kiên cường Yên Thế và những làn điệu dân ca soong hao, sloong hao của đồng bào dân tộc thiểu số vùng cao.",
      "craftVillages": [
        {
          "name": "Làng tranh Đông Hồ",
          "desc": "Dòng tranh dân gian mộc mạc in ván khắc gỗ trên giấy điệp tự nhiên, phản ánh đời sống nông nghiệp và ước vọng an lành."
        },
        {
          "name": "Làng gốm Phù Lãng",
          "desc": "Nghề làm gốm da lươn màu nâu vàng mộc mạc nung bằng lò củi truyền thống bên bờ sông Cầu."
        },
        {
          "name": "Làng đúc đồng Đại Bái",
          "desc": "Làng nghề đúc đồng tinh xảo hơn nghìn năm, chế tác đồ thờ, tượng đồng, đỉnh đồng và đồ gia dụng mỹ nghệ."
        },
        {
          "name": "Làng gỗ Đồng Kỵ",
          "desc": "Làng nghề sản xuất đồ gỗ mỹ nghệ cao cấp, chạm khắc hoa văn tinh vi phục vụ tiêu dùng và xuất khẩu."
        },
        {
          "name": "Làng mỳ Chũ",
          "desc": "Nghề làm mỳ gạo truyền thống từ gạo Bao Thai Hồng, sợi mỳ dai ngọt tự nhiên không phụ gia."
        },
        {
          "name": "Làng rượu Vân",
          "desc": "Nổi tiếng với nghệ thuật nấu rượu nếp men gia truyền từ hàng chục vị thuốc bắc, hương thơm êm dịu."
        },
        {
          "name": "Nghề làm bánh đa Kế",
          "desc": "Bánh đa nướng phồng vàng rộm, thơm lừng vị gạo mới, vừng vàng và lạc béo bùi."
        }
      ],
      "weather": "Bắc Ninh có khí hậu nhiệt đới gió mùa, với sự khác biệt giữa vùng đồng bằng và khu vực đồi núi của Bắc Giang cũ.\n\nMùa xuân (tháng 2–4): Thời tiết ấm, độ ẩm cao, có thể xuất hiện mưa phùn. Đây là mùa diễn ra nhiều lễ hội truyền thống như hội Lim, hội chùa Bổ Đà và các hoạt động du xuân tại Tây Yên Tử.\n\nMùa hè (tháng 5–8): Thời tiết nóng, mưa nhiều. Đây là mùa thu hoạch vải thiều tại Lục Ngạn, thích hợp với trải nghiệm du lịch nông nghiệp và tham quan vườn cây.\n\nMùa thu (tháng 9–11): Thời tiết dễ chịu, thích hợp khám phá di tích, làng nghề, hồ nước và các khu sinh thái.\n\nMùa đông (tháng 12–1): Thời tiết lạnh, đặc biệt ở khu vực đồi núi. Phù hợp tham quan văn hóa, di tích và trải nghiệm ẩm thực địa phương.",
      "cuisine": [
        {
          "name": "Bánh phu thê Đình Bảng",
          "desc": "Loại bánh truyền thống có lớp vỏ dẻo, trong, được làm từ bột nếp, kết hợp nhân đậu xanh, dừa và hạt sen. Bánh thường xuất hiện trong các dịp cưới hỏi, thể hiện ý nghĩa gắn bó và thủy chung."
        },
        {
          "name": "Nem Bùi",
          "desc": "Món ăn được làm từ thịt lợn, bì thái sợi, thính gạo rang và các loại gia vị. Nem có hương thơm đặc trưng, thường ăn cùng lá sung và tương ớt."
        },
        {
          "name": "Cháo cá Tích Nghi",
          "desc": "Món cháo sử dụng cá tươi, nấu cùng gạo và các loại gia vị, có vị ngọt tự nhiên và thường được ăn nóng."
        },
        {
          "name": "Bún cá rô đồng",
          "desc": "Sử dụng cá rô đồng chế biến thành cá chiên hoặc cá rim, ăn với bún và nước dùng thanh."
        },
        {
          "name": "Gà đồi Yên Thế",
          "desc": "Gà được nuôi thả trên các khu vực đồi, có thịt chắc và thơm, thường được chế biến thành món luộc, hấp hoặc nướng."
        },
        {
          "name": "Cua da",
          "desc": "Đặc sản theo mùa của khu vực sông Cầu, thường được hấp hoặc chế biến với gia vị để giữ vị ngọt tự nhiên."
        },
        {
          "name": "Xôi trứng kiến",
          "desc": "Món ăn đặc trưng của một số cộng đồng vùng núi, sử dụng trứng kiến kết hợp xôi nếp, hành phi và gia vị."
        },
        {
          "name": "Bánh đa Kế",
          "desc": "Bánh đa có độ giòn, thường được nướng cùng vừng và lạc, tạo hương thơm đặc trưng. Đặc sản và quà tặng:"
        },
        {
          "name": "Vải thiều Lục Ngạn",
          "desc": "Loại trái cây nổi tiếng với cùi dày, hạt nhỏ, vị ngọt và hương thơm đặc trưng."
        },
        {
          "name": "Mỳ Chũ",
          "desc": "Sợi mỳ làm từ gạo, thường được sử dụng để nấu các món mỳ nước hoặc xào."
        },
        {
          "name": "Rượu làng Vân",
          "desc": "Rượu truyền thống được nấu từ gạo nếp và men gia truyền."
        },
        {
          "name": "Bánh đa Kế",
          "desc": "Sản phẩm đặc trưng của vùng Bắc Giang cũ."
        },
        {
          "name": "Bánh phu thê Đình Bảng",
          "desc": "Món bánh truyền thống phù hợp làm quà."
        },
        {
          "name": "Tương Đình Tổ",
          "desc": "Sản phẩm tương truyền thống, có vị đậm và được sử dụng làm nước chấm hoặc gia vị."
        },
        {
          "name": "Chè Bản Ven",
          "desc": "Sản phẩm chè được trồng tại vùng đồi trung du của Bắc Giang cũ."
        }
      ],
      "festivals": [
        {
          "name": "Hội Lim",
          "desc": "Lễ hội nổi tiếng gắn với dân ca Quan họ, thường diễn ra vào dịp đầu xuân. Du khách có thể thưởng thức hát Quan họ tại sân đình, trên thuyền và tại các không gian sinh hoạt cộng đồng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội chùa Vĩnh Nghiêm",
          "desc": "Gắn với trung tâm Phật giáo Trúc Lâm, thu hút người dân và du khách tham gia các nghi lễ tâm linh, hoạt động văn hóa.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Tây Yên Tử",
          "desc": "Gắn với hành trình tu hành của vua Trần Nhân Tông và sự phát triển của Thiền phái Trúc Lâm.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội chùa Bổ Đà",
          "desc": "Gắn với quần thể di tích Phật giáo cổ, nổi bật với kiến trúc chùa và hệ thống vườn tháp.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Đô",
          "desc": "Tưởng nhớ các vị vua triều Lý, gắn với lịch sử hình thành và phát triển của nhà nước Đại Việt.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Yên Thế",
          "desc": "Gắn với cuộc khởi nghĩa Yên Thế và thủ lĩnh Hoàng Hoa Thám.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Bà Chúa Kho",
          "desc": "Một hoạt động tín ngưỡng thu hút đông đảo du khách hành hương, đặc biệt vào dịp đầu năm.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\nMùa xuân từ tháng Giêng đến tháng 3 âm lịch là mùa trẩy hội rộn rã nhất Kinh Bắc với Hội Lim, Hội Đền Đô, Hội Chùa Dâu, Hội Yên Thế. Mùa hè tháng 6 – 7 là thời điểm lý tưởng về Lục Ngạn ngắm những đồi vải chín đỏ rực. Mùa thu – đông từ tháng 9 đến tháng 12 thích hợp cắm trại tại Đồng Cao và vãn cảnh Tây Yên Tử.\n\n7.2. Phương tiện di chuyển\nĐến Bắc Ninh: Nằm sát Thủ đô Hà Nội, du khách có thể di chuyển bằng ô tô, xe buýt liên tỉnh hoặc xe máy qua Quốc lộ 1A, Quốc lộ 18 hoặc cao tốc Hà Nội – Bắc Giang chỉ mất từ 40 đến 60 phút.\nDi chuyển trong tỉnh: Taxi, xe buýt nội tỉnh hoặc thuê xe máy thuận tiện để đi lại giữa các làng quan họ, làng nghề truyền thống và các điểm du lịch sinh thái miền núi.\n\n7.3. Mạng và Internet\nSóng viễn thông 4G/5G chất lượng cao phủ khắp các huyện thị đồng bằng và trung tâm khu du lịch. Tại một số vùng núi cao Lục Ngạn, Sơn Động sóng vẫn được đảm bảo ổn định.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Giá cả dịch vụ tại Bắc Ninh rất hợp lý và bình dân. Chuyển khoản QR phổ biến tại hầu hết hàng quán. Nên chuẩn bị tiền mặt khi mua trái cây tại vườn hoặc mua sắm tại các chợ làng quê.\n\n7.5. Những món ăn và đặc sản nên thử\nBánh phu thê Đình Bảng dẻo thơm nhân đậu xanh, Nem bùi Ninh Xá, Gà đồi Yên Thế thịt săn chắc, Mỳ Chũ nguyên chất gạo Bao Thai, Bánh đa Kế nướng giòn thơm lừng vừng lạc, Vải thiều Lục Ngạn ngọt lịm, Bánh tẻ Làng Chờ, Rượu làng Vân trứ danh.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nThưởng thức những canh hát Quan họ mượt mà tại nhà chứa Quan họ cổ, nghe tiếng chuông chùa Bút Tháp thanh tịnh, chiêm bái mộc bản kinh Phật tại Chùa Vĩnh Nghiêm và hòa mình vào hào khí Lễ hội Khởi nghĩa Yên Thế.\n\n7.7. Kinh nghiệm tham quan thực tế\nKhi về dự Hội Lim hoặc Chùa Dâu, nên đến sớm để có chỗ đỗ xe thuận lợi. Vào mùa thu hoạch vải thiều, du khách nên liên hệ trước với các nhà vườn sinh thái tại Lục Ngạn để được trải nghiệm tự tay hái vải và thưởng thức tại vườn."
    },
    "tourism_types": [
      {
        "code": "HER",
        "name": "Di sản & Văn hóa",
        "icon": "🏛️",
        "priority": 1
      },
      {
        "code": "ECO",
        "name": "Khám phá & Sinh thái",
        "icon": "🌿",
        "priority": 1
      },
      {
        "code": "URB",
        "name": "Đô thị & Giải trí",
        "icon": "🏙️",
        "priority": 2
      }
    ]
  },
  {
    "id": 11,
    "name": "Quảng Ninh",
    "location": "Tỉnh Quảng Ninh, Việt Nam",
    "category": "Biển & Đảo",
    "description": "Quảng Ninh là tỉnh thuộc khu vực Đông Bắc Việt Nam, nổi tiếng với cảnh quan biển đảo, hệ thống núi rừng, các di tích lịch sử và những giá trị văn hóa đặc sắc. Đây là một trong những địa phương có tiềm năng du lịch đa dạng nhất miền Bắc, kết hợp giữa du lịch biển, nghỉ dưỡng, sinh thái, khám phá thiên nhiên và du lịch văn hóa tâm linh.\n\nĐiểm nổi bật nhất của Quảng Ninh là Vịnh Hạ Long – Di sản thiên nhiên thế giới được UNESCO công nhận, với hàng nghìn đảo đá vôi có hình dáng độc đáo, hệ thống hang động và cảnh quan biển đặc sắc. Bên cạnh đó, tỉnh còn sở hữu nhiều điểm đến nổi tiếng như Yên Tử, Bái Tử Long, Cô Tô, Quan Lạn, Minh Châu, Trà Cổ và Bình Liêu.\n\nKhông chỉ có thế mạnh về biển đảo, Quảng Ninh còn là vùng đất có lịch sử khai thác than lâu đời, văn hóa Phật giáo Trúc Lâm, văn hóa của các cộng đồng dân tộc thiểu số và hệ thống làng nghề truyền thống. Sự kết hợp giữa cảnh quan thiên nhiên và di sản văn hóa tạo nên sức hấp dẫn riêng của địa phương.\n\nQuảng Ninh phù hợp với các loại hình du lịch nghỉ dưỡng biển, tham quan di sản, du lịch tâm linh, du lịch cộng đồng, khám phá núi rừng và trải nghiệm ẩm thực hải sản.",
    "overview": "Quảng Ninh là tỉnh thuộc khu vực Đông Bắc Việt Nam, nổi tiếng với cảnh quan biển đảo, hệ thống núi rừng, các di tích lịch sử và những giá trị văn hóa đặc sắc. Đây là một trong những địa phương có tiềm năng du lịch đa dạng nhất miền Bắc, kết hợp giữa du lịch biển, nghỉ dưỡng, sinh thái, khám phá thiên nhiên và du lịch văn hóa tâm linh.\n\nĐiểm nổi bật nhất của Quảng Ninh là Vịnh Hạ Long – Di sản thiên nhiên thế giới được UNESCO công nhận, với hàng nghìn đảo đá vôi có hình dáng độc đáo, hệ thống hang động và cảnh quan biển đặc sắc. Bên cạnh đó, tỉnh còn sở hữu nhiều điểm đến nổi tiếng như Yên Tử, Bái Tử Long, Cô Tô, Quan Lạn, Minh Châu, Trà Cổ và Bình Liêu.\n\nKhông chỉ có thế mạnh về biển đảo, Quảng Ninh còn là vùng đất có lịch sử khai thác than lâu đời, văn hóa Phật giáo Trúc Lâm, văn hóa của các cộng đồng dân tộc thiểu số và hệ thống làng nghề truyền thống. Sự kết hợp giữa cảnh quan thiên nhiên và di sản văn hóa tạo nên sức hấp dẫn riêng của địa phương.\n\nQuảng Ninh phù hợp với các loại hình du lịch nghỉ dưỡng biển, tham quan di sản, du lịch tâm linh, du lịch cộng đồng, khám phá núi rừng và trải nghiệm ẩm thực hải sản.",
    "highlights": [
      "Quang Ninh, Vietnam",
      "Vịnh Hạ Long",
      "Hang Sửng Sốt",
      "Đảo Ti Tốp",
      "Quần thể danh thắng Yên Tử",
      "Vịnh Bái Tử Long",
      "Đảo Cô Tô",
      "Quan Lạn – Minh Châu",
      "Trà Cổ",
      "Bình Liêu",
      "Khu di tích đền Cửa Ông",
      "Hồ Yên Trung",
      "Bảo tàng Quảng Ninh"
    ],
    "cuisine": [
      {
        "name": "Chả mực Hạ Long",
        "desc": "Mực tươi được giã hoặc xay kết hợp gia vị rồi tạo hình, chiên vàng. Chả mực có độ dai, giòn và vị ngọt tự nhiên, thường ăn cùng xôi trắng hoặc bánh cuốn."
      },
      {
        "name": "Sá sùng",
        "desc": "Hải sản có giá trị cao, thường được chế biến bằng cách phơi khô, nướng hoặc xào. Sá sùng khô còn được sử dụng để tạo vị ngọt tự nhiên cho nước dùng."
      },
      {
        "name": "Bún cù kỳ",
        "desc": "Món bún sử dụng cù kỳ – một loại giáp xác biển có phần thịt chắc, kết hợp nước dùng và các loại rau ăn kèm."
      },
      {
        "name": "Ngán biển",
        "desc": "Có thể chế biến thành ngán hấp, ngán nướng, cháo ngán hoặc rượu ngán. Món ăn có hương vị đặc trưng của vùng biển Quảng Ninh."
      },
      {
        "name": "Gà Tiên Yên",
        "desc": "Gà được nuôi theo hình thức thả tự nhiên, có thịt săn chắc, da vàng và thường được chế biến bằng cách luộc hoặc hấp."
      },
      {
        "name": "Sam biển",
        "desc": "Có thể chế biến thành nhiều món như sam xào chua ngọt, sam nướng và gỏi sam. Đây là món ăn gắn với văn hóa ẩm thực ven biển."
      },
      {
        "name": "Cà sáy Tiên Yên",
        "desc": "Loại gia cầm lai vịt – ngan, nổi bật với thịt thơm, chắc, thường được luộc hoặc chế biến thành món quay."
      },
      {
        "name": "Phở xào Bình Liêu",
        "desc": "Món ăn sử dụng bánh phở kết hợp thịt và rau, thường được chế biến nóng tại chỗ."
      },
      {
        "name": "Rươi Đông Triều",
        "desc": "Đặc sản theo mùa, thường được dùng làm chả rươi hoặc các món rươi chế biến cùng gia vị truyền thống. Đặc sản và quà tặng: Mực một nắng Cô Tô. Ruốc tôm Quảng Yên. Tu hài Vân Đồn. Miến dong Bình Liêu. Chè Đường Hoa. Gạo nếp cái hoa vàng Đông Triều. Rượu mơ Yên Tử. Hải sản khô và các sản phẩm chế biến từ cá, mực, sá sùng. Các món ăn và đặc sản trên được tổng hợp từ thông tin quảng bá du lịch của địa phương. Du Lịch Quảng Ninh+2"
      }
    ],
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\nMùa hè từ tháng 5 đến tháng 8 là mùa cao điểm du lịch biển đảo, khám phá Vịnh Hạ Long, Cô Tô, Quan Lạn. Mùa xuân từ tháng 1 đến tháng 3 âm lịch lý tưởng cho hành hương Yên Tử, chùa Ba Vàng và đền Cửa Ông. Mùa thu từ tháng 9 đến tháng 11 rất đẹp để săn mây, ngắm cỏ lau Bình Liêu.\n\n7.2. Phương tiện di chuyển\nĐến Quảng Ninh: Cao tốc Hà Nội – Hải Phòng – Hạ Long – Vân Đồn – Móng Cái giúp thời gian di chuyển bằng ô tô từ Hà Nội xuống Hạ Long chỉ còn khoảng 1,5 đến 2 giờ. Sân bay quốc tế Vân Đồn đón các chuyến bay nội địa và quốc tế.\nDi chuyển tại địa phương: Taxi, xe buýt, xe điện nội khu và tàu cao tốc ra các đảo Cô Tô, Quan Lạn từ cảng Ao Tiên (Vân Đồn).\n\n7.3. Mạng và Internet\nHạ tầng viễn thông hoàn thiện với sóng di động phủ rộng trên đất liền và các tuyến đảo du lịch chính. Wi-Fi có sẵn tại khách sạn, du thuyền và nhà hàng.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Thanh toán chuyển khoản và thẻ ngân hàng phổ biến tại các trung tâm du lịch Hạ Long, Cẩm Phả, Móng Cái. Du khách nên chuẩn bị tiền mặt khi đi tàu ra các đảo xa hoặc mua hải sản trực tiếp tại chợ cá.\n\n7.5. Những món ăn và đặc sản nên thử\nChả mực giã tay Hạ Long, Sá sùng Quan Lạn, Cù kỳ hấp sả, Bún bề bề, Gà đồi Tiên Yên, Nem chua Quảng Yên, Bánh gật gù, Canh ngán nấu mồng tơi, Miến xào ngán.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nTrải nghiệm lễ hội Xuân Yên Tử thiêng liêng, Lễ hội Đền Cửa Ông, Hội Trà Cổ, Hội hoa sở Bình Liêu và các lễ hội cầu ngư rộn rã của ngư dân miền biển.\n\n7.7. Kinh nghiệm tham quan thực tế\nKhi đi tàu tham quan Vịnh Hạ Long hoặc tàu ra đảo, cần theo dõi dự báo thời tiết tránh các ngày biển động hoặc bão. Đặt trước vé du thuyền và dịch vụ lưu trú trong mùa cao điểm hè.",
    "lat": 20.9505,
    "lng": 107.0734,
    "image_url": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 1,4 triệu người",
    "area": "Khoảng 6.208 km²",
    "license_plate": "Mã 14",
    "phone_code": "0203",
    "postal_code": "200000",
    "banner_url": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=1600&q=85",
    "attractions": [
      {
        "name": "Quang Ninh, Vietnam",
        "address": "Quang Ninh, Vietnam, Tỉnh Quảng Ninh",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, đảo",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "What you should know before visiting – VinWonders Vãn cảnh chùa Đồng (Quảng Ninh) trên đỉnh non thiêng | travelnews | Thế giới Combo Explore the pristine natural beauty of Co To Island."
      },
      {
        "name": "Vịnh Hạ Long",
        "address": "Vịnh Hạ Long, Tỉnh Quảng Ninh",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, đảo",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Di sản thiên nhiên thế giới nổi bật với hàng nghìn đảo đá vôi, hang động và cảnh quan biển. Du khách có thể tham gia du thuyền, chèo kayak tại khu vực được phép, tham quan hang động và nghỉ dưỡng trên vịnh."
      },
      {
        "name": "Hang Sửng Sốt",
        "address": "Hang Sửng Sốt, Tỉnh Quảng Ninh",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, đảo",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Một trong những hang động nổi tiếng của Vịnh Hạ Long, có hệ thống nhũ đá và măng đá với nhiều hình dáng độc đáo."
      },
      {
        "name": "Đảo Ti Tốp",
        "address": "Đảo Ti Tốp, Tỉnh Quảng Ninh",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, đảo",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Nổi bật với bãi cát hình trăng lưỡi liềm và điểm ngắm toàn cảnh vịnh từ trên cao."
      },
      {
        "name": "Quần thể danh thắng Yên Tử",
        "address": "Quần thể danh thắng Yên Tử, Tỉnh Quảng Ninh",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, đảo",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Trung tâm Phật giáo Trúc Lâm, có nhiều chùa, am, tháp và cảnh quan núi rừng."
      },
      {
        "name": "Vịnh Bái Tử Long",
        "address": "Vịnh Bái Tử Long, Tỉnh Quảng Ninh",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, đảo",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Sở hữu cảnh quan biển đảo tương đối yên tĩnh, phù hợp với du lịch sinh thái, tham quan vịnh và nghỉ dưỡng."
      },
      {
        "name": "Đảo Cô Tô",
        "address": "Đảo Cô Tô, Tỉnh Quảng Ninh",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, đảo",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Nổi bật với các bãi biển trong xanh, cảnh quan đảo và không gian nghỉ dưỡng ven biển."
      },
      {
        "name": "Quan Lạn – Minh Châu",
        "address": "Quan Lạn – Minh Châu, Tỉnh Quảng Ninh",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, đảo",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Cụm đảo có bãi cát trắng, nước biển trong và các di tích gắn với lịch sử thương cảng Vân Đồn."
      },
      {
        "name": "Trà Cổ",
        "address": "Trà Cổ, Tỉnh Quảng Ninh",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, đảo",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Bãi biển nổi tiếng ở khu vực Móng Cái, có bãi cát dài, không gian biển rộng và đình Trà Cổ."
      },
      {
        "name": "Bình Liêu",
        "address": "Bình Liêu, Tỉnh Quảng Ninh",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, đảo",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Khu vực miền núi nổi bật với những dãy núi trùng điệp, ruộng bậc thang, thác nước và cung đường biên giới."
      },
      {
        "name": "Khu di tích đền Cửa Ông",
        "address": "Khu di tích đền Cửa Ông, Tỉnh Quảng Ninh",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, đảo",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Công trình tâm linh có giá trị lịch sử, gắn với nhân vật Trần Quốc Tảng và lịch sử bảo vệ vùng biển Đông Bắc."
      },
      {
        "name": "Hồ Yên Trung",
        "address": "Hồ Yên Trung, Tỉnh Quảng Ninh",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, đảo",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Không gian hồ nước và rừng thông phù hợp với hoạt động dã ngoại, nghỉ ngơi và chụp ảnh."
      },
      {
        "name": "Bảo tàng Quảng Ninh",
        "address": "Bảo tàng Quảng Ninh, Tỉnh Quảng Ninh",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, đảo",
        "image": "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=700&q=80",
        "desc": "Công trình kiến trúc hiện đại, trưng bày các tư liệu về lịch sử, văn hóa, tài nguyên thiên nhiên và ngành công nghiệp khai thác than."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Quảng Ninh từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Quảng Ninh.\",\"likes\":162,\"shares\":99},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Quảng Ninh\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Quảng Ninh.\",\"likes\":322,\"shares\":41}]",
    "region": "Bắc",
    "sections": {
      "lead": "Quảng Ninh là tỉnh thuộc khu vực Đông Bắc Việt Nam, nổi tiếng với cảnh quan biển đảo, hệ thống núi rừng, các di tích lịch sử và những giá trị văn hóa đặc sắc. Đây là một trong những địa phương có tiềm năng du lịch đa dạng nhất miền Bắc, kết hợp giữa du lịch biển, nghỉ dưỡng, sinh thái, khám phá thiên nhiên và du lịch văn hóa tâm linh.\n\nĐiểm nổi bật nhất của Quảng Ninh là Vịnh Hạ Long – Di sản thiên nhiên thế giới được UNESCO công nhận, với hàng nghìn đảo đá vôi có hình dáng độc đáo, hệ thống hang động và cảnh quan biển đặc sắc. Bên cạnh đó, tỉnh còn sở hữu nhiều điểm đến nổi tiếng như Yên Tử, Bái Tử Long, Cô Tô, Quan Lạn, Minh Châu, Trà Cổ và Bình Liêu.\n\nKhông chỉ có thế mạnh về biển đảo, Quảng Ninh còn là vùng đất có lịch sử khai thác than lâu đời, văn hóa Phật giáo Trúc Lâm, văn hóa của các cộng đồng dân tộc thiểu số và hệ thống làng nghề truyền thống. Sự kết hợp giữa cảnh quan thiên nhiên và di sản văn hóa tạo nên sức hấp dẫn riêng của địa phương.\n\nQuảng Ninh phù hợp với các loại hình du lịch nghỉ dưỡng biển, tham quan di sản, du lịch tâm linh, du lịch cộng đồng, khám phá núi rừng và trải nghiệm ẩm thực hải sản.",
      "geography": {
        "location": "Quảng Ninh nằm ở vùng Đông Bắc Việt Nam, có đường biên giới trên bộ và trên biển tiếp giáp Trung Quốc, phía nam giáp Hải Phòng, phía tây giáp Bắc Ninh và Lạng Sơn. Vị trí địa kinh tế chiến lược là cửa ngõ giao thương quốc tế quan trọng của vùng kinh tế trọng điểm Bắc Bộ.",
        "terrain": "Địa hình Quảng Ninh đa dạng, được phân chia thành các khu vực chính:\n\n• Khu vực miền núi: Tập trung ở Bình Liêu, Ba Chẽ, Tiên Yên với nhiều dãy núi cao, rừng tự nhiên nguyên sinh và thung lũng đẹp như tranh vẽ.\n\n• Khu vực đồi núi thấp: Phân bố ở Đông Triều, Uông Bí, gắn với di tích nhà Trần và các vùng trồng cây ăn quả.\n\n• Khu vực đồng bằng ven biển: Trải dài từ Quảng Yên, Đầm Hà đến Móng Cái.\n\n• Khu vực biển đảo: Vịnh Hạ Long, Bái Tử Long và hàng nghìn hòn đảo lớn nhỏ như Cô Tô, Quan Lạn, Minh Châu.",
        "rivers": "Hệ thống sông ngòi có đặc điểm ngắn và dốc, bắt nguồn từ vùng núi cao đổ ra vịnh Bắc Bộ như sông Ka Long, sông Tiên Yên, sông Ba Chẽ, sông Đá Bạc.\n\nVùng biển Quảng Ninh sở hữu hệ sinh thái kỳ vĩ với bãi triều, rừng ngập mặn, rạn san hô và các vũng vịnh kín gió.",
        "origin": "Tên gọi \"Quảng Ninh\" được Bác Hồ ghép từ hai vùng đất lịch sử vào năm 1963: \"Quảng Yên\" (vùng đất an định, thái bình rộng lớn) và \"Hải Ninh\" (miền bờ cõi giáp biển thanh bình, yên vui)."
      },
      "facts": {
        "population": "Khoảng 1,4 triệu người",
        "area": "Khoảng 6.208 km²",
        "terrain": "Núi cao, đồi thấp, đồng bằng duyên hải & biển đảo",
        "elevation": "0 - 1.507m (đỉnh Yên Tử)",
        "licensePlate": "Mã 14",
        "phoneCode": "0203",
        "postalCode": "200000"
      },
      "history": "Quảng Ninh là vùng đất có lịch sử lâu đời, gắn liền với quá trình hình thành và bảo vệ vùng Đông Bắc của quốc gia.\n\nTrong lịch sử, khu vực này từng là địa bàn sinh sống của nhiều cộng đồng cư dân ven biển, miền núi và các nhóm dân tộc thiểu số. Nhờ vị trí tiếp giáp biển và các tuyến giao thương quốc tế, vùng đất Quảng Ninh sớm hình thành hoạt động buôn bán, trao đổi hàng hóa và giao lưu văn hóa.\n\nMột dấu ấn lịch sử quan trọng là chiến thắng Bạch Đằng năm 1288, gắn với tài thao lược của Trần Hưng Đạo trong cuộc kháng chiến chống quân Nguyên – Mông. Khu vực Bạch Đằng và các di tích liên quan hiện là những địa điểm có giá trị lịch sử đặc biệt.\n\nQuảng Ninh còn gắn liền với sự phát triển của Phật giáo Trúc Lâm. Thế kỷ XIII, vua Trần Nhân Tông sau khi nhường ngôi đã lên núi Yên Tử tu hành và sáng lập Thiền phái Trúc Lâm. Từ đó, Yên Tử trở thành trung tâm Phật giáo quan trọng, có ảnh hưởng sâu rộng trong đời sống văn hóa và tâm linh Việt Nam.\n\nBên cạnh đó, lịch sử khai thác than tại Hòn Gai, Cẩm Phả và các vùng lân cận cũng góp phần hình thành bản sắc của một vùng đất công nghiệp mỏ. Di sản công nhân mỏ, những khu phố thợ và các công trình khai thác than là một phần quan trọng trong lịch sử phát triển hiện đại của tỉnh.",
      "culture": "Quảng Ninh là nơi hội tụ và giao thoa kỳ diệu giữa văn hóa biển đảo, văn hóa công nhân mỏ kiên cường và trung tâm Phật giáo Trúc Lâm Yên Tử thanh tịnh.\n\nCác cộng đồng dân tộc Kinh, Dao, Tày, Sán Dìu, Sán Chay cùng chung sống hòa thuận, gìn giữ kho tàng phong tục, tiếng nói, điệu hát soóng cọ, hát then đàn tính và các lễ hội miền biên viễn đặc sắc.",
      "craftVillages": [
        {
          "name": "Nghề làm miến dong Bình Liêu",
          "desc": "Sản xuất miến thủ công từ củ dong riềng đỏ tự nhiên, sợi miến trong suốt, dai giòn đậm vị vùng cao."
        },
        {
          "name": "Nghề chế biến hải sản truyền thống",
          "desc": "Nổi tiếng tại Hạ Long, Vân Đồn, Cô Tô và Quảng Yên với sá sùng sấy khô, mực một nắng, chả mực giã tay và ruốc hàu."
        },
        {
          "name": "Nghề đóng tàu gỗ và ngư cụ ven biển",
          "desc": "Kỹ nghệ đóng thuyền nan, thuyền gỗ truyền thống gắn liền với đời sống bám biển lâu đời của cư dân duyên hải."
        }
      ],
      "weather": "Quảng Ninh có khí hậu nhiệt đới gió mùa, chịu ảnh hưởng của biển và địa hình miền núi. Thời tiết giữa vùng biển đảo và vùng núi có sự khác biệt rõ rệt.\n\nMùa xuân (tháng 2–4): Thời tiết tương đối mát, đôi khi có mưa phùn và sương mù. Đây là thời điểm thích hợp để tham quan Yên Tử, các di tích lịch sử và tham gia lễ hội đầu năm.\n\nMùa hè (tháng 5–8): Nhiệt độ cao, thời tiết thuận lợi cho các hoạt động nghỉ dưỡng biển, tham quan vịnh và vui chơi trên đảo. Tuy nhiên, đây cũng là mùa có nguy cơ mưa bão, cần theo dõi thông báo hoạt động tàu thuyền.\n\nMùa thu (tháng 9–11): Thời tiết thường dịu hơn, thích hợp cho du lịch khám phá vịnh, tham quan các khu sinh thái và trải nghiệm vùng núi Bình Liêu.\n\nMùa đông (tháng 12–1): Vùng núi có thể lạnh và xuất hiện sương mù, trong khi khu vực ven biển chịu ảnh hưởng của gió mùa Đông Bắc. Đây là thời điểm phù hợp để thưởng thức hải sản, khám phá văn hóa và tham quan di tích.",
      "cuisine": [
        {
          "name": "Chả mực Hạ Long",
          "desc": "Mực tươi được giã hoặc xay kết hợp gia vị rồi tạo hình, chiên vàng. Chả mực có độ dai, giòn và vị ngọt tự nhiên, thường ăn cùng xôi trắng hoặc bánh cuốn."
        },
        {
          "name": "Sá sùng",
          "desc": "Hải sản có giá trị cao, thường được chế biến bằng cách phơi khô, nướng hoặc xào. Sá sùng khô còn được sử dụng để tạo vị ngọt tự nhiên cho nước dùng."
        },
        {
          "name": "Bún cù kỳ",
          "desc": "Món bún sử dụng cù kỳ – một loại giáp xác biển có phần thịt chắc, kết hợp nước dùng và các loại rau ăn kèm."
        },
        {
          "name": "Ngán biển",
          "desc": "Có thể chế biến thành ngán hấp, ngán nướng, cháo ngán hoặc rượu ngán. Món ăn có hương vị đặc trưng của vùng biển Quảng Ninh."
        },
        {
          "name": "Gà Tiên Yên",
          "desc": "Gà được nuôi theo hình thức thả tự nhiên, có thịt săn chắc, da vàng và thường được chế biến bằng cách luộc hoặc hấp."
        },
        {
          "name": "Sam biển",
          "desc": "Có thể chế biến thành nhiều món như sam xào chua ngọt, sam nướng và gỏi sam. Đây là món ăn gắn với văn hóa ẩm thực ven biển."
        },
        {
          "name": "Cà sáy Tiên Yên",
          "desc": "Loại gia cầm lai vịt – ngan, nổi bật với thịt thơm, chắc, thường được luộc hoặc chế biến thành món quay."
        },
        {
          "name": "Phở xào Bình Liêu",
          "desc": "Món ăn sử dụng bánh phở kết hợp thịt và rau, thường được chế biến nóng tại chỗ."
        },
        {
          "name": "Rươi Đông Triều",
          "desc": "Đặc sản theo mùa, thường được dùng làm chả rươi hoặc các món rươi chế biến cùng gia vị truyền thống. Đặc sản và quà tặng: Mực một nắng Cô Tô. Ruốc tôm Quảng Yên. Tu hài Vân Đồn. Miến dong Bình Liêu. Chè Đường Hoa. Gạo nếp cái hoa vàng Đông Triều. Rượu mơ Yên Tử. Hải sản khô và các sản phẩm chế biến từ cá, mực, sá sùng. Các món ăn và đặc sản trên được tổng hợp từ thông tin quảng bá du lịch của địa phương. Du Lịch Quảng Ninh+2"
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội truyền thống Bạch Đằng",
          "desc": "Khẳng định giá trị vĩ đại trong lịch sử của dân tộc",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Yên Tử",
          "desc": "Diễn ra vào mùa xuân, gắn với hành trình hành hương về đất Phật Trúc Lâm. Du khách có thể tham quan chùa, am, tháp và các công trình tôn giáo nằm trên sườn núi.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Cửa Ông",
          "desc": "Tưởng nhớ Hưng Nhượng Đại Vương Trần Quốc Tảng, gắn với lịch sử bảo vệ vùng biển Đông Bắc.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Bạch Đằng",
          "desc": "Gắn với các chiến thắng trên sông Bạch Đằng, đặc biệt là chiến thắng năm 1288 của quân dân nhà Trần.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Carnaval Hạ Long",
          "desc": "Sự kiện văn hóa – du lịch nổi bật, thường có các chương trình nghệ thuật, diễu hành, biểu diễn đường phố và hoạt động quảng bá du lịch.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đình Trà Cổ",
          "desc": "Gắn với đời sống văn hóa của cư dân vùng biển Móng Cái, nổi bật với các nghi lễ truyền thống và hoạt động cộng đồng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Soóng Cọ",
          "desc": "Gắn với cộng đồng người Sán Chỉ ở Bình Liêu, là dịp giao lưu văn nghệ, hát đối và giới thiệu văn hóa dân tộc.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\nMùa hè từ tháng 5 đến tháng 8 là mùa cao điểm du lịch biển đảo, khám phá Vịnh Hạ Long, Cô Tô, Quan Lạn. Mùa xuân từ tháng 1 đến tháng 3 âm lịch lý tưởng cho hành hương Yên Tử, chùa Ba Vàng và đền Cửa Ông. Mùa thu từ tháng 9 đến tháng 11 rất đẹp để săn mây, ngắm cỏ lau Bình Liêu.\n\n7.2. Phương tiện di chuyển\nĐến Quảng Ninh: Cao tốc Hà Nội – Hải Phòng – Hạ Long – Vân Đồn – Móng Cái giúp thời gian di chuyển bằng ô tô từ Hà Nội xuống Hạ Long chỉ còn khoảng 1,5 đến 2 giờ. Sân bay quốc tế Vân Đồn đón các chuyến bay nội địa và quốc tế.\nDi chuyển tại địa phương: Taxi, xe buýt, xe điện nội khu và tàu cao tốc ra các đảo Cô Tô, Quan Lạn từ cảng Ao Tiên (Vân Đồn).\n\n7.3. Mạng và Internet\nHạ tầng viễn thông hoàn thiện với sóng di động phủ rộng trên đất liền và các tuyến đảo du lịch chính. Wi-Fi có sẵn tại khách sạn, du thuyền và nhà hàng.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Thanh toán chuyển khoản và thẻ ngân hàng phổ biến tại các trung tâm du lịch Hạ Long, Cẩm Phả, Móng Cái. Du khách nên chuẩn bị tiền mặt khi đi tàu ra các đảo xa hoặc mua hải sản trực tiếp tại chợ cá.\n\n7.5. Những món ăn và đặc sản nên thử\nChả mực giã tay Hạ Long, Sá sùng Quan Lạn, Cù kỳ hấp sả, Bún bề bề, Gà đồi Tiên Yên, Nem chua Quảng Yên, Bánh gật gù, Canh ngán nấu mồng tơi, Miến xào ngán.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nTrải nghiệm lễ hội Xuân Yên Tử thiêng liêng, Lễ hội Đền Cửa Ông, Hội Trà Cổ, Hội hoa sở Bình Liêu và các lễ hội cầu ngư rộn rã của ngư dân miền biển.\n\n7.7. Kinh nghiệm tham quan thực tế\nKhi đi tàu tham quan Vịnh Hạ Long hoặc tàu ra đảo, cần theo dõi dự báo thời tiết tránh các ngày biển động hoặc bão. Đặt trước vé du thuyền và dịch vụ lưu trú trong mùa cao điểm hè."
    },
    "tourism_types": [
      {
        "code": "SEA",
        "name": "Biển & Hải đảo",
        "icon": "🏖️",
        "priority": 1
      },
      {
        "code": "HER",
        "name": "Di sản & Văn hóa",
        "icon": "🏛️",
        "priority": 1
      },
      {
        "code": "ECO",
        "name": "Khám phá & Sinh thái",
        "icon": "🌿",
        "priority": 2
      }
    ]
  },
  {
    "id": 12,
    "name": "Hải Phòng",
    "location": "Thành phố Hải Phòng, Việt Nam",
    "category": "Biển & Đảo",
    "description": "Hải Phòng là thành phố trực thuộc Trung ương, nằm ở khu vực duyên hải phía Đông của vùng Đồng bằng sông Hồng. Sau đợt sắp xếp đơn vị hành chính cấp tỉnh năm 2025, thành phố Hải Phòng mới được hình thành từ toàn bộ diện tích tự nhiên và quy mô dân số của thành phố Hải Phòng cũ và tỉnh Hải Dương cũ.\n\nKhông gian địa lý mới giúp Hải Phòng sở hữu hệ thống tài nguyên du lịch phong phú hơn, kết hợp giữa biển đảo, đô thị cảng, di sản văn hóa, làng nghề và các vùng nông thôn truyền thống.\n\nKhu vực Hải Phòng cũ nổi bật với Cát Bà, Vịnh Lan Hạ, Đồ Sơn, đảo Bạch Long Vĩ và hệ thống di tích lịch sử ven biển. Trong khi đó, khu vực Hải Dương cũ bổ sung những giá trị di sản nổi bật như Côn Sơn – Kiếp Bạc, Văn miếu Mao Điền, đảo Cò Chi Lăng Nam, làng gốm Chu Đậu và nhiều làng nghề truyền thống.\n\nSự kết hợp này tạo điều kiện phát triển nhiều loại hình du lịch: du lịch biển, sinh thái, nghỉ dưỡng, khám phá di sản, du lịch tâm linh, trải nghiệm làng nghề và du lịch ẩm thực.",
    "overview": "Hải Phòng là thành phố trực thuộc Trung ương, nằm ở khu vực duyên hải phía Đông của vùng Đồng bằng sông Hồng. Sau đợt sắp xếp đơn vị hành chính cấp tỉnh năm 2025, thành phố Hải Phòng mới được hình thành từ toàn bộ diện tích tự nhiên và quy mô dân số của thành phố Hải Phòng cũ và tỉnh Hải Dương cũ.\n\nKhông gian địa lý mới giúp Hải Phòng sở hữu hệ thống tài nguyên du lịch phong phú hơn, kết hợp giữa biển đảo, đô thị cảng, di sản văn hóa, làng nghề và các vùng nông thôn truyền thống.\n\nKhu vực Hải Phòng cũ nổi bật với Cát Bà, Vịnh Lan Hạ, Đồ Sơn, đảo Bạch Long Vĩ và hệ thống di tích lịch sử ven biển. Trong khi đó, khu vực Hải Dương cũ bổ sung những giá trị di sản nổi bật như Côn Sơn – Kiếp Bạc, Văn miếu Mao Điền, đảo Cò Chi Lăng Nam, làng gốm Chu Đậu và nhiều làng nghề truyền thống.\n\nSự kết hợp này tạo điều kiện phát triển nhiều loại hình du lịch: du lịch biển, sinh thái, nghỉ dưỡng, khám phá di sản, du lịch tâm linh, trải nghiệm làng nghề và du lịch ẩm thực.",
    "highlights": [
      "Quần đảo Cát Bà",
      "Vịnh Lan Hạ",
      "Vườn quốc gia Cát Bà",
      "Bãi biển Đồ Sơn",
      "Đảo Bạch Long Vĩ",
      "Khu di tích Côn Sơn",
      "Đền Kiếp Bạc",
      "Văn miếu Mao Điền",
      "Đảo Cò Chi Lăng Nam",
      "Làng gốm Chu Đậu",
      "Đền Tranh",
      "Khu di tích Trạng Trình Nguyễn Bỉnh Khiêm"
    ],
    "cuisine": [
      {
        "name": "Bánh đa cua Hải Phòng",
        "desc": "Món ăn nổi tiếng với sợi bánh đa đỏ, nước dùng nấu từ cua đồng, kết hợp rau muống, chả lá lốt, tôm, bề bề hoặc các nguyên liệu khác. Nước dùng có vị ngọt tự nhiên, đậm đà."
      },
      {
        "name": "Nem cua bể",
        "desc": "Nem có hình vuông, phần nhân gồm thịt cua, tôm, thịt lợn, miến và rau củ. Sau khi cuốn, nem được chiên vàng giòn và ăn kèm rau sống, nước chấm."
      },
      {
        "name": "Bánh mì cay",
        "desc": "Loại bánh mì nhỏ, vỏ giòn, bên trong thường có pate, ăn kèm tương ớt đặc trưng."
      },
      {
        "name": "Bún cá Hải Phòng",
        "desc": "Nước dùng thường có vị chua thanh, kết hợp cá chiên, rau cần hoặc dọc mùng và các loại rau thơm."
      },
      {
        "name": "Bánh cuốn chả",
        "desc": "Bánh cuốn mềm, ăn cùng chả và nước chấm, là món ăn phổ biến tại khu vực thành phố và các vùng dân cư."
      },
      {
        "name": "Bánh đa cá rô",
        "desc": "Món ăn mang hương vị đồng quê, sử dụng cá rô đồng kết hợp rau cải, bánh đa và nước dùng."
      },
      {
        "name": "Bún chả rươi",
        "desc": "Món ăn theo mùa, sử dụng rươi làm nguyên liệu kết hợp thịt, trứng và các loại gia vị."
      },
      {
        "name": "Tu hài nướng",
        "desc": "Hải sản đặc trưng của khu vực Cát Bà, thường được nướng cùng mỡ hành hoặc gia vị."
      },
      {
        "name": "Sam biển",
        "desc": "Một loại hải sản đặc trưng vùng ven biển, được chế biến thành nhiều món ăn truyền thống. Đặc sản và quà tặng:"
      },
      {
        "name": "Bánh đậu xanh Hải Dương",
        "desc": "Được làm từ đậu xanh nghiền mịn, đường và mỡ, có kết cấu mềm, tan trong miệng, thường dùng cùng trà."
      },
      {
        "name": "Bánh gai Ninh Giang",
        "desc": "Có lớp vỏ màu đen từ lá gai, nhân đậu xanh, dừa và mỡ, gói bằng lá chuối khô."
      },
      {
        "name": "Bánh lòng Kinh Môn",
        "desc": "Món bánh truyền thống làm từ gạo nếp, lạc, vừng, gừng và các nguyên liệu tạo độ dẻo, thơm."
      },
      {
        "name": "Bánh chả",
        "desc": "Loại bánh truyền thống thường xuất hiện trong các dịp lễ, Tết."
      },
      {
        "name": "Nước mắm Cát Hải",
        "desc": "Sản phẩm chế biến từ cá biển, có hương vị đậm đà và truyền thống sản xuất lâu đời."
      },
      {
        "name": "Mực khô Cát Bà",
        "desc": "Hải sản được làm sạch, phơi khô, thích hợp mua làm quà."
      },
      {
        "name": "Rươi Tứ Kỳ",
        "desc": "Đặc sản theo mùa của khu vực Hải Dương cũ, thường được chế biến thành chả rươi hoặc các món ăn truyền thống."
      }
    ],
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\nMùa hè từ tháng 5 đến tháng 8 lý tưởng để khám phá đảo Cát Bà, vịnh Lan Hạ và bãi biển Đồ Sơn. Mùa thu từ tháng 9 đến tháng 11 thích hợp cho tour \"Food Tour Hải Phòng\" và vãn cảnh thanh bình Côn Sơn – Kiếp Bạc. Mùa xuân từ tháng Giêng đến tháng 3 âm lịch thích hợp trẩy hội truyền thống Đền Kiếp Bạc, Chùa Côn Sơn, Văn Miếu Mao Điền.\n\n7.2. Phương tiện di chuyển\nĐến Hải Phòng: Đường cao tốc Hà Nội – Hải Phòng chỉ mất 1 đến 1,5 giờ lái xe; tuyến tàu hỏa Hà Nội – Hải Phòng mang đến trải nghiệm ngắm cảnh thú vị; Sân bay quốc tế Cát Bi kết nối nhiều đường bay trong và ngoài nước.\nĐi Cát Bà: Di chuyển qua cầu vượt biển Tân Vũ – Lạch Huyện, đi phà Đồng Bài hoặc cáp treo Sun World Cát Bà.\nDi chuyển giữa hai vùng: Hệ thống quốc lộ 5, quốc lộ 37 và cao tốc kết nối thông suốt giữa trung tâm đô thị cảng và vùng di sản Chí Linh, Côn Sơn – Kiếp Bạc.\n\n7.3. Mạng và Internet\nHạ tầng mạng cáp quang và 4G/5G phát triển đồng bộ, phủ sóng thông suốt khắp nội thành, các huyện đồng bằng và quần đảo Cát Bà.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Thanh toán điện tử, mã QR và thẻ ngân hàng phổ biến tại các quán ăn, khách sạn và điểm tham quan. Nên mang theo một ít tiền mặt khi trải nghiệm ẩm thực vỉa hè hoặc đi đò tham quan di tích.\n\n7.5. Những món ăn và đặc sản nên thử\nBánh đa cua Hải Phòng, Nem cua bể giòn rụm, Bánh mì que cay, Bún cá cay, Chả rươi Tứ Kỳ béo ngậy, Bánh đậu xanh rồng vàng, Bánh gai Ninh Giang dẻo thơm, Bánh lòng Kinh Môn, Nước mắm Cát Hải truyền thống, Mực khô Cát Bà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí sôi động của Lễ hội chọi trâu Đồ Sơn, sự trang nghiêm của Lễ hội truyền thống Côn Sơn – Kiếp Bạc, Lễ hội Nữ tướng Lê Chân và thưởng thức nghệ thuật hát đúm, múa rối nước Hồng Phong.\n\n7.7. Kinh nghiệm tham quan thực tế\nKhi tham quan Cát Bà, nên đặt trước vé tàu/cáp treo và phòng nghỉ để tránh ùn tắc vào dịp cuối tuần. Với food tour nội đô, hãy thuê một chiếc xe máy nhỏ gọn để dễ dàng luồn lách qua các con phố ẩm thực nổi tiếng.",
    "lat": 20.8449,
    "lng": 106.6881,
    "image_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "4.664.124 người",
    "area": "Khoảng 3.194,72 km²",
    "license_plate": "Nhóm mã 15, 16, 34",
    "phone_code": "0225, 0220",
    "postal_code": "180000",
    "banner_url": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=1600&q=85",
    "attractions": [
      {
        "name": "Quần đảo Cát Bà",
        "address": "Quần đảo Cát Bà, Thành phố Hải Phòng",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, di tích",
        "image": "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=700&q=80",
        "desc": "Điểm đến nổi bật với hệ sinh thái biển đảo, rừng quốc gia, núi đá vôi và nhiều bãi biển. Du khách có thể tham quan vịnh, khám phá rừng và trải nghiệm du lịch sinh thái."
      },
      {
        "name": "Vịnh Lan Hạ",
        "address": "Vịnh Lan Hạ, Thành phố Hải Phòng",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, di tích",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Nằm trong khu vực quần đảo Cát Bà, nổi bật với nhiều đảo đá vôi, bãi cát nhỏ và cảnh quan biển đẹp."
      },
      {
        "name": "Vườn quốc gia Cát Bà",
        "address": "Vườn quốc gia Cát Bà, Thành phố Hải Phòng",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, di tích",
        "image": "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=700&q=80",
        "desc": "Khu bảo tồn thiên nhiên có hệ sinh thái rừng và biển đa dạng, là nơi sinh sống của nhiều loài động thực vật quý hiếm."
      },
      {
        "name": "Bãi biển Đồ Sơn",
        "address": "Bãi biển Đồ Sơn, Thành phố Hải Phòng",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, di tích",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Khu nghỉ dưỡng biển lâu đời, có bãi tắm, khu vui chơi, khách sạn và các dịch vụ du lịch."
      },
      {
        "name": "Đảo Bạch Long Vĩ",
        "address": "Đảo Bạch Long Vĩ, Thành phố Hải Phòng",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, di tích",
        "image": "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=700&q=80",
        "desc": "Hòn đảo xa bờ có vị trí quan trọng về kinh tế, quốc phòng và nghề khai thác thủy sản."
      },
      {
        "name": "Khu di tích Côn Sơn",
        "address": "Khu di tích Côn Sơn, Thành phố Hải Phòng",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, di tích",
        "image": "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=700&q=80",
        "desc": "Gắn với Thiền phái Trúc Lâm và cuộc đời danh nhân Nguyễn Trãi, nổi bật với chùa Côn Sơn, suối Côn Sơn và núi Kỳ Lân."
      },
      {
        "name": "Đền Kiếp Bạc",
        "address": "Đền Kiếp Bạc, Thành phố Hải Phòng",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, di tích",
        "image": "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=700&q=80",
        "desc": "Di tích thờ Hưng Đạo Đại Vương Trần Quốc Tuấn, có giá trị lịch sử và tâm linh đặc biệt."
      },
      {
        "name": "Văn miếu Mao Điền",
        "address": "Văn miếu Mao Điền, Thành phố Hải Phòng",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, di tích",
        "image": "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=700&q=80",
        "desc": "Di tích văn hóa – giáo dục nổi tiếng, gắn với truyền thống hiếu học của vùng Hải Dương."
      },
      {
        "name": "Đảo Cò Chi Lăng Nam",
        "address": "Đảo Cò Chi Lăng Nam, Thành phố Hải Phòng",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, di tích",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Khu sinh thái tự nhiên nổi tiếng với quần thể cò và vạc sinh sống, thích hợp cho hoạt động quan sát chim và tìm hiểu hệ sinh thái."
      },
      {
        "name": "Làng gốm Chu Đậu",
        "address": "Làng gốm Chu Đậu, Thành phố Hải Phòng",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, di tích",
        "image": "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=700&q=80",
        "desc": "Điểm đến dành cho du khách yêu thích nghệ thuật thủ công, tìm hiểu lịch sử gốm cổ và trải nghiệm quy trình sản xuất."
      },
      {
        "name": "Đền Tranh",
        "address": "Đền Tranh, Thành phố Hải Phòng",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, di tích",
        "image": "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=700&q=80",
        "desc": "Di tích tín ngưỡng nổi tiếng, gắn với văn hóa thờ thủy thần của cư dân đồng bằng."
      },
      {
        "name": "Khu di tích Trạng Trình Nguyễn Bỉnh Khiêm",
        "address": "Khu di tích Trạng Trình Nguyễn Bỉnh Khiêm, Thành phố Hải Phòng",
        "price": "Theo quy định ban quản lý / Vé tham quan vịnh, di tích",
        "image": "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=700&q=80",
        "desc": "Gắn với cuộc đời và sự nghiệp của danh nhân Nguyễn Bỉnh Khiêm, nằm tại khu vực Vĩnh Bảo cũ. Các điểm đến, làng nghề và đặc sản của cả hai địa phương cũ được kết hợp trong hồ sơ Hải Phòng mới. mùa Thu năm 2026+3"
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Thành phố Hải Phòng từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Hải Phòng.\",\"likes\":154,\"shares\":67},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Hải Phòng\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Thành phố Hải Phòng.\",\"likes\":103,\"shares\":36}]",
    "region": "Bắc",
    "sections": {
      "lead": "Hải Phòng là thành phố trực thuộc Trung ương, nằm ở khu vực duyên hải phía Đông của vùng Đồng bằng sông Hồng. Sau đợt sắp xếp đơn vị hành chính cấp tỉnh năm 2025, thành phố Hải Phòng mới được hình thành từ toàn bộ diện tích tự nhiên và quy mô dân số của thành phố Hải Phòng cũ và tỉnh Hải Dương cũ.\n\nKhông gian địa lý mới giúp Hải Phòng sở hữu hệ thống tài nguyên du lịch phong phú hơn, kết hợp giữa biển đảo, đô thị cảng, di sản văn hóa, làng nghề và các vùng nông thôn truyền thống.\n\nKhu vực Hải Phòng cũ nổi bật với Cát Bà, Vịnh Lan Hạ, Đồ Sơn, đảo Bạch Long Vĩ và hệ thống di tích lịch sử ven biển. Trong khi đó, khu vực Hải Dương cũ bổ sung những giá trị di sản nổi bật như Côn Sơn – Kiếp Bạc, Văn miếu Mao Điền, đảo Cò Chi Lăng Nam, làng gốm Chu Đậu và nhiều làng nghề truyền thống.\n\nSự kết hợp này tạo điều kiện phát triển nhiều loại hình du lịch: du lịch biển, sinh thái, nghỉ dưỡng, khám phá di sản, du lịch tâm linh, trải nghiệm làng nghề và du lịch ẩm thực.",
      "geography": {
        "location": "Hải Phòng nằm ở phía Đông vùng đồng bằng sông Hồng, tiếp giáp vịnh Bắc Bộ ở phía Đông, giáp Quảng Ninh ở phía Bắc, giáp Bắc Ninh ở phía Tây Bắc và giáp Hưng Yên ở phía Tây và Nam. Thành phố có vị trí đầu mối giao thương hàng hải và cửa ngõ ra biển quốc tế của toàn miền Bắc.",
        "terrain": "Địa hình Hải Phòng mang tính chất tổng hợp đặc sắc giữa đồng bằng châu thổ phì nhiêu, vùng đồi núi thấp chuyển tiếp và hệ sinh thái vịnh đảo đá vôi kỳ vĩ:\n\n• Khu vực đồng bằng phù sa: Trải rộng qua các huyện nội địa và duyên hải, tạo điều kiện thuận lợi cho sản xuất lúa nước và nuôi trồng thủy sản.\n\n• Khu vực đồi núi đá vôi ven biển: Nổi bật tại quần đảo Cát Bà và bán đảo Đồ Sơn.\n\n• Vùng đồi núi thấp: Phân bố tại khu vực Chí Linh, Kinh Môn với rừng thông, đồi chè và di tích lịch sử.",
        "rivers": "Hệ thống sông ngòi dày đặc với các cửa sông lớn đổ ra biển gồm sông Bạch Đằng, sông Cấm, sông Lạch Tray, sông Văn Úc, sông Thái Bình và sông Kinh Thầy.\n\nHệ sinh thái biển đảo phong phú bậc nhất với Vườn quốc gia Cát Bà, Vịnh Lan Hạ và Khu dự trữ sinh quyển thế giới quần đảo Cát Bà.",
        "origin": "Tên gọi \"Hải Phòng\" bắt nguồn từ đồn binh \"Hải Tần Phòng Thủ\" do nữ tướng Lê Chân lập thời Hai Bà Trưng, sau đó triều đình nhà Nguyễn lập nha Hải Phòng đảm nhận tuần tra bảo vệ an ninh cửa biển miền duyên hải."
      },
      "facts": {
        "population": "4.664.124 người",
        "area": "Khoảng 3.194,72 km²",
        "terrain": "Đồng bằng phù sa, đồi núi thấp & quần đảo đá vôi",
        "elevation": "0 - 331m (đỉnh Cao Vọng Cát Bà)",
        "licensePlate": "Nhóm mã 15, 16, 34",
        "phoneCode": "0225, 0220",
        "postalCode": "180000"
      },
      "history": "Hải Phòng là vùng đất có truyền thống lịch sử lâu đời, gắn với quá trình khai phá vùng cửa biển, giao thương và bảo vệ lãnh thổ.\n\nKhu vực Hải Phòng cũ có lịch sử phát triển gắn với các cửa sông, thương cảng và hoạt động giao thương ven biển. Trong thời kỳ Pháp thuộc, Hải Phòng được xây dựng thành một cảng biển lớn, có vai trò quan trọng trong hoạt động vận tải và thương mại ở Đông Dương.\n\nTrong khi đó, vùng Hải Dương cũ là vùng đất có bề dày lịch sử văn hóa, gắn với nhiều nhân vật và sự kiện tiêu biểu. Đây là quê hương của nhiều danh nhân, trong đó có Nguyễn Trãi, Trần Hưng Đạo có mối liên hệ sâu sắc với hệ thống di tích Côn Sơn – Kiếp Bạc.\n\nCôn Sơn – Kiếp Bạc là không gian di sản quan trọng, gắn với Thiền phái Trúc Lâm, cuộc đời Nguyễn Trãi và những chiến công chống ngoại xâm của nhà Trần.\n\nSau khi hợp nhất năm 2025, Hải Phòng có điều kiện kết nối các di sản biển đảo và đô thị cảng với hệ thống di sản văn hóa, lịch sử của vùng Hải Dương cũ.",
      "culture": "Văn hóa Hải Phòng mới là sự hòa quyện tuyệt vời giữa khí chất hào sảng, phóng khoáng, cởi mở của cư dân đất Cảng với chiều sâu văn hiến Nho học, đất học ngàn năm của Xứ Đông.\n\nThành phố sở hữu kho tàng văn hóa dân gian phong phú với nghệ thuật hát chèo, ca trù, múa rối nước Hồng Phong, hát đúm Thủy Nguyên và những hội làng truyền thống lưu truyền qua nhiều thế kỷ.",
      "craftVillages": [
        {
          "name": "Làng gốm Chu Đậu",
          "desc": "Dòng gốm cổ trứ danh thế kỷ XIV–XVII với kỹ nghệ men tro trấu tự nhiên và nét vẽ phóng bút chim hoa tinh tế."
        },
        {
          "name": "Làng mộc Đông Giao",
          "desc": "Làng nghề chạm khắc đồ gỗ mỹ nghệ truyền thống, tạo tác tượng Phật, hoành phi câu đối và nội thất cung đình."
        },
        {
          "name": "Làng vàng bạc Châu Khê",
          "desc": "Làng nghề kim hoàn lâu đời bậc nhất miền Bắc, tinh hoa chế tác trang sức vàng bạc thủ công."
        },
        {
          "name": "Làng mộc bản Thanh Liễu",
          "desc": "Gìn giữ kỹ thuật khắc ván in chữ Hán Nôm cổ truyền phục vụ in ấn kinh điển và tài liệu lịch sử."
        },
        {
          "name": "Làng thêu ren Xuân Nẻo",
          "desc": "Làng nghề thêu tay truyền thống với những mũi chỉ tinh xảo trên áo dài, tranh thêu và hàng xuất khẩu."
        },
        {
          "name": "Làng rối nước Hồng Phong",
          "desc": "Bảo tồn nghệ thuật múa rối nước dân gian độc đáo của đồng bằng Bắc Bộ bên thủy đình cổ kính."
        }
      ],
      "weather": "Hải Phòng có khí hậu nhiệt đới gió mùa, chịu ảnh hưởng của biển và đặc trưng đồng bằng Bắc Bộ.\n\nMùa xuân (tháng 2–4): Thời tiết ẩm, đôi khi có mưa phùn. Phù hợp tham quan di tích, chùa chiền và tham gia các lễ hội đầu năm.\n\nMùa hè (tháng 5–8): Nắng nóng, thuận lợi cho du lịch biển tại Cát Bà, Đồ Sơn và Vịnh Lan Hạ. Tuy nhiên, đây là mùa mưa bão, cần theo dõi thông báo tàu thuyền.\n\nMùa thu (tháng 9–11): Thời tiết thường dễ chịu, thích hợp tham quan di sản, trải nghiệm làng nghề và khám phá đô thị.\n\nMùa đông (tháng 12–1): Thời tiết lạnh và có gió mùa Đông Bắc. Phù hợp với các chuyến du lịch văn hóa, tâm linh và thưởng thức ẩm thực.",
      "cuisine": [
        {
          "name": "Bánh đa cua Hải Phòng",
          "desc": "Món ăn nổi tiếng với sợi bánh đa đỏ, nước dùng nấu từ cua đồng, kết hợp rau muống, chả lá lốt, tôm, bề bề hoặc các nguyên liệu khác. Nước dùng có vị ngọt tự nhiên, đậm đà."
        },
        {
          "name": "Nem cua bể",
          "desc": "Nem có hình vuông, phần nhân gồm thịt cua, tôm, thịt lợn, miến và rau củ. Sau khi cuốn, nem được chiên vàng giòn và ăn kèm rau sống, nước chấm."
        },
        {
          "name": "Bánh mì cay",
          "desc": "Loại bánh mì nhỏ, vỏ giòn, bên trong thường có pate, ăn kèm tương ớt đặc trưng."
        },
        {
          "name": "Bún cá Hải Phòng",
          "desc": "Nước dùng thường có vị chua thanh, kết hợp cá chiên, rau cần hoặc dọc mùng và các loại rau thơm."
        },
        {
          "name": "Bánh cuốn chả",
          "desc": "Bánh cuốn mềm, ăn cùng chả và nước chấm, là món ăn phổ biến tại khu vực thành phố và các vùng dân cư."
        },
        {
          "name": "Bánh đa cá rô",
          "desc": "Món ăn mang hương vị đồng quê, sử dụng cá rô đồng kết hợp rau cải, bánh đa và nước dùng."
        },
        {
          "name": "Bún chả rươi",
          "desc": "Món ăn theo mùa, sử dụng rươi làm nguyên liệu kết hợp thịt, trứng và các loại gia vị."
        },
        {
          "name": "Tu hài nướng",
          "desc": "Hải sản đặc trưng của khu vực Cát Bà, thường được nướng cùng mỡ hành hoặc gia vị."
        },
        {
          "name": "Sam biển",
          "desc": "Một loại hải sản đặc trưng vùng ven biển, được chế biến thành nhiều món ăn truyền thống. Đặc sản và quà tặng:"
        },
        {
          "name": "Bánh đậu xanh Hải Dương",
          "desc": "Được làm từ đậu xanh nghiền mịn, đường và mỡ, có kết cấu mềm, tan trong miệng, thường dùng cùng trà."
        },
        {
          "name": "Bánh gai Ninh Giang",
          "desc": "Có lớp vỏ màu đen từ lá gai, nhân đậu xanh, dừa và mỡ, gói bằng lá chuối khô."
        },
        {
          "name": "Bánh lòng Kinh Môn",
          "desc": "Món bánh truyền thống làm từ gạo nếp, lạc, vừng, gừng và các nguyên liệu tạo độ dẻo, thơm."
        },
        {
          "name": "Bánh chả",
          "desc": "Loại bánh truyền thống thường xuất hiện trong các dịp lễ, Tết."
        },
        {
          "name": "Nước mắm Cát Hải",
          "desc": "Sản phẩm chế biến từ cá biển, có hương vị đậm đà và truyền thống sản xuất lâu đời."
        },
        {
          "name": "Mực khô Cát Bà",
          "desc": "Hải sản được làm sạch, phơi khô, thích hợp mua làm quà."
        },
        {
          "name": "Rươi Tứ Kỳ",
          "desc": "Đặc sản theo mùa của khu vực Hải Dương cũ, thường được chế biến thành chả rươi hoặc các món ăn truyền thống."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Chọi trâu Đồ Sơn 2025",
          "desc": "\"Ông trâu\" số 06 đăng quang trong ngày hội đậm bản sắc văn hóa | Dân tộc và Phát triển Trang Kenh – Bach Dang Festival 2026 in Hai Phong",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Côn Sơn – Kiếp Bạc",
          "desc": "Gắn với các nhân vật lịch sử như Trần Hưng Đạo và Nguyễn Trãi, có các nghi lễ tưởng niệm, rước, tế và hoạt động văn hóa truyền thống.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội chọi trâu Đồ Sơn",
          "desc": "Lễ hội truyền thống nổi tiếng của vùng biển Đồ Sơn, gắn với tín ngưỡng dân gian và đời sống cư dân ven biển.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Nữ tướng Lê Chân",
          "desc": "Tưởng nhớ nữ tướng Lê Chân, nhân vật có công khai phá vùng đất và gắn với lịch sử hình thành Hải Phòng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Tranh",
          "desc": "Gắn với tín ngưỡng thờ thủy thần và các nhân vật được tôn thờ tại khu vực Ninh Giang cũ.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Chu Văn An",
          "desc": "Tưởng nhớ nhà giáo Chu Văn An, biểu tượng của truyền thống hiếu học và đạo đức nhà giáo.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội mùa thu Côn Sơn – Kiếp Bạc",
          "desc": "Tập trung nhiều hoạt động văn hóa, tâm linh và trải nghiệm di sản.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\nMùa hè từ tháng 5 đến tháng 8 lý tưởng để khám phá đảo Cát Bà, vịnh Lan Hạ và bãi biển Đồ Sơn. Mùa thu từ tháng 9 đến tháng 11 thích hợp cho tour \"Food Tour Hải Phòng\" và vãn cảnh thanh bình Côn Sơn – Kiếp Bạc. Mùa xuân từ tháng Giêng đến tháng 3 âm lịch thích hợp trẩy hội truyền thống Đền Kiếp Bạc, Chùa Côn Sơn, Văn Miếu Mao Điền.\n\n7.2. Phương tiện di chuyển\nĐến Hải Phòng: Đường cao tốc Hà Nội – Hải Phòng chỉ mất 1 đến 1,5 giờ lái xe; tuyến tàu hỏa Hà Nội – Hải Phòng mang đến trải nghiệm ngắm cảnh thú vị; Sân bay quốc tế Cát Bi kết nối nhiều đường bay trong và ngoài nước.\nĐi Cát Bà: Di chuyển qua cầu vượt biển Tân Vũ – Lạch Huyện, đi phà Đồng Bài hoặc cáp treo Sun World Cát Bà.\nDi chuyển giữa hai vùng: Hệ thống quốc lộ 5, quốc lộ 37 và cao tốc kết nối thông suốt giữa trung tâm đô thị cảng và vùng di sản Chí Linh, Côn Sơn – Kiếp Bạc.\n\n7.3. Mạng và Internet\nHạ tầng mạng cáp quang và 4G/5G phát triển đồng bộ, phủ sóng thông suốt khắp nội thành, các huyện đồng bằng và quần đảo Cát Bà.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Thanh toán điện tử, mã QR và thẻ ngân hàng phổ biến tại các quán ăn, khách sạn và điểm tham quan. Nên mang theo một ít tiền mặt khi trải nghiệm ẩm thực vỉa hè hoặc đi đò tham quan di tích.\n\n7.5. Những món ăn và đặc sản nên thử\nBánh đa cua Hải Phòng, Nem cua bể giòn rụm, Bánh mì que cay, Bún cá cay, Chả rươi Tứ Kỳ béo ngậy, Bánh đậu xanh rồng vàng, Bánh gai Ninh Giang dẻo thơm, Bánh lòng Kinh Môn, Nước mắm Cát Hải truyền thống, Mực khô Cát Bà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí sôi động của Lễ hội chọi trâu Đồ Sơn, sự trang nghiêm của Lễ hội truyền thống Côn Sơn – Kiếp Bạc, Lễ hội Nữ tướng Lê Chân và thưởng thức nghệ thuật hát đúm, múa rối nước Hồng Phong.\n\n7.7. Kinh nghiệm tham quan thực tế\nKhi tham quan Cát Bà, nên đặt trước vé tàu/cáp treo và phòng nghỉ để tránh ùn tắc vào dịp cuối tuần. Với food tour nội đô, hãy thuê một chiếc xe máy nhỏ gọn để dễ dàng luồn lách qua các con phố ẩm thực nổi tiếng."
    },
    "tourism_types": [
      {
        "code": "SEA",
        "name": "Biển & Hải đảo",
        "icon": "🏖️",
        "priority": 1
      },
      {
        "code": "HER",
        "name": "Di sản & Văn hóa",
        "icon": "🏛️",
        "priority": 1
      },
      {
        "code": "URB",
        "name": "Đô thị & Giải trí",
        "icon": "🏙️",
        "priority": 2
      },
      {
        "code": "ECO",
        "name": "Khám phá & Sinh thái",
        "icon": "🌿",
        "priority": 2
      }
    ]
  },
  {
    "id": 13,
    "name": "Hưng Yên",
    "location": "Tỉnh Hưng Yên, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "description": "Hưng Yên là tỉnh thuộc vùng Đồng bằng sông Hồng, được hình thành từ việc sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của tỉnh Hưng Yên cũ và tỉnh Thái Bình cũ.\n\nSau sáp nhập, Hưng Yên mới sở hữu không gian địa lý trải dài từ khu vực nội đồng trù phú đến vùng ven biển, tạo nên sự đa dạng về cảnh quan và tài nguyên du lịch.\n\nHưng Yên cũ nổi tiếng với thương cảng cổ Phố Hiến, nhãn lồng, làng Nôm, chùa Chuông và các di tích gắn với văn hóa đồng bằng Bắc Bộ. Thái Bình cũ lại nổi bật với chùa Keo, đền Trần, đền Tiên La, các làng nghề truyền thống, cánh đồng lúa và hệ thống bãi triều ven biển.\n\nSự kết hợp này giúp Hưng Yên phát triển nhiều loại hình du lịch như du lịch văn hóa – lịch sử, tâm linh, sinh thái nông nghiệp, du lịch biển và trải nghiệm làng nghề.",
    "overview": "Hưng Yên là tỉnh thuộc vùng Đồng bằng sông Hồng, được hình thành từ việc sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của tỉnh Hưng Yên cũ và tỉnh Thái Bình cũ.\n\nSau sáp nhập, Hưng Yên mới sở hữu không gian địa lý trải dài từ khu vực nội đồng trù phú đến vùng ven biển, tạo nên sự đa dạng về cảnh quan và tài nguyên du lịch.\n\nHưng Yên cũ nổi tiếng với thương cảng cổ Phố Hiến, nhãn lồng, làng Nôm, chùa Chuông và các di tích gắn với văn hóa đồng bằng Bắc Bộ. Thái Bình cũ lại nổi bật với chùa Keo, đền Trần, đền Tiên La, các làng nghề truyền thống, cánh đồng lúa và hệ thống bãi triều ven biển.\n\nSự kết hợp này giúp Hưng Yên phát triển nhiều loại hình du lịch như du lịch văn hóa – lịch sử, tâm linh, sinh thái nông nghiệp, du lịch biển và trải nghiệm làng nghề.",
    "highlights": [
      "Khu di tích Phố Hiến",
      "Chùa Chuông",
      "Đền Mẫu",
      "Làng Nôm – chùa Nôm",
      "Đền Đa Hòa – Dạ Trạch",
      "Chùa Keo",
      "Biển Đồng Châu",
      "Khu du lịch sinh thái Cồn Đen",
      "Đền Tiên La",
      "Đền Đồng Bằng",
      "Làng nghề chạm bạc Đồng Xâm",
      "Làng nghề dệt chiếu Hới",
      "Vùng trồng nhãn lồng",
      "Cánh đồng muối Tam Đồng"
    ],
    "cuisine": [
      {
        "name": "Canh cá Quỳnh Côi",
        "desc": "Món ăn nổi tiếng của vùng Thái Bình cũ, sử dụng cá rô đồng, kết hợp nước dùng thanh, rau cải, thì là và các loại gia vị. Cá có thể được chiên hoặc chế biến riêng để giữ độ thơm."
      },
      {
        "name": "Bún cá Thái Bình",
        "desc": "Món bún có nước dùng đậm đà, kết hợp cá chiên hoặc cá chế biến theo phương pháp truyền thống."
      },
      {
        "name": "Bún bung",
        "desc": "Món ăn thường có chân giò, dọc mùng, hoa chuối và nước dùng nấu từ xương, tạo vị ngọt và chua dịu."
      },
      {
        "name": "Bánh cuốn Phú Thị",
        "desc": "Bánh được tráng mỏng, mềm, thường ăn kèm nhân thịt, mộc nhĩ và nước chấm."
      },
      {
        "name": "Gỏi nhệch",
        "desc": "Món ăn đặc trưng vùng ven biển, sử dụng cá nhệch kết hợp thính, rau sống và các loại gia vị."
      },
      {
        "name": "Cá mòi sông Hồng",
        "desc": "Cá theo mùa, thường được chiên, nướng hoặc kho, có hương vị đặc trưng của vùng cửa sông."
      },
      {
        "name": "Nộm sứa",
        "desc": "Món ăn sử dụng sứa tươi, kết hợp rau thơm, lạc rang và nước trộn chua ngọt. Đặc sản và quà tặng:"
      },
      {
        "name": "Nhãn lồng Hưng Yên",
        "desc": "Loại quả nổi tiếng với cùi dày, hạt nhỏ, vị ngọt thơm."
      },
      {
        "name": "Tương Bần",
        "desc": "Sản phẩm lên men truyền thống, thường dùng làm nước chấm và gia vị."
      },
      {
        "name": "Bánh cáy Thái Bình",
        "desc": "Được làm từ gạo nếp, mạch nha, lạc, vừng và gừng, có vị ngọt và mùi thơm đặc trưng."
      },
      {
        "name": "Bánh gai Đại Đồng",
        "desc": "Có vỏ bánh làm từ bột nếp và lá gai, nhân đậu xanh, dừa và mỡ."
      },
      {
        "name": "Bánh nghệ Thái Bình",
        "desc": "Loại bánh có màu vàng từ nghệ, thường kết hợp nhân đậu xanh hoặc thịt."
      },
      {
        "name": "Bánh giò Bến Hiệp",
        "desc": "Bánh có lớp vỏ mềm, nhân thịt và mộc nhĩ. Gạo tám thơm và các sản phẩm nông nghiệp địa phương."
      }
    ],
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\nMùa thu từ tháng 7 đến tháng 9 là mùa thu hoạch nhãn lồng Hưng Yên trĩu cành. Mùa xuân từ tháng Giêng đến tháng 3 âm lịch thích hợp trẩy hội Chùa Keo, Đền Trần, Lễ hội Chử Đồng Tử – Tiên Dung. Mùa hè từ tháng 5 đến tháng 8 thích hợp cho những chuyến du lịch sinh thái biển Cồn Vành, Cồn Đen.\n\n7.2. Phương tiện di chuyển\nĐến Hưng Yên: Nằm trên trục giao thông kết nối Hà Nội – Hải Phòng, có thể di chuyển bằng ô tô qua cao tốc Hà Nội – Hải Phòng, Quốc lộ 5, Quốc lộ 39 hoặc xe khách chỉ từ 1 đến 1,5 giờ.\nDi chuyển trong tỉnh: Taxi, xe máy hoặc ô tô cá nhân thuận lợi để tham quan các quần thể di tích, làng cổ ven đê sông Hồng và khu sinh thái ven biển.\n\n7.3. Mạng và Internet\nHệ thống mạng 4G phủ sóng toàn diện tại các thị xã, huyện đồng bằng và các khu vực ven biển. Khách sạn, nhà hàng đều trang bị Wi-Fi miễn phí.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Các giao dịch quét mã QR ngân hàng rất phổ biến. Khi tham quan mua sắm đặc sản tại làng nghề (như Tương Bần, chiếu Hới, bánh cáy), nên chuẩn bị thêm tiền mặt.\n\n7.5. Những món ăn và đặc sản nên thử\nNhãn lồng tiến vua Hưng Yên cùi dày ngọt lịm, Bánh cáy Làng Nguyễn, Tương Bần sánh đậm hương nếp, Gà Đông Tảo chân rồng, Bún bung hoa chuối Thái Bình, Canh cá quỳnh côi, Ếch om Phượng Tường, Bánh giầy làng Gàu, Chả gà Tiểu Quan.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không gian cổ kính của Lễ hội Chùa Keo với kiến trúc gác chuông gỗ độc nhất vô nhị, Lễ hội Đền Trần tưởng nhớ vương triều nhà Trần oanh liệt, Lễ hội Chử Đồng Tử – Tiên Dung ca ngợi tình yêu bất tử và thưởng thức nghệ thuật múa chèo truyền thống.\n\n7.7. Kinh nghiệm tham quan thực tế\nKhi tham quan các công trình đền chùa cổ kính như Chùa Keo, Đền Mẫu, Đền Đa Hòa, cần mặc trang phục lịch sự và giữ gìn trật tự tôn nghiêm. Nếu muốn mua nhãn lồng tươi ngon nhất, nên ghé thăm các vườn nhãn ven đê sông Hồng vào chính vụ tháng 8.",
    "lat": 20.6565,
    "lng": 106.0514,
    "image_url": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "3.567.943 người",
    "area": "Khoảng 2.514,81 km²",
    "license_plate": "Nhóm mã 89, 17",
    "phone_code": "0221, 0227",
    "postal_code": "160000",
    "banner_url": "https://images.unsplash.com/photo-1528127269322-539801943592?w=1600&q=85",
    "attractions": [
      {
        "name": "Khu di tích Phố Hiến",
        "address": "Khu di tích Phố Hiến, Tỉnh Hưng Yên",
        "price": "Tham quan tự do / Vé thắng cảnh theo quy định",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Không gian di sản gắn với thương cảng cổ, gồm hệ thống đền, chùa, văn miếu và các công trình kiến trúc truyền thống."
      },
      {
        "name": "Chùa Chuông",
        "address": "Chùa Chuông, Tỉnh Hưng Yên",
        "price": "Tham quan tự do / Vé thắng cảnh theo quy định",
        "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80",
        "desc": "Ngôi chùa cổ nổi tiếng của Phố Hiến, có kiến trúc truyền thống và nhiều tượng Phật có giá trị nghệ thuật."
      },
      {
        "name": "Đền Mẫu",
        "address": "Đền Mẫu, Tỉnh Hưng Yên",
        "price": "Tham quan tự do / Vé thắng cảnh theo quy định",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Di tích tâm linh quan trọng, gắn với tín ngưỡng thờ Mẫu và đời sống văn hóa của cư dân địa phương."
      },
      {
        "name": "Làng Nôm – chùa Nôm",
        "address": "Làng Nôm – chùa Nôm, Tỉnh Hưng Yên",
        "price": "Tham quan tự do / Vé thắng cảnh theo quy định",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Không gian làng cổ còn lưu giữ cầu đá, ao làng, đình, chùa và nhiều công trình kiến trúc truyền thống."
      },
      {
        "name": "Đền Đa Hòa – Dạ Trạch",
        "address": "Đền Đa Hòa – Dạ Trạch, Tỉnh Hưng Yên",
        "price": "Tham quan tự do / Vé thắng cảnh theo quy định",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Di tích gắn với truyền thuyết Chử Đồng Tử – Tiên Dung, có giá trị văn hóa và tín ngưỡng."
      },
      {
        "name": "Chùa Keo",
        "address": "Chùa Keo, Tỉnh Hưng Yên",
        "price": "Tham quan tự do / Vé thắng cảnh theo quy định",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Công trình kiến trúc Phật giáo nổi tiếng với gác chuông gỗ, hệ thống mái chùa và nghệ thuật điêu khắc truyền thống."
      },
      {
        "name": "Biển Đồng Châu",
        "address": "Biển Đồng Châu, Tỉnh Hưng Yên",
        "price": "Tham quan tự do / Vé thắng cảnh theo quy định",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Khu vực ven biển nổi tiếng với những bãi triều rộng, không gian nuôi trồng thủy sản và cảnh bình minh đặc trưng."
      },
      {
        "name": "Khu du lịch sinh thái Cồn Đen",
        "address": "Khu du lịch sinh thái Cồn Đen, Tỉnh Hưng Yên",
        "price": "Tham quan tự do / Vé thắng cảnh theo quy định",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Khu vực ven biển có rừng phi lao, bãi triều và hệ sinh thái tự nhiên, phù hợp tham quan và khám phá sinh thái."
      },
      {
        "name": "Đền Tiên La",
        "address": "Đền Tiên La, Tỉnh Hưng Yên",
        "price": "Tham quan tự do / Vé thắng cảnh theo quy định",
        "image": "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=700&q=80",
        "desc": "Di tích lịch sử gắn với nữ tướng Vũ Thị Thục, thu hút du khách hành hương và tìm hiểu lịch sử."
      },
      {
        "name": "Đền Đồng Bằng",
        "address": "Đền Đồng Bằng, Tỉnh Hưng Yên",
        "price": "Tham quan tự do / Vé thắng cảnh theo quy định",
        "image": "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=700&q=80",
        "desc": "Di tích tâm linh nổi tiếng, gắn với tín ngưỡng thờ Đức Vua Cha Bát Hải Động Đình."
      },
      {
        "name": "Làng nghề chạm bạc Đồng Xâm",
        "address": "Làng nghề chạm bạc Đồng Xâm, Tỉnh Hưng Yên",
        "price": "Tham quan tự do / Vé thắng cảnh theo quy định",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Nơi lưu giữ kỹ thuật chạm khắc bạc truyền thống."
      },
      {
        "name": "Làng nghề dệt chiếu Hới",
        "address": "Làng nghề dệt chiếu Hới, Tỉnh Hưng Yên",
        "price": "Tham quan tự do / Vé thắng cảnh theo quy định",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Điểm đến tìm hiểu nghề dệt chiếu cói và hoạt động sản xuất thủ công truyền thống."
      },
      {
        "name": "Vùng trồng nhãn lồng",
        "address": "Vùng trồng nhãn lồng, Tỉnh Hưng Yên",
        "price": "Tham quan tự do / Vé thắng cảnh theo quy định",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Khu vực trải nghiệm nông nghiệp, nổi bật vào mùa thu hoạch nhãn."
      },
      {
        "name": "Cánh đồng muối Tam Đồng",
        "address": "Cánh đồng muối Tam Đồng, Tỉnh Hưng Yên",
        "price": "Tham quan tự do / Vé thắng cảnh theo quy định",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Điểm tham quan tìm hiểu nghề làm muối truyền thống và đời sống cư dân vùng ven biển. Thông tin về các dòng sản phẩm du lịch văn hóa – lịch sử, sinh thái sông nước và du lịch biển sau sáp nhập cũng được phản ánh trong tài liệu quy hoạch của tỉnh. Cổng Thông Tin Điện Tử Tỉnh Hưng Yên+1"
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Hưng Yên từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Hưng Yên.\",\"likes\":259,\"shares\":87},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Hưng Yên\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Hưng Yên.\",\"likes\":252,\"shares\":39}]",
    "region": "Bắc",
    "sections": {
      "lead": "Hưng Yên là tỉnh thuộc vùng Đồng bằng sông Hồng, được hình thành từ việc sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của tỉnh Hưng Yên cũ và tỉnh Thái Bình cũ.\n\nSau sáp nhập, Hưng Yên mới sở hữu không gian địa lý trải dài từ khu vực nội đồng trù phú đến vùng ven biển, tạo nên sự đa dạng về cảnh quan và tài nguyên du lịch.\n\nHưng Yên cũ nổi tiếng với thương cảng cổ Phố Hiến, nhãn lồng, làng Nôm, chùa Chuông và các di tích gắn với văn hóa đồng bằng Bắc Bộ. Thái Bình cũ lại nổi bật với chùa Keo, đền Trần, đền Tiên La, các làng nghề truyền thống, cánh đồng lúa và hệ thống bãi triều ven biển.\n\nSự kết hợp này giúp Hưng Yên phát triển nhiều loại hình du lịch như du lịch văn hóa – lịch sử, tâm linh, sinh thái nông nghiệp, du lịch biển và trải nghiệm làng nghề.",
      "geography": {
        "location": "Hưng Yên nằm ở trung tâm và phía Nam vùng đồng bằng sông Hồng, tiếp giáp Hà Nội ở phía Tây Bắc, Bắc Ninh ở phía Bắc, Hải Phòng ở phía Đông Bắc, vịnh Bắc Bộ ở phía Đông và Ninh Bình ở phía Tây Nam. Tỉnh có vị trí chiến lược dọc theo hành lang kinh tế ven sông Hồng và duyên hải Bắc Bộ.",
        "terrain": "Địa hình Hưng Yên hoàn toàn là đồng bằng châu thổ sông Hồng bằng phẳng, đất đai phì nhiêu màu mỡ bồi đắp bởi các con sông lớn:\n\n• Khu vực đồng bằng nội địa: Thửa ruộng màu mỡ, vùng trồng cây ăn quả, vựa lúa nước năng suất cao và các đô thị di sản.\n\n• Khu vực ven biển duyên hải: Bãi triều phù sa rộng lớn, rừng ngập mặn sinh thái, các cồn bãi nổi tự nhiên như Cồn Vành, Cồn Đen và các vùng nuôi ngao, tôm cua trù phú.",
        "rivers": "Hệ thống sông ngòi dày đặc với sông Hồng, sông Luộc, sông Hóa, sông Diêm Hộ, sông Trà Lý. Sông Hồng uốn lượn mang nguồn phù sa vô tận bồi đắp cho vựa lúa châu thổ.\n\nVùng ven biển có bãi bồi Cồn Vành, Cồn Đen thuộc Khu dự trữ sinh quyển châu thổ sông Hồng được UNESCO công nhận.",
        "origin": "Tên gọi \"Hưng Yên\" (chữ Hán: 興安) mang ý nghĩa \"hưng thịnh và yên bình\", gắn liền với vùng thương cảng Phố Hiến sầm uất từng được ca ngợi \"Thứ nhất Kinh Kỳ, thứ nhì Phố Hiến\"."
      },
      "facts": {
        "population": "3.567.943 người",
        "area": "Khoảng 2.514,81 km²",
        "terrain": "Đồng bằng phù sa châu thổ & bãi bồi duyên hải",
        "elevation": "1 - 6m (đồng bằng phù sa)",
        "licensePlate": "Nhóm mã 89, 17",
        "phoneCode": "0221, 0227",
        "postalCode": "160000"
      },
      "history": "Hưng Yên là vùng đất có lịch sử lâu đời, gắn với quá trình khai phá đồng bằng và hình thành các cộng đồng cư dân nông nghiệp ven sông.\n\nKhu vực Hưng Yên cũ nổi bật với thương cảng Phố Hiến. Trong các thế kỷ XVI–XVII, Phố Hiến từng là một trung tâm giao thương quốc tế sầm uất, nơi các thương nhân từ nhiều quốc gia đến trao đổi hàng hóa. Câu nói dân gian “Thứ nhất Kinh Kỳ, thứ nhì Phố Hiến” phản ánh vị thế đặc biệt của vùng đất này trong lịch sử thương mại Việt Nam.\n\nKhu vực Thái Bình cũ có lịch sử gắn với quá trình khai hoang, lấn biển và phát triển nền văn minh lúa nước. Nơi đây lưu giữ nhiều di tích liên quan đến các triều đại phong kiến, các nhân vật lịch sử và truyền thống đấu tranh của cư dân vùng đồng bằng.\n\nChùa Keo là một trong những công trình kiến trúc gỗ cổ tiêu biểu của Việt Nam, nổi bật với hệ thống mái chùa, gác chuông và nghệ thuật chạm khắc truyền thống.\n\nNgoài ra, vùng đất Thái Bình còn gắn với nhiều nhân vật lịch sử, trong đó có các danh nhân văn hóa, nhà cách mạng và những người có đóng góp cho nền văn học, nghệ thuật dân tộc.\n\nSau sáp nhập, Hưng Yên mới kế thừa đồng thời di sản thương cảng Phố Hiến và hệ thống di sản văn hóa, tâm linh, làng nghề của vùng Thái Bình cũ.",
      "culture": "Văn hóa Hưng Yên mới là biểu tượng rực rỡ của văn hóa đồng bằng sông Hồng, nổi bật với truyền thống văn minh lúa nước, vương triều nhà Trần oanh liệt, thương cảng cổ Phố Hiến và nghệ thuật sân khấu chèo truyền thống.\n\nNgười dân nơi đây mộc mạc, cần cù, gắn bó keo sơn với làng quê, hội làng, điệu múa lân, trò rối nước và các tích chèo cổ say đắm lòng người.",
      "craftVillages": [
        {
          "name": "Làng tương Bần",
          "desc": "Nghề làm tương truyền thống nức tiếng từ gạo nếp cái hoa vàng, đỗ tương ủ mốc vàng và nước mưa thanh khiết, sánh thơm đậm đà."
        },
        {
          "name": "Làng dệt chiếu Hới",
          "desc": "Làng nghề dệt chiếu cói cổ truyền lâu đời bậc nhất, nổi tiếng với kỹ nghệ dệt go ba tạo nên những chiếc chiếu bền đẹp."
        },
        {
          "name": "Làng bánh cáy Nguyên Xá",
          "desc": "Đặc sản dâng tiến vua được chế biến công phu từ nếp cái, quả dành dành, gấc đỏ, mạch nha và mỡ lợn thơm bùi."
        },
        {
          "name": "Làng chạm bạc Đồng Xâm",
          "desc": "Kỹ nghệ chạm khắc vàng bạc thủ công tinh xảo hàng đầu, tạo tác hoa văn rồng phượng trên đồ tế khí và trang sức."
        },
        {
          "name": "Làng nghề đúc đồng Lộng Thượng",
          "desc": "Làng nghề đúc đồng truyền thống lâu đời, cung cấp chuông đồng, đỉnh hương và đồ thờ phụng mỹ thuật."
        },
        {
          "name": "Làng làm bẫy cá Thủ Sỹ",
          "desc": "Làng nghề đan đó, lờ bẫy cá thủ công từ tre nứa mộc mạc, những chiếc đó xòe tròn như bông hoa khổng lồ giữa sân quê."
        }
      ],
      "weather": "Hưng Yên có khí hậu nhiệt đới gió mùa, đặc trưng bởi bốn mùa rõ rệt và chịu ảnh hưởng của vùng đồng bằng ven biển.\n\nMùa xuân (tháng 2–4): Thời tiết ấm, ẩm, đôi khi có mưa phùn. Phù hợp với các hoạt động du xuân, tham quan di tích và tham gia lễ hội.\n\nMùa hè (tháng 5–8): Nóng, mưa nhiều, thuận lợi cho trải nghiệm nông nghiệp, tham quan vùng cây ăn quả và du lịch biển.\n\nMùa thu (tháng 9–11): Thời tiết tương đối dễ chịu, phù hợp tham quan làng nghề, di tích và khám phá vùng quê.\n\nMùa đông (tháng 12–1): Thời tiết lạnh, có gió mùa Đông Bắc, thích hợp với các chuyến du lịch văn hóa, tâm linh và trải nghiệm ẩm thực.",
      "cuisine": [
        {
          "name": "Canh cá Quỳnh Côi",
          "desc": "Món ăn nổi tiếng của vùng Thái Bình cũ, sử dụng cá rô đồng, kết hợp nước dùng thanh, rau cải, thì là và các loại gia vị. Cá có thể được chiên hoặc chế biến riêng để giữ độ thơm."
        },
        {
          "name": "Bún cá Thái Bình",
          "desc": "Món bún có nước dùng đậm đà, kết hợp cá chiên hoặc cá chế biến theo phương pháp truyền thống."
        },
        {
          "name": "Bún bung",
          "desc": "Món ăn thường có chân giò, dọc mùng, hoa chuối và nước dùng nấu từ xương, tạo vị ngọt và chua dịu."
        },
        {
          "name": "Bánh cuốn Phú Thị",
          "desc": "Bánh được tráng mỏng, mềm, thường ăn kèm nhân thịt, mộc nhĩ và nước chấm."
        },
        {
          "name": "Gỏi nhệch",
          "desc": "Món ăn đặc trưng vùng ven biển, sử dụng cá nhệch kết hợp thính, rau sống và các loại gia vị."
        },
        {
          "name": "Cá mòi sông Hồng",
          "desc": "Cá theo mùa, thường được chiên, nướng hoặc kho, có hương vị đặc trưng của vùng cửa sông."
        },
        {
          "name": "Nộm sứa",
          "desc": "Món ăn sử dụng sứa tươi, kết hợp rau thơm, lạc rang và nước trộn chua ngọt. Đặc sản và quà tặng:"
        },
        {
          "name": "Nhãn lồng Hưng Yên",
          "desc": "Loại quả nổi tiếng với cùi dày, hạt nhỏ, vị ngọt thơm."
        },
        {
          "name": "Tương Bần",
          "desc": "Sản phẩm lên men truyền thống, thường dùng làm nước chấm và gia vị."
        },
        {
          "name": "Bánh cáy Thái Bình",
          "desc": "Được làm từ gạo nếp, mạch nha, lạc, vừng và gừng, có vị ngọt và mùi thơm đặc trưng."
        },
        {
          "name": "Bánh gai Đại Đồng",
          "desc": "Có vỏ bánh làm từ bột nếp và lá gai, nhân đậu xanh, dừa và mỡ."
        },
        {
          "name": "Bánh nghệ Thái Bình",
          "desc": "Loại bánh có màu vàng từ nghệ, thường kết hợp nhân đậu xanh hoặc thịt."
        },
        {
          "name": "Bánh giò Bến Hiệp",
          "desc": "Bánh có lớp vỏ mềm, nhân thịt và mộc nhĩ. Gạo tám thơm và các sản phẩm nông nghiệp địa phương."
        }
      ],
      "festivals": [
        {
          "name": "Hồ Bán Nguyệt Hưng Yên",
          "desc": "viên ngọc xanh giữa lòng phố Hiến – VinWonders Keo pagoda Lễ hội Đền Trần – Hành trình khám phá dấu ấn mang Hào Khí Đông A | Green SM",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Phố Hiến",
          "desc": "Gắn với khu di tích Phố Hiến và lịch sử thương cảng cổ, có hoạt động rước, tế, biểu diễn nghệ thuật và giới thiệu văn hóa địa phương.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội chùa Keo",
          "desc": "Lễ hội nổi tiếng gắn với ngôi chùa cổ, có các nghi thức truyền thống và hoạt động văn hóa dân gian.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Chử Đồng Tử – Tiên Dung",
          "desc": "Gắn với truyền thuyết về tình yêu và sự hình thành cộng đồng cư dân vùng ven sông Hồng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Tiên La",
          "desc": "Tưởng nhớ nữ tướng Vũ Thị Thục, nhân vật lịch sử gắn với cuộc khởi nghĩa chống quân xâm lược phương Bắc.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Đồng Bằng",
          "desc": "Gắn với tín ngưỡng thờ Đức Vua Cha Bát Hải Động Đình.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội làng Nôm",
          "desc": "Gắn với không gian làng cổ, đình, chùa và các sinh hoạt cộng đồng truyền thống.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Trần",
          "desc": "Kế thừa giá trị văn hóa – lịch sử của khu vực Thái Bình cũ, gắn với truyền thống triều Trần và các nghi thức tưởng niệm.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\nMùa thu từ tháng 7 đến tháng 9 là mùa thu hoạch nhãn lồng Hưng Yên trĩu cành. Mùa xuân từ tháng Giêng đến tháng 3 âm lịch thích hợp trẩy hội Chùa Keo, Đền Trần, Lễ hội Chử Đồng Tử – Tiên Dung. Mùa hè từ tháng 5 đến tháng 8 thích hợp cho những chuyến du lịch sinh thái biển Cồn Vành, Cồn Đen.\n\n7.2. Phương tiện di chuyển\nĐến Hưng Yên: Nằm trên trục giao thông kết nối Hà Nội – Hải Phòng, có thể di chuyển bằng ô tô qua cao tốc Hà Nội – Hải Phòng, Quốc lộ 5, Quốc lộ 39 hoặc xe khách chỉ từ 1 đến 1,5 giờ.\nDi chuyển trong tỉnh: Taxi, xe máy hoặc ô tô cá nhân thuận lợi để tham quan các quần thể di tích, làng cổ ven đê sông Hồng và khu sinh thái ven biển.\n\n7.3. Mạng và Internet\nHệ thống mạng 4G phủ sóng toàn diện tại các thị xã, huyện đồng bằng và các khu vực ven biển. Khách sạn, nhà hàng đều trang bị Wi-Fi miễn phí.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Các giao dịch quét mã QR ngân hàng rất phổ biến. Khi tham quan mua sắm đặc sản tại làng nghề (như Tương Bần, chiếu Hới, bánh cáy), nên chuẩn bị thêm tiền mặt.\n\n7.5. Những món ăn và đặc sản nên thử\nNhãn lồng tiến vua Hưng Yên cùi dày ngọt lịm, Bánh cáy Làng Nguyễn, Tương Bần sánh đậm hương nếp, Gà Đông Tảo chân rồng, Bún bung hoa chuối Thái Bình, Canh cá quỳnh côi, Ếch om Phượng Tường, Bánh giầy làng Gàu, Chả gà Tiểu Quan.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không gian cổ kính của Lễ hội Chùa Keo với kiến trúc gác chuông gỗ độc nhất vô nhị, Lễ hội Đền Trần tưởng nhớ vương triều nhà Trần oanh liệt, Lễ hội Chử Đồng Tử – Tiên Dung ca ngợi tình yêu bất tử và thưởng thức nghệ thuật múa chèo truyền thống.\n\n7.7. Kinh nghiệm tham quan thực tế\nKhi tham quan các công trình đền chùa cổ kính như Chùa Keo, Đền Mẫu, Đền Đa Hòa, cần mặc trang phục lịch sự và giữ gìn trật tự tôn nghiêm. Nếu muốn mua nhãn lồng tươi ngon nhất, nên ghé thăm các vườn nhãn ven đê sông Hồng vào chính vụ tháng 8."
    },
    "tourism_types": [
      {
        "code": "HER",
        "name": "Di sản & Văn hóa",
        "icon": "🏛️",
        "priority": 1
      },
      {
        "code": "ECO",
        "name": "Khám phá & Sinh thái",
        "icon": "🌿",
        "priority": 1
      },
      {
        "code": "SEA",
        "name": "Biển & Hải đảo",
        "icon": "🏖️",
        "priority": 2
      }
    ]
  },
  {
    "id": 14,
    "name": "Ninh Bình",
    "location": "Ninh Bình, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "description": "Ninh Bình là tỉnh thuộc khu vực phía nam vùng Đồng bằng sông Hồng, được hình thành từ việc sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của ba tỉnh Ninh Bình cũ, Nam Định cũ và Hà Nam cũ.\n\nSau sáp nhập, Ninh Bình mới sở hữu không gian du lịch có sự kết hợp đặc biệt giữa cảnh quan núi đá vôi, hệ thống sông ngòi, đồng bằng phù sa, vùng đất ngập nước và khu vực ven biển. Ninh Bình cũ nổi tiếng với Quần thể danh thắng Tràng An, Cố đô Hoa Lư, Tam Cốc – Bích Động, chùa Bái Đính, Vườn quốc gia Cúc Phương và nhà thờ đá Phát Diệm. Nam Định cũ bổ sung hệ thống di sản văn hóa – tâm linh nổi bật như đền Trần, Phủ Dầy, chùa Cổ Lễ, chùa Phổ Minh, nhà thờ Bùi Chu, nhà thờ Phú Nhai và các làng nghề truyền thống trứ danh. Hà Nam cũ bổ sung những điểm đến nổi tiếng như quần thể du lịch Tam Chúc, chùa Địa Tạng Phi Lai, đền Trúc – Ngũ Động Thi Sơn và các di tích lịch sử gắn với văn hóa vùng đồng bằng Bắc Bộ.\n\nSự kết hợp của ba vùng đất tạo nên một địa phương có nguồn tài nguyên du lịch vô cùng phong phú, đặc biệt thích hợp với du lịch di sản, tâm linh, sinh thái, khám phá thiên nhiên, du lịch làng nghề và trải nghiệm văn hóa truyền thống.",
    "overview": "Ninh Bình là tỉnh thuộc khu vực phía nam vùng Đồng bằng sông Hồng, được hình thành từ việc sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của ba tỉnh Ninh Bình cũ, Nam Định cũ và Hà Nam cũ. Sau sáp nhập, Ninh Bình mới sở hữu không gian du lịch kết hợp đặc biệt giữa cảnh quan núi đá vôi di sản Tràng An, quần thể tâm linh Tam Chúc, cái nôi vương triều Trần đền Trần - Phủ Dầy, hệ thống sông ngòi, đồng bằng phù sa, vùng đất ngập nước Ramsar Xuân Thủy và dải ven biển trù phú.",
    "highlights": [
      "Quần thể danh thắng Tràng An",
      "Tam Cốc – Bích Động",
      "Cố đô Hoa Lư",
      "Chùa Bái Đính",
      "Khu du lịch Tam Chúc",
      "Đền Trần Nam Định",
      "Quần thể di tích Phủ Dầy",
      "Chùa Địa Tạng Phi Lai",
      "Vườn quốc gia Cúc Phương",
      "Nhà thờ đá Phát Diệm",
      "Vương cung thánh đường Phú Nhai & Tòa giám mục Bùi Chu",
      "Khu bảo tồn đất ngập nước Vân Long",
      "Vườn quốc gia Xuân Thủy",
      "Đền Trúc – Ngũ Động Thi Sơn"
    ],
    "cuisine": [
      {
        "name": "Thịt dê núi Ninh Bình",
        "desc": "Dê chăn thả trên núi đá vôi, thịt săn chắc, thơm ngọt, chế biến thành dê tái chanh, xào lăn, nướng tảng ăn kèm lá sung."
      },
      {
        "name": "Cơm cháy Ninh Bình",
        "desc": "Cơm nấu ép cháy vàng ruộm giòn tan, rưới sốt tim cật thịt dê đậm đà hoặc chà bông mỡ hành."
      },
      {
        "name": "Phở bò Nam Định",
        "desc": "Món phở gia truyền nức tiếng cả nước với nước dùng hầm xương bò đậm đà thơm gừng nướng, bánh phở mềm mướt."
      },
      {
        "name": "Bánh cuốn Phủ Lý",
        "desc": "Bánh tráng mỏng mềm mướt không nhân rắc hành phi giòn, ăn cùng chả nướng than hoa và nước mắm chua ngọt ấm nóng."
      },
      {
        "name": "Cá kho làng Vũ Đại",
        "desc": "Cá trắm đen kho niêu đất bằng củi nhãn suốt 16 tiếng với riềng, gừng, nước cốt chanh; thịt chắc xương mềm tan."
      },
      {
        "name": "Nem chua Yên Mạc",
        "desc": "Đặc sản tiến vua làm từ thịt mông nạc thái mỏng và bì lợn trộn thính lên men tự nhiên, ăn kèm lá ổi, lá sung."
      },
      {
        "name": "Xíu páo Nam Định",
        "desc": "Bánh nướng vỏ nhiều lớp vàng ươm thơm ngậy, nhân xá xíu, mộc nhĩ và trứng cút đặc trưng phố cổ Thành Nam."
      },
      {
        "name": "Bánh gai Nam Định",
        "desc": "Vỏ bánh đen tuyền dẻo quánh từ lá gai và nếp cái hoa vàng, nhân đỗ xanh, mỡ phần, hạt sen ngọt bùi béo ngậy."
      },
      {
        "name": "Gỏi cá nhệch Kim Sơn",
        "desc": "Cá nhệch tươi ngon bóp thính cuốn lá sung, lá đinh lăng rồi chan nước chẻo nóng hổi đậm đà béo ngậy."
      },
      {
        "name": "Bún đũa Nam Định",
        "desc": "Sợi bún to tròn như chiếc đũa ăn cùng riêu cua đồng ngọt lịm, rau muống chần giòn thơm đậm đà."
      },
      {
        "name": "Ốc núi Cúc Phương",
        "desc": "Ốc sống trong hốc đá vôi ăn rêu và thảo dược, thịt giòn ngọt thơm lừng mùi thuốc bắc tự nhiên."
      },
      {
        "name": "Bánh đa Kiện Khê",
        "desc": "Bánh đa nướng than hoa giòn rụm, rải đều hạt vừng đen và cùi dừa bùi béo."
      },
      {
        "name": "Chuối ngự Đại Hoàng",
        "desc": "Giống chuối tiến vua quả nhỏ vỏ mỏng vàng óng, cuống xanh, hương thơm ngát và vị ngọt thanh quý phái."
      },
      {
        "name": "Rượu nếp Kim Sơn",
        "desc": "Chưng cất từ gạo nếp cái hoa vàng với 36 vị men thuốc bắc gia truyền, nước rượu trong vắt thơm nồng."
      },
      {
        "name": "Mắm cáy đồng bằng",
        "desc": "Mắm chấm truyền thống sánh đỏ au từ cáy tươi giã ủ muối, dậy mùi bùi béo chấm rau muống luộc tuyệt hảo."
      }
    ],
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n- Mùa xuân (tháng 2 – 4): Thời tiết mát mẻ ấm áp, mùa trẩy hội tâm linh quy mô lớn bậc nhất miền Bắc: lễ hội Tràng An, hội chùa Bái Đính, hội Khai ấn Đền Trần, hội Phủ Dầy và hội chùa Tam Chúc.\n- Mùa hè (tháng 5 – 6): Thời điểm vàng chiêm ngưỡng thảm lúa chín vàng ươm rực rỡ dọc dòng sông Ngô Đồng tại Tam Cốc và mùa bướm rừng bay rợp lối tại Vườn quốc gia Cúc Phương.\n- Mùa thu (tháng 9 – 11): Thời tiết khô ráo, nắng hanh dịu nhẹ, thích hợp nhất cho hành trình khám phá sinh thái đầm ngập nước Vân Long, Vườn quốc gia Xuân Thủy và các di tích lịch sử.\n- Mùa đông (tháng 12 – 1): Không khí se lạnh, lý tưởng để tham quan không gian an tịnh tại chùa Địa Tạng Phi Lai, viếng cụm nhà thờ Phát Diệm - Bùi Chu dịp Giáng sinh và thưởng thức ẩm thực dê núi, phở bò nóng hổi.\n\n7.2. Phương tiện di chuyển\n- Đến Ninh Bình mới: Rất thuận tiện từ Hà Nội qua cao tốc Pháp Vân – Cầu Giẽ – Ninh Bình (khoảng 1 - 1,5 tiếng đi ô tô), tàu hỏa Bắc - Nam (dừng ga Phủ Lý, Nam Định, Ninh Bình) hoặc các tuyến xe khách chất lượng cao / Limousine đưa đón tận nơi.\n- Di chuyển nội tỉnh: Taxi, xe công nghệ, thuê xe máy hoặc ô tô cá nhân. Để tham quan Tràng An, Tam Cốc, Vân Long, du khách trải nghiệm thuyền nan truyền thống do người dân địa phương chèo lái.\n\n7.3. Mạng và Viễn thông\nHạ tầng viễn thông phủ sóng 4G/5G mạnh mẽ tại tất cả các thành phố (Ninh Bình, Nam Định, Phủ Lý) và các khu du lịch trọng điểm (Tràng An, Bái Đính, Tam Chúc). Tại vùng lõi rừng Cúc Phương hoặc sâu trong một số hang động ngập nước, sóng di động có thể yếu hơn.\n\n7.4. Tiền tệ và chi phí\nViệt Nam đồng (VND). Các điểm du lịch lớn, khách sạn, nhà hàng đều chấp nhận chuyển khoản QR và thanh toán thẻ. Tuy nhiên, du khách nên chuẩn bị một khoản tiền mặt nhỏ để mua vé thuyền nan, gửi xe, mua quà lưu niệm và đặc sản tại các quầy hàng dân dã ven đường.\n\n7.5. Món ăn và quà tặng nên mua\nNên thưởng thức trọn vẹn dê núi nướng tảng, cơm cháy sốt dê, phở bò gia truyền Nam Định, bánh cuốn Phủ Lý, xíu páo và cá kho làng Vũ Đại. Quà tặng ý nghĩa mang về gồm cơm cháy đóng gói, nem chua Yên Mạc, bánh gai Nam Định, cá kho niêu đất Vũ Đại, kẹo sìu châu và rượu nếp Kim Sơn.\n\n7.6. Lễ hội và văn hóa ứng xử\nKhi viếng thăm các cơ sở tôn giáo tâm linh tôn nghiêm (Chùa Bái Đính, Chùa Tam Chúc, Cố đô Hoa Lư, Đền Trần, Nhà thờ đá Phát Diệm, Tòa giám mục Bùi Chu), du khách cần mặc trang phục lịch sự, kín đáo; giữ gìn vệ sinh môi trường, không xả rác xuống dòng sông và vùng đầm ngập nước sinh thái.",
    "lat": 20.2506,
    "lng": 105.9745,
    "image_url": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "4.412.264 người (sau sáp nhập)",
    "area": "3.942,62 km²",
    "license_plate": "35, 18, 90",
    "phone_code": "0229, 0228, 0226",
    "postal_code": "43000, 42000, 40000",
    "banner_url": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=1600&q=85",
    "attractions": [
      {
        "name": "Quần thể danh thắng Tràng An",
        "address": "Tràng An, Huyện Hoa Lư, Tỉnh Ninh Bình",
        "price": "250.000 đ/người (tuyến thuyền tham quan)",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80",
        "desc": "Di sản văn hóa và thiên nhiên thế giới kép của UNESCO, nổi bật với hệ thống núi đá vôi kỳ vĩ hàng triệu năm, các thung nước trong xanh luồn qua hang động tự nhiên và cụm đền chùa cổ kính."
      },
      {
        "name": "Tam Cốc – Bích Động",
        "address": "Xã Ninh Hải, Huyện Hoa Lư, Tỉnh Ninh Bình",
        "price": "120.000 đ (vé thắng cảnh) + 150.000 đ/thuyền",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Mệnh danh \"Nam thiên đệ nhị động\", nổi tiếng với dòng sông Ngô Đồng uốn lượn xuyên qua ba hang động giữa thảm lúa chín vàng rực rỡ và chùa Bích Động cổ kính tựa lưng vào vách núi."
      },
      {
        "name": "Cố đô Hoa Lư",
        "address": "Xã Trường Yên, Huyện Hoa Lư, Tỉnh Ninh Bình",
        "price": "20.000 đ/người",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Kinh đô đầu tiên của nhà nước phong kiến trung ương tập quyền Việt Nam (Đại Cồ Việt), nơi lưu giữ dấu tích lịch sử hào hùng cùng đền thờ vua Đinh Tiên Hoàng và vua Lê Đại Hành."
      },
      {
        "name": "Chùa Bái Đính",
        "address": "Xã Gia Sinh, Huyện Gia Viễn, Tỉnh Ninh Bình",
        "price": "Miễn phí vào cổng (xe điện 30.000 đ/lượt, bảo tháp 50.000 đ)",
        "image": "https://images.unsplash.com/photo-1548013146-72479768bada?w=700&q=80",
        "desc": "Quần thể Phật giáo khổng lồ nắm giữ nhiều kỷ lục châu Á và Đông Nam Á: tượng Phật bằng đồng dát vàng lớn nhất, hành lang La Hán dài nhất và đại hồng chung nặng nhất."
      },
      {
        "name": "Nhà thờ đá Phát Diệm",
        "address": "Thị trấn Phát Diệm, Huyện Kim Sơn, Tỉnh Ninh Bình",
        "price": "Miễn phí tham quan",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Kiệt tác kiến trúc Công giáo độc nhất vô nhị thế giới, được xây dựng hoàn toàn bằng đá và gỗ lim với phong cách mái cong đình chùa truyền thống phương Đông kết hợp Gothic phương Tây."
      },
      {
        "name": "Vườn quốc gia Cúc Phương",
        "address": "Huyện Nho Quan, Tỉnh Ninh Bình",
        "price": "60.000 đ/người",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Vườn quốc gia đầu tiên của Việt Nam với hệ sinh thái rừng mưa nhiệt đới nguyên sinh bạt ngàn, cây chò ngàn năm tuổi, trung tâm cứu hộ linh trưởng và mùa bướm rừng bay rợp trời vào đầu hè."
      },
      {
        "name": "Khu bảo tồn thiên nhiên đất ngập nước Vân Long",
        "address": "Huyện Gia Viễn, Tỉnh Ninh Bình",
        "price": "20.000 đ (vé thắng cảnh) + 80.000 đ/thuyền",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "\"Vịnh không sóng\" lớn nhất đồng bằng Bắc Bộ, đầm nước phẳng lặng như gương soi bóng vách núi đá vôi, nơi bảo tồn quần thể Voọc mông trắng quý hiếm lớn nhất thế giới."
      },
      {
        "name": "Động Thiên Hà",
        "address": "Xã Sơn Hà, Huyện Nho Quan, Tỉnh Ninh Bình",
        "price": "120.000 đ/người",
        "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80",
        "desc": "\"Dải ngân hà trong lòng núi\" đá vôi gồm cả động cạn và động nước, sở hữu hệ thống thạch nhũ lung linh kỳ ảo cùng dấu tích cư trú của người tiền sử."
      },
      {
        "name": "Khu du lịch Tam Chúc",
        "address": "Thị trấn Ba Sao, Huyện Kim Bảng, Tỉnh Ninh Bình",
        "price": "200.000 – 270.000 đ/người (thuyền/xe điện)",
        "image": "https://images.unsplash.com/photo-1548013146-72479768bada?w=700&q=80",
        "desc": "Quần thể du lịch tâm linh tầm cỡ quốc tế tựa lưng vào núi Thất Tinh, nhìn ra hồ Lục Nhạc rộng 600ha, nổi bật với Điện Tam Thế, Điện Pháp Chủ, Chùa Ngọc trên đỉnh núi và Vườn Cột Kinh khổng lồ."
      },
      {
        "name": "Chùa Địa Tạng Phi Lai",
        "address": "Thôn Ninh Trung, Xã Liêm Sơn, Huyện Thanh Liêm, Tỉnh Ninh Bình",
        "price": "Miễn phí tham quan",
        "image": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=700&q=80",
        "desc": "Ngôi chùa cổ tuyệt đẹp ẩn mình giữa rừng thông xanh, nổi tiếng với khuôn viên rải sỏi trắng thanh tịnh, kiến trúc hài hòa tĩnh lặng đưa du khách tìm về sự an yên trong tâm hồn."
      },
      {
        "name": "Đền Trúc – Ngũ Động Thi Sơn",
        "address": "Xã Thi Sơn, Huyện Kim Bảng, Tỉnh Ninh Bình",
        "price": "30.000 đ/người",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Quần thể thắng cảnh gắn liền với đền thờ Lý Thường Kiệt giữa rừng trúc bạt ngàn và hệ thống Ngũ Động gồm 5 hang đá tự nhiên liên hoàn huyền ảo bên dòng sông Đáy."
      },
      {
        "name": "Đền Trần Nam Định",
        "address": "Phường Lộc Vượng, TP. Nam Định, Tỉnh Ninh Bình",
        "price": "Miễn phí tham quan",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Di tích quốc gia đặc biệt nơi phụng thờ 14 vị vua triều Trần cùng các danh tướng kiệt xuất, nổi tiếng với Lễ hội Khai ấn đầu xuân linh thiêng thu hút hàng vạn du khách cả nước."
      },
      {
        "name": "Quần thể di tích Phủ Dầy",
        "address": "Xã Kim Thái, Huyện Vụ Bản, Tỉnh Ninh Bình",
        "price": "Miễn phí tham quan",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Trung tâm tín ngưỡng thờ Mẫu Tam phủ của người Việt thờ Thánh Mẫu Liễu Hạnh, nổi bật với kiến trúc Phủ Tiên Hương, Phủ Vân Cát và nghệ thuật hát chầu văn độc đáo."
      },
      {
        "name": "Chùa Phổ Minh",
        "address": "Thôn Tức Mặc, Phường Lộc Vượng, TP. Nam Định, Tỉnh Ninh Bình",
        "price": "Miễn phí tham quan",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Ngôi đại danh lam thời Trần nổi tiếng với Tháp Phổ Minh 14 tầng cao hơn 21m dựng năm 1305, biểu tượng kiến trúc Phật giáo Đại Việt cổ kính."
      },
      {
        "name": "Nhà thờ Bùi Chu",
        "address": "Xã Xuân Ngọc, Huyện Xuân Trường, Tỉnh Ninh Bình",
        "price": "Miễn phí tham quan",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Tòa giám mục trung tâm của giáo phận Bùi Chu lâu đời, cái nôi phát triển đạo Công giáo tại Việt Nam với bề dày lịch sử và các sự kiện tôn giáo quan trọng."
      },
      {
        "name": "Vương cung thánh đường Phú Nhai",
        "address": "Xã Xuân Phương, Huyện Xuân Trường, Tỉnh Ninh Bình",
        "price": "Miễn phí tham quan",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Một trong những nhà thờ Công giáo lớn và tráng lệ bậc nhất Đông Nam Á, mang phong cách kiến trúc Gothic kinh điển với hai tháp chuông cao 44m uy nghiêm."
      },
      {
        "name": "Vườn quốc gia Xuân Thủy",
        "address": "Huyện Giao Thủy, Tỉnh Ninh Bình",
        "price": "50.000 đ/người",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Khu Ramsar đất ngập nước đầu tiên của Đông Nam Á tại cửa sông Ba Lạt, \"ga hàng không của các loài chim di cư quốc tế\" với hệ sinh thái rừng ngập mặn trù phú."
      },
      {
        "name": "Bãi biển Thịnh Long",
        "address": "Thị trấn Thịnh Long, Huyện Hải Hậu, Tỉnh Ninh Bình",
        "price": "Tự do tắm biển",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Bãi biển tự nhiên thoai thoải nước ấm, không khí trong lành, nổi tiếng với các món hải sản tươi ngon giá bình dân và cảnh đón bình minh tuyệt đẹp."
      },
      {
        "name": "Bãi biển Quất Lâm",
        "address": "Thị trấn Quất Lâm, Huyện Giao Thủy, Tỉnh Ninh Bình",
        "price": "Tự do tham quan",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Khu du lịch biển quen thuộc với dải cát dài bồi đắp phù sa, các rặng phi lao chắn sóng và hệ thống dịch vụ hải sản ven bờ nhộn nhịp."
      },
      {
        "name": "Khu sinh thái biển Kim Sơn",
        "address": "Huyện Kim Sơn, Tỉnh Ninh Bình",
        "price": "Tự do tham quan",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Không gian sinh thái ven biển độc đáo gắn liền với rừng ngập mặn Cồn Nổi, đầm bãi bồi ven đê Bình Minh, nơi nuôi trồng thủy hải sản và ngắm chim biển hoang dã."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Ninh Bình từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Ninh Bình.\",\"likes\":137,\"shares\":73},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Ninh Bình\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1528127269322-539801943592?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Ninh Bình.\",\"likes\":157,\"shares\":34}]",
    "region": "Bắc",
    "sections": {
      "lead": "Ninh Bình là tỉnh thuộc khu vực phía nam vùng Đồng bằng sông Hồng, được hình thành từ việc sáp nhập toàn bộ diện tích tự nhiên và quy mô dân số của ba tỉnh Ninh Bình cũ, Nam Định cũ và Hà Nam cũ. Sau sáp nhập, Ninh Bình mới sở hữu không gian du lịch có sự kết hợp đặc biệt giữa cảnh quan núi đá vôi, hệ thống sông ngòi, đồng bằng phù sa, vùng đất ngập nước và khu vực ven biển. Sự kết hợp của ba vùng đất tạo nên một địa phương có nguồn tài nguyên du lịch rất phong phú, đặc biệt thích hợp với du lịch di sản, tâm linh, sinh thái, khám phá thiên nhiên, du lịch làng nghề và trải nghiệm văn hóa truyền thống.",
      "geography": {
        "location": "Ninh Bình nằm ở cửa ngõ phía nam vùng Đồng bằng sông Hồng, có vị trí kết nối chiến lược giữa khu vực đồng bằng Bắc Bộ, vùng trung du miền núi và Bắc Trung Bộ. Sau sáp nhập, tỉnh tiếp giáp Thủ đô Hà Nội, Phú Thọ, Hưng Yên, Thanh Hóa và Biển Đông. Đây là vị trí thuận lợi hàng đầu cho phát triển các tuyến du lịch liên vùng, kết nối Hà Nội với Tràng An, Tam Chúc, Phủ Dầy, đền Trần và dải ven biển vịnh Bắc Bộ.",
        "terrain": "Địa hình Ninh Bình mới vô cùng phong phú và đa dạng, gồm 4 vùng đặc trưng: (1) Vùng núi đá vôi karst tập trung ở Ninh Bình cũ nổi bật với Tràng An, Tam Cốc, Bích Động; (2) Vùng đồng bằng phù sa bằng phẳng phân bố tại Hà Nam cũ, Nam Định cũ và một phần Ninh Bình cũ; (3) Vùng đất ngập nước nội địa và ven biển nổi bật với đầm Vân Long và vườn quốc gia Xuân Thủy; (4) Vùng duyên hải ven biển với cửa sông, bãi bồi, rừng ngập mặn và các bãi biển Thịnh Long, Quất Lâm, Kim Sơn.",
        "rivers": "Ninh Bình sở hữu mạng lưới sông ngòi dày đặc gồm sông Hồng, sông Đáy, sông Hoàng Long, sông Vạc, sông Ninh Cơ và sông Đào. Hệ thống sông ngòi bồi đắp phù sa màu mỡ, tạo nên tuyến giao thông thủy huyết mạch và cảnh quan non nước hữu tình đặc sắc.",
        "origin": "Tên gọi Ninh Bình được sử dụng từ thời vua Minh Mạng (nhà Nguyễn năm 1822), mang ý nghĩa về sự yên bình, vững chãi và thịnh vượng của vùng đất cửa ngõ non sông."
      },
      "facts": {
        "population": "4.412.264 người (sau sáp nhập)",
        "area": "3.942,62 km²",
        "terrain": "Đồng bằng, núi đá vôi karst, thung lũng ngập nước và duyên hải ven biển",
        "elevation": "Thay đổi theo từng khu vực; vùng núi cao từ 100 - 648m (đỉnh Mây Bạc Cúc Phương)",
        "licensePlate": "35 (Ninh Bình), 18 (Nam Định), 90 (Hà Nam)",
        "phoneCode": "0229, 0228, 0226",
        "postalCode": "43000, 42000, 40000"
      },
      "history": "Ninh Bình là vùng đất có lịch sử đặc biệt quan trọng trong quá trình hình thành và phát triển của dân tộc Việt Nam. Khu vực Ninh Bình cũ từng là kinh đô của nước Đại Cồ Việt dưới triều Đinh và Tiền Lê. Năm 968, Đinh Bộ Lĩnh dẹp loạn 12 sứ quân, xưng đế, đặt quốc hiệu Đại Cồ Việt và định đô tại Hoa Lư - dấu mốc thành lập nhà nước phong kiến tập quyền đầu tiên của Việt Nam trước khi vua Lý Thái Tổ dời đô về Thăng Long năm 1010.\n\nKhu vực Nam Định cũ là vùng đất phát tích hưng thịnh của vương triều Trần - triều đại ba lần đại phá quân Nguyên Mông lẫy lừng thế giới với hệ thống di tích Đền Trần và Tháp Phổ Minh nghìn năm. Nam Định cũng là cái nôi phát triển đạo Công giáo sớm nhất tại Việt Nam thế kỷ XVI với mạng lưới giáo xứ, tòa giám mục Bùi Chu và thánh đường Phú Nhai.\n\nKhu vực Hà Nam cũ lưu giữ bề dày lịch sử ngàn năm văn hiến vùng đồng bằng châu thổ sông Hồng với các lễ hội tịch điền cổ xưa, quần thể thắng cảnh Tam Chúc, chùa Bà Đanh, đền Trúc - Ngũ Động Thi Sơn. Sau sáp nhập, Ninh Bình mới trở thành một không gian di sản vĩ đại hội tụ kinh đô Hoa Lư, di sản triều Trần, văn hóa Công giáo và trung tâm Phật giáo tầm cỡ quốc tế.",
      "culture": "Văn hóa Ninh Bình mới được bồi đắp từ sự giao thoa rực rỡ của ba vùng đất văn hiến:\n- Văn hóa Cố đô Hoa Lư: Gắn với cội nguồn dựng nước, triều Đinh - Tiền Lê.\n- Văn hóa triều Trần hào hùng: Lưu giữ qua di tích Đền Trần, chùa Phổ Minh và khí phách Đông A.\n- Văn hóa Phật giáo & Tâm linh: Đỉnh cao với Quần thể chùa Bái Đính, Tam Chúc, Địa Tạng Phi Lai Tự.\n- Văn hóa Công giáo: Hệ thống nhà thờ đồ sộ độc đáo gồm Nhà thờ đá Phát Diệm, Nhà thờ Bùi Chu, Phú Nhai.\n- Nghệ thuật dân gian & Lễ hội: Cái nôi của nghệ thuật Chèo truyền thống, Hát chầu văn trong tín ngưỡng thờ Mẫu Tam phủ (Phủ Dầy).\n- Làng nghề thủ công truyền thống tinh xảo: Thêu ren Văn Lâm, Đá mỹ nghệ Ninh Vân, Gốm Bồ Bát (Ninh Bình); Đúc đồng Tống Xá, Sơn mài Cát Đằng, Dệt lụa Cổ Chất, Làm kèn đồng Phạm Pháo (Nam Định); Trống Đọi Tam, Dệt lụa Nha Xá (Hà Nam).",
      "weather": "Khí hậu nhiệt đới gió mùa phân hóa 4 mùa rõ rệt:\n- Mùa xuân (tháng 2–4): Tiết trời ấm áp, mưa xuân phơi phới, mùa của các lễ hội tâm linh lớn nhất (Bái Đính, Tam Chúc, Đền Trần, Phủ Dầy).\n- Mùa hè (tháng 5–8): Thời tiết nắng ráo rực rỡ; cuối tháng 5 đến tháng 6 là mùa vàng lúa chín đẹp nhất ở Tam Cốc và mùa bướm rừng Cúc Phương; các bãi biển Thịnh Long, Quất Lâm vào cao điểm đón khách.\n- Mùa thu (tháng 9–11): Khí hậu mát mẻ trong lành, nước sông xanh biếc, thời điểm lý tưởng nhất để ngồi thuyền ngắm Tràng An, Vân Long và Vườn quốc gia Xuân Thủy.\n- Mùa đông (tháng 12–1): Trời se lạnh khô ráo, thích hợp cho các chuyến du ngoạn chiêm bái, ngắm cảnh an tịnh chùa chiền và đón Giáng sinh tại các giáo xứ cổ kính.",
      "craftVillages": [
        {
          "name": "Làng nghề thêu ren Văn Lâm",
          "desc": "Truyền thống thêu tay thủ công hơn 700 năm tinh xảo bên bến đò Tam Cốc."
        },
        {
          "name": "Làng đá mỹ nghệ Ninh Vân",
          "desc": "Cái nôi chế tác đá thủ công truyền thống lớn nhất miền Bắc."
        },
        {
          "name": "Làng gốm Bồ Bát",
          "desc": "Làng gốm cổ cội nguồn của gốm Bát Tràng Hà Nội ngày nay."
        },
        {
          "name": "Làng nghề đúc đồng Tống Xá",
          "desc": "Gần 900 năm đúc tượng đồng, chuông đồng và đồ đồng mỹ nghệ đỉnh cao."
        },
        {
          "name": "Làng nghề sơn mài Cát Đằng",
          "desc": "Nghề sơn son thếp vàng, đồ gỗ sơn mài truyền thống trứ danh."
        },
        {
          "name": "Làng dệt lụa tơ tằm Cổ Chất",
          "desc": "Làng nghề ươm tơ dệt lụa tơ tằm truyền thống vàng óng ven sông Ninh Cơ."
        },
        {
          "name": "Làng làm kèn đồng Phạm Pháo",
          "desc": "Làng nghề độc nhất vô nhị chuyên chế tác và sửa chữa nhạc cụ hơi bằng đồng."
        },
        {
          "name": "Làng chạm bạc Đồng Xâm",
          "desc": "Kỹ thuật chạm khắc bạc mỹ nghệ truyền thống cầu kỳ, tinh xảo."
        }
      ],
      "cuisine": [
        {
          "name": "Thịt dê núi Ninh Bình",
          "desc": "Dê chăn thả trên núi đá vôi, thịt săn chắc, thơm ngọt, chế biến thành dê tái chanh, xào lăn, nướng tảng ăn kèm lá sung."
        },
        {
          "name": "Cơm cháy Ninh Bình",
          "desc": "Cơm nấu ép cháy vàng ruộm giòn tan, rưới sốt tim cật thịt dê đậm đà hoặc chà bông mỡ hành."
        },
        {
          "name": "Phở bò Nam Định",
          "desc": "Món phở gia truyền nức tiếng cả nước với nước dùng hầm xương bò đậm đà thơm gừng nướng, bánh phở mềm mướt."
        },
        {
          "name": "Bánh cuốn Phủ Lý",
          "desc": "Bánh tráng mỏng mềm mướt không nhân rắc hành phi giòn, ăn cùng chả nướng than hoa và nước mắm chua ngọt ấm nóng."
        },
        {
          "name": "Cá kho làng Vũ Đại",
          "desc": "Cá trắm đen kho niêu đất bằng củi nhãn suốt 16 tiếng với riềng, gừng, nước cốt chanh; thịt chắc xương mềm tan."
        },
        {
          "name": "Nem chua Yên Mạc",
          "desc": "Đặc sản tiến vua làm từ thịt mông nạc thái mỏng và bì lợn trộn thính lên men tự nhiên, ăn kèm lá ổi, lá sung."
        },
        {
          "name": "Xíu páo Nam Định",
          "desc": "Bánh nướng vỏ nhiều lớp vàng ươm thơm ngậy, nhân xá xíu, mộc nhĩ và trứng cút đặc trưng phố cổ Thành Nam."
        },
        {
          "name": "Bánh gai Nam Định",
          "desc": "Vỏ bánh đen tuyền dẻo quánh từ lá gai và nếp cái hoa vàng, nhân đỗ xanh, mỡ phần, hạt sen ngọt bùi béo ngậy."
        },
        {
          "name": "Gỏi cá nhệch Kim Sơn",
          "desc": "Cá nhệch tươi ngon bóp thính cuốn lá sung, lá đinh lăng rồi chan nước chẻo nóng hổi đậm đà béo ngậy."
        },
        {
          "name": "Bún đũa Nam Định",
          "desc": "Sợi bún to tròn như chiếc đũa ăn cùng riêu cua đồng ngọt lịm, rau muống chần giòn thơm đậm đà."
        },
        {
          "name": "Ốc núi Cúc Phương",
          "desc": "Ốc sống trong hốc đá vôi ăn rêu và thảo dược, thịt giòn ngọt thơm lừng mùi thuốc bắc tự nhiên."
        },
        {
          "name": "Bánh đa Kiện Khê",
          "desc": "Bánh đa nướng than hoa giòn rụm, rải đều hạt vừng đen và cùi dừa bùi béo."
        },
        {
          "name": "Chuối ngự Đại Hoàng",
          "desc": "Giống chuối tiến vua quả nhỏ vỏ mỏng vàng óng, cuống xanh, hương thơm ngát và vị ngọt thanh quý phái."
        },
        {
          "name": "Rượu nếp Kim Sơn",
          "desc": "Chưng cất từ gạo nếp cái hoa vàng với 36 vị men thuốc bắc gia truyền, nước rượu trong vắt thơm nồng."
        },
        {
          "name": "Mắm cáy đồng bằng",
          "desc": "Mắm chấm truyền thống sánh đỏ au từ cáy tươi giã ủ muối, dậy mùi bùi béo chấm rau muống luộc tuyệt hảo."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội truyền thống Cố đô Hoa Lư",
          "desc": "Tổ chức từ mùng 8 đến 10 tháng 3 âm lịch, tưởng nhớ vua Đinh Tiên Hoàng và vua Lê Đại Hành với các nghi lễ rước nước sông Hoàng Long, tế lễ triều đình và cờ lau tập trận.",
          "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80"
        },
        {
          "name": "Lễ hội Chùa Bái Đính",
          "desc": "Khai hội mùng 6 tháng Giêng kéo dài suốt mùa xuân, đón hàng vạn phật tử hành hương chiêm bái quần thể chùa kỷ lục châu Á.",
          "image": "https://images.unsplash.com/photo-1548013146-72479768bada?w=700&q=80"
        },
        {
          "name": "Lễ hội Tràng An",
          "desc": "Diễn ra giữa tháng 3 âm lịch trên dòng sông Sào Khê, rước kiệu và rước rồng trên hàng trăm thuyền nan rực rỡ sắc màu qua các hang động thủy cốc.",
          "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80"
        },
        {
          "name": "Lễ hội Khai ấn Đền Trần",
          "desc": "Đêm 14 rạng sáng 15 tháng Giêng tại đền Thiên Trường, nghi lễ ban phát lộc ấn cầu quốc thái dân an, công thành danh toại.",
          "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80"
        },
        {
          "name": "Lễ hội Phủ Dầy",
          "desc": "Khai hội mùng 3 đến mùng 8 tháng 3 âm lịch tại Vụ Bản, trung tâm tín ngưỡng thờ Mẫu Tam phủ tôn vinh Thánh Mẫu Liễu Hạnh với lễ rước Mẫu và hát văn hầu đồng.",
          "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80"
        },
        {
          "name": "Lễ hội Chùa Tam Chúc",
          "desc": "Khai hội ngày 12 tháng Giêng tại Ba Sao, đại lễ xuân với nghi thức rước nước thiêng hồ Lục Nhạc và cầu nguyện hòa bình.",
          "image": "https://images.unsplash.com/photo-1548013146-72479768bada?w=700&q=80"
        },
        {
          "name": "Lễ hội Chùa Keo Hành Thiện",
          "desc": "Hội mùa thu tháng 9 âm lịch tưởng nhớ Thiền sư Không Lộ với hội đua thuyền bơi trải trên sông Hồng và các trò chơi dân gian đặc sắc.",
          "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80"
        },
        {
          "name": "Lễ hội Đền Trúc – Ngũ Động Thi Sơn",
          "desc": "Khai hội mùng 6 tháng Giêng đến mùng 10 tháng 2 âm lịch, nổi bật với điệu múa hát Lả Lơi độc đáo giữa rừng trúc ven sông Đáy.",
          "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80"
        },
        {
          "name": "Lễ hội Giáng sinh Phát Diệm & Bùi Chu",
          "desc": "Hoạt động tín ngưỡng và văn hóa linh thiêng, rực rỡ ánh đèn tại các giáo xứ cổ kính, thu hút đông đảo giáo dân và du khách thập phương.",
          "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\nTháng 2–4 phù hợp tham gia các lễ hội lớn; tháng 5–6 thích hợp ngắm mùa lúa chín ở Tam Cốc và mùa bướm Cúc Phương; tháng 9–11 thuận lợi cho du lịch sinh thái, di sản và tham quan các điểm ven biển.\n\n7.2. Phương tiện di chuyển\nĐến Ninh Bình: Có thể sử dụng ô tô cao tốc, tàu hỏa Bắc Nam hoặc xe Limousine từ Hà Nội.\nĐến khu vực Hà Nam cũ: Thuận lợi theo quốc lộ 1A và cao tốc Cầu Giẽ - Ninh Bình.\nĐến khu vực Nam Định cũ: Di chuyển bằng xe khách, tàu hỏa hoặc ô tô theo cao tốc/quốc lộ 21.\nDi chuyển nội tỉnh: Taxi, xe công nghệ, xe máy, xe buýt và thuyền du lịch truyền thống.\n\n7.3. Mạng và Internet\nCác khu vực đô thị và điểm du lịch lớn có hạ tầng viễn thông 4G/5G phát triển. Một số khu vực rừng nguyên sinh, hang động sâu chất lượng kết nối có thể yếu hơn.\n\n7.4. Tiền tệ và chi phí\nSử dụng Việt Nam đồng (VND). Các điểm du lịch, khách sạn đều hỗ trợ thanh toán điện tử; nên chuẩn bị tiền mặt cho dịch vụ thuyền nan, mua đặc sản chợ quê.\n\n7.5. Món ăn và quà tặng nên mua\nThịt dê núi, cơm cháy, phở bò Nam Định, bánh cuốn Phủ Lý, cá kho làng Vũ Đại, xíu páo, nem chua Yên Mạc, bánh gai Nam Định, chuối ngự Đại Hoàng và rượu Kim Sơn.\n\n7.6. Kinh nghiệm thực tế\nNên dành 2–3 ngày cho cụm Tràng An, Tam Cốc, Hoa Lư, Bái Đính; thêm 1–2 ngày nếu muốn khám phá cả Tam Chúc, Phủ Dầy, Đền Trần và biển Xuân Thủy."
    },
    "tourism_types": [
      {
        "code": "HER",
        "name": "Di sản & Văn hóa",
        "icon": "🏛️",
        "priority": 1
      },
      {
        "code": "ECO",
        "name": "Khám phá & Sinh thái",
        "icon": "🌿",
        "priority": 1
      },
      {
        "code": "SEA",
        "name": "Biển & Hải đảo",
        "icon": "🏖️",
        "priority": 2
      },
      {
        "code": "URB",
        "name": "Đô thị & Giải trí",
        "icon": "🏙️",
        "priority": 2
      }
    ]
  },
  {
    "id": 15,
    "name": "Thanh Hóa",
    "location": "Thanh Hóa, Việt Nam",
    "category": "Biển & Đảo",
    "description": "Thanh Hóa là điểm đến có tài nguyên du lịch đa dạng, kết hợp giữa du lịch biển, sinh thái, văn hóa và lịch sử. Nơi đây nổi tiếng với biển Sầm Sơn, Pù Luông, thành Nhà Hồ, khu di tích Lam Kinh và suối cá thần Cẩm Lương.\n\nDu khách có thể lựa chọn nghỉ dưỡng tại các bãi biển, khám phá ruộng bậc thang và bản làng vùng núi, tham quan các di tích lịch sử hoặc tìm hiểu văn hóa của người Thái, Mường và các cộng đồng dân tộc khác.\n\nThanh Hóa là vùng đất có bề dày lịch sử, gắn với nhiều triều đại và nhân vật quan trọng trong lịch sử Việt Nam. Đây là quê hương của nhiều anh hùng dân tộc và là nơi diễn ra nhiều sự kiện quan trọng trong quá trình dựng nước, giữ nước.\n\nKhu vực Lam Sơn gắn với cuộc khởi nghĩa Lam Sơn do Lê Lợi lãnh đạo, mở đầu cho quá trình đánh đuổi quân Minh và thành lập triều Hậu Lê. Thành Nhà Hồ là công trình kiến trúc đá độc đáo, được UNESCO công nhận là Di sản văn hóa thế giới.\n\nNgoài ra, Thanh Hóa còn có các di tích gắn với Bà Triệu, các cuộc kháng chiến và đời sống văn hóa của cư dân vùng Bắc Trung Bộ.\n\nThanh Hóa là nơi sinh sống của nhiều dân tộc như Kinh, Mường, Thái, Mông, Dao và Thổ. Sự đa dạng dân tộc tạo nên nhiều nét văn hóa đặc sắc, thể hiện qua trang phục, kiến trúc nhà ở, dân ca và lễ hội.\n\nNgười Mường có các hình thức diễn xướng dân gian và lễ hội Pôồn Pôông. Người Thái lưu giữ nhà sàn, múa xòe và các làn điệu dân ca. Người Kinh vùng đồng bằng và ven biển có nhiều phong tục gắn với nghề nông nghiệp, đánh bắt và tín ngưỡng thờ thành hoàng.\n\nThanh Hóa còn nổi bật với các loại hình nghệ thuật dân gian như trò Xuân Phả, hò sông Mã, dân ca Đông Anh và các hình thức diễn xướng truyền thống khác.",
    "overview": "Thanh Hóa là điểm đến có tài nguyên du lịch đa dạng, kết hợp giữa du lịch biển, sinh thái, văn hóa và lịch sử. Nơi đây nổi tiếng với biển Sầm Sơn, Pù Luông, thành Nhà Hồ, khu di tích Lam Kinh và suối cá thần Cẩm Lương.\n\nDu khách có thể lựa chọn nghỉ dưỡng tại các bãi biển, khám phá ruộng bậc thang và bản làng vùng núi, tham quan các di tích lịch sử hoặc tìm hiểu văn hóa của người Thái, Mường và các cộng đồng dân tộc khác.",
    "highlights": "[\"Ho Citadel\",\"Bãi biển Sầm Sơn\",\"Bãi biển Hải Tiến\",\"Bãi biển Hải Hòa\",\"Bãi Đông\",\"Khu bảo tồn thiên nhiên Pù Luông\",\"Bản Đôn\",\"Thác Hiêu\",\"Suối cá thần Cẩm Lương\",\"Thành Nhà Hồ\",\"Khu di tích Lam Kinh\",\"Cầu Hàm Rồng\",\"Đền Bà Triệu\",\"Vườn quốc gia Bến En\",\"Hồ Cửa Đạt\",\"Thác Mây\",\"Thác Voi\"]",
    "cuisine": "[\"Nem chua Thanh Hóa\",\"Chả tôm\",\"Bánh gai Tứ Trụ\",\"Bánh răng bừa\",\"Bánh cuốn Thanh Hóa\",\"Gỏi cá nhệch\",\"Canh lá đắng\",\"Mắm tép\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa hè phù hợp với du lịch biển Sầm Sơn, Hải Tiến và Hải Hòa. Mùa thu là thời điểm thuận lợi để khám phá Pù Luông và các vùng núi. Mùa xuân thích hợp tham quan di tích, lễ hội và tìm hiểu văn hóa truyền thống.\n\n7.2. Phương tiện di chuyển\n\nĐến Thanh Hóa: Có thể di chuyển bằng tàu hỏa, xe khách, ô tô cá nhân hoặc máy bay đến sân bay Thọ Xuân.\n\nDi chuyển trong tỉnh: Taxi, xe buýt, xe máy và ô tô cá nhân.\n\nTham quan vùng núi: Nên lựa chọn phương tiện phù hợp với địa hình và điều kiện đường sá.\n\nDu lịch biển: Có thể sử dụng taxi, xe buýt hoặc phương tiện cá nhân để di chuyển giữa các khu nghỉ dưỡng.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều cung cấp dịch vụ tại Thanh Hóa. Khu vực đô thị và điểm du lịch phát triển có kết nối Internet tương đối thuận tiện. Tại một số bản vùng cao, tín hiệu có thể yếu hơn.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Nhiều cơ sở lưu trú và nhà hàng hỗ trợ thanh toán điện tử. Du khách nên chuẩn bị tiền mặt khi mua đặc sản tại chợ địa phương hoặc sử dụng dịch vụ ở vùng nông thôn.\n\n7.5. Những món ăn và đặc sản nên thử\n\nNem chua, chả tôm, bánh gai Tứ Trụ, bánh răng bừa, gỏi cá nhệch và các món hải sản là những lựa chọn nổi bật. Khi đến vùng núi, du khách có thể thưởng thức các món ăn truyền thống của người Thái và người Mường.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội Lam Kinh, lễ hội đền Bà Triệu, lễ hội Pôồn Pôông và các hoạt động văn hóa vùng núi. Trải nghiệm homestay tại Pù Luông, tìm hiểu nhà sàn và thưởng thức ẩm thực bản địa là những hoạt động đáng chú ý.",
    "lat": 19.8078,
    "lng": 105.7766,
    "image_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 4.324.783 người",
    "area": "Khoảng 11.114,71 km²",
    "license_plate": "Nhóm mã 36",
    "phone_code": "237",
    "postal_code": "44000",
    "banner_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85",
    "attractions": [
      {
        "name": "Ho Citadel",
        "address": "Ho Citadel, Tỉnh Thanh Hóa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Explore Vietnam's ancient wonder"
      },
      {
        "name": "Bãi biển Sầm Sơn",
        "address": "Bãi biển Sầm Sơn, Tỉnh Thanh Hóa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Khu du lịch biển nổi tiếng với bãi cát dài, nhiều dịch vụ nghỉ dưỡng và vui chơi."
      },
      {
        "name": "Bãi biển Hải Tiến",
        "address": "Bãi biển Hải Tiến, Tỉnh Thanh Hóa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Điểm nghỉ dưỡng biển với không gian rộng và cảnh quan ven biển."
      },
      {
        "name": "Bãi biển Hải Hòa",
        "address": "Bãi biển Hải Hòa, Tỉnh Thanh Hóa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Bãi biển có cảnh quan tương đối yên bình, phù hợp nghỉ dưỡng."
      },
      {
        "name": "Bãi Đông",
        "address": "Bãi Đông, Tỉnh Thanh Hóa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Điểm du lịch biển nổi bật với bãi cát và cảnh quan tự nhiên."
      },
      {
        "name": "Khu bảo tồn thiên nhiên Pù Luông",
        "address": "Khu bảo tồn thiên nhiên Pù Luông, Tỉnh Thanh Hóa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Nổi bật với ruộng bậc thang, rừng nguyên sinh, thung lũng và bản làng người Thái, Mường."
      },
      {
        "name": "Bản Đôn",
        "address": "Bản Đôn, Tỉnh Thanh Hóa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Điểm du lịch cộng đồng với nhà sàn, ruộng bậc thang và cảnh quan núi rừng."
      },
      {
        "name": "Thác Hiêu",
        "address": "Thác Hiêu, Tỉnh Thanh Hóa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Thác nước tự nhiên nằm giữa khu vực Pù Luông."
      },
      {
        "name": "Suối cá thần Cẩm Lương",
        "address": "Suối cá thần Cẩm Lương, Tỉnh Thanh Hóa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Điểm tham quan nổi tiếng với dòng suối có đàn cá sinh sống quanh năm."
      },
      {
        "name": "Thành Nhà Hồ",
        "address": "Thành Nhà Hồ, Tỉnh Thanh Hóa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Di sản văn hóa thế giới với kiến trúc thành đá độc đáo."
      },
      {
        "name": "Khu di tích Lam Kinh",
        "address": "Khu di tích Lam Kinh, Tỉnh Thanh Hóa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Quần thể di tích gắn với vua Lê Thái Tổ và triều Hậu Lê."
      },
      {
        "name": "Cầu Hàm Rồng",
        "address": "Cầu Hàm Rồng, Tỉnh Thanh Hóa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Công trình giao thông gắn với lịch sử chiến tranh và quá trình bảo vệ miền Bắc."
      },
      {
        "name": "Đền Bà Triệu",
        "address": "Đền Bà Triệu, Tỉnh Thanh Hóa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Di tích tưởng niệm nữ anh hùng Triệu Thị Trinh."
      },
      {
        "name": "Vườn quốc gia Bến En",
        "address": "Vườn quốc gia Bến En, Tỉnh Thanh Hóa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Khu bảo tồn thiên nhiên với hồ nước rộng, đảo và rừng."
      },
      {
        "name": "Hồ Cửa Đạt",
        "address": "Hồ Cửa Đạt, Tỉnh Thanh Hóa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Hồ thủy lợi có cảnh quan núi rừng và mặt nước rộng."
      },
      {
        "name": "Thác Mây",
        "address": "Thác Mây, Tỉnh Thanh Hóa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Thác nước nhiều tầng nằm giữa khu vực núi rừng."
      },
      {
        "name": "Thác Voi",
        "address": "Thác Voi, Tỉnh Thanh Hóa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Điểm tham quan sinh thái nổi bật với cảnh quan tự nhiên."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Thanh Hóa từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Thanh Hóa.\",\"likes\":317,\"shares\":40},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Thanh Hóa\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Thanh Hóa.\",\"likes\":113,\"shares\":65}]",
    "region": "Trung",
    "sections": {
      "lead": "Thanh Hóa là điểm đến có tài nguyên du lịch đa dạng, kết hợp giữa du lịch biển, sinh thái, văn hóa và lịch sử. Nơi đây nổi tiếng với biển Sầm Sơn, Pù Luông, thành Nhà Hồ, khu di tích Lam Kinh và suối cá thần Cẩm Lương.\n\nDu khách có thể lựa chọn nghỉ dưỡng tại các bãi biển, khám phá ruộng bậc thang và bản làng vùng núi, tham quan các di tích lịch sử hoặc tìm hiểu văn hóa của người Thái, Mường và các cộng đồng dân tộc khác.",
      "geography": {
        "location": "Thanh Hóa nằm ở khu vực Bắc Trung Bộ, có vị trí kết nối giữa miền Bắc và miền Trung Việt Nam. Tỉnh tiếp giáp với Lào ở phía tây, có đường bờ biển dài ở phía đông và tiếp giáp với các tỉnh miền núi phía bắc cũng như khu vực Bắc Trung Bộ.",
        "terrain": "Địa hình Thanh Hóa đa dạng, gồm vùng núi cao phía tây, trung du, đồng bằng và dải ven biển. Khu vực miền núi có nhiều rừng tự nhiên, thác nước và bản làng; vùng đồng bằng có hệ thống sông ngòi và đất phù sa; vùng ven biển nổi bật với các bãi tắm và cửa biển.",
        "rivers": "Thanh Hóa có nhiều con sông lớn, trong đó sông Mã và sông Chu là hai hệ thống sông quan trọng. Ngoài ra còn có sông Yên, sông Hoạt và các phụ lưu. Các dòng sông góp phần hình thành vùng đồng bằng rộng lớn, phục vụ sản xuất nông nghiệp và phát triển kinh tế.",
        "origin": "Tên gọi Thanh Hóa xuất hiện trong lịch sử hành chính Việt Nam từ lâu đời, gắn với vùng đất có truyền thống văn hóa và lịch sử đặc sắc. Đây là một trong những địa bàn quan trọng trong quá trình hình thành các triều đại phong kiến và phát triển đất nước."
      },
      "facts": {
        "population": "Khoảng 4.324.783 người",
        "area": "Khoảng 11.114,71 km²",
        "terrain": "Núi cao, trung du, đồng bằng và ven biển",
        "elevation": "Thay đổi lớn theo từng khu vực",
        "licensePlate": "Nhóm mã 36",
        "phoneCode": "237",
        "postalCode": "44000"
      },
      "history": "Thanh Hóa là vùng đất có bề dày lịch sử, gắn với nhiều triều đại và nhân vật quan trọng trong lịch sử Việt Nam. Đây là quê hương của nhiều anh hùng dân tộc và là nơi diễn ra nhiều sự kiện quan trọng trong quá trình dựng nước, giữ nước.\n\nKhu vực Lam Sơn gắn với cuộc khởi nghĩa Lam Sơn do Lê Lợi lãnh đạo, mở đầu cho quá trình đánh đuổi quân Minh và thành lập triều Hậu Lê. Thành Nhà Hồ là công trình kiến trúc đá độc đáo, được UNESCO công nhận là Di sản văn hóa thế giới.\n\nNgoài ra, Thanh Hóa còn có các di tích gắn với Bà Triệu, các cuộc kháng chiến và đời sống văn hóa của cư dân vùng Bắc Trung Bộ.",
      "culture": "Thanh Hóa là nơi sinh sống của nhiều dân tộc như Kinh, Mường, Thái, Mông, Dao và Thổ. Sự đa dạng dân tộc tạo nên nhiều nét văn hóa đặc sắc, thể hiện qua trang phục, kiến trúc nhà ở, dân ca và lễ hội.\n\nNgười Mường có các hình thức diễn xướng dân gian và lễ hội Pôồn Pôông. Người Thái lưu giữ nhà sàn, múa xòe và các làn điệu dân ca. Người Kinh vùng đồng bằng và ven biển có nhiều phong tục gắn với nghề nông nghiệp, đánh bắt và tín ngưỡng thờ thành hoàng.\n\nThanh Hóa còn nổi bật với các loại hình nghệ thuật dân gian như trò Xuân Phả, hò sông Mã, dân ca Đông Anh và các hình thức diễn xướng truyền thống khác.",
      "weather": "Thanh Hóa có khí hậu nhiệt đới gió mùa, chịu ảnh hưởng của cả khí hậu miền Bắc và Bắc Trung Bộ.\n\nMùa xuân (tháng 2–4): Thời tiết tương đối dễ chịu, phù hợp tham quan di tích và lễ hội.\n\nMùa hè (tháng 5–8): Nắng nóng, thích hợp du lịch biển nhưng cần chú ý thời tiết và bão.\n\nMùa thu (tháng 9–11): Thời tiết thường mát hơn, phù hợp khám phá Pù Luông và các khu sinh thái.\n\nMùa đông (tháng 12–1): Khu vực đồng bằng và ven biển có thời tiết lạnh; vùng núi có thể lạnh hơn.",
      "cuisine": [
        {
          "name": "Nem chua Thanh Hóa",
          "desc": "Món ăn lên men từ thịt lợn, có vị chua và thơm đặc trưng."
        },
        {
          "name": "Chả tôm",
          "desc": "Món ăn chế biến từ tôm, thịt và các nguyên liệu được cuốn trong bánh phở rồi nướng."
        },
        {
          "name": "Bánh gai Tứ Trụ",
          "desc": "Món bánh truyền thống có lớp vỏ làm từ lá gai và nhân đậu xanh."
        },
        {
          "name": "Bánh răng bừa",
          "desc": "Bánh làm từ bột gạo, có nhân thịt và mộc nhĩ."
        },
        {
          "name": "Bánh cuốn Thanh Hóa",
          "desc": "Bánh cuốn mềm, thường ăn kèm nước chấm và các loại chả."
        },
        {
          "name": "Gỏi cá nhệch",
          "desc": "Món ăn đặc trưng của vùng ven biển."
        },
        {
          "name": "Canh lá đắng",
          "desc": "Món ăn dân dã của một số cộng đồng vùng núi."
        },
        {
          "name": "Mắm tép",
          "desc": "Sản phẩm truyền thống được chế biến từ tép và gia vị."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Lam Kinh",
          "desc": "Gắn với cuộc khởi nghĩa Lam Sơn và triều Hậu Lê.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Bà Triệu",
          "desc": "Tưởng nhớ nữ anh hùng Triệu Thị Trinh.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Pôồn Pôông",
          "desc": "Lễ hội văn hóa truyền thống của người Mường.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Sòng",
          "desc": "Hoạt động tín ngưỡng nổi bật gắn với thờ Mẫu.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội cầu phúc đền Độc Cước",
          "desc": "Gắn với đời sống tín ngưỡng của cư dân vùng biển.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Cửa Đặt",
          "desc": "Lễ hội truyền thống gắn với tín ngưỡng và đời sống cộng đồng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa hè phù hợp với du lịch biển Sầm Sơn, Hải Tiến và Hải Hòa. Mùa thu là thời điểm thuận lợi để khám phá Pù Luông và các vùng núi. Mùa xuân thích hợp tham quan di tích, lễ hội và tìm hiểu văn hóa truyền thống.\n\n7.2. Phương tiện di chuyển\n\nĐến Thanh Hóa: Có thể di chuyển bằng tàu hỏa, xe khách, ô tô cá nhân hoặc máy bay đến sân bay Thọ Xuân.\n\nDi chuyển trong tỉnh: Taxi, xe buýt, xe máy và ô tô cá nhân.\n\nTham quan vùng núi: Nên lựa chọn phương tiện phù hợp với địa hình và điều kiện đường sá.\n\nDu lịch biển: Có thể sử dụng taxi, xe buýt hoặc phương tiện cá nhân để di chuyển giữa các khu nghỉ dưỡng.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều cung cấp dịch vụ tại Thanh Hóa. Khu vực đô thị và điểm du lịch phát triển có kết nối Internet tương đối thuận tiện. Tại một số bản vùng cao, tín hiệu có thể yếu hơn.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Nhiều cơ sở lưu trú và nhà hàng hỗ trợ thanh toán điện tử. Du khách nên chuẩn bị tiền mặt khi mua đặc sản tại chợ địa phương hoặc sử dụng dịch vụ ở vùng nông thôn.\n\n7.5. Những món ăn và đặc sản nên thử\n\nNem chua, chả tôm, bánh gai Tứ Trụ, bánh răng bừa, gỏi cá nhệch và các món hải sản là những lựa chọn nổi bật. Khi đến vùng núi, du khách có thể thưởng thức các món ăn truyền thống của người Thái và người Mường.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội Lam Kinh, lễ hội đền Bà Triệu, lễ hội Pôồn Pôông và các hoạt động văn hóa vùng núi. Trải nghiệm homestay tại Pù Luông, tìm hiểu nhà sàn và thưởng thức ẩm thực bản địa là những hoạt động đáng chú ý."
    },
    "tourism_types": "[{\"code\":\"SEA\",\"name\":\"Biển & Hải đảo\",\"icon\":\"🏖️\",\"priority\":1},{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1}]"
  },
  {
    "id": 16,
    "name": "Nghệ An",
    "location": "Nghệ An, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "description": "Nghệ An là điểm đến có sự kết hợp giữa du lịch biển, du lịch sinh thái, khám phá văn hóa và tham quan di tích lịch sử. Nơi đây nổi tiếng với quê hương Chủ tịch Hồ Chí Minh, biển Cửa Lò, vườn quốc gia Pù Mát và nhiều bản làng vùng cao.\n\nDu khách có thể lựa chọn nghỉ dưỡng tại các bãi biển, khám phá rừng nguyên sinh, tìm hiểu văn hóa của các dân tộc Thái, Thổ, Mông và thưởng thức những món ăn đặc trưng của xứ Nghệ.\n\nNghệ An là vùng đất có lịch sử lâu đời, gắn với quá trình dựng nước và giữ nước của dân tộc. Đây là quê hương của nhiều nhân vật lịch sử, nhà văn hóa và danh nhân nổi tiếng.\n\nĐặc biệt, làng Sen thuộc khu vực Kim Liên là quê hương của Chủ tịch Hồ Chí Minh. Khu di tích Kim Liên lưu giữ nhiều hiện vật, tư liệu và không gian sinh hoạt gắn với thời niên thiếu của Người.\n\nNghệ An cũng là địa bàn có truyền thống đấu tranh cách mạng mạnh mẽ, nổi bật với phong trào Xô viết Nghệ Tĩnh năm 1930–1931. Các di tích lịch sử tại địa phương giúp du khách tìm hiểu về tinh thần đấu tranh của nhân dân trong thời kỳ đầu của phong trào cách mạng.\n\nNghệ An có bản sắc văn hóa phong phú, được hình thành từ sự giao thoa giữa cư dân đồng bằng, ven biển và miền núi. Các cộng đồng dân tộc như Kinh, Thái, Thổ, Mông, Khơ Mú và Ơ Đu tạo nên sự đa dạng về phong tục, ngôn ngữ, trang phục và nghệ thuật dân gian.\n\nDân ca ví, giặm Nghệ Tĩnh là loại hình nghệ thuật truyền thống nổi tiếng, phản ánh đời sống lao động, tình cảm gia đình và tình yêu quê hương. Loại hình nghệ thuật này đã được UNESCO ghi danh là Di sản văn hóa phi vật thể đại diện của nhân loại.\n\nỞ khu vực miền núi, người Thái lưu giữ nhà sàn, múa xòe và các làn điệu dân ca. Người Mông có nghề thêu, dệt vải và các lễ hội truyền thống. Vùng ven biển có văn hóa ngư dân, nghề đánh bắt và chế biến hải sản.",
    "overview": "Nghệ An là điểm đến có sự kết hợp giữa du lịch biển, du lịch sinh thái, khám phá văn hóa và tham quan di tích lịch sử. Nơi đây nổi tiếng với quê hương Chủ tịch Hồ Chí Minh, biển Cửa Lò, vườn quốc gia Pù Mát và nhiều bản làng vùng cao.\n\nDu khách có thể lựa chọn nghỉ dưỡng tại các bãi biển, khám phá rừng nguyên sinh, tìm hiểu văn hóa của các dân tộc Thái, Thổ, Mông và thưởng thức những món ăn đặc trưng của xứ Nghệ.",
    "highlights": "[\"Biển Cửa Lò\",\"Đảo Lan Châu\",\"Đảo Ngư\",\"Biển Quỳnh\",\"Khu di tích Kim Liên\",\"Làng Sen\",\"Làng Hoàng Trù\",\"Quảng trường Hồ Chí Minh\",\"Vườn quốc gia Pù Mát\",\"Thác Khe Kèm\",\"Sông Giăng\",\"Bản làng người Thái\",\"Đền Cuông\",\"Đền Cờn\",\"Đồi chè Thanh Chương\",\"Hang Bua\"]",
    "cuisine": "[\"Cháo lươn Nghệ An\",\"Súp lươn\",\"Bánh mướt\",\"Nhút Thanh Chương\",\"Tương Nam Đàn\",\"Cam Xã Đoài\",\"Mực nhảy Cửa Lò\",\"Bánh đa xúc hến\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa hè phù hợp với du lịch biển Cửa Lò và các bãi biển khác, nhưng cần theo dõi dự báo bão. Mùa xuân thích hợp tham quan Kim Liên và các lễ hội. Mùa thu thuận lợi cho khám phá Pù Mát và các vùng núi.\n\n7.2. Phương tiện di chuyển\n\nĐến Nghệ An: Có thể di chuyển bằng máy bay đến sân bay Vinh, tàu hỏa, xe khách hoặc ô tô cá nhân.\n\nDi chuyển trong tỉnh: Taxi, xe buýt, xe máy và ô tô cá nhân.\n\nTham quan vùng núi: Nên lựa chọn phương tiện phù hợp và dành đủ thời gian di chuyển.\n\nDu lịch biển: Có thể sử dụng taxi, xe buýt hoặc phương tiện cá nhân để đến các khu nghỉ dưỡng.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều có dịch vụ tại Nghệ An. Kết nối Internet tương đối thuận tiện ở khu vực đô thị và các điểm du lịch lớn. Một số bản làng miền núi có thể có sóng yếu, vì vậy nên tải trước bản đồ ngoại tuyến.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Các khách sạn, nhà hàng và cơ sở kinh doanh lớn thường hỗ trợ thanh toán điện tử. Du khách nên mang theo tiền mặt khi tham quan chợ truyền thống, bản làng và các điểm du lịch xa trung tâm.\n\n7.5. Những món ăn và đặc sản nên thử\n\nCháo lươn, súp lươn, bánh mướt, nhút Thanh Chương, tương Nam Đàn, cam Xã Đoài và hải sản Cửa Lò là những món đặc trưng nên thử. Các sản phẩm nông nghiệp và đặc sản địa phương cũng phù hợp làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội Làng Sen, lễ hội đền Cuông, đền Cờn và các lễ hội cầu ngư. Ngoài ra, trải nghiệm nghe dân ca ví, giặm, tham quan bản làng người Thái và khám phá vườn quốc gia Pù Mát là những hoạt động đáng chú ý.\n\nCác địa điểm, món ăn và lễ hội trong nhóm này được tổng hợp từ các trang du lịch địa phương và Gody; số liệu diện tích, dân số được đối chiếu theo danh mục đơn vị hành chính sau sắp xếp.\n\ngody.vn+7\n\nNHÓM TIẾP THEO: HÀ TĨNH, QUẢNG TRỊ, THÀNH PHỐ HUẾ VÀ THÀNH PHỐ ĐÀ NẴNG",
    "lat": 18.6796,
    "lng": 105.6813,
    "image_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 3.831.694 người",
    "area": "Khoảng 16.486,49 km²",
    "license_plate": "Nhóm mã 37",
    "phone_code": "238",
    "postal_code": "46000",
    "banner_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85",
    "attractions": [
      {
        "name": "Biển Cửa Lò",
        "address": "Biển Cửa Lò, Tỉnh Nghệ An",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Bãi biển nổi tiếng với bờ cát dài, nước biển và các dịch vụ nghỉ dưỡng."
      },
      {
        "name": "Đảo Lan Châu",
        "address": "Đảo Lan Châu, Tỉnh Nghệ An",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Điểm tham quan gần bờ biển Cửa Lò, có cảnh quan đá và biển."
      },
      {
        "name": "Đảo Ngư",
        "address": "Đảo Ngư, Tỉnh Nghệ An",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Khu vực đảo có cảnh quan tự nhiên và giá trị tâm linh."
      },
      {
        "name": "Biển Quỳnh",
        "address": "Biển Quỳnh, Tỉnh Nghệ An",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Khu vực ven biển có cảnh quan tự nhiên và các điểm tham quan cộng đồng."
      },
      {
        "name": "Khu di tích Kim Liên",
        "address": "Khu di tích Kim Liên, Tỉnh Nghệ An",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Quần thể di tích gắn với quê hương và tuổi thơ của Chủ tịch Hồ Chí Minh."
      },
      {
        "name": "Làng Sen",
        "address": "Làng Sen, Tỉnh Nghệ An",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Nơi lưu giữ ngôi nhà và không gian sinh hoạt của gia đình Chủ tịch Hồ Chí Minh."
      },
      {
        "name": "Làng Hoàng Trù",
        "address": "Làng Hoàng Trù, Tỉnh Nghệ An",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Quê ngoại của Chủ tịch Hồ Chí Minh, có giá trị lịch sử và văn hóa."
      },
      {
        "name": "Quảng trường Hồ Chí Minh",
        "address": "Quảng trường Hồ Chí Minh, Tỉnh Nghệ An",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Không gian tưởng niệm và sinh hoạt văn hóa tại trung tâm thành phố Vinh."
      },
      {
        "name": "Vườn quốc gia Pù Mát",
        "address": "Vườn quốc gia Pù Mát, Tỉnh Nghệ An",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Khu bảo tồn thiên nhiên rộng lớn, có hệ sinh thái rừng nhiệt đới và nhiều loài động thực vật quý."
      },
      {
        "name": "Thác Khe Kèm",
        "address": "Thác Khe Kèm, Tỉnh Nghệ An",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Thác nước nổi bật nằm trong khu vực vườn quốc gia Pù Mát."
      },
      {
        "name": "Sông Giăng",
        "address": "Sông Giăng, Tỉnh Nghệ An",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Dòng sông có cảnh quan núi rừng, phù hợp với hoạt động khám phá sinh thái."
      },
      {
        "name": "Bản làng người Thái",
        "address": "Bản làng người Thái, Tỉnh Nghệ An",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Nơi du khách có thể tìm hiểu nhà sàn, văn hóa ẩm thực và các điệu múa truyền thống."
      },
      {
        "name": "Đền Cuông",
        "address": "Đền Cuông, Tỉnh Nghệ An",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Di tích tâm linh gắn với truyền thuyết An Dương Vương."
      },
      {
        "name": "Đền Cờn",
        "address": "Đền Cờn, Tỉnh Nghệ An",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Di tích tín ngưỡng nổi tiếng của cư dân ven biển."
      },
      {
        "name": "Đồi chè Thanh Chương",
        "address": "Đồi chè Thanh Chương, Tỉnh Nghệ An",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Cảnh quan đồi chè xanh trên các đảo nhỏ giữa hồ nước."
      },
      {
        "name": "Hang Bua",
        "address": "Hang Bua, Tỉnh Nghệ An",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Hang động tự nhiên gắn với truyền thuyết và đời sống văn hóa địa phương."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Nghệ An từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Nghệ An.\",\"likes\":261,\"shares\":43},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Nghệ An\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Nghệ An.\",\"likes\":241,\"shares\":77}]",
    "region": "Trung",
    "sections": {
      "lead": "Nghệ An là điểm đến có sự kết hợp giữa du lịch biển, du lịch sinh thái, khám phá văn hóa và tham quan di tích lịch sử. Nơi đây nổi tiếng với quê hương Chủ tịch Hồ Chí Minh, biển Cửa Lò, vườn quốc gia Pù Mát và nhiều bản làng vùng cao.\n\nDu khách có thể lựa chọn nghỉ dưỡng tại các bãi biển, khám phá rừng nguyên sinh, tìm hiểu văn hóa của các dân tộc Thái, Thổ, Mông và thưởng thức những món ăn đặc trưng của xứ Nghệ.",
      "geography": {
        "location": "Nghệ An nằm ở khu vực Bắc Trung Bộ, có diện tích rộng và vị trí kết nối giữa miền Bắc với miền Trung. Tỉnh có đường biên giới tiếp giáp Lào ở phía tây và đường bờ biển dài ở phía đông. Đây là địa phương có vai trò quan trọng về kinh tế, giao thông và quốc phòng của khu vực Bắc Trung Bộ.",
        "terrain": "Địa hình Nghệ An gồm vùng núi cao ở phía tây, trung du, đồng bằng và dải ven biển ở phía đông. Khu vực miền núi có rừng tự nhiên, thung lũng và các bản làng dân tộc; vùng đồng bằng có đất phù sa và các đô thị; vùng ven biển có nhiều bãi tắm và cửa sông.",
        "rivers": "Nghệ An có hệ thống sông ngòi phong phú, nổi bật là sông Lam, sông Hiếu, sông Con và nhiều phụ lưu. Sông Lam có vai trò quan trọng trong lịch sử, văn hóa và sản xuất nông nghiệp của địa phương.",
        "origin": "Tên gọi Nghệ An xuất hiện từ thời phong kiến, gắn với lịch sử hình thành và phát triển của vùng đất phía nam xứ Thanh. Đây là vùng đất có truyền thống văn hóa, khoa bảng và lịch sử đấu tranh cách mạng lâu đời."
      },
      "facts": {
        "population": "Khoảng 3.831.694 người",
        "area": "Khoảng 16.486,49 km²",
        "terrain": "Núi cao, trung du, đồng bằng và ven biển",
        "elevation": "Thay đổi lớn theo từng khu vực",
        "licensePlate": "Nhóm mã 37",
        "phoneCode": "238",
        "postalCode": "46000"
      },
      "history": "Nghệ An là vùng đất có lịch sử lâu đời, gắn với quá trình dựng nước và giữ nước của dân tộc. Đây là quê hương của nhiều nhân vật lịch sử, nhà văn hóa và danh nhân nổi tiếng.\n\nĐặc biệt, làng Sen thuộc khu vực Kim Liên là quê hương của Chủ tịch Hồ Chí Minh. Khu di tích Kim Liên lưu giữ nhiều hiện vật, tư liệu và không gian sinh hoạt gắn với thời niên thiếu của Người.\n\nNghệ An cũng là địa bàn có truyền thống đấu tranh cách mạng mạnh mẽ, nổi bật với phong trào Xô viết Nghệ Tĩnh năm 1930–1931. Các di tích lịch sử tại địa phương giúp du khách tìm hiểu về tinh thần đấu tranh của nhân dân trong thời kỳ đầu của phong trào cách mạng.",
      "culture": "Nghệ An có bản sắc văn hóa phong phú, được hình thành từ sự giao thoa giữa cư dân đồng bằng, ven biển và miền núi. Các cộng đồng dân tộc như Kinh, Thái, Thổ, Mông, Khơ Mú và Ơ Đu tạo nên sự đa dạng về phong tục, ngôn ngữ, trang phục và nghệ thuật dân gian.\n\nDân ca ví, giặm Nghệ Tĩnh là loại hình nghệ thuật truyền thống nổi tiếng, phản ánh đời sống lao động, tình cảm gia đình và tình yêu quê hương. Loại hình nghệ thuật này đã được UNESCO ghi danh là Di sản văn hóa phi vật thể đại diện của nhân loại.\n\nỞ khu vực miền núi, người Thái lưu giữ nhà sàn, múa xòe và các làn điệu dân ca. Người Mông có nghề thêu, dệt vải và các lễ hội truyền thống. Vùng ven biển có văn hóa ngư dân, nghề đánh bắt và chế biến hải sản.",
      "weather": "Nghệ An có khí hậu nhiệt đới gió mùa, chịu ảnh hưởng của gió Lào khô nóng vào mùa hè và gió mùa Đông Bắc vào mùa đông.\n\nMùa xuân (tháng 2–4): Thời tiết tương đối dễ chịu, phù hợp tham quan di tích và các điểm du lịch văn hóa.\n\nMùa hè (tháng 5–8): Nắng nóng, thích hợp du lịch biển nhưng cần chú ý thời tiết khắc nghiệt và nguy cơ bão.\n\nMùa thu (tháng 9–11): Thời tiết thường dịu hơn, phù hợp khám phá sinh thái và vùng núi.\n\nMùa đông (tháng 12–1): Trời lạnh, đặc biệt tại các khu vực miền núi.",
      "cuisine": [
        {
          "name": "Cháo lươn Nghệ An",
          "desc": "Món ăn nổi tiếng với lươn được chế biến đậm vị, kết hợp nghệ, hành và các loại gia vị."
        },
        {
          "name": "Súp lươn",
          "desc": "Món ăn có nước dùng đậm đà, thường ăn cùng bánh mì hoặc bánh mướt."
        },
        {
          "name": "Bánh mướt",
          "desc": "Bánh làm từ bột gạo, mềm và thường ăn cùng thịt nướng, giò hoặc nước chấm."
        },
        {
          "name": "Nhút Thanh Chương",
          "desc": "Món ăn lên men từ mít non, có vị chua đặc trưng."
        },
        {
          "name": "Tương Nam Đàn",
          "desc": "Sản phẩm truyền thống được chế biến từ đậu tương."
        },
        {
          "name": "Cam Xã Đoài",
          "desc": "Đặc sản trái cây nổi tiếng với hương thơm và vị ngọt."
        },
        {
          "name": "Mực nhảy Cửa Lò",
          "desc": "Hải sản nổi tiếng tại vùng biển Cửa Lò."
        },
        {
          "name": "Bánh đa xúc hến",
          "desc": "Món ăn dân dã thường được dùng cùng bánh đa giòn."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội đền Cuông",
          "desc": "Gắn với truyền thuyết An Dương Vương và đời sống tín ngưỡng địa phương.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Cờn",
          "desc": "Một trong những lễ hội tâm linh nổi tiếng của vùng ven biển.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Quả Sơn",
          "desc": "Gắn với việc tưởng nhớ danh tướng Lý Nhật Quang.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội Hang Bua",
          "desc": "Hoạt động văn hóa truyền thống của cộng đồng dân tộc vùng núi.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội Làng Sen",
          "desc": "Sự kiện văn hóa gắn với quê hương Chủ tịch Hồ Chí Minh.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội cầu ngư",
          "desc": "Lễ hội của cư dân ven biển, thể hiện mong ước về một mùa đánh bắt thuận lợi.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa hè phù hợp với du lịch biển Cửa Lò và các bãi biển khác, nhưng cần theo dõi dự báo bão. Mùa xuân thích hợp tham quan Kim Liên và các lễ hội. Mùa thu thuận lợi cho khám phá Pù Mát và các vùng núi.\n\n7.2. Phương tiện di chuyển\n\nĐến Nghệ An: Có thể di chuyển bằng máy bay đến sân bay Vinh, tàu hỏa, xe khách hoặc ô tô cá nhân.\n\nDi chuyển trong tỉnh: Taxi, xe buýt, xe máy và ô tô cá nhân.\n\nTham quan vùng núi: Nên lựa chọn phương tiện phù hợp và dành đủ thời gian di chuyển.\n\nDu lịch biển: Có thể sử dụng taxi, xe buýt hoặc phương tiện cá nhân để đến các khu nghỉ dưỡng.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều có dịch vụ tại Nghệ An. Kết nối Internet tương đối thuận tiện ở khu vực đô thị và các điểm du lịch lớn. Một số bản làng miền núi có thể có sóng yếu, vì vậy nên tải trước bản đồ ngoại tuyến.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Các khách sạn, nhà hàng và cơ sở kinh doanh lớn thường hỗ trợ thanh toán điện tử. Du khách nên mang theo tiền mặt khi tham quan chợ truyền thống, bản làng và các điểm du lịch xa trung tâm.\n\n7.5. Những món ăn và đặc sản nên thử\n\nCháo lươn, súp lươn, bánh mướt, nhút Thanh Chương, tương Nam Đàn, cam Xã Đoài và hải sản Cửa Lò là những món đặc trưng nên thử. Các sản phẩm nông nghiệp và đặc sản địa phương cũng phù hợp làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội Làng Sen, lễ hội đền Cuông, đền Cờn và các lễ hội cầu ngư. Ngoài ra, trải nghiệm nghe dân ca ví, giặm, tham quan bản làng người Thái và khám phá vườn quốc gia Pù Mát là những hoạt động đáng chú ý.\n\nCác địa điểm, món ăn và lễ hội trong nhóm này được tổng hợp từ các trang du lịch địa phương và Gody; số liệu diện tích, dân số được đối chiếu theo danh mục đơn vị hành chính sau sắp xếp.\n\ngody.vn+7\n\nNHÓM TIẾP THEO: HÀ TĨNH, QUẢNG TRỊ, THÀNH PHỐ HUẾ VÀ THÀNH PHỐ ĐÀ NẴNG"
    },
    "tourism_types": "[{\"code\":\"SEA\",\"name\":\"Biển & Hải đảo\",\"icon\":\"🏖️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":2}]"
  },
  {
    "id": 17,
    "name": "Hà Tĩnh",
    "location": "Hà Tĩnh, Việt Nam",
    "category": "Biển & Đảo",
    "description": "Hà Tĩnh là điểm đến có sự kết hợp giữa du lịch biển, du lịch sinh thái, tham quan di tích lịch sử và khám phá văn hóa địa phương. Nơi đây nổi tiếng với biển Thiên Cầm, hồ Kẻ Gỗ, núi Hồng Lĩnh, chùa Hương Tích và khu di tích Ngã ba Đồng Lộc.\n\nDu khách đến Hà Tĩnh có thể tận hưởng không gian biển yên bình, khám phá những vùng núi xanh mát, tìm hiểu lịch sử cách mạng và thưởng thức các món ăn mang đậm hương vị miền Trung.\n\nHà Tĩnh là vùng đất có truyền thống lịch sử lâu đời, gắn với nhiều nhân vật nổi tiếng và những sự kiện quan trọng trong lịch sử Việt Nam. Đây là quê hương của nhiều nhà yêu nước, danh nhân văn hóa và các nhân vật có đóng góp lớn cho đất nước.\n\nTrong thời kỳ kháng chiến chống Mỹ, Ngã ba Đồng Lộc là một địa danh có ý nghĩa đặc biệt. Đây là tuyến giao thông chiến lược, nơi nhiều thanh niên xung phong đã hy sinh khi làm nhiệm vụ bảo đảm giao thông cho chiến trường miền Nam.\n\nHà Tĩnh cũng gắn với tên tuổi của Đại thi hào Nguyễn Du, tác giả Truyện Kiều, và Đại danh y Hải Thượng Lãn Ông Lê Hữu Trác. Các khu di tích liên quan đến những nhân vật này là điểm đến có giá trị văn hóa và giáo dục lịch sử.\n\nHà Tĩnh có bản sắc văn hóa đặc trưng của vùng Bắc Trung Bộ, nổi bật với truyền thống hiếu học, tinh thần vượt khó và sự gắn bó với quê hương. Các loại hình dân ca, ví giặm, hò và những sinh hoạt văn hóa cộng đồng được lưu truyền qua nhiều thế hệ.\n\nDân ca ví, giặm Nghệ Tĩnh là loại hình nghệ thuật truyền thống tiêu biểu, phản ánh đời sống lao động và tình cảm của người dân. Ngoài ra, các lễ hội dân gian, tín ngưỡng thờ thành hoàng và phong tục của cư dân ven biển cũng góp phần tạo nên sự phong phú trong văn hóa địa phương.",
    "overview": "Hà Tĩnh là điểm đến có sự kết hợp giữa du lịch biển, du lịch sinh thái, tham quan di tích lịch sử và khám phá văn hóa địa phương. Nơi đây nổi tiếng với biển Thiên Cầm, hồ Kẻ Gỗ, núi Hồng Lĩnh, chùa Hương Tích và khu di tích Ngã ba Đồng Lộc.\n\nDu khách đến Hà Tĩnh có thể tận hưởng không gian biển yên bình, khám phá những vùng núi xanh mát, tìm hiểu lịch sử cách mạng và thưởng thức các món ăn mang đậm hương vị miền Trung.",
    "highlights": "[\"Biển Thiên Cầm\",\"Biển Xuân Thành\",\"Biển Thạch Hải\",\"Biển Kỳ Xuân\",\"Chùa Hương Tích\",\"Núi Hồng Lĩnh\",\"Chùa Thiên Tượng\",\"Ngã ba Đồng Lộc\",\"Khu di tích Hải Thượng Lãn Ông\",\"Khu di tích Nguyễn Du\",\"Vườn quốc gia Vũ Quang\",\"Hồ Kẻ Gỗ\",\"Hồ Trại Tiểu\",\"Đồi chè Kỳ Trung\"]",
    "cuisine": "[\"Kẹo cu đơ\",\"Ram bánh mướt\",\"Cháo canh\",\"Gỏi cá đục\",\"Mực nhảy\",\"Bánh bèo Hà Tĩnh\",\"Hến sông La\",\"Bánh đa vừng\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa hè phù hợp với các chuyến du lịch biển, đặc biệt tại Thiên Cầm, Xuân Thành và Thạch Hải. Mùa xuân thuận lợi cho việc tham quan chùa Hương Tích và các lễ hội. Du khách nên chú ý mùa mưa bão vào khoảng cuối năm và theo dõi dự báo thời tiết trước khi đi.\n\n7.2. Phương tiện di chuyển\n\nĐến Hà Tĩnh: Có thể đi bằng xe khách, tàu hỏa hoặc ô tô cá nhân. Du khách đi máy bay có thể lựa chọn sân bay phù hợp ở khu vực lân cận rồi tiếp tục di chuyển đường bộ.\n\nDi chuyển trong tỉnh: Taxi, xe máy, xe buýt và ô tô cá nhân.\n\nTham quan vùng núi: Nên chuẩn bị phương tiện phù hợp và kiểm tra điều kiện đường sá trước khi đi.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều có dịch vụ tại Hà Tĩnh. Khu vực đô thị, khách sạn và điểm du lịch chính thường có kết nối Internet. Ở một số vùng núi và khu vực rừng tự nhiên, tín hiệu có thể yếu hơn.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể thanh toán bằng tiền mặt, chuyển khoản hoặc thẻ tại những cơ sở có hỗ trợ. Nên chuẩn bị tiền mặt khi tham quan các khu vực nông thôn, chợ truyền thống và điểm du lịch xa trung tâm.\n\n7.5. Những món ăn và đặc sản nên thử\n\nKẹo cu đơ, ram bánh mướt, cháo canh, gỏi cá đục, mực nhảy và bánh đa vừng là những món ăn nổi bật. Du khách có thể mua kẹo cu đơ và các sản phẩm địa phương làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội chùa Hương Tích, tìm hiểu di tích Hải Thượng Lãn Ông và trải nghiệm văn hóa dân ca ví, giặm. Các hoạt động tham quan làng quê, thưởng thức ẩm thực và khám phá vùng biển cũng rất đáng chú ý.",
    "lat": 18.3559,
    "lng": 105.9059,
    "image_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 1.622.901 người",
    "area": "Khoảng 5.994,45 km²",
    "license_plate": "Nhóm mã 38",
    "phone_code": "239",
    "postal_code": "48000",
    "banner_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85",
    "attractions": [
      {
        "name": "Biển Thiên Cầm",
        "address": "Biển Thiên Cầm, Tỉnh Hà Tĩnh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Bãi biển nổi tiếng với bờ cát dài, nước biển và cảnh quan núi bao quanh."
      },
      {
        "name": "Biển Xuân Thành",
        "address": "Biển Xuân Thành, Tỉnh Hà Tĩnh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Điểm nghỉ dưỡng ven biển với không gian tương đối yên bình."
      },
      {
        "name": "Biển Thạch Hải",
        "address": "Biển Thạch Hải, Tỉnh Hà Tĩnh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Bãi biển phù hợp cho hoạt động nghỉ dưỡng và khám phá cảnh quan."
      },
      {
        "name": "Biển Kỳ Xuân",
        "address": "Biển Kỳ Xuân, Tỉnh Hà Tĩnh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Điểm đến ven biển có cảnh quan tự nhiên và các hoạt động du lịch địa phương."
      },
      {
        "name": "Chùa Hương Tích",
        "address": "Chùa Hương Tích, Tỉnh Hà Tĩnh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Quần thể chùa nằm trên núi Hồng Lĩnh, nổi tiếng với cảnh quan núi rừng và giá trị tín ngưỡng."
      },
      {
        "name": "Núi Hồng Lĩnh",
        "address": "Núi Hồng Lĩnh, Tỉnh Hà Tĩnh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Dãy núi nổi tiếng gắn với nhiều truyền thuyết và di tích văn hóa."
      },
      {
        "name": "Chùa Thiên Tượng",
        "address": "Chùa Thiên Tượng, Tỉnh Hà Tĩnh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Điểm tham quan tâm linh nằm trong không gian núi rừng."
      },
      {
        "name": "Ngã ba Đồng Lộc",
        "address": "Ngã ba Đồng Lộc, Tỉnh Hà Tĩnh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Di tích lịch sử gắn với sự hy sinh của lực lượng thanh niên xung phong trong kháng chiến chống Mỹ."
      },
      {
        "name": "Khu di tích Hải Thượng Lãn Ông",
        "address": "Khu di tích Hải Thượng Lãn Ông, Tỉnh Hà Tĩnh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Quần thể di tích tưởng niệm Đại danh y Lê Hữu Trác."
      },
      {
        "name": "Khu di tích Nguyễn Du",
        "address": "Khu di tích Nguyễn Du, Tỉnh Hà Tĩnh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Địa điểm tìm hiểu cuộc đời và sự nghiệp của Đại thi hào Nguyễn Du."
      },
      {
        "name": "Vườn quốc gia Vũ Quang",
        "address": "Vườn quốc gia Vũ Quang, Tỉnh Hà Tĩnh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Khu bảo tồn thiên nhiên có hệ sinh thái rừng phong phú."
      },
      {
        "name": "Hồ Kẻ Gỗ",
        "address": "Hồ Kẻ Gỗ, Tỉnh Hà Tĩnh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Hồ nước lớn nằm giữa không gian rừng núi, phù hợp tham quan và nghỉ dưỡng."
      },
      {
        "name": "Hồ Trại Tiểu",
        "address": "Hồ Trại Tiểu, Tỉnh Hà Tĩnh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Khu du lịch sinh thái có cảnh quan mặt nước và núi đồi."
      },
      {
        "name": "Đồi chè Kỳ Trung",
        "address": "Đồi chè Kỳ Trung, Tỉnh Hà Tĩnh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Khu vực trồng chè với cảnh quan xanh mát."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Hà Tĩnh từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Hà Tĩnh.\",\"likes\":389,\"shares\":71},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Hà Tĩnh\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Hà Tĩnh.\",\"likes\":212,\"shares\":37}]",
    "region": "Trung",
    "sections": {
      "lead": "Hà Tĩnh là điểm đến có sự kết hợp giữa du lịch biển, du lịch sinh thái, tham quan di tích lịch sử và khám phá văn hóa địa phương. Nơi đây nổi tiếng với biển Thiên Cầm, hồ Kẻ Gỗ, núi Hồng Lĩnh, chùa Hương Tích và khu di tích Ngã ba Đồng Lộc.\n\nDu khách đến Hà Tĩnh có thể tận hưởng không gian biển yên bình, khám phá những vùng núi xanh mát, tìm hiểu lịch sử cách mạng và thưởng thức các món ăn mang đậm hương vị miền Trung.",
      "geography": {
        "location": "Hà Tĩnh nằm ở khu vực Bắc Trung Bộ, có vị trí kết nối giữa miền Bắc và miền Trung Việt Nam. Phía tây của tỉnh giáp Lào, phía đông giáp Biển Đông, phía bắc giáp Nghệ An và phía nam giáp Quảng Trị. Vị trí địa lý này tạo điều kiện phát triển giao thương, du lịch biển và du lịch sinh thái.",
        "terrain": "Địa hình Hà Tĩnh có sự phân hóa rõ rệt từ tây sang đông. Phía tây là vùng núi thuộc dãy Trường Sơn, tiếp đến là vùng trung du, đồng bằng hẹp và dải ven biển. Nhiều khu vực có cảnh quan núi, hồ, rừng tự nhiên và bãi biển, tạo điều kiện phát triển đa dạng loại hình du lịch.",
        "rivers": "Hà Tĩnh có nhiều sông, trong đó nổi bật là sông La, sông Ngàn Sâu, sông Ngàn Phố và sông Nghèn. Các dòng sông góp phần hình thành vùng đồng bằng ven sông, phục vụ sản xuất nông nghiệp và tạo nên cảnh quan đặc trưng của địa phương.",
        "origin": "Tên gọi Hà Tĩnh được sử dụng từ thời Nguyễn, gắn với quá trình hình thành đơn vị hành chính ở khu vực Bắc Trung Bộ. Vùng đất này có lịch sử lâu đời, nổi tiếng với truyền thống hiếu học, tinh thần vượt khó và nhiều danh nhân văn hóa, lịch sử."
      },
      "facts": {
        "population": "Khoảng 1.622.901 người",
        "area": "Khoảng 5.994,45 km²",
        "terrain": "Núi, trung du, đồng bằng và ven biển",
        "elevation": "Thay đổi theo khu vực",
        "licensePlate": "Nhóm mã 38",
        "phoneCode": "239",
        "postalCode": "48000"
      },
      "history": "Hà Tĩnh là vùng đất có truyền thống lịch sử lâu đời, gắn với nhiều nhân vật nổi tiếng và những sự kiện quan trọng trong lịch sử Việt Nam. Đây là quê hương của nhiều nhà yêu nước, danh nhân văn hóa và các nhân vật có đóng góp lớn cho đất nước.\n\nTrong thời kỳ kháng chiến chống Mỹ, Ngã ba Đồng Lộc là một địa danh có ý nghĩa đặc biệt. Đây là tuyến giao thông chiến lược, nơi nhiều thanh niên xung phong đã hy sinh khi làm nhiệm vụ bảo đảm giao thông cho chiến trường miền Nam.\n\nHà Tĩnh cũng gắn với tên tuổi của Đại thi hào Nguyễn Du, tác giả Truyện Kiều, và Đại danh y Hải Thượng Lãn Ông Lê Hữu Trác. Các khu di tích liên quan đến những nhân vật này là điểm đến có giá trị văn hóa và giáo dục lịch sử.",
      "culture": "Hà Tĩnh có bản sắc văn hóa đặc trưng của vùng Bắc Trung Bộ, nổi bật với truyền thống hiếu học, tinh thần vượt khó và sự gắn bó với quê hương. Các loại hình dân ca, ví giặm, hò và những sinh hoạt văn hóa cộng đồng được lưu truyền qua nhiều thế hệ.\n\nDân ca ví, giặm Nghệ Tĩnh là loại hình nghệ thuật truyền thống tiêu biểu, phản ánh đời sống lao động và tình cảm của người dân. Ngoài ra, các lễ hội dân gian, tín ngưỡng thờ thành hoàng và phong tục của cư dân ven biển cũng góp phần tạo nên sự phong phú trong văn hóa địa phương.",
      "weather": "Hà Tĩnh có khí hậu nhiệt đới gió mùa, chịu ảnh hưởng của gió Lào khô nóng vào mùa hè và gió mùa Đông Bắc vào mùa đông.\n\nMùa xuân (tháng 2–4): Thời tiết thường dễ chịu hơn, phù hợp tham quan di tích và các điểm du lịch tâm linh.\n\nMùa hè (tháng 5–8): Nắng nóng, thích hợp du lịch biển nhưng cần chú ý thời tiết khắc nghiệt.\n\nMùa thu (tháng 9–11): Có thể xuất hiện mưa lớn và bão, cần theo dõi dự báo thời tiết trước chuyến đi.\n\nMùa đông (tháng 12–1): Trời lạnh, phù hợp với các hoạt động tham quan văn hóa và trải nghiệm ẩm thực.",
      "cuisine": [
        {
          "name": "Kẹo cu đơ",
          "desc": "Đặc sản nổi tiếng làm từ lạc, mật mía và bánh tráng, có vị ngọt, giòn và thơm."
        },
        {
          "name": "Ram bánh mướt",
          "desc": "Món ăn kết hợp bánh ram giòn với bánh mướt mềm."
        },
        {
          "name": "Cháo canh",
          "desc": "Món ăn có sợi bột dày, nước dùng đậm đà và các loại topping."
        },
        {
          "name": "Gỏi cá đục",
          "desc": "Món ăn đặc trưng của vùng biển, kết hợp cá tươi với rau và nước chấm."
        },
        {
          "name": "Mực nhảy",
          "desc": "Hải sản nổi tiếng tại vùng biển, thường được chế biến khi còn tươi."
        },
        {
          "name": "Bánh bèo Hà Tĩnh",
          "desc": "Món bánh làm từ bột gạo, ăn cùng nhân tôm hoặc thịt."
        },
        {
          "name": "Hến sông La",
          "desc": "Nguyên liệu chế biến nhiều món ăn dân dã."
        },
        {
          "name": "Bánh đa vừng",
          "desc": "Loại bánh nướng giòn, có hương thơm của vừng."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội chùa Hương Tích",
          "desc": "Lễ hội hành hương nổi tiếng, gắn với quần thể chùa Hương Tích trên núi Hồng Lĩnh.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Hải Thượng Lãn Ông",
          "desc": "Tưởng nhớ Đại danh y Lê Hữu Trác và tôn vinh truyền thống y học.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Chế Thắng Phu Nhân",
          "desc": "Hoạt động tín ngưỡng truyền thống của địa phương.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội cầu ngư",
          "desc": "Gắn với đời sống của cư dân ven biển, thể hiện mong ước về mùa đánh bắt thuận lợi.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội chùa Chân Tiên",
          "desc": "Hoạt động văn hóa tâm linh gắn với đời sống tín ngưỡng địa phương.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa hè phù hợp với các chuyến du lịch biển, đặc biệt tại Thiên Cầm, Xuân Thành và Thạch Hải. Mùa xuân thuận lợi cho việc tham quan chùa Hương Tích và các lễ hội. Du khách nên chú ý mùa mưa bão vào khoảng cuối năm và theo dõi dự báo thời tiết trước khi đi.\n\n7.2. Phương tiện di chuyển\n\nĐến Hà Tĩnh: Có thể đi bằng xe khách, tàu hỏa hoặc ô tô cá nhân. Du khách đi máy bay có thể lựa chọn sân bay phù hợp ở khu vực lân cận rồi tiếp tục di chuyển đường bộ.\n\nDi chuyển trong tỉnh: Taxi, xe máy, xe buýt và ô tô cá nhân.\n\nTham quan vùng núi: Nên chuẩn bị phương tiện phù hợp và kiểm tra điều kiện đường sá trước khi đi.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều có dịch vụ tại Hà Tĩnh. Khu vực đô thị, khách sạn và điểm du lịch chính thường có kết nối Internet. Ở một số vùng núi và khu vực rừng tự nhiên, tín hiệu có thể yếu hơn.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể thanh toán bằng tiền mặt, chuyển khoản hoặc thẻ tại những cơ sở có hỗ trợ. Nên chuẩn bị tiền mặt khi tham quan các khu vực nông thôn, chợ truyền thống và điểm du lịch xa trung tâm.\n\n7.5. Những món ăn và đặc sản nên thử\n\nKẹo cu đơ, ram bánh mướt, cháo canh, gỏi cá đục, mực nhảy và bánh đa vừng là những món ăn nổi bật. Du khách có thể mua kẹo cu đơ và các sản phẩm địa phương làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội chùa Hương Tích, tìm hiểu di tích Hải Thượng Lãn Ông và trải nghiệm văn hóa dân ca ví, giặm. Các hoạt động tham quan làng quê, thưởng thức ẩm thực và khám phá vùng biển cũng rất đáng chú ý."
    },
    "tourism_types": "[{\"code\":\"SEA\",\"name\":\"Biển & Hải đảo\",\"icon\":\"🏖️\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":2}]"
  },
  {
    "id": 18,
    "name": "Quảng Trị",
    "location": "Quảng Trị, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "description": "Quảng Trị là điểm đến có giá trị đặc biệt về lịch sử, đồng thời sở hữu nhiều cảnh quan thiên nhiên nổi bật. Du khách có thể khám phá các di tích gắn với tuyến lửa trong chiến tranh, tham quan hệ thống hang động, nghỉ dưỡng tại các bãi biển và tìm hiểu văn hóa của cộng đồng dân tộc miền núi.\n\nĐặc biệt, khu vực Phong Nha – Kẻ Bàng nổi tiếng với hệ thống hang động kỳ vĩ, trong khi Thành cổ Quảng Trị, địa đạo Vịnh Mốc và cầu Hiền Lương là những địa điểm có giá trị lịch sử sâu sắc.\n\nQuảng Trị là vùng đất gắn với nhiều giai đoạn lịch sử quan trọng của dân tộc. Trong thời kỳ chiến tranh, khu vực này nằm ở vị trí chiến lược đặc biệt, từng là nơi diễn ra nhiều trận đánh ác liệt.\n\nSông Bến Hải và cầu Hiền Lương từng là ranh giới quân sự tạm thời chia cắt hai miền đất nước theo Hiệp định Genève năm 1954. Thành cổ Quảng Trị cũng là địa điểm ghi dấu cuộc chiến đấu kéo dài 81 ngày đêm năm 1972.\n\nNgoài ra, địa đạo Vịnh Mốc là công trình ngầm độc đáo được xây dựng trong chiến tranh để bảo vệ người dân và phục vụ sinh hoạt, chiến đấu. Những di tích này hiện là điểm đến quan trọng trong hành trình tìm hiểu lịch sử Việt Nam.\n\nQuảng Trị là nơi sinh sống của nhiều cộng đồng dân tộc như Kinh, Bru – Vân Kiều, Pa Kô và một số dân tộc khác. Văn hóa địa phương chịu ảnh hưởng của đời sống nông nghiệp, văn hóa biển và phong tục vùng núi Trường Sơn.\n\nNgười Bru – Vân Kiều và Pa Kô lưu giữ nhiều phong tục, lễ hội, dân ca và nghệ thuật diễn xướng truyền thống. Các hoạt động mừng lúa mới, lễ hội cầu mùa và sinh hoạt cộng đồng thể hiện mối liên hệ chặt chẽ giữa con người với thiên nhiên.\n\nVùng ven biển có văn hóa ngư dân, gắn với nghề đánh bắt và các lễ hội cầu ngư. Những giá trị văn hóa này tạo nên bản sắc đa dạng của Quảng Trị.",
    "overview": "Quảng Trị là điểm đến có giá trị đặc biệt về lịch sử, đồng thời sở hữu nhiều cảnh quan thiên nhiên nổi bật. Du khách có thể khám phá các di tích gắn với tuyến lửa trong chiến tranh, tham quan hệ thống hang động, nghỉ dưỡng tại các bãi biển và tìm hiểu văn hóa của cộng đồng dân tộc miền núi.\n\nĐặc biệt, khu vực Phong Nha – Kẻ Bàng nổi tiếng với hệ thống hang động kỳ vĩ, trong khi Thành cổ Quảng Trị, địa đạo Vịnh Mốc và cầu Hiền Lương là những địa điểm có giá trị lịch sử sâu sắc.",
    "highlights": "[\"Vườn quốc gia Phong Nha – Kẻ Bàng\",\"Động Phong Nha\",\"Động Thiên Đường\",\"Suối Nước Moọc\",\"Sông Chày – Hang Tối\",\"Thành cổ Quảng Trị\",\"Địa đạo Vịnh Mốc\",\"Cầu Hiền Lương – sông Bến Hải\",\"Nghĩa trang liệt sĩ Trường Sơn\",\"Nghĩa trang liệt sĩ Đường 9\",\"Biển Nhật Lệ\",\"Biển Cửa Tùng\",\"Biển Cửa Việt\",\"Đảo Cồn Cỏ\",\"Thánh địa La Vang\",\"Động Châu – Khe Nước Trong\",\"Các bản làng Vân Kiều, Pa Kô\"]",
    "cuisine": "[\"Cháo bột cá lóc\",\"Bún hến Mai Xá\",\"Bánh ướt Phương Lang\",\"Bắp hầm\",\"Bánh ít lá gai\",\"Bánh bột lọc\",\"Mít thấu\",\"Bánh chì An Mỹ\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nKhoảng tháng 3 đến tháng 8 thường phù hợp cho các chuyến tham quan biển và khám phá hang động, tuy nhiên cần chú ý nắng nóng. Du khách nên hạn chế lịch trình ngoài trời vào những ngày mưa bão, đặc biệt trong giai đoạn cuối năm.\n\n7.2. Phương tiện di chuyển\n\nĐến Quảng Trị: Có thể đi bằng tàu hỏa, xe khách hoặc ô tô cá nhân. Du khách đi máy bay có thể lựa chọn sân bay phù hợp ở khu vực lân cận.\n\nDi chuyển trong tỉnh: Taxi, xe máy, ô tô cá nhân và xe dịch vụ.\n\nTham quan các di tích: Nên sắp xếp các điểm lịch sử theo từng cụm để tiết kiệm thời gian.\n\nTham quan hang động: Nên sử dụng dịch vụ được tổ chức chính thức và tuân thủ hướng dẫn an toàn.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều cung cấp dịch vụ tại Quảng Trị. Khu vực đô thị và điểm du lịch chính có kết nối Internet tương đối thuận tiện. Tại vùng núi, rừng sâu và một số đảo, tín hiệu có thể yếu hơn.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Nhiều khách sạn, nhà hàng và cơ sở du lịch hỗ trợ thanh toán điện tử. Du khách nên chuẩn bị tiền mặt khi tham quan bản làng, chợ truyền thống và một số điểm du lịch xa trung tâm.\n\n7.5. Những món ăn và đặc sản nên thử\n\nCháo bột cá lóc, bún hến Mai Xá, bánh ướt Phương Lang, bắp hầm, bánh ít lá gai và bánh bột lọc là những món ăn tiêu biểu. Du khách cũng có thể thưởng thức hải sản tại các khu vực ven biển.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tìm hiểu các hoạt động tưởng niệm tại Thành cổ Quảng Trị, cầu Hiền Lương và các nghĩa trang liệt sĩ. Ngoài ra, trải nghiệm văn hóa cộng đồng Vân Kiều, Pa Kô, tham quan làng biển và thưởng thức ẩm thực địa phương cũng là những hoạt động đáng chú ý.",
    "lat": 16.75,
    "lng": 107.1855,
    "image_url": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 1.870.845 người",
    "area": "Khoảng 12.700 km²",
    "license_plate": "74",
    "phone_code": "233",
    "postal_code": "52000",
    "banner_url": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=1600&q=85",
    "attractions": [
      {
        "name": "Vườn quốc gia Phong Nha – Kẻ Bàng",
        "address": "Vườn quốc gia Phong Nha – Kẻ Bàng, Tỉnh Quảng Trị",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Di sản thiên nhiên thế giới với hệ sinh thái rừng và hệ thống hang động nổi tiếng."
      },
      {
        "name": "Động Phong Nha",
        "address": "Động Phong Nha, Tỉnh Quảng Trị",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80",
        "desc": "Hang động có sông ngầm và hệ thống nhũ đá tự nhiên."
      },
      {
        "name": "Động Thiên Đường",
        "address": "Động Thiên Đường, Tỉnh Quảng Trị",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Hang động nổi bật với không gian rộng và các khối thạch nhũ."
      },
      {
        "name": "Suối Nước Moọc",
        "address": "Suối Nước Moọc, Tỉnh Quảng Trị",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Điểm tham quan sinh thái với dòng nước trong xanh giữa rừng."
      },
      {
        "name": "Sông Chày – Hang Tối",
        "address": "Sông Chày – Hang Tối, Tỉnh Quảng Trị",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Khu du lịch sinh thái với hoạt động khám phá hang động và cảnh quan sông nước."
      },
      {
        "name": "Thành cổ Quảng Trị",
        "address": "Thành cổ Quảng Trị, Tỉnh Quảng Trị",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80",
        "desc": "Di tích lịch sử gắn với cuộc chiến đấu 81 ngày đêm năm 1972."
      },
      {
        "name": "Địa đạo Vịnh Mốc",
        "address": "Địa đạo Vịnh Mốc, Tỉnh Quảng Trị",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Công trình ngầm độc đáo được xây dựng trong thời chiến."
      },
      {
        "name": "Cầu Hiền Lương – sông Bến Hải",
        "address": "Cầu Hiền Lương – sông Bến Hải, Tỉnh Quảng Trị",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Di tích lịch sử gắn với thời kỳ đất nước bị chia cắt."
      },
      {
        "name": "Nghĩa trang liệt sĩ Trường Sơn",
        "address": "Nghĩa trang liệt sĩ Trường Sơn, Tỉnh Quảng Trị",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Nơi tưởng niệm các liệt sĩ đã hy sinh trên tuyến đường Trường Sơn."
      },
      {
        "name": "Nghĩa trang liệt sĩ Đường 9",
        "address": "Nghĩa trang liệt sĩ Đường 9, Tỉnh Quảng Trị",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80",
        "desc": "Di tích tưởng niệm các anh hùng liệt sĩ."
      },
      {
        "name": "Biển Nhật Lệ",
        "address": "Biển Nhật Lệ, Tỉnh Quảng Trị",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Bãi biển nổi tiếng với bờ cát dài và cảnh quan ven biển."
      },
      {
        "name": "Biển Cửa Tùng",
        "address": "Biển Cửa Tùng, Tỉnh Quảng Trị",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Bãi biển có cảnh quan tự nhiên và giá trị lịch sử du lịch."
      },
      {
        "name": "Biển Cửa Việt",
        "address": "Biển Cửa Việt, Tỉnh Quảng Trị",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Khu vực nghỉ dưỡng biển với nhiều dịch vụ."
      },
      {
        "name": "Đảo Cồn Cỏ",
        "address": "Đảo Cồn Cỏ, Tỉnh Quảng Trị",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80",
        "desc": "Đảo có hệ sinh thái biển và cảnh quan tự nhiên đặc sắc."
      },
      {
        "name": "Thánh địa La Vang",
        "address": "Thánh địa La Vang, Tỉnh Quảng Trị",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Trung tâm hành hương tôn giáo nổi tiếng."
      },
      {
        "name": "Động Châu – Khe Nước Trong",
        "address": "Động Châu – Khe Nước Trong, Tỉnh Quảng Trị",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Khu vực có cảnh quan rừng, suối và hệ sinh thái tự nhiên."
      },
      {
        "name": "Các bản làng Vân Kiều, Pa Kô",
        "address": "Các bản làng Vân Kiều, Pa Kô, Tỉnh Quảng Trị",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Nơi tìm hiểu văn hóa, nhà ở và sinh hoạt cộng đồng vùng Trường Sơn."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Quảng Trị từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Quảng Trị.\",\"likes\":260,\"shares\":46},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Quảng Trị\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Quảng Trị.\",\"likes\":224,\"shares\":46}]",
    "region": "Trung",
    "sections": {
      "lead": "Quảng Trị là điểm đến có giá trị đặc biệt về lịch sử, đồng thời sở hữu nhiều cảnh quan thiên nhiên nổi bật. Du khách có thể khám phá các di tích gắn với tuyến lửa trong chiến tranh, tham quan hệ thống hang động, nghỉ dưỡng tại các bãi biển và tìm hiểu văn hóa của cộng đồng dân tộc miền núi.\n\nĐặc biệt, khu vực Phong Nha – Kẻ Bàng nổi tiếng với hệ thống hang động kỳ vĩ, trong khi Thành cổ Quảng Trị, địa đạo Vịnh Mốc và cầu Hiền Lương là những địa điểm có giá trị lịch sử sâu sắc.",
      "geography": {
        "location": "Quảng Trị nằm ở khu vực Bắc Trung Bộ, có vị trí quan trọng trên trục giao thông Bắc – Nam và hành lang kinh tế Đông – Tây. Tỉnh có đường biên giới tiếp giáp Lào ở phía tây và đường bờ biển ở phía đông. Địa bàn có sự kết hợp giữa vùng núi Trường Sơn, đồng bằng ven biển và các khu vực cửa sông.",
        "terrain": "Địa hình Quảng Trị đa dạng, gồm núi cao phía tây, vùng đồi trung du, đồng bằng hẹp và vùng ven biển. Khu vực phía tây có nhiều rừng tự nhiên, hang động và cảnh quan núi đá vôi; khu vực ven biển có bãi tắm, cửa biển và các vùng cát.",
        "rivers": "Quảng Trị có hệ thống sông ngòi phong phú, gồm sông Thạch Hãn, sông Bến Hải, sông Gianh, sông Nhật Lệ và sông Kiến Giang. Các dòng sông có vai trò quan trọng trong đời sống, sản xuất và lịch sử của địa phương.",
        "origin": "Tên gọi Quảng Trị xuất hiện trong lịch sử hành chính của khu vực Bắc Trung Bộ. Đây là vùng đất có vị trí chiến lược, gắn với nhiều sự kiện quan trọng trong quá trình đấu tranh bảo vệ đất nước, đặc biệt trong thời kỳ chiến tranh hiện đại."
      },
      "facts": {
        "population": "Khoảng 1.870.845 người",
        "area": "Khoảng 12.700 km²",
        "terrain": "Núi, trung du, đồng bằng và ven biển",
        "elevation": "Thay đổi theo khu vực",
        "licensePlate": "74",
        "phoneCode": "233",
        "postalCode": "52000"
      },
      "history": "Quảng Trị là vùng đất gắn với nhiều giai đoạn lịch sử quan trọng của dân tộc. Trong thời kỳ chiến tranh, khu vực này nằm ở vị trí chiến lược đặc biệt, từng là nơi diễn ra nhiều trận đánh ác liệt.\n\nSông Bến Hải và cầu Hiền Lương từng là ranh giới quân sự tạm thời chia cắt hai miền đất nước theo Hiệp định Genève năm 1954. Thành cổ Quảng Trị cũng là địa điểm ghi dấu cuộc chiến đấu kéo dài 81 ngày đêm năm 1972.\n\nNgoài ra, địa đạo Vịnh Mốc là công trình ngầm độc đáo được xây dựng trong chiến tranh để bảo vệ người dân và phục vụ sinh hoạt, chiến đấu. Những di tích này hiện là điểm đến quan trọng trong hành trình tìm hiểu lịch sử Việt Nam.",
      "culture": "Quảng Trị là nơi sinh sống của nhiều cộng đồng dân tộc như Kinh, Bru – Vân Kiều, Pa Kô và một số dân tộc khác. Văn hóa địa phương chịu ảnh hưởng của đời sống nông nghiệp, văn hóa biển và phong tục vùng núi Trường Sơn.\n\nNgười Bru – Vân Kiều và Pa Kô lưu giữ nhiều phong tục, lễ hội, dân ca và nghệ thuật diễn xướng truyền thống. Các hoạt động mừng lúa mới, lễ hội cầu mùa và sinh hoạt cộng đồng thể hiện mối liên hệ chặt chẽ giữa con người với thiên nhiên.\n\nVùng ven biển có văn hóa ngư dân, gắn với nghề đánh bắt và các lễ hội cầu ngư. Những giá trị văn hóa này tạo nên bản sắc đa dạng của Quảng Trị.",
      "weather": "Quảng Trị có khí hậu nhiệt đới gió mùa, chịu ảnh hưởng của gió phơn khô nóng và mưa bão miền Trung.\n\nMùa xuân (tháng 2–4): Thời tiết tương đối dễ chịu, phù hợp tham quan di tích và các điểm du lịch văn hóa.\n\nMùa hè (tháng 5–8): Có thể nắng nóng gay gắt, thích hợp du lịch biển nhưng cần chú ý nhiệt độ cao.\n\nMùa thu (tháng 9–11): Thường có mưa lớn và nguy cơ bão, lũ.\n\nMùa đông (tháng 12–1): Thời tiết mát hoặc lạnh, phù hợp tham quan các di tích lịch sử và hang động khi điều kiện thời tiết thuận lợi.",
      "cuisine": [
        {
          "name": "Cháo bột cá lóc",
          "desc": "Món ăn đặc trưng với sợi bột mềm, cá lóc và nước dùng đậm vị."
        },
        {
          "name": "Bún hến Mai Xá",
          "desc": "Món ăn dân dã chế biến từ hến, có hương vị đặc trưng."
        },
        {
          "name": "Bánh ướt Phương Lang",
          "desc": "Bánh ướt mềm, thường ăn cùng thịt và nước chấm."
        },
        {
          "name": "Bắp hầm",
          "desc": "Món ăn truyền thống được chế biến từ ngô và các loại đậu."
        },
        {
          "name": "Bánh ít lá gai",
          "desc": "Bánh có lớp vỏ dẻo làm từ bột nếp và lá gai."
        },
        {
          "name": "Bánh bột lọc",
          "desc": "Bánh làm từ bột năng, nhân tôm hoặc thịt."
        },
        {
          "name": "Mít thấu",
          "desc": "Món ăn dân dã kết hợp mít non và các loại gia vị."
        },
        {
          "name": "Bánh chì An Mỹ",
          "desc": "Đặc sản truyền thống của địa phương."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Thống nhất non sông",
          "desc": "Sự kiện tưởng niệm lịch sử tại khu vực cầu Hiền Lương – sông Bến Hải.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Thành cổ Quảng Trị",
          "desc": "Hoạt động tưởng niệm các anh hùng liệt sĩ hy sinh trong chiến đấu bảo vệ Thành cổ.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội La Vang",
          "desc": "Hoạt động hành hương tôn giáo quy mô lớn.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội cầu ngư",
          "desc": "Gắn với đời sống tín ngưỡng của cư dân ven biển.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội chợ đình Bích La",
          "desc": "Lễ hội dân gian đầu năm với nhiều hoạt động truyền thống.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội mừng lúa mới",
          "desc": "Hoạt động văn hóa của các cộng đồng dân tộc vùng núi.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nKhoảng tháng 3 đến tháng 8 thường phù hợp cho các chuyến tham quan biển và khám phá hang động, tuy nhiên cần chú ý nắng nóng. Du khách nên hạn chế lịch trình ngoài trời vào những ngày mưa bão, đặc biệt trong giai đoạn cuối năm.\n\n7.2. Phương tiện di chuyển\n\nĐến Quảng Trị: Có thể đi bằng tàu hỏa, xe khách hoặc ô tô cá nhân. Du khách đi máy bay có thể lựa chọn sân bay phù hợp ở khu vực lân cận.\n\nDi chuyển trong tỉnh: Taxi, xe máy, ô tô cá nhân và xe dịch vụ.\n\nTham quan các di tích: Nên sắp xếp các điểm lịch sử theo từng cụm để tiết kiệm thời gian.\n\nTham quan hang động: Nên sử dụng dịch vụ được tổ chức chính thức và tuân thủ hướng dẫn an toàn.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều cung cấp dịch vụ tại Quảng Trị. Khu vực đô thị và điểm du lịch chính có kết nối Internet tương đối thuận tiện. Tại vùng núi, rừng sâu và một số đảo, tín hiệu có thể yếu hơn.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Nhiều khách sạn, nhà hàng và cơ sở du lịch hỗ trợ thanh toán điện tử. Du khách nên chuẩn bị tiền mặt khi tham quan bản làng, chợ truyền thống và một số điểm du lịch xa trung tâm.\n\n7.5. Những món ăn và đặc sản nên thử\n\nCháo bột cá lóc, bún hến Mai Xá, bánh ướt Phương Lang, bắp hầm, bánh ít lá gai và bánh bột lọc là những món ăn tiêu biểu. Du khách cũng có thể thưởng thức hải sản tại các khu vực ven biển.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tìm hiểu các hoạt động tưởng niệm tại Thành cổ Quảng Trị, cầu Hiền Lương và các nghĩa trang liệt sĩ. Ngoài ra, trải nghiệm văn hóa cộng đồng Vân Kiều, Pa Kô, tham quan làng biển và thưởng thức ẩm thực địa phương cũng là những hoạt động đáng chú ý."
    },
    "tourism_types": "[{\"code\":\"SEA\",\"name\":\"Biển & Hải đảo\",\"icon\":\"🏖️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":2}]"
  },
  {
    "id": 19,
    "name": "Huế",
    "location": "Huế, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "description": "Huế là điểm đến nổi tiếng với vẻ đẹp cổ kính, trầm mặc và chiều sâu văn hóa. Thành phố từng là kinh đô của triều Nguyễn, vì vậy sở hữu hệ thống cung điện, lăng tẩm, đền đài và công trình kiến trúc có giá trị lịch sử đặc biệt.\n\nBên cạnh di sản cố đô, Huế còn có cảnh quan thiên nhiên đa dạng với sông Hương, núi Ngự Bình, phá Tam Giang, biển Lăng Cô và vườn quốc gia Bạch Mã. Du khách có thể kết hợp tham quan di tích, thưởng thức ẩm thực cung đình, khám phá làng nghề và nghỉ dưỡng biển.\n\nHuế có lịch sử gắn liền với quá trình mở rộng lãnh thổ về phía nam của các triều đại phong kiến Việt Nam. Từ thế kỷ XVII, Phú Xuân trở thành trung tâm quan trọng của các chúa Nguyễn.\n\nNăm 1802, vua Gia Long thành lập triều Nguyễn và chọn Huế làm kinh đô. Trong hơn một thế kỷ, Huế là trung tâm chính trị, văn hóa và giáo dục của đất nước. Hệ thống kinh thành, hoàng thành, tử cấm thành và các lăng tẩm được xây dựng, tạo nên một quần thể kiến trúc có giá trị đặc biệt.\n\nQuần thể di tích cố đô Huế đã được UNESCO công nhận là Di sản văn hóa thế giới. Ngoài ra, thành phố còn lưu giữ Nhã nhạc cung đình Huế, hệ thống nhà vườn, chùa cổ và nhiều di sản văn hóa phi vật thể khác.\n\nVăn hóa Huế nổi bật với sự kết hợp giữa văn hóa cung đình và văn hóa dân gian. Nhã nhạc cung đình Huế là loại hình âm nhạc truyền thống gắn với các nghi lễ triều Nguyễn, đã được UNESCO ghi danh là Di sản văn hóa phi vật thể đại diện của nhân loại.\n\nHuế còn nổi tiếng với nghệ thuật ca Huế trên sông Hương, áo dài truyền thống, kiến trúc nhà vườn và các nghề thủ công như làm nón lá, thêu, đúc đồng và làm hương.\n\nCon người Huế thường được nhắc đến với phong cách sống nhẹ nhàng, kín đáo và tinh tế. Điều này thể hiện qua cách giao tiếp, ẩm thực, nghệ thuật và những sinh hoạt văn hóa thường ngày.",
    "overview": "Huế là điểm đến nổi tiếng với vẻ đẹp cổ kính, trầm mặc và chiều sâu văn hóa. Thành phố từng là kinh đô của triều Nguyễn, vì vậy sở hữu hệ thống cung điện, lăng tẩm, đền đài và công trình kiến trúc có giá trị lịch sử đặc biệt.\n\nBên cạnh di sản cố đô, Huế còn có cảnh quan thiên nhiên đa dạng với sông Hương, núi Ngự Bình, phá Tam Giang, biển Lăng Cô và vườn quốc gia Bạch Mã. Du khách có thể kết hợp tham quan di tích, thưởng thức ẩm thực cung đình, khám phá làng nghề và nghỉ dưỡng biển.",
    "highlights": "[\"Review of the Best Sunset Hunting Route in Hue\",\"Đại Nội Huế\",\"Ngọ Môn\",\"Điện Thái Hòa\",\"Bảo tàng Cổ vật Cung đình Huế\",\"Cầu Trường Tiền\",\"Lăng Khải Định\",\"Lăng Minh Mạng\",\"Lăng Tự Đức\",\"Lăng Gia Long\",\"Chùa Thiên Mụ\",\"Điện Hòn Chén\",\"Biển Lăng Cô\",\"Biển Cảnh Dương\",\"Biển Thuận An\",\"Phá Tam Giang\",\"Rú Chá\",\"Vườn quốc gia Bạch Mã\",\"Thác Đỗ Quyên\",\"Suối Voi\",\"Suối khoáng nóng Thanh Tân\"]",
    "cuisine": "[\"Bún bò Huế\",\"Cơm hến\",\"Bánh bèo\",\"Bánh nậm\",\"Bánh lọc\",\"Bánh khoái\",\"Chè Huế\",\"Mè xửng\",\"Tôm chua\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nKhoảng tháng 2 đến tháng 4 thường là thời điểm phù hợp để tham quan Huế nhờ thời tiết tương đối dễ chịu. Mùa hè thích hợp cho du lịch biển và nghỉ dưỡng. Du khách nên chú ý mùa mưa từ khoảng tháng 9 đến tháng 11, đặc biệt khi có nguy cơ mưa lớn và lũ.\n\n7.2. Phương tiện di chuyển\n\nĐến Huế: Có thể di chuyển bằng máy bay đến sân bay Phú Bài, tàu hỏa, xe khách hoặc ô tô cá nhân.\n\nDi chuyển trong thành phố: Taxi, xe buýt, xe máy, xích lô và ô tô cá nhân.\n\nTham quan di tích: Có thể đi bộ hoặc thuê xe đạp quanh khu vực trung tâm.\n\nTham quan đầm phá và biển: Nên lựa chọn phương tiện phù hợp và theo dõi điều kiện thời tiết.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều cung cấp dịch vụ tại Huế. Khu vực trung tâm, khách sạn và điểm du lịch có kết nối Internet thuận tiện. Tại vùng núi và một số khu vực rừng tự nhiên, tín hiệu có thể yếu hơn.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể sử dụng tiền mặt, thẻ hoặc chuyển khoản tại nhiều cơ sở kinh doanh. Nên chuẩn bị tiền mặt khi mua hàng tại chợ truyền thống, hàng quán nhỏ và một số điểm du lịch ngoại thành.\n\n7.5. Những món ăn và đặc sản nên thử\n\nBún bò Huế, cơm hến, bánh bèo, bánh nậm, bánh lọc, bánh khoái, chè Huế, tôm chua và mè xửng là những món ăn tiêu biểu. Du khách có thể mua mè xửng, tôm chua và các loại bánh truyền thống làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia Festival Huế, lễ hội điện Hòn Chén, hội vật làng Sình và các hoạt động văn hóa truyền thống. Trải nghiệm nghe ca Huế trên sông Hương, tham quan Đại Nội, tìm hiểu nghề làm nón và thưởng thức ẩm thực cung đình là những hoạt động đáng chú ý.",
    "lat": 16.4637,
    "lng": 107.5909,
    "image_url": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 1.432.986 người",
    "area": "Khoảng 4.947,11 km²",
    "license_plate": "Nhóm mã 75",
    "phone_code": "234",
    "postal_code": "53000",
    "banner_url": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=1600&q=85",
    "attractions": [
      {
        "name": "Review of the Best Sunset Hunting Route in Hue",
        "address": "Review of the Best Sunset Hunting Route in Hue, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Dragon Boat on Perfume River & Sightseeing at Thien Mu Pagoda"
      },
      {
        "name": "Đại Nội Huế",
        "address": "Đại Nội Huế, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Quần thể cung điện, thành quách và công trình kiến trúc của triều Nguyễn."
      },
      {
        "name": "Ngọ Môn",
        "address": "Ngọ Môn, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Cổng chính phía nam của Hoàng thành, là biểu tượng nổi bật của cố đô."
      },
      {
        "name": "Điện Thái Hòa",
        "address": "Điện Thái Hòa, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Công trình quan trọng trong khu vực Hoàng thành, nơi tổ chức nhiều nghi lễ triều đình."
      },
      {
        "name": "Bảo tàng Cổ vật Cung đình Huế",
        "address": "Bảo tàng Cổ vật Cung đình Huế, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Nơi trưng bày các hiện vật gắn với triều Nguyễn."
      },
      {
        "name": "Cầu Trường Tiền",
        "address": "Cầu Trường Tiền, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Cây cầu nổi tiếng bắc qua sông Hương, gắn với hình ảnh thành phố."
      },
      {
        "name": "Lăng Khải Định",
        "address": "Lăng Khải Định, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Công trình có kiến trúc kết hợp phong cách phương Đông và phương Tây."
      },
      {
        "name": "Lăng Minh Mạng",
        "address": "Lăng Minh Mạng, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Quần thể lăng tẩm có bố cục hài hòa với cảnh quan thiên nhiên."
      },
      {
        "name": "Lăng Tự Đức",
        "address": "Lăng Tự Đức, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Nổi bật với hồ nước, cây xanh và kiến trúc cổ kính."
      },
      {
        "name": "Lăng Gia Long",
        "address": "Lăng Gia Long, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Khu lăng tẩm có không gian rộng, gắn với lịch sử triều Nguyễn."
      },
      {
        "name": "Chùa Thiên Mụ",
        "address": "Chùa Thiên Mụ, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Ngôi chùa nổi tiếng nằm bên sông Hương, có tháp Phước Duyên là hình ảnh biểu tượng."
      },
      {
        "name": "Điện Hòn Chén",
        "address": "Điện Hòn Chén, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Di tích tín ngưỡng thờ Mẫu nằm bên dòng sông Hương."
      },
      {
        "name": "Biển Lăng Cô",
        "address": "Biển Lăng Cô, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Bãi biển nổi tiếng với cát trắng, nước biển trong và cảnh quan núi non."
      },
      {
        "name": "Biển Cảnh Dương",
        "address": "Biển Cảnh Dương, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Điểm nghỉ dưỡng biển với bãi cát dài và không gian tự nhiên."
      },
      {
        "name": "Biển Thuận An",
        "address": "Biển Thuận An, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Bãi biển gần trung tâm, phù hợp với chuyến tham quan ngắn."
      },
      {
        "name": "Phá Tam Giang",
        "address": "Phá Tam Giang, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Vùng đầm phá rộng, nổi bật với cảnh hoàng hôn và đời sống ngư dân."
      },
      {
        "name": "Rú Chá",
        "address": "Rú Chá, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Khu rừng ngập mặn có cảnh quan đặc trưng."
      },
      {
        "name": "Vườn quốc gia Bạch Mã",
        "address": "Vườn quốc gia Bạch Mã, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Khu bảo tồn thiên nhiên nổi bật với rừng nguyên sinh, thác nước và khí hậu mát mẻ."
      },
      {
        "name": "Thác Đỗ Quyên",
        "address": "Thác Đỗ Quyên, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Thác nước lớn nằm trong khu vực Bạch Mã."
      },
      {
        "name": "Suối Voi",
        "address": "Suối Voi, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Điểm du lịch sinh thái có suối và hồ nước tự nhiên."
      },
      {
        "name": "Suối khoáng nóng Thanh Tân",
        "address": "Suối khoáng nóng Thanh Tân, Thành phố Huế",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Khu nghỉ dưỡng gắn với nguồn nước khoáng nóng."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Thành phố Huế từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Huế.\",\"likes\":361,\"shares\":84},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Huế\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1548013146-72479768bada?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Thành phố Huế.\",\"likes\":145,\"shares\":74}]",
    "region": "Trung",
    "sections": {
      "lead": "Huế là điểm đến nổi tiếng với vẻ đẹp cổ kính, trầm mặc và chiều sâu văn hóa. Thành phố từng là kinh đô của triều Nguyễn, vì vậy sở hữu hệ thống cung điện, lăng tẩm, đền đài và công trình kiến trúc có giá trị lịch sử đặc biệt.\n\nBên cạnh di sản cố đô, Huế còn có cảnh quan thiên nhiên đa dạng với sông Hương, núi Ngự Bình, phá Tam Giang, biển Lăng Cô và vườn quốc gia Bạch Mã. Du khách có thể kết hợp tham quan di tích, thưởng thức ẩm thực cung đình, khám phá làng nghề và nghỉ dưỡng biển.",
      "geography": {
        "location": "Huế nằm ở khu vực miền Trung Việt Nam, có vị trí kết nối giữa Bắc Trung Bộ và duyên hải Nam Trung Bộ. Thành phố có cả vùng núi, đồng bằng, đầm phá và bờ biển. Vị trí địa lý này tạo nên sự đa dạng về cảnh quan tự nhiên và tiềm năng du lịch.",
        "terrain": "Địa hình Huế gồm vùng núi ở phía tây, đồng bằng ven sông, vùng đầm phá và dải ven biển ở phía đông. Dãy Trường Sơn tạo nên cảnh quan núi rừng, trong khi khu vực trung tâm gắn với sông Hương và hệ thống đầm phá Tam Giang – Cầu Hai.",
        "rivers": "Sông Hương là dòng sông nổi tiếng nhất, gắn với cảnh quan và văn hóa cố đô. Ngoài ra còn có sông Bồ, sông Ô Lâu và nhiều dòng sông nhỏ. Hệ thống đầm phá Tam Giang – Cầu Hai là một trong những vùng đầm phá nước lợ lớn của Đông Nam Á.",
        "origin": "Tên gọi Huế gắn với lịch sử hình thành vùng đất Thuận Hóa và Phú Xuân. Trong thời kỳ các chúa Nguyễn, Phú Xuân trở thành trung tâm chính trị quan trọng ở Đàng Trong. Đến triều Nguyễn, Huế được chọn làm kinh đô và trở thành trung tâm chính trị, văn hóa của cả nước trong nhiều thế kỷ."
      },
      "facts": {
        "population": "Khoảng 1.432.986 người",
        "area": "Khoảng 4.947,11 km²",
        "terrain": "Núi, đồng bằng, đầm phá và ven biển",
        "elevation": "Thay đổi theo khu vực",
        "licensePlate": "Nhóm mã 75",
        "phoneCode": "234",
        "postalCode": "53000"
      },
      "history": "Huế có lịch sử gắn liền với quá trình mở rộng lãnh thổ về phía nam của các triều đại phong kiến Việt Nam. Từ thế kỷ XVII, Phú Xuân trở thành trung tâm quan trọng của các chúa Nguyễn.\n\nNăm 1802, vua Gia Long thành lập triều Nguyễn và chọn Huế làm kinh đô. Trong hơn một thế kỷ, Huế là trung tâm chính trị, văn hóa và giáo dục của đất nước. Hệ thống kinh thành, hoàng thành, tử cấm thành và các lăng tẩm được xây dựng, tạo nên một quần thể kiến trúc có giá trị đặc biệt.\n\nQuần thể di tích cố đô Huế đã được UNESCO công nhận là Di sản văn hóa thế giới. Ngoài ra, thành phố còn lưu giữ Nhã nhạc cung đình Huế, hệ thống nhà vườn, chùa cổ và nhiều di sản văn hóa phi vật thể khác.",
      "culture": "Văn hóa Huế nổi bật với sự kết hợp giữa văn hóa cung đình và văn hóa dân gian. Nhã nhạc cung đình Huế là loại hình âm nhạc truyền thống gắn với các nghi lễ triều Nguyễn, đã được UNESCO ghi danh là Di sản văn hóa phi vật thể đại diện của nhân loại.\n\nHuế còn nổi tiếng với nghệ thuật ca Huế trên sông Hương, áo dài truyền thống, kiến trúc nhà vườn và các nghề thủ công như làm nón lá, thêu, đúc đồng và làm hương.\n\nCon người Huế thường được nhắc đến với phong cách sống nhẹ nhàng, kín đáo và tinh tế. Điều này thể hiện qua cách giao tiếp, ẩm thực, nghệ thuật và những sinh hoạt văn hóa thường ngày.",
      "weather": "Huế có khí hậu nhiệt đới gió mùa, chịu ảnh hưởng của gió mùa Đông Bắc và gió phơn khô nóng.\n\nMùa xuân (tháng 2–4): Thời tiết tương đối dễ chịu, phù hợp tham quan di tích và trải nghiệm văn hóa.\n\nMùa hè (tháng 5–8): Nắng nóng, thích hợp khám phá biển và các khu nghỉ dưỡng.\n\nMùa thu (tháng 9–11): Thường có mưa nhiều, đôi khi xuất hiện mưa lớn và lũ.\n\nMùa đông (tháng 12–1): Thời tiết mát hoặc lạnh, thích hợp tham quan các công trình kiến trúc và thưởng thức ẩm thực.",
      "cuisine": [
        {
          "name": "Bún bò Huế",
          "desc": "Món ăn nổi tiếng với nước dùng đậm vị, thịt bò, giò heo và các loại rau."
        },
        {
          "name": "Cơm hến",
          "desc": "Món ăn dân dã kết hợp cơm, hến, rau sống, tóp mỡ và gia vị."
        },
        {
          "name": "Bánh bèo",
          "desc": "Bánh làm từ bột gạo, thường ăn cùng tôm chấy và nước mắm."
        },
        {
          "name": "Bánh nậm",
          "desc": "Bánh bột gạo gói trong lá, có nhân tôm thịt."
        },
        {
          "name": "Bánh lọc",
          "desc": "Bánh có lớp vỏ trong, nhân tôm hoặc thịt."
        },
        {
          "name": "Bánh khoái",
          "desc": "Bánh chiên giòn, ăn cùng rau sống và nước chấm đặc trưng."
        },
        {
          "name": "Chè Huế",
          "desc": "Nổi tiếng với nhiều loại chè, từ chè đậu đến chè cung đình."
        },
        {
          "name": "Mè xửng",
          "desc": "Đặc sản bánh kẹo truyền thống thường được mua làm quà."
        },
        {
          "name": "Tôm chua",
          "desc": "Món ăn lên men có vị chua, cay và mặn đặc trưng."
        }
      ],
      "festivals": [
        {
          "name": "Festival Huế",
          "desc": "Sự kiện văn hóa – nghệ thuật quy mô lớn, giới thiệu di sản và nghệ thuật truyền thống.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội điện Hòn Chén",
          "desc": "Lễ hội tín ngưỡng thờ Mẫu, nổi bật với nghi thức rước thuyền trên sông Hương.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Hội vật làng Sình",
          "desc": "Hoạt động văn hóa truyền thống gắn với tinh thần thượng võ.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội cầu ngư",
          "desc": "Lễ hội của cư dân ven biển, thể hiện mong ước mùa biển thuận lợi.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đua ghe truyền thống",
          "desc": "Hoạt động thể thao và văn hóa dân gian.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Hội chợ xuân Gia Lạc",
          "desc": "Không gian giao lưu văn hóa và mua bán truyền thống dịp đầu năm.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nKhoảng tháng 2 đến tháng 4 thường là thời điểm phù hợp để tham quan Huế nhờ thời tiết tương đối dễ chịu. Mùa hè thích hợp cho du lịch biển và nghỉ dưỡng. Du khách nên chú ý mùa mưa từ khoảng tháng 9 đến tháng 11, đặc biệt khi có nguy cơ mưa lớn và lũ.\n\n7.2. Phương tiện di chuyển\n\nĐến Huế: Có thể di chuyển bằng máy bay đến sân bay Phú Bài, tàu hỏa, xe khách hoặc ô tô cá nhân.\n\nDi chuyển trong thành phố: Taxi, xe buýt, xe máy, xích lô và ô tô cá nhân.\n\nTham quan di tích: Có thể đi bộ hoặc thuê xe đạp quanh khu vực trung tâm.\n\nTham quan đầm phá và biển: Nên lựa chọn phương tiện phù hợp và theo dõi điều kiện thời tiết.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều cung cấp dịch vụ tại Huế. Khu vực trung tâm, khách sạn và điểm du lịch có kết nối Internet thuận tiện. Tại vùng núi và một số khu vực rừng tự nhiên, tín hiệu có thể yếu hơn.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể sử dụng tiền mặt, thẻ hoặc chuyển khoản tại nhiều cơ sở kinh doanh. Nên chuẩn bị tiền mặt khi mua hàng tại chợ truyền thống, hàng quán nhỏ và một số điểm du lịch ngoại thành.\n\n7.5. Những món ăn và đặc sản nên thử\n\nBún bò Huế, cơm hến, bánh bèo, bánh nậm, bánh lọc, bánh khoái, chè Huế, tôm chua và mè xửng là những món ăn tiêu biểu. Du khách có thể mua mè xửng, tôm chua và các loại bánh truyền thống làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia Festival Huế, lễ hội điện Hòn Chén, hội vật làng Sình và các hoạt động văn hóa truyền thống. Trải nghiệm nghe ca Huế trên sông Hương, tham quan Đại Nội, tìm hiểu nghề làm nón và thưởng thức ẩm thực cung đình là những hoạt động đáng chú ý."
    },
    "tourism_types": "[{\"code\":\"SEA\",\"name\":\"Biển & Hải đảo\",\"icon\":\"🏖️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"URB\",\"name\":\"Đô thị & Giải trí\",\"icon\":\"🏙️\",\"priority\":2}]"
  },
  {
    "id": 20,
    "name": "Đà Nẵng",
    "location": "Đà Nẵng, Việt Nam",
    "category": "Biển & Đảo",
    "description": "Đà Nẵng là một trong những trung tâm du lịch nổi bật nhất Việt Nam, nổi tiếng với bãi biển đẹp, công trình kiến trúc hiện đại, khu nghỉ dưỡng và các điểm đến văn hóa lân cận. Thành phố có sự kết hợp giữa vẻ đẹp tự nhiên và nhịp sống đô thị năng động.\n\nDu khách có thể tham quan bán đảo Sơn Trà, Ngũ Hành Sơn, Bà Nà Hills, cầu Rồng, biển Mỹ Khê và các khu vực di sản như Hội An, Mỹ Sơn. Sự đa dạng này giúp Đà Nẵng phù hợp với nhiều loại hình du lịch như nghỉ dưỡng biển, khám phá thiên nhiên, trải nghiệm văn hóa và ẩm thực.\n\nĐà Nẵng có lịch sử phát triển gắn với văn hóa Sa Huỳnh, văn hóa Chăm Pa và hoạt động giao thương trên biển. Trong nhiều thế kỷ, khu vực này là một cửa ngõ quan trọng kết nối vùng duyên hải miền Trung với các tuyến thương mại quốc tế.\n\nVào thế kỷ XIX, Đà Nẵng trở thành địa điểm quan trọng trong các hoạt động quân sự và thương mại. Năm 1858, liên quân Pháp – Tây Ban Nha nổ súng tấn công Đà Nẵng, mở đầu cuộc xâm lược Việt Nam của thực dân Pháp.\n\nKhu vực phía nam thành phố có nhiều di tích gắn với vương quốc Chăm Pa, nổi bật là thánh địa Mỹ Sơn. Bên cạnh đó, phố cổ Hội An từng là thương cảng quốc tế sầm uất, lưu giữ dấu ấn giao thương giữa các cộng đồng Việt Nam, Nhật Bản, Trung Quốc và phương Tây.\n\nĐà Nẵng có nền văn hóa phong phú, kết hợp giữa văn hóa đô thị biển, văn hóa Chăm Pa và văn hóa làng xã miền Trung. Các cộng đồng dân cư lưu giữ nhiều phong tục, lễ hội và nghề thủ công truyền thống.\n\nVăn hóa Chăm Pa được thể hiện qua hệ thống tháp Chăm, tượng điêu khắc và các di tích khảo cổ. Nghệ thuật điêu khắc Chăm có giá trị đặc biệt, phản ánh lịch sử và đời sống tín ngưỡng của cư dân cổ.\n\nỞ khu vực Hội An, các giá trị văn hóa thể hiện qua kiến trúc nhà cổ, hội quán, đền chùa, nghề thủ công và các lễ hội truyền thống. Thành phố cũng có nhiều hoạt động văn hóa biển như lễ hội cầu ngư, lễ hội Quan Thế Âm và các chương trình nghệ thuật đường phố.",
    "overview": "Đà Nẵng là một trong những trung tâm du lịch nổi bật nhất Việt Nam, nổi tiếng với bãi biển đẹp, công trình kiến trúc hiện đại, khu nghỉ dưỡng và các điểm đến văn hóa lân cận. Thành phố có sự kết hợp giữa vẻ đẹp tự nhiên và nhịp sống đô thị năng động.\n\nDu khách có thể tham quan bán đảo Sơn Trà, Ngũ Hành Sơn, Bà Nà Hills, cầu Rồng, biển Mỹ Khê và các khu vực di sản như Hội An, Mỹ Sơn. Sự đa dạng này giúp Đà Nẵng phù hợp với nhiều loại hình du lịch như nghỉ dưỡng biển, khám phá thiên nhiên, trải nghiệm văn hóa và ẩm thực.",
    "highlights": "[\"Vietnam Tours from Malaysia\",\"Cầu Rồng\",\"Cầu sông Hàn\",\"Cầu Trần Thị Lý\",\"Bảo tàng Điêu khắc Chăm\",\"Chợ Hàn\",\"Nhà thờ Con Gà\",\"Bán đảo Sơn Trà\",\"Chùa Linh Ứng Sơn Trà\",\"Bãi biển Mỹ Khê\",\"Bãi Bụt\",\"Bãi Nam Ô\",\"Ngũ Hành Sơn\",\"Làng đá mỹ nghệ Non Nước\",\"Biển Non Nước\",\"Làng cổ Phong Nam\",\"Bà Nà Hills\",\"Cầu Vàng\",\"Suối khoáng nóng Núi Thần Tài\",\"Giếng Trời\",\"Phố cổ Hội An\",\"Chùa Cầu\",\"Làng rau Trà Quế\",\"Rừng dừa Bảy Mẫu\",\"Thánh địa Mỹ Sơn\",\"Cù Lao Chàm\"]",
    "cuisine": "[\"Mì Quảng\",\"Bún chả cá\",\"Bánh tráng cuốn thịt heo\",\"Bánh xèo\",\"Gỏi cá Nam Ô\",\"Hải sản tươi sống\",\"Bê thui Cầu Mống\",\"Cao lầu\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nKhoảng tháng 2 đến tháng 8 thường là thời điểm thuận lợi cho du lịch biển, tham quan đảo và khám phá các điểm ngoài trời. Mùa mưa từ tháng 9 đến tháng 12 có thể xuất hiện bão và mưa lớn, nên du khách cần theo dõi dự báo thời tiết trước chuyến đi.\n\n7.2. Phương tiện di chuyển\n\nĐến Đà Nẵng: Có thể di chuyển bằng máy bay đến sân bay quốc tế Đà Nẵng, tàu hỏa, xe khách hoặc ô tô cá nhân.\n\nDi chuyển trong thành phố: Taxi, xe buýt, xe công nghệ, xe máy và ô tô cá nhân.\n\nTham quan các điểm xa: Có thể lựa chọn xe dịch vụ hoặc phương tiện cá nhân để đến Bà Nà, Hội An và Mỹ Sơn.\n\nTham quan đảo: Cần sử dụng phương tiện đường thủy theo tuyến được cấp phép và tuân thủ hướng dẫn an toàn.\n\n7.3. Mạng và Internet\n\nHạ tầng viễn thông tại Đà Nẵng phát triển, các nhà mạng lớn đều có dịch vụ. Wi-Fi phổ biến tại khách sạn, nhà hàng, quán cà phê và các khu du lịch. Tại một số khu vực núi hoặc đảo xa bờ, chất lượng kết nối có thể thay đổi.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể thanh toán bằng tiền mặt, thẻ ngân hàng và các phương thức thanh toán điện tử. Nhiều cơ sở du lịch hỗ trợ thanh toán không dùng tiền mặt.\n\nChi phí chuyến đi phụ thuộc vào loại hình lưu trú, hoạt động tham quan và phương tiện. Du khách nên dự trù riêng chi phí vé tham quan, cáp treo, tàu ra đảo và các hoạt động trải nghiệm.\n\n7.5. Những món ăn và đặc sản nên thử\n\nMì Quảng, bún chả cá, bánh tráng cuốn thịt heo, bánh xèo, gỏi cá Nam Ô, hải sản, bê thui Cầu Mống và cao lầu là những món ăn nổi bật. Du khách cũng có thể mua các loại đặc sản khô, bánh kẹo và sản phẩm thủ công truyền thống làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội pháo hoa, lễ hội Quan Thế Âm, lễ hội cầu ngư và các hoạt động văn hóa tại Hội An. Những trải nghiệm đáng chú ý gồm tham quan phố cổ về đêm, tìm hiểu nghệ thuật Chăm, khám phá làng nghề và thưởng thức ẩm thực miền Trung.\n\nCác địa điểm, món ăn và lễ hội trong nhóm này được tổng hợp từ các trang du lịch địa phương và Gody; số liệu diện tích, dân số được đối chiếu theo danh mục đơn vị hành chính sau sắp xếp.\n\ngody.vn+7\n\nNHÓM TIẾP THEO: LẠNG SƠN, QUẢNG NGÃI, GIA LAI VÀ KHÁNH HÒA",
    "lat": 16.0544,
    "lng": 108.2022,
    "image_url": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 3.065.628 người",
    "area": "Khoảng 11.859,59 km²",
    "license_plate": "43",
    "phone_code": "236",
    "postal_code": "55000",
    "banner_url": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=1600&q=85",
    "attractions": [
      {
        "name": "Vietnam Tours from Malaysia",
        "address": "Vietnam Tours from Malaysia, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Best Travel Packages and Tips"
      },
      {
        "name": "Cầu Rồng",
        "address": "Cầu Rồng, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Công trình biểu tượng của thành phố, nổi bật với thiết kế hình rồng bắc qua sông Hàn."
      },
      {
        "name": "Cầu sông Hàn",
        "address": "Cầu sông Hàn, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Cây cầu quay nổi tiếng, gắn với sự phát triển của đô thị."
      },
      {
        "name": "Cầu Trần Thị Lý",
        "address": "Cầu Trần Thị Lý, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Công trình kiến trúc hiện đại có thiết kế độc đáo."
      },
      {
        "name": "Bảo tàng Điêu khắc Chăm",
        "address": "Bảo tàng Điêu khắc Chăm, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Nơi lưu giữ nhiều hiện vật điêu khắc của văn hóa Chăm Pa."
      },
      {
        "name": "Chợ Hàn",
        "address": "Chợ Hàn, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Khu chợ truyền thống nổi tiếng với đặc sản và hàng hóa địa phương."
      },
      {
        "name": "Nhà thờ Con Gà",
        "address": "Nhà thờ Con Gà, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Công trình kiến trúc tôn giáo có màu sắc nổi bật."
      },
      {
        "name": "Bán đảo Sơn Trà",
        "address": "Bán đảo Sơn Trà, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Khu vực có rừng tự nhiên, cảnh quan biển và nhiều điểm ngắm cảnh."
      },
      {
        "name": "Chùa Linh Ứng Sơn Trà",
        "address": "Chùa Linh Ứng Sơn Trà, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Công trình Phật giáo nổi tiếng với tượng Quan Thế Âm cao lớn."
      },
      {
        "name": "Bãi biển Mỹ Khê",
        "address": "Bãi biển Mỹ Khê, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Bãi biển nổi tiếng với cát trắng và nước biển trong."
      },
      {
        "name": "Bãi Bụt",
        "address": "Bãi Bụt, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Điểm tham quan ven biển nằm trên bán đảo Sơn Trà."
      },
      {
        "name": "Bãi Nam Ô",
        "address": "Bãi Nam Ô, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Khu vực ven biển có cảnh quan tự nhiên và làng nghề truyền thống."
      },
      {
        "name": "Ngũ Hành Sơn",
        "address": "Ngũ Hành Sơn, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Quần thể núi đá vôi nổi bật với hang động, chùa và các điểm ngắm cảnh."
      },
      {
        "name": "Làng đá mỹ nghệ Non Nước",
        "address": "Làng đá mỹ nghệ Non Nước, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Làng nghề truyền thống nổi tiếng với các sản phẩm điêu khắc đá."
      },
      {
        "name": "Biển Non Nước",
        "address": "Biển Non Nước, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Bãi biển nằm gần khu vực Ngũ Hành Sơn."
      },
      {
        "name": "Làng cổ Phong Nam",
        "address": "Làng cổ Phong Nam, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Ngôi làng lưu giữ nét kiến trúc và sinh hoạt truyền thống."
      },
      {
        "name": "Bà Nà Hills",
        "address": "Bà Nà Hills, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Khu du lịch nghỉ dưỡng trên núi, nổi tiếng với Cầu Vàng, hệ thống cáp treo và các công trình kiến trúc."
      },
      {
        "name": "Cầu Vàng",
        "address": "Cầu Vàng, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Công trình kiến trúc nổi bật với hình ảnh cây cầu được nâng đỡ bởi đôi bàn tay khổng lồ."
      },
      {
        "name": "Suối khoáng nóng Núi Thần Tài",
        "address": "Suối khoáng nóng Núi Thần Tài, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Khu nghỉ dưỡng sinh thái gắn với nguồn nước khoáng nóng."
      },
      {
        "name": "Giếng Trời",
        "address": "Giếng Trời, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Điểm khám phá thiên nhiên nằm trong khu vực núi rừng."
      },
      {
        "name": "Phố cổ Hội An",
        "address": "Phố cổ Hội An, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Di sản văn hóa thế giới với nhà cổ, hội quán, đèn lồng và các con phố truyền thống."
      },
      {
        "name": "Chùa Cầu",
        "address": "Chùa Cầu, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Công trình kiến trúc nổi bật gắn với lịch sử giao thương của Hội An."
      },
      {
        "name": "Làng rau Trà Quế",
        "address": "Làng rau Trà Quế, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Làng nghề nông nghiệp truyền thống, nổi tiếng với các loại rau thơm."
      },
      {
        "name": "Rừng dừa Bảy Mẫu",
        "address": "Rừng dừa Bảy Mẫu, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Khu du lịch sinh thái gắn với hệ sinh thái dừa nước."
      },
      {
        "name": "Thánh địa Mỹ Sơn",
        "address": "Thánh địa Mỹ Sơn, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Quần thể đền tháp Chăm Pa có giá trị lịch sử và kiến trúc đặc biệt."
      },
      {
        "name": "Cù Lao Chàm",
        "address": "Cù Lao Chàm, Thành phố Đà Nẵng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Cụm đảo có hệ sinh thái biển phong phú và cảnh quan tự nhiên."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Thành phố Đà Nẵng từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Đà Nẵng.\",\"likes\":288,\"shares\":70},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Đà Nẵng\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Thành phố Đà Nẵng.\",\"likes\":335,\"shares\":34}]",
    "region": "Trung",
    "sections": {
      "lead": "Đà Nẵng là một trong những trung tâm du lịch nổi bật nhất Việt Nam, nổi tiếng với bãi biển đẹp, công trình kiến trúc hiện đại, khu nghỉ dưỡng và các điểm đến văn hóa lân cận. Thành phố có sự kết hợp giữa vẻ đẹp tự nhiên và nhịp sống đô thị năng động.\n\nDu khách có thể tham quan bán đảo Sơn Trà, Ngũ Hành Sơn, Bà Nà Hills, cầu Rồng, biển Mỹ Khê và các khu vực di sản như Hội An, Mỹ Sơn. Sự đa dạng này giúp Đà Nẵng phù hợp với nhiều loại hình du lịch như nghỉ dưỡng biển, khám phá thiên nhiên, trải nghiệm văn hóa và ẩm thực.",
      "geography": {
        "location": "Đà Nẵng nằm ở khu vực duyên hải miền Trung, có vị trí quan trọng trong kết nối giao thông Bắc – Nam và hành lang kinh tế Đông – Tây. Thành phố có cả khu vực đô thị ven biển, vùng núi, đồng bằng và các đảo. Đây là một trong những trung tâm du lịch, dịch vụ và kinh tế lớn của miền Trung.",
        "terrain": "Địa hình Đà Nẵng đa dạng, gồm vùng núi phía tây, đồng bằng ven biển, bán đảo, bãi biển và các đảo ngoài khơi. Khu vực phía tây có dãy núi Trường Sơn và nhiều khu rừng tự nhiên; vùng ven biển nổi bật với bãi cát dài; khu vực phía nam có nhiều di sản văn hóa và làng nghề.",
        "rivers": "Đà Nẵng có hệ thống sông ngòi gồm sông Hàn, sông Cu Đê, sông Cẩm Lệ, sông Vu Gia và sông Thu Bồn. Những dòng sông này có vai trò quan trọng đối với đời sống dân cư, sản xuất nông nghiệp và phát triển du lịch đường thủy.",
        "origin": "Tên gọi Đà Nẵng có nguồn gốc từ cách gọi địa phương cổ, thường được giải thích là biến âm từ tên gọi liên quan đến vùng cửa sông rộng lớn. Trong lịch sử, Đà Nẵng từng là một thương cảng quan trọng ở miền Trung và phát triển thành đô thị biển lớn."
      },
      "facts": {
        "population": "Khoảng 3.065.628 người",
        "area": "Khoảng 11.859,59 km²",
        "terrain": "Núi, đồng bằng, ven biển và đảo",
        "elevation": "Thay đổi theo khu vực; có vùng núi cao",
        "licensePlate": "43",
        "phoneCode": "236",
        "postalCode": "55000"
      },
      "history": "Đà Nẵng có lịch sử phát triển gắn với văn hóa Sa Huỳnh, văn hóa Chăm Pa và hoạt động giao thương trên biển. Trong nhiều thế kỷ, khu vực này là một cửa ngõ quan trọng kết nối vùng duyên hải miền Trung với các tuyến thương mại quốc tế.\n\nVào thế kỷ XIX, Đà Nẵng trở thành địa điểm quan trọng trong các hoạt động quân sự và thương mại. Năm 1858, liên quân Pháp – Tây Ban Nha nổ súng tấn công Đà Nẵng, mở đầu cuộc xâm lược Việt Nam của thực dân Pháp.\n\nKhu vực phía nam thành phố có nhiều di tích gắn với vương quốc Chăm Pa, nổi bật là thánh địa Mỹ Sơn. Bên cạnh đó, phố cổ Hội An từng là thương cảng quốc tế sầm uất, lưu giữ dấu ấn giao thương giữa các cộng đồng Việt Nam, Nhật Bản, Trung Quốc và phương Tây.",
      "culture": "Đà Nẵng có nền văn hóa phong phú, kết hợp giữa văn hóa đô thị biển, văn hóa Chăm Pa và văn hóa làng xã miền Trung. Các cộng đồng dân cư lưu giữ nhiều phong tục, lễ hội và nghề thủ công truyền thống.\n\nVăn hóa Chăm Pa được thể hiện qua hệ thống tháp Chăm, tượng điêu khắc và các di tích khảo cổ. Nghệ thuật điêu khắc Chăm có giá trị đặc biệt, phản ánh lịch sử và đời sống tín ngưỡng của cư dân cổ.\n\nỞ khu vực Hội An, các giá trị văn hóa thể hiện qua kiến trúc nhà cổ, hội quán, đền chùa, nghề thủ công và các lễ hội truyền thống. Thành phố cũng có nhiều hoạt động văn hóa biển như lễ hội cầu ngư, lễ hội Quan Thế Âm và các chương trình nghệ thuật đường phố.",
      "weather": "Đà Nẵng có khí hậu nhiệt đới gió mùa, với mùa khô và mùa mưa tương đối rõ rệt.\n\nMùa khô (tháng 1–8): Thời tiết thường nắng ráo, phù hợp với du lịch biển, tham quan đảo và các hoạt động ngoài trời.\n\nMùa hè (tháng 5–8): Nhiệt độ cao, thích hợp nghỉ dưỡng biển nhưng cần chú ý nắng nóng.\n\nMùa mưa (tháng 9–12): Có thể xuất hiện mưa lớn và bão, cần theo dõi dự báo thời tiết.\n\nThời điểm giao mùa: Thời tiết có thể thay đổi nhanh, du khách nên chuẩn bị trang phục phù hợp.",
      "cuisine": [
        {
          "name": "Mì Quảng",
          "desc": "Món ăn nổi tiếng với sợi mì, nước dùng ít, tôm, thịt và bánh tráng."
        },
        {
          "name": "Bún chả cá",
          "desc": "Món bún có nước dùng thanh ngọt, chả cá và rau sống."
        },
        {
          "name": "Bánh tráng cuốn thịt heo",
          "desc": "Món ăn kết hợp thịt heo, rau sống và mắm nêm."
        },
        {
          "name": "Bánh xèo",
          "desc": "Bánh chiên giòn, thường ăn kèm rau sống và nước chấm."
        },
        {
          "name": "Gỏi cá Nam Ô",
          "desc": "Món ăn đặc trưng của vùng biển, có cách chế biến riêng."
        },
        {
          "name": "Hải sản tươi sống",
          "desc": "Nhiều loại tôm, cua, ghẹ, mực và cá được chế biến đa dạng."
        },
        {
          "name": "Bê thui Cầu Mống",
          "desc": "Đặc sản nổi tiếng của khu vực miền Trung."
        },
        {
          "name": "Cao lầu",
          "desc": "Món ăn gắn với văn hóa ẩm thực Hội An."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội pháo hoa quốc tế Đà Nẵng",
          "desc": "Sự kiện văn hóa – du lịch nổi bật với các màn trình diễn pháo hoa.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Quan Thế Âm",
          "desc": "Lễ hội Phật giáo tổ chức tại khu vực Ngũ Hành Sơn.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội cầu ngư",
          "desc": "Gắn với đời sống tín ngưỡng của cộng đồng ngư dân ven biển.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đình làng",
          "desc": "Các lễ hội truyền thống tại những làng cổ và khu dân cư.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đèn lồng Hội An",
          "desc": "Hoạt động văn hóa đặc trưng, nổi bật với không gian phố cổ về đêm.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Bà Thu Bồn",
          "desc": "Lễ hội dân gian gắn với tín ngưỡng và văn hóa cộng đồng vùng sông Thu Bồn.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nKhoảng tháng 2 đến tháng 8 thường là thời điểm thuận lợi cho du lịch biển, tham quan đảo và khám phá các điểm ngoài trời. Mùa mưa từ tháng 9 đến tháng 12 có thể xuất hiện bão và mưa lớn, nên du khách cần theo dõi dự báo thời tiết trước chuyến đi.\n\n7.2. Phương tiện di chuyển\n\nĐến Đà Nẵng: Có thể di chuyển bằng máy bay đến sân bay quốc tế Đà Nẵng, tàu hỏa, xe khách hoặc ô tô cá nhân.\n\nDi chuyển trong thành phố: Taxi, xe buýt, xe công nghệ, xe máy và ô tô cá nhân.\n\nTham quan các điểm xa: Có thể lựa chọn xe dịch vụ hoặc phương tiện cá nhân để đến Bà Nà, Hội An và Mỹ Sơn.\n\nTham quan đảo: Cần sử dụng phương tiện đường thủy theo tuyến được cấp phép và tuân thủ hướng dẫn an toàn.\n\n7.3. Mạng và Internet\n\nHạ tầng viễn thông tại Đà Nẵng phát triển, các nhà mạng lớn đều có dịch vụ. Wi-Fi phổ biến tại khách sạn, nhà hàng, quán cà phê và các khu du lịch. Tại một số khu vực núi hoặc đảo xa bờ, chất lượng kết nối có thể thay đổi.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể thanh toán bằng tiền mặt, thẻ ngân hàng và các phương thức thanh toán điện tử. Nhiều cơ sở du lịch hỗ trợ thanh toán không dùng tiền mặt.\n\nChi phí chuyến đi phụ thuộc vào loại hình lưu trú, hoạt động tham quan và phương tiện. Du khách nên dự trù riêng chi phí vé tham quan, cáp treo, tàu ra đảo và các hoạt động trải nghiệm.\n\n7.5. Những món ăn và đặc sản nên thử\n\nMì Quảng, bún chả cá, bánh tráng cuốn thịt heo, bánh xèo, gỏi cá Nam Ô, hải sản, bê thui Cầu Mống và cao lầu là những món ăn nổi bật. Du khách cũng có thể mua các loại đặc sản khô, bánh kẹo và sản phẩm thủ công truyền thống làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội pháo hoa, lễ hội Quan Thế Âm, lễ hội cầu ngư và các hoạt động văn hóa tại Hội An. Những trải nghiệm đáng chú ý gồm tham quan phố cổ về đêm, tìm hiểu nghệ thuật Chăm, khám phá làng nghề và thưởng thức ẩm thực miền Trung.\n\nCác địa điểm, món ăn và lễ hội trong nhóm này được tổng hợp từ các trang du lịch địa phương và Gody; số liệu diện tích, dân số được đối chiếu theo danh mục đơn vị hành chính sau sắp xếp.\n\ngody.vn+7\n\nNHÓM TIẾP THEO: LẠNG SƠN, QUẢNG NGÃI, GIA LAI VÀ KHÁNH HÒA"
    },
    "tourism_types": "[{\"code\":\"SEA\",\"name\":\"Biển & Hải đảo\",\"icon\":\"🏖️\",\"priority\":1},{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"URB\",\"name\":\"Đô thị & Giải trí\",\"icon\":\"🏙️\",\"priority\":1}]"
  },
  {
    "id": 21,
    "name": "Lạng Sơn",
    "location": "Lạng Sơn, Việt Nam",
    "category": "Sinh thái & Núi rừng",
    "description": "Lạng Sơn là tỉnh miền núi biên giới nằm ở vùng Đông Bắc Việt Nam, giữ vai trò cửa ngõ giao thương đường bộ và đường sắt quan trọng bậc nhất giữa Việt Nam với Trung Quốc. Xứ Lạng nổi tiếng với cảnh quan núi đá vôi kỳ vĩ, hệ thống hang động, di tích lịch sử – văn hóa lâu đời, chợ biên giới sầm uất và nền ẩm thực đặc sắc.\nTheo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Lạng Sơn giữ nguyên diện tích tự nhiên và quy mô dân số, không thực hiện sáp nhập.\nVới đỉnh Mẫu Sơn huyền ảo, thung lũng Bắc Sơn thơ mộng, Công viên địa chất toàn cầu UNESCO Lạng Sơn và hàng trăm lễ hội truyền thống, nơi đây là điểm đến hấp dẫn cho du lịch văn hóa – tâm linh, khám phá địa chất, trải nghiệm vùng cao và mua sắm biên mậu.",
    "overview": "Lạng Sơn là tỉnh miền núi biên giới nằm ở vùng Đông Bắc Việt Nam, giữ vai trò cửa ngõ giao thương đường bộ và đường sắt quan trọng bậc nhất giữa Việt Nam với Trung Quốc. Xứ Lạng nổi tiếng với cảnh quan núi đá vôi kỳ vĩ, hệ thống hang động, di tích lịch sử – văn hóa lâu đời, chợ biên giới sầm uất và nền ẩm thực đặc sắc.\nTheo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Lạng Sơn giữ nguyên diện tích tự nhiên và quy mô dân số, không thực hiện sáp nhập.\nVới đỉnh Mẫu Sơn huyền ảo, thung lũng Bắc Sơn thơ mộng, Công viên địa chất toàn cầu UNESCO Lạng Sơn và hàng trăm lễ hội truyền thống, nơi đây là điểm đến hấp dẫn cho du lịch văn hóa – tâm linh, khám phá địa chất, trải nghiệm vùng cao và mua sắm biên mậu.",
    "highlights": [
      "Khu du lịch Mẫu Sơn",
      "Thung lũng Bắc Sơn và đỉnh Nà Lay",
      "Làng du lịch sinh thái cộng đồng Hữu Liên",
      "Động Tam Thanh – Nhị Thanh và tượng Nàng Tô Thị",
      "Thành nhà Mạc",
      "Khu di tích lịch sử Ải Chi Lăng",
      "Đền Mẫu Đồng Đăng và Đền Bắc Lệ",
      "Chợ Đông Kinh và Cửa khẩu quốc tế Hữu Nghị"
    ],
    "cuisine": [
      {
        "name": "Vịt quay Lạng Sơn",
        "desc": "Vịt tẩm ướp mật ong, lá mắc mật và gia vị bí truyền rồi quay vàng ruộm, da giòn bóng, thịt thơm mềm, ăn kèm nước chấm sền sệt."
      },
      {
        "name": "Phở chua Lạng Sơn",
        "desc": "Món phở trộn nguội độc đáo gồm bánh phở mềm, xá xíu, khoai lang chiên sợi, dạ dày, lạc rang, rau thơm chan nước sốt chua ngọt đậm đà."
      },
      {
        "name": "Khâu nhục",
        "desc": "Thịt ba chỉ hấp cách thủy nhiều giờ cùng khoai môn, nấm hương, mộc nhĩ, ngũ vị hương cho đến khi mềm tan."
      },
      {
        "name": "Bánh cuốn trứng",
        "desc": "Bánh cuốn tráng nóng có nhân trứng gà lòng đào, ăn cùng nước chấm thịt băm và măng ớt mắc mật."
      },
      {
        "name": "Lợn quay nguyên con",
        "desc": "Nhồi đầy lá mắc mật vào bụng lợn rồi quay đều trên than hồng cho lớp bì nổ giòn tan."
      },
      {
        "name": "Bánh áp chao",
        "desc": "Vỏ làm từ bột nếp, nhân thịt vịt ướp gia vị, chiên giòn nóng hổi, rất hợp ăn vào mùa đông."
      },
      {
        "name": "Na Chi Lăng và quýt Bắc Sơn",
        "desc": "Trái cây đặc sản trồng trên núi đá vôi, vị ngọt đậm và thơm."
      },
      {
        "name": "Rượu Mẫu Sơn",
        "desc": "Đặc sản nổi tiếng của đồng bào Dao, mùi thơm thảo mộc."
      },
      {
        "name": "Măng ớt ngâm mắc mật",
        "desc": "Gia vị không thể thiếu trong bữa ăn xứ Lạng."
      },
      {
        "name": "Bánh ngải và bánh khảo",
        "desc": "Bánh truyền thống của người Tày, Nùng."
      },
      {
        "name": "Hoa hồi khô và tinh dầu hồi",
        "desc": "Sản phẩm đặc trưng của thủ phủ hồi Lạng Sơn."
      }
    ],
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\nTháng 1–2 âm lịch, tháng 7 và tháng 10–11, tháng 12–1.\n\n7.2. Phương tiện di chuyển\nĐến Lạng Sơn: Ô tô cá nhân hoặc xe limousine theo cao tốc Hà Nội – Bắc Giang – Lạng Sơn; hoặc đi tàu hỏa tuyến Hà Nội – Đồng Đăng.\nTrong tỉnh: Taxi, xe máy thuê tại trung tâm; đường lên đỉnh Mẫu Sơn hẹp và dốc, cần tay lái vững.\n\n7.3. Mạng và Internet\nSóng 4G/5G phủ tốt tại khu vực trung tâm, cửa khẩu và các trục đường chính.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Ẩm thực đường phố và lưu trú tại Lạng Sơn có chi phí rất phải chăng.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nDành thời gian đi bộ khám phá chợ đêm Kỳ Lừa và thưởng thức các món ăn vặt nóng hổi buổi tối.\nNếu săn mây và ngắm bình minh tại đỉnh Nà Lay, nên khởi hành leo núi từ 4h30 sáng và mang đèn pin.\nĐặt trước homestay tại Làng du lịch cộng đồng Hữu Liên hoặc Quỳnh Sơn vào dịp cuối tuần.",
    "lat": 21.8537,
    "lng": 106.7615,
    "image_url": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "881.384 người",
    "area": "8.310,18 km²",
    "license_plate": "Mã 12",
    "phone_code": "0205",
    "postal_code": "240000",
    "banner_url": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=85",
    "attractions": [
      {
        "name": "Khu du lịch Mẫu Sơn",
        "address": "Khu du lịch Mẫu Sơn, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Nổi tiếng với khí hậu mát lạnh, biệt thự cổ thời Pháp, đỉnh Phia Po và hiện tượng băng tuyết mùa đông."
      },
      {
        "name": "Thung lũng Bắc Sơn và đỉnh Nà Lay",
        "address": "Thung lũng Bắc Sơn và đỉnh Nà Lay, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Cảnh quan những cánh đồng lúa xen lẫn núi đá vôi kỳ vĩ, nơi lý tưởng ngắm bình minh và biển mây."
      },
      {
        "name": "Làng du lịch sinh thái cộng đồng Hữu Liên",
        "address": "Làng du lịch sinh thái cộng đồng Hữu Liên, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Sở hữu thảo nguyên Đồng Lâm xanh mướt, hồ Nong Dùng và trải nghiệm leo núi thể thao."
      },
      {
        "name": "Động Tam Thanh – Nhị Thanh và tượng Nàng Tô Thị",
        "address": "Động Tam Thanh – Nhị Thanh và tượng Nàng Tô Thị, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Quần thể hang động, chùa cổ và danh thắng gắn liền với văn hóa xứ Lạng."
      },
      {
        "name": "Thành nhà Mạc",
        "address": "Thành nhà Mạc, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80",
        "desc": "Di tích kiến trúc quân sự nằm trên sườn núi, điểm ngắm toàn cảnh đô thị Lạng Sơn."
      },
      {
        "name": "Khu di tích lịch sử Ải Chi Lăng",
        "address": "Khu di tích lịch sử Ải Chi Lăng, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1599818817294-8149ebff156a?w=700&q=80",
        "desc": "Quần thể di tích ghi dấu những chiến công hiển hách trong lịch sử giữ nước."
      },
      {
        "name": "Đền Mẫu Đồng Đăng và Đền Bắc Lệ",
        "address": "Đền Mẫu Đồng Đăng và Đền Bắc Lệ, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80",
        "desc": "Hai điểm du lịch tâm linh nổi tiếng bậc nhất vùng Đông Bắc."
      },
      {
        "name": "Chợ Đông Kinh và Cửa khẩu quốc tế Hữu Nghị",
        "address": "Chợ Đông Kinh và Cửa khẩu quốc tế Hữu Nghị, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do / Vé theo quy định ban quản lý",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Trung tâm mua sắm biên mậu và điểm check-in cột mốc biên giới thiêng liêng."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Lạng Sơn từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Lạng Sơn.\",\"likes\":320,\"shares\":63},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Lạng Sơn\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Lạng Sơn.\",\"likes\":228,\"shares\":40}]",
    "region": "Bắc",
    "sections": {
      "lead": "Lạng Sơn là tỉnh miền núi biên giới nằm ở vùng Đông Bắc Việt Nam, giữ vai trò cửa ngõ giao thương đường bộ và đường sắt quan trọng bậc nhất giữa Việt Nam với Trung Quốc. Xứ Lạng nổi tiếng với cảnh quan núi đá vôi kỳ vĩ, hệ thống hang động, di tích lịch sử – văn hóa lâu đời, chợ biên giới sầm uất và nền ẩm thực đặc sắc.\nTheo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính cấp tỉnh năm 2025, tỉnh Lạng Sơn giữ nguyên diện tích tự nhiên và quy mô dân số, không thực hiện sáp nhập.\nVới đỉnh Mẫu Sơn huyền ảo, thung lũng Bắc Sơn thơ mộng, Công viên địa chất toàn cầu UNESCO Lạng Sơn và hàng trăm lễ hội truyền thống, nơi đây là điểm đến hấp dẫn cho du lịch văn hóa – tâm linh, khám phá địa chất, trải nghiệm vùng cao và mua sắm biên mậu.",
      "geography": {
        "location": "Lạng Sơn nằm ở phía Đông Bắc Tổ quốc, có đường biên giới dài hơn 231 km giáp Khu tự trị dân tộc Choang Quảng Tây với các cửa khẩu trọng điểm như Hữu Nghị, Đồng Đăng, Tân Thanh, Chi Ma. Sau sắp xếp năm 2025, tỉnh tiếp giáp với Cao Bằng, Thái Nguyên, Bắc Ninh và Quảng Ninh.\nTuyến cao tốc Bắc Giang – Lạng Sơn và quốc lộ 1A giúp thời gian di chuyển từ Hà Nội lên xứ Lạng rút ngắn chỉ còn khoảng 2,5–3 giờ.",
        "terrain": "Địa hình Lạng Sơn chủ yếu là đồi núi thấp, xen lẫn các khối núi đá vôi và thung lũng kiến tạo:\nVùng núi đá vôi: Phân bố tại Bắc Sơn, Hữu Lũng, Chi Lăng và khu vực trung tâm, tạo nên nhiều hang động đẹp, thung lũng bằng phẳng và hố sụt kỳ thú.\nKhu vực núi cao Mẫu Sơn: Nằm ở phía Đông Bắc với đỉnh Phia Po cao 1.541 m, có khí hậu á nhiệt đới mát mẻ, thường xuyên có mây mù và băng tuyết mùa đông.\nCác thung lũng và bồn địa: Tiêu biểu là thung lũng Bắc Sơn, cánh đồng Thất Khê và bồn địa Lộc Bình thuận lợi cho nông nghiệp và dân cư.",
        "rivers": "Lạng Sơn có mạng lưới sông suối phong phú, độc đáo nhất là sông Kỳ Cùng – con sông duy nhất ở miền Bắc Việt Nam chảy theo hướng Đông Nam – Tây Bắc sang Trung Quốc rồi đổ ra biển. Ngoài ra còn có sông Thương, sông Bắc Giang, sông Trung cùng nhiều hồ sinh thái như hồ Phai Loạn, hồ Nà Tâm và thảo nguyên Hữu Liên.",
        "origin": "\"Lạng\" bắt nguồn từ địa danh cổ xứ Lạng (vùng đất hiểm trở, phên giậu miền biên ải), \"Sơn\" là non núi; chỉ vùng đất cửa ngõ địa đầu núi non trùng điệp."
      },
      "facts": {
        "population": "881.384 người",
        "area": "8.310,18 km²",
        "terrain": "Đồi núi thấp, núi đá vôi karst & bồn địa",
        "elevation": "200 - 1.541m (đỉnh Phia Po Mẫu Sơn)",
        "licensePlate": "Mã 12",
        "phoneCode": "0205",
        "postalCode": "240000"
      },
      "history": "Xứ Lạng là vùng đất địa đầu Tổ quốc có vị trí quân sự đặc biệt quan trọng suốt hàng nghìn năm lịch sử. Ải Chi Lăng từng là chiến địa lẫy lừng gắn với các chiến công đánh tan quân xâm lược nhà Tống, nhà Minh.\nThế kỷ XVI–XVII, nhà Mạc xây dựng Thành nhà Mạc tại Lạng Sơn để làm căn cứ chiến lược. Thế kỷ XVIII, danh sĩ Ngô Thì Sĩ khi làm Đốc trấn Lạng Sơn đã phát hiện và tôn tạo động Nhị Thanh, lưu lại nhiều bút tích văn học quý giá.\nTrong lịch sử hiện đại, Lạng Sơn là nơi bùng nổ cuộc Khởi nghĩa Bắc Sơn – phát súng mở đầu cho đấu tranh vũ trang cách mạng, và là địa bàn diễn ra Chiến dịch Biên giới năm 1950 làm thay đổi cục diện kháng chiến chống Pháp.",
      "culture": "Lạng Sơn là không gian văn hóa tiêu biểu của đồng bào Tày, Nùng, bên cạnh người Kinh, Dao, Hoa, Sán Chay, Mông. Tỉnh sở hữu Công viên địa chất toàn cầu UNESCO Lạng Sơn và kho tàng văn hóa dân gian cực kỳ phong phú.\nCác nét văn hóa tiêu biểu\nDi sản Thực hành Then của người Tày, Nùng, Thái: Được UNESCO ghi danh là Di sản văn hóa phi vật thể đại diện của nhân loại, gắn với đàn tính và các làn điệu hát Then, hát Sli, hát Lượn.\nTín ngưỡng thờ Mẫu và văn hóa đền chùa: Nổi bật với Đền Mẫu Đồng Đăng, Đền Bắc Lệ, Chùa Tam Thanh – những trung tâm hành hương lớn của miền Bắc.\nVăn hóa chợ phiên và múa sư tử mèo: Múa sư tử mèo của người Tày, Nùng là di sản văn hóa phi vật thể quốc gia không thể thiếu trong các lễ hội đầu xuân.",
      "craftVillages": [
        {
          "name": "Nghề làm ngói âm dương",
          "desc": "Sản phẩm thủ công truyền thống dùng lợp nhà sàn, tạo nên vẻ đẹp cổ kính cho thung lũng Bắc Sơn."
        },
        {
          "name": "Nghề chưng cất rượu Mẫu Sơn",
          "desc": "Ủ bằng men lá rừng với hơn 30 loại thảo dược quý và nguồn nước suối núi cao."
        },
        {
          "name": "Nghề trồng và chế biến hồi, quế",
          "desc": "Lạng Sơn là thủ phủ hoa hồi lớn nhất cả nước, phục vụ ẩm thực, dược liệu và xuất khẩu."
        }
      ],
      "weather": "Lạng Sơn mang khí hậu cận nhiệt đới ẩm vùng núi Đông Bắc, mùa đông lạnh sâu và mùa hè mát hơn đồng bằng.\nMùa xuân: Mùa lễ hội xứ Lạng, hoa đào Mẫu Sơn nở thắm, khí hậu se lạnh dễ chịu.\nMùa hè: Thời tiết ấm áp, mưa rào; vùng núi Mẫu Sơn và thảo nguyên Hữu Liên rất mát mẻ; tháng 8 là mùa thu hoạch na Chi Lăng.\nMùa thu: Trời hanh khô, nắng đẹp; tháng 7 và tháng 10–11 là mùa lúa chín vàng rực tại thung lũng Bắc Sơn.\nMùa đông: Rét đậm, đặc biệt trên đỉnh Mẫu Sơn nhiệt độ có thể xuống dưới 0°C, xuất hiện băng giá và tuyết rơi thu hút đông đảo du khách.",
      "cuisine": [
        {
          "name": "Vịt quay Lạng Sơn",
          "desc": "Vịt tẩm ướp mật ong, lá mắc mật và gia vị bí truyền rồi quay vàng ruộm, da giòn bóng, thịt thơm mềm, ăn kèm nước chấm sền sệt."
        },
        {
          "name": "Phở chua Lạng Sơn",
          "desc": "Món phở trộn nguội độc đáo gồm bánh phở mềm, xá xíu, khoai lang chiên sợi, dạ dày, lạc rang, rau thơm chan nước sốt chua ngọt đậm đà."
        },
        {
          "name": "Khâu nhục",
          "desc": "Thịt ba chỉ hấp cách thủy nhiều giờ cùng khoai môn, nấm hương, mộc nhĩ, ngũ vị hương cho đến khi mềm tan."
        },
        {
          "name": "Bánh cuốn trứng",
          "desc": "Bánh cuốn tráng nóng có nhân trứng gà lòng đào, ăn cùng nước chấm thịt băm và măng ớt mắc mật."
        },
        {
          "name": "Lợn quay nguyên con",
          "desc": "Nhồi đầy lá mắc mật vào bụng lợn rồi quay đều trên than hồng cho lớp bì nổ giòn tan."
        },
        {
          "name": "Bánh áp chao",
          "desc": "Vỏ làm từ bột nếp, nhân thịt vịt ướp gia vị, chiên giòn nóng hổi, rất hợp ăn vào mùa đông."
        },
        {
          "name": "Na Chi Lăng và quýt Bắc Sơn",
          "desc": "Trái cây đặc sản trồng trên núi đá vôi, vị ngọt đậm và thơm."
        },
        {
          "name": "Rượu Mẫu Sơn",
          "desc": "Đặc sản nổi tiếng của đồng bào Dao, mùi thơm thảo mộc."
        },
        {
          "name": "Măng ớt ngâm mắc mật",
          "desc": "Gia vị không thể thiếu trong bữa ăn xứ Lạng."
        },
        {
          "name": "Bánh ngải và bánh khảo",
          "desc": "Bánh truyền thống của người Tày, Nùng."
        },
        {
          "name": "Hoa hồi khô và tinh dầu hồi",
          "desc": "Sản phẩm đặc trưng của thủ phủ hồi Lạng Sơn."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Kỳ Cùng – Tả Phủ",
          "desc": "Lễ hội lớn nhất xứ Lạng với lễ rước kiệu, cướp đầu pháo, múa sư tử mèo và giao lưu hát Sli, hát Lượn.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Đền Mẫu Đồng Đăng",
          "desc": "Lễ hội tâm linh thu hút hàng vạn du khách thập phương cầu bình an, tài lộc.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Lồng Tồng",
          "desc": "Diễn ra rộng khắp các bản làng Tày, Nùng dịp đầu xuân để cầu mưa thuận gió hòa.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Ná Nhèm",
          "desc": "Lễ hội độc đáo tái hiện tích đánh giặc và tín ngưỡng phồn thực cổ truyền.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Bắc Lệ",
          "desc": "Gắn với tín ngưỡng thờ Mẫu Thượng Ngàn nổi tiếng linh thiêng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\nTháng 1–2 âm lịch, tháng 7 và tháng 10–11, tháng 12–1.\n\n7.2. Phương tiện di chuyển\nĐến Lạng Sơn: Ô tô cá nhân hoặc xe limousine theo cao tốc Hà Nội – Bắc Giang – Lạng Sơn; hoặc đi tàu hỏa tuyến Hà Nội – Đồng Đăng.\nTrong tỉnh: Taxi, xe máy thuê tại trung tâm; đường lên đỉnh Mẫu Sơn hẹp và dốc, cần tay lái vững.\n\n7.3. Mạng và Internet\nSóng 4G/5G phủ tốt tại khu vực trung tâm, cửa khẩu và các trục đường chính.\n\n7.4. Tiền tệ và chi phí\nSử dụng VND. Ẩm thực đường phố và lưu trú tại Lạng Sơn có chi phí rất phải chăng.\n\n7.5. Những món ăn và đặc sản nên thử\nDu khách không nên bỏ lỡ các món đặc sản núi rừng trứ danh như thịt gác bếp, cá suối nướng, xôi nếp nương thơm dẻo, rau rừng và các loại rượu men lá truyền thống đậm đà bản sắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\nHòa mình vào không khí ngày hội vùng cao với tiếng khèn Mông réo rắt, điệu xòe Thái nhịp nhàng, các trò chơi dân gian ném pao, kéo co, và tham gia các nghi lễ tạ ơn thần linh đầu xuân.\n\n7.7. Kinh nghiệm tham quan thực tế\nDành thời gian đi bộ khám phá chợ đêm Kỳ Lừa và thưởng thức các món ăn vặt nóng hổi buổi tối.\nNếu săn mây và ngắm bình minh tại đỉnh Nà Lay, nên khởi hành leo núi từ 4h30 sáng và mang đèn pin.\nĐặt trước homestay tại Làng du lịch cộng đồng Hữu Liên hoặc Quỳnh Sơn vào dịp cuối tuần."
    },
    "tourism_types": "[{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1}]"
  },
  {
    "id": 22,
    "name": "Quảng Ngãi",
    "location": "Quảng Ngãi, Việt Nam",
    "category": "Biển & Đảo",
    "description": "Quảng Ngãi là điểm đến có sự kết hợp giữa du lịch biển đảo, văn hóa lịch sử và khám phá thiên nhiên miền núi. Khu vực ven biển nổi tiếng với đảo Lý Sơn, biển Mỹ Khê và những bãi biển còn giữ được vẻ đẹp tự nhiên.\n\nỞ phía tây, du khách có thể khám phá cảnh quan núi rừng, các thác nước, hồ và bản làng của cộng đồng dân tộc thiểu số. Những giá trị văn hóa Sa Huỳnh, văn hóa Chăm và văn hóa các dân tộc Tây Nguyên tạo nên sự đa dạng đặc biệt cho địa phương.\n\nQuảng Ngãi là vùng đất có lịch sử lâu đời, từng là địa bàn cư trú của cư dân văn hóa Sa Huỳnh. Những di chỉ khảo cổ tại Sa Huỳnh phản ánh đời sống, hoạt động sản xuất và giao thương của cư dân cổ.\n\nTrong lịch sử, khu vực này có sự giao thoa giữa văn hóa Chăm và văn hóa Việt. Các di tích, công trình tôn giáo và dấu tích kiến trúc cổ cho thấy sự phát triển của nhiều cộng đồng qua các thời kỳ.\n\nQuảng Ngãi cũng gắn với nhiều sự kiện lịch sử trong thời kỳ đấu tranh cách mạng, tiêu biểu là di tích Sơn Mỹ. Khu vực phía tây có các di tích và địa danh gắn với lịch sử kháng chiến tại Tây Nguyên.\n\nQuảng Ngãi có đời sống văn hóa phong phú với cộng đồng người Kinh, Hrê, Cor, Xơ Đăng và nhiều dân tộc khác.\n\nỞ khu vực ven biển, văn hóa ngư dân thể hiện qua nghề đánh bắt hải sản, lễ hội cầu ngư và các hoạt động tín ngưỡng gắn với biển. Trên đảo Lý Sơn, người dân có truyền thống trồng hành, tỏi và khai thác thủy sản.\n\nỞ khu vực miền núi, cộng đồng dân tộc thiểu số lưu giữ nhiều phong tục, lễ hội, nhà ở truyền thống và nghệ thuật dân gian. Không gian văn hóa cồng chiêng, các lễ hội mừng lúa mới và sinh hoạt cộng đồng góp phần tạo nên bản sắc riêng.",
    "overview": "Quảng Ngãi là điểm đến có sự kết hợp giữa du lịch biển đảo, văn hóa lịch sử và khám phá thiên nhiên miền núi. Khu vực ven biển nổi tiếng với đảo Lý Sơn, biển Mỹ Khê và những bãi biển còn giữ được vẻ đẹp tự nhiên.\n\nỞ phía tây, du khách có thể khám phá cảnh quan núi rừng, các thác nước, hồ và bản làng của cộng đồng dân tộc thiểu số. Những giá trị văn hóa Sa Huỳnh, văn hóa Chăm và văn hóa các dân tộc Tây Nguyên tạo nên sự đa dạng đặc biệt cho địa phương.",
    "highlights": "[\"Đảo Lý Sơn\",\"Hang Câu\",\"Cổng Tò Vò\",\"Đỉnh Thới Lới\",\"Đảo Bé\",\"Biển Mỹ Khê\",\"Biển Sa Huỳnh\",\"Khu chứng tích Sơn Mỹ\",\"Di tích văn hóa Sa Huỳnh\",\"Chùa Thiên Ấn\",\"Thành cổ Châu Sa\",\"Măng Đen\",\"Hồ Đăk Ke\",\"Thác Pa Sỹ\",\"Nhà thờ gỗ Kon Tum\",\"Cầu treo Kon Klor\",\"Tòa Giám mục Kon Tum\"]",
    "cuisine": "[\"Don Quảng Ngãi\",\"Cá bống sông Trà\",\"Ram bắp\",\"Mạch nha\",\"Tỏi Lý Sơn\",\"Gỏi tỏi\",\"Chim mía\",\"Cá niên\",\"Các món ăn từ cá và hải sản\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường là thời điểm phù hợp để tham quan đảo Lý Sơn và các bãi biển. Du khách nên hạn chế lên kế hoạch đi đảo vào thời điểm có bão hoặc biển động. Khu vực Măng Đen có khí hậu mát mẻ, có thể tham quan vào nhiều thời điểm trong năm.\n\n7.2. Phương tiện di chuyển\n\nĐến Quảng Ngãi: Có thể đi bằng tàu hỏa, xe khách hoặc ô tô cá nhân.\n\nĐến Lý Sơn: Di chuyển đến cảng Sa Kỳ và sử dụng tàu theo tuyến hoạt động.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô cá nhân và xe dịch vụ.\n\nTham quan miền núi: Nên kiểm tra điều kiện đường sá và thời tiết trước chuyến đi.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có dịch vụ tại khu vực đô thị và điểm du lịch chính. Trên đảo và tại một số khu vực miền núi, chất lượng kết nối có thể thay đổi tùy vị trí.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Các cơ sở lưu trú và nhà hàng tại khu vực du lịch chính thường hỗ trợ thanh toán điện tử. Du khách nên chuẩn bị tiền mặt khi tham quan đảo, chợ địa phương và bản làng.\n\n7.5. Những món ăn và đặc sản nên thử\n\nDon, cá bống sông Trà, ram bắp, mạch nha, tỏi Lý Sơn, gỏi tỏi và cá niên là những món ăn đáng thử. Du khách có thể mua tỏi, hành, mạch nha và các sản phẩm hải sản làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tìm hiểu lễ khao lề thế lính Hoàng Sa, tham gia các hoạt động văn hóa của cư dân biển đảo và khám phá đời sống cộng đồng tại vùng cao nguyên. Những trải nghiệm như tham quan ruộng tỏi, khám phá núi lửa, thưởng thức ẩm thực và tìm hiểu văn hóa cồng chiêng là điểm nhấn của địa phương.",
    "lat": 15.1205,
    "lng": 108.7923,
    "image_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Đang cập nhật",
    "area": "Khoảng 14.832,55 km²",
    "license_plate": "76",
    "phone_code": "255",
    "postal_code": "57000",
    "banner_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85",
    "attractions": [
      {
        "name": "Đảo Lý Sơn",
        "address": "Đảo Lý Sơn, Tỉnh Quảng Ngãi",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Điểm đến nổi tiếng với cảnh quan núi lửa, bãi biển và cánh đồng tỏi."
      },
      {
        "name": "Hang Câu",
        "address": "Hang Câu, Tỉnh Quảng Ngãi",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Địa điểm có vách đá ven biển độc đáo."
      },
      {
        "name": "Cổng Tò Vò",
        "address": "Cổng Tò Vò, Tỉnh Quảng Ngãi",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Vòm đá tự nhiên nổi tiếng trên đảo Lý Sơn."
      },
      {
        "name": "Đỉnh Thới Lới",
        "address": "Đỉnh Thới Lới, Tỉnh Quảng Ngãi",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Khu vực núi lửa có tầm nhìn rộng ra biển."
      },
      {
        "name": "Đảo Bé",
        "address": "Đảo Bé, Tỉnh Quảng Ngãi",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Điểm đến nổi bật với bãi biển và cảnh quan nước trong."
      },
      {
        "name": "Biển Mỹ Khê",
        "address": "Biển Mỹ Khê, Tỉnh Quảng Ngãi",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Bãi biển có bờ cát dài và cảnh quan thoáng đãng."
      },
      {
        "name": "Biển Sa Huỳnh",
        "address": "Biển Sa Huỳnh, Tỉnh Quảng Ngãi",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Khu vực ven biển nổi tiếng với cảnh quan tự nhiên."
      },
      {
        "name": "Khu chứng tích Sơn Mỹ",
        "address": "Khu chứng tích Sơn Mỹ, Tỉnh Quảng Ngãi",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Di tích lịch sử gắn với sự kiện Sơn Mỹ."
      },
      {
        "name": "Di tích văn hóa Sa Huỳnh",
        "address": "Di tích văn hóa Sa Huỳnh, Tỉnh Quảng Ngãi",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Khu vực tìm hiểu về nền văn hóa khảo cổ cổ đại."
      },
      {
        "name": "Chùa Thiên Ấn",
        "address": "Chùa Thiên Ấn, Tỉnh Quảng Ngãi",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Công trình Phật giáo nổi tiếng trên núi Thiên Ấn."
      },
      {
        "name": "Thành cổ Châu Sa",
        "address": "Thành cổ Châu Sa, Tỉnh Quảng Ngãi",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Di tích thành lũy cổ gắn với văn hóa Chăm."
      },
      {
        "name": "Măng Đen",
        "address": "Măng Đen, Tỉnh Quảng Ngãi",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Điểm đến có khí hậu mát mẻ, rừng thông và hồ nước."
      },
      {
        "name": "Hồ Đăk Ke",
        "address": "Hồ Đăk Ke, Tỉnh Quảng Ngãi",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Hồ nước nổi tiếng với cảnh quan yên bình."
      },
      {
        "name": "Thác Pa Sỹ",
        "address": "Thác Pa Sỹ, Tỉnh Quảng Ngãi",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Thác nước nằm giữa không gian rừng núi."
      },
      {
        "name": "Nhà thờ gỗ Kon Tum",
        "address": "Nhà thờ gỗ Kon Tum, Tỉnh Quảng Ngãi",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Công trình kiến trúc tôn giáo nổi bật."
      },
      {
        "name": "Cầu treo Kon Klor",
        "address": "Cầu treo Kon Klor, Tỉnh Quảng Ngãi",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Cây cầu nổi tiếng bắc qua sông Đăk Bla."
      },
      {
        "name": "Tòa Giám mục Kon Tum",
        "address": "Tòa Giám mục Kon Tum, Tỉnh Quảng Ngãi",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Công trình có giá trị kiến trúc và lịch sử."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Quảng Ngãi từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Quảng Ngãi.\",\"likes\":377,\"shares\":41},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Quảng Ngãi\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Quảng Ngãi.\",\"likes\":317,\"shares\":66}]",
    "region": "Trung",
    "sections": {
      "lead": "Quảng Ngãi là điểm đến có sự kết hợp giữa du lịch biển đảo, văn hóa lịch sử và khám phá thiên nhiên miền núi. Khu vực ven biển nổi tiếng với đảo Lý Sơn, biển Mỹ Khê và những bãi biển còn giữ được vẻ đẹp tự nhiên.\n\nỞ phía tây, du khách có thể khám phá cảnh quan núi rừng, các thác nước, hồ và bản làng của cộng đồng dân tộc thiểu số. Những giá trị văn hóa Sa Huỳnh, văn hóa Chăm và văn hóa các dân tộc Tây Nguyên tạo nên sự đa dạng đặc biệt cho địa phương.",
      "geography": {
        "location": "Quảng Ngãi nằm ở khu vực duyên hải Nam Trung Bộ, có cả vùng đồng bằng ven biển, khu vực miền núi và vùng cao nguyên phía tây. Tỉnh có vị trí kết nối giữa duyên hải miền Trung với khu vực Tây Nguyên, đồng thời có đường bờ biển và nhiều đảo ven bờ.",
        "terrain": "Địa hình Quảng Ngãi đa dạng, gồm đồng bằng ven biển, đồi núi, cao nguyên và vùng đảo. Phía đông có các bãi biển, cửa sông và đồng bằng; phía tây là khu vực núi rừng với cảnh quan cao nguyên, thác nước và các cộng đồng dân tộc thiểu số.",
        "rivers": "Sông Trà Khúc là dòng sông tiêu biểu của Quảng Ngãi, gắn với đời sống và sản xuất của người dân. Ngoài ra, tỉnh còn có các hệ thống sông như sông Trà Bồng, sông Vệ và nhiều suối ở khu vực miền núi.",
        "origin": "Tên gọi Quảng Ngãi được sử dụng từ thời kỳ hình thành các đơn vị hành chính ở miền Trung. Đây là vùng đất có lịch sử lâu đời, gắn với văn hóa Sa Huỳnh, văn hóa Chăm và quá trình khai phá của cư dân Việt."
      },
      "facts": {
        "population": "Đang cập nhật",
        "area": "Khoảng 14.832,55 km²",
        "terrain": "Đồng bằng ven biển, núi và cao nguyên",
        "elevation": "Thay đổi theo khu vực",
        "licensePlate": "76",
        "phoneCode": "255",
        "postalCode": "57000"
      },
      "history": "Quảng Ngãi là vùng đất có lịch sử lâu đời, từng là địa bàn cư trú của cư dân văn hóa Sa Huỳnh. Những di chỉ khảo cổ tại Sa Huỳnh phản ánh đời sống, hoạt động sản xuất và giao thương của cư dân cổ.\n\nTrong lịch sử, khu vực này có sự giao thoa giữa văn hóa Chăm và văn hóa Việt. Các di tích, công trình tôn giáo và dấu tích kiến trúc cổ cho thấy sự phát triển của nhiều cộng đồng qua các thời kỳ.\n\nQuảng Ngãi cũng gắn với nhiều sự kiện lịch sử trong thời kỳ đấu tranh cách mạng, tiêu biểu là di tích Sơn Mỹ. Khu vực phía tây có các di tích và địa danh gắn với lịch sử kháng chiến tại Tây Nguyên.",
      "culture": "Quảng Ngãi có đời sống văn hóa phong phú với cộng đồng người Kinh, Hrê, Cor, Xơ Đăng và nhiều dân tộc khác.\n\nỞ khu vực ven biển, văn hóa ngư dân thể hiện qua nghề đánh bắt hải sản, lễ hội cầu ngư và các hoạt động tín ngưỡng gắn với biển. Trên đảo Lý Sơn, người dân có truyền thống trồng hành, tỏi và khai thác thủy sản.\n\nỞ khu vực miền núi, cộng đồng dân tộc thiểu số lưu giữ nhiều phong tục, lễ hội, nhà ở truyền thống và nghệ thuật dân gian. Không gian văn hóa cồng chiêng, các lễ hội mừng lúa mới và sinh hoạt cộng đồng góp phần tạo nên bản sắc riêng.",
      "weather": "Quảng Ngãi có khí hậu nhiệt đới gió mùa, nhưng có sự khác biệt giữa khu vực ven biển và miền núi.\n\nMùa khô (thường từ tháng 2–8): Thuận lợi cho du lịch biển đảo và tham quan ngoài trời.\n\nMùa mưa (thường từ tháng 9–12): Có thể xuất hiện mưa lớn và bão, đặc biệt tại khu vực ven biển.\n\nMùa hè: Phù hợp với các hoạt động nghỉ dưỡng biển và khám phá đảo Lý Sơn.\n\nMùa xuân: Thời tiết tương đối dễ chịu, thích hợp tham quan các di tích và bản làng.",
      "cuisine": [
        {
          "name": "Don Quảng Ngãi",
          "desc": "Món ăn đặc trưng được chế biến từ loài nhuyễn thể sống ở vùng nước lợ."
        },
        {
          "name": "Cá bống sông Trà",
          "desc": "Món cá kho nổi tiếng với hương vị đậm đà."
        },
        {
          "name": "Ram bắp",
          "desc": "Món ăn dân dã làm từ bắp non và các nguyên liệu địa phương."
        },
        {
          "name": "Mạch nha",
          "desc": "Đặc sản truyền thống có vị ngọt dịu."
        },
        {
          "name": "Tỏi Lý Sơn",
          "desc": "Sản phẩm nông nghiệp nổi tiếng của đảo."
        },
        {
          "name": "Gỏi tỏi",
          "desc": "Món ăn độc đáo sử dụng thân tỏi non."
        },
        {
          "name": "Chim mía",
          "desc": "Đặc sản gắn với vùng trồng mía."
        },
        {
          "name": "Cá niên",
          "desc": "Loại cá đặc trưng tại các dòng suối miền núi."
        },
        {
          "name": "Các món ăn từ cá và hải sản",
          "desc": "Phong phú tại những khu vực ven biển và đảo."
        }
      ],
      "festivals": [
        {
          "name": "Lễ khao lề thế lính Hoàng Sa",
          "desc": "Nghi lễ truyền thống gắn với lịch sử đội Hoàng Sa và hoạt động bảo vệ chủ quyền biển đảo.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đua thuyền Tứ linh",
          "desc": "Hoạt động văn hóa đặc sắc của cư dân Lý Sơn.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội cầu ngư",
          "desc": "Nghi lễ truyền thống của cộng đồng ngư dân ven biển.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội mừng lúa mới",
          "desc": "Hoạt động văn hóa của một số cộng đồng dân tộc miền núi.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội cồng chiêng",
          "desc": "Không gian sinh hoạt văn hóa truyền thống của các dân tộc Tây Nguyên.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường là thời điểm phù hợp để tham quan đảo Lý Sơn và các bãi biển. Du khách nên hạn chế lên kế hoạch đi đảo vào thời điểm có bão hoặc biển động. Khu vực Măng Đen có khí hậu mát mẻ, có thể tham quan vào nhiều thời điểm trong năm.\n\n7.2. Phương tiện di chuyển\n\nĐến Quảng Ngãi: Có thể đi bằng tàu hỏa, xe khách hoặc ô tô cá nhân.\n\nĐến Lý Sơn: Di chuyển đến cảng Sa Kỳ và sử dụng tàu theo tuyến hoạt động.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô cá nhân và xe dịch vụ.\n\nTham quan miền núi: Nên kiểm tra điều kiện đường sá và thời tiết trước chuyến đi.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có dịch vụ tại khu vực đô thị và điểm du lịch chính. Trên đảo và tại một số khu vực miền núi, chất lượng kết nối có thể thay đổi tùy vị trí.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Các cơ sở lưu trú và nhà hàng tại khu vực du lịch chính thường hỗ trợ thanh toán điện tử. Du khách nên chuẩn bị tiền mặt khi tham quan đảo, chợ địa phương và bản làng.\n\n7.5. Những món ăn và đặc sản nên thử\n\nDon, cá bống sông Trà, ram bắp, mạch nha, tỏi Lý Sơn, gỏi tỏi và cá niên là những món ăn đáng thử. Du khách có thể mua tỏi, hành, mạch nha và các sản phẩm hải sản làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tìm hiểu lễ khao lề thế lính Hoàng Sa, tham gia các hoạt động văn hóa của cư dân biển đảo và khám phá đời sống cộng đồng tại vùng cao nguyên. Những trải nghiệm như tham quan ruộng tỏi, khám phá núi lửa, thưởng thức ẩm thực và tìm hiểu văn hóa cồng chiêng là điểm nhấn của địa phương."
    },
    "tourism_types": "[{\"code\":\"SEA\",\"name\":\"Biển & Hải đảo\",\"icon\":\"🏖️\",\"priority\":1},{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1}]"
  },
  {
    "id": 23,
    "name": "Gia Lai",
    "location": "Gia Lai, Việt Nam",
    "category": "Khám phá Tây Nguyên",
    "description": "Gia Lai là điểm đến nổi bật nhờ sự kết hợp giữa cảnh quan cao nguyên và du lịch biển. Du khách có thể khám phá những hồ nước hình thành từ miệng núi lửa, đồi chè, thác nước, rừng thông và những bãi biển đẹp.\n\nVùng cao nguyên hấp dẫn bởi không gian thiên nhiên rộng lớn, khí hậu dễ chịu và văn hóa của các dân tộc bản địa. Khu vực ven biển lại nổi bật với các bãi tắm, vịnh biển, làng chài và di tích lịch sử.\n\nGia Lai là vùng đất có lịch sử lâu đời, gắn với quá trình cư trú của các cộng đồng dân tộc Tây Nguyên như Jrai, Bahnar và nhiều nhóm dân tộc khác.\n\nTrong quá khứ, khu vực cao nguyên có những hình thức tổ chức cộng đồng, tập quán sinh hoạt và hoạt động trao đổi hàng hóa riêng. Các nhà rông, nhà dài, bến nước và những khu nhà mồ truyền thống phản ánh đời sống văn hóa của cư dân bản địa.\n\nKhu vực ven biển có lịch sử gắn với văn hóa Chăm, hoạt động giao thương và quá trình khai phá của cư dân Việt. Những di tích như tháp Chăm và các công trình cổ là minh chứng cho sự giao thoa văn hóa trong lịch sử.\n\nGia Lai có đời sống văn hóa đa dạng với sự hiện diện của nhiều dân tộc, trong đó có Jrai, Bahnar, Kinh và các cộng đồng khác.\n\nKhông gian văn hóa cồng chiêng Tây Nguyên là nét đặc trưng nổi bật. Cồng chiêng xuất hiện trong nhiều nghi lễ quan trọng như lễ mừng lúa mới, lễ bỏ mả và các hoạt động cộng đồng.\n\nNhà rông, nhà dài, nghề dệt thổ cẩm và nghệ thuật tạc tượng gỗ cũng góp phần tạo nên bản sắc văn hóa địa phương. Ở vùng ven biển, văn hóa ngư dân thể hiện qua lễ hội cầu ngư, nghề đánh bắt và các hoạt động tín ngưỡng gắn với biển.",
    "overview": "Gia Lai là điểm đến nổi bật nhờ sự kết hợp giữa cảnh quan cao nguyên và du lịch biển. Du khách có thể khám phá những hồ nước hình thành từ miệng núi lửa, đồi chè, thác nước, rừng thông và những bãi biển đẹp.\n\nVùng cao nguyên hấp dẫn bởi không gian thiên nhiên rộng lớn, khí hậu dễ chịu và văn hóa của các dân tộc bản địa. Khu vực ven biển lại nổi bật với các bãi tắm, vịnh biển, làng chài và di tích lịch sử.",
    "highlights": "[\"Biển Hồ T'Nưng\",\"Núi lửa Chư Đăng Ya\",\"Đồi chè Biển Hồ\",\"Thác Phú Cường\",\"Hồ thủy điện Yaly\",\"Chùa Minh Thành\",\"Nhà tù Pleiku\",\"Eo Gió\",\"Kỳ Co\",\"Ghềnh Ráng – Tiên Sa\",\"Tháp Đôi\",\"Tháp Bánh Ít\",\"Đầm Thị Nại\",\"Cù Lao Xanh\"]",
    "cuisine": "[\"Phở khô Gia Lai\",\"Bún mắm cua\",\"Gà nướng cơm lam\",\"Bò một nắng\",\"Muối kiến vàng\",\"Cá chua\",\"Bánh hỏi lòng heo\",\"Bún chả cá\",\"Bánh xèo tôm nhảy\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô phù hợp khám phá cao nguyên, hồ nước và các điểm tham quan ngoài trời. Cuối năm là thời điểm có thể kết hợp ngắm hoa dã quỳ và tìm hiểu văn hóa địa phương. Mùa hè phù hợp với du lịch biển tại khu vực ven biển.\n\n7.2. Phương tiện di chuyển\n\nĐến Gia Lai: Có thể đi bằng máy bay đến các sân bay đang khai thác phù hợp, xe khách hoặc ô tô cá nhân.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô cá nhân và xe dịch vụ.\n\nTham quan cao nguyên: Nên lựa chọn phương tiện phù hợp với địa hình đồi núi.\n\nTham quan biển đảo: Có thể sử dụng tàu hoặc phương tiện đường thủy theo tuyến được tổ chức.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có dịch vụ tại khu vực đô thị và điểm du lịch chính. Ở vùng núi, khu vực rừng và một số đảo xa, tín hiệu có thể không ổn định.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể thanh toán điện tử tại nhiều khách sạn, nhà hàng và cơ sở kinh doanh. Nên chuẩn bị tiền mặt khi tham quan bản làng, chợ địa phương và khu vực xa trung tâm.\n\n7.5. Những món ăn và đặc sản nên thử\n\nPhở khô Gia Lai, gà nướng cơm lam, bò một nắng, muối kiến vàng, bún mắm cua, bánh hỏi lòng heo và bánh xèo tôm nhảy là những món ăn đáng thử. Cà phê, hồ tiêu và các sản phẩm nông nghiệp địa phương cũng phù hợp làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tìm hiểu văn hóa cồng chiêng, tham quan nhà rông, trải nghiệm ẩm thực Tây Nguyên và khám phá các làng nghề truyền thống. Tại khu vực ven biển, các hoạt động tham quan làng chài, thưởng thức hải sản và tìm hiểu lễ hội cầu ngư là những trải nghiệm đáng chú ý.",
    "lat": 13.9833,
    "lng": 108,
    "image_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Đang cập nhật",
    "area": "Khoảng 21.576,53 km²",
    "license_plate": "81",
    "phone_code": "269",
    "postal_code": "60000",
    "banner_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85",
    "attractions": [
      {
        "name": "Biển Hồ T'Nưng",
        "address": "Biển Hồ T'Nưng, Tỉnh Gia Lai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Hồ nước tự nhiên nổi tiếng với cảnh quan xanh và mặt hồ rộng."
      },
      {
        "name": "Núi lửa Chư Đăng Ya",
        "address": "Núi lửa Chư Đăng Ya, Tỉnh Gia Lai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Điểm đến có cảnh quan núi lửa và những cánh đồng hoa theo mùa."
      },
      {
        "name": "Đồi chè Biển Hồ",
        "address": "Đồi chè Biển Hồ, Tỉnh Gia Lai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Khu vực trồng chè với những hàng cây xanh trải dài."
      },
      {
        "name": "Thác Phú Cường",
        "address": "Thác Phú Cường, Tỉnh Gia Lai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Thác nước nổi bật giữa không gian núi rừng."
      },
      {
        "name": "Hồ thủy điện Yaly",
        "address": "Hồ thủy điện Yaly, Tỉnh Gia Lai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Công trình thủy điện gắn với cảnh quan sông Sê San."
      },
      {
        "name": "Chùa Minh Thành",
        "address": "Chùa Minh Thành, Tỉnh Gia Lai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Công trình Phật giáo có kiến trúc nổi bật."
      },
      {
        "name": "Nhà tù Pleiku",
        "address": "Nhà tù Pleiku, Tỉnh Gia Lai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Di tích lịch sử gắn với thời kỳ chiến tranh."
      },
      {
        "name": "Eo Gió",
        "address": "Eo Gió, Tỉnh Gia Lai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Danh thắng ven biển với cảnh quan vách đá và biển rộng."
      },
      {
        "name": "Kỳ Co",
        "address": "Kỳ Co, Tỉnh Gia Lai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Bãi biển nổi tiếng với nước biển trong và bờ cát đẹp."
      },
      {
        "name": "Ghềnh Ráng – Tiên Sa",
        "address": "Ghềnh Ráng – Tiên Sa, Tỉnh Gia Lai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Khu danh thắng ven biển có giá trị cảnh quan."
      },
      {
        "name": "Tháp Đôi",
        "address": "Tháp Đôi, Tỉnh Gia Lai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Công trình kiến trúc Chăm cổ."
      },
      {
        "name": "Tháp Bánh Ít",
        "address": "Tháp Bánh Ít, Tỉnh Gia Lai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Quần thể tháp Chăm có giá trị lịch sử và kiến trúc."
      },
      {
        "name": "Đầm Thị Nại",
        "address": "Đầm Thị Nại, Tỉnh Gia Lai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Vùng đầm nước rộng, gắn với hệ sinh thái và hoạt động đánh bắt thủy sản."
      },
      {
        "name": "Cù Lao Xanh",
        "address": "Cù Lao Xanh, Tỉnh Gia Lai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Hòn đảo có cảnh quan biển tự nhiên."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Gia Lai từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Gia Lai.\",\"likes\":190,\"shares\":60},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Gia Lai\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Gia Lai.\",\"likes\":116,\"shares\":48}]",
    "region": "Trung",
    "sections": {
      "lead": "Gia Lai là điểm đến nổi bật nhờ sự kết hợp giữa cảnh quan cao nguyên và du lịch biển. Du khách có thể khám phá những hồ nước hình thành từ miệng núi lửa, đồi chè, thác nước, rừng thông và những bãi biển đẹp.\n\nVùng cao nguyên hấp dẫn bởi không gian thiên nhiên rộng lớn, khí hậu dễ chịu và văn hóa của các dân tộc bản địa. Khu vực ven biển lại nổi bật với các bãi tắm, vịnh biển, làng chài và di tích lịch sử.",
      "geography": {
        "location": "Gia Lai nằm ở khu vực Tây Nguyên và duyên hải Nam Trung Bộ, có địa hình trải dài từ vùng cao nguyên phía tây đến vùng ven biển phía đông. Tỉnh có vị trí kết nối giữa Tây Nguyên với các tỉnh duyên hải miền Trung và có vai trò quan trọng trong giao thương khu vực.",
        "terrain": "Địa hình Gia Lai đa dạng, gồm cao nguyên bazan, đồi núi, thung lũng, đồng bằng ven biển và đường bờ biển. Khu vực cao nguyên có đất đỏ bazan màu mỡ, thích hợp trồng cà phê, hồ tiêu, cao su và nhiều loại cây công nghiệp. Khu vực ven biển có bãi cát, đầm phá, vịnh và các bán đảo.",
        "rivers": "Gia Lai có hệ thống sông suối phong phú, tiêu biểu là sông Ba, sông Sê San và nhiều phụ lưu. Các dòng sông có vai trò quan trọng đối với sản xuất nông nghiệp, thủy điện và đời sống dân cư.",
        "origin": "Tên gọi Gia Lai gắn với vùng đất Tây Nguyên, nơi sinh sống lâu đời của cộng đồng người Jrai và nhiều dân tộc khác. Địa danh này phản ánh dấu ấn lịch sử, văn hóa của vùng cao nguyên."
      },
      "facts": {
        "population": "Đang cập nhật",
        "area": "Khoảng 21.576,53 km²",
        "terrain": "Cao nguyên, đồi núi, đồng bằng ven biển",
        "elevation": "Thay đổi theo khu vực",
        "licensePlate": "81",
        "phoneCode": "269",
        "postalCode": "60000"
      },
      "history": "Gia Lai là vùng đất có lịch sử lâu đời, gắn với quá trình cư trú của các cộng đồng dân tộc Tây Nguyên như Jrai, Bahnar và nhiều nhóm dân tộc khác.\n\nTrong quá khứ, khu vực cao nguyên có những hình thức tổ chức cộng đồng, tập quán sinh hoạt và hoạt động trao đổi hàng hóa riêng. Các nhà rông, nhà dài, bến nước và những khu nhà mồ truyền thống phản ánh đời sống văn hóa của cư dân bản địa.\n\nKhu vực ven biển có lịch sử gắn với văn hóa Chăm, hoạt động giao thương và quá trình khai phá của cư dân Việt. Những di tích như tháp Chăm và các công trình cổ là minh chứng cho sự giao thoa văn hóa trong lịch sử.",
      "culture": "Gia Lai có đời sống văn hóa đa dạng với sự hiện diện của nhiều dân tộc, trong đó có Jrai, Bahnar, Kinh và các cộng đồng khác.\n\nKhông gian văn hóa cồng chiêng Tây Nguyên là nét đặc trưng nổi bật. Cồng chiêng xuất hiện trong nhiều nghi lễ quan trọng như lễ mừng lúa mới, lễ bỏ mả và các hoạt động cộng đồng.\n\nNhà rông, nhà dài, nghề dệt thổ cẩm và nghệ thuật tạc tượng gỗ cũng góp phần tạo nên bản sắc văn hóa địa phương. Ở vùng ven biển, văn hóa ngư dân thể hiện qua lễ hội cầu ngư, nghề đánh bắt và các hoạt động tín ngưỡng gắn với biển.",
      "weather": "Gia Lai có sự khác biệt khí hậu giữa khu vực cao nguyên và ven biển.\n\nMùa khô (thường từ tháng 11–4): Thuận lợi cho tham quan cao nguyên, hồ nước và các điểm du lịch ngoài trời.\n\nMùa mưa (thường từ tháng 5–10): Cảnh quan cây cối xanh tươi, thác nước có lượng nước lớn hơn nhưng việc di chuyển ở một số khu vực có thể khó khăn.\n\nCuối năm và đầu năm: Thời điểm thích hợp để ngắm hoa dã quỳ tại một số khu vực cao nguyên.\n\nMùa hè: Phù hợp với du lịch biển tại khu vực ven biển.",
      "cuisine": [
        {
          "name": "Phở khô Gia Lai",
          "desc": "Món ăn nổi tiếng với hai phần bánh phở và nước dùng riêng."
        },
        {
          "name": "Bún mắm cua",
          "desc": "Món ăn có hương vị đặc trưng của vùng cao nguyên."
        },
        {
          "name": "Gà nướng cơm lam",
          "desc": "Món ăn truyền thống thường được chế biến theo phong cách Tây Nguyên."
        },
        {
          "name": "Bò một nắng",
          "desc": "Đặc sản thịt bò được tẩm ướp và phơi nắng."
        },
        {
          "name": "Muối kiến vàng",
          "desc": "Loại gia vị độc đáo của một số cộng đồng dân tộc."
        },
        {
          "name": "Cá chua",
          "desc": "Món ăn lên men truyền thống của người dân vùng cao."
        },
        {
          "name": "Bánh hỏi lòng heo",
          "desc": "Món ăn nổi tiếng tại khu vực ven biển."
        },
        {
          "name": "Bún chả cá",
          "desc": "Món ăn phổ biến ở các đô thị ven biển."
        },
        {
          "name": "Bánh xèo tôm nhảy",
          "desc": "Đặc sản có tôm tươi và lớp bánh giòn."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội đâm trâu",
          "desc": "Nghi lễ truyền thống của một số cộng đồng dân tộc Tây Nguyên.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ mừng lúa mới",
          "desc": "Hoạt động tín ngưỡng gắn với mùa màng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ bỏ mả",
          "desc": "Nghi lễ quan trọng trong đời sống tinh thần của một số cộng đồng bản địa.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội cầu ngư",
          "desc": "Lễ hội truyền thống của cư dân ven biển.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội cồng chiêng",
          "desc": "Hoạt động văn hóa gắn với không gian văn hóa cồng chiêng Tây Nguyên.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô phù hợp khám phá cao nguyên, hồ nước và các điểm tham quan ngoài trời. Cuối năm là thời điểm có thể kết hợp ngắm hoa dã quỳ và tìm hiểu văn hóa địa phương. Mùa hè phù hợp với du lịch biển tại khu vực ven biển.\n\n7.2. Phương tiện di chuyển\n\nĐến Gia Lai: Có thể đi bằng máy bay đến các sân bay đang khai thác phù hợp, xe khách hoặc ô tô cá nhân.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô cá nhân và xe dịch vụ.\n\nTham quan cao nguyên: Nên lựa chọn phương tiện phù hợp với địa hình đồi núi.\n\nTham quan biển đảo: Có thể sử dụng tàu hoặc phương tiện đường thủy theo tuyến được tổ chức.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có dịch vụ tại khu vực đô thị và điểm du lịch chính. Ở vùng núi, khu vực rừng và một số đảo xa, tín hiệu có thể không ổn định.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể thanh toán điện tử tại nhiều khách sạn, nhà hàng và cơ sở kinh doanh. Nên chuẩn bị tiền mặt khi tham quan bản làng, chợ địa phương và khu vực xa trung tâm.\n\n7.5. Những món ăn và đặc sản nên thử\n\nPhở khô Gia Lai, gà nướng cơm lam, bò một nắng, muối kiến vàng, bún mắm cua, bánh hỏi lòng heo và bánh xèo tôm nhảy là những món ăn đáng thử. Cà phê, hồ tiêu và các sản phẩm nông nghiệp địa phương cũng phù hợp làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tìm hiểu văn hóa cồng chiêng, tham quan nhà rông, trải nghiệm ẩm thực Tây Nguyên và khám phá các làng nghề truyền thống. Tại khu vực ven biển, các hoạt động tham quan làng chài, thưởng thức hải sản và tìm hiểu lễ hội cầu ngư là những trải nghiệm đáng chú ý."
    },
    "tourism_types": "[{\"code\":\"SEA\",\"name\":\"Biển & Hải đảo\",\"icon\":\"🏖️\",\"priority\":1},{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1}]"
  },
  {
    "id": 24,
    "name": "Khánh Hòa",
    "location": "Khánh Hòa, Việt Nam",
    "category": "Biển & Đảo",
    "description": "Khánh Hòa là một trong những trung tâm du lịch biển nổi bật của Việt Nam. Nơi đây sở hữu nhiều vịnh biển đẹp, bãi cát dài, đảo nhỏ và hệ sinh thái biển đa dạng.\n\nDu khách có thể nghỉ dưỡng tại Nha Trang, khám phá vịnh Vân Phong, vịnh Cam Ranh, vịnh Vĩnh Hy và các khu vực biển đảo. Ngoài du lịch biển, địa phương còn có nhiều di tích văn hóa Chăm, làng nghề truyền thống và cảnh quan thiên nhiên độc đáo.\n\nKhánh Hòa là vùng đất có lịch sử gắn với vương quốc Chăm Pa và quá trình mở rộng lãnh thổ về phía nam của người Việt.\n\nCác di tích tháp Chăm, công trình kiến trúc cổ và những dấu tích khảo cổ phản ánh sự phát triển của văn hóa Chăm tại khu vực. Trong các giai đoạn sau, hoạt động giao thương đường biển và khai thác thủy sản góp phần thúc đẩy sự hình thành các đô thị ven biển.\n\nKhu vực này cũng gắn với nhiều sự kiện lịch sử trong thời kỳ hiện đại, đặc biệt là quá trình phát triển cảng biển, giao thông và kinh tế biển.\n\nKhánh Hòa có sự giao thoa giữa văn hóa Việt, Chăm và các cộng đồng dân cư ven biển.\n\nVăn hóa Chăm thể hiện qua kiến trúc tháp cổ, nghệ thuật múa, âm nhạc và các lễ hội truyền thống. Cộng đồng cư dân ven biển duy trì nhiều phong tục gắn với nghề đánh bắt thủy sản, lễ hội cầu ngư và tín ngưỡng thờ cá Ông.\n\nBên cạnh đó, các làng nghề yến sào, nghề làm nước mắm, nghề chế biến hải sản và hoạt động thủ công truyền thống cũng góp phần tạo nên bản sắc địa phương.",
    "overview": "Khánh Hòa là một trong những trung tâm du lịch biển nổi bật của Việt Nam. Nơi đây sở hữu nhiều vịnh biển đẹp, bãi cát dài, đảo nhỏ và hệ sinh thái biển đa dạng.\n\nDu khách có thể nghỉ dưỡng tại Nha Trang, khám phá vịnh Vân Phong, vịnh Cam Ranh, vịnh Vĩnh Hy và các khu vực biển đảo. Ngoài du lịch biển, địa phương còn có nhiều di tích văn hóa Chăm, làng nghề truyền thống và cảnh quan thiên nhiên độc đáo.",
    "highlights": "[\"Bãi biển Nha Trang\",\"Tháp Bà Ponagar\",\"Hòn Chồng\",\"Chùa Long Sơn\",\"Viện Hải dương học\",\"Hòn Mun\",\"Đảo Hòn Tằm\",\"Bãi Dài\",\"Bình Ba\",\"Bình Hưng\",\"Vịnh Vân Phong\",\"Vịnh Nha Phu\",\"Vịnh Vĩnh Hy\",\"Hang Rái\",\"Tháp Po Klong Garai\",\"Đồi cát Nam Cương\",\"Vườn nho\",\"Đồng cừu An Hòa\"]",
    "cuisine": "[\"Nem nướng Nha Trang\",\"Bún cá Nha Trang\",\"Bánh căn\",\"Bánh xèo mực\",\"Bún sứa\",\"Yến sào\",\"Nho và táo\",\"Thịt cừu\",\"Hải sản\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường là thời điểm thuận lợi nhất để tham quan biển đảo, tắm biển và nghỉ dưỡng. Du khách nên kiểm tra dự báo thời tiết trước khi đặt lịch tham quan đảo, đặc biệt vào những tháng có mưa bão.\n\n7.2. Phương tiện di chuyển\n\nĐến Khánh Hòa: Có thể đi bằng máy bay, tàu hỏa, xe khách hoặc ô tô cá nhân.\n\nDi chuyển trong tỉnh: Taxi, xe máy, ô tô cá nhân và xe dịch vụ.\n\nTham quan đảo: Sử dụng tàu, canô hoặc phương tiện đường thủy theo tuyến được tổ chức.\n\nKhám phá vùng khô hạn: Có thể kết hợp ô tô và xe máy để tham quan các vườn nho, đồi cát và điểm du lịch ven biển.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có dịch vụ tại khu vực đô thị và điểm du lịch chính. Kết nối Internet tương đối thuận tiện tại khách sạn, nhà hàng và khu nghỉ dưỡng. Trên một số đảo xa, tín hiệu có thể không ổn định.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Nhiều cơ sở lưu trú, nhà hàng và điểm du lịch hỗ trợ thanh toán điện tử. Nên chuẩn bị tiền mặt khi tham quan chợ địa phương và các đảo nhỏ.\n\n7.5. Những món ăn và đặc sản nên thử\n\nNem nướng Nha Trang, bún cá, bún sứa, bánh căn, bánh xèo mực, yến sào, nho, táo và thịt cừu là những món ăn, đặc sản đáng chú ý. Hải sản tươi sống cũng là lựa chọn phổ biến tại các khu vực ven biển.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tìm hiểu lễ hội Tháp Bà Ponagar, lễ hội Katê và các hoạt động cầu ngư. Những trải nghiệm như tham quan tháp Chăm, khám phá làng nghề, tìm hiểu nghề nuôi yến và thưởng thức hải sản giúp chuyến đi thêm phong phú.",
    "lat": 12.2388,
    "lng": 109.1967,
    "image_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Đang cập nhật",
    "area": "Khoảng 8.555,86 km²",
    "license_plate": "79",
    "phone_code": "258",
    "postal_code": "65000",
    "banner_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85",
    "attractions": [
      {
        "name": "Bãi biển Nha Trang",
        "address": "Bãi biển Nha Trang, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Bãi biển nổi tiếng với bờ cát dài và nhiều hoạt động du lịch."
      },
      {
        "name": "Tháp Bà Ponagar",
        "address": "Tháp Bà Ponagar, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Quần thể kiến trúc Chăm có giá trị lịch sử và văn hóa."
      },
      {
        "name": "Hòn Chồng",
        "address": "Hòn Chồng, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Danh thắng ven biển với những khối đá tự nhiên."
      },
      {
        "name": "Chùa Long Sơn",
        "address": "Chùa Long Sơn, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Công trình Phật giáo nổi tiếng."
      },
      {
        "name": "Viện Hải dương học",
        "address": "Viện Hải dương học, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Nơi tìm hiểu hệ sinh thái biển và các loài sinh vật đại dương."
      },
      {
        "name": "Hòn Mun",
        "address": "Hòn Mun, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Khu vực nổi tiếng với hệ sinh thái biển."
      },
      {
        "name": "Đảo Hòn Tằm",
        "address": "Đảo Hòn Tằm, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Điểm du lịch nghỉ dưỡng và tham quan biển đảo."
      },
      {
        "name": "Bãi Dài",
        "address": "Bãi Dài, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Bãi biển nổi tiếng với không gian rộng và nhiều khu nghỉ dưỡng."
      },
      {
        "name": "Bình Ba",
        "address": "Bình Ba, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Hòn đảo có cảnh quan biển và làng chài."
      },
      {
        "name": "Bình Hưng",
        "address": "Bình Hưng, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Điểm đến biển đảo nổi bật với nước biển trong."
      },
      {
        "name": "Vịnh Vân Phong",
        "address": "Vịnh Vân Phong, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Vịnh biển có cảnh quan tự nhiên và hệ sinh thái phong phú."
      },
      {
        "name": "Vịnh Nha Phu",
        "address": "Vịnh Nha Phu, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Khu vực có nhiều đảo nhỏ và điểm tham quan sinh thái."
      },
      {
        "name": "Vịnh Vĩnh Hy",
        "address": "Vịnh Vĩnh Hy, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Một trong những vịnh biển nổi tiếng của khu vực Nam Trung Bộ."
      },
      {
        "name": "Hang Rái",
        "address": "Hang Rái, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Danh thắng có địa hình đá ven biển độc đáo."
      },
      {
        "name": "Tháp Po Klong Garai",
        "address": "Tháp Po Klong Garai, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Công trình kiến trúc Chăm tiêu biểu."
      },
      {
        "name": "Đồi cát Nam Cương",
        "address": "Đồi cát Nam Cương, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Cảnh quan cồn cát đặc trưng."
      },
      {
        "name": "Vườn nho",
        "address": "Vườn nho, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Điểm tham quan và trải nghiệm nông nghiệp."
      },
      {
        "name": "Đồng cừu An Hòa",
        "address": "Đồng cừu An Hòa, Tỉnh Khánh Hòa",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Khu vực có cảnh quan đồng cỏ và hoạt động chăn nuôi cừu."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Khánh Hòa từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Khánh Hòa.\",\"likes\":121,\"shares\":73},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Khánh Hòa\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Khánh Hòa.\",\"likes\":323,\"shares\":78}]",
    "region": "Trung",
    "sections": {
      "lead": "Khánh Hòa là một trong những trung tâm du lịch biển nổi bật của Việt Nam. Nơi đây sở hữu nhiều vịnh biển đẹp, bãi cát dài, đảo nhỏ và hệ sinh thái biển đa dạng.\n\nDu khách có thể nghỉ dưỡng tại Nha Trang, khám phá vịnh Vân Phong, vịnh Cam Ranh, vịnh Vĩnh Hy và các khu vực biển đảo. Ngoài du lịch biển, địa phương còn có nhiều di tích văn hóa Chăm, làng nghề truyền thống và cảnh quan thiên nhiên độc đáo.",
      "geography": {
        "location": "Khánh Hòa nằm ở khu vực duyên hải Nam Trung Bộ, có đường bờ biển dài và vị trí quan trọng trên tuyến giao thông Bắc – Nam. Tỉnh sở hữu nhiều vịnh biển, bán đảo, đảo và vùng đồng bằng ven biển.",
        "terrain": "Địa hình Khánh Hòa gồm núi, đồng bằng hẹp ven biển, đồi cát, bán đảo và các đảo. Phía tây có địa hình đồi núi, trong khi phía đông giáp biển với nhiều vịnh và bãi tắm. Một số khu vực có khí hậu khô hạn và cảnh quan bán hoang mạc.",
        "rivers": "Các hệ thống sông chính gồm sông Cái Nha Trang, sông Dinh và nhiều dòng sông nhỏ. Sông ngòi có vai trò cung cấp nước cho sinh hoạt, sản xuất nông nghiệp và tạo nên cảnh quan tự nhiên.",
        "origin": "Tên gọi Khánh Hòa được sử dụng trong lịch sử hành chính vùng duyên hải Nam Trung Bộ. Địa danh này gắn với quá trình hình thành và phát triển của các cộng đồng cư dân ven biển, đồng bằng và vùng núi."
      },
      "facts": {
        "population": "Đang cập nhật",
        "area": "Khoảng 8.555,86 km²",
        "terrain": "Núi, đồng bằng ven biển, bán đảo và đảo",
        "elevation": "Thay đổi theo khu vực",
        "licensePlate": "79",
        "phoneCode": "258",
        "postalCode": "65000"
      },
      "history": "Khánh Hòa là vùng đất có lịch sử gắn với vương quốc Chăm Pa và quá trình mở rộng lãnh thổ về phía nam của người Việt.\n\nCác di tích tháp Chăm, công trình kiến trúc cổ và những dấu tích khảo cổ phản ánh sự phát triển của văn hóa Chăm tại khu vực. Trong các giai đoạn sau, hoạt động giao thương đường biển và khai thác thủy sản góp phần thúc đẩy sự hình thành các đô thị ven biển.\n\nKhu vực này cũng gắn với nhiều sự kiện lịch sử trong thời kỳ hiện đại, đặc biệt là quá trình phát triển cảng biển, giao thông và kinh tế biển.",
      "culture": "Khánh Hòa có sự giao thoa giữa văn hóa Việt, Chăm và các cộng đồng dân cư ven biển.\n\nVăn hóa Chăm thể hiện qua kiến trúc tháp cổ, nghệ thuật múa, âm nhạc và các lễ hội truyền thống. Cộng đồng cư dân ven biển duy trì nhiều phong tục gắn với nghề đánh bắt thủy sản, lễ hội cầu ngư và tín ngưỡng thờ cá Ông.\n\nBên cạnh đó, các làng nghề yến sào, nghề làm nước mắm, nghề chế biến hải sản và hoạt động thủ công truyền thống cũng góp phần tạo nên bản sắc địa phương.",
      "weather": "Khánh Hòa có khí hậu nhiệt đới gió mùa, nhiều nắng và tương đối thuận lợi cho du lịch biển.\n\nMùa khô: Thường kéo dài trong phần lớn thời gian từ đầu năm đến khoảng tháng 8, thích hợp với du lịch biển.\n\nMùa mưa: Thường tập trung vào những tháng cuối năm, có thể xuất hiện mưa lớn và biển động.\n\nMùa hè: Phù hợp với các hoạt động nghỉ dưỡng, tắm biển và tham quan đảo.\n\nMùa thu: Có thể kết hợp khám phá văn hóa, di tích và các điểm du lịch tự nhiên.",
      "cuisine": [
        {
          "name": "Nem nướng Nha Trang",
          "desc": "Món ăn nổi tiếng với thịt nướng, rau sống và nước chấm đặc trưng."
        },
        {
          "name": "Bún cá Nha Trang",
          "desc": "Món ăn có nước dùng thanh, kết hợp cá và chả cá."
        },
        {
          "name": "Bánh căn",
          "desc": "Món bánh nhỏ được nướng trong khuôn đất, thường ăn cùng nước chấm."
        },
        {
          "name": "Bánh xèo mực",
          "desc": "Món ăn đặc trưng tại một số khu vực ven biển."
        },
        {
          "name": "Bún sứa",
          "desc": "Món ăn sử dụng sứa tươi và nước dùng thanh."
        },
        {
          "name": "Yến sào",
          "desc": "Sản phẩm đặc trưng của vùng biển Khánh Hòa."
        },
        {
          "name": "Nho và táo",
          "desc": "Đặc sản nông nghiệp nổi bật của khu vực Ninh Thuận trước đây."
        },
        {
          "name": "Thịt cừu",
          "desc": "Nguyên liệu phổ biến trong ẩm thực vùng khô hạn ven biển."
        },
        {
          "name": "Hải sản",
          "desc": "Tôm, cua, ghẹ, mực và nhiều loại cá biển."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Tháp Bà Ponagar",
          "desc": "Sự kiện tín ngưỡng quan trọng gắn với văn hóa Chăm và tín ngưỡng thờ Mẫu.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội cầu ngư",
          "desc": "Nghi lễ truyền thống của cộng đồng ngư dân.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Katê",
          "desc": "Lễ hội lớn của người Chăm theo đạo Bà-la-môn.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Nghinh Ông",
          "desc": "Hoạt động tín ngưỡng của cư dân ven biển.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội nho và vang",
          "desc": "Hoạt động văn hóa – du lịch gắn với sản phẩm nông nghiệp địa phương.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường là thời điểm thuận lợi nhất để tham quan biển đảo, tắm biển và nghỉ dưỡng. Du khách nên kiểm tra dự báo thời tiết trước khi đặt lịch tham quan đảo, đặc biệt vào những tháng có mưa bão.\n\n7.2. Phương tiện di chuyển\n\nĐến Khánh Hòa: Có thể đi bằng máy bay, tàu hỏa, xe khách hoặc ô tô cá nhân.\n\nDi chuyển trong tỉnh: Taxi, xe máy, ô tô cá nhân và xe dịch vụ.\n\nTham quan đảo: Sử dụng tàu, canô hoặc phương tiện đường thủy theo tuyến được tổ chức.\n\nKhám phá vùng khô hạn: Có thể kết hợp ô tô và xe máy để tham quan các vườn nho, đồi cát và điểm du lịch ven biển.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có dịch vụ tại khu vực đô thị và điểm du lịch chính. Kết nối Internet tương đối thuận tiện tại khách sạn, nhà hàng và khu nghỉ dưỡng. Trên một số đảo xa, tín hiệu có thể không ổn định.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Nhiều cơ sở lưu trú, nhà hàng và điểm du lịch hỗ trợ thanh toán điện tử. Nên chuẩn bị tiền mặt khi tham quan chợ địa phương và các đảo nhỏ.\n\n7.5. Những món ăn và đặc sản nên thử\n\nNem nướng Nha Trang, bún cá, bún sứa, bánh căn, bánh xèo mực, yến sào, nho, táo và thịt cừu là những món ăn, đặc sản đáng chú ý. Hải sản tươi sống cũng là lựa chọn phổ biến tại các khu vực ven biển.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tìm hiểu lễ hội Tháp Bà Ponagar, lễ hội Katê và các hoạt động cầu ngư. Những trải nghiệm như tham quan tháp Chăm, khám phá làng nghề, tìm hiểu nghề nuôi yến và thưởng thức hải sản giúp chuyến đi thêm phong phú."
    },
    "tourism_types": "[{\"code\":\"SEA\",\"name\":\"Biển & Hải đảo\",\"icon\":\"🏖️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"URB\",\"name\":\"Đô thị & Giải trí\",\"icon\":\"🏙️\",\"priority\":1},{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":2}]"
  },
  {
    "id": 25,
    "name": "Đắk Lắk",
    "location": "Đắk Lắk, Việt Nam",
    "category": "Khám phá Tây Nguyên",
    "description": "Đắk Lắk là điểm đến nổi bật với những đồn điền cà phê rộng lớn, thác nước, hồ tự nhiên và văn hóa các dân tộc Tây Nguyên. Khu vực cao nguyên mang đến không gian thiên nhiên rộng lớn, trong khi vùng ven biển có nhiều bãi tắm và danh thắng.\n\nDu khách có thể khám phá Buôn Ma Thuột, hồ Lắk, vườn quốc gia Yok Đôn, thác Dray Nur và các buôn làng truyền thống. Tại khu vực ven biển, những điểm đến như Ghềnh Đá Đĩa, vịnh Xuân Đài và đầm Ô Loan cũng rất đáng chú ý.\n\nĐắk Lắk là vùng đất có lịch sử lâu đời, gắn với các cộng đồng dân tộc Ê Đê, M'Nông, Jrai và nhiều dân tộc khác.\n\nTrong quá khứ, các buôn làng Tây Nguyên có những hình thức tổ chức cộng đồng, tập quán sản xuất và sinh hoạt văn hóa riêng. Nhà dài, nhà sàn, bến nước và các khu rừng thiêng là những yếu tố quan trọng trong đời sống truyền thống.\n\nKhu vực ven biển có lịch sử gắn với văn hóa Chăm và quá trình khai phá của cư dân Việt. Những di tích kiến trúc cổ, làng nghề và các công trình tín ngưỡng phản ánh sự giao thoa văn hóa trong lịch sử.\n\nĐắk Lắk là nơi sinh sống của nhiều dân tộc như Ê Đê, M'Nông, Jrai, Kinh và các cộng đồng khác.\n\nVăn hóa cồng chiêng, sử thi, nhà dài và nghệ thuật diễn tấu nhạc cụ dân gian là những nét đặc trưng của vùng cao nguyên. Lễ hội đua voi, lễ cúng bến nước và lễ mừng lúa mới phản ánh đời sống tinh thần của cộng đồng bản địa.\n\nỞ khu vực ven biển, văn hóa ngư dân thể hiện qua nghề đánh bắt, chế biến hải sản và các lễ hội cầu ngư. Sự kết hợp giữa văn hóa cao nguyên và văn hóa biển tạo nên bản sắc đa dạng cho tỉnh.",
    "overview": "Đắk Lắk là điểm đến nổi bật với những đồn điền cà phê rộng lớn, thác nước, hồ tự nhiên và văn hóa các dân tộc Tây Nguyên. Khu vực cao nguyên mang đến không gian thiên nhiên rộng lớn, trong khi vùng ven biển có nhiều bãi tắm và danh thắng.\n\nDu khách có thể khám phá Buôn Ma Thuột, hồ Lắk, vườn quốc gia Yok Đôn, thác Dray Nur và các buôn làng truyền thống. Tại khu vực ven biển, những điểm đến như Ghềnh Đá Đĩa, vịnh Xuân Đài và đầm Ô Loan cũng rất đáng chú ý.",
    "highlights": "[\"Hồ Lắk\",\"Vườn quốc gia Yok Đôn\",\"Thác Dray Nur\",\"Thác Dray Sáp\",\"Buôn Đôn\",\"Bảo tàng Thế giới Cà phê\",\"Buôn Ako Dhong\",\"Hồ Ea Kao\",\"Ghềnh Đá Đĩa\",\"Vịnh Xuân Đài\",\"Đầm Ô Loan\",\"Bãi Xép\",\"Mũi Điện\",\"Vịnh Vũng Rô\",\"Tháp Nhạn\"]",
    "cuisine": "[\"Bún đỏ Buôn Ma Thuột\",\"Cơm lam\",\"Gà nướng bản Đôn\",\"Cá lăng\",\"Rượu cần\",\"Bò một nắng\",\"Mắt cá ngừ đại dương\",\"Bánh canh hẹ\",\"Sò huyết đầm Ô Loan\",\"Cà phê Buôn Ma Thuột\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô phù hợp để khám phá cao nguyên, các buôn làng và thác nước. Cuối năm có thể kết hợp tham quan mùa thu hoạch cà phê. Mùa hè thuận lợi cho du lịch biển, nhưng nên kiểm tra tình hình thời tiết trước chuyến đi.\n\n7.2. Phương tiện di chuyển\n\nĐến Đắk Lắk: Có thể đi bằng máy bay đến sân bay đang khai thác phù hợp, xe khách hoặc ô tô cá nhân.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô cá nhân và xe dịch vụ.\n\nTham quan cao nguyên: Nên sử dụng phương tiện phù hợp với đường đồi núi.\n\nTham quan biển đảo: Có thể kết hợp phương tiện đường bộ và tàu thuyền theo tuyến du lịch.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có dịch vụ tại đô thị và khu du lịch chính. Ở vùng rừng, buôn làng xa trung tâm và một số khu vực ven biển, chất lượng kết nối có thể thay đổi.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Các cơ sở kinh doanh tại đô thị và khu du lịch chính thường hỗ trợ thanh toán điện tử. Du khách nên chuẩn bị tiền mặt khi tham quan buôn làng, chợ địa phương và khu vực xa trung tâm.\n\n7.5. Những món ăn và đặc sản nên thử\n\nBún đỏ, cơm lam, gà nướng bản Đôn, cá lăng, cà phê Buôn Ma Thuột, bò một nắng, bánh canh hẹ, mắt cá ngừ và sò huyết đầm Ô Loan là những lựa chọn đáng thử.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia các hoạt động trong lễ hội cà phê, tìm hiểu văn hóa cồng chiêng, tham quan buôn làng và trải nghiệm nghề trồng cà phê. Tại vùng ven biển, có thể khám phá làng chài, thưởng thức hải sản và tìm hiểu nghề đánh bắt truyền thống.",
    "lat": 12.6667,
    "lng": 108.05,
    "image_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Đang cập nhật",
    "area": "Khoảng 18.096,40 km²",
    "license_plate": "47",
    "phone_code": "262",
    "postal_code": "63000",
    "banner_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85",
    "attractions": [
      {
        "name": "Hồ Lắk",
        "address": "Hồ Lắk, Tỉnh Đắk Lắk",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Hồ nước tự nhiên nổi tiếng với cảnh quan núi rừng và buôn làng."
      },
      {
        "name": "Vườn quốc gia Yok Đôn",
        "address": "Vườn quốc gia Yok Đôn, Tỉnh Đắk Lắk",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Khu bảo tồn thiên nhiên có hệ sinh thái rừng khộp đặc trưng."
      },
      {
        "name": "Thác Dray Nur",
        "address": "Thác Dray Nur, Tỉnh Đắk Lắk",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Thác nước nổi bật với dòng nước lớn và cảnh quan rừng."
      },
      {
        "name": "Thác Dray Sáp",
        "address": "Thác Dray Sáp, Tỉnh Đắk Lắk",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Danh thắng tự nhiên gắn với hệ thống sông Sêrêpốk."
      },
      {
        "name": "Buôn Đôn",
        "address": "Buôn Đôn, Tỉnh Đắk Lắk",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Khu vực có giá trị văn hóa và lịch sử gắn với đời sống Tây Nguyên."
      },
      {
        "name": "Bảo tàng Thế giới Cà phê",
        "address": "Bảo tàng Thế giới Cà phê, Tỉnh Đắk Lắk",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Không gian tìm hiểu văn hóa cà phê."
      },
      {
        "name": "Buôn Ako Dhong",
        "address": "Buôn Ako Dhong, Tỉnh Đắk Lắk",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Buôn làng truyền thống của người Ê Đê."
      },
      {
        "name": "Hồ Ea Kao",
        "address": "Hồ Ea Kao, Tỉnh Đắk Lắk",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Hồ nước có cảnh quan tự nhiên gần khu vực đô thị."
      },
      {
        "name": "Ghềnh Đá Đĩa",
        "address": "Ghềnh Đá Đĩa, Tỉnh Đắk Lắk",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Danh thắng nổi tiếng với các khối đá bazan xếp thành hình dạng độc đáo."
      },
      {
        "name": "Vịnh Xuân Đài",
        "address": "Vịnh Xuân Đài, Tỉnh Đắk Lắk",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Vịnh biển có cảnh quan tự nhiên đẹp."
      },
      {
        "name": "Đầm Ô Loan",
        "address": "Đầm Ô Loan, Tỉnh Đắk Lắk",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Vùng đầm nước nổi tiếng với hệ sinh thái và hải sản."
      },
      {
        "name": "Bãi Xép",
        "address": "Bãi Xép, Tỉnh Đắk Lắk",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Bãi biển có cảnh quan tự nhiên và những triền cỏ ven biển."
      },
      {
        "name": "Mũi Điện",
        "address": "Mũi Điện, Tỉnh Đắk Lắk",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Điểm đến nổi tiếng với cảnh quan biển và ngọn hải đăng."
      },
      {
        "name": "Vịnh Vũng Rô",
        "address": "Vịnh Vũng Rô, Tỉnh Đắk Lắk",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Vịnh biển gắn với lịch sử và cảnh quan tự nhiên."
      },
      {
        "name": "Tháp Nhạn",
        "address": "Tháp Nhạn, Tỉnh Đắk Lắk",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Công trình kiến trúc Chăm nổi bật."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Đắk Lắk từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Đắk Lắk.\",\"likes\":363,\"shares\":106},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Đắk Lắk\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Đắk Lắk.\",\"likes\":228,\"shares\":56}]",
    "region": "Trung",
    "sections": {
      "lead": "Đắk Lắk là điểm đến nổi bật với những đồn điền cà phê rộng lớn, thác nước, hồ tự nhiên và văn hóa các dân tộc Tây Nguyên. Khu vực cao nguyên mang đến không gian thiên nhiên rộng lớn, trong khi vùng ven biển có nhiều bãi tắm và danh thắng.\n\nDu khách có thể khám phá Buôn Ma Thuột, hồ Lắk, vườn quốc gia Yok Đôn, thác Dray Nur và các buôn làng truyền thống. Tại khu vực ven biển, những điểm đến như Ghềnh Đá Đĩa, vịnh Xuân Đài và đầm Ô Loan cũng rất đáng chú ý.",
      "geography": {
        "location": "Đắk Lắk nằm ở khu vực Tây Nguyên và duyên hải Nam Trung Bộ, có địa hình trải dài từ cao nguyên phía tây đến vùng ven biển phía đông. Tỉnh có vị trí kết nối giữa khu vực Tây Nguyên với biển Đông.",
        "terrain": "Địa hình Đắk Lắk gồm cao nguyên bazan, đồi núi, thung lũng, đồng bằng ven biển và các khu vực đồi cát. Vùng cao nguyên có đất đỏ bazan màu mỡ, thuận lợi cho trồng cà phê, hồ tiêu, cao su và cây ăn quả. Khu vực ven biển có nhiều vịnh, đầm và bãi biển.",
        "rivers": "Các dòng sông tiêu biểu gồm sông Sêrêpốk, sông Ba và nhiều phụ lưu. Hệ thống sông suối góp phần tạo nên các thác nước, hồ tự nhiên và điều kiện phát triển thủy điện, nông nghiệp.",
        "origin": "Tên gọi Đắk Lắk có nguồn gốc từ ngôn ngữ bản địa Tây Nguyên, gắn với địa danh hồ Lắk và vùng đất cư trú lâu đời của các cộng đồng dân tộc tại cao nguyên."
      },
      "facts": {
        "population": "Đang cập nhật",
        "area": "Khoảng 18.096,40 km²",
        "terrain": "Cao nguyên, đồi núi, đồng bằng ven biển",
        "elevation": "Thay đổi theo khu vực",
        "licensePlate": "47",
        "phoneCode": "262",
        "postalCode": "63000"
      },
      "history": "Đắk Lắk là vùng đất có lịch sử lâu đời, gắn với các cộng đồng dân tộc Ê Đê, M'Nông, Jrai và nhiều dân tộc khác.\n\nTrong quá khứ, các buôn làng Tây Nguyên có những hình thức tổ chức cộng đồng, tập quán sản xuất và sinh hoạt văn hóa riêng. Nhà dài, nhà sàn, bến nước và các khu rừng thiêng là những yếu tố quan trọng trong đời sống truyền thống.\n\nKhu vực ven biển có lịch sử gắn với văn hóa Chăm và quá trình khai phá của cư dân Việt. Những di tích kiến trúc cổ, làng nghề và các công trình tín ngưỡng phản ánh sự giao thoa văn hóa trong lịch sử.",
      "culture": "Đắk Lắk là nơi sinh sống của nhiều dân tộc như Ê Đê, M'Nông, Jrai, Kinh và các cộng đồng khác.\n\nVăn hóa cồng chiêng, sử thi, nhà dài và nghệ thuật diễn tấu nhạc cụ dân gian là những nét đặc trưng của vùng cao nguyên. Lễ hội đua voi, lễ cúng bến nước và lễ mừng lúa mới phản ánh đời sống tinh thần của cộng đồng bản địa.\n\nỞ khu vực ven biển, văn hóa ngư dân thể hiện qua nghề đánh bắt, chế biến hải sản và các lễ hội cầu ngư. Sự kết hợp giữa văn hóa cao nguyên và văn hóa biển tạo nên bản sắc đa dạng cho tỉnh.",
      "weather": "Đắk Lắk có khí hậu nhiệt đới gió mùa, với sự khác biệt giữa khu vực cao nguyên và ven biển.\n\nMùa khô (thường từ tháng 11–4): Thích hợp khám phá cao nguyên, thác nước và các buôn làng.\n\nMùa mưa (thường từ tháng 5–10): Cảnh quan xanh tươi, thác nước có nhiều nước hơn nhưng một số tuyến đường có thể khó di chuyển.\n\nCuối năm: Có thể kết hợp tham quan mùa thu hoạch cà phê và trải nghiệm văn hóa địa phương.\n\nMùa hè: Phù hợp với du lịch biển tại khu vực ven biển.",
      "cuisine": [
        {
          "name": "Bún đỏ Buôn Ma Thuột",
          "desc": "Món ăn nổi tiếng với nước dùng có màu đỏ đặc trưng."
        },
        {
          "name": "Cơm lam",
          "desc": "Món cơm nấu trong ống tre hoặc nứa."
        },
        {
          "name": "Gà nướng bản Đôn",
          "desc": "Món ăn truyền thống của vùng Tây Nguyên."
        },
        {
          "name": "Cá lăng",
          "desc": "Nguyên liệu phổ biến trong nhiều món ăn địa phương."
        },
        {
          "name": "Rượu cần",
          "desc": "Đồ uống truyền thống gắn với văn hóa cộng đồng Tây Nguyên."
        },
        {
          "name": "Bò một nắng",
          "desc": "Đặc sản thịt bò được chế biến theo phương pháp truyền thống."
        },
        {
          "name": "Mắt cá ngừ đại dương",
          "desc": "Món ăn nổi tiếng của vùng ven biển."
        },
        {
          "name": "Bánh canh hẹ",
          "desc": "Món ăn đặc trưng tại khu vực duyên hải."
        },
        {
          "name": "Sò huyết đầm Ô Loan",
          "desc": "Hải sản nổi tiếng của vùng đầm phá."
        },
        {
          "name": "Cà phê Buôn Ma Thuột",
          "desc": "Sản phẩm nông nghiệp gắn với thương hiệu địa phương."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Cà phê Buôn Ma Thuột",
          "desc": "Sự kiện văn hóa – du lịch quảng bá sản phẩm cà phê.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đua voi",
          "desc": "Hoạt động văn hóa truyền thống của cộng đồng Tây Nguyên.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ cúng bến nước",
          "desc": "Nghi lễ quan trọng trong đời sống một số cộng đồng bản địa.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ mừng lúa mới",
          "desc": "Hoạt động tín ngưỡng gắn với sản xuất nông nghiệp.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội cầu ngư",
          "desc": "Lễ hội truyền thống của cư dân ven biển.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đua thuyền",
          "desc": "Hoạt động văn hóa – thể thao tại một số địa phương ven biển.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô phù hợp để khám phá cao nguyên, các buôn làng và thác nước. Cuối năm có thể kết hợp tham quan mùa thu hoạch cà phê. Mùa hè thuận lợi cho du lịch biển, nhưng nên kiểm tra tình hình thời tiết trước chuyến đi.\n\n7.2. Phương tiện di chuyển\n\nĐến Đắk Lắk: Có thể đi bằng máy bay đến sân bay đang khai thác phù hợp, xe khách hoặc ô tô cá nhân.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô cá nhân và xe dịch vụ.\n\nTham quan cao nguyên: Nên sử dụng phương tiện phù hợp với đường đồi núi.\n\nTham quan biển đảo: Có thể kết hợp phương tiện đường bộ và tàu thuyền theo tuyến du lịch.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có dịch vụ tại đô thị và khu du lịch chính. Ở vùng rừng, buôn làng xa trung tâm và một số khu vực ven biển, chất lượng kết nối có thể thay đổi.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Các cơ sở kinh doanh tại đô thị và khu du lịch chính thường hỗ trợ thanh toán điện tử. Du khách nên chuẩn bị tiền mặt khi tham quan buôn làng, chợ địa phương và khu vực xa trung tâm.\n\n7.5. Những món ăn và đặc sản nên thử\n\nBún đỏ, cơm lam, gà nướng bản Đôn, cá lăng, cà phê Buôn Ma Thuột, bò một nắng, bánh canh hẹ, mắt cá ngừ và sò huyết đầm Ô Loan là những lựa chọn đáng thử.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia các hoạt động trong lễ hội cà phê, tìm hiểu văn hóa cồng chiêng, tham quan buôn làng và trải nghiệm nghề trồng cà phê. Tại vùng ven biển, có thể khám phá làng chài, thưởng thức hải sản và tìm hiểu nghề đánh bắt truyền thống."
    },
    "tourism_types": "[{\"code\":\"SEA\",\"name\":\"Biển & Hải đảo\",\"icon\":\"🏖️\",\"priority\":1},{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1}]"
  },
  {
    "id": 26,
    "name": "Lâm Đồng",
    "location": "Lâm Đồng, Việt Nam",
    "category": "Khám phá Tây Nguyên",
    "description": "Lâm Đồng là điểm đến nổi bật nhờ sự kết hợp giữa du lịch nghỉ dưỡng cao nguyên, khám phá thiên nhiên và du lịch biển. Đà Lạt hấp dẫn bởi khí hậu mát mẻ, rừng thông, hồ nước và các công trình kiến trúc. Khu vực ven biển nổi tiếng với bãi biển, đồi cát và làng chài.\n\nNgoài ra, những khu vực như Tà Đùng, Bảo Lộc và các vườn quốc gia mang đến nhiều trải nghiệm sinh thái. Du khách có thể tham quan thác nước, hồ tự nhiên, đồi chè, vườn cà phê và các khu nông nghiệp.\n\nLâm Đồng là vùng đất có lịch sử gắn với các cộng đồng dân tộc bản địa như K'Ho, Mạ, Churu và nhiều dân tộc khác.\n\nTrong quá trình phát triển, khu vực cao nguyên trở thành nơi giao lưu văn hóa giữa cộng đồng bản địa và cư dân từ nhiều vùng miền. Đà Lạt từng phát triển thành đô thị nghỉ dưỡng với nhiều công trình kiến trúc mang dấu ấn lịch sử.\n\nKhu vực ven biển có lịch sử gắn với văn hóa Chăm, hoạt động giao thương và nghề đánh bắt thủy sản. Các tháp Chăm, làng nghề và di tích cổ là những dấu tích quan trọng của lịch sử địa phương.\n\nLâm Đồng có đời sống văn hóa đa dạng với cộng đồng người K'Ho, Mạ, Churu, Kinh và nhiều dân tộc khác.\n\nKhông gian văn hóa cồng chiêng, lễ mừng lúa mới, nghề dệt thổ cẩm và các hình thức sinh hoạt cộng đồng là những nét đặc trưng của vùng cao nguyên.\n\nỞ khu vực Đà Lạt, văn hóa địa phương còn thể hiện qua kiến trúc biệt thự cổ, các công trình tôn giáo, nghệ thuật và hoạt động du lịch nghỉ dưỡng.\n\nKhu vực ven biển có văn hóa ngư dân, lễ hội cầu ngư và các nghề truyền thống như làm nước mắm, chế biến hải sản.",
    "overview": "Lâm Đồng là điểm đến nổi bật nhờ sự kết hợp giữa du lịch nghỉ dưỡng cao nguyên, khám phá thiên nhiên và du lịch biển. Đà Lạt hấp dẫn bởi khí hậu mát mẻ, rừng thông, hồ nước và các công trình kiến trúc. Khu vực ven biển nổi tiếng với bãi biển, đồi cát và làng chài.\n\nNgoài ra, những khu vực như Tà Đùng, Bảo Lộc và các vườn quốc gia mang đến nhiều trải nghiệm sinh thái. Du khách có thể tham quan thác nước, hồ tự nhiên, đồi chè, vườn cà phê và các khu nông nghiệp.",
    "highlights": "[\"Hồ Xuân Hương\",\"Thung lũng Tình Yêu\",\"Thác Datanla\",\"Núi Langbiang\",\"Đồi chè Cầu Đất\",\"Hồ Tuyền Lâm\",\"Thiền viện Trúc Lâm\",\"Ga Đà Lạt\",\"Hồ Tà Đùng\",\"Vườn quốc gia Bidoup – Núi Bà\",\"Thác Pongour\",\"Thác Voi\",\"Đồi chè Bảo Lộc\",\"Các vườn cà phê\",\"Mũi Né\",\"Đồi cát bay\",\"Bàu Trắng\",\"Làng chài Mũi Né\",\"Tháp Po Sah Inư\",\"Hải đăng Kê Gà\"]",
    "cuisine": "[\"Bánh căn Đà Lạt\",\"Lẩu gà lá é\",\"Bánh ướt lòng gà\",\"Atiso\",\"Dâu tây\",\"Bơ và hồng\",\"Gỏi cá mai\",\"Bánh căn Phan Thiết\",\"Lẩu thả\",\"Răng mực\",\"Nước mắm truyền thống\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường thuận lợi cho tham quan Đà Lạt, hồ Tà Đùng và các điểm du lịch ven biển. Mùa mưa có cảnh quan xanh tươi nhưng cần chú ý điều kiện đường đèo và thời tiết. Nếu muốn trải nghiệm không khí mát mẻ, Đà Lạt phù hợp với nhiều thời điểm trong năm.\n\n7.2. Phương tiện di chuyển\n\nĐến Lâm Đồng: Có thể đi bằng máy bay đến sân bay đang khai thác phù hợp, xe khách hoặc ô tô cá nhân.\n\nDi chuyển trong tỉnh: Taxi, xe máy, ô tô cá nhân và xe dịch vụ.\n\nTham quan cao nguyên: Nên lựa chọn phương tiện phù hợp với địa hình đồi núi.\n\nTham quan vùng biển: Có thể kết hợp ô tô, xe máy và các tuyến giao thông ven biển.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có dịch vụ tại khu vực đô thị và điểm du lịch chính. Tại vùng núi, rừng và một số khu vực ven biển xa trung tâm, chất lượng kết nối có thể thay đổi.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Các cơ sở lưu trú, nhà hàng và khu du lịch lớn thường hỗ trợ thanh toán điện tử. Du khách nên chuẩn bị tiền mặt khi mua sản phẩm tại vườn, chợ truyền thống và các khu vực xa trung tâm.\n\n7.5. Những món ăn và đặc sản nên thử\n\nBánh căn Đà Lạt, lẩu gà lá é, bánh ướt lòng gà, dâu tây, atiso, gỏi cá mai, lẩu thả và răng mực là những món ăn đáng thử. Du khách có thể mua trà, cà phê, trái cây sấy, nước mắm và các sản phẩm nông nghiệp làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia Festival Hoa Đà Lạt, tìm hiểu văn hóa cồng chiêng, tham quan làng nghề và khám phá đời sống ngư dân ven biển. Trải nghiệm hái dâu, tham quan vườn cà phê, khám phá đồi cát và thưởng thức ẩm thực địa phương là những hoạt động nổi bật.",
    "lat": 11.9404,
    "lng": 108.4583,
    "image_url": "https://images.unsplash.com/photo-1566870317284-1c6e6c6e1d6f?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Đang cập nhật",
    "area": "Khoảng 24.233,07 km²",
    "license_plate": "49",
    "phone_code": "263",
    "postal_code": "67000",
    "banner_url": "https://images.unsplash.com/photo-1566870317284-1c6e6c6e1d6f?w=1600&q=85",
    "attractions": [
      {
        "name": "Hồ Xuân Hương",
        "address": "Hồ Xuân Hương, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1566870317284-1c6e6c6e1d6f?w=700&q=80",
        "desc": "Hồ nước nổi tiếng nằm tại trung tâm Đà Lạt."
      },
      {
        "name": "Thung lũng Tình Yêu",
        "address": "Thung lũng Tình Yêu, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Điểm tham quan có cảnh quan đồi thông và hồ nước."
      },
      {
        "name": "Thác Datanla",
        "address": "Thác Datanla, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Thác nước nổi tiếng với cảnh quan rừng núi."
      },
      {
        "name": "Núi Langbiang",
        "address": "Núi Langbiang, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Điểm tham quan có tầm nhìn rộng ra cao nguyên."
      },
      {
        "name": "Đồi chè Cầu Đất",
        "address": "Đồi chè Cầu Đất, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1566870317284-1c6e6c6e1d6f?w=700&q=80",
        "desc": "Khu vực trồng chè với cảnh quan xanh rộng lớn."
      },
      {
        "name": "Hồ Tuyền Lâm",
        "address": "Hồ Tuyền Lâm, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Hồ nước nằm giữa rừng thông."
      },
      {
        "name": "Thiền viện Trúc Lâm",
        "address": "Thiền viện Trúc Lâm, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Công trình Phật giáo có vị trí cảnh quan đẹp."
      },
      {
        "name": "Ga Đà Lạt",
        "address": "Ga Đà Lạt, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Công trình kiến trúc đường sắt mang dấu ấn lịch sử."
      },
      {
        "name": "Hồ Tà Đùng",
        "address": "Hồ Tà Đùng, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1566870317284-1c6e6c6e1d6f?w=700&q=80",
        "desc": "Hồ nước có nhiều đảo nhỏ, thường được ví như một vịnh giữa cao nguyên."
      },
      {
        "name": "Vườn quốc gia Bidoup – Núi Bà",
        "address": "Vườn quốc gia Bidoup – Núi Bà, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Khu bảo tồn thiên nhiên có hệ sinh thái rừng phong phú."
      },
      {
        "name": "Thác Pongour",
        "address": "Thác Pongour, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Thác nước nổi tiếng với nhiều tầng đá."
      },
      {
        "name": "Thác Voi",
        "address": "Thác Voi, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Thác nước có cảnh quan tự nhiên đặc sắc."
      },
      {
        "name": "Đồi chè Bảo Lộc",
        "address": "Đồi chè Bảo Lộc, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1566870317284-1c6e6c6e1d6f?w=700&q=80",
        "desc": "Khu vực trồng chè với không gian xanh."
      },
      {
        "name": "Các vườn cà phê",
        "address": "Các vườn cà phê, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Điểm tham quan và tìm hiểu nông nghiệp cao nguyên."
      },
      {
        "name": "Mũi Né",
        "address": "Mũi Né, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Điểm du lịch biển nổi tiếng với bãi cát và các khu nghỉ dưỡng."
      },
      {
        "name": "Đồi cát bay",
        "address": "Đồi cát bay, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Cảnh quan cồn cát thay đổi hình dạng theo gió."
      },
      {
        "name": "Bàu Trắng",
        "address": "Bàu Trắng, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1566870317284-1c6e6c6e1d6f?w=700&q=80",
        "desc": "Hồ nước ngọt giữa vùng cát, có cảnh quan đặc biệt."
      },
      {
        "name": "Làng chài Mũi Né",
        "address": "Làng chài Mũi Né, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Nơi tìm hiểu đời sống ngư dân."
      },
      {
        "name": "Tháp Po Sah Inư",
        "address": "Tháp Po Sah Inư, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Di tích kiến trúc Chăm có giá trị lịch sử."
      },
      {
        "name": "Hải đăng Kê Gà",
        "address": "Hải đăng Kê Gà, Tỉnh Lâm Đồng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Công trình hải đăng nổi tiếng nằm gần bờ biển."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Lâm Đồng từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Lâm Đồng.\",\"likes\":314,\"shares\":105},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Lâm Đồng\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Lâm Đồng.\",\"likes\":128,\"shares\":78}]",
    "region": "Trung",
    "sections": {
      "lead": "Lâm Đồng là điểm đến nổi bật nhờ sự kết hợp giữa du lịch nghỉ dưỡng cao nguyên, khám phá thiên nhiên và du lịch biển. Đà Lạt hấp dẫn bởi khí hậu mát mẻ, rừng thông, hồ nước và các công trình kiến trúc. Khu vực ven biển nổi tiếng với bãi biển, đồi cát và làng chài.\n\nNgoài ra, những khu vực như Tà Đùng, Bảo Lộc và các vườn quốc gia mang đến nhiều trải nghiệm sinh thái. Du khách có thể tham quan thác nước, hồ tự nhiên, đồi chè, vườn cà phê và các khu nông nghiệp.",
      "geography": {
        "location": "Lâm Đồng nằm ở khu vực Nam Tây Nguyên và duyên hải Nam Trung Bộ, có địa hình trải dài từ cao nguyên, vùng núi đến đồng bằng ven biển. Tỉnh có vị trí kết nối giữa Tây Nguyên với khu vực Đông Nam Bộ và duyên hải miền Trung.",
        "terrain": "Địa hình Lâm Đồng rất đa dạng, gồm cao nguyên bazan, núi cao, thung lũng, rừng tự nhiên, hồ nước và vùng ven biển. Khu vực Đà Lạt có địa hình cao nguyên với khí hậu mát mẻ; vùng phía nam và ven biển có nhiều đồi núi, hồ và bãi biển.",
        "rivers": "Lâm Đồng có nhiều hệ thống sông và suối, tiêu biểu là sông Đồng Nai, sông Đa Nhim và các phụ lưu. Nhiều dòng sông tạo nên thác nước, hồ thủy điện và cảnh quan sinh thái đặc sắc.",
        "origin": "Tên gọi Lâm Đồng được hình thành từ lịch sử phát triển hành chính của vùng cao nguyên. Địa danh gắn với những khu rừng rộng lớn, vùng đất cao nguyên và quá trình hình thành các cộng đồng dân cư tại đây."
      },
      "facts": {
        "population": "Đang cập nhật",
        "area": "Khoảng 24.233,07 km²",
        "terrain": "Cao nguyên, núi rừng, thung lũng và ven biển",
        "elevation": "Thay đổi theo khu vực",
        "licensePlate": "49",
        "phoneCode": "263",
        "postalCode": "67000"
      },
      "history": "Lâm Đồng là vùng đất có lịch sử gắn với các cộng đồng dân tộc bản địa như K'Ho, Mạ, Churu và nhiều dân tộc khác.\n\nTrong quá trình phát triển, khu vực cao nguyên trở thành nơi giao lưu văn hóa giữa cộng đồng bản địa và cư dân từ nhiều vùng miền. Đà Lạt từng phát triển thành đô thị nghỉ dưỡng với nhiều công trình kiến trúc mang dấu ấn lịch sử.\n\nKhu vực ven biển có lịch sử gắn với văn hóa Chăm, hoạt động giao thương và nghề đánh bắt thủy sản. Các tháp Chăm, làng nghề và di tích cổ là những dấu tích quan trọng của lịch sử địa phương.",
      "culture": "Lâm Đồng có đời sống văn hóa đa dạng với cộng đồng người K'Ho, Mạ, Churu, Kinh và nhiều dân tộc khác.\n\nKhông gian văn hóa cồng chiêng, lễ mừng lúa mới, nghề dệt thổ cẩm và các hình thức sinh hoạt cộng đồng là những nét đặc trưng của vùng cao nguyên.\n\nỞ khu vực Đà Lạt, văn hóa địa phương còn thể hiện qua kiến trúc biệt thự cổ, các công trình tôn giáo, nghệ thuật và hoạt động du lịch nghỉ dưỡng.\n\nKhu vực ven biển có văn hóa ngư dân, lễ hội cầu ngư và các nghề truyền thống như làm nước mắm, chế biến hải sản.",
      "weather": "Lâm Đồng có sự khác biệt khí hậu rõ rệt giữa cao nguyên và vùng ven biển.\n\nMùa khô (thường từ tháng 11–4): Thích hợp tham quan cao nguyên, hồ nước, đồi chè và vùng biển.\n\nMùa mưa (thường từ tháng 5–10): Cảnh quan xanh tươi, thác nước nhiều nước hơn, nhưng một số tuyến đường đèo có thể chịu ảnh hưởng của mưa lớn.\n\nKhu vực Đà Lạt: Khí hậu mát mẻ quanh năm, có thể xuất hiện sương mù.\n\nKhu vực ven biển: Nắng nhiều và khô hơn, phù hợp với các hoạt động nghỉ dưỡng biển vào thời điểm thời tiết thuận lợi.",
      "cuisine": [
        {
          "name": "Bánh căn Đà Lạt",
          "desc": "Món ăn nổi tiếng với phần bánh nhỏ, thường ăn cùng nước chấm."
        },
        {
          "name": "Lẩu gà lá é",
          "desc": "Món ăn có hương vị đặc trưng từ lá é."
        },
        {
          "name": "Bánh ướt lòng gà",
          "desc": "Đặc sản nổi tiếng của Đà Lạt."
        },
        {
          "name": "Atiso",
          "desc": "Nguyên liệu được sử dụng trong nhiều món ăn và thức uống."
        },
        {
          "name": "Dâu tây",
          "desc": "Đặc sản nông nghiệp nổi bật của vùng cao nguyên."
        },
        {
          "name": "Bơ và hồng",
          "desc": "Các loại trái cây được trồng tại nhiều khu vực."
        },
        {
          "name": "Gỏi cá mai",
          "desc": "Món ăn đặc trưng của vùng biển."
        },
        {
          "name": "Bánh căn Phan Thiết",
          "desc": "Món ăn phổ biến tại khu vực ven biển."
        },
        {
          "name": "Lẩu thả",
          "desc": "Món ăn nổi tiếng với nhiều nguyên liệu tươi."
        },
        {
          "name": "Răng mực",
          "desc": "Món ăn vặt đặc trưng của vùng biển."
        },
        {
          "name": "Nước mắm truyền thống",
          "desc": "Sản phẩm nổi tiếng của khu vực ven biển."
        }
      ],
      "festivals": [
        {
          "name": "Festival Hoa Đà Lạt",
          "desc": "Sự kiện văn hóa – du lịch nổi bật gắn với nghề trồng hoa.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội Cồng chiêng",
          "desc": "Hoạt động văn hóa truyền thống của các cộng đồng Tây Nguyên.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội Katê",
          "desc": "Lễ hội lớn của cộng đồng Chăm theo đạo Bà-la-môn.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội Nghinh Ông",
          "desc": "Lễ hội tín ngưỡng của cư dân ven biển.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội cầu ngư",
          "desc": "Nghi lễ truyền thống gắn với nghề đánh bắt thủy sản.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội đua thuyền",
          "desc": "Hoạt động văn hóa – thể thao tại một số địa phương.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường thuận lợi cho tham quan Đà Lạt, hồ Tà Đùng và các điểm du lịch ven biển. Mùa mưa có cảnh quan xanh tươi nhưng cần chú ý điều kiện đường đèo và thời tiết. Nếu muốn trải nghiệm không khí mát mẻ, Đà Lạt phù hợp với nhiều thời điểm trong năm.\n\n7.2. Phương tiện di chuyển\n\nĐến Lâm Đồng: Có thể đi bằng máy bay đến sân bay đang khai thác phù hợp, xe khách hoặc ô tô cá nhân.\n\nDi chuyển trong tỉnh: Taxi, xe máy, ô tô cá nhân và xe dịch vụ.\n\nTham quan cao nguyên: Nên lựa chọn phương tiện phù hợp với địa hình đồi núi.\n\nTham quan vùng biển: Có thể kết hợp ô tô, xe máy và các tuyến giao thông ven biển.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có dịch vụ tại khu vực đô thị và điểm du lịch chính. Tại vùng núi, rừng và một số khu vực ven biển xa trung tâm, chất lượng kết nối có thể thay đổi.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Các cơ sở lưu trú, nhà hàng và khu du lịch lớn thường hỗ trợ thanh toán điện tử. Du khách nên chuẩn bị tiền mặt khi mua sản phẩm tại vườn, chợ truyền thống và các khu vực xa trung tâm.\n\n7.5. Những món ăn và đặc sản nên thử\n\nBánh căn Đà Lạt, lẩu gà lá é, bánh ướt lòng gà, dâu tây, atiso, gỏi cá mai, lẩu thả và răng mực là những món ăn đáng thử. Du khách có thể mua trà, cà phê, trái cây sấy, nước mắm và các sản phẩm nông nghiệp làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia Festival Hoa Đà Lạt, tìm hiểu văn hóa cồng chiêng, tham quan làng nghề và khám phá đời sống ngư dân ven biển. Trải nghiệm hái dâu, tham quan vườn cà phê, khám phá đồi cát và thưởng thức ẩm thực địa phương là những hoạt động nổi bật."
    },
    "tourism_types": "[{\"code\":\"SEA\",\"name\":\"Biển & Hải đảo\",\"icon\":\"🏖️\",\"priority\":1},{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"URB\",\"name\":\"Đô thị & Giải trí\",\"icon\":\"🏙️\",\"priority\":2}]"
  },
  {
    "id": 27,
    "name": "Đồng Nai",
    "location": "Đồng Nai, Việt Nam",
    "category": "Sinh thái & Rừng quốc gia",
    "description": "Đồng Nai là điểm đến phù hợp với du lịch sinh thái, khám phá rừng, hồ nước và các khu du lịch cuối tuần. Nơi đây có nhiều khu rừng tự nhiên, thác nước, hồ lớn và các công trình văn hóa – lịch sử.\n\nVườn quốc gia Cát Tiên là điểm đến nổi bật đối với những người yêu thiên nhiên. Bên cạnh đó, hồ Trị An, khu du lịch Bửu Long và các thác nước cũng là những địa điểm được nhiều du khách lựa chọn.\n\nĐồng Nai là vùng đất có lịch sử khai phá lâu đời ở khu vực Đông Nam Bộ. Trong quá khứ, nơi đây có sự hiện diện của nhiều cộng đồng dân cư và các hoạt động giao thương dọc theo hệ thống sông Đồng Nai.\n\nDi tích khảo cổ tại Đồng Nai phản ánh sự phát triển của các cộng đồng cư dân cổ, trong đó có dấu tích văn hóa Óc Eo. Quá trình khai phá vùng đất này gắn với sự phát triển của nông nghiệp, thủ công nghiệp và giao thương đường sông.\n\nTrong thời kỳ kháng chiến, Đồng Nai có nhiều địa danh gắn với hoạt động cách mạng. Các di tích lịch sử như chiến khu Đ và nhà lao Tân Hiệp là những địa điểm có giá trị lịch sử.\n\nĐồng Nai có đời sống văn hóa đa dạng với cộng đồng người Kinh, Hoa, Chơ Ro, Mạ và nhiều dân tộc khác.\n\nVăn hóa bản địa thể hiện qua nhà sàn, lễ hội truyền thống, nghề thủ công và các hoạt động sinh hoạt cộng đồng. Một số cộng đồng dân tộc vẫn duy trì những nghi lễ gắn với mùa màng, rừng và tín ngưỡng truyền thống.\n\nKhu vực đô thị và công nghiệp có sự giao lưu văn hóa của cư dân đến từ nhiều vùng miền. Điều này tạo nên môi trường văn hóa đa dạng, năng động và cởi mở.",
    "overview": "Đồng Nai là điểm đến phù hợp với du lịch sinh thái, khám phá rừng, hồ nước và các khu du lịch cuối tuần. Nơi đây có nhiều khu rừng tự nhiên, thác nước, hồ lớn và các công trình văn hóa – lịch sử.\n\nVườn quốc gia Cát Tiên là điểm đến nổi bật đối với những người yêu thiên nhiên. Bên cạnh đó, hồ Trị An, khu du lịch Bửu Long và các thác nước cũng là những địa điểm được nhiều du khách lựa chọn.",
    "highlights": "[\"Vườn quốc gia Cát Tiên\",\"Bàu Sấu\",\"Khu bảo tồn thiên nhiên – văn hóa Đồng Nai\",\"Thác Giang Điền\",\"Thác Đá Hàn\",\"Hồ Trị An\",\"Đảo Ó – Đồng Trường\",\"Khu du lịch Bửu Long\",\"Núi Chứa Chan\",\"Hồ Suối Vọng\",\"Văn miếu Trấn Biên\",\"Mộ cổ Hàng Gòn\",\"Chiến khu Đ\",\"Nhà lao Tân Hiệp\",\"Các làng nghề truyền thống\"]",
    "cuisine": "[\"Gỏi cá Biên Hòa\",\"Gà hấp bưởi\",\"Bưởi Tân Triều\",\"Cá lăng sông Đồng Nai\",\"Dơi xào lăn\",\"Lẩu lá khổ qua rừng\",\"Cơm gà\",\"Các món ăn từ trái cây và nông sản\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường thuận lợi cho tham quan hồ, rừng và các khu du lịch ngoài trời. Mùa mưa phù hợp với những người muốn khám phá cảnh quan rừng xanh và thác nước, nhưng cần chú ý điều kiện đường đi.\n\n7.2. Phương tiện di chuyển\n\nĐến Đồng Nai: Có thể đi bằng ô tô, xe khách, tàu hỏa hoặc phương tiện cá nhân.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô cá nhân và xe dịch vụ.\n\nTham quan hồ Trị An: Có thể kết hợp phương tiện đường bộ và thuyền du lịch theo tuyến được tổ chức.\n\nTham quan rừng: Nên sử dụng dịch vụ hướng dẫn và tuân thủ quy định tại khu bảo tồn.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có dịch vụ tại khu vực đô thị và khu công nghiệp. Tại những khu vực rừng sâu, hồ và vùng sinh thái xa trung tâm, tín hiệu có thể không ổn định.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Các khu du lịch, khách sạn và nhà hàng thường hỗ trợ thanh toán điện tử. Du khách nên chuẩn bị tiền mặt khi mua nông sản hoặc sử dụng dịch vụ tại các khu vực ngoại thành.\n\n7.5. Những món ăn và đặc sản nên thử\n\nGỏi cá Biên Hòa, gà hấp bưởi, bưởi Tân Triều, cá lăng sông Đồng Nai và các món ăn từ nông sản địa phương là những lựa chọn đáng thử.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tìm hiểu lễ hội Sayangva, tham quan Văn miếu Trấn Biên và khám phá các làng nghề. Trải nghiệm đi thuyền trên hồ Trị An, tham quan rừng Cát Tiên và thưởng thức đặc sản địa phương là những hoạt động nổi bật.",
    "lat": 10.9574,
    "lng": 106.8427,
    "image_url": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Đang cập nhật",
    "area": "Khoảng 12.737,18 km²",
    "license_plate": "60, 39",
    "phone_code": "251",
    "postal_code": "81000",
    "banner_url": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600&q=85",
    "attractions": [
      {
        "name": "Vườn quốc gia Cát Tiên",
        "address": "Vườn quốc gia Cát Tiên, Tỉnh Đồng Nai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Khu bảo tồn thiên nhiên có hệ sinh thái rừng nhiệt đới đa dạng."
      },
      {
        "name": "Bàu Sấu",
        "address": "Bàu Sấu, Tỉnh Đồng Nai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Khu vực đất ngập nước nổi tiếng trong vườn quốc gia Cát Tiên."
      },
      {
        "name": "Khu bảo tồn thiên nhiên – văn hóa Đồng Nai",
        "address": "Khu bảo tồn thiên nhiên – văn hóa Đồng Nai, Tỉnh Đồng Nai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Khu vực có giá trị sinh thái và lịch sử."
      },
      {
        "name": "Thác Giang Điền",
        "address": "Thác Giang Điền, Tỉnh Đồng Nai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Điểm du lịch sinh thái nổi tiếng."
      },
      {
        "name": "Thác Đá Hàn",
        "address": "Thác Đá Hàn, Tỉnh Đồng Nai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Khu vực có cảnh quan thác nước và cây xanh."
      },
      {
        "name": "Hồ Trị An",
        "address": "Hồ Trị An, Tỉnh Đồng Nai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Hồ nước rộng, phù hợp với các hoạt động tham quan và nghỉ dưỡng sinh thái."
      },
      {
        "name": "Đảo Ó – Đồng Trường",
        "address": "Đảo Ó – Đồng Trường, Tỉnh Đồng Nai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Khu vực du lịch sinh thái trên hồ Trị An."
      },
      {
        "name": "Khu du lịch Bửu Long",
        "address": "Khu du lịch Bửu Long, Tỉnh Đồng Nai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Điểm tham quan có hồ nước, núi đá và cảnh quan nhân tạo."
      },
      {
        "name": "Núi Chứa Chan",
        "address": "Núi Chứa Chan, Tỉnh Đồng Nai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Ngọn núi nổi tiếng với cảnh quan và các công trình tín ngưỡng."
      },
      {
        "name": "Hồ Suối Vọng",
        "address": "Hồ Suối Vọng, Tỉnh Đồng Nai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Điểm tham quan gắn với cảnh quan tự nhiên."
      },
      {
        "name": "Văn miếu Trấn Biên",
        "address": "Văn miếu Trấn Biên, Tỉnh Đồng Nai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Công trình văn hóa có giá trị lịch sử."
      },
      {
        "name": "Mộ cổ Hàng Gòn",
        "address": "Mộ cổ Hàng Gòn, Tỉnh Đồng Nai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Di tích khảo cổ quan trọng."
      },
      {
        "name": "Chiến khu Đ",
        "address": "Chiến khu Đ, Tỉnh Đồng Nai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Di tích lịch sử gắn với thời kỳ kháng chiến."
      },
      {
        "name": "Nhà lao Tân Hiệp",
        "address": "Nhà lao Tân Hiệp, Tỉnh Đồng Nai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Di tích lịch sử cách mạng."
      },
      {
        "name": "Các làng nghề truyền thống",
        "address": "Các làng nghề truyền thống, Tỉnh Đồng Nai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Nơi tìm hiểu hoạt động sản xuất và văn hóa địa phương."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Đồng Nai từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Đồng Nai.\",\"likes\":285,\"shares\":107},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Đồng Nai\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Đồng Nai.\",\"likes\":230,\"shares\":36}]",
    "region": "Nam",
    "sections": {
      "lead": "Đồng Nai là điểm đến phù hợp với du lịch sinh thái, khám phá rừng, hồ nước và các khu du lịch cuối tuần. Nơi đây có nhiều khu rừng tự nhiên, thác nước, hồ lớn và các công trình văn hóa – lịch sử.\n\nVườn quốc gia Cát Tiên là điểm đến nổi bật đối với những người yêu thiên nhiên. Bên cạnh đó, hồ Trị An, khu du lịch Bửu Long và các thác nước cũng là những địa điểm được nhiều du khách lựa chọn.",
      "geography": {
        "location": "Đồng Nai nằm ở khu vực Đông Nam Bộ, có vị trí kết nối giữa Thành phố Hồ Chí Minh, Tây Nguyên và các tỉnh miền Đông Nam Bộ. Tỉnh có vai trò quan trọng trong giao thông, công nghiệp, thương mại và logistics.",
        "terrain": "Địa hình Đồng Nai gồm vùng đồi thấp, đồng bằng, thung lũng và khu vực rừng tự nhiên. Đất đỏ bazan xuất hiện tại nhiều khu vực, thuận lợi cho trồng cây công nghiệp và cây ăn quả. Hệ thống sông hồ tạo nên nhiều cảnh quan sinh thái.",
        "rivers": "Sông Đồng Nai là dòng sông quan trọng, có vai trò cung cấp nước, phát triển thủy điện và tạo cảnh quan tự nhiên. Hồ Trị An là một trong những hồ nước lớn, có ý nghĩa đối với sản xuất và du lịch sinh thái.",
        "origin": "Tên gọi Đồng Nai gắn với lịch sử khai phá vùng đất Đông Nam Bộ. Địa danh này đã xuất hiện trong nhiều tư liệu lịch sử, phản ánh quá trình hình thành các cộng đồng dân cư và hoạt động kinh tế ven sông."
      },
      "facts": {
        "population": "Đang cập nhật",
        "area": "Khoảng 12.737,18 km²",
        "terrain": "Đồi thấp, đồng bằng, thung lũng và rừng",
        "elevation": "Thay đổi theo khu vực",
        "licensePlate": "60, 39",
        "phoneCode": "251",
        "postalCode": "81000"
      },
      "history": "Đồng Nai là vùng đất có lịch sử khai phá lâu đời ở khu vực Đông Nam Bộ. Trong quá khứ, nơi đây có sự hiện diện của nhiều cộng đồng dân cư và các hoạt động giao thương dọc theo hệ thống sông Đồng Nai.\n\nDi tích khảo cổ tại Đồng Nai phản ánh sự phát triển của các cộng đồng cư dân cổ, trong đó có dấu tích văn hóa Óc Eo. Quá trình khai phá vùng đất này gắn với sự phát triển của nông nghiệp, thủ công nghiệp và giao thương đường sông.\n\nTrong thời kỳ kháng chiến, Đồng Nai có nhiều địa danh gắn với hoạt động cách mạng. Các di tích lịch sử như chiến khu Đ và nhà lao Tân Hiệp là những địa điểm có giá trị lịch sử.",
      "culture": "Đồng Nai có đời sống văn hóa đa dạng với cộng đồng người Kinh, Hoa, Chơ Ro, Mạ và nhiều dân tộc khác.\n\nVăn hóa bản địa thể hiện qua nhà sàn, lễ hội truyền thống, nghề thủ công và các hoạt động sinh hoạt cộng đồng. Một số cộng đồng dân tộc vẫn duy trì những nghi lễ gắn với mùa màng, rừng và tín ngưỡng truyền thống.\n\nKhu vực đô thị và công nghiệp có sự giao lưu văn hóa của cư dân đến từ nhiều vùng miền. Điều này tạo nên môi trường văn hóa đa dạng, năng động và cởi mở.",
      "weather": "Đồng Nai có khí hậu nhiệt đới gió mùa, nóng ẩm quanh năm và chia thành hai mùa rõ rệt.\n\nMùa khô (thường từ tháng 12–4): Thuận lợi cho tham quan các khu du lịch sinh thái và hồ nước.\n\nMùa mưa (thường từ tháng 5–11): Cảnh quan rừng xanh tươi, thác nước có nhiều nước hơn.\n\nMùa hè: Phù hợp với những chuyến tham quan hồ và khu du lịch sinh thái.\n\nThời điểm cuối năm: Thời tiết thường dễ chịu hơn, thích hợp cho hoạt động ngoài trời.",
      "cuisine": [
        {
          "name": "Gỏi cá Biên Hòa",
          "desc": "Món ăn nổi tiếng với cá tươi và các loại rau ăn kèm."
        },
        {
          "name": "Gà hấp bưởi",
          "desc": "Món ăn đặc trưng gắn với vùng trồng bưởi."
        },
        {
          "name": "Bưởi Tân Triều",
          "desc": "Đặc sản trái cây nổi tiếng."
        },
        {
          "name": "Cá lăng sông Đồng Nai",
          "desc": "Nguyên liệu phổ biến trong nhiều món ăn."
        },
        {
          "name": "Dơi xào lăn",
          "desc": "Món ăn được biết đến trong một số thực đơn địa phương."
        },
        {
          "name": "Lẩu lá khổ qua rừng",
          "desc": "Món ăn có hương vị đặc trưng."
        },
        {
          "name": "Cơm gà",
          "desc": "Món ăn phổ biến tại nhiều khu vực đô thị."
        },
        {
          "name": "Các món ăn từ trái cây và nông sản",
          "desc": "Nhiều sản phẩm được chế biến từ bưởi, mít, xoài và các loại cây ăn quả."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội chùa Ông",
          "desc": "Hoạt động tín ngưỡng của cộng đồng người Hoa.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Kỳ Yên",
          "desc": "Lễ hội truyền thống tại các đình làng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Nghinh Ông",
          "desc": "Hoạt động tín ngưỡng của cộng đồng cư dân vùng sông nước.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Sayangva",
          "desc": "Lễ hội truyền thống của người Chơ Ro, gắn với tín ngưỡng nông nghiệp.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội cúng đình",
          "desc": "Hoạt động văn hóa cộng đồng tại nhiều địa phương.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường thuận lợi cho tham quan hồ, rừng và các khu du lịch ngoài trời. Mùa mưa phù hợp với những người muốn khám phá cảnh quan rừng xanh và thác nước, nhưng cần chú ý điều kiện đường đi.\n\n7.2. Phương tiện di chuyển\n\nĐến Đồng Nai: Có thể đi bằng ô tô, xe khách, tàu hỏa hoặc phương tiện cá nhân.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô cá nhân và xe dịch vụ.\n\nTham quan hồ Trị An: Có thể kết hợp phương tiện đường bộ và thuyền du lịch theo tuyến được tổ chức.\n\nTham quan rừng: Nên sử dụng dịch vụ hướng dẫn và tuân thủ quy định tại khu bảo tồn.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có dịch vụ tại khu vực đô thị và khu công nghiệp. Tại những khu vực rừng sâu, hồ và vùng sinh thái xa trung tâm, tín hiệu có thể không ổn định.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Các khu du lịch, khách sạn và nhà hàng thường hỗ trợ thanh toán điện tử. Du khách nên chuẩn bị tiền mặt khi mua nông sản hoặc sử dụng dịch vụ tại các khu vực ngoại thành.\n\n7.5. Những món ăn và đặc sản nên thử\n\nGỏi cá Biên Hòa, gà hấp bưởi, bưởi Tân Triều, cá lăng sông Đồng Nai và các món ăn từ nông sản địa phương là những lựa chọn đáng thử.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tìm hiểu lễ hội Sayangva, tham quan Văn miếu Trấn Biên và khám phá các làng nghề. Trải nghiệm đi thuyền trên hồ Trị An, tham quan rừng Cát Tiên và thưởng thức đặc sản địa phương là những hoạt động nổi bật."
    },
    "tourism_types": "[{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":2},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":2}]"
  },
  {
    "id": 28,
    "name": "Hồ Chí Minh",
    "location": "Hồ Chí Minh, Việt Nam",
    "category": "Ẩm thực & Đô thị",
    "description": "Thành phố Hồ Chí Minh là điểm đến nổi bật với sự kết hợp giữa du lịch đô thị, văn hóa, lịch sử, ẩm thực và nghỉ dưỡng ven biển. Khu vực trung tâm có nhiều công trình kiến trúc, bảo tàng, khu mua sắm và các tuyến phố sôi động.\n\nBên cạnh đó, những khu vực ngoại thành và ven biển có nhiều điểm tham quan sinh thái, di tích lịch sử và bãi biển. Du khách có thể khám phá trung tâm thành phố, địa đạo Củ Chi, Cần Giờ và các khu vực ven biển.\n\nThành phố Hồ Chí Minh có lịch sử phát triển gắn với quá trình khai phá vùng đất Nam Bộ. Trong nhiều thế kỷ, khu vực này trở thành một trung tâm giao thương quan trọng nhờ vị trí nằm bên hệ thống sông lớn.\n\nTrong thời kỳ Pháp thuộc, Sài Gòn phát triển thành một đô thị lớn với nhiều công trình kiến trúc, cơ sở hạ tầng và trung tâm thương mại. Nhiều công trình kiến trúc từ giai đoạn này vẫn được bảo tồn và trở thành điểm tham quan.\n\nNgày 30 tháng 4 năm 1975 là dấu mốc lịch sử quan trọng. Năm 1976, thành phố chính thức mang tên Thành phố Hồ Chí Minh.\n\nThành phố Hồ Chí Minh là nơi giao thoa văn hóa của nhiều vùng miền và cộng đồng dân cư. Người dân có lối sống năng động, cởi mở và thích ứng nhanh với nhịp sống đô thị.\n\nVăn hóa thành phố thể hiện qua kiến trúc, nghệ thuật biểu diễn, ẩm thực đường phố, các lễ hội và sinh hoạt cộng đồng. Những công trình như chợ Bến Thành, Nhà thờ Đức Bà, Bưu điện Trung tâm và các bảo tàng phản ánh nhiều giai đoạn lịch sử.\n\nBên cạnh văn hóa đô thị, các khu vực ven biển và ngoại thành vẫn lưu giữ những nét sinh hoạt truyền thống gắn với nghề nông, nghề biển và văn hóa cộng đồng.",
    "overview": "Thành phố Hồ Chí Minh là điểm đến nổi bật với sự kết hợp giữa du lịch đô thị, văn hóa, lịch sử, ẩm thực và nghỉ dưỡng ven biển. Khu vực trung tâm có nhiều công trình kiến trúc, bảo tàng, khu mua sắm và các tuyến phố sôi động.\n\nBên cạnh đó, những khu vực ngoại thành và ven biển có nhiều điểm tham quan sinh thái, di tích lịch sử và bãi biển. Du khách có thể khám phá trung tâm thành phố, địa đạo Củ Chi, Cần Giờ và các khu vực ven biển.",
    "highlights": "[\"Chợ Bến Thành\",\"Dinh Độc Lập\",\"Nhà thờ Đức Bà\",\"Bưu điện Trung tâm\",\"Phố đi bộ Nguyễn Huệ\",\"Bảo tàng Chứng tích Chiến tranh\",\"Bảo tàng Thành phố Hồ Chí Minh\",\"Landmark 81\",\"Địa đạo Củ Chi\",\"Khu dự trữ sinh quyển Cần Giờ\",\"Đảo Thạnh An\",\"Khu du lịch Bình Quới\",\"Công viên văn hóa Đầm Sen\",\"Bãi Sau\",\"Bãi Trước\",\"Hải đăng Vũng Tàu\",\"Tượng Chúa Kitô Vua\",\"Mũi Nghinh Phong\",\"Hồ Tràm\",\"Hồ Cốc\"]",
    "cuisine": "[\"Cơm tấm\",\"Bánh mì Sài Gòn\",\"Hủ tiếu Nam Vang\",\"Phá lấu\",\"Bánh xèo\",\"Gỏi cuốn\",\"Bún thịt nướng\",\"Ốc và hải sản\",\"Hải sản ven biển\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường thuận lợi cho tham quan các công trình kiến trúc và điểm du lịch ngoài trời. Mùa mưa vẫn có thể tham quan thành phố, nhưng nên chuẩn bị áo mưa và theo dõi tình hình giao thông. Khu vực ven biển phù hợp hơn khi thời tiết khô ráo.\n\n7.2. Phương tiện di chuyển\n\nĐến Thành phố Hồ Chí Minh: Có thể đi bằng máy bay, tàu hỏa, xe khách hoặc ô tô cá nhân.\n\nDi chuyển trong thành phố: Xe buýt, taxi, xe công nghệ, xe máy và metro trên các tuyến đang khai thác.\n\nTham quan khu vực ven biển: Có thể đi bằng ô tô, xe khách hoặc phương tiện cá nhân.\n\nTham quan sông nước: Có thể sử dụng tàu, thuyền du lịch theo tuyến được tổ chức.\n\n7.3. Mạng và Internet\n\nThành phố có hạ tầng viễn thông phát triển, các nhà mạng lớn cung cấp dịch vụ rộng khắp. Wi-Fi phổ biến tại khách sạn, nhà hàng, trung tâm thương mại và nhiều địa điểm công cộng.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Thành phố có hệ thống thanh toán điện tử phổ biến, bao gồm thẻ ngân hàng, chuyển khoản và ví điện tử. Du khách vẫn nên chuẩn bị một khoản tiền mặt khi đi chợ truyền thống hoặc sử dụng các dịch vụ nhỏ.\n\n7.5. Những món ăn và đặc sản nên thử\n\nCơm tấm, bánh mì Sài Gòn, hủ tiếu Nam Vang, phá lấu, bánh xèo, gỏi cuốn và bún thịt nướng là những món ăn tiêu biểu. Khu vực ven biển có nhiều loại hải sản và món ăn đặc trưng của cư dân miền biển.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham quan Đường hoa Nguyễn Huệ vào dịp Tết, tìm hiểu lịch sử tại Dinh Độc Lập và các bảo tàng, trải nghiệm ẩm thực đường phố và khám phá văn hóa cộng đồng người Hoa. Những chuyến đi đến Củ Chi, Cần Giờ và khu vực ven biển cũng giúp mở rộng trải nghiệm ngoài trung tâm đô thị.",
    "lat": 10.8231,
    "lng": 106.6297,
    "image_url": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Đang cập nhật",
    "area": "Khoảng 6.772,59 km²",
    "license_plate": "50 - 59, 41",
    "phone_code": "28",
    "postal_code": "70000",
    "banner_url": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=1600&q=85",
    "attractions": [
      {
        "name": "Chợ Bến Thành",
        "address": "Chợ Bến Thành, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Khu chợ nổi tiếng, có nhiều mặt hàng và đặc sản."
      },
      {
        "name": "Dinh Độc Lập",
        "address": "Dinh Độc Lập, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=80",
        "desc": "Di tích lịch sử gắn với sự kiện ngày 30 tháng 4 năm 1975."
      },
      {
        "name": "Nhà thờ Đức Bà",
        "address": "Nhà thờ Đức Bà, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Công trình kiến trúc tôn giáo nổi bật."
      },
      {
        "name": "Bưu điện Trung tâm",
        "address": "Bưu điện Trung tâm, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Công trình kiến trúc có giá trị lịch sử."
      },
      {
        "name": "Phố đi bộ Nguyễn Huệ",
        "address": "Phố đi bộ Nguyễn Huệ, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Không gian sinh hoạt và vui chơi tại trung tâm."
      },
      {
        "name": "Bảo tàng Chứng tích Chiến tranh",
        "address": "Bảo tàng Chứng tích Chiến tranh, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=80",
        "desc": "Nơi tìm hiểu lịch sử chiến tranh."
      },
      {
        "name": "Bảo tàng Thành phố Hồ Chí Minh",
        "address": "Bảo tàng Thành phố Hồ Chí Minh, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Nơi giới thiệu lịch sử và văn hóa đô thị."
      },
      {
        "name": "Landmark 81",
        "address": "Landmark 81, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Công trình kiến trúc hiện đại nổi bật."
      },
      {
        "name": "Địa đạo Củ Chi",
        "address": "Địa đạo Củ Chi, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Di tích lịch sử nổi tiếng với hệ thống đường hầm dưới lòng đất."
      },
      {
        "name": "Khu dự trữ sinh quyển Cần Giờ",
        "address": "Khu dự trữ sinh quyển Cần Giờ, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=80",
        "desc": "Khu vực rừng ngập mặn có hệ sinh thái đa dạng."
      },
      {
        "name": "Đảo Thạnh An",
        "address": "Đảo Thạnh An, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Khu vực có cảnh quan làng chài và đời sống ven biển."
      },
      {
        "name": "Khu du lịch Bình Quới",
        "address": "Khu du lịch Bình Quới, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Điểm tham quan sinh thái mang phong cách miền Tây."
      },
      {
        "name": "Công viên văn hóa Đầm Sen",
        "address": "Công viên văn hóa Đầm Sen, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Khu vui chơi giải trí nổi tiếng."
      },
      {
        "name": "Bãi Sau",
        "address": "Bãi Sau, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=80",
        "desc": "Bãi biển nổi tiếng tại khu vực Vũng Tàu."
      },
      {
        "name": "Bãi Trước",
        "address": "Bãi Trước, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Khu vực ven biển có cảnh quan đô thị."
      },
      {
        "name": "Hải đăng Vũng Tàu",
        "address": "Hải đăng Vũng Tàu, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Công trình nổi bật trên núi Nhỏ."
      },
      {
        "name": "Tượng Chúa Kitô Vua",
        "address": "Tượng Chúa Kitô Vua, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Công trình tôn giáo có tầm nhìn rộng ra biển."
      },
      {
        "name": "Mũi Nghinh Phong",
        "address": "Mũi Nghinh Phong, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=80",
        "desc": "Điểm tham quan có cảnh quan biển và núi."
      },
      {
        "name": "Hồ Tràm",
        "address": "Hồ Tràm, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Khu vực nghỉ dưỡng ven biển."
      },
      {
        "name": "Hồ Cốc",
        "address": "Hồ Cốc, Thành phố Hồ Chí Minh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Bãi biển có cảnh quan tự nhiên."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Thành phố Hồ Chí Minh từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Hồ Chí Minh.\",\"likes\":377,\"shares\":103},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Hồ Chí Minh\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Thành phố Hồ Chí Minh.\",\"likes\":170,\"shares\":23}]",
    "region": "Nam",
    "sections": {
      "lead": "Thành phố Hồ Chí Minh là điểm đến nổi bật với sự kết hợp giữa du lịch đô thị, văn hóa, lịch sử, ẩm thực và nghỉ dưỡng ven biển. Khu vực trung tâm có nhiều công trình kiến trúc, bảo tàng, khu mua sắm và các tuyến phố sôi động.\n\nBên cạnh đó, những khu vực ngoại thành và ven biển có nhiều điểm tham quan sinh thái, di tích lịch sử và bãi biển. Du khách có thể khám phá trung tâm thành phố, địa đạo Củ Chi, Cần Giờ và các khu vực ven biển.",
      "geography": {
        "location": "Thành phố Hồ Chí Minh nằm ở khu vực Đông Nam Bộ, có vị trí quan trọng trong mạng lưới giao thông, thương mại và kinh tế của Việt Nam. Thành phố có không gian đô thị rộng lớn, đồng thời bao gồm các khu vực ven biển và vùng cửa sông.",
        "terrain": "Địa hình Thành phố Hồ Chí Minh chủ yếu là đồng bằng thấp, có hệ thống sông ngòi, kênh rạch và vùng đất ven biển. Một số khu vực có địa hình đồi thấp, rừng ngập mặn và bãi biển.",
        "rivers": "Sông Sài Gòn là dòng sông quan trọng, gắn với lịch sử phát triển đô thị và giao thương. Ngoài ra, hệ thống sông Đồng Nai, sông Nhà Bè, sông Thị Vải và nhiều kênh rạch tạo nên mạng lưới giao thông thủy phong phú.",
        "origin": "Tên gọi Thành phố Hồ Chí Minh được đặt theo tên Chủ tịch Hồ Chí Minh sau năm 1976. Trước đó, đô thị trung tâm của khu vực này được biết đến với tên gọi Sài Gòn."
      },
      "facts": {
        "population": "Đang cập nhật",
        "area": "Khoảng 6.772,59 km²",
        "terrain": "Đồng bằng, sông ngòi, vùng ven biển và rừng ngập mặn",
        "elevation": "Thay đổi theo khu vực",
        "licensePlate": "50 - 59, 41",
        "phoneCode": "28",
        "postalCode": "70000"
      },
      "history": "Thành phố Hồ Chí Minh có lịch sử phát triển gắn với quá trình khai phá vùng đất Nam Bộ. Trong nhiều thế kỷ, khu vực này trở thành một trung tâm giao thương quan trọng nhờ vị trí nằm bên hệ thống sông lớn.\n\nTrong thời kỳ Pháp thuộc, Sài Gòn phát triển thành một đô thị lớn với nhiều công trình kiến trúc, cơ sở hạ tầng và trung tâm thương mại. Nhiều công trình kiến trúc từ giai đoạn này vẫn được bảo tồn và trở thành điểm tham quan.\n\nNgày 30 tháng 4 năm 1975 là dấu mốc lịch sử quan trọng. Năm 1976, thành phố chính thức mang tên Thành phố Hồ Chí Minh.",
      "culture": "Thành phố Hồ Chí Minh là nơi giao thoa văn hóa của nhiều vùng miền và cộng đồng dân cư. Người dân có lối sống năng động, cởi mở và thích ứng nhanh với nhịp sống đô thị.\n\nVăn hóa thành phố thể hiện qua kiến trúc, nghệ thuật biểu diễn, ẩm thực đường phố, các lễ hội và sinh hoạt cộng đồng. Những công trình như chợ Bến Thành, Nhà thờ Đức Bà, Bưu điện Trung tâm và các bảo tàng phản ánh nhiều giai đoạn lịch sử.\n\nBên cạnh văn hóa đô thị, các khu vực ven biển và ngoại thành vẫn lưu giữ những nét sinh hoạt truyền thống gắn với nghề nông, nghề biển và văn hóa cộng đồng.",
      "weather": "Thành phố Hồ Chí Minh có khí hậu nhiệt đới gió mùa, nóng quanh năm và chia thành hai mùa.\n\nMùa khô (thường từ tháng 12–4): Thời tiết nắng nhiều, phù hợp tham quan đô thị và các điểm ngoài trời.\n\nMùa mưa (thường từ tháng 5–11): Có những cơn mưa rào, thường tập trung vào buổi chiều.\n\nMùa hè: Thời tiết nóng, thích hợp tham quan các khu vui chơi trong nhà và trung tâm thương mại.\n\nThời điểm cuối năm: Không khí đô thị sôi động, nhiều hoạt động văn hóa và trang trí lễ hội.",
      "cuisine": [
        {
          "name": "Cơm tấm",
          "desc": "Món ăn nổi tiếng với cơm tấm, sườn nướng, bì và chả."
        },
        {
          "name": "Bánh mì Sài Gòn",
          "desc": "Món ăn đường phố phổ biến với nhiều loại nhân."
        },
        {
          "name": "Hủ tiếu Nam Vang",
          "desc": "Món ăn có nước dùng và nguyên liệu phong phú."
        },
        {
          "name": "Phá lấu",
          "desc": "Món ăn đường phố được chế biến từ nội tạng và nước dùng gia vị."
        },
        {
          "name": "Bánh xèo",
          "desc": "Món bánh giòn với nhân tôm, thịt và rau."
        },
        {
          "name": "Gỏi cuốn",
          "desc": "Món ăn thanh nhẹ với tôm, thịt và rau sống."
        },
        {
          "name": "Bún thịt nướng",
          "desc": "Món ăn kết hợp bún, thịt nướng và nước mắm."
        },
        {
          "name": "Ốc và hải sản",
          "desc": "Các món ăn phổ biến tại nhiều khu vực trong thành phố."
        },
        {
          "name": "Hải sản ven biển",
          "desc": "Nhiều món ăn đặc trưng tại khu vực ven biển."
        }
      ],
      "festivals": [
        {
          "name": "Đường hoa Nguyễn Huệ",
          "desc": "Hoạt động văn hóa nổi bật vào dịp Tết Nguyên đán.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Nghinh Ông Cần Giờ",
          "desc": "Lễ hội truyền thống của cư dân vùng biển.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Nguyên tiêu",
          "desc": "Hoạt động văn hóa gắn với cộng đồng người Hoa.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội áo dài",
          "desc": "Sự kiện văn hóa quảng bá trang phục truyền thống Việt Nam.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Thành phố Hồ Chí Minh",
          "desc": "Các chương trình văn hóa, nghệ thuật và du lịch được tổ chức theo từng năm.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Kỳ Yên",
          "desc": "Hoạt động tín ngưỡng tại các đình làng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường thuận lợi cho tham quan các công trình kiến trúc và điểm du lịch ngoài trời. Mùa mưa vẫn có thể tham quan thành phố, nhưng nên chuẩn bị áo mưa và theo dõi tình hình giao thông. Khu vực ven biển phù hợp hơn khi thời tiết khô ráo.\n\n7.2. Phương tiện di chuyển\n\nĐến Thành phố Hồ Chí Minh: Có thể đi bằng máy bay, tàu hỏa, xe khách hoặc ô tô cá nhân.\n\nDi chuyển trong thành phố: Xe buýt, taxi, xe công nghệ, xe máy và metro trên các tuyến đang khai thác.\n\nTham quan khu vực ven biển: Có thể đi bằng ô tô, xe khách hoặc phương tiện cá nhân.\n\nTham quan sông nước: Có thể sử dụng tàu, thuyền du lịch theo tuyến được tổ chức.\n\n7.3. Mạng và Internet\n\nThành phố có hạ tầng viễn thông phát triển, các nhà mạng lớn cung cấp dịch vụ rộng khắp. Wi-Fi phổ biến tại khách sạn, nhà hàng, trung tâm thương mại và nhiều địa điểm công cộng.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Thành phố có hệ thống thanh toán điện tử phổ biến, bao gồm thẻ ngân hàng, chuyển khoản và ví điện tử. Du khách vẫn nên chuẩn bị một khoản tiền mặt khi đi chợ truyền thống hoặc sử dụng các dịch vụ nhỏ.\n\n7.5. Những món ăn và đặc sản nên thử\n\nCơm tấm, bánh mì Sài Gòn, hủ tiếu Nam Vang, phá lấu, bánh xèo, gỏi cuốn và bún thịt nướng là những món ăn tiêu biểu. Khu vực ven biển có nhiều loại hải sản và món ăn đặc trưng của cư dân miền biển.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham quan Đường hoa Nguyễn Huệ vào dịp Tết, tìm hiểu lịch sử tại Dinh Độc Lập và các bảo tàng, trải nghiệm ẩm thực đường phố và khám phá văn hóa cộng đồng người Hoa. Những chuyến đi đến Củ Chi, Cần Giờ và khu vực ven biển cũng giúp mở rộng trải nghiệm ngoài trung tâm đô thị."
    },
    "tourism_types": "[{\"code\":\"SEA\",\"name\":\"Biển & Hải đảo\",\"icon\":\"🏖️\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"URB\",\"name\":\"Đô thị & Giải trí\",\"icon\":\"🏙️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":2}]"
  },
  {
    "id": 29,
    "name": "Tây Ninh",
    "location": "Tây Ninh, Việt Nam",
    "category": "Văn hóa & Tâm linh",
    "description": "Tây Ninh là điểm đến nổi bật với du lịch tâm linh, sinh thái, lịch sử và văn hóa. Núi Bà Đen là biểu tượng du lịch của tỉnh, thu hút đông đảo du khách nhờ cảnh quan núi non và các công trình tín ngưỡng.\n\nBên cạnh đó, hồ Dầu Tiếng, Tòa Thánh Cao Đài, vườn quốc gia Lò Gò – Xa Mát và các khu di tích lịch sử là những điểm tham quan đáng chú ý. Địa phương còn nổi tiếng với các món ăn đặc sản như bánh tráng phơi sương, muối tôm và bò tơ.\n\nTây Ninh là vùng đất có lịch sử gắn với quá trình khai phá và phát triển khu vực Đông Nam Bộ. Vị trí gần biên giới tạo điều kiện cho hoạt động giao thương và giao lưu văn hóa giữa các cộng đồng cư dân.\n\nTrong lịch sử hiện đại, Tây Ninh có vai trò quan trọng trong phong trào cách mạng ở miền Nam. Khu vực này từng là địa bàn hoạt động của nhiều cơ quan và lực lượng cách mạng, trong đó có căn cứ Trung ương Cục miền Nam.\n\nTây Ninh cũng là nơi hình thành và phát triển đạo Cao Đài, một tôn giáo có ảnh hưởng lớn đến đời sống văn hóa và tín ngưỡng tại địa phương.\n\nTây Ninh có đời sống văn hóa đa dạng với cộng đồng người Kinh, Khmer, Hoa và nhiều dân tộc khác.\n\nĐạo Cao Đài là nét đặc trưng nổi bật của địa phương, thể hiện qua kiến trúc Tòa Thánh, các nghi lễ và sinh hoạt tôn giáo. Bên cạnh đó, các ngôi chùa, đình làng và lễ hội truyền thống cũng phản ánh đời sống tín ngưỡng phong phú.\n\nVăn hóa ẩm thực Tây Ninh nổi bật với bánh tráng, muối tôm, các món ăn từ bò và nhiều loại đặc sản nông nghiệp. Người dân địa phương có truyền thống sản xuất nông nghiệp, buôn bán và giao thương biên giới.",
    "overview": "Tây Ninh là điểm đến nổi bật với du lịch tâm linh, sinh thái, lịch sử và văn hóa. Núi Bà Đen là biểu tượng du lịch của tỉnh, thu hút đông đảo du khách nhờ cảnh quan núi non và các công trình tín ngưỡng.\n\nBên cạnh đó, hồ Dầu Tiếng, Tòa Thánh Cao Đài, vườn quốc gia Lò Gò – Xa Mát và các khu di tích lịch sử là những điểm tham quan đáng chú ý. Địa phương còn nổi tiếng với các món ăn đặc sản như bánh tráng phơi sương, muối tôm và bò tơ.",
    "highlights": "[\"Núi Bà Đen\",\"Chùa Bà Đen\",\"Tượng Phật Bà Tây Bổ Đà Sơn\",\"Tòa Thánh Cao Đài\",\"Chùa Gò Kén\",\"Hồ Dầu Tiếng\",\"Vườn quốc gia Lò Gò – Xa Mát\",\"Khu du lịch Long Điền Sơn\",\"Thung lũng Ma Thiên Lãnh\",\"Căn cứ Trung ương Cục miền Nam\",\"Di tích chiến thắng Tua Hai\",\"Tháp Chóp Mạt\",\"Các làng nghề bánh tráng\",\"Các khu chợ biên giới\"]",
    "cuisine": "[\"Bánh tráng phơi sương\",\"Muối tôm Tây Ninh\",\"Bò tơ Tây Ninh\",\"Bánh canh Trảng Bàng\",\"Nem bưởi\",\"Ốc núi Bà Đen\",\"Thằn lằn núi\",\"Mãng cầu Bà Đen\",\"Các món ăn từ mắm và rau rừng\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường thuận lợi cho tham quan núi Bà Đen, hồ Dầu Tiếng và các di tích. Những tháng đầu năm phù hợp với du lịch tâm linh và lễ hội. Mùa mưa có cảnh quan xanh tươi nhưng cần chú ý điều kiện thời tiết khi tham quan núi rừng.\n\n7.2. Phương tiện di chuyển\n\nĐến Tây Ninh: Có thể di chuyển bằng xe khách, ô tô cá nhân hoặc phương tiện đường bộ từ Thành phố Hồ Chí Minh.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô cá nhân và xe dịch vụ.\n\nTham quan núi Bà Đen: Có thể sử dụng hệ thống cáp treo và các tuyến tham quan được tổ chức.\n\nTham quan vùng sinh thái: Nên lựa chọn phương tiện phù hợp và tuân thủ hướng dẫn tại khu bảo tồn.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có dịch vụ tại khu vực đô thị và điểm du lịch chính. Ở vùng rừng, khu vực biên giới và những địa điểm xa trung tâm, chất lượng kết nối có thể thay đổi.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Nhiều khách sạn, nhà hàng và điểm du lịch hỗ trợ thanh toán điện tử. Du khách nên chuẩn bị tiền mặt khi mua đặc sản, tham quan chợ truyền thống và sử dụng dịch vụ tại khu vực nông thôn.\n\n7.5. Những món ăn và đặc sản nên thử\n\nBánh tráng phơi sương, muối tôm, bò tơ, bánh canh Trảng Bàng, nem bưởi và mãng cầu Bà Đen là những đặc sản nổi bật. Du khách cũng có thể mua bánh tráng, muối tôm và các sản phẩm nông nghiệp địa phương làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội vía Bà Đen, tìm hiểu đạo Cao Đài tại Tòa Thánh và khám phá các di tích lịch sử. Trải nghiệm tham quan làng nghề bánh tráng, thưởng thức đặc sản và khám phá cảnh quan hồ Dầu Tiếng là những hoạt động đáng chú ý.",
    "lat": 11.3103,
    "lng": 106.0984,
    "image_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Đang cập nhật",
    "area": "Khoảng 8.536,44 km²",
    "license_plate": "70",
    "phone_code": "276",
    "postal_code": "84000",
    "banner_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85",
    "attractions": [
      {
        "name": "Núi Bà Đen",
        "address": "Núi Bà Đen, Tỉnh Tây Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Ngọn núi nổi tiếng với cảnh quan thiên nhiên và các công trình tâm linh."
      },
      {
        "name": "Chùa Bà Đen",
        "address": "Chùa Bà Đen, Tỉnh Tây Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Điểm đến tín ngưỡng nổi tiếng."
      },
      {
        "name": "Tượng Phật Bà Tây Bổ Đà Sơn",
        "address": "Tượng Phật Bà Tây Bổ Đà Sơn, Tỉnh Tây Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Công trình tượng Phật quy mô lớn trên núi."
      },
      {
        "name": "Tòa Thánh Cao Đài",
        "address": "Tòa Thánh Cao Đài, Tỉnh Tây Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Công trình kiến trúc tôn giáo đặc sắc."
      },
      {
        "name": "Chùa Gò Kén",
        "address": "Chùa Gò Kén, Tỉnh Tây Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Ngôi chùa có kiến trúc và cảnh quan đẹp."
      },
      {
        "name": "Hồ Dầu Tiếng",
        "address": "Hồ Dầu Tiếng, Tỉnh Tây Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Hồ nước lớn với cảnh quan rộng và nhiều hoạt động tham quan."
      },
      {
        "name": "Vườn quốc gia Lò Gò – Xa Mát",
        "address": "Vườn quốc gia Lò Gò – Xa Mát, Tỉnh Tây Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Khu bảo tồn thiên nhiên có hệ sinh thái rừng phong phú."
      },
      {
        "name": "Khu du lịch Long Điền Sơn",
        "address": "Khu du lịch Long Điền Sơn, Tỉnh Tây Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Điểm vui chơi và tham quan sinh thái."
      },
      {
        "name": "Thung lũng Ma Thiên Lãnh",
        "address": "Thung lũng Ma Thiên Lãnh, Tỉnh Tây Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Khu vực có cảnh quan núi rừng và hồ nước tự nhiên."
      },
      {
        "name": "Căn cứ Trung ương Cục miền Nam",
        "address": "Căn cứ Trung ương Cục miền Nam, Tỉnh Tây Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Di tích lịch sử quan trọng của thời kỳ kháng chiến."
      },
      {
        "name": "Di tích chiến thắng Tua Hai",
        "address": "Di tích chiến thắng Tua Hai, Tỉnh Tây Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Địa điểm gắn với lịch sử đấu tranh cách mạng."
      },
      {
        "name": "Tháp Chóp Mạt",
        "address": "Tháp Chóp Mạt, Tỉnh Tây Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Di tích kiến trúc cổ có giá trị lịch sử."
      },
      {
        "name": "Các làng nghề bánh tráng",
        "address": "Các làng nghề bánh tráng, Tỉnh Tây Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Nơi tìm hiểu nghề làm bánh tráng truyền thống."
      },
      {
        "name": "Các khu chợ biên giới",
        "address": "Các khu chợ biên giới, Tỉnh Tây Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Không gian giao thương và tìm hiểu văn hóa địa phương."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Tây Ninh từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Tây Ninh.\",\"likes\":378,\"shares\":80},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Tây Ninh\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Tây Ninh.\",\"likes\":203,\"shares\":53}]",
    "region": "Nam",
    "sections": {
      "lead": "Tây Ninh là điểm đến nổi bật với du lịch tâm linh, sinh thái, lịch sử và văn hóa. Núi Bà Đen là biểu tượng du lịch của tỉnh, thu hút đông đảo du khách nhờ cảnh quan núi non và các công trình tín ngưỡng.\n\nBên cạnh đó, hồ Dầu Tiếng, Tòa Thánh Cao Đài, vườn quốc gia Lò Gò – Xa Mát và các khu di tích lịch sử là những điểm tham quan đáng chú ý. Địa phương còn nổi tiếng với các món ăn đặc sản như bánh tráng phơi sương, muối tôm và bò tơ.",
      "geography": {
        "location": "Tây Ninh nằm ở khu vực Đông Nam Bộ, có vị trí tiếp giáp Campuchia và kết nối với Thành phố Hồ Chí Minh cùng các tỉnh lân cận. Tỉnh có vai trò quan trọng trong giao thương biên giới và phát triển kinh tế vùng.",
        "terrain": "Địa hình Tây Ninh chủ yếu là đồng bằng và vùng đồi thấp, có núi Bà Đen nổi bật giữa khu vực tương đối bằng phẳng. Ngoài ra, tỉnh còn có hệ thống hồ, sông, vùng đất nông nghiệp và các khu rừng tự nhiên.",
        "rivers": "Sông Vàm Cỏ Đông là dòng sông quan trọng, chảy qua địa bàn tỉnh. Hồ Dầu Tiếng là hồ nước lớn có vai trò cung cấp nước cho sản xuất nông nghiệp và tạo cảnh quan du lịch.",
        "origin": "Tên gọi Tây Ninh gắn với quá trình hình thành địa danh và đơn vị hành chính tại khu vực phía tây Nam Bộ. Đây là vùng đất có lịch sử khai phá lâu đời, đồng thời giữ vai trò quan trọng trong giao lưu văn hóa và thương mại biên giới."
      },
      "facts": {
        "population": "Đang cập nhật",
        "area": "Khoảng 8.536,44 km²",
        "terrain": "Đồng bằng, đồi thấp, núi và hồ nước",
        "elevation": "Thay đổi theo khu vực",
        "licensePlate": "70",
        "phoneCode": "276",
        "postalCode": "84000"
      },
      "history": "Tây Ninh là vùng đất có lịch sử gắn với quá trình khai phá và phát triển khu vực Đông Nam Bộ. Vị trí gần biên giới tạo điều kiện cho hoạt động giao thương và giao lưu văn hóa giữa các cộng đồng cư dân.\n\nTrong lịch sử hiện đại, Tây Ninh có vai trò quan trọng trong phong trào cách mạng ở miền Nam. Khu vực này từng là địa bàn hoạt động của nhiều cơ quan và lực lượng cách mạng, trong đó có căn cứ Trung ương Cục miền Nam.\n\nTây Ninh cũng là nơi hình thành và phát triển đạo Cao Đài, một tôn giáo có ảnh hưởng lớn đến đời sống văn hóa và tín ngưỡng tại địa phương.",
      "culture": "Tây Ninh có đời sống văn hóa đa dạng với cộng đồng người Kinh, Khmer, Hoa và nhiều dân tộc khác.\n\nĐạo Cao Đài là nét đặc trưng nổi bật của địa phương, thể hiện qua kiến trúc Tòa Thánh, các nghi lễ và sinh hoạt tôn giáo. Bên cạnh đó, các ngôi chùa, đình làng và lễ hội truyền thống cũng phản ánh đời sống tín ngưỡng phong phú.\n\nVăn hóa ẩm thực Tây Ninh nổi bật với bánh tráng, muối tôm, các món ăn từ bò và nhiều loại đặc sản nông nghiệp. Người dân địa phương có truyền thống sản xuất nông nghiệp, buôn bán và giao thương biên giới.",
      "weather": "Tây Ninh có khí hậu nhiệt đới gió mùa, nóng quanh năm và chia thành hai mùa rõ rệt.\n\nMùa khô (thường từ tháng 12–4): Thích hợp tham quan núi Bà Đen, hồ Dầu Tiếng và các di tích.\n\nMùa mưa (thường từ tháng 5–11): Cảnh quan cây cối xanh tươi, nhưng một số hoạt động ngoài trời có thể bị ảnh hưởng bởi mưa.\n\nMùa lễ hội: Những tháng đầu năm âm lịch là thời điểm phù hợp cho du lịch tâm linh.\n\nCuối năm: Thời tiết thường thuận lợi cho các chuyến tham quan và trải nghiệm sinh thái.",
      "cuisine": [
        {
          "name": "Bánh tráng phơi sương",
          "desc": "Đặc sản nổi tiếng với độ mềm và hương vị đặc trưng."
        },
        {
          "name": "Muối tôm Tây Ninh",
          "desc": "Loại gia vị nổi tiếng, thường dùng với trái cây và nhiều món ăn."
        },
        {
          "name": "Bò tơ Tây Ninh",
          "desc": "Món ăn nổi bật với thịt bò non được chế biến theo nhiều cách."
        },
        {
          "name": "Bánh canh Trảng Bàng",
          "desc": "Món ăn nổi tiếng với nước dùng và sợi bánh canh đặc trưng."
        },
        {
          "name": "Nem bưởi",
          "desc": "Món ăn truyền thống có hương vị chua ngọt."
        },
        {
          "name": "Ốc núi Bà Đen",
          "desc": "Đặc sản theo mùa, gắn với khu vực núi."
        },
        {
          "name": "Thằn lằn núi",
          "desc": "Món ăn được biết đến trong ẩm thực địa phương."
        },
        {
          "name": "Mãng cầu Bà Đen",
          "desc": "Đặc sản trái cây nổi tiếng."
        },
        {
          "name": "Các món ăn từ mắm và rau rừng",
          "desc": "Thường xuất hiện trong các bữa ăn truyền thống."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội vía Bà Đen",
          "desc": "Sự kiện tín ngưỡng lớn, thu hút đông đảo người hành hương.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Hội xuân núi Bà",
          "desc": "Hoạt động văn hóa – du lịch diễn ra vào dịp đầu năm.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Đại lễ Đức Chí Tôn",
          "desc": "Nghi lễ quan trọng của đạo Cao Đài.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Yến Diêu Trì Cung",
          "desc": "Sự kiện tôn giáo lớn trong đạo Cao Đài.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Kỳ Yên",
          "desc": "Hoạt động tín ngưỡng tại các đình làng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Các lễ hội truyền thống của cộng đồng Khmer",
          "desc": "Góp phần tạo nên sự đa dạng văn hóa địa phương.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường thuận lợi cho tham quan núi Bà Đen, hồ Dầu Tiếng và các di tích. Những tháng đầu năm phù hợp với du lịch tâm linh và lễ hội. Mùa mưa có cảnh quan xanh tươi nhưng cần chú ý điều kiện thời tiết khi tham quan núi rừng.\n\n7.2. Phương tiện di chuyển\n\nĐến Tây Ninh: Có thể di chuyển bằng xe khách, ô tô cá nhân hoặc phương tiện đường bộ từ Thành phố Hồ Chí Minh.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô cá nhân và xe dịch vụ.\n\nTham quan núi Bà Đen: Có thể sử dụng hệ thống cáp treo và các tuyến tham quan được tổ chức.\n\nTham quan vùng sinh thái: Nên lựa chọn phương tiện phù hợp và tuân thủ hướng dẫn tại khu bảo tồn.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có dịch vụ tại khu vực đô thị và điểm du lịch chính. Ở vùng rừng, khu vực biên giới và những địa điểm xa trung tâm, chất lượng kết nối có thể thay đổi.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Nhiều khách sạn, nhà hàng và điểm du lịch hỗ trợ thanh toán điện tử. Du khách nên chuẩn bị tiền mặt khi mua đặc sản, tham quan chợ truyền thống và sử dụng dịch vụ tại khu vực nông thôn.\n\n7.5. Những món ăn và đặc sản nên thử\n\nBánh tráng phơi sương, muối tôm, bò tơ, bánh canh Trảng Bàng, nem bưởi và mãng cầu Bà Đen là những đặc sản nổi bật. Du khách cũng có thể mua bánh tráng, muối tôm và các sản phẩm nông nghiệp địa phương làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội vía Bà Đen, tìm hiểu đạo Cao Đài tại Tòa Thánh và khám phá các di tích lịch sử. Trải nghiệm tham quan làng nghề bánh tráng, thưởng thức đặc sản và khám phá cảnh quan hồ Dầu Tiếng là những hoạt động đáng chú ý."
    },
    "tourism_types": "[{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":2}]"
  },
  {
    "id": 30,
    "name": "Đồng Tháp",
    "location": "Đồng Tháp, Việt Nam",
    "category": "Sông nước Miền Tây",
    "description": "Đồng Tháp nổi bật với hình ảnh đất sen hồng, hệ sinh thái đất ngập nước, những cánh đồng sen, vườn cây ăn trái, làng hoa và các di tích văn hóa – lịch sử. Không gian du lịch sau sắp xếp còn kết nối vùng Đồng Tháp Mười với khu vực ven sông Tiền và vùng biển Gò Công.\n\nDu khách có thể trải nghiệm ngắm chim ở Tràm Chim, tìm hiểu lịch sử tại Gò Tháp và Xẻo Quýt, tham quan Làng hoa Sa Đéc, thưởng thức đặc sản từ sen và khám phá các làng nghề, miệt vườn ven sông.\n\nVùng đất Đồng Tháp gắn với quá trình khai phá Đồng bằng sông Cửu Long, sự hình thành các cộng đồng cư dân ven sông và quá trình phát triển nông nghiệp lúa nước. Hệ thống kênh đào, làng cổ, di tích khảo cổ và các địa điểm kháng chiến phản ánh nhiều giai đoạn lịch sử của vùng đất.\n\nKhu di tích Gò Tháp lưu giữ dấu tích khảo cổ, văn hóa Óc Eo và các di tích lịch sử – tín ngưỡng. Xẻo Quýt gắn với hoạt động cách mạng trong thời kỳ kháng chiến, còn Khu di tích Nguyễn Sinh Sắc là địa điểm tưởng niệm thân sinh Chủ tịch Hồ Chí Minh.\n\nĐồng Tháp có đời sống văn hóa sông nước đặc trưng, gắn với nghề trồng lúa, trồng sen, làm vườn, đánh bắt thủy sản và các làng nghề truyền thống. Hình ảnh hoa sen trở thành biểu tượng văn hóa, thể hiện sự mộc mạc và gần gũi của vùng đất.\n\nCác hoạt động đờn ca tài tử, lễ hội dân gian, sinh hoạt tại đình, chùa và hội quán nông dân góp phần tạo nên nét riêng. Người dân địa phương có truyền thống hiếu khách, gắn bó với sản xuất nông nghiệp và sinh hoạt cộng đồng.",
    "overview": "Đồng Tháp nổi bật với hình ảnh đất sen hồng, hệ sinh thái đất ngập nước, những cánh đồng sen, vườn cây ăn trái, làng hoa và các di tích văn hóa – lịch sử. Không gian du lịch sau sắp xếp còn kết nối vùng Đồng Tháp Mười với khu vực ven sông Tiền và vùng biển Gò Công.\n\nDu khách có thể trải nghiệm ngắm chim ở Tràm Chim, tìm hiểu lịch sử tại Gò Tháp và Xẻo Quýt, tham quan Làng hoa Sa Đéc, thưởng thức đặc sản từ sen và khám phá các làng nghề, miệt vườn ven sông.",
    "highlights": "[\"Vườn quốc gia Tràm Chim\",\"Khu du lịch sinh thái Gáo Giồng\",\"Khu di tích Xẻo Quýt\",\"Khu di tích Gò Tháp\",\"Làng hoa Sa Đéc\",\"Nhà cổ Huỳnh Thủy Lê\",\"Khu di tích Nguyễn Sinh Sắc\",\"Làng cổ Đông Hòa Hiệp\",\"Cù lao Thới Sơn\",\"Khu vực Gò Công\"]",
    "cuisine": "[\"Hủ tiếu Mỹ Tho\",\"Cá lóc nướng trui\",\"Các món ăn từ sen\",\"Nem Lai Vung\",\"Bánh phồng tôm Sa Giang\",\"Trái cây miệt vườn\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô phù hợp tham quan làng hoa, di tích và miệt vườn. Mùa nước nổi thường mang đến cảnh quan đặc trưng của Đồng Tháp Mười; nên hỏi trước điểm du lịch về mực nước và lịch hoạt động.\n\n7.2. Phương tiện di chuyển\n\nĐến Đồng Tháp: Có thể đi bằng xe khách, ô tô cá nhân hoặc xe máy từ Thành phố Hồ Chí Minh và các tỉnh miền Tây.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô và thuyền du lịch tại các điểm sinh thái sông nước.\n\n7.3. Mạng và Internet\n\nKết nối di động nhìn chung thuận lợi tại đô thị và các tuyến giao thông chính. Ở khu vực rừng tràm, vùng ngập nước hoặc điểm sinh thái xa trung tâm, tín hiệu có thể yếu hơn.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ là Việt Nam đồng (VND). Nên chuẩn bị tiền mặt khi mua hàng tại chợ, làng nghề và các điểm du lịch cộng đồng; một số cơ sở lưu trú, nhà hàng hỗ trợ thanh toán điện tử.\n\n7.5. Những món ăn và đặc sản nên thử\n\nNên thử hủ tiếu Mỹ Tho, nem Lai Vung, các món từ sen, cá lóc nướng trui và trái cây miệt vườn. Bánh phồng tôm, sản phẩm từ sen và đặc sản địa phương là những món quà phù hợp.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham quan làng hoa, trải nghiệm làm vườn, đi xuồng qua rừng tràm, tìm hiểu đờn ca tài tử và tham gia các lễ hội truyền thống theo lịch tổ chức từng năm.",
    "lat": 10.4578,
    "lng": 105.6322,
    "image_url": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 4.370.046 người theo Nghị quyết 202/2025/QH15",
    "area": "Khoảng 5.938,64 km²",
    "license_plate": "63, 66",
    "phone_code": "Có nhiều đầu số theo khu vực; tra cứu theo địa chỉ cụ thể",
    "postal_code": "87000",
    "banner_url": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600&q=85",
    "attractions": [
      {
        "name": "Vườn quốc gia Tràm Chim",
        "address": "Vườn quốc gia Tràm Chim, Tỉnh Đồng Tháp",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Vùng đất ngập nước quan trọng, nổi tiếng với hệ sinh thái đồng cỏ, chim nước và cảnh quan mùa nước nổi."
      },
      {
        "name": "Khu du lịch sinh thái Gáo Giồng",
        "address": "Khu du lịch sinh thái Gáo Giồng, Tỉnh Đồng Tháp",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Không gian rừng tràm, kênh rạch và sân chim, phù hợp tham quan bằng xuồng."
      },
      {
        "name": "Khu di tích Xẻo Quýt",
        "address": "Khu di tích Xẻo Quýt, Tỉnh Đồng Tháp",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Di tích lịch sử kết hợp rừng tràm, kênh rạch và trải nghiệm xuồng chèo."
      },
      {
        "name": "Khu di tích Gò Tháp",
        "address": "Khu di tích Gò Tháp, Tỉnh Đồng Tháp",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Quần thể di tích khảo cổ, lịch sử và tín ngưỡng có giá trị nổi bật."
      },
      {
        "name": "Làng hoa Sa Đéc",
        "address": "Làng hoa Sa Đéc, Tỉnh Đồng Tháp",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Làng nghề trồng hoa, cây kiểng lâu đời, đặc biệt nhộn nhịp vào dịp cuối năm."
      },
      {
        "name": "Nhà cổ Huỳnh Thủy Lê",
        "address": "Nhà cổ Huỳnh Thủy Lê, Tỉnh Đồng Tháp",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Công trình kiến trúc kết hợp nhiều phong cách, gắn với câu chuyện văn hóa và lịch sử địa phương."
      },
      {
        "name": "Khu di tích Nguyễn Sinh Sắc",
        "address": "Khu di tích Nguyễn Sinh Sắc, Tỉnh Đồng Tháp",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Không gian tưởng niệm, tìm hiểu cuộc đời và sự nghiệp của cụ Phó bảng Nguyễn Sinh Sắc."
      },
      {
        "name": "Làng cổ Đông Hòa Hiệp",
        "address": "Làng cổ Đông Hòa Hiệp, Tỉnh Đồng Tháp",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Không gian nhà cổ, vườn cây và kiến trúc truyền thống ven sông."
      },
      {
        "name": "Cù lao Thới Sơn",
        "address": "Cù lao Thới Sơn, Tỉnh Đồng Tháp",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Không gian miệt vườn, trải nghiệm thuyền và sinh hoạt nông thôn ven sông."
      },
      {
        "name": "Khu vực Gò Công",
        "address": "Khu vực Gò Công, Tỉnh Đồng Tháp",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Có các di tích văn hóa, làng nghề và cảnh quan ven biển, phù hợp tìm hiểu đời sống cư dân vùng cửa sông."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Đồng Tháp từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Đồng Tháp.\",\"likes\":268,\"shares\":77},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Đồng Tháp\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Đồng Tháp.\",\"likes\":262,\"shares\":65}]",
    "region": "Nam",
    "sections": {
      "lead": "Đồng Tháp nổi bật với hình ảnh đất sen hồng, hệ sinh thái đất ngập nước, những cánh đồng sen, vườn cây ăn trái, làng hoa và các di tích văn hóa – lịch sử. Không gian du lịch sau sắp xếp còn kết nối vùng Đồng Tháp Mười với khu vực ven sông Tiền và vùng biển Gò Công.\n\nDu khách có thể trải nghiệm ngắm chim ở Tràm Chim, tìm hiểu lịch sử tại Gò Tháp và Xẻo Quýt, tham quan Làng hoa Sa Đéc, thưởng thức đặc sản từ sen và khám phá các làng nghề, miệt vườn ven sông.",
      "geography": {
        "location": "Đồng Tháp nằm ở khu vực Đồng bằng sông Cửu Long, có không gian trải dài từ vùng Đồng Tháp Mười đến khu vực ven sông Tiền và vùng ven biển Gò Công. Tỉnh tiếp giáp An Giang, Tây Ninh, Vĩnh Long, Thành phố Cần Thơ, Thành phố Hồ Chí Minh, Campuchia và Biển Đông.",
        "terrain": "Địa hình chủ yếu là đồng bằng thấp, đất phù sa ven sông, vùng trũng ngập nước theo mùa và dải đất ven biển. Các vùng sinh thái tiêu biểu gồm Đồng Tháp Mười, vùng cây ăn trái ven sông Tiền và khu vực cửa sông ven biển.",
        "rivers": "Sông Tiền và sông Hậu cùng mạng lưới kênh rạch dày đặc có vai trò quan trọng đối với giao thông, sản xuất nông nghiệp và đời sống. Hệ thống sông, kênh tạo điều kiện phát triển du lịch miệt vườn, tham quan làng nghề và trải nghiệm sông nước.",
        "origin": "Tên gọi Đồng Tháp mang ý nghĩa thiêng liêng về truyền thống văn hóa và lịch sử dựng nước của dân tộc."
      },
      "facts": {
        "population": "Khoảng 4.370.046 người theo Nghị quyết 202/2025/QH15",
        "area": "Khoảng 5.938,64 km²",
        "terrain": "Đồng bằng phù sa, vùng trũng ngập nước và ven biển",
        "elevation": "Địa hình thấp, thay đổi nhẹ theo vùng",
        "licensePlate": "63, 66",
        "phoneCode": "Có nhiều đầu số theo khu vực; tra cứu theo địa chỉ cụ thể",
        "postalCode": "87000"
      },
      "history": "Vùng đất Đồng Tháp gắn với quá trình khai phá Đồng bằng sông Cửu Long, sự hình thành các cộng đồng cư dân ven sông và quá trình phát triển nông nghiệp lúa nước. Hệ thống kênh đào, làng cổ, di tích khảo cổ và các địa điểm kháng chiến phản ánh nhiều giai đoạn lịch sử của vùng đất.\n\nKhu di tích Gò Tháp lưu giữ dấu tích khảo cổ, văn hóa Óc Eo và các di tích lịch sử – tín ngưỡng. Xẻo Quýt gắn với hoạt động cách mạng trong thời kỳ kháng chiến, còn Khu di tích Nguyễn Sinh Sắc là địa điểm tưởng niệm thân sinh Chủ tịch Hồ Chí Minh.",
      "culture": "Đồng Tháp có đời sống văn hóa sông nước đặc trưng, gắn với nghề trồng lúa, trồng sen, làm vườn, đánh bắt thủy sản và các làng nghề truyền thống. Hình ảnh hoa sen trở thành biểu tượng văn hóa, thể hiện sự mộc mạc và gần gũi của vùng đất.\n\nCác hoạt động đờn ca tài tử, lễ hội dân gian, sinh hoạt tại đình, chùa và hội quán nông dân góp phần tạo nên nét riêng. Người dân địa phương có truyền thống hiếu khách, gắn bó với sản xuất nông nghiệp và sinh hoạt cộng đồng.",
      "weather": "Đồng Tháp có khí hậu nhiệt đới gió mùa, nóng ẩm quanh năm, chia thành mùa mưa và mùa khô tương đối rõ.\n\nMùa khô (khoảng tháng 12–4): Thuận lợi tham quan làng hoa, di tích, miệt vườn và các tuyến đường bộ.\n\nMùa mưa (khoảng tháng 5–11): Cảnh quan vùng ngập nước xanh tốt; mùa nước nổi thường tạo điều kiện quan sát hệ sinh thái và thưởng thức sản vật theo mùa.\n\nCuối năm và cận Tết: Làng hoa Sa Đéc nhộn nhịp, phù hợp tham quan và tìm hiểu nghề trồng hoa.",
      "cuisine": [
        {
          "name": "Hủ tiếu Mỹ Tho",
          "desc": "Món ăn nổi tiếng với sợi hủ tiếu đặc trưng, nước dùng thanh và các loại topping từ thịt, tôm."
        },
        {
          "name": "Cá lóc nướng trui",
          "desc": "Món ăn dân dã gắn với đời sống đồng ruộng và vùng sông nước."
        },
        {
          "name": "Các món ăn từ sen",
          "desc": "Có thể thưởng thức cơm sen, gỏi ngó sen, chè sen và các món chế biến từ hạt sen."
        },
        {
          "name": "Nem Lai Vung",
          "desc": "Đặc sản có vị chua dịu, thường được chọn mua làm quà."
        },
        {
          "name": "Bánh phồng tôm Sa Giang",
          "desc": "Sản phẩm nổi tiếng của vùng Sa Đéc, thích hợp mua về làm quà."
        },
        {
          "name": "Trái cây miệt vườn",
          "desc": "Xoài, nhãn, sầu riêng và nhiều loại trái cây theo mùa được phục vụ tại các vườn du lịch."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Gò Tháp",
          "desc": "Lễ hội gắn với tín ngưỡng thờ Bà Chúa Xứ và các nhân vật lịch sử, thu hút đông đảo người dân và du khách.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội hoa Sa Đéc",
          "desc": "Sự kiện tôn vinh nghề trồng hoa, cây kiểng và quảng bá hình ảnh làng hoa.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ giỗ cụ Phó bảng Nguyễn Sinh Sắc",
          "desc": "Hoạt động tưởng niệm, giáo dục truyền thống tại khu di tích Nguyễn Sinh Sắc.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội truyền thống tại đình, chùa",
          "desc": "Các lễ Kỳ Yên và sinh hoạt tín ngưỡng phản ánh đời sống văn hóa của cư dân địa phương.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô phù hợp tham quan làng hoa, di tích và miệt vườn. Mùa nước nổi thường mang đến cảnh quan đặc trưng của Đồng Tháp Mười; nên hỏi trước điểm du lịch về mực nước và lịch hoạt động.\n\n7.2. Phương tiện di chuyển\n\nĐến Đồng Tháp: Có thể đi bằng xe khách, ô tô cá nhân hoặc xe máy từ Thành phố Hồ Chí Minh và các tỉnh miền Tây.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô và thuyền du lịch tại các điểm sinh thái sông nước.\n\n7.3. Mạng và Internet\n\nKết nối di động nhìn chung thuận lợi tại đô thị và các tuyến giao thông chính. Ở khu vực rừng tràm, vùng ngập nước hoặc điểm sinh thái xa trung tâm, tín hiệu có thể yếu hơn.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ là Việt Nam đồng (VND). Nên chuẩn bị tiền mặt khi mua hàng tại chợ, làng nghề và các điểm du lịch cộng đồng; một số cơ sở lưu trú, nhà hàng hỗ trợ thanh toán điện tử.\n\n7.5. Những món ăn và đặc sản nên thử\n\nNên thử hủ tiếu Mỹ Tho, nem Lai Vung, các món từ sen, cá lóc nướng trui và trái cây miệt vườn. Bánh phồng tôm, sản phẩm từ sen và đặc sản địa phương là những món quà phù hợp.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham quan làng hoa, trải nghiệm làm vườn, đi xuồng qua rừng tràm, tìm hiểu đờn ca tài tử và tham gia các lễ hội truyền thống theo lịch tổ chức từng năm."
    },
    "tourism_types": "[{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"RIV\",\"name\":\"Sông nước & Miệt vườn\",\"icon\":\"🚤\",\"priority\":1}]"
  },
  {
    "id": 31,
    "name": "Vĩnh Long",
    "location": "Vĩnh Long, Việt Nam",
    "category": "Sông nước Miền Tây",
    "description": "Vĩnh Long hấp dẫn với du lịch miệt vườn, sông nước, làng nghề truyền thống và di sản văn hóa đa dạng. Không gian du lịch kết nối cù lao An Bình, vườn cây ăn trái, làng gạch gốm Mang Thít, các di tích lịch sử và những vùng ven biển có hệ sinh thái đặc trưng.\n\nĐây là điểm đến phù hợp với du khách muốn nghỉ ngơi tại homestay, đi thuyền trên sông, tham quan vườn trái cây, tìm hiểu nghề thủ công và trải nghiệm văn hóa cộng đồng.\n\nVùng đất Vĩnh Long gắn với quá trình khai phá và định cư của cư dân Việt ở Nam Bộ, cùng sự giao lưu lâu đời giữa các cộng đồng Kinh, Khmer và Hoa. Các tuyến sông lớn từng là trục giao thông, giao thương quan trọng, góp phần hình thành những khu dân cư, chợ và làng nghề.\n\nNhiều địa danh gắn với nhân vật lịch sử và phong trào yêu nước, trong đó có khu tưởng niệm Chủ tịch Hội đồng Bộ trưởng Phạm Hùng và khu tưởng niệm Thủ tướng Chính phủ Võ Văn Kiệt. Hệ thống đình, chùa, nhà cổ và di tích cách mạng phản ánh chiều sâu lịch sử của vùng đất.\n\nVĩnh Long có đời sống văn hóa phong phú với cộng đồng Kinh, Khmer và Hoa. Văn hóa Khmer thể hiện qua hệ thống chùa, lễ hội và nghệ thuật dân gian; văn hóa miệt vườn thể hiện qua sinh hoạt trên sông, nghề làm vườn và các hoạt động cộng đồng.\n\nĐờn ca tài tử, hát bội, lễ hội đình làng và nghề thủ công truyền thống là những yếu tố tạo nên bản sắc. Làng gạch gốm Mang Thít là dấu ấn nghề nghiệp đặc biệt, gắn với cảnh quan lò gạch ven sông và kỹ thuật sản xuất truyền thống.",
    "overview": "Vĩnh Long hấp dẫn với du lịch miệt vườn, sông nước, làng nghề truyền thống và di sản văn hóa đa dạng. Không gian du lịch kết nối cù lao An Bình, vườn cây ăn trái, làng gạch gốm Mang Thít, các di tích lịch sử và những vùng ven biển có hệ sinh thái đặc trưng.\n\nĐây là điểm đến phù hợp với du khách muốn nghỉ ngơi tại homestay, đi thuyền trên sông, tham quan vườn trái cây, tìm hiểu nghề thủ công và trải nghiệm văn hóa cộng đồng.",
    "highlights": "[\"Cù lao An Bình\",\"Cồn Chim\",\"Cù lao Dài\",\"Các vườn trái cây\",\"Làng gạch gốm Mang Thít\",\"Văn Thánh Miếu\",\"Khu tưởng niệm Phạm Hùng\",\"Khu tưởng niệm Võ Văn Kiệt\",\"Ao Bà Om\",\"Chùa Âng\",\"Biển Ba Động\",\"Cồn Bửng\"]",
    "cuisine": "[\"Cá tai tượng chiên xù\",\"Cá lóc nướng trui\",\"Bánh xèo miền Tây\",\"Dừa và sản phẩm từ dừa\",\"Bánh tét Trà Cuôn\",\"Trái cây miệt vườn\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường thuận lợi cho các hoạt động tham quan và đi thuyền. Mùa hè là thời điểm nhiều loại trái cây vào vụ; du khách nên liên hệ trước với nhà vườn hoặc homestay.\n\n7.2. Phương tiện di chuyển\n\nĐến Vĩnh Long: Có thể đi xe khách hoặc ô tô cá nhân từ Thành phố Hồ Chí Minh và các tỉnh miền Tây.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô và thuyền du lịch. Với các cù lao, cần kiểm tra bến đò, giờ tàu và điều kiện thời tiết.\n\n7.3. Mạng và Internet\n\nKết nối di động khá thuận lợi tại các đô thị và tuyến giao thông chính. Ở một số cù lao, vườn cây hoặc khu vực ven biển, chất lượng mạng có thể thay đổi.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ là Việt Nam đồng (VND). Nên chuẩn bị tiền mặt cho các dịch vụ nhỏ tại vườn, chợ và homestay; một số cơ sở lớn chấp nhận chuyển khoản hoặc thanh toán điện tử.\n\n7.5. Những món ăn và đặc sản nên thử\n\nCó thể thưởng thức cá tai tượng chiên xù, cá lóc nướng trui, bánh xèo, bánh tét Trà Cuôn và các món từ dừa. Trái cây theo mùa, kẹo dừa và sản phẩm thủ công là lựa chọn quà tặng phổ biến.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nNên tìm hiểu lịch tổ chức lễ hội Khmer, tham quan chùa, nghe đờn ca tài tử, trải nghiệm làm vườn và ghé làng gạch gốm Mang Thít. Khi tham gia hoạt động tại chùa hoặc lễ hội, cần tôn trọng nghi thức và trang phục phù hợp.",
    "lat": 10.2537,
    "lng": 105.9722,
    "image_url": "https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 4.257.581 người theo Nghị quyết 202/2025/QH15",
    "area": "Khoảng 6.296,20 km²",
    "license_plate": "64, 71, 84",
    "phone_code": "Có nhiều đầu số theo khu vực; tra cứu theo địa chỉ cụ thể",
    "postal_code": "89000",
    "banner_url": "https://images.unsplash.com/photo-1528127269322-539801943592?w=1600&q=85",
    "attractions": [
      {
        "name": "Cù lao An Bình",
        "address": "Cù lao An Bình, Tỉnh Vĩnh Long",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Cù lao giữa sông Tiền, nổi tiếng với vườn cây ăn trái, homestay và trải nghiệm đi thuyền."
      },
      {
        "name": "Cồn Chim",
        "address": "Cồn Chim, Tỉnh Vĩnh Long",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80",
        "desc": "Không gian du lịch cộng đồng gắn với sinh thái, nông nghiệp và lối sống thuận thiên."
      },
      {
        "name": "Cù lao Dài",
        "address": "Cù lao Dài, Tỉnh Vĩnh Long",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=80",
        "desc": "Khu vực vườn cây, làng quê và trải nghiệm nông nghiệp ven sông."
      },
      {
        "name": "Các vườn trái cây",
        "address": "Các vườn trái cây, Tỉnh Vĩnh Long",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Du khách có thể tham quan, thưởng thức trái cây tại vườn và tìm hiểu hoạt động canh tác."
      },
      {
        "name": "Làng gạch gốm Mang Thít",
        "address": "Làng gạch gốm Mang Thít, Tỉnh Vĩnh Long",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Không gian làng nghề với những lò gạch, gốm truyền thống dọc sông, tạo nên cảnh quan đặc trưng."
      },
      {
        "name": "Văn Thánh Miếu",
        "address": "Văn Thánh Miếu, Tỉnh Vĩnh Long",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80",
        "desc": "Di tích văn hóa, giáo dục gắn với truyền thống hiếu học."
      },
      {
        "name": "Khu tưởng niệm Phạm Hùng",
        "address": "Khu tưởng niệm Phạm Hùng, Tỉnh Vĩnh Long",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=80",
        "desc": "Địa điểm tìm hiểu về cuộc đời và sự nghiệp của nhà lãnh đạo cách mạng."
      },
      {
        "name": "Khu tưởng niệm Võ Văn Kiệt",
        "address": "Khu tưởng niệm Võ Văn Kiệt, Tỉnh Vĩnh Long",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Không gian tưởng niệm và giáo dục truyền thống về một nhà lãnh đạo quê hương."
      },
      {
        "name": "Ao Bà Om",
        "address": "Ao Bà Om, Tỉnh Vĩnh Long",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Danh thắng gắn với văn hóa Khmer, có mặt nước rộng và hàng cây cổ thụ."
      },
      {
        "name": "Chùa Âng",
        "address": "Chùa Âng, Tỉnh Vĩnh Long",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80",
        "desc": "Ngôi chùa Khmer tiêu biểu với kiến trúc và hoa văn truyền thống."
      },
      {
        "name": "Biển Ba Động",
        "address": "Biển Ba Động, Tỉnh Vĩnh Long",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=80",
        "desc": "Bãi biển thuộc vùng duyên hải, có cảnh quan rừng phi lao và bãi cát."
      },
      {
        "name": "Cồn Bửng",
        "address": "Cồn Bửng, Tỉnh Vĩnh Long",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Khu vực ven biển thích hợp tìm hiểu đời sống cư dân và thưởng thức hải sản."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Vĩnh Long từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Vĩnh Long.\",\"likes\":274,\"shares\":71},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Vĩnh Long\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Vĩnh Long.\",\"likes\":158,\"shares\":50}]",
    "region": "Nam",
    "sections": {
      "lead": "Vĩnh Long hấp dẫn với du lịch miệt vườn, sông nước, làng nghề truyền thống và di sản văn hóa đa dạng. Không gian du lịch kết nối cù lao An Bình, vườn cây ăn trái, làng gạch gốm Mang Thít, các di tích lịch sử và những vùng ven biển có hệ sinh thái đặc trưng.\n\nĐây là điểm đến phù hợp với du khách muốn nghỉ ngơi tại homestay, đi thuyền trên sông, tham quan vườn trái cây, tìm hiểu nghề thủ công và trải nghiệm văn hóa cộng đồng.",
      "geography": {
        "location": "Vĩnh Long nằm ở trung tâm vùng Đồng bằng sông Cửu Long, giữa hệ thống sông Tiền và sông Hậu. Sau sắp xếp năm 2025, tỉnh có không gian liên kết các khu vực ven sông, cù lao, vùng cửa biển và các địa bàn có truyền thống văn hóa Kinh, Khmer, Hoa.",
        "terrain": "Địa hình chủ yếu là đồng bằng thấp, đất phù sa màu mỡ, xen các cù lao và vùng ven biển. Các dải đất ven sông thuận lợi cho trồng cây ăn trái, sản xuất nông nghiệp, nuôi trồng thủy sản và phát triển du lịch sinh thái.",
        "rivers": "Sông Tiền, sông Hậu, sông Cổ Chiên và mạng lưới kênh rạch tạo nên cảnh quan sông nước đặc trưng. Hệ thống sông vừa phục vụ giao thông, tưới tiêu vừa hình thành các cù lao, vườn cây và làng nghề ven sông.",
        "origin": "Tên gọi Vĩnh Long mang ý nghĩa thiêng liêng về truyền thống văn hóa và lịch sử dựng nước của dân tộc."
      },
      "facts": {
        "population": "Khoảng 4.257.581 người theo Nghị quyết 202/2025/QH15",
        "area": "Khoảng 6.296,20 km²",
        "terrain": "Đồng bằng phù sa, cù lao và vùng ven biển",
        "elevation": "Địa hình thấp, tương đối bằng phẳng",
        "licensePlate": "64, 71, 84",
        "phoneCode": "Có nhiều đầu số theo khu vực; tra cứu theo địa chỉ cụ thể",
        "postalCode": "89000"
      },
      "history": "Vùng đất Vĩnh Long gắn với quá trình khai phá và định cư của cư dân Việt ở Nam Bộ, cùng sự giao lưu lâu đời giữa các cộng đồng Kinh, Khmer và Hoa. Các tuyến sông lớn từng là trục giao thông, giao thương quan trọng, góp phần hình thành những khu dân cư, chợ và làng nghề.\n\nNhiều địa danh gắn với nhân vật lịch sử và phong trào yêu nước, trong đó có khu tưởng niệm Chủ tịch Hội đồng Bộ trưởng Phạm Hùng và khu tưởng niệm Thủ tướng Chính phủ Võ Văn Kiệt. Hệ thống đình, chùa, nhà cổ và di tích cách mạng phản ánh chiều sâu lịch sử của vùng đất.",
      "culture": "Vĩnh Long có đời sống văn hóa phong phú với cộng đồng Kinh, Khmer và Hoa. Văn hóa Khmer thể hiện qua hệ thống chùa, lễ hội và nghệ thuật dân gian; văn hóa miệt vườn thể hiện qua sinh hoạt trên sông, nghề làm vườn và các hoạt động cộng đồng.\n\nĐờn ca tài tử, hát bội, lễ hội đình làng và nghề thủ công truyền thống là những yếu tố tạo nên bản sắc. Làng gạch gốm Mang Thít là dấu ấn nghề nghiệp đặc biệt, gắn với cảnh quan lò gạch ven sông và kỹ thuật sản xuất truyền thống.",
      "weather": "Vĩnh Long có khí hậu nhiệt đới gió mùa, nền nhiệt cao và tương đối ổn định trong năm, với mùa mưa và mùa khô.\n\nMùa khô (khoảng tháng 12–4): Thuận lợi cho tham quan cù lao, làng nghề, di tích và các hoạt động ngoài trời.\n\nMùa mưa (khoảng tháng 5–11): Vườn cây xanh tốt, thích hợp trải nghiệm miệt vườn; nên chuẩn bị áo mưa và kiểm tra lịch đi thuyền.\n\nMùa trái cây (thay đổi theo loại cây và khu vực): Du khách nên hỏi nhà vườn về thời điểm thu hoạch để có trải nghiệm phù hợp.",
      "cuisine": [
        {
          "name": "Cá tai tượng chiên xù",
          "desc": "Món ăn phổ biến tại các điểm du lịch miệt vườn, thường cuốn cùng rau sống và bánh tráng."
        },
        {
          "name": "Cá lóc nướng trui",
          "desc": "Món ăn dân dã gắn với văn hóa ẩm thực miền sông nước."
        },
        {
          "name": "Bánh xèo miền Tây",
          "desc": "Bánh có lớp vỏ giòn, nhân tôm thịt và ăn kèm nhiều loại rau."
        },
        {
          "name": "Dừa và sản phẩm từ dừa",
          "desc": "Kẹo dừa, nước dừa, bánh và các sản phẩm thủ công từ dừa là nét đặc trưng của khu vực Bến Tre cũ."
        },
        {
          "name": "Bánh tét Trà Cuôn",
          "desc": "Đặc sản gắn với khu vực Trà Vinh cũ, có màu sắc và hương vị riêng."
        },
        {
          "name": "Trái cây miệt vườn",
          "desc": "Chôm chôm, nhãn, sầu riêng, bưởi và nhiều loại trái cây theo mùa."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Ok Om Bok",
          "desc": "Lễ hội truyền thống của đồng bào Khmer, gắn với nghi thức cúng trăng và sinh hoạt cộng đồng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Chôl Chnăm Thmây",
          "desc": "Tết cổ truyền của người Khmer, thường diễn ra vào tháng 4 dương lịch.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Nghinh Ông",
          "desc": "Tín ngưỡng của cư dân vùng biển, cầu mong mưa thuận gió hòa và những chuyến biển bình an.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đình làng và lễ Kỳ Yên",
          "desc": "Các sinh hoạt tín ngưỡng truyền thống tại đình làng ở nhiều địa phương.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Dừa",
          "desc": "Sự kiện văn hóa – du lịch gắn với cây dừa và đời sống cư dân vùng ven biển.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường thuận lợi cho các hoạt động tham quan và đi thuyền. Mùa hè là thời điểm nhiều loại trái cây vào vụ; du khách nên liên hệ trước với nhà vườn hoặc homestay.\n\n7.2. Phương tiện di chuyển\n\nĐến Vĩnh Long: Có thể đi xe khách hoặc ô tô cá nhân từ Thành phố Hồ Chí Minh và các tỉnh miền Tây.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô và thuyền du lịch. Với các cù lao, cần kiểm tra bến đò, giờ tàu và điều kiện thời tiết.\n\n7.3. Mạng và Internet\n\nKết nối di động khá thuận lợi tại các đô thị và tuyến giao thông chính. Ở một số cù lao, vườn cây hoặc khu vực ven biển, chất lượng mạng có thể thay đổi.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ là Việt Nam đồng (VND). Nên chuẩn bị tiền mặt cho các dịch vụ nhỏ tại vườn, chợ và homestay; một số cơ sở lớn chấp nhận chuyển khoản hoặc thanh toán điện tử.\n\n7.5. Những món ăn và đặc sản nên thử\n\nCó thể thưởng thức cá tai tượng chiên xù, cá lóc nướng trui, bánh xèo, bánh tét Trà Cuôn và các món từ dừa. Trái cây theo mùa, kẹo dừa và sản phẩm thủ công là lựa chọn quà tặng phổ biến.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nNên tìm hiểu lịch tổ chức lễ hội Khmer, tham quan chùa, nghe đờn ca tài tử, trải nghiệm làm vườn và ghé làng gạch gốm Mang Thít. Khi tham gia hoạt động tại chùa hoặc lễ hội, cần tôn trọng nghi thức và trang phục phù hợp."
    },
    "tourism_types": "[{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"RIV\",\"name\":\"Sông nước & Miệt vườn\",\"icon\":\"🚤\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":2}]"
  },
  {
    "id": 32,
    "name": "An Giang",
    "location": "An Giang, Việt Nam",
    "category": "Sông nước Miền Tây",
    "description": "An Giang là điểm đến có sự kết hợp hiếm có giữa văn hóa sông nước, núi rừng, biên giới và biển đảo. Du khách có thể tham quan Châu Đốc, Núi Sam, Núi Cấm, rừng tràm Trà Sư, vùng Thất Sơn, Hà Tiên, Phú Quốc, Nam Du và nhiều hòn đảo khác.\n\nSự đa dạng về cảnh quan và cộng đồng cư dân tạo nên hành trình phong phú: hành hương, khám phá thiên nhiên, nghỉ dưỡng biển, tìm hiểu văn hóa Khmer – Chăm – Hoa và thưởng thức ẩm thực miền Tây.\n\nAn Giang là vùng đất có lịch sử khai phá lâu đời, gắn với quá trình mở rộng không gian cư trú của cư dân Việt ở Nam Bộ và hoạt động giao thương vùng biên. Các di tích khảo cổ Óc Eo cho thấy khu vực này từng là một bộ phận quan trọng của mạng lưới văn hóa – thương mại cổ ở Đông Nam Á.\n\nNhiều địa danh gắn với lịch sử khẩn hoang, bảo vệ biên giới và phong trào cách mạng. Khu vực Núi Sam có các công trình tín ngưỡng và di tích gắn với Thoại Ngọc Hầu; vùng Thất Sơn và Hà Tiên lưu giữ nhiều dấu tích lịch sử, văn hóa đặc sắc.\n\nAn Giang là nơi giao thoa văn hóa của người Kinh, Khmer, Chăm và Hoa. Sự đa dạng thể hiện qua kiến trúc chùa Khmer, thánh đường Hồi giáo của cộng đồng Chăm, tín ngưỡng dân gian, lễ hội và các nghề thủ công.\n\nLễ hội Vía Bà Chúa Xứ Núi Sam là sự kiện văn hóa tâm linh tiêu biểu. Các lễ hội Khmer như Chol Chnam Thmay, Sene Dolta và Ok Om Bok, cùng những sinh hoạt của cộng đồng Chăm, tạo nên bức tranh văn hóa nhiều màu sắc.",
    "overview": "An Giang là điểm đến có sự kết hợp hiếm có giữa văn hóa sông nước, núi rừng, biên giới và biển đảo. Du khách có thể tham quan Châu Đốc, Núi Sam, Núi Cấm, rừng tràm Trà Sư, vùng Thất Sơn, Hà Tiên, Phú Quốc, Nam Du và nhiều hòn đảo khác.\n\nSự đa dạng về cảnh quan và cộng đồng cư dân tạo nên hành trình phong phú: hành hương, khám phá thiên nhiên, nghỉ dưỡng biển, tìm hiểu văn hóa Khmer – Chăm – Hoa và thưởng thức ẩm thực miền Tây.",
    "highlights": "[\"Miếu Bà Chúa Xứ Núi Sam\",\"Lăng Thoại Ngọc Hầu\",\"Chùa Tây An\",\"Núi Cấm\",\"Rừng tràm Trà Sư\",\"Phú Quốc\",\"Hà Tiên\",\"Quần đảo Nam Du\",\"Hòn Sơn\",\"Quần đảo Hải Tặc\",\"Di tích khảo cổ Óc Eo – Ba Thê\",\"Khu di tích Núi Sam\",\"Thánh đường Mubarak\",\"Chợ Châu Đốc\"]",
    "cuisine": "[\"Bún cá Châu Đốc\",\"Lẩu mắm\",\"Gà nướng lá chúc\",\"Bánh bò thốt nốt\",\"Tung lò mò\",\"Hải sản Phú Quốc và Hà Tiên\",\"Nước mắm Phú Quốc\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô phù hợp với tham quan núi, di tích và biển đảo. Mùa nước nổi là thời điểm hấp dẫn để trải nghiệm rừng tràm, cảnh quan đồng bằng và ẩm thực theo mùa. Với hành trình ra đảo, cần kiểm tra lịch tàu và thời tiết.\n\n7.2. Phương tiện di chuyển\n\nĐến An Giang: Có thể đi xe khách, ô tô cá nhân hoặc máy bay đến sân bay phù hợp với điểm đến; hành trình biển đảo cần kết hợp tàu hoặc phà.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô, xe du lịch và tàu thuyền theo tuyến được tổ chức. Nên lên kế hoạch riêng nếu kết hợp vùng biên giới, núi và đảo.\n\n7.3. Mạng và Internet\n\nKết nối di động phổ biến ở đô thị và các điểm du lịch chính. Trên đảo nhỏ, vùng núi hoặc khu vực rừng, chất lượng tín hiệu có thể thay đổi theo vị trí.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ là Việt Nam đồng (VND). Nên chuẩn bị tiền mặt cho chợ địa phương, làng chài và một số dịch vụ trên đảo; các cơ sở du lịch lớn thường có thêm hình thức thanh toán điện tử.\n\n7.5. Những món ăn và đặc sản nên thử\n\nNên thử bún cá Châu Đốc, lẩu mắm, gà nướng lá chúc, bánh bò thốt nốt, tung lò mò và hải sản. Mắm, khô cá, đường thốt nốt và nước mắm là những sản phẩm thường được chọn mua làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể kết hợp tham quan Núi Sam, tìm hiểu văn hóa Khmer và Chăm, trải nghiệm chợ nổi/chợ địa phương, tham quan làng nghề nước mắm và khám phá các đảo. Cần tôn trọng quy định tại cơ sở tôn giáo và khu vực biên giới.",
    "lat": 10.5216,
    "lng": 105.1259,
    "image_url": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 4.952.238 người theo Nghị quyết 202/2025/QH15",
    "area": "Khoảng 9.888,91 km²",
    "license_plate": "67, 68",
    "phone_code": "Có nhiều đầu số theo khu vực; tra cứu theo địa chỉ cụ thể",
    "postal_code": "88000",
    "banner_url": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600&q=85",
    "attractions": [
      {
        "name": "Miếu Bà Chúa Xứ Núi Sam",
        "address": "Miếu Bà Chúa Xứ Núi Sam, Tỉnh An Giang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Trung tâm tín ngưỡng nổi tiếng, nằm trong quần thể di tích Núi Sam."
      },
      {
        "name": "Lăng Thoại Ngọc Hầu",
        "address": "Lăng Thoại Ngọc Hầu, Tỉnh An Giang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Di tích lịch sử gắn với công cuộc đào kênh, khai phá và phát triển vùng đất."
      },
      {
        "name": "Chùa Tây An",
        "address": "Chùa Tây An, Tỉnh An Giang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Ngôi chùa có kiến trúc độc đáo, kết hợp nhiều yếu tố văn hóa."
      },
      {
        "name": "Núi Cấm",
        "address": "Núi Cấm, Tỉnh An Giang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Khu vực núi cao với cảnh quan rừng, hồ, chùa và các điểm tham quan."
      },
      {
        "name": "Rừng tràm Trà Sư",
        "address": "Rừng tràm Trà Sư, Tỉnh An Giang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Khu sinh thái đất ngập nước nổi tiếng với rừng tràm, bèo phủ mặt nước và chim nước."
      },
      {
        "name": "Phú Quốc",
        "address": "Phú Quốc, Tỉnh An Giang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Đảo lớn với bãi biển, rừng, làng chài, di tích và các khu nghỉ dưỡng."
      },
      {
        "name": "Hà Tiên",
        "address": "Hà Tiên, Tỉnh An Giang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Vùng đất ven biển có núi đá, hang động, bãi biển và nhiều di tích văn hóa."
      },
      {
        "name": "Quần đảo Nam Du",
        "address": "Quần đảo Nam Du, Tỉnh An Giang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Nhóm đảo có cảnh quan biển, bãi tắm và hoạt động trải nghiệm cộng đồng."
      },
      {
        "name": "Hòn Sơn",
        "address": "Hòn Sơn, Tỉnh An Giang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Đảo có núi, bãi biển và làng chài, phù hợp với chuyến nghỉ dưỡng ngắn ngày."
      },
      {
        "name": "Quần đảo Hải Tặc",
        "address": "Quần đảo Hải Tặc, Tỉnh An Giang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Khu vực đảo gần Hà Tiên, nổi bật với cảnh quan biển và đời sống ngư dân."
      },
      {
        "name": "Di tích khảo cổ Óc Eo – Ba Thê",
        "address": "Di tích khảo cổ Óc Eo – Ba Thê, Tỉnh An Giang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Không gian di sản khảo cổ quan trọng, phản ánh dấu tích của văn hóa Óc Eo."
      },
      {
        "name": "Khu di tích Núi Sam",
        "address": "Khu di tích Núi Sam, Tỉnh An Giang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Quần thể di tích lịch sử, văn hóa và tín ngưỡng."
      },
      {
        "name": "Thánh đường Mubarak",
        "address": "Thánh đường Mubarak, Tỉnh An Giang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Công trình tôn giáo tiêu biểu của cộng đồng Chăm tại An Giang."
      },
      {
        "name": "Chợ Châu Đốc",
        "address": "Chợ Châu Đốc, Tỉnh An Giang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Không gian mua sắm đặc sản, mắm và sản phẩm địa phương."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh An Giang từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại An Giang.\",\"likes\":248,\"shares\":47},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở An Giang\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh An Giang.\",\"likes\":150,\"shares\":78}]",
    "region": "Nam",
    "sections": {
      "lead": "An Giang là điểm đến có sự kết hợp hiếm có giữa văn hóa sông nước, núi rừng, biên giới và biển đảo. Du khách có thể tham quan Châu Đốc, Núi Sam, Núi Cấm, rừng tràm Trà Sư, vùng Thất Sơn, Hà Tiên, Phú Quốc, Nam Du và nhiều hòn đảo khác.\n\nSự đa dạng về cảnh quan và cộng đồng cư dân tạo nên hành trình phong phú: hành hương, khám phá thiên nhiên, nghỉ dưỡng biển, tìm hiểu văn hóa Khmer – Chăm – Hoa và thưởng thức ẩm thực miền Tây.",
      "geography": {
        "location": "An Giang nằm ở phía tây nam vùng Đồng bằng sông Cửu Long, tiếp giáp Campuchia và có không gian trải rộng từ vùng biên giới, đồng bằng sông Hậu đến biển đảo phía tây nam. Sau sắp xếp năm 2025, tỉnh bao gồm cả khu vực Phú Quốc, Hà Tiên và các quần đảo ngoài khơi.",
        "terrain": "Địa hình đa dạng gồm đồng bằng phù sa, vùng biên giới, đồi núi thấp thuộc Thất Sơn, rừng tràm, vùng ven biển và các đảo. Sự đa dạng này tạo điều kiện phát triển nhiều loại hình du lịch từ tâm linh, sinh thái đến nghỉ dưỡng biển đảo.",
        "rivers": "Sông Hậu và hệ thống kênh rạch giữ vai trò quan trọng đối với đời sống, sản xuất và giao thông. Khu vực ven biển và đảo có hệ thống cửa sông, vịnh, bãi biển và vùng nước ven bờ.",
        "origin": "Tên gọi An Giang mang ý nghĩa thiêng liêng về truyền thống văn hóa và lịch sử dựng nước của dân tộc."
      },
      "facts": {
        "population": "Khoảng 4.952.238 người theo Nghị quyết 202/2025/QH15",
        "area": "Khoảng 9.888,91 km²",
        "terrain": "Đồng bằng, núi thấp, rừng tràm, ven biển và đảo",
        "elevation": "Đồng bằng thấp; khu vực Thất Sơn có địa hình đồi núi",
        "licensePlate": "67, 68",
        "phoneCode": "Có nhiều đầu số theo khu vực; tra cứu theo địa chỉ cụ thể",
        "postalCode": "88000"
      },
      "history": "An Giang là vùng đất có lịch sử khai phá lâu đời, gắn với quá trình mở rộng không gian cư trú của cư dân Việt ở Nam Bộ và hoạt động giao thương vùng biên. Các di tích khảo cổ Óc Eo cho thấy khu vực này từng là một bộ phận quan trọng của mạng lưới văn hóa – thương mại cổ ở Đông Nam Á.\n\nNhiều địa danh gắn với lịch sử khẩn hoang, bảo vệ biên giới và phong trào cách mạng. Khu vực Núi Sam có các công trình tín ngưỡng và di tích gắn với Thoại Ngọc Hầu; vùng Thất Sơn và Hà Tiên lưu giữ nhiều dấu tích lịch sử, văn hóa đặc sắc.",
      "culture": "An Giang là nơi giao thoa văn hóa của người Kinh, Khmer, Chăm và Hoa. Sự đa dạng thể hiện qua kiến trúc chùa Khmer, thánh đường Hồi giáo của cộng đồng Chăm, tín ngưỡng dân gian, lễ hội và các nghề thủ công.\n\nLễ hội Vía Bà Chúa Xứ Núi Sam là sự kiện văn hóa tâm linh tiêu biểu. Các lễ hội Khmer như Chol Chnam Thmay, Sene Dolta và Ok Om Bok, cùng những sinh hoạt của cộng đồng Chăm, tạo nên bức tranh văn hóa nhiều màu sắc.",
      "weather": "An Giang có khí hậu nhiệt đới gió mùa, nóng quanh năm, với mùa mưa và mùa khô. Khu vực núi có thể mát hơn đồng bằng, trong khi vùng biển đảo có điều kiện thời tiết riêng.\n\nMùa khô (khoảng tháng 12–4): Thích hợp tham quan Châu Đốc, Núi Sam, Núi Cấm và các đảo; biển thường thuận lợi hơn cho hoạt động ngoài trời.\n\nMùa mưa (khoảng tháng 5–11): Cảnh quan đồng ruộng, rừng tràm xanh tốt; mùa nước nổi thường tạo nên trải nghiệm sinh thái đặc trưng.\n\nMùa cao điểm du lịch biển đảo: Nên kiểm tra dự báo gió, mưa và lịch tàu trước khi đi Phú Quốc, Nam Du hoặc các đảo xa bờ.",
      "cuisine": [
        {
          "name": "Bún cá Châu Đốc",
          "desc": "Món ăn đặc trưng với nước dùng đậm đà, cá và các loại rau ăn kèm."
        },
        {
          "name": "Lẩu mắm",
          "desc": "Món ăn nổi bật của miền Tây, thường kết hợp nhiều loại cá, tôm và rau đồng."
        },
        {
          "name": "Gà nướng lá chúc",
          "desc": "Món ăn nổi tiếng ở khu vực Thất Sơn, có hương thơm đặc trưng của lá chúc."
        },
        {
          "name": "Bánh bò thốt nốt",
          "desc": "Loại bánh có màu vàng, vị ngọt thơm từ đường và trái thốt nốt."
        },
        {
          "name": "Tung lò mò",
          "desc": "Lạp xưởng bò truyền thống của cộng đồng Chăm ở An Giang."
        },
        {
          "name": "Hải sản Phú Quốc và Hà Tiên",
          "desc": "Các món ghẹ, nhum, cá, mực và hải sản tươi chế biến theo phong cách địa phương."
        },
        {
          "name": "Nước mắm Phú Quốc",
          "desc": "Đặc sản nổi tiếng, có thể tìm hiểu quy trình sản xuất và mua tại cơ sở được cấp phép."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Vía Bà Chúa Xứ Núi Sam",
          "desc": "Lễ hội tín ngưỡng lớn, thu hút đông đảo người dân và du khách đến hành hương.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Chol Chnam Thmay",
          "desc": "Tết cổ truyền của đồng bào Khmer, diễn ra vào tháng 4.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội Sene Dolta",
          "desc": "Dịp lễ tưởng nhớ tổ tiên của người Khmer.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Ok Om Bok",
          "desc": "Lễ cúng trăng truyền thống của cộng đồng Khmer.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Tao đàn Chiêu Anh Các",
          "desc": "Sinh hoạt văn hóa – văn học truyền thống gắn với vùng Hà Tiên.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Nghinh Ông và lễ hội biển đảo",
          "desc": "Các hoạt động tín ngưỡng của cư dân ven biển, cầu mong bình an và mùa biển thuận lợi.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô phù hợp với tham quan núi, di tích và biển đảo. Mùa nước nổi là thời điểm hấp dẫn để trải nghiệm rừng tràm, cảnh quan đồng bằng và ẩm thực theo mùa. Với hành trình ra đảo, cần kiểm tra lịch tàu và thời tiết.\n\n7.2. Phương tiện di chuyển\n\nĐến An Giang: Có thể đi xe khách, ô tô cá nhân hoặc máy bay đến sân bay phù hợp với điểm đến; hành trình biển đảo cần kết hợp tàu hoặc phà.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô, xe du lịch và tàu thuyền theo tuyến được tổ chức. Nên lên kế hoạch riêng nếu kết hợp vùng biên giới, núi và đảo.\n\n7.3. Mạng và Internet\n\nKết nối di động phổ biến ở đô thị và các điểm du lịch chính. Trên đảo nhỏ, vùng núi hoặc khu vực rừng, chất lượng tín hiệu có thể thay đổi theo vị trí.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ là Việt Nam đồng (VND). Nên chuẩn bị tiền mặt cho chợ địa phương, làng chài và một số dịch vụ trên đảo; các cơ sở du lịch lớn thường có thêm hình thức thanh toán điện tử.\n\n7.5. Những món ăn và đặc sản nên thử\n\nNên thử bún cá Châu Đốc, lẩu mắm, gà nướng lá chúc, bánh bò thốt nốt, tung lò mò và hải sản. Mắm, khô cá, đường thốt nốt và nước mắm là những sản phẩm thường được chọn mua làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể kết hợp tham quan Núi Sam, tìm hiểu văn hóa Khmer và Chăm, trải nghiệm chợ nổi/chợ địa phương, tham quan làng nghề nước mắm và khám phá các đảo. Cần tôn trọng quy định tại cơ sở tôn giáo và khu vực biên giới."
    },
    "tourism_types": "[{\"code\":\"SEA\",\"name\":\"Biển & Hải đảo\",\"icon\":\"🏖️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":2},{\"code\":\"RIV\",\"name\":\"Sông nước & Miệt vườn\",\"icon\":\"🚤\",\"priority\":2}]"
  },
  {
    "id": 33,
    "name": "Cần Thơ",
    "location": "Cần Thơ, Việt Nam",
    "category": "Sông nước Miền Tây",
    "description": "Cần Thơ nổi tiếng với văn hóa sông nước, chợ nổi, vườn cây ăn trái, ẩm thực phong phú và nhịp sống đô thị miền Tây. Sau sắp xếp, không gian du lịch còn mở rộng đến các vùng có văn hóa Khmer, làng nghề và cảnh quan ven biển.\n\nNhững trải nghiệm tiêu biểu gồm đi thuyền tham quan chợ nổi Cái Răng, dạo bến Ninh Kiều, khám phá nhà cổ Bình Thủy, tham quan Cồn Sơn, thưởng thức trái cây tại vườn và tìm hiểu văn hóa cộng đồng tại các khu vực lân cận.\n\nCần Thơ hình thành và phát triển gắn với quá trình khai phá vùng hạ lưu sông Mekong. Vị trí bên sông Hậu giúp nơi đây trở thành đầu mối giao thương, vận chuyển nông sản và giao lưu văn hóa quan trọng của miền Tây Nam Bộ.\n\nCác di tích như nhà cổ Bình Thủy, đình Bình Thủy, các công trình kiến trúc tôn giáo và di tích cách mạng phản ánh quá trình phát triển của vùng đất. Những khu vực thuộc Sóc Trăng và Hậu Giang trước đây bổ sung thêm các lớp di sản Khmer, lịch sử khẩn hoang và văn hóa nông nghiệp.\n\nCần Thơ có cộng đồng Kinh, Khmer, Hoa và các nhóm cư dân khác cùng sinh sống. Văn hóa sông nước thể hiện qua chợ nổi, bến đò, nghề làm vườn, sinh hoạt trên ghe thuyền và các món ăn địa phương.\n\nVăn hóa Khmer thể hiện qua hệ thống chùa, lễ hội và nghệ thuật truyền thống. Đờn ca tài tử, hát bội, lễ hội đình làng và các hoạt động văn hóa cộng đồng là những trải nghiệm giúp du khách hiểu thêm về bản sắc vùng đất.",
    "overview": "Cần Thơ nổi tiếng với văn hóa sông nước, chợ nổi, vườn cây ăn trái, ẩm thực phong phú và nhịp sống đô thị miền Tây. Sau sắp xếp, không gian du lịch còn mở rộng đến các vùng có văn hóa Khmer, làng nghề và cảnh quan ven biển.\n\nNhững trải nghiệm tiêu biểu gồm đi thuyền tham quan chợ nổi Cái Răng, dạo bến Ninh Kiều, khám phá nhà cổ Bình Thủy, tham quan Cồn Sơn, thưởng thức trái cây tại vườn và tìm hiểu văn hóa cộng đồng tại các khu vực lân cận.",
    "highlights": "[\"Bến Ninh Kiều\",\"Chợ nổi Cái Răng\",\"Nhà cổ Bình Thủy\",\"Bảo tàng Cần Thơ\",\"Cồn Sơn\",\"Vườn cò Bằng Lăng\",\"Các vườn trái cây Phong Điền\",\"Chợ nổi Phong Điền\",\"Chùa Som Rong\",\"Chùa Dơi\",\"Chùa Khleang\",\"Các làng nghề và vườn sinh thái\"]",
    "cuisine": "[\"Bánh cống\",\"Lẩu mắm\",\"Vịt nấu chao\",\"Pizza hủ tiếu và hủ tiếu\",\"Bánh tét lá cẩm\",\"Bún nước lèo và bánh pía\",\"Trái cây miệt vườn\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường thuận lợi cho tham quan thành phố và các điểm ngoài trời. Chợ nổi hoạt động vào buổi sáng, vì vậy nên khởi hành sớm. Mùa trái cây tùy từng loại và từng nhà vườn.\n\n7.2. Phương tiện di chuyển\n\nĐến Cần Thơ: Có thể đi bằng máy bay, xe khách hoặc ô tô cá nhân tùy điểm xuất phát.\n\nDi chuyển trong thành phố: Taxi, xe công nghệ, xe máy và xe buýt ở các tuyến phù hợp. Tham quan chợ nổi, cồn và vườn ven sông cần sử dụng thuyền theo tuyến được tổ chức.\n\n7.3. Mạng và Internet\n\nKết nối di động và Wi-Fi tương đối phổ biến tại khu vực đô thị, khách sạn, nhà hàng và điểm du lịch chính. Tín hiệu có thể thay đổi khi di chuyển trên sông hoặc đến khu vực xa trung tâm.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ là Việt Nam đồng (VND). Nhiều cơ sở lưu trú và nhà hàng hỗ trợ thanh toán điện tử; nên chuẩn bị tiền mặt khi mua hàng ở chợ, vườn trái cây hoặc sử dụng dịch vụ thuyền nhỏ.\n\n7.5. Những món ăn và đặc sản nên thử\n\nDu khách nên thử bánh cống, lẩu mắm, vịt nấu chao, hủ tiếu, bánh tét lá cẩm và các món ăn Khmer. Bánh dân gian, bánh pía và trái cây theo mùa là những lựa chọn mua về làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nNên trải nghiệm chợ nổi vào sáng sớm, tham quan nhà cổ, nghe đờn ca tài tử, ghé vườn trái cây và tìm hiểu văn hóa Khmer tại các ngôi chùa. Lịch lễ hội và sự kiện thay đổi theo từng năm nên cần kiểm tra trước chuyến đi.",
    "lat": 10.0452,
    "lng": 105.7469,
    "image_url": "https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 4.199.824 người theo Nghị quyết 202/2025/QH15",
    "area": "Khoảng 6.360,83 km²",
    "license_plate": "65, 83, 95",
    "phone_code": "Có nhiều đầu số theo khu vực; tra cứu theo địa chỉ cụ thể",
    "postal_code": "90000",
    "banner_url": "https://images.unsplash.com/photo-1528127269322-539801943592?w=1600&q=85",
    "attractions": [
      {
        "name": "Bến Ninh Kiều",
        "address": "Bến Ninh Kiều, Thành phố Cần Thơ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Không gian ven sông Hậu nổi tiếng, thích hợp dạo bộ và ngắm cảnh thành phố."
      },
      {
        "name": "Chợ nổi Cái Răng",
        "address": "Chợ nổi Cái Răng, Thành phố Cần Thơ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=80",
        "desc": "Chợ nổi tiêu biểu của miền Tây, nên tham quan vào sáng sớm để quan sát hoạt động mua bán."
      },
      {
        "name": "Nhà cổ Bình Thủy",
        "address": "Nhà cổ Bình Thủy, Thành phố Cần Thơ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Công trình kiến trúc cổ có giá trị lịch sử và nghệ thuật, gắn với đời sống của một gia đình thương nhân xưa."
      },
      {
        "name": "Bảo tàng Cần Thơ",
        "address": "Bảo tàng Cần Thơ, Thành phố Cần Thơ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Nơi tìm hiểu lịch sử, văn hóa và đời sống của các cộng đồng cư dân trong vùng."
      },
      {
        "name": "Cồn Sơn",
        "address": "Cồn Sơn, Thành phố Cần Thơ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Điểm du lịch cộng đồng với vườn cây, trải nghiệm nông nghiệp và các hoạt động sinh thái."
      },
      {
        "name": "Vườn cò Bằng Lăng",
        "address": "Vườn cò Bằng Lăng, Thành phố Cần Thơ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=80",
        "desc": "Không gian sinh thái có nhiều loài chim, phù hợp tham quan theo mùa."
      },
      {
        "name": "Các vườn trái cây Phong Điền",
        "address": "Các vườn trái cây Phong Điền, Thành phố Cần Thơ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Khu vực miệt vườn nổi tiếng, có thể kết hợp thưởng thức trái cây và ẩm thực."
      },
      {
        "name": "Chợ nổi Phong Điền",
        "address": "Chợ nổi Phong Điền, Thành phố Cần Thơ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Không gian giao thương trên sông, mang sắc thái địa phương."
      },
      {
        "name": "Chùa Som Rong",
        "address": "Chùa Som Rong, Thành phố Cần Thơ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Ngôi chùa Khmer có kiến trúc đặc sắc, nổi bật với tượng Phật nằm."
      },
      {
        "name": "Chùa Dơi",
        "address": "Chùa Dơi, Thành phố Cần Thơ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=80",
        "desc": "Ngôi chùa Khmer gắn với quần thể cây cổ thụ và đàn dơi sinh sống."
      },
      {
        "name": "Chùa Khleang",
        "address": "Chùa Khleang, Thành phố Cần Thơ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Di tích kiến trúc Khmer có giá trị lịch sử và văn hóa."
      },
      {
        "name": "Các làng nghề và vườn sinh thái",
        "address": "Các làng nghề và vườn sinh thái, Thành phố Cần Thơ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Không gian tìm hiểu nghề truyền thống, sản xuất nông nghiệp và đời sống cư dân vùng sông nước."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Thành phố Cần Thơ từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Cần Thơ.\",\"likes\":279,\"shares\":82},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Cần Thơ\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Thành phố Cần Thơ.\",\"likes\":322,\"shares\":72}]",
    "region": "Nam",
    "sections": {
      "lead": "Cần Thơ nổi tiếng với văn hóa sông nước, chợ nổi, vườn cây ăn trái, ẩm thực phong phú và nhịp sống đô thị miền Tây. Sau sắp xếp, không gian du lịch còn mở rộng đến các vùng có văn hóa Khmer, làng nghề và cảnh quan ven biển.\n\nNhững trải nghiệm tiêu biểu gồm đi thuyền tham quan chợ nổi Cái Răng, dạo bến Ninh Kiều, khám phá nhà cổ Bình Thủy, tham quan Cồn Sơn, thưởng thức trái cây tại vườn và tìm hiểu văn hóa cộng đồng tại các khu vực lân cận.",
      "geography": {
        "location": "Thành phố Cần Thơ nằm ở trung tâm vùng Đồng bằng sông Cửu Long, bên bờ sông Hậu. Sau sắp xếp năm 2025, thành phố mở rộng không gian đô thị – nông thôn, bao gồm các khu vực sông nước, vùng sản xuất nông nghiệp và không gian văn hóa Khmer ven biển.",
        "terrain": "Địa hình chủ yếu là đồng bằng thấp, tương đối bằng phẳng, có mạng lưới sông ngòi, kênh rạch và vùng đất phù sa. Các khu vực ven sông, cù lao và vườn cây ăn trái tạo nên cảnh quan du lịch đặc trưng.",
        "rivers": "Sông Hậu là tuyến sông quan trọng, cùng các nhánh sông, kênh rạch tạo nên mạng lưới giao thông thủy dày đặc. Chợ nổi, bến thuyền và các vườn cây ven sông là những yếu tố đặc trưng của du lịch Cần Thơ.",
        "origin": "Tên gọi Cần Thơ mang ý nghĩa thiêng liêng về truyền thống văn hóa và lịch sử dựng nước của dân tộc."
      },
      "facts": {
        "population": "Khoảng 4.199.824 người theo Nghị quyết 202/2025/QH15",
        "area": "Khoảng 6.360,83 km²",
        "terrain": "Đồng bằng phù sa, sông ngòi và kênh rạch",
        "elevation": "Địa hình thấp, tương đối bằng phẳng",
        "licensePlate": "65, 83, 95",
        "phoneCode": "Có nhiều đầu số theo khu vực; tra cứu theo địa chỉ cụ thể",
        "postalCode": "90000"
      },
      "history": "Cần Thơ hình thành và phát triển gắn với quá trình khai phá vùng hạ lưu sông Mekong. Vị trí bên sông Hậu giúp nơi đây trở thành đầu mối giao thương, vận chuyển nông sản và giao lưu văn hóa quan trọng của miền Tây Nam Bộ.\n\nCác di tích như nhà cổ Bình Thủy, đình Bình Thủy, các công trình kiến trúc tôn giáo và di tích cách mạng phản ánh quá trình phát triển của vùng đất. Những khu vực thuộc Sóc Trăng và Hậu Giang trước đây bổ sung thêm các lớp di sản Khmer, lịch sử khẩn hoang và văn hóa nông nghiệp.",
      "culture": "Cần Thơ có cộng đồng Kinh, Khmer, Hoa và các nhóm cư dân khác cùng sinh sống. Văn hóa sông nước thể hiện qua chợ nổi, bến đò, nghề làm vườn, sinh hoạt trên ghe thuyền và các món ăn địa phương.\n\nVăn hóa Khmer thể hiện qua hệ thống chùa, lễ hội và nghệ thuật truyền thống. Đờn ca tài tử, hát bội, lễ hội đình làng và các hoạt động văn hóa cộng đồng là những trải nghiệm giúp du khách hiểu thêm về bản sắc vùng đất.",
      "weather": "Cần Thơ có khí hậu nhiệt đới gió mùa, nóng ẩm quanh năm, chia thành mùa mưa và mùa khô.\n\nMùa khô (khoảng tháng 12–4): Thuận lợi tham quan chợ nổi, vườn cây, di tích và các tuyến đường bộ.\n\nMùa mưa (khoảng tháng 5–11): Vườn cây xanh tốt, sông nước dồi dào; nên chuẩn bị áo mưa và kiểm tra thời tiết khi đi thuyền.\n\nSáng sớm: Là thời điểm phù hợp để tham quan chợ nổi Cái Răng và quan sát hoạt động mua bán trên sông.",
      "cuisine": [
        {
          "name": "Bánh cống",
          "desc": "Món bánh chiên giòn, thường có nhân tôm, thịt và đậu xanh, ăn kèm rau sống."
        },
        {
          "name": "Lẩu mắm",
          "desc": "Món ăn đặc trưng miền Tây với nước dùng từ mắm và nhiều loại rau, cá."
        },
        {
          "name": "Vịt nấu chao",
          "desc": "Món ăn đậm vị, thường dùng cùng khoai môn và rau."
        },
        {
          "name": "Pizza hủ tiếu và hủ tiếu",
          "desc": "Các món ăn sáng tạo từ sợi hủ tiếu và văn hóa ẩm thực địa phương."
        },
        {
          "name": "Bánh tét lá cẩm",
          "desc": "Đặc sản có màu tím tự nhiên, thường được chọn làm quà."
        },
        {
          "name": "Bún nước lèo và bánh pía",
          "desc": "Các món ăn, bánh truyền thống gắn với khu vực văn hóa Khmer và vùng lân cận."
        },
        {
          "name": "Trái cây miệt vườn",
          "desc": "Du khách có thể thưởng thức chôm chôm, nhãn, sầu riêng và nhiều loại trái cây theo mùa."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Ok Om Bok",
          "desc": "Lễ hội cúng trăng của đồng bào Khmer, thường có hoạt động văn hóa và đua ghe ngo tại khu vực tổ chức.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Chol Chnam Thmay",
          "desc": "Tết cổ truyền của người Khmer với các nghi thức tại chùa và hoạt động cộng đồng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Kỳ Yên đình Bình Thủy",
          "desc": "Sinh hoạt tín ngưỡng truyền thống, thể hiện đời sống văn hóa của cư dân địa phương.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Nghinh Ông",
          "desc": "Lễ hội của cư dân vùng biển, cầu mong bình an và mùa đánh bắt thuận lợi.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Các sự kiện văn hóa – du lịch",
          "desc": "Thành phố thường tổ chức hoạt động quảng bá du lịch, lễ hội bánh dân gian và sự kiện văn hóa theo từng năm.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường thuận lợi cho tham quan thành phố và các điểm ngoài trời. Chợ nổi hoạt động vào buổi sáng, vì vậy nên khởi hành sớm. Mùa trái cây tùy từng loại và từng nhà vườn.\n\n7.2. Phương tiện di chuyển\n\nĐến Cần Thơ: Có thể đi bằng máy bay, xe khách hoặc ô tô cá nhân tùy điểm xuất phát.\n\nDi chuyển trong thành phố: Taxi, xe công nghệ, xe máy và xe buýt ở các tuyến phù hợp. Tham quan chợ nổi, cồn và vườn ven sông cần sử dụng thuyền theo tuyến được tổ chức.\n\n7.3. Mạng và Internet\n\nKết nối di động và Wi-Fi tương đối phổ biến tại khu vực đô thị, khách sạn, nhà hàng và điểm du lịch chính. Tín hiệu có thể thay đổi khi di chuyển trên sông hoặc đến khu vực xa trung tâm.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ là Việt Nam đồng (VND). Nhiều cơ sở lưu trú và nhà hàng hỗ trợ thanh toán điện tử; nên chuẩn bị tiền mặt khi mua hàng ở chợ, vườn trái cây hoặc sử dụng dịch vụ thuyền nhỏ.\n\n7.5. Những món ăn và đặc sản nên thử\n\nDu khách nên thử bánh cống, lẩu mắm, vịt nấu chao, hủ tiếu, bánh tét lá cẩm và các món ăn Khmer. Bánh dân gian, bánh pía và trái cây theo mùa là những lựa chọn mua về làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nNên trải nghiệm chợ nổi vào sáng sớm, tham quan nhà cổ, nghe đờn ca tài tử, ghé vườn trái cây và tìm hiểu văn hóa Khmer tại các ngôi chùa. Lịch lễ hội và sự kiện thay đổi theo từng năm nên cần kiểm tra trước chuyến đi."
    },
    "tourism_types": "[{\"code\":\"RIV\",\"name\":\"Sông nước & Miệt vườn\",\"icon\":\"🚤\",\"priority\":1},{\"code\":\"URB\",\"name\":\"Đô thị & Giải trí\",\"icon\":\"🏙️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":2},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":2}]"
  },
  {
    "id": 34,
    "name": "Cà Mau",
    "location": "Cà Mau, Việt Nam",
    "category": "Sông nước Miền Tây",
    "description": "Cà Mau hấp dẫn bởi cảnh quan cực Nam Tổ quốc, rừng ngập mặn, rừng tràm, bãi bồi ven biển và văn hóa cư dân sông nước. Tỉnh có tiềm năng lớn về du lịch sinh thái, khám phá thiên nhiên, trải nghiệm nghề nuôi trồng thủy sản và thưởng thức hải sản.\n\nNhững điểm đến tiêu biểu gồm Đất Mũi, Vườn quốc gia Mũi Cà Mau, Vườn quốc gia U Minh Hạ, Hòn Đá Bạc, các sân chim và không gian văn hóa đờn ca tài tử. Khu vực Bạc Liêu trước đây bổ sung thêm các điểm đến kiến trúc, văn hóa và du lịch ven biển.\n\nCà Mau gắn với quá trình khai phá vùng đất cực Nam, nơi cư dân đến lập nghiệp, khai thác thủy sản và phát triển các hình thức sản xuất thích nghi với môi trường rừng – biển. Trong lịch sử hiện đại, vùng đất này có vai trò quan trọng trong phong trào cách mạng ở Nam Bộ.\n\nCác di tích lịch sử tại Cà Mau và Bạc Liêu trước đây phản ánh truyền thống đấu tranh, đời sống cư dân ven biển và quá trình hình thành các cộng đồng địa phương. Đất Mũi trở thành biểu tượng địa lý, gắn với dấu mốc cực Nam của đất nước.\n\nVăn hóa Cà Mau chịu ảnh hưởng của cộng đồng Kinh, Khmer và Hoa, thể hiện qua kiến trúc, tín ngưỡng, ẩm thực và lễ hội. Đời sống cư dân gắn với rừng, biển, nghề đánh bắt, nuôi tôm, làm muối và các hoạt động trao đổi trên sông.\n\nĐờn ca tài tử Nam Bộ là loại hình nghệ thuật tiêu biểu. Các lễ hội Nghinh Ông, lễ hội của đồng bào Khmer và hoạt động văn hóa tại đình, chùa góp phần tạo nên bản sắc đa dạng của địa phương.",
    "overview": "Cà Mau hấp dẫn bởi cảnh quan cực Nam Tổ quốc, rừng ngập mặn, rừng tràm, bãi bồi ven biển và văn hóa cư dân sông nước. Tỉnh có tiềm năng lớn về du lịch sinh thái, khám phá thiên nhiên, trải nghiệm nghề nuôi trồng thủy sản và thưởng thức hải sản.\n\nNhững điểm đến tiêu biểu gồm Đất Mũi, Vườn quốc gia Mũi Cà Mau, Vườn quốc gia U Minh Hạ, Hòn Đá Bạc, các sân chim và không gian văn hóa đờn ca tài tử. Khu vực Bạc Liêu trước đây bổ sung thêm các điểm đến kiến trúc, văn hóa và du lịch ven biển.",
    "highlights": "[\"Mũi Cà Mau\",\"Vườn quốc gia Mũi Cà Mau\",\"Khu du lịch Khai Long\",\"Các tuyến xuyên rừng\",\"Vườn quốc gia U Minh Hạ\",\"Sân chim và khu sinh thái\",\"Các vuông tôm sinh thái\",\"Hòn Đá Bạc\",\"Nhà Công tử Bạc Liêu\",\"Cánh đồng điện gió Bạc Liêu\",\"Khu lưu niệm nghệ thuật Đờn ca tài tử Nam Bộ và nhạc sĩ Cao Văn Lầu\"]",
    "cuisine": "[\"Cua Cà Mau\",\"Tôm sú và tôm sinh thái\",\"Ba khía Rạch Gốc\",\"Lẩu mắm U Minh\",\"Cá thòi lòi nướng\",\"Bánh tằm Ngan Dừa\",\"Bánh củ cải và các món ăn Khmer\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường thuận lợi cho hành trình đến Đất Mũi và tham quan các điểm ngoài trời. Mùa mưa thích hợp tìm hiểu hệ sinh thái rừng nhưng cần kiểm tra tình trạng đường, mưa và thủy triều.\n\n7.2. Phương tiện di chuyển\n\nĐến Cà Mau: Có thể đi xe khách, ô tô cá nhân hoặc máy bay theo lịch khai thác phù hợp.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô và thuyền du lịch. Một số điểm sinh thái cần kết hợp đường bộ với đường thủy; nên đặt dịch vụ có tổ chức và tuân thủ hướng dẫn an toàn.\n\n7.3. Mạng và Internet\n\nKết nối di động tương đối thuận lợi tại khu vực đô thị và tuyến giao thông chính. Ở rừng ngập mặn, rừng tràm và vùng ven biển xa trung tâm, tín hiệu có thể không ổn định.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ là Việt Nam đồng (VND). Nên chuẩn bị tiền mặt khi tham quan điểm sinh thái, chợ địa phương và sử dụng dịch vụ thuyền; các cơ sở lưu trú và nhà hàng lớn có thể hỗ trợ thanh toán điện tử.\n\n7.5. Những món ăn và đặc sản nên thử\n\nDu khách nên thử cua Cà Mau, tôm, ba khía Rạch Gốc, lẩu mắm U Minh, cá thòi lòi nướng và bánh tằm Ngan Dừa. Các sản phẩm thủy sản chế biến và đặc sản địa phương là lựa chọn quà tặng phổ biến.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nCó thể kết hợp tham quan Đất Mũi, đi thuyền xuyên rừng, tìm hiểu mô hình nuôi tôm sinh thái, thưởng thức đờn ca tài tử và khám phá văn hóa Khmer. Cần tuân thủ quy định bảo tồn tại vườn quốc gia và khu sinh thái.",
    "lat": 9.1769,
    "lng": 105.15,
    "image_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 2.606.672 người theo Nghị quyết 202/2025/QH15",
    "area": "Khoảng 7.942,39 km²",
    "license_plate": "69, 94",
    "phone_code": "Có nhiều đầu số theo khu vực; tra cứu theo địa chỉ cụ thể",
    "postal_code": "97000",
    "banner_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85",
    "attractions": [
      {
        "name": "Mũi Cà Mau",
        "address": "Mũi Cà Mau, Tỉnh Cà Mau",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Điểm đến biểu tượng ở cực Nam đất liền Việt Nam, có cột mốc tọa độ, công trình biểu trưng và cảnh quan bãi bồi."
      },
      {
        "name": "Vườn quốc gia Mũi Cà Mau",
        "address": "Vườn quốc gia Mũi Cà Mau, Tỉnh Cà Mau",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Khu dự trữ sinh quyển với hệ sinh thái rừng ngập mặn, bãi bồi và đa dạng sinh học."
      },
      {
        "name": "Khu du lịch Khai Long",
        "address": "Khu du lịch Khai Long, Tỉnh Cà Mau",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Khu vực ven biển có bãi bồi, rừng và không gian tham quan sinh thái."
      },
      {
        "name": "Các tuyến xuyên rừng",
        "address": "Các tuyến xuyên rừng, Tỉnh Cà Mau",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Trải nghiệm đi thuyền qua hệ thống sông rạch, tìm hiểu hệ sinh thái và đời sống cư dân."
      },
      {
        "name": "Vườn quốc gia U Minh Hạ",
        "address": "Vườn quốc gia U Minh Hạ, Tỉnh Cà Mau",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Khu bảo tồn rừng tràm và hệ sinh thái đất ngập nước, phù hợp tìm hiểu thiên nhiên."
      },
      {
        "name": "Sân chim và khu sinh thái",
        "address": "Sân chim và khu sinh thái, Tỉnh Cà Mau",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Các khu vực có nhiều loài chim nước, thích hợp quan sát thiên nhiên theo mùa."
      },
      {
        "name": "Các vuông tôm sinh thái",
        "address": "Các vuông tôm sinh thái, Tỉnh Cà Mau",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Không gian tìm hiểu mô hình nuôi tôm kết hợp bảo tồn rừng ngập mặn."
      },
      {
        "name": "Hòn Đá Bạc",
        "address": "Hòn Đá Bạc, Tỉnh Cà Mau",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Cụm đảo ven bờ có cảnh quan đá tự nhiên, rừng và các điểm tham quan lịch sử."
      },
      {
        "name": "Nhà Công tử Bạc Liêu",
        "address": "Nhà Công tử Bạc Liêu, Tỉnh Cà Mau",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Công trình kiến trúc nổi tiếng, gắn với câu chuyện về một nhân vật giàu có trong lịch sử Nam Bộ."
      },
      {
        "name": "Cánh đồng điện gió Bạc Liêu",
        "address": "Cánh đồng điện gió Bạc Liêu, Tỉnh Cà Mau",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Công trình điện gió ven biển tạo nên cảnh quan đặc trưng."
      },
      {
        "name": "Khu lưu niệm nghệ thuật Đờn ca tài tử Nam Bộ và nhạc sĩ Cao Văn Lầu",
        "address": "Khu lưu niệm nghệ thuật Đờn ca tài tử Nam Bộ và nhạc sĩ Cao Văn Lầu, Tỉnh Cà Mau",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Không gian tìm hiểu nghệ thuật âm nhạc truyền thống và tác giả bài Dạ cổ hoài lang."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Cà Mau từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Cà Mau.\",\"likes\":343,\"shares\":43},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Cà Mau\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Cà Mau.\",\"likes\":316,\"shares\":47}]",
    "region": "Nam",
    "sections": {
      "lead": "Cà Mau hấp dẫn bởi cảnh quan cực Nam Tổ quốc, rừng ngập mặn, rừng tràm, bãi bồi ven biển và văn hóa cư dân sông nước. Tỉnh có tiềm năng lớn về du lịch sinh thái, khám phá thiên nhiên, trải nghiệm nghề nuôi trồng thủy sản và thưởng thức hải sản.\n\nNhững điểm đến tiêu biểu gồm Đất Mũi, Vườn quốc gia Mũi Cà Mau, Vườn quốc gia U Minh Hạ, Hòn Đá Bạc, các sân chim và không gian văn hóa đờn ca tài tử. Khu vực Bạc Liêu trước đây bổ sung thêm các điểm đến kiến trúc, văn hóa và du lịch ven biển.",
      "geography": {
        "location": "Cà Mau nằm ở cực nam Việt Nam, thuộc vùng Đồng bằng sông Cửu Long, có ba mặt giáp biển và hệ thống cửa sông, rừng ngập mặn rộng lớn. Sau sắp xếp năm 2025, tỉnh bao gồm cả khu vực Bạc Liêu trước đây, tạo nên không gian du lịch kết hợp biển, rừng, văn hóa và đô thị.",
        "terrain": "Địa hình chủ yếu là đồng bằng thấp, bãi bồi ven biển, rừng ngập mặn, rừng tràm và hệ thống đầm, vuông nuôi thủy sản. Vùng đất Mũi là khu vực bồi tụ tự nhiên, có hệ sinh thái đặc trưng của vùng cửa biển.",
        "rivers": "Cà Mau có mạng lưới sông, rạch và kênh đào dày đặc, tiêu biểu là các tuyến sông Gành Hào, Ông Đốc và nhiều cửa sông đổ ra biển. Hệ thống sông rạch gắn với giao thông thủy, nuôi trồng thủy sản và du lịch sinh thái.",
        "origin": "Tên gọi Cà Mau mang ý nghĩa thiêng liêng về truyền thống văn hóa và lịch sử dựng nước của dân tộc."
      },
      "facts": {
        "population": "Khoảng 2.606.672 người theo Nghị quyết 202/2025/QH15",
        "area": "Khoảng 7.942,39 km²",
        "terrain": "Đồng bằng thấp, rừng ngập mặn, rừng tràm và bãi bồi ven biển",
        "elevation": "Địa hình thấp, nhiều khu vực chịu ảnh hưởng thủy triều",
        "licensePlate": "69, 94",
        "phoneCode": "Có nhiều đầu số theo khu vực; tra cứu theo địa chỉ cụ thể",
        "postalCode": "97000"
      },
      "history": "Cà Mau gắn với quá trình khai phá vùng đất cực Nam, nơi cư dân đến lập nghiệp, khai thác thủy sản và phát triển các hình thức sản xuất thích nghi với môi trường rừng – biển. Trong lịch sử hiện đại, vùng đất này có vai trò quan trọng trong phong trào cách mạng ở Nam Bộ.\n\nCác di tích lịch sử tại Cà Mau và Bạc Liêu trước đây phản ánh truyền thống đấu tranh, đời sống cư dân ven biển và quá trình hình thành các cộng đồng địa phương. Đất Mũi trở thành biểu tượng địa lý, gắn với dấu mốc cực Nam của đất nước.",
      "culture": "Văn hóa Cà Mau chịu ảnh hưởng của cộng đồng Kinh, Khmer và Hoa, thể hiện qua kiến trúc, tín ngưỡng, ẩm thực và lễ hội. Đời sống cư dân gắn với rừng, biển, nghề đánh bắt, nuôi tôm, làm muối và các hoạt động trao đổi trên sông.\n\nĐờn ca tài tử Nam Bộ là loại hình nghệ thuật tiêu biểu. Các lễ hội Nghinh Ông, lễ hội của đồng bào Khmer và hoạt động văn hóa tại đình, chùa góp phần tạo nên bản sắc đa dạng của địa phương.",
      "weather": "Cà Mau có khí hậu nhiệt đới gió mùa, nóng ẩm quanh năm, chịu ảnh hưởng của gió mùa và điều kiện ven biển.\n\nMùa khô (khoảng tháng 12–4): Thường thuận lợi cho hành trình đến Đất Mũi, tham quan rừng và các điểm ngoài trời.\n\nMùa mưa (khoảng tháng 5–11): Rừng tràm và rừng ngập mặn xanh tốt; cần theo dõi mưa, triều cường và điều kiện đường thủy.\n\nMùa gió mạnh hoặc thời tiết biển bất lợi: Nên kiểm tra thông báo của địa phương trước khi tham gia các hoạt động đi tàu, tham quan đảo hoặc bãi bồi.",
      "cuisine": [
        {
          "name": "Cua Cà Mau",
          "desc": "Đặc sản nổi tiếng với thịt chắc, thường được chế biến hấp, rang me hoặc nấu lẩu."
        },
        {
          "name": "Tôm sú và tôm sinh thái",
          "desc": "Sản vật quan trọng của vùng nuôi tôm, có thể thưởng thức tại các nhà hàng địa phương."
        },
        {
          "name": "Ba khía Rạch Gốc",
          "desc": "Đặc sản vùng ven biển, thường được muối hoặc chế biến thành nhiều món ăn."
        },
        {
          "name": "Lẩu mắm U Minh",
          "desc": "Món ăn đậm chất miền Tây, kết hợp nhiều loại cá và rau đồng."
        },
        {
          "name": "Cá thòi lòi nướng",
          "desc": "Món ăn gắn với hệ sinh thái rừng ngập mặn."
        },
        {
          "name": "Bánh tằm Ngan Dừa",
          "desc": "Món ăn đặc trưng khu vực Bạc Liêu trước đây, thường dùng cùng nước cốt dừa và nước sốt."
        },
        {
          "name": "Bánh củ cải và các món ăn Khmer",
          "desc": "Phản ánh sự giao thoa ẩm thực của các cộng đồng cư dân trong tỉnh."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Nghinh Ông",
          "desc": "Lễ hội tín ngưỡng của cư dân ven biển, cầu mong bình an và mùa biển thuận lợi.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Ok Om Bok",
          "desc": "Lễ cúng trăng truyền thống của đồng bào Khmer.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Chol Chnam Thmay",
          "desc": "Tết cổ truyền của người Khmer với các nghi thức và hoạt động cộng đồng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Dạ cổ hoài lang và sự kiện văn hóa Bạc Liêu",
          "desc": "Các hoạt động tôn vinh giá trị đờn ca tài tử và di sản âm nhạc gắn với vùng đất Bạc Liêu.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Các lễ hội đình, chùa và lễ hội biển",
          "desc": "Sinh hoạt tín ngưỡng tại địa phương, thể hiện sự gắn bó giữa cư dân với biển và môi trường tự nhiên.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa khô thường thuận lợi cho hành trình đến Đất Mũi và tham quan các điểm ngoài trời. Mùa mưa thích hợp tìm hiểu hệ sinh thái rừng nhưng cần kiểm tra tình trạng đường, mưa và thủy triều.\n\n7.2. Phương tiện di chuyển\n\nĐến Cà Mau: Có thể đi xe khách, ô tô cá nhân hoặc máy bay theo lịch khai thác phù hợp.\n\nDi chuyển trong tỉnh: Xe máy, taxi, ô tô và thuyền du lịch. Một số điểm sinh thái cần kết hợp đường bộ với đường thủy; nên đặt dịch vụ có tổ chức và tuân thủ hướng dẫn an toàn.\n\n7.3. Mạng và Internet\n\nKết nối di động tương đối thuận lợi tại khu vực đô thị và tuyến giao thông chính. Ở rừng ngập mặn, rừng tràm và vùng ven biển xa trung tâm, tín hiệu có thể không ổn định.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ là Việt Nam đồng (VND). Nên chuẩn bị tiền mặt khi tham quan điểm sinh thái, chợ địa phương và sử dụng dịch vụ thuyền; các cơ sở lưu trú và nhà hàng lớn có thể hỗ trợ thanh toán điện tử.\n\n7.5. Những món ăn và đặc sản nên thử\n\nDu khách nên thử cua Cà Mau, tôm, ba khía Rạch Gốc, lẩu mắm U Minh, cá thòi lòi nướng và bánh tằm Ngan Dừa. Các sản phẩm thủy sản chế biến và đặc sản địa phương là lựa chọn quà tặng phổ biến.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nCó thể kết hợp tham quan Đất Mũi, đi thuyền xuyên rừng, tìm hiểu mô hình nuôi tôm sinh thái, thưởng thức đờn ca tài tử và khám phá văn hóa Khmer. Cần tuân thủ quy định bảo tồn tại vườn quốc gia và khu sinh thái."
    },
    "tourism_types": "[{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"SEA\",\"name\":\"Biển & Hải đảo\",\"icon\":\"🏖️\",\"priority\":2},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":2},{\"code\":\"RIV\",\"name\":\"Sông nước & Miệt vườn\",\"icon\":\"🚤\",\"priority\":2}]"
  }
],
};
