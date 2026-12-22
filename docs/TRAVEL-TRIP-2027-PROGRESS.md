# Travel Trip 2027

## Kiểm kê trước khi sửa
- Nhánh codex/travel-trip-2027-redesign xuất phát từ main. package.json và package-lock.json đã có thay đổi của người dùng. Không có AGENTS.md.
- Express MPA, public/css/main.css theo ITCSS, public/js/app.js quản lý shell, api.js và auth-guard.js nối API, middleware bảo vệ HTML, phiên Bearer/cookie. SQLite cục bộ hoặc Turso qua libSQL. Server mount /api và /api/v1. 19 HTML kể cả admin.html chuyển hướng.
- Trang chủ, khám phá, nổi bật, chi tiết dùng destinations, places, favorites, community và travel-data. Bản đồ dùng Leaflet, GeoJSON, travel-map. Planner, chi tiết và chuyến đi dùng trips, planner-map, planner-model. Widget tư vấn giữ lịch sử riêng. Community, news, reviews, upload, notifications, weather-widget, support và admin có luồng riêng. Hồ sơ và xác thực qua auth, đăng ký và khôi phục qua OTP theo cấu hình.
- Đã đọc 6 bảng, kiểm tra metadata 515 ảnh địa điểm và chọn lọc ảnh phong cảnh. Đã chạy Chromium với tests/isolated-server.js và chụp 6 trang gốc ở reports/travel-trip-2027/baseline.
- Thiết kế theo ảnh Việt Nam tràn khung. Xanh rừng #083528, xanh sâu #05271F, xanh lá #176647, giấy #FCF8EF, cam #ED660B. Manrope cho nội dung, Lora nghiêng cho vế thứ hai của tiêu đề. Bố cục theo đường chân trời và hướng đi của xe, tránh đặt form giữa ảnh.
```
[La bàn Travel Trip]       [Năm mục]         [Tìm, giao diện, tài khoản]
[Đi chậm]                                      [Mặt trời]
[miền Bắc.]                                      [Đường đèo]
[Địa danh]                                         [Xe máy]
[Chọn cảnh]                                  [Nhập ý tưởng chuyến đi]
```
## Các luồng thực hiện
1. Hệ thống giao diện, tài nguyên, trang chủ và xác thực.
2. Khám phá, điểm đến, bản đồ, lập kế hoạch và hành trình.
3. Hồ sơ, quyền riêng tư, ảnh và cập nhật cơ sở dữ liệu.
4. Cộng đồng, tin tức, thời tiết, đánh giá, quản trị và 404.
5. Kiểm thử tích hợp, đo tốc độ, gallery và hướng dẫn. Đối chiếu báo cáo cuối trong TRAVEL-TRIP-2027-REPORT.md.

## Kết quả tại thời điểm bàn giao
- Đã thực hiện cả năm luồng trên. Đã đối chiếu và trả bản đồ lịch trình về bản gốc theo yêu cầu. Bản đồ cá nhân 34 tỉnh thành vẫn có giao diện mới.
- 18 màn hình qua 10 độ rộng, gallery 43 ảnh. Các bộ kiểm thử và số liệu Lighthouse được ghi trong [báo cáo](TRAVEL-TRIP-2027-REPORT.md).
- Bản cục bộ dùng bản sao danh mục, cách ly tài khoản. Chưa deploy hoặc push. Cần xử lý mật khẩu dạng rõ của hệ thống cũ trước khi đưa cho người dùng thật.
