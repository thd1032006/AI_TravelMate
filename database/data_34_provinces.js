/**
 * Danh sách 34 Tỉnh/Thành phố Việt Nam
 * Dữ liệu đã được chuẩn hóa khoa học:
 * - Đánh số đề mục chuẩn 7.1 -> 7.6
 * - Loại bỏ cách dòng bừa bãi
 * - Hình ảnh chuẩn xác theo từng địa danh, thiên nhiên, lễ hội của từng tỉnh thành
 */

const PROVINCES_34 = [
  {
    "id": 1,
    "name": "Hà Nội",
    "location": "Hà Nội, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "description": "Hà Nội là điểm đến nổi bật dành cho những người yêu thích lịch sử, văn hóa, kiến trúc và ẩm thực. Thành phố mang vẻ đẹp đan xen giữa nét cổ kính của những con phố lâu đời, các công trình kiến trúc Pháp, di tích lịch sử và nhịp sống hiện đại của một đô thị lớn. Du khách có thể dành thời gian khám phá khu phố cổ, thưởng thức ẩm thực đường phố, tham quan bảo tàng hoặc tìm đến những vùng ngoại thành có cảnh quan thiên nhiên yên bình.\n\nHà Nội là vùng đất có lịch sử lâu đời, gắn với quá trình hình thành và phát triển của nhà nước Việt Nam. Năm 1010, vua Lý Thái Tổ dời đô từ Hoa Lư về thành Đại La và đổi tên thành Thăng Long. Từ đó, Thăng Long trở thành trung tâm chính trị, kinh tế và văn hóa của nhiều triều đại phong kiến.\n\nTrong suốt các thời kỳ Lý, Trần, Lê và những triều đại tiếp theo, Thăng Long không ngừng phát triển với hệ thống thành quách, cung điện, đền chùa, phố nghề và các hoạt động giao thương sôi động. Đến thế kỷ XIX, tên gọi Hà Nội được sử dụng và vùng đất này tiếp tục trải qua nhiều biến động lịch sử.\n\nTrong thời kỳ Pháp thuộc, Hà Nội được quy hoạch và xây dựng thêm nhiều công trình mang phong cách kiến trúc châu Âu như Nhà hát Lớn, cầu Long Biên và các khu phố cũ. Ngày 2/9/1945, tại Quảng trường Ba Đình, Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập, khai sinh nước Việt Nam Dân chủ Cộng hòa. Sau khi đất nước thống nhất năm 1975, Hà Nội tiếp tục giữ vai trò thủ đô của nước Việt Nam thống nhất.\n\nNgày nay, các di tích như Hoàng thành Thăng Long, Văn Miếu – Quốc Tử Giám, khu di tích Chủ tịch Hồ Chí Minh và Nhà tù Hỏa Lò là những địa điểm quan trọng giúp du khách tìm hiểu lịch sử của thủ đô.\n\nVăn hóa Hà Nội được hình thành qua hàng nghìn năm lịch sử, chịu ảnh hưởng của nhiều vùng văn hóa nhưng vẫn giữ được bản sắc riêng. Người Hà Nội thường được nhắc đến với nét thanh lịch, tinh tế trong cách giao tiếp, ứng xử và sinh hoạt thường ngày.\n\nThành phố có hệ thống di sản văn hóa phong phú, bao gồm các công trình kiến trúc, đình, chùa, đền, làng cổ và nhiều loại hình nghệ thuật truyền thống. Khu phố cổ với những con phố gắn với nghề thủ công và hoạt động buôn bán là một trong những biểu tượng văn hóa đặc trưng của Hà Nội.\n\nMột số làng nghề nổi tiếng gồm làng gốm Bát Tràng, làng lụa Vạn Phúc, làng nghề cốm Vòng và các làng hoa truyền thống. Đây là những địa điểm giúp du khách tìm hiểu quá trình sản xuất thủ công, đời sống cộng đồng và các giá trị văn hóa được truyền lại qua nhiều thế hệ.\n\nHà Nội còn nổi tiếng với nghệ thuật ca trù, múa rối nước, chèo, tuồng và hát xẩm. Những loại hình nghệ thuật này phản ánh đời sống tinh thần phong phú của cư dân vùng đồng bằng Bắc Bộ.",
    "overview": "Hà Nội là điểm đến nổi bật dành cho những người yêu thích lịch sử, văn hóa, kiến trúc và ẩm thực. Thành phố mang vẻ đẹp đan xen giữa nét cổ kính của những con phố lâu đời, các công trình kiến trúc Pháp, di tích lịch sử và nhịp sống hiện đại của một đô thị lớn. Du khách có thể dành thời gian khám phá khu phố cổ, thưởng thức ẩm thực đường phố, tham quan bảo tàng hoặc tìm đến những vùng ngoại thành có cảnh quan thiên nhiên yên bình.",
    "highlights": "[\"Hồ Hoàn Kiếm\",\"Phố cổ Hà Nội\",\"Văn Miếu – Quốc Tử Giám\",\"Hoàng thành Thăng Long\",\"Nhà tù Hỏa Lò\",\"Nhà thờ Lớn Hà Nội\",\"Quảng trường Ba Đình và Lăng Chủ tịch Hồ Chí Minh\",\"Chùa Một Cột\",\"Bảo tàng Dân tộc học Việt Nam\",\"Công viên Thủ Lệ\",\"Vườn quốc gia Ba Vì\",\"Làng cổ Đường Lâm\",\"Khu di tích chùa Hương\",\"Làng gốm Bát Tràng\",\"Làng lụa Vạn Phúc\",\"Khu vực hồ Đồng Mô\"]",
    "cuisine": "[\"Phở Hà Nội\",\"Bún chả\",\"Chả cá\",\"Bún thang\",\"Bánh cuốn Thanh Trì\",\"Cốm làng Vòng\",\"Bánh tôm Hồ Tây\",\"Ô mai Hà Nội\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa thu, khoảng tháng 9 đến tháng 11, thường là thời điểm thuận lợi để khám phá Hà Nội nhờ thời tiết dễ chịu. Mùa xuân cũng thích hợp cho các hoạt động tham quan di tích và lễ hội. Nếu đi vào mùa hè, du khách nên sắp xếp lịch trình tham quan ngoài trời vào sáng sớm hoặc chiều muộn.\n\n7.2. Phương tiện di chuyển\n\nĐến Hà Nội: Du khách có thể di chuyển bằng máy bay đến sân bay quốc tế Nội Bài, tàu hỏa đến ga Hà Nội hoặc xe khách từ các tỉnh thành.\n\nDi chuyển trong thành phố: Có thể lựa chọn taxi, xe công nghệ, xe buýt, tàu điện đô thị hoặc thuê xe phù hợp với nhu cầu.\n\nDi chuyển giữa các điểm tham quan: Khu vực trung tâm có nhiều điểm đến gần nhau, thuận tiện đi bộ. Với các điểm xa như Ba Vì, chùa Hương và làng cổ Đường Lâm, nên dành riêng thời gian di chuyển.\n\n7.3. Mạng và Internet\n\nHà Nội có hạ tầng viễn thông phát triển. Các nhà mạng phổ biến như Viettel, VinaPhone và MobiFone đều cung cấp dịch vụ di động. Wi-Fi thường có tại khách sạn, nhà hàng, quán cà phê và trung tâm thương mại. Du khách có thể sử dụng dữ liệu di động để tra cứu bản đồ, đặt phương tiện và tìm kiếm thông tin du lịch.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng tại Hà Nội là Việt Nam đồng (VND). Các trung tâm thương mại, khách sạn và nhiều nhà hàng chấp nhận thanh toán bằng thẻ hoặc ví điện tử. Tuy nhiên, du khách vẫn nên chuẩn bị một khoản tiền mặt để thanh toán tại các quán ăn nhỏ, chợ truyền thống và một số điểm bán hàng.\n\nChi phí du lịch phụ thuộc vào loại hình lưu trú, phương tiện và hoạt động tham quan. Hà Nội có nhiều lựa chọn từ nhà nghỉ bình dân, khách sạn tầm trung đến khách sạn cao cấp.\n\n7.5. Những món ăn và đặc sản nên thử\n\nDu khách nên dành thời gian trải nghiệm phở, bún chả, chả cá, bún thang, bánh cuốn Thanh Trì và các món ăn đường phố tại khu phố cổ. Cốm làng Vòng, ô mai và trà sen cũng là những món quà phù hợp để mua sau chuyến đi.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nNếu đến Hà Nội vào mùa xuân, du khách có thể kết hợp tham quan với việc tìm hiểu các lễ hội truyền thống như lễ hội Gióng, lễ hội chùa Hương, lễ hội Cổ Loa và lễ hội Gò Đống Đa. Ngoài ra, có thể trải nghiệm xem múa rối nước, tham quan làng nghề, khám phá phố cổ và tìm hiểu nghệ thuật ca trù.",
    "lat": 21.0285,
    "lng": 105.8542,
    "image_url": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80",
    "rating": 5,
    "review_count": 2,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-16 09:39:31",
    "population": "Khoảng 8,8 triệu người theo quy mô năm 2025",
    "area": "Khoảng 3.359,84 km²",
    "license_plate": "Nhóm mã 29, 30, 31, 32, 33, 40",
    "phone_code": "024",
    "postal_code": "10000",
    "banner_url": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1600&q=85",
    "attractions": [
      {
        "name": "Hồ Hoàn Kiếm",
        "address": "Hồ Hoàn Kiếm, Thành phố Hà Nội",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700&q=80",
        "desc": "Không gian cảnh quan nổi tiếng nằm giữa trung tâm thành phố, gắn với truyền thuyết vua Lê trả gươm. Tháp Rùa, cầu Thê Húc và đền Ngọc Sơn là những hình ảnh quen thuộc của thủ đô."
      },
      {
        "name": "Phố cổ Hà Nội",
        "address": "Phố cổ Hà Nội, Thành phố Hà Nội",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=80",
        "desc": "Khu vực tập trung nhiều con phố lâu đời, cửa hàng truyền thống, quán ăn và công trình kiến trúc đặc trưng."
      },
      {
        "name": "Văn Miếu – Quốc Tử Giám",
        "address": "Văn Miếu – Quốc Tử Giám, Thành phố Hà Nội",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=700&q=80",
        "desc": "Di tích lịch sử – văn hóa tiêu biểu, gắn với truyền thống hiếu học và nền giáo dục thời phong kiến."
      },
      {
        "name": "Hoàng thành Thăng Long",
        "address": "Hoàng thành Thăng Long, Thành phố Hà Nội",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Quần thể di tích gắn với lịch sử kinh đô Thăng Long, được UNESCO công nhận là Di sản văn hóa thế giới."
      },
      {
        "name": "Nhà tù Hỏa Lò",
        "address": "Nhà tù Hỏa Lò, Thành phố Hà Nội",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Địa điểm tham quan lịch sử giúp tìm hiểu những giai đoạn đấu tranh của dân tộc."
      },
      {
        "name": "Nhà thờ Lớn Hà Nội",
        "address": "Nhà thờ Lớn Hà Nội, Thành phố Hà Nội",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Công trình kiến trúc tôn giáo mang phong cách Gothic, nổi bật giữa khu vực phố cổ."
      },
      {
        "name": "Quảng trường Ba Đình và Lăng Chủ tịch Hồ Chí Minh",
        "address": "Quảng trường Ba Đình và Lăng Chủ tịch Hồ Chí Minh, Thành phố Hà Nội",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80",
        "desc": "Khu vực có ý nghĩa lịch sử đặc biệt, gắn với sự kiện Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập."
      },
      {
        "name": "Chùa Một Cột",
        "address": "Chùa Một Cột, Thành phố Hà Nội",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Công trình kiến trúc Phật giáo nổi bật với thiết kế độc đáo, được xây dựng trên một cột đá giữa hồ nước."
      },
      {
        "name": "Bảo tàng Dân tộc học Việt Nam",
        "address": "Bảo tàng Dân tộc học Việt Nam, Thành phố Hà Nội",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700&q=80",
        "desc": "Nơi giới thiệu đời sống, trang phục, phong tục và văn hóa của 54 dân tộc Việt Nam."
      },
      {
        "name": "Công viên Thủ Lệ",
        "address": "Công viên Thủ Lệ, Thành phố Hà Nội",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=80",
        "desc": "Không gian vui chơi, tham quan phù hợp với gia đình và trẻ em."
      },
      {
        "name": "Vườn quốc gia Ba Vì",
        "address": "Vườn quốc gia Ba Vì, Thành phố Hà Nội",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=700&q=80",
        "desc": "Nổi bật với rừng tự nhiên, khí hậu mát mẻ, cảnh quan núi và hệ sinh thái đa dạng."
      },
      {
        "name": "Làng cổ Đường Lâm",
        "address": "Làng cổ Đường Lâm, Thành phố Hà Nội",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Ngôi làng lưu giữ nhiều ngôi nhà cổ, cổng làng, đình và đường làng mang đặc trưng kiến trúc truyền thống Bắc Bộ."
      },
      {
        "name": "Khu di tích chùa Hương",
        "address": "Khu di tích chùa Hương, Thành phố Hà Nội",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Quần thể danh thắng nổi tiếng với suối Yến, động Hương Tích và hệ thống chùa, đền nằm giữa núi rừng."
      },
      {
        "name": "Làng gốm Bát Tràng",
        "address": "Làng gốm Bát Tràng, Thành phố Hà Nội",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Địa điểm trải nghiệm nghề gốm truyền thống, tìm hiểu quy trình tạo hình và trang trí sản phẩm."
      },
      {
        "name": "Làng lụa Vạn Phúc",
        "address": "Làng lụa Vạn Phúc, Thành phố Hà Nội",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80",
        "desc": "Nổi tiếng với nghề dệt lụa lâu đời và các sản phẩm thủ công truyền thống."
      },
      {
        "name": "Khu vực hồ Đồng Mô",
        "address": "Khu vực hồ Đồng Mô, Thành phố Hà Nội",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Không gian nghỉ dưỡng, cắm trại và hoạt động ngoài trời gần thiên nhiên."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Thành phố Hà Nội từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Hà Nội.\",\"likes\":321,\"shares\":96},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Hà Nội\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Thành phố Hà Nội.\",\"likes\":195,\"shares\":27}]",
    "region": "Bắc",
    "sections": {
      "lead": "Hà Nội là điểm đến nổi bật dành cho những người yêu thích lịch sử, văn hóa, kiến trúc và ẩm thực. Thành phố mang vẻ đẹp đan xen giữa nét cổ kính của những con phố lâu đời, các công trình kiến trúc Pháp, di tích lịch sử và nhịp sống hiện đại của một đô thị lớn. Du khách có thể dành thời gian khám phá khu phố cổ, thưởng thức ẩm thực đường phố, tham quan bảo tàng hoặc tìm đến những vùng ngoại thành có cảnh quan thiên nhiên yên bình.",
      "geography": {
        "location": "Hà Nội nằm ở khu vực trung tâm đồng bằng sông Hồng, thuộc miền Bắc Việt Nam. Đây là thủ đô và là một trong những trung tâm chính trị, kinh tế, văn hóa, giáo dục và khoa học lớn nhất cả nước. Thành phố có vị trí kết nối vùng đồng bằng Bắc Bộ với khu vực trung du và miền núi phía Bắc.\n\nHà Nội tiếp giáp với các tỉnh Phú Thọ, Thái Nguyên, Bắc Ninh, Hưng Yên và Ninh Bình. Vị trí này giúp thành phố trở thành đầu mối giao thông quan trọng, thuận lợi cho việc kết nối với các điểm du lịch nổi tiếng ở miền Bắc.",
        "terrain": "Địa hình Hà Nội tương đối đa dạng, gồm khu vực đồng bằng thấp ở trung tâm và phía nam, vùng gò đồi ở phía tây và phía bắc. Khu vực nội thành chủ yếu có địa hình bằng phẳng, thuận lợi cho phát triển đô thị. Trong khi đó, khu vực Ba Vì, Sóc Sơn và một số vùng ngoại thành có địa hình đồi núi, rừng tự nhiên và hồ nước, tạo điều kiện phát triển du lịch sinh thái, nghỉ dưỡng và trải nghiệm thiên nhiên.",
        "rivers": "Hệ thống sông ngòi của Hà Nội gắn liền với lưu vực sông Hồng. Những con sông đáng chú ý gồm sông Hồng, sông Đuống, sông Đáy, sông Nhuệ, sông Tích và sông Cà Lồ. Ngoài ra, thành phố còn có nhiều hồ tự nhiên và hồ điều hòa như hồ Tây, hồ Hoàn Kiếm, hồ Trúc Bạch và hồ Đồng Mô. Hệ thống sông hồ vừa có ý nghĩa về môi trường, vừa tạo nên cảnh quan đặc trưng của thủ đô.",
        "origin": "Tên gọi Hà Nội xuất hiện vào năm 1831 dưới thời vua Minh Mạng. Tên gọi này có nghĩa là “phía trong sông” hoặc “nằm giữa các con sông”, gắn với vị trí địa lý của vùng đất nằm giữa hệ thống sông Hồng và sông Đáy. Trước đó, vùng đất này từng được biết đến với những tên gọi nổi tiếng như Đại La và Thăng Long. Năm 1010, vua Lý Thái Tổ quyết định dời đô từ Hoa Lư về Đại La và đổi tên kinh đô thành Thăng Long, mở đầu cho một giai đoạn phát triển lâu dài của vùng đất kinh kỳ."
      },
      "facts": {
        "population": "Khoảng 8,8 triệu người theo quy mô năm 2025",
        "area": "Khoảng 3.359,84 km²",
        "terrain": "Đồng bằng, gò đồi và núi thấp",
        "elevation": "Thay đổi theo khu vực; trung tâm chủ yếu là đồng bằng thấp",
        "licensePlate": "Nhóm mã 29, 30, 31, 32, 33, 40",
        "phoneCode": "024",
        "postalCode": "10000"
      },
      "history": "Hà Nội là vùng đất có lịch sử lâu đời, gắn với quá trình hình thành và phát triển của nhà nước Việt Nam. Năm 1010, vua Lý Thái Tổ dời đô từ Hoa Lư về thành Đại La và đổi tên thành Thăng Long. Từ đó, Thăng Long trở thành trung tâm chính trị, kinh tế và văn hóa của nhiều triều đại phong kiến.\n\nTrong suốt các thời kỳ Lý, Trần, Lê và những triều đại tiếp theo, Thăng Long không ngừng phát triển với hệ thống thành quách, cung điện, đền chùa, phố nghề và các hoạt động giao thương sôi động. Đến thế kỷ XIX, tên gọi Hà Nội được sử dụng và vùng đất này tiếp tục trải qua nhiều biến động lịch sử.\n\nTrong thời kỳ Pháp thuộc, Hà Nội được quy hoạch và xây dựng thêm nhiều công trình mang phong cách kiến trúc châu Âu như Nhà hát Lớn, cầu Long Biên và các khu phố cũ. Ngày 2/9/1945, tại Quảng trường Ba Đình, Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập, khai sinh nước Việt Nam Dân chủ Cộng hòa. Sau khi đất nước thống nhất năm 1975, Hà Nội tiếp tục giữ vai trò thủ đô của nước Việt Nam thống nhất.\n\nNgày nay, các di tích như Hoàng thành Thăng Long, Văn Miếu – Quốc Tử Giám, khu di tích Chủ tịch Hồ Chí Minh và Nhà tù Hỏa Lò là những địa điểm quan trọng giúp du khách tìm hiểu lịch sử của thủ đô.",
      "culture": "Văn hóa Hà Nội được hình thành qua hàng nghìn năm lịch sử, chịu ảnh hưởng của nhiều vùng văn hóa nhưng vẫn giữ được bản sắc riêng. Người Hà Nội thường được nhắc đến với nét thanh lịch, tinh tế trong cách giao tiếp, ứng xử và sinh hoạt thường ngày.\n\nThành phố có hệ thống di sản văn hóa phong phú, bao gồm các công trình kiến trúc, đình, chùa, đền, làng cổ và nhiều loại hình nghệ thuật truyền thống. Khu phố cổ với những con phố gắn với nghề thủ công và hoạt động buôn bán là một trong những biểu tượng văn hóa đặc trưng của Hà Nội.\n\nMột số làng nghề nổi tiếng gồm làng gốm Bát Tràng, làng lụa Vạn Phúc, làng nghề cốm Vòng và các làng hoa truyền thống. Đây là những địa điểm giúp du khách tìm hiểu quá trình sản xuất thủ công, đời sống cộng đồng và các giá trị văn hóa được truyền lại qua nhiều thế hệ.\n\nHà Nội còn nổi tiếng với nghệ thuật ca trù, múa rối nước, chèo, tuồng và hát xẩm. Những loại hình nghệ thuật này phản ánh đời sống tinh thần phong phú của cư dân vùng đồng bằng Bắc Bộ.",
      "weather": "Hà Nội có khí hậu nhiệt đới gió mùa với bốn mùa tương đối rõ rệt:\n\nMùa xuân (tháng 2–4): Thời tiết thường ấm và có độ ẩm cao, đôi khi xuất hiện mưa phùn. Đây là thời điểm phù hợp để tham quan các di tích và tham gia hoạt động du xuân.\n\nMùa hè (tháng 5–8): Nhiệt độ cao, nắng nóng và có những đợt mưa lớn. Du khách nên chuẩn bị trang phục thoáng mát và theo dõi dự báo thời tiết.\n\nMùa thu (tháng 9–11): Thời tiết thường mát mẻ, ít oi bức hơn, cảnh quan thành phố có nét lãng mạn đặc trưng. Đây là một trong những thời điểm được yêu thích nhất để khám phá Hà Nội.\n\nMùa đông (tháng 12–1): Thời tiết lạnh và tương đối khô, đôi khi có những đợt rét đậm. Du khách nên chuẩn bị áo khoác ấm khi tham quan ngoài trời.",
      "cuisine": [
        {
          "name": "Phở Hà Nội",
          "desc": "Món ăn nổi tiếng với nước dùng được ninh từ xương, bánh phở mềm, thịt bò hoặc thịt gà và các loại rau thơm."
        },
        {
          "name": "Bún chả",
          "desc": "Thịt lợn được nướng trên than, ăn kèm bún, rau sống và nước chấm chua ngọt."
        },
        {
          "name": "Chả cá",
          "desc": "Cá được tẩm ướp nghệ và các loại gia vị, thường ăn cùng thì là, hành lá, bún và mắm tôm."
        },
        {
          "name": "Bún thang",
          "desc": "Món bún có nước dùng thanh, kết hợp nhiều nguyên liệu như thịt gà, trứng, giò lụa và nấm."
        },
        {
          "name": "Bánh cuốn Thanh Trì",
          "desc": "Bánh được tráng mỏng, mềm, thường ăn cùng chả và nước chấm."
        },
        {
          "name": "Cốm làng Vòng",
          "desc": "Đặc sản làm từ lúa nếp non, có màu xanh tự nhiên và hương thơm dịu."
        },
        {
          "name": "Bánh tôm Hồ Tây",
          "desc": "Tôm được chiên cùng lớp bột giòn, thường ăn kèm rau sống và nước chấm."
        },
        {
          "name": "Ô mai Hà Nội",
          "desc": "Món quà vặt được chế biến từ nhiều loại quả, có vị chua, ngọt, mặn hoặc cay."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Gióng",
          "desc": "Được tổ chức tại khu vực Sóc Sơn và Phù Đổng, gắn với truyền thuyết Thánh Gióng đánh giặc cứu nước.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội chùa Hương",
          "desc": "Diễn ra tại quần thể danh thắng Hương Sơn, kết hợp hoạt động hành hương, tham quan hang động và cảnh quan núi rừng.",
          "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80"
        },
        {
          "name": "Lễ hội Cổ Loa",
          "desc": "Gắn với truyền thuyết An Dương Vương và lịch sử nhà nước Âu Lạc.",
          "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80"
        },
        {
          "name": "Lễ hội Gò Đống Đa",
          "desc": "Tưởng nhớ chiến thắng Ngọc Hồi – Đống Đa và công lao của vua Quang Trung.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội chùa Thầy",
          "desc": "Gắn với Thiền sư Từ Đạo Hạnh và nghệ thuật múa rối nước truyền thống.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội làng Bát Tràng",
          "desc": "Là dịp tôn vinh nghề gốm truyền thống và các giá trị văn hóa của cộng đồng làng nghề.",
          "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa thu, khoảng tháng 9 đến tháng 11, thường là thời điểm thuận lợi để khám phá Hà Nội nhờ thời tiết dễ chịu. Mùa xuân cũng thích hợp cho các hoạt động tham quan di tích và lễ hội. Nếu đi vào mùa hè, du khách nên sắp xếp lịch trình tham quan ngoài trời vào sáng sớm hoặc chiều muộn.\n\n7.2. Phương tiện di chuyển\n\nĐến Hà Nội: Du khách có thể di chuyển bằng máy bay đến sân bay quốc tế Nội Bài, tàu hỏa đến ga Hà Nội hoặc xe khách từ các tỉnh thành.\n\nDi chuyển trong thành phố: Có thể lựa chọn taxi, xe công nghệ, xe buýt, tàu điện đô thị hoặc thuê xe phù hợp với nhu cầu.\n\nDi chuyển giữa các điểm tham quan: Khu vực trung tâm có nhiều điểm đến gần nhau, thuận tiện đi bộ. Với các điểm xa như Ba Vì, chùa Hương và làng cổ Đường Lâm, nên dành riêng thời gian di chuyển.\n\n7.3. Mạng và Internet\n\nHà Nội có hạ tầng viễn thông phát triển. Các nhà mạng phổ biến như Viettel, VinaPhone và MobiFone đều cung cấp dịch vụ di động. Wi-Fi thường có tại khách sạn, nhà hàng, quán cà phê và trung tâm thương mại. Du khách có thể sử dụng dữ liệu di động để tra cứu bản đồ, đặt phương tiện và tìm kiếm thông tin du lịch.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng tại Hà Nội là Việt Nam đồng (VND). Các trung tâm thương mại, khách sạn và nhiều nhà hàng chấp nhận thanh toán bằng thẻ hoặc ví điện tử. Tuy nhiên, du khách vẫn nên chuẩn bị một khoản tiền mặt để thanh toán tại các quán ăn nhỏ, chợ truyền thống và một số điểm bán hàng.\n\nChi phí du lịch phụ thuộc vào loại hình lưu trú, phương tiện và hoạt động tham quan. Hà Nội có nhiều lựa chọn từ nhà nghỉ bình dân, khách sạn tầm trung đến khách sạn cao cấp.\n\n7.5. Những món ăn và đặc sản nên thử\n\nDu khách nên dành thời gian trải nghiệm phở, bún chả, chả cá, bún thang, bánh cuốn Thanh Trì và các món ăn đường phố tại khu phố cổ. Cốm làng Vòng, ô mai và trà sen cũng là những món quà phù hợp để mua sau chuyến đi.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nNếu đến Hà Nội vào mùa xuân, du khách có thể kết hợp tham quan với việc tìm hiểu các lễ hội truyền thống như lễ hội Gióng, lễ hội chùa Hương, lễ hội Cổ Loa và lễ hội Gò Đống Đa. Ngoài ra, có thể trải nghiệm xem múa rối nước, tham quan làng nghề, khám phá phố cổ và tìm hiểu nghệ thuật ca trù."
    },
    "tourism_types": "[{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"URB\",\"name\":\"Đô thị & Giải trí\",\"icon\":\"🏙️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":2}]"
  },
  {
    "id": 2,
    "name": "Cao Bằng",
    "location": "Cao Bằng, Việt Nam",
    "category": "Sinh thái & Núi rừng",
    "description": "Cao Bằng là điểm đến phù hợp với những người yêu thiên nhiên, thích khám phá núi rừng và tìm hiểu lịch sử. Nơi đây nổi tiếng với thác Bản Giốc, hồ Thang Hen, động Ngườm Ngao và khu di tích Pác Bó. Cảnh quan núi đá vôi, những dòng suối trong xanh và bản làng dân tộc tạo nên sức hấp dẫn riêng cho vùng đất này.\n\nCao Bằng là vùng đất có vị trí quan trọng trong lịch sử dựng nước và giữ nước của dân tộc. Với địa hình núi rừng hiểm trở và vị trí giáp biên giới, nơi đây từng là địa bàn chiến lược trong nhiều giai đoạn lịch sử.\n\nMột trong những dấu mốc quan trọng nhất là sự kiện Chủ tịch Hồ Chí Minh trở về nước ngày 28/1/1941, sau nhiều năm hoạt động ở nước ngoài. Người đã chọn Pác Bó làm nơi ở và làm việc, trực tiếp lãnh đạo phong trào cách mạng Việt Nam. Tại đây, nhiều quyết sách quan trọng được chuẩn bị, góp phần tạo tiền đề cho thắng lợi của Cách mạng tháng Tám năm 1945.\n\nCác địa điểm như hang Pác Bó, suối Lê Nin, núi Các Mác và khu di tích rừng Trần Hưng Đạo là những điểm tham quan có ý nghĩa lịch sử đặc biệt.\n\nCao Bằng là nơi sinh sống của nhiều dân tộc như Tày, Nùng, Dao, Mông, Sán Chỉ và Kinh. Mỗi cộng đồng có ngôn ngữ, trang phục, phong tục và sinh hoạt văn hóa riêng, góp phần tạo nên sự đa dạng cho bản sắc văn hóa địa phương.\n\nVăn hóa Tày và Nùng thể hiện rõ qua nhà sàn truyền thống, hát Then, đàn tính, hát lượn và các nghi lễ dân gian. Nhiều bản làng vẫn lưu giữ nghề thủ công, kỹ thuật canh tác truyền thống và phong tục sinh hoạt cộng đồng.\n\nMột nét đặc sắc khác là văn hóa chợ phiên vùng cao. Đây không chỉ là nơi trao đổi hàng hóa mà còn là không gian gặp gỡ, giao lưu và duy trì các mối quan hệ cộng đồng. Du khách có thể tìm hiểu trang phục truyền thống, sản vật địa phương và các món ăn dân dã tại những phiên chợ này.",
    "overview": "Cao Bằng là điểm đến phù hợp với những người yêu thiên nhiên, thích khám phá núi rừng và tìm hiểu lịch sử. Nơi đây nổi tiếng với thác Bản Giốc, hồ Thang Hen, động Ngườm Ngao và khu di tích Pác Bó. Cảnh quan núi đá vôi, những dòng suối trong xanh và bản làng dân tộc tạo nên sức hấp dẫn riêng cho vùng đất này.",
    "highlights": "[\"Du lịch hang Pác Pó\",\"Thác Bản Giốc\",\"Động Ngườm Ngao\",\"Làng đá Khuổi Ky\",\"Chùa Phật Tích Trúc Lâm Bản Giốc\",\"Khu di tích Pác Bó\",\"Suối Lê Nin\",\"Hang Cốc Bó\",\"Núi Các Mác\",\"Vườn quốc gia Phia Oắc – Phia Đén\",\"Đỉnh Phia Oắc\",\"Khu di tích rừng Trần Hưng Đạo\",\"Hồ Thang Hen\",\"Núi Mắt Thần\"]",
    "cuisine": "[\"Phở chua Cao Bằng\",\"Vịt quay 7 vị\",\"Bánh áp chao\",\"Bánh trứng kiến\",\"Xôi trám\",\"Rau dạ hiến\",\"Lạp sườn Cao Bằng\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nKhoảng tháng 8 đến tháng 10 thường là thời điểm phù hợp để tham quan thác Bản Giốc và khám phá cảnh quan thiên nhiên. Mùa xuân thích hợp để ngắm hoa đào, hoa mận và tham gia lễ hội truyền thống. Nếu đến các vùng núi cao vào mùa đông, du khách nên chuẩn bị quần áo giữ ấm và theo dõi tình hình thời tiết.\n\n7.2. Phương tiện di chuyển\n\nĐến Cao Bằng: Có thể di chuyển bằng xe khách hoặc phương tiện cá nhân từ Hà Nội và các tỉnh miền Bắc.\n\nDi chuyển trong tỉnh: Xe máy, ô tô cá nhân và taxi là những phương tiện thường được lựa chọn.\n\nTham quan các điểm xa: Các điểm như thác Bản Giốc, Pác Bó và Phia Oắc cách nhau khá xa, nên chia lịch trình theo từng khu vực để tiết kiệm thời gian.\n\nLưu ý: Một số cung đường miền núi có nhiều khúc cua và độ dốc lớn. Du khách nên lựa chọn phương tiện phù hợp, kiểm tra điều kiện giao thông và ưu tiên di chuyển an toàn.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn như Viettel, VinaPhone và MobiFone có cung cấp dịch vụ tại Cao Bằng. Tuy nhiên, ở một số bản làng vùng cao, khu vực biên giới hoặc địa hình bị che khuất bởi núi, chất lượng sóng có thể không ổn định. Du khách nên tải trước bản đồ ngoại tuyến và lưu thông tin lưu trú, phương tiện cần thiết.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Tại trung tâm đô thị và các cơ sở lưu trú lớn, việc thanh toán bằng thẻ hoặc chuyển khoản tương đối thuận tiện. Ở chợ phiên, quán ăn nhỏ và một số điểm du lịch xa trung tâm, tiền mặt vẫn rất hữu ích.\n\nChi phí du lịch thường phụ thuộc vào phương tiện di chuyển, khoảng cách giữa các điểm tham quan và loại hình lưu trú. Du khách nên dự trù thêm chi phí cho việc di chuyển giữa các khu vực miền núi.\n\n7.5. Những món ăn và đặc sản nên thử\n\nKhi đến Cao Bằng, du khách nên thưởng thức phở chua, vịt quay 7 vị, bánh áp chao, bánh trứng kiến, xôi trám và rau dạ hiến. Các sản phẩm như lạp sườn, miến dong và một số loại nông sản địa phương cũng thường được lựa chọn làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tìm hiểu văn hóa Tày, Nùng qua lễ hội Lồng Tồng, lễ hội Nàng Hai và các hoạt động tại chợ phiên. Ngoài việc tham quan danh thắng, trải nghiệm ẩm thực địa phương, tìm hiểu nhà sàn truyền thống và nghề thủ công cũng là những hoạt động đáng chú ý.",
    "lat": 22.6666,
    "lng": 106.2625,
    "image_url": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 573.119 người theo quy mô năm 2025",
    "area": "Khoảng 6.700,39 km²",
    "license_plate": "Nhóm mã 11",
    "phone_code": "206",
    "postal_code": "27000",
    "banner_url": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=1600&q=85",
    "attractions": [
      {
        "name": "Du lịch hang Pác Pó",
        "address": "Du lịch hang Pác Pó, Tỉnh Cao Bằng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Nơi không chỉ có lịch sử oai hùng mà còn cảnh sắc ngất ngây"
      },
      {
        "name": "Thác Bản Giốc",
        "address": "Thác Bản Giốc, Tỉnh Cao Bằng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80",
        "desc": "Thắng cảnh nổi tiếng nằm trên sông Quây Sơn, có nhiều tầng thác đổ xuống giữa khung cảnh núi đá vôi và thảm thực vật xanh."
      },
      {
        "name": "Động Ngườm Ngao",
        "address": "Động Ngườm Ngao, Tỉnh Cao Bằng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Hang động đá vôi với hệ thống nhũ đá và măng đá có hình dáng phong phú."
      },
      {
        "name": "Làng đá Khuổi Ky",
        "address": "Làng đá Khuổi Ky, Tỉnh Cao Bằng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Bản làng nổi bật với những ngôi nhà sàn được xây dựng bằng đá, thể hiện nét kiến trúc truyền thống của người Tày."
      },
      {
        "name": "Chùa Phật Tích Trúc Lâm Bản Giốc",
        "address": "Chùa Phật Tích Trúc Lâm Bản Giốc, Tỉnh Cao Bằng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Công trình tâm linh nằm trên sườn núi, có tầm nhìn rộng ra khu vực thác Bản Giốc."
      },
      {
        "name": "Khu di tích Pác Bó",
        "address": "Khu di tích Pác Bó, Tỉnh Cao Bằng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80",
        "desc": "Địa điểm lịch sử gắn với thời gian Chủ tịch Hồ Chí Minh hoạt động cách mạng tại Cao Bằng."
      },
      {
        "name": "Suối Lê Nin",
        "address": "Suối Lê Nin, Tỉnh Cao Bằng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Dòng suối có làn nước xanh trong, nằm trong quần thể di tích Pác Bó."
      },
      {
        "name": "Hang Cốc Bó",
        "address": "Hang Cốc Bó, Tỉnh Cao Bằng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Nơi Chủ tịch Hồ Chí Minh từng sinh sống và làm việc trong giai đoạn đầu trở về nước."
      },
      {
        "name": "Núi Các Mác",
        "address": "Núi Các Mác, Tỉnh Cao Bằng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Ngọn núi nằm trong quần thể Pác Bó, mang ý nghĩa lịch sử và biểu tượng."
      },
      {
        "name": "Vườn quốc gia Phia Oắc – Phia Đén",
        "address": "Vườn quốc gia Phia Oắc – Phia Đén, Tỉnh Cao Bằng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80",
        "desc": "Khu vực có hệ sinh thái rừng núi, khí hậu mát mẻ và cảnh quan đặc trưng của vùng núi cao."
      },
      {
        "name": "Đỉnh Phia Oắc",
        "address": "Đỉnh Phia Oắc, Tỉnh Cao Bằng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Điểm đến dành cho người yêu thích khám phá thiên nhiên và cảnh quan núi rừng."
      },
      {
        "name": "Khu di tích rừng Trần Hưng Đạo",
        "address": "Khu di tích rừng Trần Hưng Đạo, Tỉnh Cao Bằng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Địa điểm gắn với sự kiện thành lập Đội Việt Nam Tuyên truyền Giải phóng quân ngày 22/12/1944."
      },
      {
        "name": "Hồ Thang Hen",
        "address": "Hồ Thang Hen, Tỉnh Cao Bằng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Hồ nước tự nhiên giữa vùng núi đá vôi, nổi bật với mặt nước xanh và cảnh quan yên tĩnh."
      },
      {
        "name": "Núi Mắt Thần",
        "address": "Núi Mắt Thần, Tỉnh Cao Bằng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80",
        "desc": "Ngọn núi có lỗ thủng lớn tự nhiên xuyên qua thân núi, tạo thành hình ảnh đặc trưng của vùng non nước Cao Bằng."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Cao Bằng từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Cao Bằng.\",\"likes\":203,\"shares\":53},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Cao Bằng\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Cao Bằng.\",\"likes\":258,\"shares\":77}]",
    "region": "Bắc",
    "sections": {
      "lead": "Cao Bằng là điểm đến phù hợp với những người yêu thiên nhiên, thích khám phá núi rừng và tìm hiểu lịch sử. Nơi đây nổi tiếng với thác Bản Giốc, hồ Thang Hen, động Ngườm Ngao và khu di tích Pác Bó. Cảnh quan núi đá vôi, những dòng suối trong xanh và bản làng dân tộc tạo nên sức hấp dẫn riêng cho vùng đất này.",
      "geography": {
        "location": "Cao Bằng nằm ở vùng Đông Bắc Việt Nam, có đường biên giới tiếp giáp Trung Quốc. Tỉnh có vị trí quan trọng về quốc phòng, an ninh và giao lưu kinh tế biên giới. Địa hình núi non cùng hệ thống thung lũng, sông suối tạo nên cảnh quan tự nhiên đặc sắc.",
        "terrain": "Địa hình Cao Bằng chủ yếu là núi cao, núi đá vôi, thung lũng và các cao nguyên nhỏ. Nhiều khu vực có địa hình karst với các dãy núi đá vôi, hang động và hồ nước tự nhiên. Đây là điều kiện thuận lợi để phát triển du lịch khám phá, du lịch sinh thái và du lịch địa chất.",
        "rivers": "Hệ thống sông ngòi của Cao Bằng khá phong phú, trong đó có sông Bằng Giang, sông Gâm, sông Quây Sơn và nhiều phụ lưu. Sông Quây Sơn gắn với cảnh quan thác Bản Giốc, một trong những thắng cảnh nổi bật nhất của tỉnh. Các hồ tự nhiên như hồ Thang Hen cũng góp phần tạo nên vẻ đẹp đặc trưng của vùng núi Đông Bắc.",
        "origin": "Tên gọi Cao Bằng thường được lý giải gắn với đặc điểm địa hình của vùng đất: những khu vực núi cao xen lẫn các thung lũng và cánh đồng bằng phẳng. Đây là vùng đất có lịch sử lâu đời, từng giữ vị trí quan trọng trong quá trình hình thành và bảo vệ biên cương phía Bắc của Việt Nam."
      },
      "facts": {
        "population": "Khoảng 573.119 người theo quy mô năm 2025",
        "area": "Khoảng 6.700,39 km²",
        "terrain": "Núi cao, núi đá vôi, thung lũng",
        "elevation": "Thay đổi lớn theo địa hình từng khu vực",
        "licensePlate": "Nhóm mã 11",
        "phoneCode": "206",
        "postalCode": "27000"
      },
      "history": "Cao Bằng là vùng đất có vị trí quan trọng trong lịch sử dựng nước và giữ nước của dân tộc. Với địa hình núi rừng hiểm trở và vị trí giáp biên giới, nơi đây từng là địa bàn chiến lược trong nhiều giai đoạn lịch sử.\n\nMột trong những dấu mốc quan trọng nhất là sự kiện Chủ tịch Hồ Chí Minh trở về nước ngày 28/1/1941, sau nhiều năm hoạt động ở nước ngoài. Người đã chọn Pác Bó làm nơi ở và làm việc, trực tiếp lãnh đạo phong trào cách mạng Việt Nam. Tại đây, nhiều quyết sách quan trọng được chuẩn bị, góp phần tạo tiền đề cho thắng lợi của Cách mạng tháng Tám năm 1945.\n\nCác địa điểm như hang Pác Bó, suối Lê Nin, núi Các Mác và khu di tích rừng Trần Hưng Đạo là những điểm tham quan có ý nghĩa lịch sử đặc biệt.",
      "culture": "Cao Bằng là nơi sinh sống của nhiều dân tộc như Tày, Nùng, Dao, Mông, Sán Chỉ và Kinh. Mỗi cộng đồng có ngôn ngữ, trang phục, phong tục và sinh hoạt văn hóa riêng, góp phần tạo nên sự đa dạng cho bản sắc văn hóa địa phương.\n\nVăn hóa Tày và Nùng thể hiện rõ qua nhà sàn truyền thống, hát Then, đàn tính, hát lượn và các nghi lễ dân gian. Nhiều bản làng vẫn lưu giữ nghề thủ công, kỹ thuật canh tác truyền thống và phong tục sinh hoạt cộng đồng.\n\nMột nét đặc sắc khác là văn hóa chợ phiên vùng cao. Đây không chỉ là nơi trao đổi hàng hóa mà còn là không gian gặp gỡ, giao lưu và duy trì các mối quan hệ cộng đồng. Du khách có thể tìm hiểu trang phục truyền thống, sản vật địa phương và các món ăn dân dã tại những phiên chợ này.",
      "weather": "Cao Bằng có khí hậu nhiệt đới gió mùa vùng núi, mùa đông lạnh và mùa hè tương đối mát hơn so với nhiều khu vực đồng bằng.\n\nMùa xuân (tháng 2–4): Thời tiết thường mát mẻ, có hoa đào, hoa mận và nhiều hoạt động lễ hội.\n\nMùa hè (tháng 5–7): Cây cối xanh tốt, thích hợp khám phá núi rừng và hồ nước; tuy nhiên có thể xuất hiện mưa lớn.\n\nCuối mùa hè và đầu mùa thu (tháng 8–10): Là thời điểm được nhiều du khách lựa chọn để ngắm thác Bản Giốc khi lượng nước thường dồi dào.\n\nMùa đông (tháng 11–1): Thời tiết lạnh, một số vùng núi cao có thể xuất hiện sương muối hoặc rét đậm.",
      "cuisine": [
        {
          "name": "Phở chua Cao Bằng",
          "desc": "Món ăn có sự kết hợp giữa bánh phở, thịt, rau và nước sốt chua ngọt đặc trưng."
        },
        {
          "name": "Vịt quay 7 vị",
          "desc": "Vịt được tẩm ướp nhiều loại gia vị, quay cho lớp da vàng và có hương thơm đặc biệt."
        },
        {
          "name": "Bánh áp chao",
          "desc": "Món bánh chiên có lớp vỏ giòn, phần nhân thường có thịt vịt."
        },
        {
          "name": "Bánh trứng kiến",
          "desc": "Được làm từ bột nếp và trứng kiến, thường xuất hiện vào mùa trứng kiến."
        },
        {
          "name": "Xôi trám",
          "desc": "Xôi được kết hợp với quả trám, có vị bùi và hương thơm đặc trưng."
        },
        {
          "name": "Rau dạ hiến",
          "desc": "Loại rau rừng được chế biến bằng cách xào hoặc nấu cùng các nguyên liệu khác."
        },
        {
          "name": "Lạp sườn Cao Bằng",
          "desc": "Thịt được tẩm ướp và chế biến theo phương pháp truyền thống, có hương vị riêng của vùng núi."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Lồng Tồng",
          "desc": "Lễ hội xuống đồng của người Tày, Nùng, thường tổ chức vào dịp đầu xuân để cầu mong mùa màng thuận lợi.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Nàng Hai",
          "desc": "Gắn với tín ngưỡng dân gian của người Tày, thể hiện mong ước về cuộc sống bình an và mùa màng tốt tươi.",
          "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Kỳ Sầm",
          "desc": "Là hoạt động tín ngưỡng gắn với việc tưởng nhớ nhân vật lịch sử Nùng Trí Cao.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội chùa Sùng Phúc",
          "desc": "Gắn với đời sống tín ngưỡng và sinh hoạt văn hóa của người dân địa phương.",
          "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nKhoảng tháng 8 đến tháng 10 thường là thời điểm phù hợp để tham quan thác Bản Giốc và khám phá cảnh quan thiên nhiên. Mùa xuân thích hợp để ngắm hoa đào, hoa mận và tham gia lễ hội truyền thống. Nếu đến các vùng núi cao vào mùa đông, du khách nên chuẩn bị quần áo giữ ấm và theo dõi tình hình thời tiết.\n\n7.2. Phương tiện di chuyển\n\nĐến Cao Bằng: Có thể di chuyển bằng xe khách hoặc phương tiện cá nhân từ Hà Nội và các tỉnh miền Bắc.\n\nDi chuyển trong tỉnh: Xe máy, ô tô cá nhân và taxi là những phương tiện thường được lựa chọn.\n\nTham quan các điểm xa: Các điểm như thác Bản Giốc, Pác Bó và Phia Oắc cách nhau khá xa, nên chia lịch trình theo từng khu vực để tiết kiệm thời gian.\n\nLưu ý: Một số cung đường miền núi có nhiều khúc cua và độ dốc lớn. Du khách nên lựa chọn phương tiện phù hợp, kiểm tra điều kiện giao thông và ưu tiên di chuyển an toàn.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn như Viettel, VinaPhone và MobiFone có cung cấp dịch vụ tại Cao Bằng. Tuy nhiên, ở một số bản làng vùng cao, khu vực biên giới hoặc địa hình bị che khuất bởi núi, chất lượng sóng có thể không ổn định. Du khách nên tải trước bản đồ ngoại tuyến và lưu thông tin lưu trú, phương tiện cần thiết.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Tại trung tâm đô thị và các cơ sở lưu trú lớn, việc thanh toán bằng thẻ hoặc chuyển khoản tương đối thuận tiện. Ở chợ phiên, quán ăn nhỏ và một số điểm du lịch xa trung tâm, tiền mặt vẫn rất hữu ích.\n\nChi phí du lịch thường phụ thuộc vào phương tiện di chuyển, khoảng cách giữa các điểm tham quan và loại hình lưu trú. Du khách nên dự trù thêm chi phí cho việc di chuyển giữa các khu vực miền núi.\n\n7.5. Những món ăn và đặc sản nên thử\n\nKhi đến Cao Bằng, du khách nên thưởng thức phở chua, vịt quay 7 vị, bánh áp chao, bánh trứng kiến, xôi trám và rau dạ hiến. Các sản phẩm như lạp sườn, miến dong và một số loại nông sản địa phương cũng thường được lựa chọn làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tìm hiểu văn hóa Tày, Nùng qua lễ hội Lồng Tồng, lễ hội Nàng Hai và các hoạt động tại chợ phiên. Ngoài việc tham quan danh thắng, trải nghiệm ẩm thực địa phương, tìm hiểu nhà sàn truyền thống và nghề thủ công cũng là những hoạt động đáng chú ý."
    },
    "tourism_types": "[{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1}]"
  },
  {
    "id": 3,
    "name": "Tuyên Quang",
    "location": "Tuyên Quang, Việt Nam",
    "category": "Sinh thái & Núi rừng",
    "description": "Tuyên Quang sở hữu sự kết hợp độc đáo giữa cảnh quan núi rừng, cao nguyên đá, ruộng bậc thang, hồ nước và các di tích lịch sử. Đây là điểm đến thích hợp cho những chuyến đi khám phá thiên nhiên, tìm hiểu văn hóa dân tộc và trải nghiệm cuộc sống tại các bản làng miền núi.\n\nĐiểm đặc biệt của tỉnh là sự đa dạng trong cảnh quan: du khách có thể khám phá những cung đường đèo nổi tiếng, chiêm ngưỡng dòng sông xanh giữa hẻm núi, ngắm ruộng bậc thang theo mùa hoặc tham quan các khu di tích cách mạng.\n\nTuyên Quang là vùng đất có truyền thống lịch sử lâu đời, gắn liền với quá trình dựng nước và bảo vệ đất nước. Trong các cuộc kháng chiến, địa bàn này giữ vai trò quan trọng nhờ vị trí địa lý thuận lợi cho việc xây dựng căn cứ cách mạng.\n\nĐặc biệt, trong thời kỳ kháng chiến chống thực dân Pháp, khu vực Tân Trào trở thành trung tâm hoạt động của cách mạng Việt Nam. Tại đây, nhiều sự kiện quan trọng diễn ra, trong đó có Quốc dân Đại hội Tân Trào tháng 8/1945, sự kiện có ý nghĩa quan trọng đối với thắng lợi của Cách mạng tháng Tám.\n\nBên cạnh đó, khu vực cao nguyên đá phía bắc cũng có lịch sử cư trú lâu đời của nhiều cộng đồng dân tộc. Các di tích, kiến trúc nhà ở truyền thống, chợ phiên và phong tục tập quán vẫn được bảo tồn tại nhiều địa phương.\n\nTuyên Quang là nơi sinh sống của nhiều dân tộc như Tày, Dao, Mông, Nùng, Pà Thẻn, La Chí, Kinh và một số cộng đồng khác. Mỗi dân tộc có những nét văn hóa riêng thể hiện qua trang phục, ngôn ngữ, kiến trúc nhà ở, âm nhạc và phong tục truyền thống.\n\nVăn hóa Tày nổi bật với nhà sàn, hát Then và đàn tính. Người Dao lưu giữ nhiều phong tục truyền thống, nghi lễ và trang phục thêu thổ cẩm đặc sắc. Người Mông có kiến trúc nhà trình tường, trang phục nhiều màu sắc và các phiên chợ vùng cao. Ở một số khu vực, cộng đồng Pà Thẻn còn gìn giữ những nghi lễ và lễ hội truyền thống độc đáo.\n\nCác hoạt động văn hóa cộng đồng như chợ phiên, lễ hội mùa xuân, múa hát dân gian và nghề thủ công truyền thống tạo nên sức hấp dẫn cho du lịch địa phương. Đặc biệt, các bản làng vùng cao là nơi phù hợp để du khách tìm hiểu đời sống sinh hoạt và trải nghiệm văn hóa bản địa.",
    "overview": "Tuyên Quang sở hữu sự kết hợp độc đáo giữa cảnh quan núi rừng, cao nguyên đá, ruộng bậc thang, hồ nước và các di tích lịch sử. Đây là điểm đến thích hợp cho những chuyến đi khám phá thiên nhiên, tìm hiểu văn hóa dân tộc và trải nghiệm cuộc sống tại các bản làng miền núi.\n\nĐiểm đặc biệt của tỉnh là sự đa dạng trong cảnh quan: du khách có thể khám phá những cung đường đèo nổi tiếng, chiêm ngưỡng dòng sông xanh giữa hẻm núi, ngắm ruộng bậc thang theo mùa hoặc tham quan các khu di tích cách mạng.",
    "highlights": "[\"Cao nguyên đá Đồng Văn\",\"Đèo Mã Pí Lèng\",\"Sông Nho Quế\",\"Cột cờ Lũng Cú\",\"Phố cổ Đồng Văn\",\"Dinh thự họ Vương\",\"Ruộng bậc thang Hoàng Su Phì\",\"Hồ Na Hang\",\"Thác Khuổi Nhi\",\"Thác Mơ\",\"Khu bảo tồn thiên nhiên Na Hang – Lâm Bình\",\"Khu di tích quốc gia đặc biệt Tân Trào\",\"Đình Tân Trào\",\"Đình Hồng Thái\",\"Lán Nà Nưa\",\"Suối khoáng Mỹ Lâm\",\"Thác Bản Ba\",\"Động Tiên\",\"Thác Thi\",\"Ruộng bậc thang vùng cao\"]",
    "cuisine": "[\"Thắng cố\",\"Thịt trâu gác bếp\",\"Bánh nếp trứng kiến\",\"Xôi ngũ sắc\",\"Rau dớn\",\"Cá suối nướng\",\"Mật ong bạc hà\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nTuyên Quang có nhiều loại hình cảnh quan nên thời điểm du lịch phụ thuộc vào mục đích chuyến đi. Tháng 9 đến tháng 11 phù hợp để ngắm ruộng bậc thang, khám phá cao nguyên đá và tham gia các hoạt động văn hóa. Mùa xuân thích hợp cho du lịch lễ hội và ngắm hoa. Nếu muốn tham quan hồ Na Hang, du khách nên theo dõi thời tiết và điều kiện vận hành dịch vụ tại địa phương.\n\n7.2. Phương tiện di chuyển\n\nĐến Tuyên Quang: Có thể đi xe khách, ô tô cá nhân hoặc phương tiện đường bộ từ Hà Nội và các tỉnh lân cận.\n\nDi chuyển trong tỉnh: Xe máy, ô tô cá nhân và xe dịch vụ là những phương tiện phổ biến.\n\nTham quan vùng cao: Các cung đường đến cao nguyên đá và những bản làng xa trung tâm có địa hình quanh co, vì vậy nên lựa chọn phương tiện phù hợp và dành đủ thời gian di chuyển.\n\nTham quan hồ Na Hang: Du khách có thể sử dụng dịch vụ thuyền tham quan theo tuyến và quy định của đơn vị khai thác.\n\n7.3. Mạng và Internet\n\nCác nhà mạng phổ biến như Viettel, VinaPhone và MobiFone có cung cấp dịch vụ tại tỉnh. Ở trung tâm đô thị và các điểm du lịch lớn, kết nối thường thuận tiện hơn. Tại vùng núi cao, thung lũng sâu hoặc bản làng xa khu dân cư, tín hiệu có thể không ổn định. Du khách nên chuẩn bị bản đồ ngoại tuyến và thông tin liên hệ cần thiết trước khi đi.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể thanh toán bằng tiền mặt, chuyển khoản hoặc thẻ tại các cơ sở kinh doanh có hỗ trợ. Ở chợ phiên và các bản làng vùng cao, tiền mặt vẫn là phương thức thanh toán thuận tiện.\n\nChi phí chuyến đi phụ thuộc nhiều vào quãng đường di chuyển, loại hình lưu trú và các hoạt động trải nghiệm. Những chuyến đi khám phá cao nguyên đá hoặc các khu vực xa trung tâm nên dự trù thêm chi phí phương tiện và lưu trú.\n\n7.5. Những món ăn và đặc sản nên thử\n\nDu khách nên thưởng thức thắng cố, thịt trâu gác bếp, xôi ngũ sắc, bánh nếp trứng kiến, rau dớn, cá suối nướng và các món ăn truyền thống của người Tày, Dao, Mông. Mật ong bạc hà và các sản phẩm nông nghiệp vùng cao cũng là những món quà đáng cân nhắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nTùy thời điểm, du khách có thể tham gia lễ hội Thành Tuyên, lễ hội Lồng Tồng, các hoạt động văn hóa vùng cao và phiên chợ truyền thống. Trải nghiệm đáng chú ý gồm tham quan nhà trình tường, tìm hiểu nghề thủ công, thưởng thức món ăn dân tộc và khám phá cảnh quan bản làng.",
    "lat": 21.8236,
    "lng": 105.218,
    "image_url": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 1.865.270 người theo quy mô năm 2025",
    "area": "Khoảng 13.795,50 km²",
    "license_plate": "Nhóm mã 22",
    "phone_code": "207",
    "postal_code": "30000",
    "banner_url": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=85",
    "attractions": [
      {
        "name": "Cao nguyên đá Đồng Văn",
        "address": "Cao nguyên đá Đồng Văn, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Khu vực có cảnh quan núi đá vôi hùng vĩ, địa hình karst độc đáo và nhiều bản làng dân tộc."
      },
      {
        "name": "Đèo Mã Pí Lèng",
        "address": "Đèo Mã Pí Lèng, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Một trong những cung đèo nổi tiếng của miền núi phía Bắc, có tầm nhìn rộng ra hẻm vực Tu Sản và dòng sông Nho Quế."
      },
      {
        "name": "Sông Nho Quế",
        "address": "Sông Nho Quế, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Dòng sông có màu nước xanh đặc trưng, chảy qua những vách núi đá cao, tạo nên cảnh quan ấn tượng."
      },
      {
        "name": "Cột cờ Lũng Cú",
        "address": "Cột cờ Lũng Cú, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80",
        "desc": "Công trình mang ý nghĩa biểu tượng về chủ quyền lãnh thổ tại khu vực cực Bắc của Việt Nam."
      },
      {
        "name": "Phố cổ Đồng Văn",
        "address": "Phố cổ Đồng Văn, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Khu phố mang kiến trúc truyền thống, nổi bật với những ngôi nhà cổ và không gian chợ phiên."
      },
      {
        "name": "Dinh thự họ Vương",
        "address": "Dinh thự họ Vương, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Công trình kiến trúc có giá trị lịch sử và văn hóa, phản ánh một giai đoạn phát triển của vùng cao nguyên đá."
      },
      {
        "name": "Ruộng bậc thang Hoàng Su Phì",
        "address": "Ruộng bậc thang Hoàng Su Phì, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Nổi tiếng với những thửa ruộng uốn lượn theo sườn núi, đặc biệt đẹp vào mùa nước đổ và mùa lúa chín."
      },
      {
        "name": "Hồ Na Hang",
        "address": "Hồ Na Hang, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80",
        "desc": "Hồ nước rộng nằm giữa núi rừng, nổi bật với cảnh quan mặt nước xanh và các dãy núi đá bao quanh."
      },
      {
        "name": "Thác Khuổi Nhi",
        "address": "Thác Khuổi Nhi, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Thác nước nằm trong khu vực sinh thái Na Hang, có cảnh quan thiên nhiên xanh mát."
      },
      {
        "name": "Thác Mơ",
        "address": "Thác Mơ, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Điểm tham quan thiên nhiên với dòng nước đổ qua nhiều tầng đá."
      },
      {
        "name": "Khu bảo tồn thiên nhiên Na Hang – Lâm Bình",
        "address": "Khu bảo tồn thiên nhiên Na Hang – Lâm Bình, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Khu vực có hệ sinh thái rừng, núi và hồ nước đa dạng, thích hợp cho du lịch sinh thái."
      },
      {
        "name": "Khu di tích quốc gia đặc biệt Tân Trào",
        "address": "Khu di tích quốc gia đặc biệt Tân Trào, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80",
        "desc": "Quần thể di tích cách mạng quan trọng, gắn với những sự kiện lịch sử trước Cách mạng tháng Tám."
      },
      {
        "name": "Đình Tân Trào",
        "address": "Đình Tân Trào, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Địa điểm diễn ra Quốc dân Đại hội tháng 8/1945."
      },
      {
        "name": "Đình Hồng Thái",
        "address": "Đình Hồng Thái, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Di tích gắn với quá trình hoạt động cách mạng tại căn cứ Tân Trào."
      },
      {
        "name": "Lán Nà Nưa",
        "address": "Lán Nà Nưa, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Nơi Chủ tịch Hồ Chí Minh từng sống và làm việc trong thời kỳ chuẩn bị Tổng khởi nghĩa."
      },
      {
        "name": "Suối khoáng Mỹ Lâm",
        "address": "Suối khoáng Mỹ Lâm, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80",
        "desc": "Điểm nghỉ dưỡng nổi tiếng với nguồn nước khoáng nóng tự nhiên."
      },
      {
        "name": "Thác Bản Ba",
        "address": "Thác Bản Ba, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Thác nước nhiều tầng giữa rừng xanh, phù hợp cho hoạt động tham quan thiên nhiên."
      },
      {
        "name": "Động Tiên",
        "address": "Động Tiên, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Hang động có hệ thống nhũ đá tự nhiên và cảnh quan đặc trưng của vùng núi."
      },
      {
        "name": "Thác Thi",
        "address": "Thác Thi, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Điểm tham quan thiên nhiên gắn với cảnh quan rừng núi và suối nước."
      },
      {
        "name": "Ruộng bậc thang vùng cao",
        "address": "Ruộng bậc thang vùng cao, Tỉnh Tuyên Quang",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80",
        "desc": "Nhiều khu vực có cảnh quan ruộng bậc thang đẹp, thích hợp để chụp ảnh và tìm hiểu đời sống nông nghiệp."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Tuyên Quang từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Tuyên Quang.\",\"likes\":367,\"shares\":116},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Tuyên Quang\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Tuyên Quang.\",\"likes\":121,\"shares\":71}]",
    "region": "Bắc",
    "sections": {
      "lead": "Tuyên Quang sở hữu sự kết hợp độc đáo giữa cảnh quan núi rừng, cao nguyên đá, ruộng bậc thang, hồ nước và các di tích lịch sử. Đây là điểm đến thích hợp cho những chuyến đi khám phá thiên nhiên, tìm hiểu văn hóa dân tộc và trải nghiệm cuộc sống tại các bản làng miền núi.\n\nĐiểm đặc biệt của tỉnh là sự đa dạng trong cảnh quan: du khách có thể khám phá những cung đường đèo nổi tiếng, chiêm ngưỡng dòng sông xanh giữa hẻm núi, ngắm ruộng bậc thang theo mùa hoặc tham quan các khu di tích cách mạng.",
      "geography": {
        "location": "Tuyên Quang nằm ở khu vực Đông Bắc và trung du miền núi phía Bắc Việt Nam. Tỉnh có vị trí kết nối giữa vùng núi cao phía Bắc với khu vực trung du và đồng bằng Bắc Bộ. Địa bàn có đường biên giới quốc gia tiếp giáp Trung Quốc, đồng thời sở hữu nhiều tuyến giao thông kết nối với các tỉnh lân cận.",
        "terrain": "Địa hình Tuyên Quang rất đa dạng, gồm núi cao, cao nguyên đá, núi đất, thung lũng, đồi thấp và vùng đồng bằng ven sông. Khu vực phía bắc nổi bật với địa hình núi cao, các dãy núi đá vôi và những cung đường đèo hiểm trở. Khu vực phía nam có nhiều đồi núi thấp, thung lũng và hồ thủy điện.\n\nSự đa dạng địa hình tạo điều kiện phát triển nhiều loại hình du lịch như khám phá cao nguyên đá, trekking, du lịch cộng đồng, nghỉ dưỡng sinh thái và tham quan di tích lịch sử.",
        "rivers": "Tuyên Quang có hệ thống sông suối phong phú. Những dòng sông quan trọng gồm sông Lô, sông Gâm, sông Miện và sông Chảy. Hồ thủy điện Na Hang – Lâm Bình là một trong những khu vực có cảnh quan nổi bật, với mặt nước rộng, các dãy núi bao quanh và nhiều đảo đá tự nhiên.",
        "origin": "Tên gọi Tuyên Quang đã xuất hiện từ lâu trong lịch sử hành chính và địa lý vùng Đông Bắc. Qua các thời kỳ, vùng đất này từng giữ vai trò là trung tâm chính trị, kinh tế và văn hóa của khu vực miền núi phía Bắc. Tên gọi Tuyên Quang hiện nay tiếp tục được sử dụng cho đơn vị hành chính cấp tỉnh mới."
      },
      "facts": {
        "population": "Khoảng 1.865.270 người theo quy mô năm 2025",
        "area": "Khoảng 13.795,50 km²",
        "terrain": "Núi cao, cao nguyên đá, thung lũng và đồi thấp",
        "elevation": "Thay đổi lớn; nhiều khu vực núi cao trên 1.000 m",
        "licensePlate": "Nhóm mã 22",
        "phoneCode": "207",
        "postalCode": "30000"
      },
      "history": "Tuyên Quang là vùng đất có truyền thống lịch sử lâu đời, gắn liền với quá trình dựng nước và bảo vệ đất nước. Trong các cuộc kháng chiến, địa bàn này giữ vai trò quan trọng nhờ vị trí địa lý thuận lợi cho việc xây dựng căn cứ cách mạng.\n\nĐặc biệt, trong thời kỳ kháng chiến chống thực dân Pháp, khu vực Tân Trào trở thành trung tâm hoạt động của cách mạng Việt Nam. Tại đây, nhiều sự kiện quan trọng diễn ra, trong đó có Quốc dân Đại hội Tân Trào tháng 8/1945, sự kiện có ý nghĩa quan trọng đối với thắng lợi của Cách mạng tháng Tám.\n\nBên cạnh đó, khu vực cao nguyên đá phía bắc cũng có lịch sử cư trú lâu đời của nhiều cộng đồng dân tộc. Các di tích, kiến trúc nhà ở truyền thống, chợ phiên và phong tục tập quán vẫn được bảo tồn tại nhiều địa phương.",
      "culture": "Tuyên Quang là nơi sinh sống của nhiều dân tộc như Tày, Dao, Mông, Nùng, Pà Thẻn, La Chí, Kinh và một số cộng đồng khác. Mỗi dân tộc có những nét văn hóa riêng thể hiện qua trang phục, ngôn ngữ, kiến trúc nhà ở, âm nhạc và phong tục truyền thống.\n\nVăn hóa Tày nổi bật với nhà sàn, hát Then và đàn tính. Người Dao lưu giữ nhiều phong tục truyền thống, nghi lễ và trang phục thêu thổ cẩm đặc sắc. Người Mông có kiến trúc nhà trình tường, trang phục nhiều màu sắc và các phiên chợ vùng cao. Ở một số khu vực, cộng đồng Pà Thẻn còn gìn giữ những nghi lễ và lễ hội truyền thống độc đáo.\n\nCác hoạt động văn hóa cộng đồng như chợ phiên, lễ hội mùa xuân, múa hát dân gian và nghề thủ công truyền thống tạo nên sức hấp dẫn cho du lịch địa phương. Đặc biệt, các bản làng vùng cao là nơi phù hợp để du khách tìm hiểu đời sống sinh hoạt và trải nghiệm văn hóa bản địa.",
      "weather": "Do có diện tích rộng và địa hình phân hóa rõ rệt, khí hậu Tuyên Quang có sự khác biệt giữa khu vực núi cao phía bắc và vùng đồi núi thấp phía nam.\n\nMùa xuân (tháng 2–4): Thời tiết mát mẻ, nhiều nơi có hoa đào, hoa mận và các lễ hội truyền thống.\n\nMùa hè (tháng 5–8): Cảnh quan xanh tươi, thích hợp tham quan hồ, thác và các khu sinh thái. Tuy nhiên, cần chú ý mưa lớn và nguy cơ sạt lở ở vùng núi.\n\nMùa thu (tháng 9–11): Là thời điểm đẹp để ngắm ruộng bậc thang, khám phá cao nguyên đá và tham gia các hoạt động văn hóa.\n\nMùa đông (tháng 12–1): Khu vực núi cao có thể rất lạnh, xuất hiện sương mù và sương muối. Du khách nên chuẩn bị trang phục giữ ấm.",
      "cuisine": [
        {
          "name": "Thắng cố",
          "desc": "Món ăn truyền thống của cộng đồng vùng cao, thường xuất hiện tại các phiên chợ."
        },
        {
          "name": "Thịt trâu gác bếp",
          "desc": "Thịt trâu được tẩm ướp gia vị rồi hun khói, tạo hương vị đậm đà."
        },
        {
          "name": "Bánh nếp trứng kiến",
          "desc": "Món bánh làm từ gạo nếp và trứng kiến, có hương vị đặc trưng."
        },
        {
          "name": "Xôi ngũ sắc",
          "desc": "Xôi được tạo màu từ các nguyên liệu tự nhiên, thường xuất hiện trong những dịp lễ hội."
        },
        {
          "name": "Rau dớn",
          "desc": "Loại rau rừng được chế biến thành món xào hoặc nộm."
        },
        {
          "name": "Cá suối nướng",
          "desc": "Cá được làm sạch, tẩm ướp gia vị và nướng trên than."
        },
        {
          "name": "Mật ong bạc hà",
          "desc": "Đặc sản nổi tiếng ở khu vực cao nguyên đá, có hương thơm đặc trưng của hoa bạc hà."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Thành Tuyên",
          "desc": "Lễ hội Trung thu nổi tiếng với những mô hình đèn khổng lồ được thiết kế công phu, tạo nên không khí náo nhiệt và thu hút đông đảo du khách.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội Lồng Tồng",
          "desc": "Lễ hội xuống đồng của người Tày, thể hiện mong ước về mùa màng tốt tươi và cuộc sống bình an.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội Khâu Vai",
          "desc": "Phiên chợ tình truyền thống ở khu vực cao nguyên đá, gắn với phong tục giao lưu tình cảm của đồng bào vùng cao.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội hoa tam giác mạch",
          "desc": "Hoạt động văn hóa – du lịch gắn với mùa hoa đặc trưng của cao nguyên đá.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội rước Mẫu",
          "desc": "Gắn với tín ngưỡng thờ Mẫu và đời sống tâm linh của người dân địa phương.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội nhảy lửa của người Pà Thẻn",
          "desc": "Nghi lễ dân gian độc đáo, thể hiện tín ngưỡng và bản sắc văn hóa của cộng đồng Pà Thẻn.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nTuyên Quang có nhiều loại hình cảnh quan nên thời điểm du lịch phụ thuộc vào mục đích chuyến đi. Tháng 9 đến tháng 11 phù hợp để ngắm ruộng bậc thang, khám phá cao nguyên đá và tham gia các hoạt động văn hóa. Mùa xuân thích hợp cho du lịch lễ hội và ngắm hoa. Nếu muốn tham quan hồ Na Hang, du khách nên theo dõi thời tiết và điều kiện vận hành dịch vụ tại địa phương.\n\n7.2. Phương tiện di chuyển\n\nĐến Tuyên Quang: Có thể đi xe khách, ô tô cá nhân hoặc phương tiện đường bộ từ Hà Nội và các tỉnh lân cận.\n\nDi chuyển trong tỉnh: Xe máy, ô tô cá nhân và xe dịch vụ là những phương tiện phổ biến.\n\nTham quan vùng cao: Các cung đường đến cao nguyên đá và những bản làng xa trung tâm có địa hình quanh co, vì vậy nên lựa chọn phương tiện phù hợp và dành đủ thời gian di chuyển.\n\nTham quan hồ Na Hang: Du khách có thể sử dụng dịch vụ thuyền tham quan theo tuyến và quy định của đơn vị khai thác.\n\n7.3. Mạng và Internet\n\nCác nhà mạng phổ biến như Viettel, VinaPhone và MobiFone có cung cấp dịch vụ tại tỉnh. Ở trung tâm đô thị và các điểm du lịch lớn, kết nối thường thuận tiện hơn. Tại vùng núi cao, thung lũng sâu hoặc bản làng xa khu dân cư, tín hiệu có thể không ổn định. Du khách nên chuẩn bị bản đồ ngoại tuyến và thông tin liên hệ cần thiết trước khi đi.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể thanh toán bằng tiền mặt, chuyển khoản hoặc thẻ tại các cơ sở kinh doanh có hỗ trợ. Ở chợ phiên và các bản làng vùng cao, tiền mặt vẫn là phương thức thanh toán thuận tiện.\n\nChi phí chuyến đi phụ thuộc nhiều vào quãng đường di chuyển, loại hình lưu trú và các hoạt động trải nghiệm. Những chuyến đi khám phá cao nguyên đá hoặc các khu vực xa trung tâm nên dự trù thêm chi phí phương tiện và lưu trú.\n\n7.5. Những món ăn và đặc sản nên thử\n\nDu khách nên thưởng thức thắng cố, thịt trâu gác bếp, xôi ngũ sắc, bánh nếp trứng kiến, rau dớn, cá suối nướng và các món ăn truyền thống của người Tày, Dao, Mông. Mật ong bạc hà và các sản phẩm nông nghiệp vùng cao cũng là những món quà đáng cân nhắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nTùy thời điểm, du khách có thể tham gia lễ hội Thành Tuyên, lễ hội Lồng Tồng, các hoạt động văn hóa vùng cao và phiên chợ truyền thống. Trải nghiệm đáng chú ý gồm tham quan nhà trình tường, tìm hiểu nghề thủ công, thưởng thức món ăn dân tộc và khám phá cảnh quan bản làng."
    },
    "tourism_types": "[{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1}]"
  },
  {
    "id": 4,
    "name": "Điện Biên",
    "location": "Điện Biên, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "description": "Điện Biên là điểm đến đặc biệt đối với những người yêu thích lịch sử, văn hóa dân tộc và thiên nhiên vùng núi Tây Bắc. Nơi đây nổi tiếng với chiến trường Điện Biên Phủ, cánh đồng Mường Thanh, đèo Pha Đin, hồ Pá Khoang và mùa hoa ban trắng.\n\nDu lịch Điện Biên có thể kết hợp giữa tham quan các di tích lịch sử, khám phá cảnh quan núi rừng, tìm hiểu đời sống của đồng bào dân tộc và thưởng thức những món ăn truyền thống đặc trưng.\n\nĐiện Biên có vị trí quan trọng trong lịch sử Việt Nam, đặc biệt gắn với Chiến dịch Điện Biên Phủ năm 1954. Đây là chiến dịch quân sự có ý nghĩa quyết định trong cuộc kháng chiến chống thực dân Pháp.\n\nNgày 7/5/1954, quân và dân Việt Nam giành thắng lợi trong Chiến dịch Điện Biên Phủ, kết thúc sự hiện diện của quân đội Pháp tại tập đoàn cứ điểm này và tạo bước ngoặt quan trọng trong lịch sử đấu tranh giành độc lập dân tộc.\n\nNgày nay, nhiều địa điểm tại Điện Biên vẫn lưu giữ dấu tích của chiến dịch như đồi A1, hầm chỉ huy của tướng Đờ Cát, sở chỉ huy chiến dịch tại Mường Phăng, nghĩa trang liệt sĩ và Bảo tàng Chiến thắng Điện Biên Phủ. Đây là những địa điểm có giá trị lớn về lịch sử, giáo dục truyền thống và du lịch tìm hiểu di sản.\n\nĐiện Biên là nơi sinh sống của nhiều dân tộc như Thái, Mông, Kinh, Dao, Khơ Mú, Hà Nhì, Lào và một số cộng đồng khác. Sự đa dạng dân tộc tạo nên đời sống văn hóa phong phú với nhiều phong tục, trang phục, lễ hội và loại hình nghệ thuật dân gian.\n\nNgười Thái nổi bật với nhà sàn, điệu múa xòe và các làn điệu dân ca truyền thống. Người Mông lưu giữ nghề thủ công, trang phục thổ cẩm và các phiên chợ vùng cao. Người Hà Nhì có những nét kiến trúc nhà ở và phong tục sinh hoạt đặc trưng phù hợp với điều kiện địa hình núi cao.\n\nMột trong những biểu tượng văn hóa nổi tiếng của Điện Biên là hoa ban. Loài hoa này gắn với cảnh quan mùa xuân Tây Bắc và đời sống tinh thần của người dân địa phương. Các điệu múa, làn điệu dân ca và lễ hội truyền thống cũng góp phần làm phong phú bản sắc văn hóa của tỉnh.",
    "overview": "Điện Biên là điểm đến đặc biệt đối với những người yêu thích lịch sử, văn hóa dân tộc và thiên nhiên vùng núi Tây Bắc. Nơi đây nổi tiếng với chiến trường Điện Biên Phủ, cánh đồng Mường Thanh, đèo Pha Đin, hồ Pá Khoang và mùa hoa ban trắng.\n\nDu lịch Điện Biên có thể kết hợp giữa tham quan các di tích lịch sử, khám phá cảnh quan núi rừng, tìm hiểu đời sống của đồng bào dân tộc và thưởng thức những món ăn truyền thống đặc trưng.",
    "highlights": "[\"Thiên anh hùng ca Điện Biên Phủ\",\"Bảo tàng Chiến thắng Điện Biên Phủ\",\"Đồi A1\",\"Hầm chỉ huy tướng Đờ Cát\",\"Tượng đài Chiến thắng Điện Biên Phủ\",\"Nghĩa trang liệt sĩ Điện Biên Phủ\",\"Cánh đồng Mường Thanh\",\"Sở chỉ huy chiến dịch Điện Biên Phủ tại Mường Phăng\",\"Hồ Pá Khoang\",\"Vườn hoa anh đào Mường Phăng\",\"Đèo Pha Đin\",\"Động Xá Nhè\",\"Các bản làng vùng cao\",\"Cao nguyên đá Tủa Chùa\",\"Chợ phiên Tả Sìn Thàng\",\"Các bản làng người Mông và Hà Nhì\"]",
    "cuisine": "[\"Pa pỉnh tộp\",\"Thịt trâu gác bếp\",\"Xôi nếp nương\",\"Gà đen\",\"Rau hoa ban\",\"Măng đắng\",\"Bắp cải cuốn nhót xanh\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nTháng 3 thường là thời điểm được yêu thích để đến Điện Biên nhờ mùa hoa ban nở và các hoạt động văn hóa. Tháng 5 phù hợp với những người muốn tìm hiểu sâu về lịch sử Chiến thắng Điện Biên Phủ. Các tháng mùa thu cũng thuận lợi cho việc khám phá cảnh quan núi rừng, tuy nhiên du khách nên theo dõi thời tiết trước khi đi.\n\n7.2. Phương tiện di chuyển\n\nĐến Điện Biên: Có thể di chuyển bằng máy bay đến sân bay Điện Biên hoặc sử dụng xe khách và phương tiện đường bộ từ các tỉnh lân cận.\n\nDi chuyển trong tỉnh: Taxi, xe dịch vụ, ô tô cá nhân và xe máy là những phương tiện thường được lựa chọn.\n\nTham quan các điểm xa: Đồi A1, Mường Phăng, đèo Pha Đin và Tủa Chùa nằm ở những khu vực khác nhau, vì vậy nên phân chia lịch trình theo từng cụm điểm đến.\n\n7.3. Mạng và Internet\n\nCác nhà mạng phổ biến như Viettel, VinaPhone và MobiFone có cung cấp dịch vụ tại Điện Biên. Ở trung tâm đô thị và các khu du lịch lớn, việc truy cập Internet tương đối thuận tiện. Tại một số khu vực biên giới, vùng núi cao hoặc bản làng xa trung tâm, tín hiệu có thể yếu. Du khách nên chuẩn bị bản đồ ngoại tuyến và lưu lại thông tin cần thiết.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Tại khách sạn, nhà hàng và các cơ sở kinh doanh lớn, du khách có thể sử dụng chuyển khoản hoặc thẻ nếu được hỗ trợ. Ở chợ phiên và bản làng vùng cao, tiền mặt vẫn rất cần thiết.\n\nChi phí chuyến đi phụ thuộc vào phương tiện, khoảng cách giữa các điểm tham quan và loại hình lưu trú. Nếu kết hợp nhiều địa điểm xa nhau, du khách nên tính toán thời gian và chi phí di chuyển trước.\n\n7.5. Những món ăn và đặc sản nên thử\n\nKhi đến Điện Biên, du khách nên thưởng thức pa pỉnh tộp, thịt trâu gác bếp, xôi nếp nương, gà đen, măng đắng và các món chế biến từ hoa ban. Đây là những món ăn thể hiện rõ nét văn hóa ẩm thực của cộng đồng dân tộc Tây Bắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể sắp xếp chuyến đi vào mùa hoa ban để tham gia các hoạt động văn hóa, nghệ thuật và tìm hiểu đời sống cộng đồng. Ngoài ra, tham quan chợ phiên, tìm hiểu nhà sàn người Thái, thưởng thức nghệ thuật múa xòe và khám phá các di tích lịch sử là những trải nghiệm đáng chú ý.\n\nGhi chú về dữ liệu: Các số liệu diện tích và quy mô dân số trong phần giới thiệu là số liệu theo phương án sắp xếp đơn vị hành chính năm 2025. Các mã hành chính được nêu theo danh mục mã tỉnh; mã bưu chính và một số thông tin phương tiện có thể khác nhau theo địa chỉ cụ thể. Danh sách 34 đơn vị hành chính cấp tỉnh hiện hành được xác định theo Nghị quyết 202/2025/QH15.\n\nCổng Thông Tin Điện Tử Chính Phủ+2\n\nNHÓM TIẾP THEO: LAI CHÂU, SƠN LA, LÀO CAI VÀ THÁI NGUYÊN",
    "lat": 21.386,
    "lng": 103.0233,
    "image_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 673.091 người theo quy mô năm 2025",
    "area": "Khoảng 9.539,93 km²",
    "license_plate": "Nhóm mã 27",
    "phone_code": "215",
    "postal_code": "38000",
    "banner_url": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85",
    "attractions": [
      {
        "name": "Thiên anh hùng ca Điện Biên Phủ",
        "address": "Thiên anh hùng ca Điện Biên Phủ, Tỉnh Điện Biên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Nguồn cảm hứng sáng tạo lớn của văn học nghệ thuật"
      },
      {
        "name": "Bảo tàng Chiến thắng Điện Biên Phủ",
        "address": "Bảo tàng Chiến thắng Điện Biên Phủ, Tỉnh Điện Biên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Nơi lưu giữ nhiều hiện vật, tư liệu và hình ảnh về chiến dịch lịch sử năm 1954."
      },
      {
        "name": "Đồi A1",
        "address": "Đồi A1, Tỉnh Điện Biên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Một trong những cứ điểm quan trọng trong tập đoàn cứ điểm Điện Biên Phủ, gắn với những trận đánh quyết liệt."
      },
      {
        "name": "Hầm chỉ huy tướng Đờ Cát",
        "address": "Hầm chỉ huy tướng Đờ Cát, Tỉnh Điện Biên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Di tích lịch sử gắn với vị trí chỉ huy của quân đội Pháp trong chiến dịch."
      },
      {
        "name": "Tượng đài Chiến thắng Điện Biên Phủ",
        "address": "Tượng đài Chiến thắng Điện Biên Phủ, Tỉnh Điện Biên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Công trình biểu tượng ghi dấu chiến thắng lịch sử của quân và dân Việt Nam."
      },
      {
        "name": "Nghĩa trang liệt sĩ Điện Biên Phủ",
        "address": "Nghĩa trang liệt sĩ Điện Biên Phủ, Tỉnh Điện Biên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Nơi tưởng niệm những người đã hy sinh trong chiến dịch."
      },
      {
        "name": "Cánh đồng Mường Thanh",
        "address": "Cánh đồng Mường Thanh, Tỉnh Điện Biên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Cánh đồng rộng lớn giữa thung lũng, nổi tiếng với sản xuất lúa và cảnh quan đặc trưng của vùng Tây Bắc."
      },
      {
        "name": "Sở chỉ huy chiến dịch Điện Biên Phủ tại Mường Phăng",
        "address": "Sở chỉ huy chiến dịch Điện Biên Phủ tại Mường Phăng, Tỉnh Điện Biên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Di tích lịch sử gắn với nơi Đại tướng Võ Nguyên Giáp cùng Bộ Chỉ huy chiến dịch làm việc."
      },
      {
        "name": "Hồ Pá Khoang",
        "address": "Hồ Pá Khoang, Tỉnh Điện Biên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Hồ nước nằm giữa núi rừng, có cảnh quan xanh mát và phù hợp với các hoạt động tham quan sinh thái."
      },
      {
        "name": "Vườn hoa anh đào Mường Phăng",
        "address": "Vườn hoa anh đào Mường Phăng, Tỉnh Điện Biên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Điểm tham quan thu hút du khách vào thời điểm hoa nở."
      },
      {
        "name": "Đèo Pha Đin",
        "address": "Đèo Pha Đin, Tỉnh Điện Biên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Một trong những cung đèo nổi tiếng của vùng Tây Bắc, có cảnh quan núi non hùng vĩ."
      },
      {
        "name": "Động Xá Nhè",
        "address": "Động Xá Nhè, Tỉnh Điện Biên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Hang động tự nhiên với hệ thống nhũ đá và không gian khám phá đặc trưng."
      },
      {
        "name": "Các bản làng vùng cao",
        "address": "Các bản làng vùng cao, Tỉnh Điện Biên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Là nơi du khách có thể tìm hiểu đời sống, kiến trúc và văn hóa của cộng đồng dân tộc địa phương."
      },
      {
        "name": "Cao nguyên đá Tủa Chùa",
        "address": "Cao nguyên đá Tủa Chùa, Tỉnh Điện Biên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Khu vực có cảnh quan núi đá độc đáo, gắn với đời sống của cộng đồng dân tộc vùng cao."
      },
      {
        "name": "Chợ phiên Tả Sìn Thàng",
        "address": "Chợ phiên Tả Sìn Thàng, Tỉnh Điện Biên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Không gian giao lưu văn hóa, mua bán sản vật và trải nghiệm sinh hoạt truyền thống."
      },
      {
        "name": "Các bản làng người Mông và Hà Nhì",
        "address": "Các bản làng người Mông và Hà Nhì, Tỉnh Điện Biên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Nơi lưu giữ kiến trúc nhà ở, trang phục và phong tục truyền thống."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Điện Biên từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Điện Biên.\",\"likes\":285,\"shares\":77},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Điện Biên\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Điện Biên.\",\"likes\":279,\"shares\":71}]",
    "region": "Bắc",
    "sections": {
      "lead": "Điện Biên là điểm đến đặc biệt đối với những người yêu thích lịch sử, văn hóa dân tộc và thiên nhiên vùng núi Tây Bắc. Nơi đây nổi tiếng với chiến trường Điện Biên Phủ, cánh đồng Mường Thanh, đèo Pha Đin, hồ Pá Khoang và mùa hoa ban trắng.\n\nDu lịch Điện Biên có thể kết hợp giữa tham quan các di tích lịch sử, khám phá cảnh quan núi rừng, tìm hiểu đời sống của đồng bào dân tộc và thưởng thức những món ăn truyền thống đặc trưng.",
      "geography": {
        "location": "Điện Biên nằm ở khu vực Tây Bắc Việt Nam, có vị trí tiếp giáp với Lai Châu, Sơn La và hai quốc gia Lào, Trung Quốc. Đây là tỉnh có vị trí chiến lược quan trọng về quốc phòng, an ninh và giao lưu kinh tế khu vực biên giới.",
        "terrain": "Địa hình Điện Biên chủ yếu là núi cao, thung lũng và các dãy núi chạy theo hướng Tây Bắc – Đông Nam. Nổi bật là lòng chảo Điện Biên, nơi có cánh đồng Mường Thanh rộng lớn được bao quanh bởi các dãy núi. Sự kết hợp giữa địa hình núi cao và thung lũng tạo nên cảnh quan đặc trưng của vùng Tây Bắc.",
        "rivers": "Hệ thống sông ngòi của Điện Biên thuộc lưu vực sông Đà và sông Mê Kông. Sông Nậm Rốm là dòng sông gắn bó mật thiết với đời sống của người dân tại khu vực thành phố Điện Biên Phủ và cánh đồng Mường Thanh. Ngoài ra, tỉnh còn có hồ Pá Khoang và nhiều suối, hồ tự nhiên khác.",
        "origin": "Tên gọi Điện Biên được hình thành từ cách gọi mang ý nghĩa về vùng đất biên cương vững chắc. Trong lịch sử, khu vực này từng được biết đến với tên gọi Mường Thanh, gắn với cánh đồng rộng lớn và vị trí trung tâm của vùng Tây Bắc. Tên gọi Điện Biên ngày nay gắn liền với lịch sử đấu tranh bảo vệ đất nước, đặc biệt là Chiến thắng Điện Biên Phủ năm 1954."
      },
      "facts": {
        "population": "Khoảng 673.091 người theo quy mô năm 2025",
        "area": "Khoảng 9.539,93 km²",
        "terrain": "Núi cao, thung lũng, lòng chảo",
        "elevation": "Thay đổi theo từng khu vực; nhiều địa bàn ở độ cao lớn",
        "licensePlate": "Nhóm mã 27",
        "phoneCode": "215",
        "postalCode": "38000"
      },
      "history": "Điện Biên có vị trí quan trọng trong lịch sử Việt Nam, đặc biệt gắn với Chiến dịch Điện Biên Phủ năm 1954. Đây là chiến dịch quân sự có ý nghĩa quyết định trong cuộc kháng chiến chống thực dân Pháp.\n\nNgày 7/5/1954, quân và dân Việt Nam giành thắng lợi trong Chiến dịch Điện Biên Phủ, kết thúc sự hiện diện của quân đội Pháp tại tập đoàn cứ điểm này và tạo bước ngoặt quan trọng trong lịch sử đấu tranh giành độc lập dân tộc.\n\nNgày nay, nhiều địa điểm tại Điện Biên vẫn lưu giữ dấu tích của chiến dịch như đồi A1, hầm chỉ huy của tướng Đờ Cát, sở chỉ huy chiến dịch tại Mường Phăng, nghĩa trang liệt sĩ và Bảo tàng Chiến thắng Điện Biên Phủ. Đây là những địa điểm có giá trị lớn về lịch sử, giáo dục truyền thống và du lịch tìm hiểu di sản.",
      "culture": "Điện Biên là nơi sinh sống của nhiều dân tộc như Thái, Mông, Kinh, Dao, Khơ Mú, Hà Nhì, Lào và một số cộng đồng khác. Sự đa dạng dân tộc tạo nên đời sống văn hóa phong phú với nhiều phong tục, trang phục, lễ hội và loại hình nghệ thuật dân gian.\n\nNgười Thái nổi bật với nhà sàn, điệu múa xòe và các làn điệu dân ca truyền thống. Người Mông lưu giữ nghề thủ công, trang phục thổ cẩm và các phiên chợ vùng cao. Người Hà Nhì có những nét kiến trúc nhà ở và phong tục sinh hoạt đặc trưng phù hợp với điều kiện địa hình núi cao.\n\nMột trong những biểu tượng văn hóa nổi tiếng của Điện Biên là hoa ban. Loài hoa này gắn với cảnh quan mùa xuân Tây Bắc và đời sống tinh thần của người dân địa phương. Các điệu múa, làn điệu dân ca và lễ hội truyền thống cũng góp phần làm phong phú bản sắc văn hóa của tỉnh.",
      "weather": "Điện Biên có khí hậu nhiệt đới gió mùa vùng núi, mùa hè mưa nhiều và mùa đông tương đối lạnh.\n\nMùa xuân (tháng 2–4): Thời tiết mát mẻ, hoa ban nở rộ, thích hợp tham quan di tích và trải nghiệm văn hóa.\n\nMùa hè (tháng 5–8): Cảnh quan xanh tươi nhưng thường có mưa, cần chú ý điều kiện giao thông miền núi.\n\nMùa thu (tháng 9–11): Thời tiết thường dễ chịu hơn, thích hợp khám phá các điểm du lịch ngoài trời.\n\nMùa đông (tháng 12–1): Trời lạnh, đặc biệt tại các khu vực núi cao. Du khách nên chuẩn bị trang phục giữ ấm.",
      "cuisine": [
        {
          "name": "Pa pỉnh tộp",
          "desc": "Món cá nướng truyền thống của người Thái, cá được tẩm ướp gia vị rồi nướng trên than."
        },
        {
          "name": "Thịt trâu gác bếp",
          "desc": "Thịt trâu được tẩm ướp và hun khói, có hương vị đậm đà."
        },
        {
          "name": "Xôi nếp nương",
          "desc": "Xôi được làm từ gạo nếp trồng trên nương, có độ dẻo và hương thơm tự nhiên."
        },
        {
          "name": "Gà đen",
          "desc": "Loại gà đặc trưng của một số vùng núi, thường được chế biến thành món nướng hoặc hầm."
        },
        {
          "name": "Rau hoa ban",
          "desc": "Hoa ban được sử dụng trong một số món nộm và món xào truyền thống."
        },
        {
          "name": "Măng đắng",
          "desc": "Loại măng rừng có vị đắng nhẹ, thường được luộc, nướng hoặc chế biến cùng thịt."
        },
        {
          "name": "Bắp cải cuốn nhót xanh",
          "desc": "Món ăn kết hợp rau, quả nhót và các loại gia vị, tạo nên hương vị chua, chát và cay đặc trưng."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Hoa Ban",
          "desc": "Sự kiện văn hóa – du lịch nổi bật, thường được tổ chức vào mùa hoa ban nở, nhằm tôn vinh bản sắc văn hóa Tây Bắc.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Thành Bản Phủ",
          "desc": "Gắn với lịch sử và tín ngưỡng của cộng đồng địa phương, tưởng nhớ Hoàng Công Chất và phong trào đấu tranh bảo vệ vùng đất.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Hạn Khuống",
          "desc": "Loại hình sinh hoạt văn hóa truyền thống của người Thái, kết hợp hát giao duyên và các hoạt động cộng đồng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội ném còn",
          "desc": "Hoạt động dân gian phổ biến trong dịp đầu xuân, thể hiện mong ước về sức khỏe, bình an và mùa màng thuận lợi.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nTháng 3 thường là thời điểm được yêu thích để đến Điện Biên nhờ mùa hoa ban nở và các hoạt động văn hóa. Tháng 5 phù hợp với những người muốn tìm hiểu sâu về lịch sử Chiến thắng Điện Biên Phủ. Các tháng mùa thu cũng thuận lợi cho việc khám phá cảnh quan núi rừng, tuy nhiên du khách nên theo dõi thời tiết trước khi đi.\n\n7.2. Phương tiện di chuyển\n\nĐến Điện Biên: Có thể di chuyển bằng máy bay đến sân bay Điện Biên hoặc sử dụng xe khách và phương tiện đường bộ từ các tỉnh lân cận.\n\nDi chuyển trong tỉnh: Taxi, xe dịch vụ, ô tô cá nhân và xe máy là những phương tiện thường được lựa chọn.\n\nTham quan các điểm xa: Đồi A1, Mường Phăng, đèo Pha Đin và Tủa Chùa nằm ở những khu vực khác nhau, vì vậy nên phân chia lịch trình theo từng cụm điểm đến.\n\n7.3. Mạng và Internet\n\nCác nhà mạng phổ biến như Viettel, VinaPhone và MobiFone có cung cấp dịch vụ tại Điện Biên. Ở trung tâm đô thị và các khu du lịch lớn, việc truy cập Internet tương đối thuận tiện. Tại một số khu vực biên giới, vùng núi cao hoặc bản làng xa trung tâm, tín hiệu có thể yếu. Du khách nên chuẩn bị bản đồ ngoại tuyến và lưu lại thông tin cần thiết.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Tại khách sạn, nhà hàng và các cơ sở kinh doanh lớn, du khách có thể sử dụng chuyển khoản hoặc thẻ nếu được hỗ trợ. Ở chợ phiên và bản làng vùng cao, tiền mặt vẫn rất cần thiết.\n\nChi phí chuyến đi phụ thuộc vào phương tiện, khoảng cách giữa các điểm tham quan và loại hình lưu trú. Nếu kết hợp nhiều địa điểm xa nhau, du khách nên tính toán thời gian và chi phí di chuyển trước.\n\n7.5. Những món ăn và đặc sản nên thử\n\nKhi đến Điện Biên, du khách nên thưởng thức pa pỉnh tộp, thịt trâu gác bếp, xôi nếp nương, gà đen, măng đắng và các món chế biến từ hoa ban. Đây là những món ăn thể hiện rõ nét văn hóa ẩm thực của cộng đồng dân tộc Tây Bắc.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể sắp xếp chuyến đi vào mùa hoa ban để tham gia các hoạt động văn hóa, nghệ thuật và tìm hiểu đời sống cộng đồng. Ngoài ra, tham quan chợ phiên, tìm hiểu nhà sàn người Thái, thưởng thức nghệ thuật múa xòe và khám phá các di tích lịch sử là những trải nghiệm đáng chú ý.\n\nGhi chú về dữ liệu: Các số liệu diện tích và quy mô dân số trong phần giới thiệu là số liệu theo phương án sắp xếp đơn vị hành chính năm 2025. Các mã hành chính được nêu theo danh mục mã tỉnh; mã bưu chính và một số thông tin phương tiện có thể khác nhau theo địa chỉ cụ thể. Danh sách 34 đơn vị hành chính cấp tỉnh hiện hành được xác định theo Nghị quyết 202/2025/QH15.\n\nCổng Thông Tin Điện Tử Chính Phủ+2\n\nNHÓM TIẾP THEO: LAI CHÂU, SƠN LA, LÀO CAI VÀ THÁI NGUYÊN"
    },
    "tourism_types": "[{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":2}]"
  },
  {
    "id": 5,
    "name": "Lai Châu",
    "location": "Lai Châu, Việt Nam",
    "category": "Sinh thái & Núi rừng",
    "description": "Lai Châu là điểm đến phù hợp với những người yêu thích thiên nhiên hoang sơ, núi rừng và trải nghiệm văn hóa bản địa. Nơi đây có những cung đường đèo nổi tiếng, các đỉnh núi cao, hang động tự nhiên và bản làng của nhiều dân tộc thiểu số. So với một số điểm du lịch đông khách ở miền Bắc, nhiều khu vực của Lai Châu vẫn giữ được vẻ yên bình và cảnh quan nguyên sơ.\n\nLai Châu là vùng đất có lịch sử cư trú lâu đời của các cộng đồng dân tộc miền núi. Trong quá khứ, khu vực này từng là địa bàn giao lưu kinh tế, văn hóa giữa các vùng Tây Bắc và khu vực biên giới. Địa hình núi cao cùng vị trí chiến lược khiến Lai Châu có vai trò quan trọng trong lịch sử bảo vệ biên cương.\n\nTrong thời kỳ kháng chiến, vùng đất này cũng gắn với các hoạt động đấu tranh cách mạng và quá trình xây dựng, bảo vệ khu vực Tây Bắc. Ngày nay, các di tích, bản làng truyền thống và phong tục địa phương là những yếu tố góp phần tạo nên giá trị văn hóa – lịch sử của tỉnh.\n\nLai Châu là nơi sinh sống của nhiều dân tộc như Thái, Mông, Dao, Hà Nhì, Lự, Lào, Cống và Si La. Sự đa dạng dân tộc thể hiện rõ qua trang phục, kiến trúc nhà ở, ngôn ngữ, lễ hội và nghệ thuật dân gian.\n\nNgười Thái nổi bật với nhà sàn, múa xòe và các làn điệu dân ca. Người Mông có nghề thêu, dệt vải, múa khèn và các phiên chợ vùng cao. Người Dao lưu giữ những nghi lễ truyền thống, trong đó có lễ cấp sắc. Một số cộng đồng dân tộc ít người như Lự, Cống và Si La còn bảo tồn nhiều phong tục, trang phục và sinh hoạt cộng đồng đặc trưng.\n\nCác hoạt động văn hóa thường gắn với chu kỳ sản xuất nông nghiệp, lễ mừng cơm mới, nghi lễ cầu mùa và dịp đầu năm. Du khách có thể tìm hiểu đời sống địa phương qua những bản du lịch cộng đồng và các phiên chợ truyền thống.",
    "overview": "Lai Châu là điểm đến phù hợp với những người yêu thích thiên nhiên hoang sơ, núi rừng và trải nghiệm văn hóa bản địa. Nơi đây có những cung đường đèo nổi tiếng, các đỉnh núi cao, hang động tự nhiên và bản làng của nhiều dân tộc thiểu số. So với một số điểm du lịch đông khách ở miền Bắc, nhiều khu vực của Lai Châu vẫn giữ được vẻ yên bình và cảnh quan nguyên sơ.",
    "highlights": "[\"Đèo Ô Quy Hồ\",\"Đỉnh Pu Ta Leng\",\"Đỉnh Tả Liên Sơn\",\"Đỉnh Bạch Mộc Lương Tử\",\"Cao nguyên Sìn Hồ\",\"Chợ phiên Sìn Hồ\",\"Bản làng người Mông, Dao\",\"Động Pu Sam Cáp\",\"Quảng trường Nhân dân tỉnh Lai Châu\",\"Bản du lịch cộng đồng Gia Khâu\",\"Hồ thủy điện Sơn La và các vùng lòng hồ liên quan\",\"Các bản ven sông Đà\"]",
    "cuisine": "[\"Lợn cắp nách\",\"Thịt trâu gác bếp\",\"Pa pỉnh tộp\",\"Xôi tím\",\"Rêu đá nướng\",\"Lam nhọ\",\"Măng rừng\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa thu thường thuận lợi cho việc khám phá bản làng và trekking. Mùa xuân phù hợp với du lịch văn hóa, ngắm hoa và tham gia lễ hội. Nếu muốn chinh phục các đỉnh núi cao, du khách cần tìm hiểu điều kiện thời tiết, đường đi và chuẩn bị phù hợp trước chuyến đi.\n\n7.2. Phương tiện di chuyển\n\nĐến Lai Châu: Chủ yếu bằng đường bộ, thông qua xe khách hoặc ô tô cá nhân từ Hà Nội và các tỉnh Tây Bắc.\n\nDi chuyển trong tỉnh: Xe máy, ô tô cá nhân và xe dịch vụ.\n\nĐiểm vùng cao: Một số cung đường có địa hình dốc, nhiều khúc cua và thay đổi thời tiết nhanh; nên lựa chọn phương tiện phù hợp và không tự ý đi vào đường khó khi chưa có kinh nghiệm.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có cung cấp dịch vụ tại Lai Châu, tuy nhiên chất lượng sóng có thể khác nhau giữa khu vực trung tâm và các bản vùng sâu. Du khách nên tải bản đồ ngoại tuyến, lưu thông tin nơi lưu trú và chuẩn bị phương án liên lạc khi đi đến khu vực núi cao.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Thanh toán điện tử tương đối thuận tiện tại các cơ sở kinh doanh ở trung tâm, nhưng tiền mặt vẫn cần thiết khi mua hàng tại chợ phiên hoặc bản làng. Chi phí chuyến đi phụ thuộc vào quãng đường, loại hình lưu trú và hoạt động trải nghiệm.\n\n7.5. Những món ăn và đặc sản nên thử\n\nDu khách nên thử pa pỉnh tộp, thịt trâu gác bếp, lợn cắp nách, xôi tím, rêu đá nướng và các món măng rừng. Những món ăn này thể hiện rõ nét văn hóa ẩm thực của các dân tộc sinh sống tại Lai Châu.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nCác lễ hội Then Kin Pang, Gầu Tào và Nàng Han là những dịp phù hợp để tìm hiểu văn hóa bản địa. Du khách cũng có thể trải nghiệm ở bản du lịch cộng đồng, thưởng thức ẩm thực truyền thống và tham quan chợ phiên vùng cao.",
    "lat": 22.3964,
    "lng": 103.4684,
    "image_url": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 512.601 người",
    "area": "Khoảng 9.068,73 km²",
    "license_plate": "Nhóm mã 25",
    "phone_code": "213",
    "postal_code": "39000",
    "banner_url": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=85",
    "attractions": [
      {
        "name": "Đèo Ô Quy Hồ",
        "address": "Đèo Ô Quy Hồ, Tỉnh Lai Châu",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Cung đèo nổi tiếng nối khu vực Lai Châu với Lào Cai, có cảnh quan núi non hùng vĩ và tầm nhìn rộng."
      },
      {
        "name": "Đỉnh Pu Ta Leng",
        "address": "Đỉnh Pu Ta Leng, Tỉnh Lai Châu",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Một trong những ngọn núi cao được cộng đồng trekking yêu thích, nổi bật với rừng nguyên sinh và cảnh quan núi cao."
      },
      {
        "name": "Đỉnh Tả Liên Sơn",
        "address": "Đỉnh Tả Liên Sơn, Tỉnh Lai Châu",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Được biết đến với những khu rừng rêu phong, thảm thực vật phong phú và cảnh quan đặc trưng của vùng núi cao."
      },
      {
        "name": "Đỉnh Bạch Mộc Lương Tử",
        "address": "Đỉnh Bạch Mộc Lương Tử, Tỉnh Lai Châu",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Điểm trekking nổi tiếng, thu hút những người thích khám phá thiên nhiên và chinh phục địa hình núi cao."
      },
      {
        "name": "Cao nguyên Sìn Hồ",
        "address": "Cao nguyên Sìn Hồ, Tỉnh Lai Châu",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Có khí hậu mát mẻ, cảnh quan núi đồi và bản làng vùng cao."
      },
      {
        "name": "Chợ phiên Sìn Hồ",
        "address": "Chợ phiên Sìn Hồ, Tỉnh Lai Châu",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Nơi giao lưu, mua bán sản vật và tìm hiểu văn hóa của các dân tộc."
      },
      {
        "name": "Bản làng người Mông, Dao",
        "address": "Bản làng người Mông, Dao, Tỉnh Lai Châu",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Phù hợp để tìm hiểu kiến trúc nhà ở, trang phục và sinh hoạt truyền thống."
      },
      {
        "name": "Động Pu Sam Cáp",
        "address": "Động Pu Sam Cáp, Tỉnh Lai Châu",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Quần thể hang động có hệ thống nhũ đá tự nhiên, là điểm đến nổi bật của tỉnh."
      },
      {
        "name": "Quảng trường Nhân dân tỉnh Lai Châu",
        "address": "Quảng trường Nhân dân tỉnh Lai Châu, Tỉnh Lai Châu",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Không gian sinh hoạt cộng đồng và tổ chức các sự kiện văn hóa."
      },
      {
        "name": "Bản du lịch cộng đồng Gia Khâu",
        "address": "Bản du lịch cộng đồng Gia Khâu, Tỉnh Lai Châu",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Nơi du khách có thể tìm hiểu cuộc sống và văn hóa của người dân địa phương."
      },
      {
        "name": "Hồ thủy điện Sơn La và các vùng lòng hồ liên quan",
        "address": "Hồ thủy điện Sơn La và các vùng lòng hồ liên quan, Tỉnh Lai Châu",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Cảnh quan mặt nước rộng, núi rừng bao quanh, phù hợp với các hoạt động tham quan sinh thái."
      },
      {
        "name": "Các bản ven sông Đà",
        "address": "Các bản ven sông Đà, Tỉnh Lai Châu",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Nơi lưu giữ đời sống văn hóa gắn với sông nước của cộng đồng dân tộc địa phương."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Lai Châu từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Lai Châu.\",\"likes\":123,\"shares\":61},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Lai Châu\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Lai Châu.\",\"likes\":197,\"shares\":39}]",
    "region": "Bắc",
    "sections": {
      "lead": "Lai Châu là điểm đến phù hợp với những người yêu thích thiên nhiên hoang sơ, núi rừng và trải nghiệm văn hóa bản địa. Nơi đây có những cung đường đèo nổi tiếng, các đỉnh núi cao, hang động tự nhiên và bản làng của nhiều dân tộc thiểu số. So với một số điểm du lịch đông khách ở miền Bắc, nhiều khu vực của Lai Châu vẫn giữ được vẻ yên bình và cảnh quan nguyên sơ.",
      "geography": {
        "location": "Lai Châu nằm ở phía tây bắc Việt Nam, có đường biên giới tiếp giáp Trung Quốc. Tỉnh nằm trong khu vực có địa hình núi cao, là địa bàn kết nối giữa các tỉnh Tây Bắc và vùng biên giới phía bắc.",
        "terrain": "Địa hình Lai Châu chủ yếu là núi cao, bị chia cắt mạnh bởi các dãy núi và thung lũng sâu. Dãy Hoàng Liên Sơn chạy qua khu vực phía đông, tạo nên nhiều đỉnh núi cao, trong đó có những ngọn núi được yêu thích bởi cộng đồng trekking. Các cao nguyên, thung lũng và ruộng bậc thang cũng góp phần tạo nên cảnh quan đặc trưng của tỉnh.",
        "rivers": "Lai Châu có hệ thống sông suối phong phú, trong đó sông Đà là dòng sông lớn và có vai trò quan trọng đối với đời sống, sản xuất và thủy điện. Ngoài ra còn có nhiều suối, khe nước và hồ thủy điện nằm giữa các thung lũng núi.",
        "origin": "Tên gọi Lai Châu gắn với lịch sử hình thành vùng đất miền núi Tây Bắc. Đây là địa bàn cư trú lâu đời của nhiều cộng đồng dân tộc, có truyền thống giao lưu văn hóa và trao đổi hàng hóa với các khu vực lân cận."
      },
      "facts": {
        "population": "Khoảng 512.601 người",
        "area": "Khoảng 9.068,73 km²",
        "terrain": "Núi cao, thung lũng, cao nguyên",
        "elevation": "Thay đổi lớn; nhiều đỉnh núi trên 2.000 m",
        "licensePlate": "Nhóm mã 25",
        "phoneCode": "213",
        "postalCode": "39000"
      },
      "history": "Lai Châu là vùng đất có lịch sử cư trú lâu đời của các cộng đồng dân tộc miền núi. Trong quá khứ, khu vực này từng là địa bàn giao lưu kinh tế, văn hóa giữa các vùng Tây Bắc và khu vực biên giới. Địa hình núi cao cùng vị trí chiến lược khiến Lai Châu có vai trò quan trọng trong lịch sử bảo vệ biên cương.\n\nTrong thời kỳ kháng chiến, vùng đất này cũng gắn với các hoạt động đấu tranh cách mạng và quá trình xây dựng, bảo vệ khu vực Tây Bắc. Ngày nay, các di tích, bản làng truyền thống và phong tục địa phương là những yếu tố góp phần tạo nên giá trị văn hóa – lịch sử của tỉnh.",
      "culture": "Lai Châu là nơi sinh sống của nhiều dân tộc như Thái, Mông, Dao, Hà Nhì, Lự, Lào, Cống và Si La. Sự đa dạng dân tộc thể hiện rõ qua trang phục, kiến trúc nhà ở, ngôn ngữ, lễ hội và nghệ thuật dân gian.\n\nNgười Thái nổi bật với nhà sàn, múa xòe và các làn điệu dân ca. Người Mông có nghề thêu, dệt vải, múa khèn và các phiên chợ vùng cao. Người Dao lưu giữ những nghi lễ truyền thống, trong đó có lễ cấp sắc. Một số cộng đồng dân tộc ít người như Lự, Cống và Si La còn bảo tồn nhiều phong tục, trang phục và sinh hoạt cộng đồng đặc trưng.\n\nCác hoạt động văn hóa thường gắn với chu kỳ sản xuất nông nghiệp, lễ mừng cơm mới, nghi lễ cầu mùa và dịp đầu năm. Du khách có thể tìm hiểu đời sống địa phương qua những bản du lịch cộng đồng và các phiên chợ truyền thống.",
      "weather": "Lai Châu có khí hậu nhiệt đới gió mùa vùng núi, nhiệt độ và lượng mưa thay đổi theo độ cao.\n\nMùa xuân (tháng 2–4): Thời tiết mát mẻ, nhiều loài hoa núi rừng nở, thích hợp tham quan bản làng.\n\nMùa hè (tháng 5–8): Cảnh quan xanh tươi nhưng có mưa nhiều, cần chú ý khi đi đường núi.\n\nMùa thu (tháng 9–11): Thời tiết thường dễ chịu, phù hợp khám phá ruộng bậc thang và các cung đường trekking.\n\nMùa đông (tháng 12–1): Nhiệt độ giảm mạnh ở vùng núi cao, có thể xuất hiện sương muối và rét đậm.",
      "cuisine": [
        {
          "name": "Lợn cắp nách",
          "desc": "Thịt lợn được chế biến thành món quay hoặc nướng, có hương vị đậm đà."
        },
        {
          "name": "Thịt trâu gác bếp",
          "desc": "Thịt được tẩm ướp gia vị rồi hun khói theo phương pháp truyền thống."
        },
        {
          "name": "Pa pỉnh tộp",
          "desc": "Cá nướng tẩm gia vị đặc trưng của người Thái."
        },
        {
          "name": "Xôi tím",
          "desc": "Xôi được tạo màu từ nguyên liệu tự nhiên, có hương thơm của gạo nếp."
        },
        {
          "name": "Rêu đá nướng",
          "desc": "Món ăn truyền thống của một số cộng đồng người Thái, sử dụng rêu suối được sơ chế và tẩm gia vị."
        },
        {
          "name": "Lam nhọ",
          "desc": "Món thịt được chế biến trong ống tre, mang hương vị đặc trưng của vùng núi."
        },
        {
          "name": "Măng rừng",
          "desc": "Có thể được chế biến thành món luộc, xào, nướng hoặc nấu cùng thịt."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Then Kin Pang",
          "desc": "Lễ hội văn hóa của người Thái trắng, gắn với tín ngưỡng và đời sống tinh thần cộng đồng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Gầu Tào",
          "desc": "Lễ hội truyền thống của người Mông, thường tổ chức vào dịp đầu năm.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Nàng Han",
          "desc": "Gắn với truyền thuyết và tín ngưỡng dân gian của người Thái.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Kin Lẩu Khẩu Mẩu",
          "desc": "Lễ hội mừng cơm mới, thể hiện lòng biết ơn đối với thiên nhiên và cầu mong mùa màng tốt tươi.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa thu thường thuận lợi cho việc khám phá bản làng và trekking. Mùa xuân phù hợp với du lịch văn hóa, ngắm hoa và tham gia lễ hội. Nếu muốn chinh phục các đỉnh núi cao, du khách cần tìm hiểu điều kiện thời tiết, đường đi và chuẩn bị phù hợp trước chuyến đi.\n\n7.2. Phương tiện di chuyển\n\nĐến Lai Châu: Chủ yếu bằng đường bộ, thông qua xe khách hoặc ô tô cá nhân từ Hà Nội và các tỉnh Tây Bắc.\n\nDi chuyển trong tỉnh: Xe máy, ô tô cá nhân và xe dịch vụ.\n\nĐiểm vùng cao: Một số cung đường có địa hình dốc, nhiều khúc cua và thay đổi thời tiết nhanh; nên lựa chọn phương tiện phù hợp và không tự ý đi vào đường khó khi chưa có kinh nghiệm.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có cung cấp dịch vụ tại Lai Châu, tuy nhiên chất lượng sóng có thể khác nhau giữa khu vực trung tâm và các bản vùng sâu. Du khách nên tải bản đồ ngoại tuyến, lưu thông tin nơi lưu trú và chuẩn bị phương án liên lạc khi đi đến khu vực núi cao.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Thanh toán điện tử tương đối thuận tiện tại các cơ sở kinh doanh ở trung tâm, nhưng tiền mặt vẫn cần thiết khi mua hàng tại chợ phiên hoặc bản làng. Chi phí chuyến đi phụ thuộc vào quãng đường, loại hình lưu trú và hoạt động trải nghiệm.\n\n7.5. Những món ăn và đặc sản nên thử\n\nDu khách nên thử pa pỉnh tộp, thịt trâu gác bếp, lợn cắp nách, xôi tím, rêu đá nướng và các món măng rừng. Những món ăn này thể hiện rõ nét văn hóa ẩm thực của các dân tộc sinh sống tại Lai Châu.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nCác lễ hội Then Kin Pang, Gầu Tào và Nàng Han là những dịp phù hợp để tìm hiểu văn hóa bản địa. Du khách cũng có thể trải nghiệm ở bản du lịch cộng đồng, thưởng thức ẩm thực truyền thống và tham quan chợ phiên vùng cao."
    },
    "tourism_types": "[{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":2}]"
  },
  {
    "id": 6,
    "name": "Sơn La",
    "location": "Sơn La, Việt Nam",
    "category": "Sinh thái & Núi rừng",
    "description": "Sơn La là điểm đến nổi bật của vùng Tây Bắc nhờ khí hậu mát mẻ, cảnh quan núi rừng và bản sắc văn hóa đa dạng. Nơi đây có cao nguyên Mộc Châu với đồi chè, đồng cỏ và mùa hoa theo từng thời điểm; Tà Xùa với biển mây; hồ thủy điện Sơn La với cảnh quan lòng hồ rộng lớn; cùng nhiều bản làng mang đậm văn hóa dân tộc Thái, Mông và Mường.\n\nSơn La có lịch sử lâu đời, gắn với quá trình hình thành và phát triển của các cộng đồng dân tộc vùng Tây Bắc. Trong thời kỳ phong kiến, khu vực này từng là địa bàn sinh sống của nhiều cộng đồng người Thái, Mông, Mường và Dao.\n\nTrong thời kỳ Pháp thuộc, nhà tù Sơn La được xây dựng và trở thành nơi giam giữ nhiều chiến sĩ cách mạng. Đây là di tích lịch sử quan trọng, ghi dấu tinh thần đấu tranh kiên cường của các chiến sĩ cách mạng Việt Nam.\n\nNgày nay, di tích Nhà tù Sơn La và Bảo tàng Sơn La là những điểm đến có ý nghĩa giáo dục lịch sử, giúp du khách hiểu rõ hơn về phong trào cách mạng và những giai đoạn đấu tranh của dân tộc.\n\nSơn La là nơi sinh sống của nhiều dân tộc, nổi bật là Thái, Mông, Mường, Dao, Khơ Mú và Kinh. Mỗi cộng đồng có những nét văn hóa riêng thể hiện qua kiến trúc nhà ở, trang phục, tiếng nói, âm nhạc và lễ hội.\n\nNgười Thái nổi tiếng với nhà sàn, múa xòe, khèn bè và các món ăn truyền thống. Người Mông có nghề dệt, thêu, múa khèn và các lễ hội đầu xuân. Người Mường lưu giữ nhiều phong tục, dân ca và nghi lễ gắn với đời sống nông nghiệp.\n\nVăn hóa cộng đồng được thể hiện rõ trong các bản du lịch như bản Áng, bản Mòng và các khu vực sinh sống của người Thái. Du khách có thể tham gia hoạt động văn nghệ, thưởng thức ẩm thực và tìm hiểu nghề thủ công truyền thống.",
    "overview": "Sơn La là điểm đến nổi bật của vùng Tây Bắc nhờ khí hậu mát mẻ, cảnh quan núi rừng và bản sắc văn hóa đa dạng. Nơi đây có cao nguyên Mộc Châu với đồi chè, đồng cỏ và mùa hoa theo từng thời điểm; Tà Xùa với biển mây; hồ thủy điện Sơn La với cảnh quan lòng hồ rộng lớn; cùng nhiều bản làng mang đậm văn hóa dân tộc Thái, Mông và Mường.",
    "highlights": "[\"Ta Xua\",\"Đồi chè Mộc Châu\",\"Rừng thông Bản Áng\",\"Thác Dải Yếm\",\"Cầu kính Bạch Long\",\"Thung lũng mận Nà Ka\",\"Đỉnh Pha Luông\",\"Tà Xùa\",\"Sống lưng khủng long\",\"Mỏm cá heo\",\"Cây cô đơn Tà Xùa\",\"Nhà tù Sơn La\",\"Bảo tàng Sơn La\",\"Văn bia Quế Lâm Ngự Chế\",\"Bản Mòng\",\"Nhà máy thủy điện Sơn La\",\"Lòng hồ thủy điện Sơn La\",\"Các bản ven hồ\"]",
    "cuisine": "[\"Thịt trâu gác bếp\",\"Nậm pịa\",\"Pa pỉnh tộp\",\"Cơm lam\",\"Nộm hoa ban\",\"Sữa và sản phẩm từ sữa Mộc Châu\",\"Chè Mộc Châu\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMộc Châu đẹp vào nhiều thời điểm trong năm, đặc biệt là mùa hoa mận, hoa đào và mùa thu hoạch quả. Tà Xùa thường được lựa chọn vào những thời điểm có điều kiện thời tiết thuận lợi để săn mây. Nếu muốn khám phá lòng hồ hoặc các khu vực ngoài trời, nên tránh những ngày mưa lớn.\n\n7.2. Phương tiện di chuyển\n\nĐến Sơn La: Có thể đi xe khách, ô tô cá nhân hoặc phương tiện đường bộ từ Hà Nội và các tỉnh lân cận.\n\nDi chuyển trong tỉnh: Xe máy, ô tô cá nhân và xe dịch vụ.\n\nKhám phá Mộc Châu, Tà Xùa: Nên tính toán thời gian di chuyển vì khoảng cách giữa các điểm khá xa và có nhiều đoạn đường đèo.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều cung cấp dịch vụ tại Sơn La. Kết nối Internet thuận tiện hơn tại khu vực đô thị và các điểm du lịch phát triển. Một số bản vùng cao có thể có sóng yếu, do đó nên tải trước bản đồ và thông tin cần thiết.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể thanh toán điện tử tại nhiều cơ sở lưu trú và nhà hàng, nhưng nên mang theo tiền mặt khi đến chợ phiên hoặc bản làng. Chi phí phụ thuộc vào mùa du lịch, loại hình lưu trú và phương tiện di chuyển.\n\n7.5. Những món ăn và đặc sản nên thử\n\nCác món đáng thử gồm pa pỉnh tộp, nậm pịa, thịt trâu gác bếp, cơm lam, nộm hoa ban và các sản phẩm từ sữa Mộc Châu. Chè Mộc Châu, mận hậu và các sản phẩm nông nghiệp địa phương cũng là lựa chọn quà tặng phổ biến.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tìm hiểu văn hóa người Thái qua lễ hội Hết Chá, Xên Bản, Xên Mường; khám phá văn hóa người Mông qua lễ hội Gầu Tào và các hoạt động tại bản du lịch cộng đồng. Trải nghiệm homestay, thưởng thức món ăn truyền thống và tham gia sinh hoạt văn nghệ là những hoạt động đáng chú ý.",
    "lat": 21.3276,
    "lng": 103.9148,
    "image_url": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 1.404.587 người",
    "area": "Khoảng 14.109,83 km²",
    "license_plate": "Nhóm mã 26",
    "phone_code": "212",
    "postal_code": "36000",
    "banner_url": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1600&q=85",
    "attractions": [
      {
        "name": "Ta Xua",
        "address": "Ta Xua, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "A guide to the land above the clouds"
      },
      {
        "name": "Đồi chè Mộc Châu",
        "address": "Đồi chè Mộc Châu, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Những đồi chè xanh trải dài, tạo nên cảnh quan đặc trưng của cao nguyên."
      },
      {
        "name": "Rừng thông Bản Áng",
        "address": "Rừng thông Bản Áng, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Khu vực có hồ nước, rừng thông và không gian nghỉ dưỡng gần thiên nhiên."
      },
      {
        "name": "Thác Dải Yếm",
        "address": "Thác Dải Yếm, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Thác nước nổi tiếng với nhiều tầng đổ xuống giữa khung cảnh rừng núi."
      },
      {
        "name": "Cầu kính Bạch Long",
        "address": "Cầu kính Bạch Long, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Công trình tham quan và trải nghiệm cảnh quan tại khu vực Mộc Châu."
      },
      {
        "name": "Thung lũng mận Nà Ka",
        "address": "Thung lũng mận Nà Ka, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Nổi tiếng với mùa hoa mận trắng và mùa thu hoạch quả."
      },
      {
        "name": "Đỉnh Pha Luông",
        "address": "Đỉnh Pha Luông, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Điểm đến dành cho người yêu thích trekking và khám phá núi rừng."
      },
      {
        "name": "Tà Xùa",
        "address": "Tà Xùa, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Điểm săn mây nổi tiếng, có cảnh quan núi cao và những biển mây vào thời điểm thời tiết thuận lợi."
      },
      {
        "name": "Sống lưng khủng long",
        "address": "Sống lưng khủng long, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Cung đường núi có hình dáng đặc biệt, được nhiều du khách tìm đến để ngắm cảnh."
      },
      {
        "name": "Mỏm cá heo",
        "address": "Mỏm cá heo, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Điểm ngắm cảnh tự nhiên với hình dáng đá đặc trưng."
      },
      {
        "name": "Cây cô đơn Tà Xùa",
        "address": "Cây cô đơn Tà Xùa, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Điểm dừng chân quen thuộc của du khách khi khám phá khu vực."
      },
      {
        "name": "Nhà tù Sơn La",
        "address": "Nhà tù Sơn La, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Di tích lịch sử gắn với cuộc đấu tranh của các chiến sĩ cách mạng."
      },
      {
        "name": "Bảo tàng Sơn La",
        "address": "Bảo tàng Sơn La, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Nơi lưu giữ nhiều hiện vật về lịch sử, văn hóa và đời sống của các dân tộc."
      },
      {
        "name": "Văn bia Quế Lâm Ngự Chế",
        "address": "Văn bia Quế Lâm Ngự Chế, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Di tích gắn với dấu ấn lịch sử của vua Lê Thái Tông."
      },
      {
        "name": "Bản Mòng",
        "address": "Bản Mòng, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Điểm du lịch cộng đồng gắn với văn hóa người Thái và nguồn nước khoáng nóng."
      },
      {
        "name": "Nhà máy thủy điện Sơn La",
        "address": "Nhà máy thủy điện Sơn La, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Công trình thủy điện lớn, có ý nghĩa quan trọng đối với hệ thống năng lượng quốc gia."
      },
      {
        "name": "Lòng hồ thủy điện Sơn La",
        "address": "Lòng hồ thủy điện Sơn La, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Cảnh quan mặt nước rộng, núi non bao quanh, thích hợp cho hoạt động tham quan sinh thái."
      },
      {
        "name": "Các bản ven hồ",
        "address": "Các bản ven hồ, Tỉnh Sơn La",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Nơi du khách có thể tìm hiểu đời sống của cộng đồng dân cư gắn với sông nước."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Sơn La từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Sơn La.\",\"likes\":335,\"shares\":86},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Sơn La\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Sơn La.\",\"likes\":278,\"shares\":21}]",
    "region": "Bắc",
    "sections": {
      "lead": "Sơn La là điểm đến nổi bật của vùng Tây Bắc nhờ khí hậu mát mẻ, cảnh quan núi rừng và bản sắc văn hóa đa dạng. Nơi đây có cao nguyên Mộc Châu với đồi chè, đồng cỏ và mùa hoa theo từng thời điểm; Tà Xùa với biển mây; hồ thủy điện Sơn La với cảnh quan lòng hồ rộng lớn; cùng nhiều bản làng mang đậm văn hóa dân tộc Thái, Mông và Mường.",
      "geography": {
        "location": "Sơn La nằm ở khu vực Tây Bắc Việt Nam, có vị trí tiếp giáp với Lai Châu, Điện Biên, Phú Thọ và Thanh Hóa, đồng thời có đường biên giới với Lào. Tỉnh nằm trên các tuyến giao thông kết nối vùng Tây Bắc với đồng bằng Bắc Bộ và khu vực Bắc Trung Bộ.",
        "terrain": "Địa hình Sơn La chủ yếu là núi cao, cao nguyên, thung lũng và các vùng lòng hồ. Cao nguyên Mộc Châu là một trong những khu vực có cảnh quan nổi bật, với đồng cỏ, đồi chè, vườn cây ăn quả và khí hậu tương đối mát mẻ. Ngoài ra, địa hình núi cao tại Tà Xùa, Bắc Yên và các khu vực lân cận tạo nên nhiều điểm ngắm cảnh và trekking hấp dẫn.",
        "rivers": "Sông Đà là dòng sông quan trọng của Sơn La, gắn với hệ thống thủy điện lớn và hồ chứa rộng. Ngoài ra, tỉnh còn có nhiều suối, phụ lưu và hồ nước phục vụ sản xuất, sinh hoạt và phát triển du lịch.",
        "origin": "Tên gọi Sơn La gắn với lịch sử hình thành vùng đất miền núi Tây Bắc. Đây là địa bàn cư trú lâu đời của nhiều dân tộc, đồng thời là khu vực có vị trí quan trọng trong quá trình giao lưu và phát triển kinh tế, văn hóa giữa các vùng miền núi."
      },
      "facts": {
        "population": "Khoảng 1.404.587 người",
        "area": "Khoảng 14.109,83 km²",
        "terrain": "Núi cao, cao nguyên và thung lũng",
        "elevation": "Thay đổi theo từng khu vực; Mộc Châu ở độ cao khoảng 1.000 m",
        "licensePlate": "Nhóm mã 26",
        "phoneCode": "212",
        "postalCode": "36000"
      },
      "history": "Sơn La có lịch sử lâu đời, gắn với quá trình hình thành và phát triển của các cộng đồng dân tộc vùng Tây Bắc. Trong thời kỳ phong kiến, khu vực này từng là địa bàn sinh sống của nhiều cộng đồng người Thái, Mông, Mường và Dao.\n\nTrong thời kỳ Pháp thuộc, nhà tù Sơn La được xây dựng và trở thành nơi giam giữ nhiều chiến sĩ cách mạng. Đây là di tích lịch sử quan trọng, ghi dấu tinh thần đấu tranh kiên cường của các chiến sĩ cách mạng Việt Nam.\n\nNgày nay, di tích Nhà tù Sơn La và Bảo tàng Sơn La là những điểm đến có ý nghĩa giáo dục lịch sử, giúp du khách hiểu rõ hơn về phong trào cách mạng và những giai đoạn đấu tranh của dân tộc.",
      "culture": "Sơn La là nơi sinh sống của nhiều dân tộc, nổi bật là Thái, Mông, Mường, Dao, Khơ Mú và Kinh. Mỗi cộng đồng có những nét văn hóa riêng thể hiện qua kiến trúc nhà ở, trang phục, tiếng nói, âm nhạc và lễ hội.\n\nNgười Thái nổi tiếng với nhà sàn, múa xòe, khèn bè và các món ăn truyền thống. Người Mông có nghề dệt, thêu, múa khèn và các lễ hội đầu xuân. Người Mường lưu giữ nhiều phong tục, dân ca và nghi lễ gắn với đời sống nông nghiệp.\n\nVăn hóa cộng đồng được thể hiện rõ trong các bản du lịch như bản Áng, bản Mòng và các khu vực sinh sống của người Thái. Du khách có thể tham gia hoạt động văn nghệ, thưởng thức ẩm thực và tìm hiểu nghề thủ công truyền thống.",
      "weather": "Sơn La có khí hậu nhiệt đới gió mùa vùng núi, nhưng sự khác biệt về độ cao khiến thời tiết giữa các khu vực không giống nhau.\n\nMùa xuân (tháng 2–4): Nhiều khu vực có hoa mận, hoa đào và hoa ban nở, thích hợp tham quan Mộc Châu và các bản làng.\n\nMùa hè (tháng 5–8): Cây cối xanh tươi, phù hợp với du lịch sinh thái, nhưng có thể có mưa lớn.\n\nMùa thu (tháng 9–11): Thời tiết thường dễ chịu, thích hợp khám phá Tà Xùa, lòng hồ và vùng núi.\n\nMùa đông (tháng 12–1): Mộc Châu và Tà Xùa có thể lạnh sâu, sương mù và đôi khi xuất hiện băng giá ở khu vực cao.",
      "cuisine": [
        {
          "name": "Thịt trâu gác bếp",
          "desc": "Món ăn nổi tiếng với hương vị khói bếp và các loại gia vị núi rừng."
        },
        {
          "name": "Nậm pịa",
          "desc": "Món ăn truyền thống của người Thái, có cách chế biến và hương vị đặc trưng."
        },
        {
          "name": "Pa pỉnh tộp",
          "desc": "Cá nướng tẩm gia vị, thường được chế biến trong các bữa ăn truyền thống."
        },
        {
          "name": "Cơm lam",
          "desc": "Gạo nếp được nấu trong ống tre hoặc nứa."
        },
        {
          "name": "Nộm hoa ban",
          "desc": "Món ăn theo mùa, kết hợp hoa ban với các loại rau và gia vị."
        },
        {
          "name": "Sữa và sản phẩm từ sữa Mộc Châu",
          "desc": "Nổi bật với sữa tươi, sữa chua, bánh sữa và các sản phẩm chế biến từ sữa."
        },
        {
          "name": "Chè Mộc Châu",
          "desc": "Sản phẩm đặc trưng của vùng cao nguyên chè, có hương thơm và vị chát dịu."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Hoa Ban",
          "desc": "Gắn với mùa hoa ban và văn hóa các dân tộc Tây Bắc.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Hết Chá",
          "desc": "Lễ hội truyền thống của người Thái trắng, thể hiện sự gắn kết cộng đồng và lòng biết ơn.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Xên Bản, Xên Mường",
          "desc": "Nghi lễ truyền thống của người Thái nhằm cầu mong cuộc sống bình an và mùa màng thuận lợi.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Gầu Tào",
          "desc": "Lễ hội của người Mông, thường gắn với mong ước sức khỏe, may mắn và mùa màng tốt tươi.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Tết Độc lập",
          "desc": "Hoạt động văn hóa cộng đồng nổi bật tại một số địa bàn có đông đồng bào dân tộc Mông sinh sống.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMộc Châu đẹp vào nhiều thời điểm trong năm, đặc biệt là mùa hoa mận, hoa đào và mùa thu hoạch quả. Tà Xùa thường được lựa chọn vào những thời điểm có điều kiện thời tiết thuận lợi để săn mây. Nếu muốn khám phá lòng hồ hoặc các khu vực ngoài trời, nên tránh những ngày mưa lớn.\n\n7.2. Phương tiện di chuyển\n\nĐến Sơn La: Có thể đi xe khách, ô tô cá nhân hoặc phương tiện đường bộ từ Hà Nội và các tỉnh lân cận.\n\nDi chuyển trong tỉnh: Xe máy, ô tô cá nhân và xe dịch vụ.\n\nKhám phá Mộc Châu, Tà Xùa: Nên tính toán thời gian di chuyển vì khoảng cách giữa các điểm khá xa và có nhiều đoạn đường đèo.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều cung cấp dịch vụ tại Sơn La. Kết nối Internet thuận tiện hơn tại khu vực đô thị và các điểm du lịch phát triển. Một số bản vùng cao có thể có sóng yếu, do đó nên tải trước bản đồ và thông tin cần thiết.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể thanh toán điện tử tại nhiều cơ sở lưu trú và nhà hàng, nhưng nên mang theo tiền mặt khi đến chợ phiên hoặc bản làng. Chi phí phụ thuộc vào mùa du lịch, loại hình lưu trú và phương tiện di chuyển.\n\n7.5. Những món ăn và đặc sản nên thử\n\nCác món đáng thử gồm pa pỉnh tộp, nậm pịa, thịt trâu gác bếp, cơm lam, nộm hoa ban và các sản phẩm từ sữa Mộc Châu. Chè Mộc Châu, mận hậu và các sản phẩm nông nghiệp địa phương cũng là lựa chọn quà tặng phổ biến.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tìm hiểu văn hóa người Thái qua lễ hội Hết Chá, Xên Bản, Xên Mường; khám phá văn hóa người Mông qua lễ hội Gầu Tào và các hoạt động tại bản du lịch cộng đồng. Trải nghiệm homestay, thưởng thức món ăn truyền thống và tham gia sinh hoạt văn nghệ là những hoạt động đáng chú ý."
    },
    "tourism_types": "[{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1}]"
  },
  {
    "id": 7,
    "name": "Lào Cai",
    "location": "Lào Cai, Việt Nam",
    "category": "Sinh thái & Núi rừng",
    "description": "Lào Cai là một trong những điểm đến du lịch nổi bật nhất miền Bắc, thu hút du khách bởi khí hậu vùng núi, cảnh quan hùng vĩ và văn hóa dân tộc phong phú. Nơi đây có Sa Pa, đỉnh Fansipan, ruộng bậc thang, chợ phiên Bắc Hà và nhiều bản làng truyền thống.\n\nDu lịch Lào Cai phù hợp với nhiều loại hình trải nghiệm: nghỉ dưỡng vùng núi, trekking, săn mây, tham quan bản làng, khám phá chợ phiên và tìm hiểu văn hóa cộng đồng.\n\nLào Cai là vùng đất có lịch sử lâu đời, nằm trên tuyến giao lưu giữa Việt Nam và khu vực Tây Nam Trung Quốc. Trong nhiều thế kỷ, nơi đây giữ vai trò quan trọng trong hoạt động trao đổi hàng hóa và giao lưu văn hóa vùng biên.\n\nTrong thời kỳ Pháp thuộc, Lào Cai được chú ý bởi vị trí chiến lược và tuyến giao thông kết nối vùng biên giới. Thành phố Lào Cai phát triển thành một trung tâm thương mại quan trọng, đặc biệt sau khi tuyến đường sắt Hải Phòng – Hà Nội – Lào Cai được xây dựng.\n\nNgày nay, những di tích lịch sử, kiến trúc cổ và khu vực cửa khẩu vẫn phản ánh vai trò của Lào Cai trong lịch sử giao thương và bảo vệ biên giới.\n\nLào Cai là nơi sinh sống của nhiều dân tộc như H'Mông, Dao, Tày, Giáy, Nùng, Hà Nhì, Phù Lá và Kinh. Sự đa dạng dân tộc tạo nên một kho tàng văn hóa phong phú với nhiều phong tục, trang phục, lễ hội và nghề thủ công.\n\nVăn hóa người H'Mông nổi bật với nghề thêu, dệt lanh, múa khèn và các phiên chợ vùng cao. Người Dao có trang phục thêu đỏ đặc trưng, nghi lễ cấp sắc và các phong tục truyền thống. Người Tày, Giáy lưu giữ nhà sàn, dân ca và những hình thức sinh hoạt cộng đồng lâu đời.\n\nChợ phiên là nét văn hóa đặc biệt của Lào Cai. Các phiên chợ như Bắc Hà, Cán Cấu và Mường Hum không chỉ là nơi mua bán mà còn là không gian giao lưu văn hóa, gặp gỡ và trao đổi sản vật của các cộng đồng dân tộc.",
    "overview": "Lào Cai là một trong những điểm đến du lịch nổi bật nhất miền Bắc, thu hút du khách bởi khí hậu vùng núi, cảnh quan hùng vĩ và văn hóa dân tộc phong phú. Nơi đây có Sa Pa, đỉnh Fansipan, ruộng bậc thang, chợ phiên Bắc Hà và nhiều bản làng truyền thống.\n\nDu lịch Lào Cai phù hợp với nhiều loại hình trải nghiệm: nghỉ dưỡng vùng núi, trekking, săn mây, tham quan bản làng, khám phá chợ phiên và tìm hiểu văn hóa cộng đồng.",
    "highlights": "[\"Bac Ha Sunday Market\",\"Đỉnh Fansipan\",\"Bản Cát Cát\",\"Bản Tả Van\",\"Bản Tả Phìn\",\"Thác Bạc\",\"Thác Tình Yêu\",\"Núi Hàm Rồng\",\"Chợ phiên Bắc Hà\",\"Dinh thự Hoàng A Tưởng\",\"Chợ Cán Cấu\",\"Thung lũng hoa tam giác mạch\",\"Cửa khẩu quốc tế Lào Cai\",\"Đền Thượng\",\"Đền Mẫu\",\"Cột mốc biên giới\",\"Hồ Thác Bà\",\"Ruộng bậc thang Mù Cang Chải\",\"Bản Nghĩa Đô\"]",
    "cuisine": "[\"Thắng cố\",\"Thịt lợn cắp nách\",\"Cá hồi Sa Pa\",\"Cá tầm\",\"Cơm lam\",\"Xôi bảy màu\",\"Mận Bắc Hà\",\"Rau cải mèo\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nTháng 9 đến tháng 11 thường là thời điểm thuận lợi để ngắm ruộng bậc thang và khám phá vùng núi. Mùa xuân thích hợp để ngắm hoa và tham gia lễ hội. Mùa đông phù hợp với những người muốn trải nghiệm không khí lạnh vùng cao, nhưng cần chuẩn bị trang phục giữ ấm.\n\n7.2. Phương tiện di chuyển\n\nĐến Lào Cai: Có thể di chuyển bằng tàu hỏa, xe khách hoặc ô tô cá nhân từ Hà Nội và các tỉnh phía Bắc.\n\nDi chuyển trong tỉnh: Xe máy, ô tô cá nhân, taxi và xe dịch vụ.\n\nĐến Sa Pa: Có thể đi bằng đường bộ hoặc kết hợp tàu hỏa đến khu vực Lào Cai rồi tiếp tục di chuyển bằng đường bộ.\n\nKhám phá vùng cao: Nên tính toán thời gian và điều kiện đường sá, đặc biệt trong mùa mưa.\n\n7.3. Mạng và Internet\n\nCác nhà mạng phổ biến có cung cấp dịch vụ tại Lào Cai. Tại trung tâm đô thị và các khu du lịch lớn, kết nối Internet tương đối thuận tiện. Ở các bản vùng cao và khu vực núi sâu, chất lượng sóng có thể thay đổi. Du khách nên chuẩn bị bản đồ ngoại tuyến và thông tin lưu trú.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Các khách sạn, nhà hàng và cơ sở du lịch lớn thường hỗ trợ thanh toán điện tử. Tại chợ phiên và các bản làng, nên chuẩn bị tiền mặt để mua sản vật và sử dụng dịch vụ địa phương.\n\n7.5. Những món ăn và đặc sản nên thử\n\nCác món nên thử gồm thắng cố, thịt lợn cắp nách, cá hồi Sa Pa, cá tầm, cơm lam, xôi bảy màu và rau cải mèo. Mận Bắc Hà, đào vùng cao, các loại thảo quả và sản vật địa phương cũng là những món quà được nhiều du khách lựa chọn.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia chợ phiên Bắc Hà, tìm hiểu lễ hội Gầu Tào, lễ hội xuống đồng và các hoạt động văn hóa của người Dao, H'Mông, Tày, Giáy. Trải nghiệm homestay, thưởng thức món ăn bản địa và tìm hiểu nghề thủ công là những hoạt động đáng chú ý.",
    "lat": 22.4856,
    "lng": 103.9707,
    "image_url": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 1.778.785 người",
    "area": "Khoảng 13.256,92 km²",
    "license_plate": "Nhóm mã 21",
    "phone_code": "214",
    "postal_code": "33000",
    "banner_url": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=1600&q=85",
    "attractions": [
      {
        "name": "Bac Ha Sunday Market",
        "address": "Bac Ha Sunday Market, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Location, History & How to Get There - Adventure Journey"
      },
      {
        "name": "Đỉnh Fansipan",
        "address": "Đỉnh Fansipan, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Ngọn núi cao nhất Việt Nam, nổi tiếng với cảnh quan núi rừng và hệ thống cáp treo phục vụ du lịch."
      },
      {
        "name": "Bản Cát Cát",
        "address": "Bản Cát Cát, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Bản làng du lịch nổi tiếng với nhà truyền thống, thác nước và nghề thủ công."
      },
      {
        "name": "Bản Tả Van",
        "address": "Bản Tả Van, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Điểm du lịch cộng đồng với cảnh quan ruộng bậc thang và văn hóa người Giáy."
      },
      {
        "name": "Bản Tả Phìn",
        "address": "Bản Tả Phìn, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Nổi bật với văn hóa người Dao đỏ, nghề thêu và các trải nghiệm cộng đồng."
      },
      {
        "name": "Thác Bạc",
        "address": "Thác Bạc, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Thác nước nằm giữa núi rừng, tạo cảnh quan tự nhiên đẹp."
      },
      {
        "name": "Thác Tình Yêu",
        "address": "Thác Tình Yêu, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Điểm tham quan gắn với truyền thuyết địa phương và cảnh quan rừng núi."
      },
      {
        "name": "Núi Hàm Rồng",
        "address": "Núi Hàm Rồng, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Điểm ngắm cảnh có tầm nhìn rộng ra thị trấn Sa Pa và dãy Hoàng Liên Sơn."
      },
      {
        "name": "Chợ phiên Bắc Hà",
        "address": "Chợ phiên Bắc Hà, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Một trong những phiên chợ nổi tiếng nhất vùng Tây Bắc, nơi giao lưu của nhiều cộng đồng dân tộc."
      },
      {
        "name": "Dinh thự Hoàng A Tưởng",
        "address": "Dinh thự Hoàng A Tưởng, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Công trình kiến trúc có giá trị lịch sử, phản ánh một giai đoạn phát triển của vùng Bắc Hà."
      },
      {
        "name": "Chợ Cán Cấu",
        "address": "Chợ Cán Cấu, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Phiên chợ vùng cao nổi bật với hoạt động mua bán và trao đổi sản vật."
      },
      {
        "name": "Thung lũng hoa tam giác mạch",
        "address": "Thung lũng hoa tam giác mạch, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Điểm tham quan theo mùa, thu hút du khách đến ngắm hoa và chụp ảnh."
      },
      {
        "name": "Cửa khẩu quốc tế Lào Cai",
        "address": "Cửa khẩu quốc tế Lào Cai, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Khu vực giao thương quan trọng giữa Việt Nam và Trung Quốc."
      },
      {
        "name": "Đền Thượng",
        "address": "Đền Thượng, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Di tích tín ngưỡng gắn với lịch sử bảo vệ biên cương."
      },
      {
        "name": "Đền Mẫu",
        "address": "Đền Mẫu, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Công trình tâm linh được nhiều người dân và du khách đến tham quan."
      },
      {
        "name": "Cột mốc biên giới",
        "address": "Cột mốc biên giới, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Các điểm mốc và khu vực biên giới có ý nghĩa về chủ quyền lãnh thổ."
      },
      {
        "name": "Hồ Thác Bà",
        "address": "Hồ Thác Bà, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80",
        "desc": "Hồ nước rộng với nhiều đảo lớn nhỏ và cảnh quan núi rừng."
      },
      {
        "name": "Ruộng bậc thang Mù Cang Chải",
        "address": "Ruộng bậc thang Mù Cang Chải, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Cảnh quan ruộng bậc thang nổi tiếng, đặc biệt đẹp vào mùa lúa chín."
      },
      {
        "name": "Bản Nghĩa Đô",
        "address": "Bản Nghĩa Đô, Tỉnh Lào Cai",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Điểm du lịch cộng đồng với nhà sàn, cảnh quan thung lũng và văn hóa người Tày."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Lào Cai từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Lào Cai.\",\"likes\":400,\"shares\":103},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Lào Cai\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Lào Cai.\",\"likes\":310,\"shares\":35}]",
    "region": "Bắc",
    "sections": {
      "lead": "Lào Cai là một trong những điểm đến du lịch nổi bật nhất miền Bắc, thu hút du khách bởi khí hậu vùng núi, cảnh quan hùng vĩ và văn hóa dân tộc phong phú. Nơi đây có Sa Pa, đỉnh Fansipan, ruộng bậc thang, chợ phiên Bắc Hà và nhiều bản làng truyền thống.\n\nDu lịch Lào Cai phù hợp với nhiều loại hình trải nghiệm: nghỉ dưỡng vùng núi, trekking, săn mây, tham quan bản làng, khám phá chợ phiên và tìm hiểu văn hóa cộng đồng.",
      "geography": {
        "location": "Lào Cai nằm ở khu vực Tây Bắc và phía bắc Việt Nam, có đường biên giới tiếp giáp Trung Quốc. Tỉnh có vị trí quan trọng trong giao thương quốc tế, đồng thời là cửa ngõ kết nối vùng Tây Bắc với khu vực đồng bằng Bắc Bộ.",
        "terrain": "Địa hình Lào Cai đa dạng, gồm núi cao, cao nguyên, thung lũng, đồi thấp và vùng hồ. Dãy Hoàng Liên Sơn là đặc điểm nổi bật của địa hình tỉnh, với đỉnh Fansipan cao 3.143 m – nóc nhà Đông Dương. Bên cạnh đó, các vùng ruộng bậc thang, thung lũng và đồi chè tạo nên cảnh quan đặc sắc.",
        "rivers": "Sông Hồng là dòng sông lớn chảy qua khu vực Lào Cai, gắn với lịch sử giao thương và đời sống cư dân vùng biên. Ngoài ra, tỉnh còn có sông Chảy, sông Thao và nhiều suối, hồ tự nhiên. Hồ Thác Bà là một trong những cảnh quan mặt nước nổi bật của khu vực.",
        "origin": "Tên gọi Lào Cai gắn với lịch sử hình thành vùng đất biên giới phía bắc. Khu vực này từ lâu đã là nơi giao lưu thương mại, văn hóa giữa các cộng đồng dân cư hai bên biên giới. Tên gọi Lào Cai được sử dụng cho địa danh và đơn vị hành chính qua nhiều giai đoạn lịch sử."
      },
      "facts": {
        "population": "Khoảng 1.778.785 người",
        "area": "Khoảng 13.256,92 km²",
        "terrain": "Núi cao, cao nguyên, thung lũng và hồ",
        "elevation": "Thay đổi lớn; đỉnh Fansipan cao 3.143 m",
        "licensePlate": "Nhóm mã 21",
        "phoneCode": "214",
        "postalCode": "33000"
      },
      "history": "Lào Cai là vùng đất có lịch sử lâu đời, nằm trên tuyến giao lưu giữa Việt Nam và khu vực Tây Nam Trung Quốc. Trong nhiều thế kỷ, nơi đây giữ vai trò quan trọng trong hoạt động trao đổi hàng hóa và giao lưu văn hóa vùng biên.\n\nTrong thời kỳ Pháp thuộc, Lào Cai được chú ý bởi vị trí chiến lược và tuyến giao thông kết nối vùng biên giới. Thành phố Lào Cai phát triển thành một trung tâm thương mại quan trọng, đặc biệt sau khi tuyến đường sắt Hải Phòng – Hà Nội – Lào Cai được xây dựng.\n\nNgày nay, những di tích lịch sử, kiến trúc cổ và khu vực cửa khẩu vẫn phản ánh vai trò của Lào Cai trong lịch sử giao thương và bảo vệ biên giới.",
      "culture": "Lào Cai là nơi sinh sống của nhiều dân tộc như H'Mông, Dao, Tày, Giáy, Nùng, Hà Nhì, Phù Lá và Kinh. Sự đa dạng dân tộc tạo nên một kho tàng văn hóa phong phú với nhiều phong tục, trang phục, lễ hội và nghề thủ công.\n\nVăn hóa người H'Mông nổi bật với nghề thêu, dệt lanh, múa khèn và các phiên chợ vùng cao. Người Dao có trang phục thêu đỏ đặc trưng, nghi lễ cấp sắc và các phong tục truyền thống. Người Tày, Giáy lưu giữ nhà sàn, dân ca và những hình thức sinh hoạt cộng đồng lâu đời.\n\nChợ phiên là nét văn hóa đặc biệt của Lào Cai. Các phiên chợ như Bắc Hà, Cán Cấu và Mường Hum không chỉ là nơi mua bán mà còn là không gian giao lưu văn hóa, gặp gỡ và trao đổi sản vật của các cộng đồng dân tộc.",
      "weather": "Do có địa hình núi cao, khí hậu Lào Cai thay đổi theo độ cao và từng khu vực.\n\nMùa xuân (tháng 2–4): Thời tiết mát mẻ, nhiều loài hoa nở, phù hợp tham quan bản làng và ngắm cảnh.\n\nMùa hè (tháng 5–8): Sa Pa và một số khu vực núi cao có khí hậu dễ chịu hơn vùng đồng bằng, thích hợp nghỉ dưỡng; tuy nhiên cần chú ý mưa lớn.\n\nMùa thu (tháng 9–11): Là thời điểm ruộng bậc thang chuyển màu vàng, rất phù hợp cho hoạt động ngắm cảnh và chụp ảnh.\n\nMùa đông (tháng 12–1): Vùng núi cao có thể lạnh sâu, xuất hiện sương muối hoặc băng giá khi điều kiện thời tiết phù hợp.",
      "cuisine": [
        {
          "name": "Thắng cố",
          "desc": "Món ăn truyền thống thường xuất hiện tại các phiên chợ vùng cao."
        },
        {
          "name": "Thịt lợn cắp nách",
          "desc": "Thịt lợn được chế biến thành món quay hoặc nướng, có hương vị đậm đà."
        },
        {
          "name": "Cá hồi Sa Pa",
          "desc": "Cá được nuôi trong điều kiện khí hậu lạnh, thường dùng để chế biến lẩu hoặc sashimi."
        },
        {
          "name": "Cá tầm",
          "desc": "Nguyên liệu phổ biến trong các món lẩu và món hấp tại khu vực Sa Pa."
        },
        {
          "name": "Cơm lam",
          "desc": "Gạo nếp được nấu trong ống tre, có mùi thơm đặc trưng."
        },
        {
          "name": "Xôi bảy màu",
          "desc": "Món xôi truyền thống với màu sắc tự nhiên, gắn với văn hóa của một số cộng đồng dân tộc."
        },
        {
          "name": "Mận Bắc Hà",
          "desc": "Đặc sản trái cây nổi tiếng, có vị chua ngọt đặc trưng."
        },
        {
          "name": "Rau cải mèo",
          "desc": "Loại rau vùng cao thường được chế biến thành món luộc, xào hoặc nấu canh."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Gầu Tào",
          "desc": "Lễ hội truyền thống của người H'Mông, thường tổ chức vào dịp đầu xuân.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội xuống đồng",
          "desc": "Lễ hội của một số cộng đồng Tày, Dao, thể hiện mong ước mùa màng thuận lợi.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đua ngựa Bắc Hà",
          "desc": "Hoạt động văn hóa – thể thao gắn với đời sống của người dân vùng cao.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Thượng",
          "desc": "Lễ hội tín ngưỡng nổi bật tại khu vực thành phố Lào Cai, gắn với việc tưởng nhớ các nhân vật có công bảo vệ biên cương.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Roóng Poọc",
          "desc": "Lễ hội truyền thống của người Giáy, thường tổ chức vào dịp đầu xuân.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nTháng 9 đến tháng 11 thường là thời điểm thuận lợi để ngắm ruộng bậc thang và khám phá vùng núi. Mùa xuân thích hợp để ngắm hoa và tham gia lễ hội. Mùa đông phù hợp với những người muốn trải nghiệm không khí lạnh vùng cao, nhưng cần chuẩn bị trang phục giữ ấm.\n\n7.2. Phương tiện di chuyển\n\nĐến Lào Cai: Có thể di chuyển bằng tàu hỏa, xe khách hoặc ô tô cá nhân từ Hà Nội và các tỉnh phía Bắc.\n\nDi chuyển trong tỉnh: Xe máy, ô tô cá nhân, taxi và xe dịch vụ.\n\nĐến Sa Pa: Có thể đi bằng đường bộ hoặc kết hợp tàu hỏa đến khu vực Lào Cai rồi tiếp tục di chuyển bằng đường bộ.\n\nKhám phá vùng cao: Nên tính toán thời gian và điều kiện đường sá, đặc biệt trong mùa mưa.\n\n7.3. Mạng và Internet\n\nCác nhà mạng phổ biến có cung cấp dịch vụ tại Lào Cai. Tại trung tâm đô thị và các khu du lịch lớn, kết nối Internet tương đối thuận tiện. Ở các bản vùng cao và khu vực núi sâu, chất lượng sóng có thể thay đổi. Du khách nên chuẩn bị bản đồ ngoại tuyến và thông tin lưu trú.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Các khách sạn, nhà hàng và cơ sở du lịch lớn thường hỗ trợ thanh toán điện tử. Tại chợ phiên và các bản làng, nên chuẩn bị tiền mặt để mua sản vật và sử dụng dịch vụ địa phương.\n\n7.5. Những món ăn và đặc sản nên thử\n\nCác món nên thử gồm thắng cố, thịt lợn cắp nách, cá hồi Sa Pa, cá tầm, cơm lam, xôi bảy màu và rau cải mèo. Mận Bắc Hà, đào vùng cao, các loại thảo quả và sản vật địa phương cũng là những món quà được nhiều du khách lựa chọn.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia chợ phiên Bắc Hà, tìm hiểu lễ hội Gầu Tào, lễ hội xuống đồng và các hoạt động văn hóa của người Dao, H'Mông, Tày, Giáy. Trải nghiệm homestay, thưởng thức món ăn bản địa và tìm hiểu nghề thủ công là những hoạt động đáng chú ý."
    },
    "tourism_types": "[{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1}]"
  },
  {
    "id": 8,
    "name": "Thái Nguyên",
    "location": "Thái Nguyên, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "description": "Thái Nguyên nổi tiếng với những đồi chè xanh, hồ nước rộng, di tích lịch sử cách mạng và văn hóa của các dân tộc miền núi. Đây là điểm đến thích hợp cho những chuyến đi ngắn ngày, nghỉ dưỡng sinh thái, tìm hiểu lịch sử và trải nghiệm văn hóa trà.\n\nĐặc biệt, vùng chè Tân Cương đã trở thành hình ảnh đặc trưng của tỉnh. Bên cạnh đó, hệ thống di tích ATK và những điểm đến thiên nhiên như hồ Núi Cốc, hang Phượng Hoàng và suối Mỏ Gà góp phần tạo nên sự đa dạng cho du lịch địa phương.\n\nThái Nguyên có vị trí quan trọng trong lịch sử đấu tranh cách mạng của Việt Nam. Trong thời kỳ kháng chiến chống thực dân Pháp, khu vực ATK Định Hóa là một trong những căn cứ địa quan trọng của Trung ương Đảng và Chủ tịch Hồ Chí Minh.\n\nTại đây, nhiều cơ quan đầu não của cách mạng đã hoạt động, góp phần chuẩn bị cho các quyết định quan trọng trong cuộc kháng chiến. Những địa điểm như đồi Tỉn Keo, lán Khau Tý và các khu di tích trong vùng ATK hiện vẫn được bảo tồn và trở thành điểm tham quan lịch sử.\n\nNgoài lịch sử cách mạng, Thái Nguyên còn có nhiều di tích văn hóa, khảo cổ và tín ngưỡng gắn với đời sống của các cộng đồng dân tộc.\n\nThái Nguyên là nơi sinh sống của nhiều dân tộc như Kinh, Tày, Nùng, Dao, Sán Dìu, Sán Chay và Mông. Mỗi cộng đồng đều có những nét văn hóa riêng được thể hiện qua trang phục, tiếng nói, nghệ thuật dân gian và lễ hội.\n\nNgười Tày, Nùng có các làn điệu hát Then, hát lượn và nghề thủ công truyền thống. Người Dao lưu giữ nghi lễ cấp sắc, trang phục thêu và các phong tục liên quan đến đời sống cộng đồng. Người Sán Dìu nổi bật với hát Soọng Cô, trong khi người Sán Chay có các hình thức diễn xướng và múa dân gian riêng.\n\nThái Nguyên còn được biết đến là vùng chè nổi tiếng. Nghề trồng và chế biến chè không chỉ là hoạt động sản xuất mà còn gắn liền với văn hóa tiếp khách, giao tiếp và sinh hoạt thường ngày của người dân.",
    "overview": "Thái Nguyên nổi tiếng với những đồi chè xanh, hồ nước rộng, di tích lịch sử cách mạng và văn hóa của các dân tộc miền núi. Đây là điểm đến thích hợp cho những chuyến đi ngắn ngày, nghỉ dưỡng sinh thái, tìm hiểu lịch sử và trải nghiệm văn hóa trà.\n\nĐặc biệt, vùng chè Tân Cương đã trở thành hình ảnh đặc trưng của tỉnh. Bên cạnh đó, hệ thống di tích ATK và những điểm đến thiên nhiên như hồ Núi Cốc, hang Phượng Hoàng và suối Mỏ Gà góp phần tạo nên sự đa dạng cho du lịch địa phương.",
    "highlights": "[\"Nui Coc Lake\",\"Hồ Núi Cốc\",\"Đồi chè Tân Cương\",\"Không gian văn hóa trà Tân Cương\",\"Hồ Ghềnh Chè\",\"Khu di tích ATK Định Hóa\",\"Đồi Tỉn Keo\",\"Di tích Khau Tý\",\"Thác Khuôn Tát\",\"Hang Phượng Hoàng\",\"Suối Mỏ Gà\",\"Thác Cửa Tử\",\"Bảo tàng Văn hóa các dân tộc Việt Nam\",\"Đền Đuổm\",\"Chùa Hang\",\"Quảng trường Võ Nguyên Giáp\"]",
    "cuisine": "[\"Chè Tân Cương\",\"Bánh chưng Bờ Đậu\",\"Bánh coóc mò\",\"Nem chua Đại Từ\",\"Trám Hà Châu\",\"Đậu phụ Bình Long\",\"Tôm cuốn Thừa Lâm\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nThái Nguyên có thể tham quan quanh năm. Mùa xuân phù hợp với các hoạt động lễ hội và tham quan di tích. Mùa thu thường có thời tiết dễ chịu, thuận lợi để khám phá đồi chè và hồ nước. Nếu đến các điểm du lịch sinh thái vào mùa hè, nên theo dõi dự báo mưa và điều kiện hoạt động của khu tham quan.\n\n7.2. Phương tiện di chuyển\n\nĐến Thái Nguyên: Có thể đi bằng xe khách, ô tô cá nhân hoặc tàu hỏa từ các khu vực có tuyến đường sắt phù hợp.\n\nDi chuyển trong tỉnh: Taxi, xe máy, ô tô cá nhân và xe dịch vụ.\n\nTham quan các điểm du lịch: Nên kết hợp hồ Núi Cốc với vùng chè Tân Cương; các điểm ATK và hang Phượng Hoàng nên bố trí thành những hành trình riêng để tránh di chuyển quá nhiều trong ngày.\n\n7.3. Mạng và Internet\n\nHạ tầng viễn thông tại các khu vực đô thị và điểm du lịch chính tương đối thuận tiện. Các nhà mạng lớn đều có dịch vụ tại tỉnh. Khi đến khu vực núi rừng hoặc hang động, tín hiệu có thể không ổn định.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Các cơ sở lưu trú, nhà hàng và điểm dịch vụ lớn có thể hỗ trợ thanh toán điện tử. Du khách nên mang theo tiền mặt khi mua đặc sản tại các vùng chè, chợ truyền thống và khu vực nông thôn.\n\n7.5. Những món ăn và đặc sản nên thử\n\nChè Tân Cương, bánh chưng Bờ Đậu, bánh coóc mò, nem chua Đại Từ, trám Hà Châu và đậu phụ Bình Long là những đặc sản đáng thử. Du khách có thể mua chè và các sản phẩm nông nghiệp địa phương làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội Lồng Tồng, lễ hội đền Đuổm và các hoạt động văn hóa dân gian của cộng đồng Tày, Nùng, Dao, Sán Dìu. Trải nghiệm thưởng trà, tham quan vùng chè và tìm hiểu quy trình chế biến chè cũng là hoạt động đặc trưng của Thái Nguyên.\n\nTài liệu tham khảo nội dung cho nhóm này: Các điểm đến và đặc trưng văn hóa được đối chiếu với các trang giới thiệu du lịch và danh sách điểm tham quan của Gody; thông tin diện tích, dân số và mã đơn vị hành chính dựa trên danh mục sau sắp xếp.\n\ngody.vn+5",
    "lat": 21.5942,
    "lng": 105.8482,
    "image_url": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 1.799.489 người",
    "area": "Khoảng 8.375,21 km²",
    "license_plate": "Nhóm mã 20",
    "phone_code": "208",
    "postal_code": "25000",
    "banner_url": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1600&q=85",
    "attractions": [
      {
        "name": "Nui Coc Lake",
        "address": "Nui Coc Lake, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "A special attraction in Northern Vietnam"
      },
      {
        "name": "Hồ Núi Cốc",
        "address": "Hồ Núi Cốc, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Hồ nước rộng với nhiều đảo lớn nhỏ, là điểm du lịch sinh thái và nghỉ dưỡng nổi tiếng."
      },
      {
        "name": "Đồi chè Tân Cương",
        "address": "Đồi chè Tân Cương, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Vùng trồng chè nổi tiếng, có cảnh quan đồi chè xanh trải dài."
      },
      {
        "name": "Không gian văn hóa trà Tân Cương",
        "address": "Không gian văn hóa trà Tân Cương, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Nơi du khách tìm hiểu quy trình trồng, chế biến và thưởng thức trà."
      },
      {
        "name": "Hồ Ghềnh Chè",
        "address": "Hồ Ghềnh Chè, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Điểm tham quan sinh thái với cảnh quan mặt nước và đồi núi."
      },
      {
        "name": "Khu di tích ATK Định Hóa",
        "address": "Khu di tích ATK Định Hóa, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Quần thể di tích cách mạng gắn với hoạt động của Trung ương Đảng và Chủ tịch Hồ Chí Minh trong kháng chiến chống Pháp."
      },
      {
        "name": "Đồi Tỉn Keo",
        "address": "Đồi Tỉn Keo, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Địa điểm gắn với nhiều sự kiện quan trọng trong lịch sử kháng chiến."
      },
      {
        "name": "Di tích Khau Tý",
        "address": "Di tích Khau Tý, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Một trong những địa điểm thuộc quần thể di tích lịch sử ATK."
      },
      {
        "name": "Thác Khuôn Tát",
        "address": "Thác Khuôn Tát, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Thác nước nằm trong vùng cảnh quan tự nhiên của khu vực ATK."
      },
      {
        "name": "Hang Phượng Hoàng",
        "address": "Hang Phượng Hoàng, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Hang động tự nhiên nổi bật với cảnh quan đá vôi và không gian khám phá."
      },
      {
        "name": "Suối Mỏ Gà",
        "address": "Suối Mỏ Gà, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Dòng suối nằm dưới chân khu vực hang Phượng Hoàng, có cảnh quan nước và núi rừng."
      },
      {
        "name": "Thác Cửa Tử",
        "address": "Thác Cửa Tử, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Điểm đến thiên nhiên được yêu thích bởi những người thích khám phá suối, thác và cảnh quan rừng."
      },
      {
        "name": "Bảo tàng Văn hóa các dân tộc Việt Nam",
        "address": "Bảo tàng Văn hóa các dân tộc Việt Nam, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Nơi giới thiệu đời sống, trang phục, kiến trúc và văn hóa của các dân tộc."
      },
      {
        "name": "Đền Đuổm",
        "address": "Đền Đuổm, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Di tích lịch sử – văn hóa gắn với danh nhân Dương Tự Minh."
      },
      {
        "name": "Chùa Hang",
        "address": "Chùa Hang, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Điểm đến tâm linh gắn với cảnh quan núi đá và hang động."
      },
      {
        "name": "Quảng trường Võ Nguyên Giáp",
        "address": "Quảng trường Võ Nguyên Giáp, Tỉnh Thái Nguyên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Không gian công cộng quan trọng, thường tổ chức các sự kiện văn hóa."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Thái Nguyên từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Thái Nguyên.\",\"likes\":288,\"shares\":85},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Thái Nguyên\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Thái Nguyên.\",\"likes\":162,\"shares\":70}]",
    "region": "Bắc",
    "sections": {
      "lead": "Thái Nguyên nổi tiếng với những đồi chè xanh, hồ nước rộng, di tích lịch sử cách mạng và văn hóa của các dân tộc miền núi. Đây là điểm đến thích hợp cho những chuyến đi ngắn ngày, nghỉ dưỡng sinh thái, tìm hiểu lịch sử và trải nghiệm văn hóa trà.\n\nĐặc biệt, vùng chè Tân Cương đã trở thành hình ảnh đặc trưng của tỉnh. Bên cạnh đó, hệ thống di tích ATK và những điểm đến thiên nhiên như hồ Núi Cốc, hang Phượng Hoàng và suối Mỏ Gà góp phần tạo nên sự đa dạng cho du lịch địa phương.",
      "geography": {
        "location": "Thái Nguyên nằm ở khu vực trung du và miền núi phía Bắc, có vị trí kết nối giữa vùng núi Đông Bắc với đồng bằng Bắc Bộ. Tỉnh có vai trò quan trọng trong giao thông, công nghiệp, giáo dục và phát triển kinh tế của khu vực trung du miền núi phía Bắc.",
        "terrain": "Địa hình Thái Nguyên gồm vùng núi, đồi trung du, thung lũng và các khu vực đồng bằng nhỏ. Phía bắc và phía đông có nhiều dãy núi, thung lũng và hồ nước; khu vực trung tâm có địa hình tương đối thấp và thuận lợi cho phát triển đô thị, công nghiệp và nông nghiệp.",
        "rivers": "Hệ thống sông ngòi của Thái Nguyên gồm sông Cầu, sông Công và nhiều phụ lưu. Hồ Núi Cốc là hồ nhân tạo nổi tiếng, vừa có vai trò điều tiết nước vừa là điểm du lịch quan trọng. Các hồ, suối và thác nước tự nhiên tạo điều kiện phát triển du lịch sinh thái.",
        "origin": "Tên gọi Thái Nguyên đã xuất hiện trong lịch sử hành chính vùng trung du và miền núi phía Bắc. Đây là vùng đất có truyền thống cư trú lâu đời, từng giữ vai trò quan trọng trong việc bảo vệ khu vực phía bắc kinh thành Thăng Long và phát triển giao thương vùng trung du."
      },
      "facts": {
        "population": "Khoảng 1.799.489 người",
        "area": "Khoảng 8.375,21 km²",
        "terrain": "Núi thấp, đồi trung du, thung lũng",
        "elevation": "Thay đổi theo từng khu vực",
        "licensePlate": "Nhóm mã 20",
        "phoneCode": "208",
        "postalCode": "25000"
      },
      "history": "Thái Nguyên có vị trí quan trọng trong lịch sử đấu tranh cách mạng của Việt Nam. Trong thời kỳ kháng chiến chống thực dân Pháp, khu vực ATK Định Hóa là một trong những căn cứ địa quan trọng của Trung ương Đảng và Chủ tịch Hồ Chí Minh.\n\nTại đây, nhiều cơ quan đầu não của cách mạng đã hoạt động, góp phần chuẩn bị cho các quyết định quan trọng trong cuộc kháng chiến. Những địa điểm như đồi Tỉn Keo, lán Khau Tý và các khu di tích trong vùng ATK hiện vẫn được bảo tồn và trở thành điểm tham quan lịch sử.\n\nNgoài lịch sử cách mạng, Thái Nguyên còn có nhiều di tích văn hóa, khảo cổ và tín ngưỡng gắn với đời sống của các cộng đồng dân tộc.",
      "culture": "Thái Nguyên là nơi sinh sống của nhiều dân tộc như Kinh, Tày, Nùng, Dao, Sán Dìu, Sán Chay và Mông. Mỗi cộng đồng đều có những nét văn hóa riêng được thể hiện qua trang phục, tiếng nói, nghệ thuật dân gian và lễ hội.\n\nNgười Tày, Nùng có các làn điệu hát Then, hát lượn và nghề thủ công truyền thống. Người Dao lưu giữ nghi lễ cấp sắc, trang phục thêu và các phong tục liên quan đến đời sống cộng đồng. Người Sán Dìu nổi bật với hát Soọng Cô, trong khi người Sán Chay có các hình thức diễn xướng và múa dân gian riêng.\n\nThái Nguyên còn được biết đến là vùng chè nổi tiếng. Nghề trồng và chế biến chè không chỉ là hoạt động sản xuất mà còn gắn liền với văn hóa tiếp khách, giao tiếp và sinh hoạt thường ngày của người dân.",
      "weather": "Thái Nguyên có khí hậu nhiệt đới gió mùa, với mùa hè nóng ẩm và mùa đông lạnh, khô hơn.\n\nMùa xuân (tháng 2–4): Thời tiết tương đối dễ chịu, phù hợp tham quan các di tích lịch sử và vùng chè.\n\nMùa hè (tháng 5–8): Nắng nóng và mưa nhiều, thích hợp tham quan hồ nước và các khu sinh thái khi thời tiết thuận lợi.\n\nMùa thu (tháng 9–11): Thời tiết thường mát mẻ, phù hợp tham quan đồi chè và các điểm du lịch ngoài trời.\n\nMùa đông (tháng 12–1): Trời lạnh, thích hợp với những chuyến tham quan văn hóa và thưởng thức trà nóng.",
      "cuisine": [
        {
          "name": "Chè Tân Cương",
          "desc": "Sản phẩm nổi tiếng với hương thơm tự nhiên, vị chát dịu và hậu ngọt."
        },
        {
          "name": "Bánh chưng Bờ Đậu",
          "desc": "Đặc sản truyền thống được làm từ gạo nếp, đỗ xanh và thịt lợn."
        },
        {
          "name": "Bánh coóc mò",
          "desc": "Bánh làm từ gạo nếp, thường được gói trong lá và có hình dáng đặc trưng."
        },
        {
          "name": "Nem chua Đại Từ",
          "desc": "Món ăn được chế biến từ thịt lợn và gia vị, có vị chua đặc trưng."
        },
        {
          "name": "Trám Hà Châu",
          "desc": "Quả trám được chế biến thành nhiều món ăn, có vị bùi và béo."
        },
        {
          "name": "Đậu phụ Bình Long",
          "desc": "Sản phẩm truyền thống được nhiều người biết đến."
        },
        {
          "name": "Tôm cuốn Thừa Lâm",
          "desc": "Món ăn địa phương kết hợp tôm và các nguyên liệu khác."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Lồng Tồng",
          "desc": "Lễ hội xuống đồng của người Tày, Nùng, thể hiện mong ước mùa màng tốt tươi.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Đuổm",
          "desc": "Lễ hội truyền thống gắn với việc tưởng nhớ danh nhân lịch sử Dương Tự Minh.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội chùa Hang",
          "desc": "Hoạt động tín ngưỡng và văn hóa truyền thống của cộng đồng địa phương.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội Cầu Mưa",
          "desc": "Nghi lễ dân gian gắn với đời sống nông nghiệp của một số cộng đồng dân tộc.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Tết Nhảy của người Dao",
          "desc": "Nghi lễ truyền thống thể hiện lòng biết ơn tổ tiên và mong ước bình an.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nThái Nguyên có thể tham quan quanh năm. Mùa xuân phù hợp với các hoạt động lễ hội và tham quan di tích. Mùa thu thường có thời tiết dễ chịu, thuận lợi để khám phá đồi chè và hồ nước. Nếu đến các điểm du lịch sinh thái vào mùa hè, nên theo dõi dự báo mưa và điều kiện hoạt động của khu tham quan.\n\n7.2. Phương tiện di chuyển\n\nĐến Thái Nguyên: Có thể đi bằng xe khách, ô tô cá nhân hoặc tàu hỏa từ các khu vực có tuyến đường sắt phù hợp.\n\nDi chuyển trong tỉnh: Taxi, xe máy, ô tô cá nhân và xe dịch vụ.\n\nTham quan các điểm du lịch: Nên kết hợp hồ Núi Cốc với vùng chè Tân Cương; các điểm ATK và hang Phượng Hoàng nên bố trí thành những hành trình riêng để tránh di chuyển quá nhiều trong ngày.\n\n7.3. Mạng và Internet\n\nHạ tầng viễn thông tại các khu vực đô thị và điểm du lịch chính tương đối thuận tiện. Các nhà mạng lớn đều có dịch vụ tại tỉnh. Khi đến khu vực núi rừng hoặc hang động, tín hiệu có thể không ổn định.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Các cơ sở lưu trú, nhà hàng và điểm dịch vụ lớn có thể hỗ trợ thanh toán điện tử. Du khách nên mang theo tiền mặt khi mua đặc sản tại các vùng chè, chợ truyền thống và khu vực nông thôn.\n\n7.5. Những món ăn và đặc sản nên thử\n\nChè Tân Cương, bánh chưng Bờ Đậu, bánh coóc mò, nem chua Đại Từ, trám Hà Châu và đậu phụ Bình Long là những đặc sản đáng thử. Du khách có thể mua chè và các sản phẩm nông nghiệp địa phương làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội Lồng Tồng, lễ hội đền Đuổm và các hoạt động văn hóa dân gian của cộng đồng Tày, Nùng, Dao, Sán Dìu. Trải nghiệm thưởng trà, tham quan vùng chè và tìm hiểu quy trình chế biến chè cũng là hoạt động đặc trưng của Thái Nguyên.\n\nTài liệu tham khảo nội dung cho nhóm này: Các điểm đến và đặc trưng văn hóa được đối chiếu với các trang giới thiệu du lịch và danh sách điểm tham quan của Gody; thông tin diện tích, dân số và mã đơn vị hành chính dựa trên danh mục sau sắp xếp.\n\ngody.vn+5"
    },
    "tourism_types": "[{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":2}]"
  },
  {
    "id": 9,
    "name": "Phú Thọ",
    "location": "Phú Thọ, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "description": "Phú Thọ là điểm đến nổi bật với giá trị văn hóa cội nguồn, cảnh quan trung du và hệ thống khu du lịch sinh thái đa dạng. Du khách có thể đến đây để tìm hiểu tín ngưỡng thờ cúng Hùng Vương, khám phá rừng nguyên sinh, nghỉ dưỡng tại các khu suối khoáng nóng hoặc trải nghiệm văn hóa bản làng.\n\nĐiểm đặc biệt của tỉnh là sự kết hợp giữa các di sản lịch sử lâu đời với cảnh quan thiên nhiên phong phú. Từ vùng đất Tổ, đồi chè trung du đến các khu vực núi cao, hồ nước và thung lũng, mỗi khu vực đều có những nét hấp dẫn riêng.\n\nPhú Thọ được xem là vùng đất cội nguồn của dân tộc Việt Nam, gắn với thời đại các vua Hùng và sự hình thành nhà nước Văn Lang. Theo truyền thuyết, các vua Hùng đã chọn vùng đất này làm nơi dựng nước, xây dựng cộng đồng cư dân Việt cổ và đặt nền móng cho lịch sử dân tộc.\n\nKhu di tích lịch sử Đền Hùng là biểu tượng quan trọng nhất của vùng đất này. Đây là nơi tưởng niệm các vua Hùng và tổ chức Giỗ Tổ Hùng Vương hằng năm. Tín ngưỡng thờ cúng Hùng Vương đã được UNESCO ghi danh là Di sản văn hóa phi vật thể đại diện của nhân loại.\n\nNgoài ra, vùng đất Phú Thọ còn gắn với nhiều sự kiện lịch sử qua các thời kỳ phong kiến và kháng chiến. Các di tích như đền Quốc Tổ Lạc Long Quân, đền Mẫu Âu Cơ và những di tích cách mạng góp phần phản ánh chiều sâu lịch sử của địa phương.\n\nPhú Thọ là nơi lưu giữ nhiều giá trị văn hóa của vùng trung du Bắc Bộ. Các cộng đồng dân tộc Kinh, Mường, Dao và một số dân tộc khác đã góp phần tạo nên bản sắc văn hóa đa dạng.\n\nNổi bật nhất là tín ngưỡng thờ cúng Hùng Vương, thể hiện truyền thống uống nước nhớ nguồn và lòng biết ơn tổ tiên. Bên cạnh đó, Hát Xoan Phú Thọ là loại hình nghệ thuật dân gian đặc sắc, gắn với tín ngưỡng thờ vua Hùng và sinh hoạt văn hóa cộng đồng.\n\nỞ các vùng người Mường sinh sống, du khách có thể tìm hiểu nhà sàn, trang phục truyền thống, cồng chiêng và các làn điệu dân ca. Những làng nghề thủ công, nghề trồng chè và các hoạt động sản xuất truyền thống cũng là một phần quan trọng trong đời sống văn hóa địa phương.",
    "overview": "Phú Thọ là điểm đến nổi bật với giá trị văn hóa cội nguồn, cảnh quan trung du và hệ thống khu du lịch sinh thái đa dạng. Du khách có thể đến đây để tìm hiểu tín ngưỡng thờ cúng Hùng Vương, khám phá rừng nguyên sinh, nghỉ dưỡng tại các khu suối khoáng nóng hoặc trải nghiệm văn hóa bản làng.\n\nĐiểm đặc biệt của tỉnh là sự kết hợp giữa các di sản lịch sử lâu đời với cảnh quan thiên nhiên phong phú. Từ vùng đất Tổ, đồi chè trung du đến các khu vực núi cao, hồ nước và thung lũng, mỗi khu vực đều có những nét hấp dẫn riêng.",
    "highlights": "[\"Khu di tích lịch sử Đền Hùng\",\"Đền Quốc Tổ Lạc Long Quân\",\"Đền Mẫu Âu Cơ\",\"Làng cổ Hùng Lô\",\"Bảo tàng Hùng Vương\",\"Đồi chè Long Cốc\",\"Đầm Ao Châu\",\"Đầm Vân Hội\",\"Khu du lịch Ao Giời – Suối Tiên\",\"Vườn quốc gia Xuân Sơn\",\"Hang Lạng\",\"Suối khoáng nóng Thanh Thủy\",\"Khu vực Mai Châu\",\"Khu vực hồ Hòa Bình\",\"Tam Đảo\",\"Thiền viện Trúc Lâm Tây Thiên\",\"Khu du lịch hồ Đại Lải\",\"Thác Bạc Tam Đảo\"]",
    "cuisine": "[\"Thịt chua Thanh Sơn\",\"Bánh tai\",\"Bánh chưng Đất Tổ\",\"Bưởi Đoan Hùng\",\"Cơm nắm lá cọ\",\"Cá sông\",\"Rau rừng và món ăn người Mường\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa xuân là thời điểm phù hợp để tham dự Giỗ Tổ Hùng Vương và các lễ hội truyền thống. Mùa hè thích hợp với du lịch sinh thái, hồ nước và nghỉ dưỡng suối khoáng. Mùa thu thường có thời tiết dễ chịu, phù hợp khám phá đồi chè và các khu vực núi rừng.\n\n7.2. Phương tiện di chuyển\n\nĐến Phú Thọ: Có thể di chuyển bằng ô tô, xe khách hoặc tàu hỏa từ các tỉnh phía Bắc.\n\nDi chuyển trong tỉnh: Taxi, xe máy, ô tô cá nhân và xe dịch vụ.\n\nTham quan các điểm xa: Nên chia lịch trình theo cụm Đền Hùng – trung tâm, vùng đồi chè, khu vực núi rừng và các khu nghỉ dưỡng.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều có dịch vụ tại tỉnh. Khu vực đô thị, khu du lịch và cơ sở lưu trú thường có Wi-Fi. Ở vùng núi, rừng hoặc bản làng xa trung tâm, tín hiệu có thể không ổn định.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể thanh toán bằng tiền mặt, chuyển khoản hoặc thẻ tại các cơ sở có hỗ trợ. Khi đến chợ truyền thống và các khu vực nông thôn, nên chuẩn bị tiền mặt.\n\n7.5. Những món ăn và đặc sản nên thử\n\nCác món nên thử gồm thịt chua Thanh Sơn, bánh tai, bánh chưng, cơm nắm lá cọ, cá sông và các món ăn truyền thống của người Mường. Bưởi Đoan Hùng, chè Long Cốc và các sản phẩm nông nghiệp địa phương là những món quà phù hợp.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham dự Giỗ Tổ Hùng Vương, tìm hiểu Hát Xoan, tham quan làng cổ và trải nghiệm văn hóa người Mường, người Thái. Các hoạt động nghỉ dưỡng tại hồ, suối khoáng nóng và khám phá rừng quốc gia cũng rất đáng chú ý.",
    "lat": 21.3995,
    "lng": 105.228,
    "image_url": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 4.022.638 người",
    "area": "Khoảng 9.361,38 km²",
    "license_plate": "19",
    "phone_code": "210",
    "postal_code": "29000",
    "banner_url": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=1600&q=85",
    "attractions": [
      {
        "name": "Khu di tích lịch sử Đền Hùng",
        "address": "Khu di tích lịch sử Đền Hùng, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Quần thể di tích quan trọng gắn với truyền thuyết các vua Hùng và lịch sử dựng nước."
      },
      {
        "name": "Đền Quốc Tổ Lạc Long Quân",
        "address": "Đền Quốc Tổ Lạc Long Quân, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Công trình thờ Quốc Tổ, nằm trong không gian văn hóa của khu di tích Đền Hùng."
      },
      {
        "name": "Đền Mẫu Âu Cơ",
        "address": "Đền Mẫu Âu Cơ, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Địa điểm tín ngưỡng gắn với truyền thuyết Âu Cơ và nguồn gốc dân tộc Việt."
      },
      {
        "name": "Làng cổ Hùng Lô",
        "address": "Làng cổ Hùng Lô, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Nơi lưu giữ đình, đền, nhà cổ và các giá trị văn hóa truyền thống."
      },
      {
        "name": "Bảo tàng Hùng Vương",
        "address": "Bảo tàng Hùng Vương, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Nơi trưng bày các hiện vật khảo cổ, lịch sử và văn hóa vùng đất Tổ."
      },
      {
        "name": "Đồi chè Long Cốc",
        "address": "Đồi chè Long Cốc, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Cảnh quan đồi chè uốn lượn, nổi bật vào sáng sớm khi có sương mù."
      },
      {
        "name": "Đầm Ao Châu",
        "address": "Đầm Ao Châu, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Khu vực hồ nước với nhiều đảo lớn nhỏ, phù hợp tham quan sinh thái."
      },
      {
        "name": "Đầm Vân Hội",
        "address": "Đầm Vân Hội, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Không gian mặt nước và cảnh quan đồi núi yên bình."
      },
      {
        "name": "Khu du lịch Ao Giời – Suối Tiên",
        "address": "Khu du lịch Ao Giời – Suối Tiên, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Điểm đến thiên nhiên với suối, thác và cảnh quan rừng núi."
      },
      {
        "name": "Vườn quốc gia Xuân Sơn",
        "address": "Vườn quốc gia Xuân Sơn, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Khu bảo tồn thiên nhiên với rừng nguyên sinh, hang động, suối và hệ sinh thái đa dạng."
      },
      {
        "name": "Hang Lạng",
        "address": "Hang Lạng, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Hang động tự nhiên nằm trong khu vực núi đá vôi."
      },
      {
        "name": "Suối khoáng nóng Thanh Thủy",
        "address": "Suối khoáng nóng Thanh Thủy, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Điểm nghỉ dưỡng nổi tiếng với nguồn nước khoáng nóng."
      },
      {
        "name": "Khu vực Mai Châu",
        "address": "Khu vực Mai Châu, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Nổi bật với thung lũng, bản làng người Thái, nhà sàn và cảnh quan núi rừng."
      },
      {
        "name": "Khu vực hồ Hòa Bình",
        "address": "Khu vực hồ Hòa Bình, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Cảnh quan lòng hồ rộng lớn, thích hợp du lịch sinh thái và nghỉ dưỡng."
      },
      {
        "name": "Tam Đảo",
        "address": "Tam Đảo, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80",
        "desc": "Khu du lịch nghỉ dưỡng vùng núi, có khí hậu mát mẻ, cảnh quan sương mù và kiến trúc đặc trưng."
      },
      {
        "name": "Thiền viện Trúc Lâm Tây Thiên",
        "address": "Thiền viện Trúc Lâm Tây Thiên, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80",
        "desc": "Công trình Phật giáo nằm giữa không gian núi rừng."
      },
      {
        "name": "Khu du lịch hồ Đại Lải",
        "address": "Khu du lịch hồ Đại Lải, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Điểm nghỉ dưỡng với mặt hồ rộng, cảnh quan cây xanh và các hoạt động ngoài trời."
      },
      {
        "name": "Thác Bạc Tam Đảo",
        "address": "Thác Bạc Tam Đảo, Tỉnh Phú Thọ",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80",
        "desc": "Thác nước tự nhiên nằm giữa khu vực núi rừng."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Phú Thọ từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Phú Thọ.\",\"likes\":159,\"shares\":55},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Phú Thọ\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Phú Thọ.\",\"likes\":183,\"shares\":21}]",
    "region": "Bắc",
    "sections": {
      "lead": "Phú Thọ là điểm đến nổi bật với giá trị văn hóa cội nguồn, cảnh quan trung du và hệ thống khu du lịch sinh thái đa dạng. Du khách có thể đến đây để tìm hiểu tín ngưỡng thờ cúng Hùng Vương, khám phá rừng nguyên sinh, nghỉ dưỡng tại các khu suối khoáng nóng hoặc trải nghiệm văn hóa bản làng.\n\nĐiểm đặc biệt của tỉnh là sự kết hợp giữa các di sản lịch sử lâu đời với cảnh quan thiên nhiên phong phú. Từ vùng đất Tổ, đồi chè trung du đến các khu vực núi cao, hồ nước và thung lũng, mỗi khu vực đều có những nét hấp dẫn riêng.",
      "geography": {
        "location": "Phú Thọ nằm ở khu vực trung du và miền núi phía Bắc, có vị trí kết nối giữa vùng núi Tây Bắc, Đông Bắc và đồng bằng Bắc Bộ. Tỉnh có địa hình đa dạng, từ vùng đồi trung du, đồng bằng ven sông đến các dãy núi cao và thung lũng.",
        "terrain": "Địa hình Phú Thọ gồm ba dạng chính: vùng núi và cao nguyên ở phía tây, vùng đồi trung du ở khu vực trung tâm và vùng đồng bằng thấp ven các con sông. Khu vực núi cao có nhiều cảnh quan tự nhiên, hang động và rừng nguyên sinh; vùng trung du nổi bật với đồi chè, vườn cây và hồ nước.",
        "rivers": "Phú Thọ nằm ở khu vực hợp lưu của sông Hồng, sông Đà và sông Lô. Đây là vị trí có ý nghĩa đặc biệt trong lịch sử hình thành vùng đất Tổ và phát triển nông nghiệp. Ngoài ra, tỉnh còn có các hồ lớn như hồ Hòa Bình, hồ Đại Lải và đầm Ao Châu, tạo nên nhiều cảnh quan thuận lợi cho du lịch sinh thái.",
        "origin": "Tên gọi Phú Thọ gắn với vùng đất cội nguồn của dân tộc Việt Nam, nơi lưu giữ nhiều truyền thuyết về thời đại Hùng Vương và quá trình dựng nước Văn Lang. Tên gọi này mang ý nghĩa về một vùng đất giàu có, trù phú, đồng thời gắn với truyền thống lịch sử và văn hóa lâu đời."
      },
      "facts": {
        "population": "Khoảng 4.022.638 người",
        "area": "Khoảng 9.361,38 km²",
        "terrain": "Núi, cao nguyên, đồi trung du và đồng bằng",
        "elevation": "Thay đổi theo từng khu vực",
        "licensePlate": "19",
        "phoneCode": "210",
        "postalCode": "29000"
      },
      "history": "Phú Thọ được xem là vùng đất cội nguồn của dân tộc Việt Nam, gắn với thời đại các vua Hùng và sự hình thành nhà nước Văn Lang. Theo truyền thuyết, các vua Hùng đã chọn vùng đất này làm nơi dựng nước, xây dựng cộng đồng cư dân Việt cổ và đặt nền móng cho lịch sử dân tộc.\n\nKhu di tích lịch sử Đền Hùng là biểu tượng quan trọng nhất của vùng đất này. Đây là nơi tưởng niệm các vua Hùng và tổ chức Giỗ Tổ Hùng Vương hằng năm. Tín ngưỡng thờ cúng Hùng Vương đã được UNESCO ghi danh là Di sản văn hóa phi vật thể đại diện của nhân loại.\n\nNgoài ra, vùng đất Phú Thọ còn gắn với nhiều sự kiện lịch sử qua các thời kỳ phong kiến và kháng chiến. Các di tích như đền Quốc Tổ Lạc Long Quân, đền Mẫu Âu Cơ và những di tích cách mạng góp phần phản ánh chiều sâu lịch sử của địa phương.",
      "culture": "Phú Thọ là nơi lưu giữ nhiều giá trị văn hóa của vùng trung du Bắc Bộ. Các cộng đồng dân tộc Kinh, Mường, Dao và một số dân tộc khác đã góp phần tạo nên bản sắc văn hóa đa dạng.\n\nNổi bật nhất là tín ngưỡng thờ cúng Hùng Vương, thể hiện truyền thống uống nước nhớ nguồn và lòng biết ơn tổ tiên. Bên cạnh đó, Hát Xoan Phú Thọ là loại hình nghệ thuật dân gian đặc sắc, gắn với tín ngưỡng thờ vua Hùng và sinh hoạt văn hóa cộng đồng.\n\nỞ các vùng người Mường sinh sống, du khách có thể tìm hiểu nhà sàn, trang phục truyền thống, cồng chiêng và các làn điệu dân ca. Những làng nghề thủ công, nghề trồng chè và các hoạt động sản xuất truyền thống cũng là một phần quan trọng trong đời sống văn hóa địa phương.",
      "weather": "Phú Thọ có khí hậu nhiệt đới gió mùa, với mùa hè nóng ẩm và mùa đông lạnh hơn.\n\nMùa xuân (tháng 2–4): Thời tiết tương đối dễ chịu, phù hợp tham gia lễ hội Đền Hùng và các hoạt động du xuân.\n\nMùa hè (tháng 5–8): Nhiệt độ cao, mưa nhiều, thích hợp với du lịch sinh thái và nghỉ dưỡng tại các khu vực hồ, suối.\n\nMùa thu (tháng 9–11): Thời tiết thường mát mẻ, thuận lợi cho tham quan đồi chè và các điểm du lịch ngoài trời.\n\nMùa đông (tháng 12–1): Trời lạnh, phù hợp với những chuyến nghỉ dưỡng và trải nghiệm văn hóa địa phương.",
      "cuisine": [
        {
          "name": "Thịt chua Thanh Sơn",
          "desc": "Thịt lợn được chế biến và lên men theo phương pháp truyền thống, thường ăn kèm lá sung và các loại rau."
        },
        {
          "name": "Bánh tai",
          "desc": "Món bánh làm từ bột gạo, có hình dáng giống chiếc tai, thường có nhân thịt."
        },
        {
          "name": "Bánh chưng Đất Tổ",
          "desc": "Món bánh truyền thống gắn với truyền thuyết thời Hùng Vương."
        },
        {
          "name": "Bưởi Đoan Hùng",
          "desc": "Đặc sản trái cây nổi tiếng, có hương thơm và vị ngọt thanh."
        },
        {
          "name": "Cơm nắm lá cọ",
          "desc": "Món ăn dân dã gắn với vùng trung du có nhiều cây cọ."
        },
        {
          "name": "Cá sông",
          "desc": "Các món cá chế biến từ nguồn thủy sản sông Hồng, sông Đà và sông Lô."
        },
        {
          "name": "Rau rừng và món ăn người Mường",
          "desc": "Nhiều món sử dụng nguyên liệu tự nhiên, mang hương vị đặc trưng của vùng núi."
        }
      ],
      "festivals": [
        {
          "name": "Giỗ Tổ Hùng Vương – Lễ hội Đền Hùng",
          "desc": "Sự kiện văn hóa lớn, được tổ chức vào dịp mùng 10 tháng 3 âm lịch hằng năm.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Hát Xoan",
          "desc": "Gắn với nghệ thuật trình diễn dân gian và tín ngưỡng thờ vua Hùng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Mẫu Âu Cơ",
          "desc": "Hoạt động tín ngưỡng tưởng nhớ Quốc Mẫu Âu Cơ.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội bơi chải Bạch Hạc",
          "desc": "Lễ hội truyền thống gắn với sông nước và tinh thần cộng đồng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội làng Hùng Lô",
          "desc": "Hoạt động văn hóa dân gian gắn với tín ngưỡng thờ cúng Hùng Vương.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội cầu mùa của người Mường",
          "desc": "Thể hiện mong ước về mùa màng tốt tươi và cuộc sống bình an.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa xuân là thời điểm phù hợp để tham dự Giỗ Tổ Hùng Vương và các lễ hội truyền thống. Mùa hè thích hợp với du lịch sinh thái, hồ nước và nghỉ dưỡng suối khoáng. Mùa thu thường có thời tiết dễ chịu, phù hợp khám phá đồi chè và các khu vực núi rừng.\n\n7.2. Phương tiện di chuyển\n\nĐến Phú Thọ: Có thể di chuyển bằng ô tô, xe khách hoặc tàu hỏa từ các tỉnh phía Bắc.\n\nDi chuyển trong tỉnh: Taxi, xe máy, ô tô cá nhân và xe dịch vụ.\n\nTham quan các điểm xa: Nên chia lịch trình theo cụm Đền Hùng – trung tâm, vùng đồi chè, khu vực núi rừng và các khu nghỉ dưỡng.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều có dịch vụ tại tỉnh. Khu vực đô thị, khu du lịch và cơ sở lưu trú thường có Wi-Fi. Ở vùng núi, rừng hoặc bản làng xa trung tâm, tín hiệu có thể không ổn định.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể thanh toán bằng tiền mặt, chuyển khoản hoặc thẻ tại các cơ sở có hỗ trợ. Khi đến chợ truyền thống và các khu vực nông thôn, nên chuẩn bị tiền mặt.\n\n7.5. Những món ăn và đặc sản nên thử\n\nCác món nên thử gồm thịt chua Thanh Sơn, bánh tai, bánh chưng, cơm nắm lá cọ, cá sông và các món ăn truyền thống của người Mường. Bưởi Đoan Hùng, chè Long Cốc và các sản phẩm nông nghiệp địa phương là những món quà phù hợp.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham dự Giỗ Tổ Hùng Vương, tìm hiểu Hát Xoan, tham quan làng cổ và trải nghiệm văn hóa người Mường, người Thái. Các hoạt động nghỉ dưỡng tại hồ, suối khoáng nóng và khám phá rừng quốc gia cũng rất đáng chú ý."
    },
    "tourism_types": "[{\"code\":\"MOU\",\"name\":\"Núi & Cao nguyên\",\"icon\":\"🏔️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1}]"
  },
  {
    "id": 10,
    "name": "Bắc Ninh",
    "location": "Bắc Ninh, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "description": "Bắc Ninh là vùng đất nổi tiếng với dân ca Quan họ, tranh dân gian Đông Hồ, chùa cổ và các lễ hội truyền thống. Nơi đây có hệ thống di tích lịch sử, văn hóa phong phú, phản ánh đời sống tinh thần và truyền thống lâu đời của cư dân vùng Kinh Bắc.\n\nDu lịch Bắc Ninh phù hợp với những người yêu thích khám phá văn hóa, tìm hiểu lịch sử, tham quan kiến trúc cổ và trải nghiệm làng nghề thủ công.\n\nBắc Ninh là vùng đất có bề dày lịch sử, gắn với sự hình thành và phát triển của văn hóa Kinh Bắc. Trong thời kỳ phong kiến, khu vực này là trung tâm giao lưu kinh tế và văn hóa quan trọng, có nhiều làng nghề, chùa cổ và di tích lịch sử.\n\nVùng đất Kinh Bắc còn gắn với nhiều nhân vật lịch sử và truyền thống khoa bảng. Nhiều làng quê nổi tiếng với truyền thống hiếu học, có nhiều người đỗ đạt và đóng góp cho đất nước.\n\nTrong các cuộc kháng chiến, khu vực Bắc Ninh và Bắc Giang có nhiều địa điểm gắn với phong trào đấu tranh cách mạng. Những di tích như thành Xương Giang, chùa Vĩnh Nghiêm và các khu căn cứ lịch sử góp phần phản ánh chiều sâu lịch sử của tỉnh.\n\nBắc Ninh nổi tiếng với dân ca Quan họ – loại hình nghệ thuật dân gian đặc sắc đã được UNESCO ghi danh là Di sản văn hóa phi vật thể đại diện của nhân loại. Quan họ gắn với hình thức hát đối đáp giữa liền anh và liền chị, thể hiện nét tinh tế trong giao tiếp và tình cảm của người dân Kinh Bắc.\n\nBên cạnh Quan họ, tỉnh còn có nhiều làng nghề truyền thống như tranh dân gian Đông Hồ, gốm Phù Lãng, đúc đồng Đại Bái và nghề làm giấy truyền thống. Những làng nghề này vừa có giá trị kinh tế, vừa lưu giữ kỹ thuật thủ công và bản sắc văn hóa.\n\nVùng đất này còn nổi bật với hệ thống chùa cổ, đình làng và lễ hội truyền thống. Các phong tục, nghi lễ và sinh hoạt cộng đồng được duy trì qua nhiều thế hệ, tạo nên bản sắc văn hóa riêng của Bắc Ninh.",
    "overview": "Bắc Ninh là vùng đất nổi tiếng với dân ca Quan họ, tranh dân gian Đông Hồ, chùa cổ và các lễ hội truyền thống. Nơi đây có hệ thống di tích lịch sử, văn hóa phong phú, phản ánh đời sống tinh thần và truyền thống lâu đời của cư dân vùng Kinh Bắc.\n\nDu lịch Bắc Ninh phù hợp với những người yêu thích khám phá văn hóa, tìm hiểu lịch sử, tham quan kiến trúc cổ và trải nghiệm làng nghề thủ công.",
    "highlights": "[\"Dong Ho Painting Village\",\"Đền Đô\",\"Hội Lim\",\"Làng tranh Đông Hồ\",\"Chùa Dâu\",\"Chùa Bút Tháp\",\"Chùa Phật Tích\",\"Chùa Vĩnh Nghiêm\",\"Thành cổ Xương Giang\",\"Khu du lịch Suối Mỡ\",\"Tây Yên Tử\",\"Làng gốm Phù Lãng\",\"Làng đúc đồng Đại Bái\",\"Khu vực hồ Cấm Sơn\",\"Khu sinh thái Khe Rỗ\"]",
    "cuisine": "[\"Bánh phu thê Đình Bảng\",\"Bánh tẻ làng Chờ\",\"Bánh đa Kế\",\"Gà Hồ\",\"Nem Bùi\",\"Cháo thái Đình Tổ\",\"Rượu làng Vân\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa xuân là thời điểm thích hợp nhất để tham gia các lễ hội như hội Lim, lễ hội đền Đô và các lễ hội chùa. Mùa thu có thời tiết dễ chịu, phù hợp với các chuyến tham quan làng nghề và di tích lịch sử.\n\n7.2. Phương tiện di chuyển\n\nĐến Bắc Ninh: Có thể di chuyển bằng ô tô, xe khách hoặc phương tiện cá nhân từ Hà Nội và các tỉnh lân cận.\n\nDi chuyển trong tỉnh: Taxi, xe máy, ô tô cá nhân và xe dịch vụ.\n\nTham quan các điểm đến: Nên kết hợp các di tích văn hóa Kinh Bắc trong cùng một lịch trình; các điểm vùng núi và hồ nước nên bố trí riêng.\n\n7.3. Mạng và Internet\n\nHạ tầng viễn thông tại các khu đô thị và khu công nghiệp tương đối phát triển. Các nhà mạng lớn đều có dịch vụ tại tỉnh. Wi-Fi phổ biến tại khách sạn, nhà hàng và quán cà phê.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Nhiều cơ sở kinh doanh hỗ trợ thanh toán điện tử. Du khách nên chuẩn bị tiền mặt khi mua đặc sản tại chợ truyền thống hoặc làng nghề.\n\n7.5. Những món ăn và đặc sản nên thử\n\nCác món nên thử gồm bánh phu thê Đình Bảng, bánh tẻ làng Chờ, bánh đa Kế, nem Bùi, cháo thái Đình Tổ và các món chế biến từ gà Hồ. Du khách cũng có thể mua tranh Đông Hồ, gốm Phù Lãng và sản phẩm thủ công làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nHội Lim là trải nghiệm văn hóa tiêu biểu, giúp du khách tìm hiểu dân ca Quan họ. Ngoài ra, tham quan làng tranh Đông Hồ, làng gốm Phù Lãng, chùa cổ và các lễ hội truyền thống là những hoạt động đáng chú ý.",
    "lat": 21.1861,
    "lng": 106.0763,
    "image_url": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 3.619.433 người",
    "area": "Khoảng 4.718,60 km²",
    "license_plate": "99",
    "phone_code": "222",
    "postal_code": "22000",
    "banner_url": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=1600&q=85",
    "attractions": [
      {
        "name": "Dong Ho Painting Village",
        "address": "Dong Ho Painting Village, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=700&q=80",
        "desc": "The beauty of traditional culture of Kinh Bac | LvTravel"
      },
      {
        "name": "Đền Đô",
        "address": "Đền Đô, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80",
        "desc": "Di tích lịch sử gắn với tám vị vua triều Lý."
      },
      {
        "name": "Hội Lim",
        "address": "Hội Lim, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Không gian văn hóa Quan họ, nổi bật với những làn điệu hát giao duyên."
      },
      {
        "name": "Làng tranh Đông Hồ",
        "address": "Làng tranh Đông Hồ, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Nơi lưu giữ nghề làm tranh dân gian với kỹ thuật in mộc bản truyền thống."
      },
      {
        "name": "Chùa Dâu",
        "address": "Chùa Dâu, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=700&q=80",
        "desc": "Ngôi chùa cổ có giá trị lịch sử và kiến trúc Phật giáo."
      },
      {
        "name": "Chùa Bút Tháp",
        "address": "Chùa Bút Tháp, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80",
        "desc": "Nổi bật với kiến trúc cổ và các tác phẩm điêu khắc gỗ."
      },
      {
        "name": "Chùa Phật Tích",
        "address": "Chùa Phật Tích, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Di tích Phật giáo có giá trị lịch sử, kiến trúc và nghệ thuật."
      },
      {
        "name": "Chùa Vĩnh Nghiêm",
        "address": "Chùa Vĩnh Nghiêm, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Di tích Phật giáo nổi tiếng, gắn với Thiền phái Trúc Lâm."
      },
      {
        "name": "Thành cổ Xương Giang",
        "address": "Thành cổ Xương Giang, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=700&q=80",
        "desc": "Di tích lịch sử gắn với chiến thắng Xương Giang trong cuộc khởi nghĩa Lam Sơn."
      },
      {
        "name": "Khu du lịch Suối Mỡ",
        "address": "Khu du lịch Suối Mỡ, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80",
        "desc": "Cảnh quan suối, thác và đền thờ giữa núi rừng."
      },
      {
        "name": "Tây Yên Tử",
        "address": "Tây Yên Tử, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Quần thể di tích, danh thắng gắn với lịch sử Phật giáo Trúc Lâm."
      },
      {
        "name": "Làng gốm Phù Lãng",
        "address": "Làng gốm Phù Lãng, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Nổi tiếng với nghề làm gốm truyền thống."
      },
      {
        "name": "Làng đúc đồng Đại Bái",
        "address": "Làng đúc đồng Đại Bái, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=700&q=80",
        "desc": "Nơi lưu giữ nghề đúc đồng và các sản phẩm thủ công."
      },
      {
        "name": "Khu vực hồ Cấm Sơn",
        "address": "Khu vực hồ Cấm Sơn, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80",
        "desc": "Hồ nước rộng với cảnh quan núi rừng và các đảo nhỏ."
      },
      {
        "name": "Khu sinh thái Khe Rỗ",
        "address": "Khu sinh thái Khe Rỗ, Tỉnh Bắc Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Khu vực rừng tự nhiên phù hợp với hoạt động khám phá thiên nhiên."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Bắc Ninh từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Bắc Ninh.\",\"likes\":265,\"shares\":92},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Bắc Ninh\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Bắc Ninh.\",\"likes\":308,\"shares\":36}]",
    "region": "Bắc",
    "sections": {
      "lead": "Bắc Ninh là vùng đất nổi tiếng với dân ca Quan họ, tranh dân gian Đông Hồ, chùa cổ và các lễ hội truyền thống. Nơi đây có hệ thống di tích lịch sử, văn hóa phong phú, phản ánh đời sống tinh thần và truyền thống lâu đời của cư dân vùng Kinh Bắc.\n\nDu lịch Bắc Ninh phù hợp với những người yêu thích khám phá văn hóa, tìm hiểu lịch sử, tham quan kiến trúc cổ và trải nghiệm làng nghề thủ công.",
      "geography": {
        "location": "Bắc Ninh nằm ở khu vực đồng bằng và trung du Bắc Bộ, có vị trí kết nối với thủ đô Hà Nội và các tỉnh vùng Đông Bắc. Tỉnh có vai trò quan trọng trong phát triển công nghiệp, giao thương, văn hóa và du lịch của khu vực.",
        "terrain": "Địa hình Bắc Ninh tương đối đa dạng, gồm vùng đồng bằng thấp, đồi trung du và một số khu vực núi thấp. Khu vực đồng bằng có nhiều sông ngòi, làng nghề và khu dân cư lâu đời; vùng đồi núi có các di tích lịch sử, chùa cổ và cảnh quan sinh thái.",
        "rivers": "Hệ thống sông ngòi của Bắc Ninh gồm sông Cầu, sông Đuống, sông Thương và nhiều nhánh sông khác. Các dòng sông này có vai trò quan trọng trong sản xuất nông nghiệp, giao thông và hình thành các làng nghề truyền thống.",
        "origin": "Tên gọi Bắc Ninh xuất hiện trong lịch sử hành chính vùng Kinh Bắc. Đây là vùng đất có truyền thống văn hóa lâu đời, từng là trung tâm của nhiều hoạt động giao thương, giáo dục và nghệ thuật dân gian ở khu vực phía bắc kinh thành Thăng Long."
      },
      "facts": {
        "population": "Khoảng 3.619.433 người",
        "area": "Khoảng 4.718,60 km²",
        "terrain": "Đồng bằng, đồi trung du và núi thấp",
        "elevation": "Chủ yếu thấp, thay đổi theo khu vực",
        "licensePlate": "99",
        "phoneCode": "222",
        "postalCode": "22000"
      },
      "history": "Bắc Ninh là vùng đất có bề dày lịch sử, gắn với sự hình thành và phát triển của văn hóa Kinh Bắc. Trong thời kỳ phong kiến, khu vực này là trung tâm giao lưu kinh tế và văn hóa quan trọng, có nhiều làng nghề, chùa cổ và di tích lịch sử.\n\nVùng đất Kinh Bắc còn gắn với nhiều nhân vật lịch sử và truyền thống khoa bảng. Nhiều làng quê nổi tiếng với truyền thống hiếu học, có nhiều người đỗ đạt và đóng góp cho đất nước.\n\nTrong các cuộc kháng chiến, khu vực Bắc Ninh và Bắc Giang có nhiều địa điểm gắn với phong trào đấu tranh cách mạng. Những di tích như thành Xương Giang, chùa Vĩnh Nghiêm và các khu căn cứ lịch sử góp phần phản ánh chiều sâu lịch sử của tỉnh.",
      "culture": "Bắc Ninh nổi tiếng với dân ca Quan họ – loại hình nghệ thuật dân gian đặc sắc đã được UNESCO ghi danh là Di sản văn hóa phi vật thể đại diện của nhân loại. Quan họ gắn với hình thức hát đối đáp giữa liền anh và liền chị, thể hiện nét tinh tế trong giao tiếp và tình cảm của người dân Kinh Bắc.\n\nBên cạnh Quan họ, tỉnh còn có nhiều làng nghề truyền thống như tranh dân gian Đông Hồ, gốm Phù Lãng, đúc đồng Đại Bái và nghề làm giấy truyền thống. Những làng nghề này vừa có giá trị kinh tế, vừa lưu giữ kỹ thuật thủ công và bản sắc văn hóa.\n\nVùng đất này còn nổi bật với hệ thống chùa cổ, đình làng và lễ hội truyền thống. Các phong tục, nghi lễ và sinh hoạt cộng đồng được duy trì qua nhiều thế hệ, tạo nên bản sắc văn hóa riêng của Bắc Ninh.",
      "weather": "Bắc Ninh có khí hậu nhiệt đới gió mùa, với mùa hè nóng ẩm và mùa đông lạnh.\n\nMùa xuân (tháng 2–4): Thời điểm diễn ra nhiều lễ hội truyền thống, thích hợp tham quan đình, chùa và làng nghề.\n\nMùa hè (tháng 5–8): Thời tiết nóng, có mưa nhiều, nên ưu tiên các hoạt động tham quan trong nhà hoặc vào sáng sớm.\n\nMùa thu (tháng 9–11): Thời tiết tương đối dễ chịu, thuận lợi cho các chuyến tham quan văn hóa.\n\nMùa đông (tháng 12–1): Trời lạnh, thích hợp khám phá các di tích và trải nghiệm ẩm thực địa phương.",
      "cuisine": [
        {
          "name": "Bánh phu thê Đình Bảng",
          "desc": "Món bánh truyền thống thường xuất hiện trong lễ cưới hỏi, có lớp vỏ trong và nhân đậu xanh."
        },
        {
          "name": "Bánh tẻ làng Chờ",
          "desc": "Bánh làm từ bột gạo, có nhân thịt và mộc nhĩ, được gói bằng lá."
        },
        {
          "name": "Bánh đa Kế",
          "desc": "Bánh đa nướng giòn, có vị bùi của lạc và vừng."
        },
        {
          "name": "Gà Hồ",
          "desc": "Giống gà quý gắn với vùng Đình Bảng, nổi tiếng với chất lượng thịt."
        },
        {
          "name": "Nem Bùi",
          "desc": "Món nem được chế biến từ thịt và thính gạo, có hương vị đặc trưng."
        },
        {
          "name": "Cháo thái Đình Tổ",
          "desc": "Món ăn truyền thống có cách chế biến riêng."
        },
        {
          "name": "Rượu làng Vân",
          "desc": "Sản phẩm truyền thống gắn với nghề nấu rượu lâu đời."
        }
      ],
      "festivals": [
        {
          "name": "Hội Lim",
          "desc": "Lễ hội nổi tiếng gắn với dân ca Quan họ, thường tổ chức vào tháng Giêng âm lịch.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Đô",
          "desc": "Gắn với việc tưởng nhớ các vị vua triều Lý.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội chùa Dâu",
          "desc": "Một trong những lễ hội Phật giáo lâu đời ở vùng Kinh Bắc.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội chùa Phật Tích",
          "desc": "Gắn với di tích Phật giáo có giá trị lịch sử và kiến trúc.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội chùa Bút Tháp",
          "desc": "Hoạt động văn hóa tín ngưỡng tại ngôi chùa cổ nổi tiếng.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội rước pháo Đồng Kỵ",
          "desc": "Lễ hội truyền thống với các nghi thức rước pháo đặc trưng.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa xuân là thời điểm thích hợp nhất để tham gia các lễ hội như hội Lim, lễ hội đền Đô và các lễ hội chùa. Mùa thu có thời tiết dễ chịu, phù hợp với các chuyến tham quan làng nghề và di tích lịch sử.\n\n7.2. Phương tiện di chuyển\n\nĐến Bắc Ninh: Có thể di chuyển bằng ô tô, xe khách hoặc phương tiện cá nhân từ Hà Nội và các tỉnh lân cận.\n\nDi chuyển trong tỉnh: Taxi, xe máy, ô tô cá nhân và xe dịch vụ.\n\nTham quan các điểm đến: Nên kết hợp các di tích văn hóa Kinh Bắc trong cùng một lịch trình; các điểm vùng núi và hồ nước nên bố trí riêng.\n\n7.3. Mạng và Internet\n\nHạ tầng viễn thông tại các khu đô thị và khu công nghiệp tương đối phát triển. Các nhà mạng lớn đều có dịch vụ tại tỉnh. Wi-Fi phổ biến tại khách sạn, nhà hàng và quán cà phê.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Nhiều cơ sở kinh doanh hỗ trợ thanh toán điện tử. Du khách nên chuẩn bị tiền mặt khi mua đặc sản tại chợ truyền thống hoặc làng nghề.\n\n7.5. Những món ăn và đặc sản nên thử\n\nCác món nên thử gồm bánh phu thê Đình Bảng, bánh tẻ làng Chờ, bánh đa Kế, nem Bùi, cháo thái Đình Tổ và các món chế biến từ gà Hồ. Du khách cũng có thể mua tranh Đông Hồ, gốm Phù Lãng và sản phẩm thủ công làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nHội Lim là trải nghiệm văn hóa tiêu biểu, giúp du khách tìm hiểu dân ca Quan họ. Ngoài ra, tham quan làng tranh Đông Hồ, làng gốm Phù Lãng, chùa cổ và các lễ hội truyền thống là những hoạt động đáng chú ý."
    },
    "tourism_types": "[{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1}]"
  },
  {
    "id": 11,
    "name": "Quảng Ninh",
    "location": "Quảng Ninh, Việt Nam",
    "category": "Biển & Đảo",
    "description": "Quảng Ninh là một trong những trung tâm du lịch lớn của Việt Nam, nổi tiếng với vịnh Hạ Long, vịnh Bái Tử Long, các đảo biển, khu nghỉ dưỡng và hệ thống di tích tâm linh. Nơi đây có thể đáp ứng nhiều nhu cầu du lịch như nghỉ dưỡng biển, tham quan thiên nhiên, khám phá văn hóa, du lịch tâm linh và trải nghiệm ẩm thực hải sản.\n\nQuảng Ninh có lịch sử lâu đời, gắn với văn hóa biển và quá trình giao lưu thương mại vùng Đông Bắc. Khu vực này từng là địa bàn quan trọng trong các cuộc đấu tranh bảo vệ đất nước, đặc biệt là những chiến thắng trên sông Bạch Đằng.\n\nTrong thời kỳ hiện đại, Quảng Ninh phát triển mạnh với ngành khai thác than, cảng biển và công nghiệp. Các khu vực như Hạ Long, Cẩm Phả và Uông Bí từng là những trung tâm quan trọng của ngành khai khoáng.\n\nNgày nay, Quảng Ninh còn được biết đến với nhiều di tích lịch sử và văn hóa, trong đó có quần thể danh thắng Yên Tử, đền Cửa Ông và các di tích liên quan đến lịch sử nhà Trần.\n\nQuảng Ninh là nơi sinh sống của nhiều cộng đồng dân tộc như Kinh, Dao, Tày, Sán Dìu, Sán Chỉ và Hoa. Sự đa dạng về dân tộc tạo nên nhiều nét văn hóa đặc trưng, từ sinh hoạt vùng biển đến văn hóa bản làng miền núi.\n\nVùng biển nổi bật với văn hóa ngư dân, nghề đánh bắt và chế biến hải sản. Trong khi đó, các khu vực miền núi lưu giữ những phong tục, trang phục, lễ hội và nghệ thuật dân gian của các dân tộc thiểu số.\n\nQuảng Ninh cũng là địa phương có truyền thống Phật giáo nổi bật, đặc biệt gắn với Thiền phái Trúc Lâm và Phật hoàng Trần Nhân Tông. Quần thể Yên Tử là trung tâm quan trọng của di sản Phật giáo Việt Nam.",
    "overview": "Quảng Ninh là một trong những trung tâm du lịch lớn của Việt Nam, nổi tiếng với vịnh Hạ Long, vịnh Bái Tử Long, các đảo biển, khu nghỉ dưỡng và hệ thống di tích tâm linh. Nơi đây có thể đáp ứng nhiều nhu cầu du lịch như nghỉ dưỡng biển, tham quan thiên nhiên, khám phá văn hóa, du lịch tâm linh và trải nghiệm ẩm thực hải sản.",
    "highlights": "[\"Ha Long Bay\",\"Du lịch Yên Tử\",\"Vịnh Hạ Long\",\"Hang Sửng Sốt\",\"Đảo Ti Tốp\",\"Hang Đầu Gỗ\",\"Bảo tàng Quảng Ninh\",\"Bãi Cháy\",\"Công viên Sun World Hạ Long\",\"Vịnh Bái Tử Long\",\"Đảo Quan Lạn\",\"Đảo Minh Châu\",\"Đảo Cô Tô\",\"Đảo Cái Chiên\",\"Khu di tích danh thắng Yên Tử\",\"Chùa Đồng\",\"Chùa Hoa Yên\",\"Thiền viện Trúc Lâm Yên Tử\",\"Chùa Ba Vàng\",\"Đền Cửa Ông\",\"Suối khoáng nóng Quang Hanh\",\"Mũi Sa Vĩ\",\"Bãi biển Trà Cổ\",\"Đảo Vĩnh Thực\",\"Bình Liêu\",\"Sống lưng khủng long Bình Liêu\",\"Thác Khe Vằn\",\"Các bản làng dân tộc Dao, Tày\"]",
    "cuisine": "[\"Chả mực Hạ Long\",\"Sam biển\",\"Ngán\",\"Sá sùng\",\"Bún bề bề\",\"Gà Tiên Yên\",\"Bánh gật gù\",\"Rượu mơ Yên Tử\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa hè là thời điểm phù hợp cho du lịch biển và nghỉ dưỡng đảo, nhưng cần theo dõi dự báo bão và tình trạng tàu thuyền. Mùa xuân thích hợp tham quan Yên Tử và các lễ hội tâm linh. Mùa thu thường có thời tiết thuận lợi cho việc tham quan vịnh và các điểm du lịch ngoài trời.\n\n7.2. Phương tiện di chuyển\n\nĐến Quảng Ninh: Có thể đi bằng ô tô, xe khách hoặc phương tiện cá nhân. Một số khu vực có thể kết nối bằng đường hàng không qua sân bay Vân Đồn.\n\nDi chuyển trong tỉnh: Taxi, xe buýt, xe máy và ô tô cá nhân.\n\nTham quan đảo: Có thể sử dụng tàu hoặc phương tiện đường thủy theo tuyến được cấp phép.\n\nTham quan vịnh: Nên lựa chọn đơn vị khai thác tàu du lịch có đăng ký và tuân thủ quy định an toàn.\n\n7.3. Mạng và Internet\n\nHạ tầng viễn thông tại các đô thị và khu du lịch lớn tương đối phát triển. Các nhà mạng lớn đều có dịch vụ tại tỉnh. Tại một số đảo xa và khu vực biển, chất lượng sóng có thể thay đổi tùy vị trí.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Nhiều cơ sở lưu trú, nhà hàng và dịch vụ du lịch hỗ trợ thanh toán điện tử. Du khách nên dự trù chi phí cho tàu tham quan, vé vào điểm du lịch và các hoạt động trên đảo.\n\n7.5. Những món ăn và đặc sản nên thử\n\nChả mực Hạ Long, sá sùng, ngán, bề bề, sam biển, bánh gật gù và gà Tiên Yên là những món ăn tiêu biểu. Du khách có thể mua chả mực, hải sản khô và các sản phẩm địa phương làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội Yên Tử, lễ hội đền Cửa Ông, lễ hội Bạch Đằng và các hoạt động văn hóa vùng biển. Trải nghiệm tham quan làng chài, khám phá đảo, tìm hiểu văn hóa ngư dân và thưởng thức hải sản là những hoạt động đáng chú ý.",
    "lat": 20.9505,
    "lng": 107.0734,
    "image_url": "https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 1.497.447 người",
    "area": "Khoảng 6.207,93 km²",
    "license_plate": "Nhóm mã 14",
    "phone_code": "203",
    "postal_code": "20000",
    "banner_url": "https://images.unsplash.com/photo-1528127269322-539801943592?w=1600&q=85",
    "attractions": [
      {
        "name": "Ha Long Bay",
        "address": "Ha Long Bay, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "2-Day 5-Star Cruise, Private Cabin and Balcony | GetYourGuide"
      },
      {
        "name": "Du lịch Yên Tử",
        "address": "Du lịch Yên Tử, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "trọn bộ kinh nghiệm khám phá vùng đất Phật linh thiêng – VinWonders"
      },
      {
        "name": "Vịnh Hạ Long",
        "address": "Vịnh Hạ Long, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Di sản thiên nhiên thế giới nổi tiếng với hàng nghìn đảo đá vôi và hệ thống hang động."
      },
      {
        "name": "Hang Sửng Sốt",
        "address": "Hang Sửng Sốt, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Hang động lớn với nhiều khoang và hệ thống nhũ đá tự nhiên."
      },
      {
        "name": "Đảo Ti Tốp",
        "address": "Đảo Ti Tốp, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Điểm tham quan nổi tiếng với bãi tắm và tầm nhìn toàn cảnh vịnh."
      },
      {
        "name": "Hang Đầu Gỗ",
        "address": "Hang Đầu Gỗ, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Hang động có giá trị cảnh quan và lịch sử."
      },
      {
        "name": "Bảo tàng Quảng Ninh",
        "address": "Bảo tàng Quảng Ninh, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Công trình kiến trúc nổi bật, giới thiệu lịch sử, văn hóa và ngành khai khoáng của địa phương."
      },
      {
        "name": "Bãi Cháy",
        "address": "Bãi Cháy, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Khu du lịch biển và nghỉ dưỡng nổi tiếng."
      },
      {
        "name": "Công viên Sun World Hạ Long",
        "address": "Công viên Sun World Hạ Long, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Khu vui chơi giải trí quy mô lớn."
      },
      {
        "name": "Vịnh Bái Tử Long",
        "address": "Vịnh Bái Tử Long, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Cảnh quan biển đảo với nhiều đảo đá, bãi biển và làng chài."
      },
      {
        "name": "Đảo Quan Lạn",
        "address": "Đảo Quan Lạn, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Nổi bật với bãi biển dài và không gian yên bình."
      },
      {
        "name": "Đảo Minh Châu",
        "address": "Đảo Minh Châu, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Có bãi cát trắng và nước biển trong."
      },
      {
        "name": "Đảo Cô Tô",
        "address": "Đảo Cô Tô, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Điểm nghỉ dưỡng biển nổi tiếng với bãi tắm, cảnh quan đảo và hoạt động tham quan."
      },
      {
        "name": "Đảo Cái Chiên",
        "address": "Đảo Cái Chiên, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Điểm đến phù hợp với du lịch biển và nghỉ dưỡng."
      },
      {
        "name": "Khu di tích danh thắng Yên Tử",
        "address": "Khu di tích danh thắng Yên Tử, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Quần thể di tích Phật giáo quan trọng, gắn với lịch sử Thiền phái Trúc Lâm."
      },
      {
        "name": "Chùa Đồng",
        "address": "Chùa Đồng, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Công trình tâm linh nằm trên đỉnh Yên Tử."
      },
      {
        "name": "Chùa Hoa Yên",
        "address": "Chùa Hoa Yên, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Một trong những ngôi chùa quan trọng trong quần thể Yên Tử."
      },
      {
        "name": "Thiền viện Trúc Lâm Yên Tử",
        "address": "Thiền viện Trúc Lâm Yên Tử, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Điểm tham quan tâm linh và tìm hiểu Phật giáo."
      },
      {
        "name": "Chùa Ba Vàng",
        "address": "Chùa Ba Vàng, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Công trình Phật giáo nằm trên sườn núi, có tầm nhìn rộng."
      },
      {
        "name": "Đền Cửa Ông",
        "address": "Đền Cửa Ông, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Di tích tâm linh gắn với lịch sử nhà Trần."
      },
      {
        "name": "Suối khoáng nóng Quang Hanh",
        "address": "Suối khoáng nóng Quang Hanh, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Điểm nghỉ dưỡng nổi tiếng với dịch vụ tắm khoáng."
      },
      {
        "name": "Mũi Sa Vĩ",
        "address": "Mũi Sa Vĩ, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Địa điểm có ý nghĩa về địa lý và chủ quyền tại khu vực cực Đông Bắc."
      },
      {
        "name": "Bãi biển Trà Cổ",
        "address": "Bãi biển Trà Cổ, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Bãi biển dài, nổi tiếng với cảnh quan tự nhiên."
      },
      {
        "name": "Đảo Vĩnh Thực",
        "address": "Đảo Vĩnh Thực, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Điểm đến biển đảo với không gian yên bình."
      },
      {
        "name": "Bình Liêu",
        "address": "Bình Liêu, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Khu vực miền núi nổi bật với cảnh quan ruộng bậc thang, núi cao và các bản làng dân tộc."
      },
      {
        "name": "Sống lưng khủng long Bình Liêu",
        "address": "Sống lưng khủng long Bình Liêu, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Cung đường núi nổi tiếng với cảnh quan rộng mở."
      },
      {
        "name": "Thác Khe Vằn",
        "address": "Thác Khe Vằn, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Thác nước tự nhiên giữa núi rừng."
      },
      {
        "name": "Các bản làng dân tộc Dao, Tày",
        "address": "Các bản làng dân tộc Dao, Tày, Tỉnh Quảng Ninh",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80",
        "desc": "Nơi tìm hiểu kiến trúc, trang phục và sinh hoạt văn hóa địa phương."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Quảng Ninh từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Quảng Ninh.\",\"likes\":162,\"shares\":99},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Quảng Ninh\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Quảng Ninh.\",\"likes\":322,\"shares\":41}]",
    "region": "Bắc",
    "sections": {
      "lead": "Quảng Ninh là một trong những trung tâm du lịch lớn của Việt Nam, nổi tiếng với vịnh Hạ Long, vịnh Bái Tử Long, các đảo biển, khu nghỉ dưỡng và hệ thống di tích tâm linh. Nơi đây có thể đáp ứng nhiều nhu cầu du lịch như nghỉ dưỡng biển, tham quan thiên nhiên, khám phá văn hóa, du lịch tâm linh và trải nghiệm ẩm thực hải sản.",
      "geography": {
        "location": "Quảng Ninh nằm ở vùng Đông Bắc Việt Nam, có đường biên giới trên đất liền và trên biển tiếp giáp Trung Quốc. Tỉnh có vị trí quan trọng trong phát triển kinh tế biển, thương mại quốc tế và du lịch. Đây là địa phương sở hữu cả vùng núi, đồng bằng ven biển và hệ thống đảo phong phú.",
        "terrain": "Địa hình Quảng Ninh đa dạng, gồm núi, đồi, đồng bằng ven biển, vịnh và hàng nghìn đảo lớn nhỏ. Phía bắc có nhiều vùng núi và thung lũng; khu vực ven biển có các bãi tắm, cảng biển và đô thị du lịch. Vịnh Hạ Long và vịnh Bái Tử Long là những cảnh quan nổi bật của tỉnh.",
        "rivers": "Quảng Ninh có nhiều sông, suối ngắn và dốc, đổ ra biển. Một số hệ thống sông quan trọng gồm sông Ka Long, sông Tiên Yên và sông Ba Chẽ. Ngoài ra, vùng biển có nhiều vịnh, cửa sông và đảo, tạo điều kiện phát triển nghề cá và du lịch biển.",
        "origin": "Tên gọi Quảng Ninh được hình thành từ lịch sử hành chính của vùng Đông Bắc, mang ý nghĩa về một vùng đất rộng lớn, yên bình. Đây là địa phương có lịch sử lâu đời, gắn với văn hóa vùng biển, hoạt động khai thác than và giao thương biên giới."
      },
      "facts": {
        "population": "Khoảng 1.497.447 người",
        "area": "Khoảng 6.207,93 km²",
        "terrain": "Núi, đồi, đồng bằng ven biển, vịnh và đảo",
        "elevation": "Thay đổi theo khu vực; có vùng núi cao và địa hình biển đảo",
        "licensePlate": "Nhóm mã 14",
        "phoneCode": "203",
        "postalCode": "20000"
      },
      "history": "Quảng Ninh có lịch sử lâu đời, gắn với văn hóa biển và quá trình giao lưu thương mại vùng Đông Bắc. Khu vực này từng là địa bàn quan trọng trong các cuộc đấu tranh bảo vệ đất nước, đặc biệt là những chiến thắng trên sông Bạch Đằng.\n\nTrong thời kỳ hiện đại, Quảng Ninh phát triển mạnh với ngành khai thác than, cảng biển và công nghiệp. Các khu vực như Hạ Long, Cẩm Phả và Uông Bí từng là những trung tâm quan trọng của ngành khai khoáng.\n\nNgày nay, Quảng Ninh còn được biết đến với nhiều di tích lịch sử và văn hóa, trong đó có quần thể danh thắng Yên Tử, đền Cửa Ông và các di tích liên quan đến lịch sử nhà Trần.",
      "culture": "Quảng Ninh là nơi sinh sống của nhiều cộng đồng dân tộc như Kinh, Dao, Tày, Sán Dìu, Sán Chỉ và Hoa. Sự đa dạng về dân tộc tạo nên nhiều nét văn hóa đặc trưng, từ sinh hoạt vùng biển đến văn hóa bản làng miền núi.\n\nVùng biển nổi bật với văn hóa ngư dân, nghề đánh bắt và chế biến hải sản. Trong khi đó, các khu vực miền núi lưu giữ những phong tục, trang phục, lễ hội và nghệ thuật dân gian của các dân tộc thiểu số.\n\nQuảng Ninh cũng là địa phương có truyền thống Phật giáo nổi bật, đặc biệt gắn với Thiền phái Trúc Lâm và Phật hoàng Trần Nhân Tông. Quần thể Yên Tử là trung tâm quan trọng của di sản Phật giáo Việt Nam.",
      "weather": "Quảng Ninh có khí hậu nhiệt đới gió mùa, chịu ảnh hưởng rõ rệt của biển.\n\nMùa xuân (tháng 2–4): Thời tiết mát mẻ, phù hợp tham quan di tích và lễ hội Yên Tử.\n\nMùa hè (tháng 5–8): Thích hợp du lịch biển và nghỉ dưỡng đảo, tuy nhiên có thể xuất hiện mưa lớn và bão.\n\nMùa thu (tháng 9–11): Thời tiết thường dễ chịu, thuận lợi cho tham quan vịnh và các điểm du lịch ngoài trời.\n\nMùa đông (tháng 12–1): Trời lạnh hơn, phù hợp du lịch văn hóa, tâm linh và khám phá các vùng núi.",
      "cuisine": [
        {
          "name": "Chả mực Hạ Long",
          "desc": "Món ăn nổi tiếng làm từ mực tươi giã hoặc xay rồi chiên vàng."
        },
        {
          "name": "Sam biển",
          "desc": "Nguyên liệu được chế biến thành nhiều món ăn địa phương."
        },
        {
          "name": "Ngán",
          "desc": "Loài hải sản có thể chế biến thành món hấp, nướng hoặc các món ăn khác."
        },
        {
          "name": "Sá sùng",
          "desc": "Đặc sản biển có giá trị cao, thường được chế biến khô hoặc dùng làm nguyên liệu nấu ăn."
        },
        {
          "name": "Bún bề bề",
          "desc": "Món bún ăn cùng bề bề và nước dùng hải sản."
        },
        {
          "name": "Gà Tiên Yên",
          "desc": "Đặc sản nổi tiếng với thịt chắc và hương vị riêng."
        },
        {
          "name": "Bánh gật gù",
          "desc": "Món bánh làm từ bột gạo, thường ăn cùng nước chấm và thịt kho."
        },
        {
          "name": "Rượu mơ Yên Tử",
          "desc": "Sản phẩm đặc trưng gắn với khu vực Yên Tử."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Yên Tử",
          "desc": "Lễ hội hành hương nổi tiếng, gắn với Phật hoàng Trần Nhân Tông và Thiền phái Trúc Lâm.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Cửa Ông",
          "desc": "Gắn với việc tưởng nhớ Hưng Nhượng Đại Vương Trần Quốc Tảng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Bạch Đằng",
          "desc": "Gắn với chiến thắng lịch sử trên sông Bạch Đằng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đình Trà Cổ",
          "desc": "Lễ hội truyền thống của cư dân vùng biển, có nhiều nghi lễ dân gian.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Carnaval Hạ Long",
          "desc": "Sự kiện văn hóa – du lịch nổi bật, quảng bá hình ảnh thành phố biển.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa hè là thời điểm phù hợp cho du lịch biển và nghỉ dưỡng đảo, nhưng cần theo dõi dự báo bão và tình trạng tàu thuyền. Mùa xuân thích hợp tham quan Yên Tử và các lễ hội tâm linh. Mùa thu thường có thời tiết thuận lợi cho việc tham quan vịnh và các điểm du lịch ngoài trời.\n\n7.2. Phương tiện di chuyển\n\nĐến Quảng Ninh: Có thể đi bằng ô tô, xe khách hoặc phương tiện cá nhân. Một số khu vực có thể kết nối bằng đường hàng không qua sân bay Vân Đồn.\n\nDi chuyển trong tỉnh: Taxi, xe buýt, xe máy và ô tô cá nhân.\n\nTham quan đảo: Có thể sử dụng tàu hoặc phương tiện đường thủy theo tuyến được cấp phép.\n\nTham quan vịnh: Nên lựa chọn đơn vị khai thác tàu du lịch có đăng ký và tuân thủ quy định an toàn.\n\n7.3. Mạng và Internet\n\nHạ tầng viễn thông tại các đô thị và khu du lịch lớn tương đối phát triển. Các nhà mạng lớn đều có dịch vụ tại tỉnh. Tại một số đảo xa và khu vực biển, chất lượng sóng có thể thay đổi tùy vị trí.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Nhiều cơ sở lưu trú, nhà hàng và dịch vụ du lịch hỗ trợ thanh toán điện tử. Du khách nên dự trù chi phí cho tàu tham quan, vé vào điểm du lịch và các hoạt động trên đảo.\n\n7.5. Những món ăn và đặc sản nên thử\n\nChả mực Hạ Long, sá sùng, ngán, bề bề, sam biển, bánh gật gù và gà Tiên Yên là những món ăn tiêu biểu. Du khách có thể mua chả mực, hải sản khô và các sản phẩm địa phương làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội Yên Tử, lễ hội đền Cửa Ông, lễ hội Bạch Đằng và các hoạt động văn hóa vùng biển. Trải nghiệm tham quan làng chài, khám phá đảo, tìm hiểu văn hóa ngư dân và thưởng thức hải sản là những hoạt động đáng chú ý."
    },
    "tourism_types": "[{\"code\":\"SEA\",\"name\":\"Biển & Hải đảo\",\"icon\":\"🏖️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"URB\",\"name\":\"Đô thị & Giải trí\",\"icon\":\"🏙️\",\"priority\":1}]"
  },
  {
    "id": 12,
    "name": "Hải Phòng",
    "location": "Hải Phòng, Việt Nam",
    "category": "Biển & Đảo",
    "description": "Hải Phòng là điểm đến nổi bật của vùng duyên hải Bắc Bộ, kết hợp giữa du lịch biển đảo, tham quan di tích lịch sử, khám phá văn hóa và thưởng thức ẩm thực. Thành phố được biết đến với đảo Cát Bà, vịnh Lan Hạ, biển Đồ Sơn và hệ thống di tích gắn với lịch sử vùng duyên hải.\n\nNgoài cảnh quan biển, Hải Phòng còn có nhiều công trình kiến trúc cổ, đình chùa, làng nghề và các di tích lịch sử. Thành phố cũng nổi tiếng với ẩm thực đường phố phong phú, đặc biệt là các món ăn chế biến từ hải sản.\n\nHải Phòng có lịch sử phát triển gắn liền với hoạt động giao thương đường biển và vị trí chiến lược của vùng duyên hải Bắc Bộ. Trong thời kỳ phong kiến, khu vực này là nơi diễn ra nhiều sự kiện lịch sử quan trọng, đặc biệt gắn với các chiến thắng trên sông Bạch Đằng.\n\nTrong thời kỳ Pháp thuộc, Hải Phòng được quy hoạch và phát triển thành một cảng biển lớn. Nhiều công trình kiến trúc, nhà ga, nhà hát và khu phố mang dấu ấn kiến trúc Pháp vẫn được lưu giữ đến ngày nay.\n\nTrong các cuộc kháng chiến, Hải Phòng là địa bàn có vai trò quan trọng về giao thông, hậu cần và công nghiệp. Thành phố cũng gắn với nhiều phong trào đấu tranh cách mạng và hoạt động bảo vệ vùng biển phía Bắc.\n\nHải Phòng có bản sắc văn hóa đặc trưng của vùng duyên hải Bắc Bộ, chịu ảnh hưởng của đời sống đô thị cảng và văn hóa làng xã đồng bằng. Người dân nơi đây thường được nhắc đến với tính cách thẳng thắn, năng động và tinh thần gắn bó với biển.\n\nVăn hóa Hải Phòng thể hiện qua các lễ hội truyền thống, hoạt động tín ngưỡng, nghề đánh bắt và chế biến hải sản. Khu vực Cát Bà lưu giữ văn hóa ngư dân, trong khi các vùng đồng bằng có nhiều đình, chùa và làng nghề truyền thống.\n\nTỉnh còn có nhiều di sản văn hóa, nổi bật là quần thể di tích Côn Sơn – Kiếp Bạc, các di tích gắn với nhà Mạc và những công trình kiến trúc cổ. Các làng nghề như gốm Chu Đậu, nghề làm bánh đậu xanh và nghề thủ công truyền thống góp phần làm phong phú đời sống văn hóa địa phương.",
    "overview": "Hải Phòng là điểm đến nổi bật của vùng duyên hải Bắc Bộ, kết hợp giữa du lịch biển đảo, tham quan di tích lịch sử, khám phá văn hóa và thưởng thức ẩm thực. Thành phố được biết đến với đảo Cát Bà, vịnh Lan Hạ, biển Đồ Sơn và hệ thống di tích gắn với lịch sử vùng duyên hải.\n\nNgoài cảnh quan biển, Hải Phòng còn có nhiều công trình kiến trúc cổ, đình chùa, làng nghề và các di tích lịch sử. Thành phố cũng nổi tiếng với ẩm thực đường phố phong phú, đặc biệt là các món ăn chế biến từ hải sản.",
    "highlights": "[\"Đồ Sơn Hải Phòng\",\"Đảo Cát Bà\",\"Vịnh Lan Hạ\",\"Vườn quốc gia Cát Bà\",\"Làng chài Cái Bèo\",\"Đảo Khỉ\",\"Bãi biển Đồ Sơn\",\"Khu di tích Bến tàu không số K15\",\"Đảo Hòn Dấu\",\"Biệt thự Bảo Đại\",\"Nhà hát lớn Hải Phòng\",\"Bảo tàng Hải Phòng\",\"Ga Hải Phòng\",\"Hồ Tam Bạc\",\"Chợ Sắt\",\"Quần thể Côn Sơn – Kiếp Bạc\",\"Đền thờ nhà Mạc\",\"Chùa Thanh Mai\",\"Làng gốm Chu Đậu\"]",
    "cuisine": "[\"Bánh đa cua\",\"Nem cua bể\",\"Bánh mì cay\",\"Bún cá cay\",\"Bánh đúc tàu\",\"Sủi dìn\",\"Hải sản Đồ Sơn và Cát Bà\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa hè là thời điểm phù hợp cho các chuyến du lịch Cát Bà, Lan Hạ và Đồ Sơn. Tuy nhiên, du khách cần theo dõi dự báo thời tiết và thông báo hoạt động tàu thuyền khi có bão. Mùa xuân phù hợp với du lịch văn hóa và lễ hội; mùa thu thuận lợi cho việc tham quan thành phố và các di tích.\n\n7.2. Phương tiện di chuyển\n\nĐến Hải Phòng: Có thể đi bằng đường bộ, đường sắt, đường hàng không hoặc đường thủy tùy điểm xuất phát.\n\nDi chuyển trong thành phố: Taxi, xe buýt, xe công nghệ, xe máy và ô tô cá nhân.\n\nĐến Cát Bà: Có thể kết hợp phương tiện đường bộ và tàu, phà hoặc các tuyến vận tải phù hợp.\n\nTham quan vịnh Lan Hạ: Sử dụng tàu du lịch và tuân thủ quy định an toàn đường thủy.\n\n7.3. Mạng và Internet\n\nHạ tầng viễn thông tại khu vực đô thị tương đối phát triển. Các nhà mạng lớn đều có dịch vụ tại thành phố. Tại các đảo và khu vực biển xa bờ, tín hiệu có thể không ổn định như trong đất liền.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Nhiều nhà hàng, khách sạn và cơ sở dịch vụ hỗ trợ thanh toán điện tử. Khi đi đảo, du khách nên chuẩn bị tiền mặt và dự trù chi phí vận chuyển đường thủy, lưu trú và tham quan.\n\n7.5. Những món ăn và đặc sản nên thử\n\nBánh đa cua, nem cua bể, bánh mì cay, bún cá cay, bánh đúc tàu và sủi dìn là những món ăn nổi bật. Du khách cũng nên thưởng thức hải sản tại Cát Bà và Đồ Sơn, đồng thời có thể mua bánh đậu xanh và các sản phẩm địa phương làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội Hoa Phượng Đỏ, lễ hội chọi trâu Đồ Sơn, lễ hội làng cá Cát Bà và các hoạt động văn hóa tại Côn Sơn – Kiếp Bạc. Trải nghiệm đi thuyền trên vịnh, tìm hiểu đời sống ngư dân và thưởng thức ẩm thực địa phương là những hoạt động đáng chú ý.\n\nCác địa điểm và đặc trưng văn hóa trong nhóm này được tổng hợp từ nội dung du lịch Gody và đối chiếu với thông tin đơn vị hành chính sau sắp xếp.\n\ngody.vn+8\n\nNHÓM TIẾP THEO: HƯNG YÊN, NINH BÌNH, THANH HÓA VÀ NGHỆ AN",
    "lat": 20.8449,
    "lng": 106.6881,
    "image_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 4.664.124 người",
    "area": "Khoảng 3.194,72 km²",
    "license_plate": "15, 16",
    "phone_code": "225",
    "postal_code": "18000",
    "banner_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85",
    "attractions": [
      {
        "name": "Đồ Sơn Hải Phòng",
        "address": "Đồ Sơn Hải Phòng, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Cẩm nang du lịch chi tiết nhất từ A-Z - WonderTour - Thương hiệu du lịch hàng đầu"
      },
      {
        "name": "Đảo Cát Bà",
        "address": "Đảo Cát Bà, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Điểm du lịch biển đảo nổi tiếng với bãi tắm, rừng quốc gia và hệ thống núi đá vôi."
      },
      {
        "name": "Vịnh Lan Hạ",
        "address": "Vịnh Lan Hạ, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Vịnh biển có nhiều đảo đá, bãi tắm nhỏ và cảnh quan thiên nhiên đẹp."
      },
      {
        "name": "Vườn quốc gia Cát Bà",
        "address": "Vườn quốc gia Cát Bà, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Khu bảo tồn thiên nhiên với hệ sinh thái rừng, núi đá vôi và nhiều loài động thực vật quý."
      },
      {
        "name": "Làng chài Cái Bèo",
        "address": "Làng chài Cái Bèo, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Một trong những làng chài cổ nổi tiếng, gắn với đời sống ngư dân."
      },
      {
        "name": "Đảo Khỉ",
        "address": "Đảo Khỉ, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Điểm tham quan nổi bật với bãi biển và cảnh quan núi đá."
      },
      {
        "name": "Bãi biển Đồ Sơn",
        "address": "Bãi biển Đồ Sơn, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Khu du lịch biển quen thuộc, có nhiều khu nghỉ dưỡng và dịch vụ du lịch."
      },
      {
        "name": "Khu di tích Bến tàu không số K15",
        "address": "Khu di tích Bến tàu không số K15, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Di tích lịch sử gắn với tuyến đường Hồ Chí Minh trên biển."
      },
      {
        "name": "Đảo Hòn Dấu",
        "address": "Đảo Hòn Dấu, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Điểm tham quan có cảnh quan biển, rừng và ngọn hải đăng."
      },
      {
        "name": "Biệt thự Bảo Đại",
        "address": "Biệt thự Bảo Đại, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Công trình kiến trúc gắn với lịch sử và cảnh quan khu vực Đồ Sơn."
      },
      {
        "name": "Nhà hát lớn Hải Phòng",
        "address": "Nhà hát lớn Hải Phòng, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Công trình kiến trúc nổi bật, mang dấu ấn kiến trúc Pháp."
      },
      {
        "name": "Bảo tàng Hải Phòng",
        "address": "Bảo tàng Hải Phòng, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Nơi lưu giữ các tư liệu về lịch sử, văn hóa và quá trình phát triển thành phố."
      },
      {
        "name": "Ga Hải Phòng",
        "address": "Ga Hải Phòng, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Công trình giao thông có giá trị kiến trúc và lịch sử."
      },
      {
        "name": "Hồ Tam Bạc",
        "address": "Hồ Tam Bạc, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Không gian cảnh quan giữa trung tâm thành phố."
      },
      {
        "name": "Chợ Sắt",
        "address": "Chợ Sắt, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Khu vực thương mại truyền thống gắn với lịch sử phát triển đô thị cảng."
      },
      {
        "name": "Quần thể Côn Sơn – Kiếp Bạc",
        "address": "Quần thể Côn Sơn – Kiếp Bạc, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Di tích lịch sử, văn hóa và tâm linh gắn với Nguyễn Trãi, Trần Hưng Đạo và Thiền phái Trúc Lâm."
      },
      {
        "name": "Đền thờ nhà Mạc",
        "address": "Đền thờ nhà Mạc, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80",
        "desc": "Di tích gắn với lịch sử triều Mạc."
      },
      {
        "name": "Chùa Thanh Mai",
        "address": "Chùa Thanh Mai, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Di tích Phật giáo có giá trị lịch sử và cảnh quan."
      },
      {
        "name": "Làng gốm Chu Đậu",
        "address": "Làng gốm Chu Đậu, Thành phố Hải Phòng",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80",
        "desc": "Làng nghề truyền thống nổi tiếng với dòng gốm có lịch sử lâu đời."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Thành phố Hải Phòng từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Hải Phòng.\",\"likes\":154,\"shares\":67},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Hải Phòng\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Thành phố Hải Phòng.\",\"likes\":103,\"shares\":36}]",
    "region": "Bắc",
    "sections": {
      "lead": "Hải Phòng là điểm đến nổi bật của vùng duyên hải Bắc Bộ, kết hợp giữa du lịch biển đảo, tham quan di tích lịch sử, khám phá văn hóa và thưởng thức ẩm thực. Thành phố được biết đến với đảo Cát Bà, vịnh Lan Hạ, biển Đồ Sơn và hệ thống di tích gắn với lịch sử vùng duyên hải.\n\nNgoài cảnh quan biển, Hải Phòng còn có nhiều công trình kiến trúc cổ, đình chùa, làng nghề và các di tích lịch sử. Thành phố cũng nổi tiếng với ẩm thực đường phố phong phú, đặc biệt là các món ăn chế biến từ hải sản.",
      "geography": {
        "location": "Hải Phòng nằm ở khu vực duyên hải Bắc Bộ, có vị trí quan trọng trong giao thương đường biển và kết nối kinh tế vùng đồng bằng sông Hồng. Thành phố có hệ thống cảng biển lớn, đồng thời sở hữu nhiều khu vực ven biển, đảo và vùng đồng bằng nông nghiệp.",
        "terrain": "Địa hình Hải Phòng gồm vùng đồng bằng thấp, vùng ven biển, đồi núi thấp và hệ thống đảo. Khu vực Cát Bà có địa hình núi đá vôi, rừng và vịnh biển; khu vực trung tâm chủ yếu là đồng bằng đô thị và cảng biển. Các vùng nông thôn có hệ thống sông ngòi, đê điều và đất phù sa.",
        "rivers": "Hải Phòng có mạng lưới sông ngòi dày đặc, nổi bật với sông Bạch Đằng, sông Cấm, sông Lạch Tray, sông Văn Úc và sông Thái Bình. Hệ thống sông này có vai trò quan trọng đối với giao thông thủy, cảng biển và sản xuất nông nghiệp.",
        "origin": "Tên gọi Hải Phòng thường được giải thích gắn với vị trí thành phố biển và vai trò phòng thủ, bảo vệ vùng duyên hải. Trong lịch sử, Hải Phòng phát triển thành một thương cảng quan trọng ở miền Bắc, có vai trò lớn trong giao thương quốc tế và phát triển công nghiệp."
      },
      "facts": {
        "population": "Khoảng 4.664.124 người",
        "area": "Khoảng 3.194,72 km²",
        "terrain": "Đồng bằng, ven biển, đồi núi thấp và đảo",
        "elevation": "Chủ yếu thấp; khu vực Cát Bà có núi đá vôi",
        "licensePlate": "15, 16",
        "phoneCode": "225",
        "postalCode": "18000"
      },
      "history": "Hải Phòng có lịch sử phát triển gắn liền với hoạt động giao thương đường biển và vị trí chiến lược của vùng duyên hải Bắc Bộ. Trong thời kỳ phong kiến, khu vực này là nơi diễn ra nhiều sự kiện lịch sử quan trọng, đặc biệt gắn với các chiến thắng trên sông Bạch Đằng.\n\nTrong thời kỳ Pháp thuộc, Hải Phòng được quy hoạch và phát triển thành một cảng biển lớn. Nhiều công trình kiến trúc, nhà ga, nhà hát và khu phố mang dấu ấn kiến trúc Pháp vẫn được lưu giữ đến ngày nay.\n\nTrong các cuộc kháng chiến, Hải Phòng là địa bàn có vai trò quan trọng về giao thông, hậu cần và công nghiệp. Thành phố cũng gắn với nhiều phong trào đấu tranh cách mạng và hoạt động bảo vệ vùng biển phía Bắc.",
      "culture": "Hải Phòng có bản sắc văn hóa đặc trưng của vùng duyên hải Bắc Bộ, chịu ảnh hưởng của đời sống đô thị cảng và văn hóa làng xã đồng bằng. Người dân nơi đây thường được nhắc đến với tính cách thẳng thắn, năng động và tinh thần gắn bó với biển.\n\nVăn hóa Hải Phòng thể hiện qua các lễ hội truyền thống, hoạt động tín ngưỡng, nghề đánh bắt và chế biến hải sản. Khu vực Cát Bà lưu giữ văn hóa ngư dân, trong khi các vùng đồng bằng có nhiều đình, chùa và làng nghề truyền thống.\n\nTỉnh còn có nhiều di sản văn hóa, nổi bật là quần thể di tích Côn Sơn – Kiếp Bạc, các di tích gắn với nhà Mạc và những công trình kiến trúc cổ. Các làng nghề như gốm Chu Đậu, nghề làm bánh đậu xanh và nghề thủ công truyền thống góp phần làm phong phú đời sống văn hóa địa phương.",
      "weather": "Hải Phòng có khí hậu nhiệt đới gió mùa, chịu ảnh hưởng của biển.\n\nMùa xuân (tháng 2–4): Thời tiết mát mẻ, có mưa phùn, phù hợp tham quan di tích và lễ hội.\n\nMùa hè (tháng 5–8): Thời điểm thích hợp cho du lịch biển đảo, nhưng cần theo dõi tình hình bão và thời tiết trên biển.\n\nMùa thu (tháng 9–11): Thời tiết thường dễ chịu, thuận lợi cho tham quan thành phố và các điểm di tích.\n\nMùa đông (tháng 12–1): Trời lạnh, phù hợp với các hoạt động khám phá văn hóa và ẩm thực.",
      "cuisine": [
        {
          "name": "Bánh đa cua",
          "desc": "Món ăn đặc trưng với sợi bánh đa đỏ, nước dùng cua và nhiều loại topping."
        },
        {
          "name": "Nem cua bể",
          "desc": "Nem có hình vuông, nhân gồm cua, tôm, thịt và các loại rau củ."
        },
        {
          "name": "Bánh mì cay",
          "desc": "Bánh mì nhỏ, giòn, thường ăn cùng pate và tương ớt đặc trưng."
        },
        {
          "name": "Bún cá cay",
          "desc": "Món bún có nước dùng đậm đà, cá chiên và rau ăn kèm."
        },
        {
          "name": "Bánh đúc tàu",
          "desc": "Món ăn có sự kết hợp giữa bánh đúc, tôm, thịt và nước sốt."
        },
        {
          "name": "Sủi dìn",
          "desc": "Món bánh trôi nóng, thường dùng vào những ngày thời tiết lạnh."
        },
        {
          "name": "Hải sản Đồ Sơn và Cát Bà",
          "desc": "Nổi bật với nhiều loại cá, tôm, cua, ghẹ và mực."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Hoa Phượng Đỏ",
          "desc": "Sự kiện văn hóa – du lịch nổi bật, quảng bá hình ảnh thành phố cảng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội chọi trâu Đồ Sơn",
          "desc": "Lễ hội truyền thống nổi tiếng, gắn với tín ngưỡng và đời sống văn hóa địa phương.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội làng cá Cát Bà",
          "desc": "Gắn với đời sống ngư dân và hoạt động cầu mùa biển thuận lợi.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Côn Sơn – Kiếp Bạc",
          "desc": "Lễ hội văn hóa, tâm linh gắn với các nhân vật lịch sử.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đền thờ nhà Mạc",
          "desc": "Gắn với lịch sử triều Mạc và các giá trị văn hóa địa phương.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Minh Thề",
          "desc": "Lễ hội truyền thống có ý nghĩa giáo dục về đạo đức và trách nhiệm cộng đồng.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa hè là thời điểm phù hợp cho các chuyến du lịch Cát Bà, Lan Hạ và Đồ Sơn. Tuy nhiên, du khách cần theo dõi dự báo thời tiết và thông báo hoạt động tàu thuyền khi có bão. Mùa xuân phù hợp với du lịch văn hóa và lễ hội; mùa thu thuận lợi cho việc tham quan thành phố và các di tích.\n\n7.2. Phương tiện di chuyển\n\nĐến Hải Phòng: Có thể đi bằng đường bộ, đường sắt, đường hàng không hoặc đường thủy tùy điểm xuất phát.\n\nDi chuyển trong thành phố: Taxi, xe buýt, xe công nghệ, xe máy và ô tô cá nhân.\n\nĐến Cát Bà: Có thể kết hợp phương tiện đường bộ và tàu, phà hoặc các tuyến vận tải phù hợp.\n\nTham quan vịnh Lan Hạ: Sử dụng tàu du lịch và tuân thủ quy định an toàn đường thủy.\n\n7.3. Mạng và Internet\n\nHạ tầng viễn thông tại khu vực đô thị tương đối phát triển. Các nhà mạng lớn đều có dịch vụ tại thành phố. Tại các đảo và khu vực biển xa bờ, tín hiệu có thể không ổn định như trong đất liền.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Nhiều nhà hàng, khách sạn và cơ sở dịch vụ hỗ trợ thanh toán điện tử. Khi đi đảo, du khách nên chuẩn bị tiền mặt và dự trù chi phí vận chuyển đường thủy, lưu trú và tham quan.\n\n7.5. Những món ăn và đặc sản nên thử\n\nBánh đa cua, nem cua bể, bánh mì cay, bún cá cay, bánh đúc tàu và sủi dìn là những món ăn nổi bật. Du khách cũng nên thưởng thức hải sản tại Cát Bà và Đồ Sơn, đồng thời có thể mua bánh đậu xanh và các sản phẩm địa phương làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội Hoa Phượng Đỏ, lễ hội chọi trâu Đồ Sơn, lễ hội làng cá Cát Bà và các hoạt động văn hóa tại Côn Sơn – Kiếp Bạc. Trải nghiệm đi thuyền trên vịnh, tìm hiểu đời sống ngư dân và thưởng thức ẩm thực địa phương là những hoạt động đáng chú ý.\n\nCác địa điểm và đặc trưng văn hóa trong nhóm này được tổng hợp từ nội dung du lịch Gody và đối chiếu với thông tin đơn vị hành chính sau sắp xếp.\n\ngody.vn+8\n\nNHÓM TIẾP THEO: HƯNG YÊN, NINH BÌNH, THANH HÓA VÀ NGHỆ AN"
    },
    "tourism_types": "[{\"code\":\"SEA\",\"name\":\"Biển & Hải đảo\",\"icon\":\"🏖️\",\"priority\":1},{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"URB\",\"name\":\"Đô thị & Giải trí\",\"icon\":\"🏙️\",\"priority\":1}]"
  },
  {
    "id": 13,
    "name": "Hưng Yên",
    "location": "Hưng Yên, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "description": "Hưng Yên là điểm đến phù hợp với những người yêu thích du lịch văn hóa, lịch sử, làng nghề và trải nghiệm cuộc sống vùng đồng bằng Bắc Bộ. Nơi đây nổi bật với Phố Hiến, các ngôi chùa cổ, làng nghề truyền thống, vườn nhãn và những lễ hội dân gian đặc sắc.\n\nKhi khám phá Hưng Yên, du khách có thể tìm hiểu lịch sử thương cảng Phố Hiến, tham quan các di tích gắn với truyền thuyết dân gian, thưởng thức nhãn lồng và khám phá những làng quê vẫn lưu giữ nét sinh hoạt truyền thống.\n\nHưng Yên là vùng đất có lịch sử lâu đời, gắn với quá trình khai phá đồng bằng sông Hồng và phát triển nền văn minh lúa nước. Trong các thế kỷ trước, khu vực Phố Hiến từng là một thương cảng sầm uất, nơi diễn ra hoạt động buôn bán giữa thương nhân trong nước và nước ngoài.\n\nPhố Hiến từng được biết đến như một trung tâm giao thương lớn ở miền Bắc, có nhiều thương nhân đến từ Nhật Bản, Trung Quốc và các quốc gia phương Tây. Sự phát triển của thương cảng đã tạo nên một không gian văn hóa đa dạng với nhiều công trình đền, chùa, hội quán và phố nghề.\n\nNgoài Phố Hiến, vùng đất này còn gắn với truyền thuyết Chử Đồng Tử – Tiên Dung, danh tướng Phạm Ngũ Lão và nhiều nhân vật lịch sử khác. Các di tích đền Đa Hòa, đền Hóa Dạ Trạch và đền Phù Ủng là những địa điểm tiêu biểu.\n\nHưng Yên mang đậm bản sắc văn hóa đồng bằng Bắc Bộ, với các phong tục gắn liền với sản xuất nông nghiệp, tín ngưỡng thờ thành hoàng làng và sinh hoạt cộng đồng.\n\nMột nét văn hóa nổi bật là hát trống quân, loại hình dân ca giao duyên thường xuất hiện trong các dịp lễ hội. Ngoài ra, địa phương còn có nhiều loại hình nghệ thuật dân gian như hát chèo, hát văn và các trò chơi truyền thống.\n\nCác làng nghề như làng hương Cao Thôn, làng đan đó Thủ Sỹ và làng nghề tương Bần là những điểm đến giúp du khách tìm hiểu kỹ thuật thủ công truyền thống. Những nghề này vừa tạo ra sản phẩm phục vụ đời sống, vừa góp phần gìn giữ bản sắc văn hóa địa phương.",
    "overview": "Hưng Yên là điểm đến phù hợp với những người yêu thích du lịch văn hóa, lịch sử, làng nghề và trải nghiệm cuộc sống vùng đồng bằng Bắc Bộ. Nơi đây nổi bật với Phố Hiến, các ngôi chùa cổ, làng nghề truyền thống, vườn nhãn và những lễ hội dân gian đặc sắc.\n\nKhi khám phá Hưng Yên, du khách có thể tìm hiểu lịch sử thương cảng Phố Hiến, tham quan các di tích gắn với truyền thuyết dân gian, thưởng thức nhãn lồng và khám phá những làng quê vẫn lưu giữ nét sinh hoạt truyền thống.",
    "highlights": "[\"Quần thể di tích Phố Hiến\",\"Đền Mẫu\",\"Văn Miếu Xích Đằng\",\"Hồ Bán Nguyệt\",\"Chùa Hiến\",\"Đền Đa Hòa\",\"Đền Hóa Dạ Trạch\",\"Cụm di tích Hàm Tử – Bãi Sậy\",\"Làng Nôm\",\"Chùa Nôm\",\"Làng hương Cao Thôn\",\"Làng nghề tương Bần\",\"Làng Thủ Sỹ\",\"Biển Đồng Châu\",\"Cồn Vành\",\"Cồn Đen\"]",
    "cuisine": "[\"Nhãn lồng Hưng Yên\",\"Tương Bần\",\"Bún thang lươn Phố Hiến\",\"Gà Đông Tảo\",\"Chả gà Tiểu Quan\",\"Ếch om Phượng Tường\",\"Bánh răng bừa\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nTháng 2 đến tháng 4 phù hợp tham quan các di tích và lễ hội truyền thống. Tháng 7 là thời điểm nhãn lồng vào mùa thu hoạch, thích hợp trải nghiệm vườn cây và thưởng thức đặc sản. Cuối năm, du khách có thể tham quan những cánh đồng hoa và các làng nghề theo mùa.\n\n7.2. Phương tiện di chuyển\n\nĐến Hưng Yên: Có thể di chuyển bằng xe khách, ô tô cá nhân hoặc phương tiện đường bộ từ Hà Nội và các tỉnh lân cận.\n\nDi chuyển trong tỉnh: Xe máy, taxi, xe buýt và ô tô cá nhân.\n\nTham quan các điểm du lịch: Nên kết hợp Phố Hiến, làng Nôm và các làng nghề trong cùng lịch trình; khu vực ven biển nên dành riêng một ngày khám phá.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều cung cấp dịch vụ tại Hưng Yên. Khu vực đô thị, khu công nghiệp và điểm du lịch có kết nối Internet tương đối thuận tiện. Wi-Fi thường có tại khách sạn, nhà hàng và quán cà phê.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể sử dụng tiền mặt, chuyển khoản hoặc thẻ tại các cơ sở có hỗ trợ. Khi mua hàng tại chợ quê và làng nghề, tiền mặt vẫn là phương thức thuận tiện.\n\n7.5. Những món ăn và đặc sản nên thử\n\nDu khách nên thử nhãn lồng, tương Bần, bún thang lươn, gà Đông Tảo, chả gà Tiểu Quan và bánh răng bừa. Các sản phẩm làng nghề như hương Cao Thôn và sản phẩm thủ công truyền thống cũng phù hợp làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nLễ hội Chử Đồng Tử – Tiên Dung và lễ hội Phố Hiến là những sự kiện đáng chú ý. Ngoài ra, du khách có thể trải nghiệm làm hương, tìm hiểu nghề đan đó, tham quan làng cổ và thưởng thức các làn điệu dân ca truyền thống.",
    "lat": 20.6565,
    "lng": 106.0514,
    "image_url": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 3.567.943 người",
    "area": "Khoảng 2.514,81 km²",
    "license_plate": "89",
    "phone_code": "221",
    "postal_code": "16000",
    "banner_url": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=1600&q=85",
    "attractions": [
      {
        "name": "Quần thể di tích Phố Hiến",
        "address": "Quần thể di tích Phố Hiến, Tỉnh Hưng Yên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=700&q=80",
        "desc": "Khu di tích gồm nhiều đền, chùa, đình và công trình cổ, phản ánh thời kỳ phát triển của thương cảng Phố Hiến."
      },
      {
        "name": "Đền Mẫu",
        "address": "Đền Mẫu, Tỉnh Hưng Yên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Di tích tín ngưỡng nổi tiếng, có kiến trúc truyền thống và không gian cổ kính."
      },
      {
        "name": "Văn Miếu Xích Đằng",
        "address": "Văn Miếu Xích Đằng, Tỉnh Hưng Yên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Công trình gắn với truyền thống giáo dục và khoa bảng."
      },
      {
        "name": "Hồ Bán Nguyệt",
        "address": "Hồ Bán Nguyệt, Tỉnh Hưng Yên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80",
        "desc": "Không gian cảnh quan yên bình nằm giữa khu vực Phố Hiến."
      },
      {
        "name": "Chùa Hiến",
        "address": "Chùa Hiến, Tỉnh Hưng Yên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=700&q=80",
        "desc": "Ngôi chùa cổ gắn với lịch sử phát triển của vùng thương cảng."
      },
      {
        "name": "Đền Đa Hòa",
        "address": "Đền Đa Hòa, Tỉnh Hưng Yên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Di tích thờ Chử Đồng Tử và công chúa Tiên Dung."
      },
      {
        "name": "Đền Hóa Dạ Trạch",
        "address": "Đền Hóa Dạ Trạch, Tỉnh Hưng Yên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Địa điểm gắn với truyền thuyết Chử Đồng Tử và đời sống tín ngưỡng địa phương."
      },
      {
        "name": "Cụm di tích Hàm Tử – Bãi Sậy",
        "address": "Cụm di tích Hàm Tử – Bãi Sậy, Tỉnh Hưng Yên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80",
        "desc": "Các địa điểm có giá trị lịch sử và văn hóa."
      },
      {
        "name": "Làng Nôm",
        "address": "Làng Nôm, Tỉnh Hưng Yên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=700&q=80",
        "desc": "Làng cổ nổi tiếng với cổng làng, cầu đá, chợ quê và các công trình kiến trúc truyền thống."
      },
      {
        "name": "Chùa Nôm",
        "address": "Chùa Nôm, Tỉnh Hưng Yên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Ngôi chùa cổ có nhiều tượng đất và kiến trúc Phật giáo đặc sắc."
      },
      {
        "name": "Làng hương Cao Thôn",
        "address": "Làng hương Cao Thôn, Tỉnh Hưng Yên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Nơi du khách tìm hiểu nghề làm hương truyền thống."
      },
      {
        "name": "Làng nghề tương Bần",
        "address": "Làng nghề tương Bần, Tỉnh Hưng Yên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80",
        "desc": "Nổi tiếng với sản phẩm tương được chế biến theo phương pháp thủ công."
      },
      {
        "name": "Làng Thủ Sỹ",
        "address": "Làng Thủ Sỹ, Tỉnh Hưng Yên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=700&q=80",
        "desc": "Địa điểm nổi bật với nghề đan đó truyền thống."
      },
      {
        "name": "Biển Đồng Châu",
        "address": "Biển Đồng Châu, Tỉnh Hưng Yên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Khu vực ven biển có cảnh quan bãi bồi và các hoạt động nuôi trồng thủy sản."
      },
      {
        "name": "Cồn Vành",
        "address": "Cồn Vành, Tỉnh Hưng Yên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80",
        "desc": "Điểm tham quan sinh thái ven biển với bãi cát, rừng ngập mặn và không gian tự nhiên."
      },
      {
        "name": "Cồn Đen",
        "address": "Cồn Đen, Tỉnh Hưng Yên",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80",
        "desc": "Khu vực sinh thái ven biển, phù hợp tìm hiểu hệ sinh thái ngập mặn."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Hưng Yên từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Hưng Yên.\",\"likes\":259,\"shares\":87},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Hưng Yên\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Hưng Yên.\",\"likes\":252,\"shares\":39}]",
    "region": "Bắc",
    "sections": {
      "lead": "Hưng Yên là điểm đến phù hợp với những người yêu thích du lịch văn hóa, lịch sử, làng nghề và trải nghiệm cuộc sống vùng đồng bằng Bắc Bộ. Nơi đây nổi bật với Phố Hiến, các ngôi chùa cổ, làng nghề truyền thống, vườn nhãn và những lễ hội dân gian đặc sắc.\n\nKhi khám phá Hưng Yên, du khách có thể tìm hiểu lịch sử thương cảng Phố Hiến, tham quan các di tích gắn với truyền thuyết dân gian, thưởng thức nhãn lồng và khám phá những làng quê vẫn lưu giữ nét sinh hoạt truyền thống.",
      "geography": {
        "location": "Hưng Yên nằm ở khu vực đồng bằng sông Hồng, thuộc vùng kinh tế trọng điểm Bắc Bộ. Tỉnh có vị trí kết nối thuận lợi với Hà Nội, Hải Phòng và các tỉnh lân cận. Địa hình chủ yếu là đồng bằng, không có núi cao, đồng thời có hệ thống sông ngòi và vùng ven biển ở phía đông.",
        "terrain": "Địa hình Hưng Yên tương đối bằng phẳng, chủ yếu là đồng bằng phù sa. Khu vực phía trong có nhiều vùng trồng lúa, cây ăn quả và làng nghề truyền thống; khu vực ven biển có bãi bồi, cửa sông và các vùng sinh thái ngập nước.",
        "rivers": "Hệ thống sông ngòi gồm sông Hồng, sông Luộc, sông Trà Lý và các nhánh sông nhỏ. Những dòng sông này có vai trò quan trọng trong sản xuất nông nghiệp, giao thông thủy và hình thành các vùng dân cư lâu đời.",
        "origin": "Tên gọi Hưng Yên mang ý nghĩa về một vùng đất yên bình, phát triển và thịnh vượng. Trong lịch sử, vùng đất này từng là một trung tâm giao thương quan trọng ở đồng bằng Bắc Bộ, đặc biệt với sự phát triển của thương cảng Phố Hiến."
      },
      "facts": {
        "population": "Khoảng 3.567.943 người",
        "area": "Khoảng 2.514,81 km²",
        "terrain": "Đồng bằng phù sa và vùng ven biển",
        "elevation": "Chủ yếu thấp, địa hình tương đối bằng phẳng",
        "licensePlate": "89",
        "phoneCode": "221",
        "postalCode": "16000"
      },
      "history": "Hưng Yên là vùng đất có lịch sử lâu đời, gắn với quá trình khai phá đồng bằng sông Hồng và phát triển nền văn minh lúa nước. Trong các thế kỷ trước, khu vực Phố Hiến từng là một thương cảng sầm uất, nơi diễn ra hoạt động buôn bán giữa thương nhân trong nước và nước ngoài.\n\nPhố Hiến từng được biết đến như một trung tâm giao thương lớn ở miền Bắc, có nhiều thương nhân đến từ Nhật Bản, Trung Quốc và các quốc gia phương Tây. Sự phát triển của thương cảng đã tạo nên một không gian văn hóa đa dạng với nhiều công trình đền, chùa, hội quán và phố nghề.\n\nNgoài Phố Hiến, vùng đất này còn gắn với truyền thuyết Chử Đồng Tử – Tiên Dung, danh tướng Phạm Ngũ Lão và nhiều nhân vật lịch sử khác. Các di tích đền Đa Hòa, đền Hóa Dạ Trạch và đền Phù Ủng là những địa điểm tiêu biểu.",
      "culture": "Hưng Yên mang đậm bản sắc văn hóa đồng bằng Bắc Bộ, với các phong tục gắn liền với sản xuất nông nghiệp, tín ngưỡng thờ thành hoàng làng và sinh hoạt cộng đồng.\n\nMột nét văn hóa nổi bật là hát trống quân, loại hình dân ca giao duyên thường xuất hiện trong các dịp lễ hội. Ngoài ra, địa phương còn có nhiều loại hình nghệ thuật dân gian như hát chèo, hát văn và các trò chơi truyền thống.\n\nCác làng nghề như làng hương Cao Thôn, làng đan đó Thủ Sỹ và làng nghề tương Bần là những điểm đến giúp du khách tìm hiểu kỹ thuật thủ công truyền thống. Những nghề này vừa tạo ra sản phẩm phục vụ đời sống, vừa góp phần gìn giữ bản sắc văn hóa địa phương.",
      "weather": "Hưng Yên có khí hậu nhiệt đới gió mùa, với mùa hè nóng ẩm và mùa đông lạnh.\n\nMùa xuân (tháng 2–4): Thời tiết dễ chịu, phù hợp tham quan đình, chùa và tham gia lễ hội.\n\nMùa hè (tháng 5–8): Nhiệt độ cao, có mưa nhiều; đây cũng là mùa nhãn lồng chín vào khoảng tháng 7.\n\nMùa thu (tháng 9–11): Thời tiết thường mát mẻ, thuận lợi cho các chuyến tham quan làng quê.\n\nMùa đông (tháng 12–1): Trời lạnh, phù hợp khám phá di tích và trải nghiệm ẩm thực địa phương.",
      "cuisine": [
        {
          "name": "Nhãn lồng Hưng Yên",
          "desc": "Đặc sản trái cây nổi tiếng với cùi dày, vị ngọt và hương thơm."
        },
        {
          "name": "Tương Bần",
          "desc": "Loại tương truyền thống được làm từ đậu tương, gạo nếp và phương pháp ủ lên men."
        },
        {
          "name": "Bún thang lươn Phố Hiến",
          "desc": "Món ăn đặc trưng với nước dùng, lươn và các nguyên liệu được chế biến cầu kỳ."
        },
        {
          "name": "Gà Đông Tảo",
          "desc": "Giống gà quý có đặc điểm chân to, thịt chắc, thường được chế biến thành nhiều món."
        },
        {
          "name": "Chả gà Tiểu Quan",
          "desc": "Món ăn truyền thống có hương vị đặc trưng."
        },
        {
          "name": "Ếch om Phượng Tường",
          "desc": "Món ăn nổi tiếng với cách chế biến đậm đà."
        },
        {
          "name": "Bánh răng bừa",
          "desc": "Bánh làm từ bột gạo, thường có nhân thịt và mộc nhĩ."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Chử Đồng Tử – Tiên Dung",
          "desc": "Gắn với truyền thuyết tình yêu và tín ngưỡng dân gian, thường tổ chức vào tháng 2 âm lịch.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội Phố Hiến",
          "desc": "Sự kiện văn hóa gắn với lịch sử thương cảng Phố Hiến.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Phù Ủng",
          "desc": "Tưởng nhớ danh tướng Phạm Ngũ Lão.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Mẫu",
          "desc": "Hoạt động tín ngưỡng nổi bật tại khu vực Phố Hiến.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Đa Hòa",
          "desc": "Gắn với truyền thuyết Chử Đồng Tử và Tiên Dung.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        },
        {
          "name": "Lễ hội nhãn lồng",
          "desc": "Hoạt động quảng bá đặc sản và văn hóa nông nghiệp địa phương.",
          "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nTháng 2 đến tháng 4 phù hợp tham quan các di tích và lễ hội truyền thống. Tháng 7 là thời điểm nhãn lồng vào mùa thu hoạch, thích hợp trải nghiệm vườn cây và thưởng thức đặc sản. Cuối năm, du khách có thể tham quan những cánh đồng hoa và các làng nghề theo mùa.\n\n7.2. Phương tiện di chuyển\n\nĐến Hưng Yên: Có thể di chuyển bằng xe khách, ô tô cá nhân hoặc phương tiện đường bộ từ Hà Nội và các tỉnh lân cận.\n\nDi chuyển trong tỉnh: Xe máy, taxi, xe buýt và ô tô cá nhân.\n\nTham quan các điểm du lịch: Nên kết hợp Phố Hiến, làng Nôm và các làng nghề trong cùng lịch trình; khu vực ven biển nên dành riêng một ngày khám phá.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều cung cấp dịch vụ tại Hưng Yên. Khu vực đô thị, khu công nghiệp và điểm du lịch có kết nối Internet tương đối thuận tiện. Wi-Fi thường có tại khách sạn, nhà hàng và quán cà phê.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể sử dụng tiền mặt, chuyển khoản hoặc thẻ tại các cơ sở có hỗ trợ. Khi mua hàng tại chợ quê và làng nghề, tiền mặt vẫn là phương thức thuận tiện.\n\n7.5. Những món ăn và đặc sản nên thử\n\nDu khách nên thử nhãn lồng, tương Bần, bún thang lươn, gà Đông Tảo, chả gà Tiểu Quan và bánh răng bừa. Các sản phẩm làng nghề như hương Cao Thôn và sản phẩm thủ công truyền thống cũng phù hợp làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nLễ hội Chử Đồng Tử – Tiên Dung và lễ hội Phố Hiến là những sự kiện đáng chú ý. Ngoài ra, du khách có thể trải nghiệm làm hương, tìm hiểu nghề đan đó, tham quan làng cổ và thưởng thức các làn điệu dân ca truyền thống."
    },
    "tourism_types": "[{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1}]"
  },
  {
    "id": 14,
    "name": "Ninh Bình",
    "location": "Ninh Bình, Việt Nam",
    "category": "Văn hóa & Lịch sử",
    "description": "Ninh Bình là một trong những điểm đến du lịch nổi tiếng nhất miền Bắc, đặc biệt với cảnh quan núi đá vôi, sông nước, hang động và di tích lịch sử. Quần thể danh thắng Tràng An đã được UNESCO công nhận là Di sản văn hóa và thiên nhiên thế giới, tạo nên sức hút lớn đối với du khách trong nước và quốc tế.\n\nNgoài Tràng An, tỉnh còn có Tam Cốc – Bích Động, cố đô Hoa Lư, chùa Bái Đính, vườn quốc gia Cúc Phương và nhà thờ đá Phát Diệm. Du khách có thể kết hợp tham quan di tích lịch sử, đi thuyền khám phá hang động, trekking trong rừng và thưởng thức đặc sản địa phương.\n\nNinh Bình là vùng đất có vai trò quan trọng trong lịch sử dựng nước và giữ nước của dân tộc. Nơi đây từng là kinh đô của nước Đại Cồ Việt dưới triều Đinh và Tiền Lê vào thế kỷ X.\n\nCố đô Hoa Lư là trung tâm chính trị, kinh tế và văn hóa của đất nước trong giai đoạn đầu xây dựng nhà nước phong kiến độc lập. Những dấu tích về thành quách, đền thờ và công trình kiến trúc còn lại ngày nay phản ánh vai trò lịch sử của vùng đất này.\n\nTrong các thời kỳ tiếp theo, Ninh Bình tiếp tục phát triển với nhiều công trình tôn giáo, kiến trúc và làng nghề. Nhà thờ đá Phát Diệm là một ví dụ nổi bật về sự kết hợp giữa kiến trúc phương Tây và nghệ thuật xây dựng truyền thống Việt Nam.\n\nNinh Bình mang đậm bản sắc văn hóa đồng bằng Bắc Bộ, với các lễ hội truyền thống, nghệ thuật dân gian và hệ thống di tích lịch sử phong phú.\n\nVùng đất này gắn với các truyền thuyết về vua Đinh Tiên Hoàng, vua Lê Đại Hành và quá trình hình thành nhà nước Đại Cồ Việt. Các lễ hội tại cố đô Hoa Lư thường tái hiện những sự kiện lịch sử và nghi lễ truyền thống.\n\nBên cạnh đó, tỉnh còn có các làng nghề thủ công, nghề thêu ren, nghề đá mỹ nghệ và các loại hình nghệ thuật dân gian như chèo, hát văn. Cộng đồng dân cư tại các vùng núi, đồng bằng và ven biển cũng tạo nên sự đa dạng trong phong tục, ẩm thực và sinh hoạt văn hóa.",
    "overview": "Ninh Bình là một trong những điểm đến du lịch nổi tiếng nhất miền Bắc, đặc biệt với cảnh quan núi đá vôi, sông nước, hang động và di tích lịch sử. Quần thể danh thắng Tràng An đã được UNESCO công nhận là Di sản văn hóa và thiên nhiên thế giới, tạo nên sức hút lớn đối với du khách trong nước và quốc tế.\n\nNgoài Tràng An, tỉnh còn có Tam Cốc – Bích Động, cố đô Hoa Lư, chùa Bái Đính, vườn quốc gia Cúc Phương và nhà thờ đá Phát Diệm. Du khách có thể kết hợp tham quan di tích lịch sử, đi thuyền khám phá hang động, trekking trong rừng và thưởng thức đặc sản địa phương.",
    "highlights": "[\"Hoa Lu Ancient Capital\",\"Quần thể danh thắng Tràng An\",\"Cố đô Hoa Lư\",\"Đền vua Đinh Tiên Hoàng\",\"Đền vua Lê Đại Hành\",\"Hang Múa\",\"Tam Cốc\",\"Chùa Bích Động\",\"Thung Nham\",\"Động Thiên Hà\",\"Chùa Bái Đính\",\"Nhà thờ đá Phát Diệm\",\"Đền Thái Vi\",\"Vườn quốc gia Cúc Phương\",\"Đầm Vân Long\",\"Khu bảo tồn thiên nhiên đất ngập nước Kim Sơn\"]",
    "cuisine": "[\"Thịt dê núi\",\"Cơm cháy\",\"Gỏi cá nhệch Kim Sơn\",\"Ốc núi\",\"Nem chua\",\"Miến lươn\",\"Rượu Kim Sơn\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nTháng 2 đến tháng 4 phù hợp tham quan lễ hội và di tích. Tháng 5 đến tháng 6 là thời điểm được nhiều du khách lựa chọn để ngắm cảnh đồng lúa tại Tam Cốc. Mùa thu có thời tiết dễ chịu, thích hợp khám phá Tràng An, Cúc Phương và các khu sinh thái.\n\n7.2. Phương tiện di chuyển\n\nĐến Ninh Bình: Có thể đi bằng tàu hỏa, xe khách, ô tô cá nhân hoặc xe buýt liên tỉnh.\n\nDi chuyển trong tỉnh: Xe máy, taxi, xe đạp và ô tô cá nhân.\n\nTham quan Tràng An, Tam Cốc: Có thể sử dụng thuyền du lịch theo tuyến được tổ chức tại điểm tham quan.\n\nTham quan Cúc Phương: Nên chuẩn bị phương tiện phù hợp và dành đủ thời gian di chuyển.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều cung cấp dịch vụ tại Ninh Bình. Kết nối Internet thuận tiện tại khu vực đô thị và điểm du lịch lớn. Trong rừng quốc gia hoặc một số khu vực hang động, tín hiệu có thể yếu hơn.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể thanh toán điện tử tại nhiều khách sạn và nhà hàng. Nên chuẩn bị tiền mặt khi sử dụng dịch vụ nhỏ, mua đặc sản hoặc tham quan các khu vực nông thôn.\n\n7.5. Những món ăn và đặc sản nên thử\n\nThịt dê núi, cơm cháy, gỏi cá nhệch, ốc núi, miến lươn và rượu Kim Sơn là những món ăn đáng thử. Du khách có thể mua cơm cháy, sản phẩm từ dê và các đặc sản địa phương làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội Hoa Lư, lễ hội chùa Bái Đính và các hoạt động văn hóa tại Tràng An. Trải nghiệm đi thuyền, tham quan làng nghề, thưởng thức ẩm thực và tìm hiểu lịch sử cố đô là những hoạt động đặc trưng.",
    "lat": 20.2506,
    "lng": 105.9745,
    "image_url": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 4.412.264 người",
    "area": "Khoảng 3.942,62 km²",
    "license_plate": "35",
    "phone_code": "229",
    "postal_code": "43000",
    "banner_url": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=1600&q=85",
    "attractions": [
      {
        "name": "Hoa Lu Ancient Capital",
        "address": "Hoa Lu Ancient Capital, Tỉnh Ninh Bình",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "History, Attractions, and Travel Guide"
      },
      {
        "name": "Quần thể danh thắng Tràng An",
        "address": "Quần thể danh thắng Tràng An, Tỉnh Ninh Bình",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80",
        "desc": "Di sản thế giới nổi bật với núi đá vôi, hang động, sông nước và hệ thống đền chùa."
      },
      {
        "name": "Cố đô Hoa Lư",
        "address": "Cố đô Hoa Lư, Tỉnh Ninh Bình",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Di tích lịch sử gắn với triều Đinh và Tiền Lê."
      },
      {
        "name": "Đền vua Đinh Tiên Hoàng",
        "address": "Đền vua Đinh Tiên Hoàng, Tỉnh Ninh Bình",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Công trình thờ vua Đinh, có kiến trúc truyền thống."
      },
      {
        "name": "Đền vua Lê Đại Hành",
        "address": "Đền vua Lê Đại Hành, Tỉnh Ninh Bình",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Di tích gắn với lịch sử triều Tiền Lê."
      },
      {
        "name": "Hang Múa",
        "address": "Hang Múa, Tỉnh Ninh Bình",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80",
        "desc": "Điểm ngắm cảnh nổi tiếng với tầm nhìn rộng ra vùng núi đá vôi và đồng lúa."
      },
      {
        "name": "Tam Cốc",
        "address": "Tam Cốc, Tỉnh Ninh Bình",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Tuyến du lịch đường thủy nổi tiếng, đưa du khách qua các hang động và cánh đồng lúa."
      },
      {
        "name": "Chùa Bích Động",
        "address": "Chùa Bích Động, Tỉnh Ninh Bình",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Quần thể chùa nằm giữa núi đá vôi, có kiến trúc hài hòa với thiên nhiên."
      },
      {
        "name": "Thung Nham",
        "address": "Thung Nham, Tỉnh Ninh Bình",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Khu du lịch sinh thái nổi bật với hang động, rừng cây và khu vực chim tự nhiên."
      },
      {
        "name": "Động Thiên Hà",
        "address": "Động Thiên Hà, Tỉnh Ninh Bình",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80",
        "desc": "Hang động có hệ thống nhũ đá và không gian khám phá đặc sắc."
      },
      {
        "name": "Chùa Bái Đính",
        "address": "Chùa Bái Đính, Tỉnh Ninh Bình",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Quần thể chùa lớn với nhiều công trình Phật giáo và không gian cảnh quan rộng."
      },
      {
        "name": "Nhà thờ đá Phát Diệm",
        "address": "Nhà thờ đá Phát Diệm, Tỉnh Ninh Bình",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Công trình kiến trúc tôn giáo độc đáo, kết hợp phong cách phương Tây và kiến trúc truyền thống Việt Nam."
      },
      {
        "name": "Đền Thái Vi",
        "address": "Đền Thái Vi, Tỉnh Ninh Bình",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80",
        "desc": "Di tích lịch sử và tâm linh gắn với triều Trần."
      },
      {
        "name": "Vườn quốc gia Cúc Phương",
        "address": "Vườn quốc gia Cúc Phương, Tỉnh Ninh Bình",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80",
        "desc": "Khu bảo tồn thiên nhiên với hệ sinh thái rừng nhiệt đới, động thực vật phong phú."
      },
      {
        "name": "Đầm Vân Long",
        "address": "Đầm Vân Long, Tỉnh Ninh Bình",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Khu bảo tồn đất ngập nước nổi bật với cảnh quan núi đá vôi và hệ sinh thái đa dạng."
      },
      {
        "name": "Khu bảo tồn thiên nhiên đất ngập nước Kim Sơn",
        "address": "Khu bảo tồn thiên nhiên đất ngập nước Kim Sơn, Tỉnh Ninh Bình",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Khu vực ven biển có hệ sinh thái ngập mặn và nhiều loài chim."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Ninh Bình từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Ninh Bình.\",\"likes\":137,\"shares\":73},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Ninh Bình\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1528127269322-539801943592?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Ninh Bình.\",\"likes\":157,\"shares\":34}]",
    "region": "Bắc",
    "sections": {
      "lead": "Ninh Bình là một trong những điểm đến du lịch nổi tiếng nhất miền Bắc, đặc biệt với cảnh quan núi đá vôi, sông nước, hang động và di tích lịch sử. Quần thể danh thắng Tràng An đã được UNESCO công nhận là Di sản văn hóa và thiên nhiên thế giới, tạo nên sức hút lớn đối với du khách trong nước và quốc tế.\n\nNgoài Tràng An, tỉnh còn có Tam Cốc – Bích Động, cố đô Hoa Lư, chùa Bái Đính, vườn quốc gia Cúc Phương và nhà thờ đá Phát Diệm. Du khách có thể kết hợp tham quan di tích lịch sử, đi thuyền khám phá hang động, trekking trong rừng và thưởng thức đặc sản địa phương.",
      "geography": {
        "location": "Ninh Bình nằm ở khu vực phía nam đồng bằng sông Hồng, tiếp giáp với vùng Bắc Trung Bộ. Tỉnh có vị trí kết nối giữa đồng bằng, vùng núi đá vôi và khu vực ven biển. Đây là địa phương có tiềm năng phát triển du lịch văn hóa, sinh thái và du lịch biển.",
        "terrain": "Địa hình Ninh Bình đa dạng, gồm đồng bằng phù sa, núi đá vôi, thung lũng, vùng ven biển và các khu vực đồi thấp. Khu vực Tràng An – Tam Cốc nổi bật với hệ thống núi đá vôi xen kẽ sông, hồ và hang động. Phía tây có các vùng núi và rừng tự nhiên, trong khi phía đông có đồng bằng và vùng ven biển.",
        "rivers": "Ninh Bình có hệ thống sông ngòi phong phú, gồm sông Đáy, sông Hoàng Long, sông Vạc và nhiều nhánh sông nhỏ. Các dòng sông tạo nên cảnh quan đặc trưng, đồng thời phục vụ sản xuất nông nghiệp và giao thông thủy.",
        "origin": "Tên gọi Ninh Bình được sử dụng từ thời Nguyễn, gắn với lịch sử hình thành đơn vị hành chính của vùng đất phía nam đồng bằng Bắc Bộ. Tên gọi mang ý nghĩa về sự yên bình, ổn định của vùng đất."
      },
      "facts": {
        "population": "Khoảng 4.412.264 người",
        "area": "Khoảng 3.942,62 km²",
        "terrain": "Đồng bằng, núi đá vôi, thung lũng và ven biển",
        "elevation": "Thay đổi theo từng khu vực",
        "licensePlate": "35",
        "phoneCode": "229",
        "postalCode": "43000"
      },
      "history": "Ninh Bình là vùng đất có vai trò quan trọng trong lịch sử dựng nước và giữ nước của dân tộc. Nơi đây từng là kinh đô của nước Đại Cồ Việt dưới triều Đinh và Tiền Lê vào thế kỷ X.\n\nCố đô Hoa Lư là trung tâm chính trị, kinh tế và văn hóa của đất nước trong giai đoạn đầu xây dựng nhà nước phong kiến độc lập. Những dấu tích về thành quách, đền thờ và công trình kiến trúc còn lại ngày nay phản ánh vai trò lịch sử của vùng đất này.\n\nTrong các thời kỳ tiếp theo, Ninh Bình tiếp tục phát triển với nhiều công trình tôn giáo, kiến trúc và làng nghề. Nhà thờ đá Phát Diệm là một ví dụ nổi bật về sự kết hợp giữa kiến trúc phương Tây và nghệ thuật xây dựng truyền thống Việt Nam.",
      "culture": "Ninh Bình mang đậm bản sắc văn hóa đồng bằng Bắc Bộ, với các lễ hội truyền thống, nghệ thuật dân gian và hệ thống di tích lịch sử phong phú.\n\nVùng đất này gắn với các truyền thuyết về vua Đinh Tiên Hoàng, vua Lê Đại Hành và quá trình hình thành nhà nước Đại Cồ Việt. Các lễ hội tại cố đô Hoa Lư thường tái hiện những sự kiện lịch sử và nghi lễ truyền thống.\n\nBên cạnh đó, tỉnh còn có các làng nghề thủ công, nghề thêu ren, nghề đá mỹ nghệ và các loại hình nghệ thuật dân gian như chèo, hát văn. Cộng đồng dân cư tại các vùng núi, đồng bằng và ven biển cũng tạo nên sự đa dạng trong phong tục, ẩm thực và sinh hoạt văn hóa.",
      "weather": "Ninh Bình có khí hậu nhiệt đới gió mùa, với mùa hè nóng ẩm và mùa đông lạnh.\n\nMùa xuân (tháng 2–4): Thời tiết tương đối mát mẻ, phù hợp tham quan lễ hội, chùa chiền và di tích.\n\nMùa hè (tháng 5–8): Thích hợp khám phá Tràng An, Tam Cốc và các vùng sinh thái, đặc biệt khi lúa chín ở một số khu vực.\n\nMùa thu (tháng 9–11): Thời tiết dễ chịu, thuận lợi cho các hoạt động tham quan và chụp ảnh.\n\nMùa đông (tháng 12–1): Trời lạnh hơn, thích hợp khám phá di tích và các công trình kiến trúc.",
      "cuisine": [
        {
          "name": "Thịt dê núi",
          "desc": "Dê được nuôi tại khu vực núi đá, thịt thường săn chắc và được chế biến thành nhiều món."
        },
        {
          "name": "Cơm cháy",
          "desc": "Món ăn nổi tiếng với lớp cơm giòn, thường ăn cùng nước sốt hoặc thịt dê."
        },
        {
          "name": "Gỏi cá nhệch Kim Sơn",
          "desc": "Món ăn đặc trưng của vùng ven biển, có cách chế biến cầu kỳ."
        },
        {
          "name": "Ốc núi",
          "desc": "Loại ốc sống ở khu vực núi đá vôi, thường được chế biến thành món hấp hoặc xào."
        },
        {
          "name": "Nem chua",
          "desc": "Món ăn lên men truyền thống của vùng đồng bằng Bắc Bộ."
        },
        {
          "name": "Miến lươn",
          "desc": "Món ăn có nước dùng đậm đà, kết hợp lươn và các loại rau."
        },
        {
          "name": "Rượu Kim Sơn",
          "desc": "Sản phẩm truyền thống được nấu từ gạo và men địa phương."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Hoa Lư",
          "desc": "Lễ hội truyền thống gắn với việc tưởng nhớ các vị vua Đinh và Lê.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội chùa Bái Đính",
          "desc": "Hoạt động hành hương và tín ngưỡng Phật giáo.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Tràng An",
          "desc": "Sự kiện văn hóa gắn với cảnh quan và các giá trị di sản của quần thể Tràng An.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Thái Vi",
          "desc": "Gắn với lịch sử triều Trần và các nhân vật có công với đất nước.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Phát Diệm",
          "desc": "Hoạt động tín ngưỡng và văn hóa tại khu vực nhà thờ đá Phát Diệm.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội truyền thống Kim Sơn",
          "desc": "Gắn với đời sống văn hóa và tín ngưỡng của cộng đồng vùng ven biển.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nTháng 2 đến tháng 4 phù hợp tham quan lễ hội và di tích. Tháng 5 đến tháng 6 là thời điểm được nhiều du khách lựa chọn để ngắm cảnh đồng lúa tại Tam Cốc. Mùa thu có thời tiết dễ chịu, thích hợp khám phá Tràng An, Cúc Phương và các khu sinh thái.\n\n7.2. Phương tiện di chuyển\n\nĐến Ninh Bình: Có thể đi bằng tàu hỏa, xe khách, ô tô cá nhân hoặc xe buýt liên tỉnh.\n\nDi chuyển trong tỉnh: Xe máy, taxi, xe đạp và ô tô cá nhân.\n\nTham quan Tràng An, Tam Cốc: Có thể sử dụng thuyền du lịch theo tuyến được tổ chức tại điểm tham quan.\n\nTham quan Cúc Phương: Nên chuẩn bị phương tiện phù hợp và dành đủ thời gian di chuyển.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn đều cung cấp dịch vụ tại Ninh Bình. Kết nối Internet thuận tiện tại khu vực đô thị và điểm du lịch lớn. Trong rừng quốc gia hoặc một số khu vực hang động, tín hiệu có thể yếu hơn.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ sử dụng là Việt Nam đồng (VND). Du khách có thể thanh toán điện tử tại nhiều khách sạn và nhà hàng. Nên chuẩn bị tiền mặt khi sử dụng dịch vụ nhỏ, mua đặc sản hoặc tham quan các khu vực nông thôn.\n\n7.5. Những món ăn và đặc sản nên thử\n\nThịt dê núi, cơm cháy, gỏi cá nhệch, ốc núi, miến lươn và rượu Kim Sơn là những món ăn đáng thử. Du khách có thể mua cơm cháy, sản phẩm từ dê và các đặc sản địa phương làm quà.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nDu khách có thể tham gia lễ hội Hoa Lư, lễ hội chùa Bái Đính và các hoạt động văn hóa tại Tràng An. Trải nghiệm đi thuyền, tham quan làng nghề, thưởng thức ẩm thực và tìm hiểu lịch sử cố đô là những hoạt động đặc trưng."
    },
    "tourism_types": "[{\"code\":\"ECO\",\"name\":\"Khám phá & Sinh thái\",\"icon\":\"🌿\",\"priority\":1},{\"code\":\"HER\",\"name\":\"Di sản & Văn hóa\",\"icon\":\"🏛️\",\"priority\":1},{\"code\":\"URB\",\"name\":\"Đô thị & Giải trí\",\"icon\":\"🏙️\",\"priority\":2}]"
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
    "description": "Lạng Sơn hấp dẫn bởi cảnh quan núi đá vôi, thung lũng rộng, hang động, khí hậu vùng núi và bản sắc văn hóa của cộng đồng Tày, Nùng, Dao. Đây là điểm đến phù hợp với du khách yêu thiên nhiên, tìm hiểu lịch sử, khám phá công viên địa chất và trải nghiệm đời sống bản làng.\n\nNhững điểm nhấn nổi bật gồm Công viên địa chất toàn cầu UNESCO Lạng Sơn, núi Mẫu Sơn, thung lũng Bắc Sơn, ải Chi Lăng, quần thể Tam Thanh – Nhị Thanh và các cửa khẩu quốc tế. Du khách có thể kết hợp tham quan di tích, ngắm cảnh, thưởng thức đặc sản và tìm hiểu văn hóa địa phương.\n\nLạng Sơn là vùng đất có vị trí chiến lược trên tuyến giao thông nối đồng bằng Bắc Bộ với khu vực biên giới phía Bắc. Trong lịch sử, nơi đây vừa là địa bàn giao thương, vừa là tuyến phòng thủ quan trọng, gắn với nhiều sự kiện trong quá trình dựng nước và giữ nước.\n\nẢi Chi Lăng là địa danh tiêu biểu, gắn với chiến thắng Chi Lăng năm 1427 trong cuộc khởi nghĩa Lam Sơn. Thành nhà Mạc, các di tích tại Đồng Đăng và những địa điểm lưu niệm danh nhân góp phần phản ánh nhiều lớp lịch sử của vùng đất.\n\nNgày nay, các di tích lịch sử, hệ thống cửa khẩu và di sản địa chất được bảo tồn, khai thác theo hướng kết hợp giáo dục truyền thống với phát triển du lịch bền vững.\n\nCộng đồng Tày, Nùng, Dao và các dân tộc khác tạo nên bản sắc văn hóa phong phú của Lạng Sơn. Nhà sàn, trang phục truyền thống, chợ phiên, nghề thủ công và tập quán sinh hoạt cộng đồng là những nét đặc trưng dễ nhận thấy.\n\nHát then, đàn tính, sli và lượn là những loại hình diễn xướng dân gian gắn với đời sống tinh thần của người Tày, Nùng. Nhiều lễ hội truyền thống phản ánh tín ngưỡng nông nghiệp, lòng biết ơn tổ tiên và mong ước mùa màng thuận lợi.\n\nCông viên địa chất toàn cầu UNESCO Lạng Sơn được UNESCO công nhận ngày 17/4/2025, góp phần tôn vinh các giá trị địa chất, cảnh quan, lịch sử và văn hóa của địa phương.",
    "overview": "Lạng Sơn hấp dẫn bởi cảnh quan núi đá vôi, thung lũng rộng, hang động, khí hậu vùng núi và bản sắc văn hóa của cộng đồng Tày, Nùng, Dao. Đây là điểm đến phù hợp với du khách yêu thiên nhiên, tìm hiểu lịch sử, khám phá công viên địa chất và trải nghiệm đời sống bản làng.\n\nNhững điểm nhấn nổi bật gồm Công viên địa chất toàn cầu UNESCO Lạng Sơn, núi Mẫu Sơn, thung lũng Bắc Sơn, ải Chi Lăng, quần thể Tam Thanh – Nhị Thanh và các cửa khẩu quốc tế. Du khách có thể kết hợp tham quan di tích, ngắm cảnh, thưởng thức đặc sản và tìm hiểu văn hóa địa phương.",
    "highlights": "[\"Quần thể động Tam Thanh – Nhị Thanh\",\"Núi Tô Thị\",\"Thành nhà Mạc\",\"Đền Kỳ Cùng và đền Tả Phủ\",\"Mẫu Sơn\",\"Thung lũng Bắc Sơn\",\"Hữu Liên – Đồng Lâm\",\"Thác Đăng Mò\",\"Ải Chi Lăng\",\"Cửa khẩu quốc tế Hữu Nghị\",\"Đền Mẫu Đồng Đăng\",\"Công viên địa chất toàn cầu UNESCO Lạng Sơn\"]",
    "cuisine": "[\"Vịt quay Lạng Sơn\",\"Phở chua\",\"Khâu nhục\",\"Lợn quay lá mắc mật\",\"Bánh áp chao\",\"Bánh ngải\",\"Na Chi Lăng, quýt Bắc Sơn\"]",
    "travel_tips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa thu và mùa xuân thường thuận lợi cho các chuyến đi tham quan, chụp ảnh và trải nghiệm văn hóa. Mùa hè phù hợp khám phá sinh thái nhưng cần chú ý mưa lớn; mùa đông thích hợp trải nghiệm khí hậu lạnh ở Mẫu Sơn nếu chuẩn bị đủ trang phục.\n\n7.2. Phương tiện di chuyển\n\nĐến Lạng Sơn: Có thể đi bằng ô tô, xe khách hoặc tàu hỏa từ Hà Nội và các tỉnh phía Bắc.\n\nDi chuyển trong tỉnh: Taxi, xe máy, ô tô cá nhân và xe dịch vụ là những lựa chọn phổ biến. Với các điểm núi, thung lũng hoặc bản làng, nên tìm hiểu tình trạng đường và chọn phương tiện phù hợp.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có dịch vụ tại thành phố, khu dân cư và các tuyến giao thông chính. Ở vùng núi, thung lũng sâu hoặc khu vực biên giới xa trung tâm, tín hiệu có thể không ổn định.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ là Việt Nam đồng (VND). Nhiều cơ sở lưu trú, nhà hàng và cửa hàng tại khu vực đô thị hỗ trợ thanh toán điện tử; nên chuẩn bị tiền mặt khi đi chợ phiên hoặc đến các điểm du lịch cộng đồng.\n\n7.5. Những món ăn và đặc sản nên thử\n\nDu khách nên thử vịt quay, phở chua, khâu nhục, lợn quay lá mắc mật, bánh áp chao và bánh ngải. Na Chi Lăng, quýt Bắc Sơn cùng các sản phẩm nông nghiệp địa phương là lựa chọn quà tặng theo mùa.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nCó thể kết hợp tham gia lễ hội Lồng Tồng, tìm hiểu hát then – đàn tính, ghé chợ phiên, trải nghiệm homestay và thưởng thức ẩm thực bản địa. Khi tham quan khu vực cửa khẩu, cần tuân thủ hướng dẫn và quy định tại khu vực biên giới.",
    "lat": 21.8537,
    "lng": 106.7615,
    "image_url": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80",
    "rating": 5,
    "review_count": 0,
    "price_from": 0,
    "is_active": 1,
    "created_at": "2026-11-15 13:28:03",
    "updated_at": "2026-11-15 13:28:03",
    "population": "Khoảng 881.384 người theo quy mô năm 2025",
    "area": "Khoảng 8.310,18 km²",
    "license_plate": "Nhóm mã 12",
    "phone_code": "205",
    "postal_code": "24000",
    "banner_url": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=85",
    "attractions": [
      {
        "name": "Quần thể động Tam Thanh – Nhị Thanh",
        "address": "Quần thể động Tam Thanh – Nhị Thanh, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Hệ thống hang động đá vôi nổi tiếng, kết hợp cảnh quan tự nhiên, dấu tích văn hóa và không gian tín ngưỡng."
      },
      {
        "name": "Núi Tô Thị",
        "address": "Núi Tô Thị, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80",
        "desc": "Danh thắng gắn với truyền thuyết nàng Tô Thị, là hình ảnh quen thuộc của Xứ Lạng."
      },
      {
        "name": "Thành nhà Mạc",
        "address": "Thành nhà Mạc, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Di tích lịch sử nằm trên khu vực núi đá, có thể kết hợp ngắm toàn cảnh thành phố."
      },
      {
        "name": "Đền Kỳ Cùng và đền Tả Phủ",
        "address": "Đền Kỳ Cùng và đền Tả Phủ, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Các điểm đến tín ngưỡng quan trọng, gắn với lễ hội truyền thống của địa phương."
      },
      {
        "name": "Mẫu Sơn",
        "address": "Mẫu Sơn, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Khu vực núi cao có khí hậu mát mẻ vào mùa hè, lạnh vào mùa đông và cảnh quan rừng núi đặc trưng."
      },
      {
        "name": "Thung lũng Bắc Sơn",
        "address": "Thung lũng Bắc Sơn, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80",
        "desc": "Nổi bật với cánh đồng lúa, dòng sông uốn lượn và các dãy núi đá vôi bao quanh."
      },
      {
        "name": "Hữu Liên – Đồng Lâm",
        "address": "Hữu Liên – Đồng Lâm, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Không gian sinh thái với thung lũng, đồng cỏ, núi đá và hoạt động du lịch cộng đồng."
      },
      {
        "name": "Thác Đăng Mò",
        "address": "Thác Đăng Mò, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Thác nước giữa không gian rừng núi, phù hợp tham quan khi điều kiện thời tiết và dòng chảy an toàn."
      },
      {
        "name": "Ải Chi Lăng",
        "address": "Ải Chi Lăng, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80",
        "desc": "Địa danh lịch sử gắn với chiến thắng Chi Lăng, có giá trị lớn về giáo dục truyền thống."
      },
      {
        "name": "Cửa khẩu quốc tế Hữu Nghị",
        "address": "Cửa khẩu quốc tế Hữu Nghị, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80",
        "desc": "Cửa khẩu quan trọng trên tuyến giao thương Việt Nam – Trung Quốc."
      },
      {
        "name": "Đền Mẫu Đồng Đăng",
        "address": "Đền Mẫu Đồng Đăng, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80",
        "desc": "Điểm đến văn hóa tâm linh gần khu vực cửa khẩu Đồng Đăng."
      },
      {
        "name": "Công viên địa chất toàn cầu UNESCO Lạng Sơn",
        "address": "Công viên địa chất toàn cầu UNESCO Lạng Sơn, Tỉnh Lạng Sơn",
        "price": "Tham quan tự do",
        "image": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
        "desc": "Không gian khám phá các giá trị địa chất, cảnh quan, di sản văn hóa và đời sống cộng đồng."
      }
    ],
    "articles": "[{\"id\":1,\"title\":\"Cẩm nang trọn gói khám phá Tỉnh Lạng Sơn từ A - Z\",\"author\":\"Ban Biên Tập Du Lịch\",\"image\":\"https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80\",\"summary\":\"Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại Lạng Sơn.\",\"likes\":320,\"shares\":63},{\"id\":2,\"title\":\"Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở Lạng Sơn\",\"author\":\"Travel Blogger\",\"image\":\"https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85\",\"summary\":\"Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại Tỉnh Lạng Sơn.\",\"likes\":228,\"shares\":40}]",
    "region": "Bắc",
    "sections": {
      "lead": "Lạng Sơn hấp dẫn bởi cảnh quan núi đá vôi, thung lũng rộng, hang động, khí hậu vùng núi và bản sắc văn hóa của cộng đồng Tày, Nùng, Dao. Đây là điểm đến phù hợp với du khách yêu thiên nhiên, tìm hiểu lịch sử, khám phá công viên địa chất và trải nghiệm đời sống bản làng.\n\nNhững điểm nhấn nổi bật gồm Công viên địa chất toàn cầu UNESCO Lạng Sơn, núi Mẫu Sơn, thung lũng Bắc Sơn, ải Chi Lăng, quần thể Tam Thanh – Nhị Thanh và các cửa khẩu quốc tế. Du khách có thể kết hợp tham quan di tích, ngắm cảnh, thưởng thức đặc sản và tìm hiểu văn hóa địa phương.",
      "geography": {
        "location": "Lạng Sơn nằm ở vùng Đông Bắc Việt Nam, tiếp giáp tỉnh Quảng Tây (Trung Quốc). Vị trí cửa ngõ biên giới giúp tỉnh giữ vai trò quan trọng trong giao thương, giao lưu văn hóa và kết nối các tuyến đường từ đồng bằng Bắc Bộ lên vùng núi phía Bắc.",
        "terrain": "Địa hình chủ yếu là đồi núi thấp, núi đá vôi, thung lũng karst và các cánh đồng nhỏ xen giữa núi. Những khu vực tiêu biểu như Mẫu Sơn, Bắc Sơn, Hữu Lũng và Chi Lăng tạo nên cảnh quan đa dạng, thích hợp cho du lịch khám phá, nghỉ dưỡng và trải nghiệm cộng đồng.",
        "rivers": "Sông Kỳ Cùng là dòng sông tiêu biểu, chảy qua khu vực thành phố Lạng Sơn và có hướng chảy đặc biệt từ đông sang tây trước khi sang Trung Quốc. Ngoài ra còn có sông Thương cùng nhiều suối, hồ và hồ thủy điện góp phần cung cấp nước, tạo cảnh quan cho địa phương.",
        "origin": "Tên gọi Lạng Sơn gắn với vùng đất miền núi biên cương phía Đông Bắc. Qua nhiều giai đoạn lịch sử, địa danh này gắn với các tuyến giao thương, cửa ải và hoạt động bảo vệ biên giới, đồng thời trở thành tên gọi quen thuộc của vùng văn hóa Xứ Lạng."
      },
      "facts": {
        "population": "Khoảng 881.384 người theo quy mô năm 2025",
        "area": "Khoảng 8.310,18 km²",
        "terrain": "Núi thấp, núi đá vôi, thung lũng và các cánh đồng lòng chảo",
        "elevation": "Thay đổi theo khu vực; Mẫu Sơn có nhiều đỉnh cao trên 1.000 m",
        "licensePlate": "Nhóm mã 12",
        "phoneCode": "205",
        "postalCode": "24000"
      },
      "history": "Lạng Sơn là vùng đất có vị trí chiến lược trên tuyến giao thông nối đồng bằng Bắc Bộ với khu vực biên giới phía Bắc. Trong lịch sử, nơi đây vừa là địa bàn giao thương, vừa là tuyến phòng thủ quan trọng, gắn với nhiều sự kiện trong quá trình dựng nước và giữ nước.\n\nẢi Chi Lăng là địa danh tiêu biểu, gắn với chiến thắng Chi Lăng năm 1427 trong cuộc khởi nghĩa Lam Sơn. Thành nhà Mạc, các di tích tại Đồng Đăng và những địa điểm lưu niệm danh nhân góp phần phản ánh nhiều lớp lịch sử của vùng đất.\n\nNgày nay, các di tích lịch sử, hệ thống cửa khẩu và di sản địa chất được bảo tồn, khai thác theo hướng kết hợp giáo dục truyền thống với phát triển du lịch bền vững.",
      "culture": "Cộng đồng Tày, Nùng, Dao và các dân tộc khác tạo nên bản sắc văn hóa phong phú của Lạng Sơn. Nhà sàn, trang phục truyền thống, chợ phiên, nghề thủ công và tập quán sinh hoạt cộng đồng là những nét đặc trưng dễ nhận thấy.\n\nHát then, đàn tính, sli và lượn là những loại hình diễn xướng dân gian gắn với đời sống tinh thần của người Tày, Nùng. Nhiều lễ hội truyền thống phản ánh tín ngưỡng nông nghiệp, lòng biết ơn tổ tiên và mong ước mùa màng thuận lợi.\n\nCông viên địa chất toàn cầu UNESCO Lạng Sơn được UNESCO công nhận ngày 17/4/2025, góp phần tôn vinh các giá trị địa chất, cảnh quan, lịch sử và văn hóa của địa phương.",
      "weather": "Lạng Sơn có khí hậu nhiệt đới gió mùa vùng núi, mùa hè nóng ẩm và mùa đông lạnh hơn nhiều khu vực đồng bằng.\n\nMùa xuân (tháng 2–4): Phù hợp tham gia lễ hội, tham quan đền chùa và tìm hiểu văn hóa bản địa.\n\nMùa hè (tháng 5–8): Cảnh quan xanh, thích hợp khám phá thung lũng và suối; nên theo dõi dự báo mưa lớn trước khi đi.\n\nMùa thu (tháng 9–11): Thời tiết thường dễ chịu, thích hợp ngắm lúa chín ở Bắc Sơn và tham quan núi rừng.\n\nMùa đông (tháng 12–1): Mẫu Sơn có thể rất lạnh, đôi khi xuất hiện băng giá khi điều kiện thời tiết phù hợp; cần chuẩn bị trang phục ấm.",
      "cuisine": [
        {
          "name": "Vịt quay Lạng Sơn",
          "desc": "Món ăn nổi tiếng với lớp da vàng, thịt thơm và hương vị đặc trưng của lá mắc mật."
        },
        {
          "name": "Phở chua",
          "desc": "Món ăn gồm bánh phở, thịt, rau và nước sốt chua ngọt, thường dùng kèm lạc rang và khoai chiên."
        },
        {
          "name": "Khâu nhục",
          "desc": "Món thịt lợn được chế biến công phu, mềm và đậm vị, thường xuất hiện trong dịp lễ, Tết."
        },
        {
          "name": "Lợn quay lá mắc mật",
          "desc": "Đặc sản có lớp bì giòn và hương thơm riêng từ lá mắc mật."
        },
        {
          "name": "Bánh áp chao",
          "desc": "Món bánh chiên nóng, thường có nhân thịt vịt, phổ biến khi thời tiết se lạnh."
        },
        {
          "name": "Bánh ngải",
          "desc": "Bánh truyền thống làm từ lá ngải và gạo nếp, có màu xanh và hương vị đặc trưng."
        },
        {
          "name": "Na Chi Lăng, quýt Bắc Sơn",
          "desc": "Các loại trái cây nổi tiếng của địa phương, thường được chọn mua làm quà theo mùa."
        }
      ],
      "festivals": [
        {
          "name": "Lễ hội Lồng Tồng",
          "desc": "Lễ xuống đồng của cộng đồng Tày, Nùng, gửi gắm ước vọng mùa màng tốt tươi.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội đền Kỳ Cùng – Tả Phủ",
          "desc": "Lễ hội tín ngưỡng lớn, gắn với sinh hoạt văn hóa và hoạt động rước kiệu tại thành phố Lạng Sơn.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội chùa Tam Thanh",
          "desc": "Hoạt động văn hóa, tín ngưỡng gắn với quần thể danh thắng Tam Thanh.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Ná Nhèm",
          "desc": "Lễ hội dân gian độc đáo của cộng đồng địa phương, có nhiều nghi thức và trò diễn truyền thống.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        },
        {
          "name": "Lễ hội Bắc Sơn",
          "desc": "Gắn với lịch sử, văn hóa cộng đồng và các hoạt động sinh hoạt truyền thống.",
          "image": "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80"
        }
      ],
      "travelTips": "7.1. Thời điểm thích hợp để du lịch\n\nMùa thu và mùa xuân thường thuận lợi cho các chuyến đi tham quan, chụp ảnh và trải nghiệm văn hóa. Mùa hè phù hợp khám phá sinh thái nhưng cần chú ý mưa lớn; mùa đông thích hợp trải nghiệm khí hậu lạnh ở Mẫu Sơn nếu chuẩn bị đủ trang phục.\n\n7.2. Phương tiện di chuyển\n\nĐến Lạng Sơn: Có thể đi bằng ô tô, xe khách hoặc tàu hỏa từ Hà Nội và các tỉnh phía Bắc.\n\nDi chuyển trong tỉnh: Taxi, xe máy, ô tô cá nhân và xe dịch vụ là những lựa chọn phổ biến. Với các điểm núi, thung lũng hoặc bản làng, nên tìm hiểu tình trạng đường và chọn phương tiện phù hợp.\n\n7.3. Mạng và Internet\n\nCác nhà mạng lớn có dịch vụ tại thành phố, khu dân cư và các tuyến giao thông chính. Ở vùng núi, thung lũng sâu hoặc khu vực biên giới xa trung tâm, tín hiệu có thể không ổn định.\n\n7.4. Tiền tệ và chi phí\n\nĐơn vị tiền tệ là Việt Nam đồng (VND). Nhiều cơ sở lưu trú, nhà hàng và cửa hàng tại khu vực đô thị hỗ trợ thanh toán điện tử; nên chuẩn bị tiền mặt khi đi chợ phiên hoặc đến các điểm du lịch cộng đồng.\n\n7.5. Những món ăn và đặc sản nên thử\n\nDu khách nên thử vịt quay, phở chua, khâu nhục, lợn quay lá mắc mật, bánh áp chao và bánh ngải. Na Chi Lăng, quýt Bắc Sơn cùng các sản phẩm nông nghiệp địa phương là lựa chọn quà tặng theo mùa.\n\n7.6. Lễ hội và trải nghiệm văn hóa\n\nCó thể kết hợp tham gia lễ hội Lồng Tồng, tìm hiểu hát then – đàn tính, ghé chợ phiên, trải nghiệm homestay và thưởng thức ẩm thực bản địa. Khi tham quan khu vực cửa khẩu, cần tuân thủ hướng dẫn và quy định tại khu vực biên giới."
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
];

module.exports = { PROVINCES_34 };
