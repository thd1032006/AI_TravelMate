# Kiểm thử widget gợi ý Travel Trip

Ngày 02/12/2026. Chrome điều khiển widget qua giao diện trên Express production và bản sao SQLite. Phần chữ và tiêu đề thẻ dưới đây được đọc từ DOM sau từng phản hồi HTTP.

## Ba lượt trước khi sửa, với Gemini thật

**Người dùng:** tôi muốn đi du lịch gợi ý địa điểm

> Chào bạn! Tôi rất sẵn lòng gợi ý các điểm đến tuyệt vời cho chuyến đi sắp tới của bạn. Bạn muốn khám phá vùng biển, miền núi hay thành phố nào không?

**Thẻ nhìn thấy:** Hà Nội · Cao Bằng · Thái Nguyên · Quảng Ninh · Cần Thơ · Tuyên Quang

**Người dùng:** tỉnh thành khác

> Chào bạn, bạn có thể ghé thăm Đà Lạt với không gian se lạnh, Hội An cổ kính hoặc Phú Quốc với những bãi biển tuyệt đẹp. Bạn thích không gian thiên nhiên hay thành phố nào cho chuyến đi sắp tới?

**Thẻ nhìn thấy:** Hà Nội · Cao Bằng · Thái Nguyên · Quảng Ninh · Cần Thơ · Tuyên Quang

**Người dùng:** gợi ý

> Chào bạn, bạn muốn khám phá vùng biển, miền núi hay thành phố nào cho chuyến đi tỉnh thành khác sắp tới?

**Thẻ nhìn thấy:** Hà Nội · Cao Bằng · Thái Nguyên · Quảng Ninh · Cần Thơ · Tuyên Quang

Ở lượt đầu request có context rỗng. API trả recommend và sáu tỉnh/thành, Hà Nội đứng đầu. Hai request sau mang lịch sử văn bản và context có destination=null, thiếu ID các thẻ. Phần chữ của Gemini thay đổi trong khi cùng sáu thẻ xuất hiện ba lần. Danh mục POI đọc theo ID tỉnh, sáu POI đầu thuộc Hà Nội. Truy vấn không có tỉnh và không có chủ đề đi theo nhánh xếp hạng tỉnh/thành, vì vậy sáu thẻ trong lần chạy này thuộc sáu tỉnh/thành.

Nhật ký SQLite có đúng chuỗi lỗi Hà Nội → lời chào → Hà Nội. Phát lại nhánh dự phòng cũ với Gemini mất kết nối và placeId=dest:1 cho đúng ba câu đã lưu. Hà Nội được chọn khi backend tái sử dụng priorPlace; tỉnh thành khác không khớp nhánh hỏi địa điểm nên rơi vào lời chào mặc định; gợi ý sau đó tiếp tục dùng placeId cũ. Nhật ký lịch sử chỉ lưu văn bản, không lưu request gốc hoặc thẻ. Không thể kết luận trang nào đã cấp placeId cho lần lịch sử đó.

## Ba lượt sau khi sửa, cùng một cuộc trò chuyện

**Người dùng:** Muốn tham quan Hà Nội

> Hồ Hoàn Kiếm (Hà Nội) — Không gian cảnh quan nằm giữa trung tâm Hà Nội, gắn với truyền thuyết vua Lê trả gươm.
>
> Phố cổ Hà Nội (Hà Nội) — Khu vực lưu giữ cấu trúc phố nghề truyền thống, những ngôi nhà ống và các tuyến phố buôn bán lâu đời.
>
> Văn Miếu – Quốc Tử Giám (Hà Nội) — Quần thể di tích lịch sử – văn hóa gắn với truyền thống giáo dục và khoa cử Việt Nam.

**Thẻ nhìn thấy:** Hồ Hoàn Kiếm · Phố cổ Hà Nội · Văn Miếu – Quốc Tử Giám

**Người dùng:** tỉnh thành khác

> Phố cổ Hội An (Đà Nẵng) — Di sản văn hóa thế giới với những dãy nhà cổ tường vàng, Hội quán Phúc Kiến, Nhà cổ Tấn Ký, sông Hoài thả hoa đăng và phố…
>
> Khu du lịch Mẫu Sơn (Lạng Sơn) — Nổi tiếng với khí hậu mát lạnh, biệt thự cổ thời Pháp, đỉnh Phia Po và hiện tượng băng tuyết mùa đông.
>
> Đảo Lý Sơn (Quảng Ngãi) — Kỳ quan địa chất núi lửa giữa Biển Đông với hàng loạt miệng núi lửa cổ, ruộng tỏi xanh mướt và cột cờ Tổ quốc.

**Thẻ nhìn thấy:** Phố cổ Hội An · Khu du lịch Mẫu Sơn · Đảo Lý Sơn

**Người dùng:** gợi ý

> Eo Gió (Gia Lai) — Eo biển hình cánh cung lộng gió tại Nhơn Lý với con đường đi bộ lát đá bậc thang tay vịn đỏ uốn lượn ven vách núi nhìn…
>
> Bãi biển Nha Trang (Khánh Hòa) — Bãi biển trung tâm sôi động dài 7 km với hàng dừa xanh rì bên đường Trần Phú và vịnh biển đẹp hàng đầu thế giới.
>
> Bảo tàng Thế giới Cà phê (Đắk Lắk) — Công trình kiến trúc ấn tượng lấy cảm hứng từ nhà dài Tây Nguyên trưng bày hơn 10.000 hiện vật văn hóa cà phê toàn cầu.

**Thẻ nhìn thấy:** Eo Gió · Bãi biển Nha Trang · Bảo tàng Thế giới Cà phê

## Kết quả từng lượt trên giao diện

| Lượt | Tin nhắn | Thẻ nhìn thấy |
|---|---|---|
| 1 | tôi muốn đi du lịch gợi ý địa điểm | Phố cổ Hội An · Khu du lịch Mẫu Sơn · Đảo Lý Sơn |
| 2 | tỉnh thành khác | Eo Gió · Bãi biển Nha Trang · Bảo tàng Thế giới Cà phê |
| 3 | gợi ý | Hồ Xuân Hương · Vườn quốc gia Cát Tiên · Dinh Độc Lập |
| 4 | gợi ý địa điểm du lịch | Phố cổ Hội An · Khu du lịch Mẫu Sơn · Đảo Lý Sơn |
| 5 | Muốn tham quan Hà Nội | Hồ Hoàn Kiếm · Phố cổ Hà Nội · Văn Miếu – Quốc Tử Giám |
| 6 | tỉnh thành khác | Phố cổ Hội An · Khu du lịch Mẫu Sơn · Đảo Lý Sơn |
| 7 | gợi ý | Eo Gió · Bãi biển Nha Trang · Bảo tàng Thế giới Cà phê |
| 8 | Muốn tham quan Ninh Bình | Quần thể danh thắng Tràng An · Vườn quốc gia Cúc Phương · Khu du lịch Tam Chúc |
| 9 | tỉnh thành khác | Phố cổ Hội An · Khu du lịch Mẫu Sơn · Đảo Lý Sơn |
| 10 | gợi ý | Eo Gió · Bãi biển Nha Trang · Bảo tàng Thế giới Cà phê |
| 11 | Muốn tham quan Hà Nội | Hồ Hoàn Kiếm · Phố cổ Hà Nội · Văn Miếu – Quốc Tử Giám |
| 12 | chỗ khác ở Hà Nội | Hoàng thành Thăng Long · Chùa Hương · Vườn quốc gia Ba Vì |
| 13 | Muốn đi biển | Bán đảo Sơn Trà · Biển Mỹ Khê · Bãi biển Nha Trang |
| 14 | đổi tỉnh đi | Biển Ba Động · Bãi biển Trà Cổ · Bãi biển Đồ Sơn |
| 15 | gửi đi | Biển Đồng Châu · Bãi biển Quất Lâm · Bãi biển Sầm Sơn |
| 16 | Thôi quay lại Hà Nội | Hồ Hoàn Kiếm · Phố cổ Hà Nội · Văn Miếu – Quốc Tử Giám |
| 17 | gợi ý địa điểm du lịch | Phố cổ Hội An · Khu du lịch Mẫu Sơn · Đảo Lý Sơn |
| 18 | Mình ở Hà Nội, muốn đi biển | Bán đảo Sơn Trà · Biển Mỹ Khê · Bãi biển Nha Trang |
| 19 | Gợi ý đi biển ở Cao Bằng | 0 thẻ, bot hỏi có muốn mở rộng phạm vi |
| 20 | gợi ý địa điểm du lịch | Phố cổ Hội An · Khu du lịch Mẫu Sơn · Đảo Lý Sơn |

Lượt 1–3, 5–7, 8–10, 11–12 và 13–16 là các chuỗi riêng. Lượt 17 chạy sau khi xoá hội thoại. Lượt 20 bắt đầu từ trang thời tiết Hà Nội và context gửi lên có placeId=dest:1; phản hồi có destination=null và ba tỉnh/thành. Nhánh gợi ý đọc danh mục SQLite, không cần Gemini chọn địa điểm. Bộ widget so sánh ID thẻ ở lịch sử request với các ID đã hiển thị.

## Kiểm tra hồi quy

npm run test:widget đạt cả 20 lượt. npm run test:travel đạt 78/78. npm run test:e2e đạt 9/9. npm run build trả Missing script: "build". Web chạy trực tiếp bằng Express; /api/health trên bản production trả ok, SQLite connected.
