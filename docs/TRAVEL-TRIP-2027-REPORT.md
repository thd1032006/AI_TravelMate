# Travel Trip 2027 · Báo cáo bàn giao

**22/12/2026 · Nhánh `codex/travel-trip-2027-redesign` · Chạy cục bộ**

[Mở website cục bộ](http://127.0.0.1:3277/) · [Gallery nội bộ](../reports/travel-trip-2027/gallery.html) · [Ảnh bản đồ lịch trình](../reports/travel-trip-2027/screenshots/planner-map-mobile.jpg)

## 1. Phạm vi và kết quả

**Cập nhật theo yêu cầu giao diện sáng.** Cả 18 màn hình dùng một bảng màu cố định, kể cả khi thiết bị đặt giao diện tối hoặc trình duyệt từng lưu tùy chọn tối. Đã gỡ nút mặt trăng, trình chuyển màu, mục đổi màu trong hồ sơ và CSS tối dùng chung. Vẫn giữ giảm chuyển động, màu xanh rừng ở thanh điều hướng, lớp phủ ảnh và thông tin ngày đêm của thời tiết. Thiết kế mới dùng giấy ngà #faf8f1, nền trắng, chữ #112f25, xanh #126143 và cam đậm #af4204. Hộp hỗ trợ tách danh sách liên hệ khỏi biểu mẫu và thêm nút đóng.

[Hộp hỗ trợ trên điện thoại](../reports/travel-trip-2027/support-mobile.jpg) · [Biểu mẫu gọi lại](../reports/travel-trip-2027/screenshots/support-form-390.png) · [Kiểm tra tương phản](../reports/travel-trip-2027/contrast.json)

Đã cập nhật 18 màn hình, hệ thống giao diện dùng chung, hồ sơ và API hỗ trợ. Tiếp tục dùng HTML nhiều trang, Express và libSQL. Cơ sở dữ liệu kiểm thử được tách riêng. Chưa đưa lên Render hay đẩy lên remote. **Còn rủi ro mật khẩu của hệ thống cũ ở mục 12 cần xử lý trước khi dùng với tài khoản thật.**

Theo yêu cầu mới nhất, đã hoàn tác phần thay thế trong bản đồ sau khi lập lịch. `public/js/planner-map.js` và `public/css/07-pages/planner-map.css` không có diff với HEAD. Khối HTML `aside.planner-map-panel` cũng trùng bản gốc. Giữ Leaflet, các điểm đánh số, các chặng, phương tiện, bộ lọc theo ngày và cách tính tuyến sẵn có. Giao diện xung quanh lịch trình đã đổi. Bản đồ cá nhân 34 tỉnh thành là màn hình độc lập.

## 2. Danh sách màn hình

| STT | Màn hình | Phần đã cải tiến |
|---|---|---|
| 01 | Trang chủ | Bảy cảnh Việt Nam, điều khiển phát, liên kết địa danh, gửi ý tưởng sang kế hoạch và hỏi trợ lý |
| 02 | Khám phá | Tìm không dấu theo địa danh cũ, bộ lọc vùng và trải nghiệm, sắp xếp, yêu thích, gợi ý từ cộng đồng |
| 03 | Điểm đến nổi bật | Bộ ảnh dẫn vào cẩm nang đang hoạt động tại `/hot-destinations`. Giữ chuyển hướng cũ của đường dẫn có đuôi .html |
| 04 | Chi tiết điểm đến | Ảnh bìa, mục lục, điểm tham quan, vùng lân cận và thao tác lên kế hoạch |
| 05 | Bản đồ cá nhân | GeoJSON 34 tỉnh thành, Hoàng Sa và Trường Sa, trạng thái đã đến hoặc muốn đến, bộ lọc, toàn màn hình và xuất ảnh |
| 06 | Lập kế hoạch | Nhận ghi chú tự nhiên, điền những gì xác định được, điều chỉnh điểm, ngày, nhóm, chi phí, chủ đề và phương tiện |
| 07 | Chuyến đi của tôi | Danh sách theo trạng thái, tìm kiếm và thao tác trên hành trình |
| 08 | Chi tiết lịch trình | `/trip-detail.html?id=…` mở lại trình lập lịch có xác thực, giữ trình tự hoạt động và bản đồ gốc |
| 09 | Cộng đồng | Bảng tin, hồ sơ tác giả, tìm kiếm, đăng bài, bình luận, lưu và kiểm duyệt |
| 10 | Tin tức | Bài chính, tin mới, tìm kiếm, lọc và đọc nội dung có sẵn |
| 11 | Thời tiết | Điểm đến, ngày bắt đầu, dự báo theo giờ và ngày, nguồn và thời điểm cập nhật |
| 12 | Đánh giá | Xếp hạng, ảnh, địa điểm, thời gian và gửi duyệt. Tháng đi được ghi trong nội dung để tương thích API |
| 13 | Đăng nhập | Bố cục ảnh và biểu mẫu, nhập bằng bàn phím, hiện mật khẩu, khôi phục và quay lại trang đang dùng |
| 14 | Đăng ký | Thông tin tài khoản, kiểm tra đầu vào và OTP theo cấu hình |
| 15 | Hồ sơ | Ảnh đại diện, ảnh bìa, thông tin cá nhân, sở thích, quyền riêng tư, bảo mật, giao diện. Thêm trang xem công khai `traveler.html` |
| 16 | Đăng nhập quản trị | Màn hình riêng, dùng cơ chế xác thực quản trị hiện có |
| 17 | Quản trị | Tổng quan, mức độ đầy đủ của dữ liệu, danh sách và thao tác theo quyền. Giữ đường dẫn `admin.html` |
| 18 | 404 | Cảnh nền nhẹ và lối trở về trang chủ |

## 3. Trải nghiệm dùng chung

- Tông xanh rừng, giấy ngà, cam, logo la bàn SVG. Dùng phông Manrope và Lora nghiêng có bộ ký tự tiếng Việt lưu trên máy chủ. Thanh điều hướng có tìm kiếm, menu điện thoại, tài khoản, thông báo và tùy chọn giao diện. Nút hỗ trợ trên điện thoại nằm trong menu để tránh che nội dung.
- Bản nháp lập kế hoạch theo thẻ trình duyệt được đọc sau đăng nhập. Người dùng kiểm tra lại trước khi gọi AI. Câu hỏi cho trợ lý trên trang chủ được phục hồi để người dùng tự gửi, có thời hạn mười phút và không đưa nội dung vào URL.
- Trang chủ chỉ xin mã và tên tỉnh. Khám phá lấy các trường dùng trên thẻ, tải nội dung chi tiết khi cần. API mặc định vẫn trả dữ liệu đầy đủ. Đã bỏ tải thư viện và tập demo không sử dụng ở Khám phá. Máy chủ ở chế độ production ghép CSS chung theo thứ tự khai báo và nén gzip. Cần khởi động lại khi thay CSS chung ở chế độ này.

## 4. Dữ liệu và migration

`database/db.js` gọi `schema.sql` và `database/migrate-profile-2027.js` lúc khởi động. Migration đọc danh sách cột trước khi bổ sung các trường còn thiếu. Đã chạy hai lần trên CSDL kiểm thử có tài khoản cũ.

- Bảng `users` bổ sung `display_name`, `phone`, `birth_date`, `gender`, `city`, `address`, `favorite_destinations`, `cover_image`, `cover_position` và `profile_public`. Vị trí mặc định là 50, hồ sơ mặc định riêng tư. Tận dụng `name`, `avatar`, `bio`, `interests` và `travel_style` hiện có.
- Bảng `profile_images` lưu WebP dạng BLOB, khóa chính theo người dùng và loại ảnh. Tên tệp duy nhất, khóa ngoại xóa theo chủ tài khoản. Ghi ảnh và sửa liên kết trong cùng giao dịch. Thay hoặc xóa ảnh không lưu lịch sử phiên bản.
- Đường dẫn dưới `/api/v1/auth` và alias `/api/auth` gồm `GET, PUT /profile`, `PUT, DELETE /profile/avatar`, `PUT, DELETE /profile/cover`, `GET /profiles/:id` và `GET /photos/:filename`. Không áp dụng migration lên CSDL sản xuất.

## 5. Thư viện và tài nguyên

Node.js, Express, @libsql/client, Sharp, Leaflet, Font Awesome, Three.js, GSAP và ScrollTrigger. Playwright dùng Chromium. Lighthouse và esbuild được cài riêng trong thư mục công cụ cục bộ. Giữ thay đổi có sẵn của người dùng ở package.json và package-lock.json. Các tệp trình duyệt đã tạo nằm ở `public/vendor/scene`. Có thể tạo lại bằng `node scripts/build-travel-motion.js`, `node scripts/build-travel-thumbs.js` và đồng bộ thanh đầu trang bằng `node scripts/sync-travel-header.js`.

Các cảnh Hà Giang, Sa Pa, Ninh Bình, Hạ Long, Đà Lạt, Phú Quốc và đường đi là minh họa AI. Hội An sử dụng ảnh sẵn có. Ảnh minh họa không xác minh vị trí thực tế. Dữ liệu bản đồ, danh mục, bài đăng và ảnh người dùng tách biệt với những minh họa này.

## 6. Chuyển động và 3D

Ảnh HTML hiện ngay. Chuyển cảnh sau khi ảnh kế tiếp giải mã thành công. Có thể dừng, chuyển thủ công hoặc giảm chuyển động. Trên màn hình rộng có con trỏ chính xác, khi di chuyển chuột ở cảnh đầu, Three.js có thể vẽ 264 ngọn cỏ trên ba lớp chiều sâu. Shader tạo chuyển động gió, camera phản ứng với con trỏ. Giới hạn tỉ lệ điểm ảnh ở 1,35. GSAP và ScrollTrigger áp dụng chuyển động cho các phần khi cuộn xuống.

Không khởi tạo cảnh 3D khi thiết bị được nhận diện yếu, có tín hiệu tiết kiệm dữ liệu hoặc giảm chuyển động. Khi thiếu WebGL2, ảnh và biểu mẫu vẫn sử dụng được. Tạm dừng khi trang bị ẩn hay cảnh ra khỏi khung nhìn. Giải phóng tài nguyên khi rời trang hoặc mất ngữ cảnh WebGL.

## 7. Ảnh và thông tin cá nhân

- Chủ tài khoản có thể chọn, kéo thả, xem trước, phóng tối đa 5 lần, căn vùng cắt, lưu, đổi và gỡ ảnh. Máy chủ xác minh JPEG, PNG hoặc WebP, giới hạn 5 MiB, 32 triệu điểm ảnh và 10.000 px mỗi chiều. Sharp xử lý hướng EXIF, cắt, loại metadata và tạo WebP 512 × 512 cho avatar, 1920 × 640 cho bìa.
- Email đăng nhập chỉ đọc. Thông tin liên hệ riêng tư không được trả qua API công khai. Hồ sơ công khai chỉ trả mã, tên hiển thị, avatar, bìa, vị trí bìa, giới thiệu, phong cách và sở thích. Trạng thái riêng tư trả 404 cho người xem khác.
- Tên và ảnh đại diện vẫn có thể xuất hiện trên nội dung đã đăng. Bìa chỉ dành cho chủ sở hữu hoặc người xem hồ sơ đã bật công khai. Khi đổi tài khoản ở thẻ khác, biểu mẫu cũ có kiểm tra chủ sở hữu để tránh ghi nhầm. Dữ liệu ảnh không lưu trong localStorage.

## 8. Kiểm thử tự động

| Bộ kiểm thử | Kết quả | Nội dung |
|---|---:|---|
| `npm test` | 64/64 | 19 xác thực và bảo mật, 17 sở hữu tài nguyên, 28 luồng ứng dụng |
| `npm run test:travel` | 91/91 | Dữ liệu, trợ lý, tạo lịch, mô hình, phiên, giao diện và bản đồ |
| `npm run test:community` | 6/6 | API cộng đồng và kiểm duyệt |
| `npm run test:e2e` | 9/9 | Chromium, nhiều tài khoản, quản trị, giao diện sáng khi hệ điều hành đổi màu, lỗi API và hết phiên |
| `explore-province-details-2026.test.js` | 2/2 | Dữ liệu 34 tỉnh và luồng tìm kiếm, chi tiết, nhóm chủ đề |
| Năm tệp kiểm thử 2027 | 13/13 | Trang chủ, hành trình, nội dung, hồ sơ trên trình duyệt, API và migration |

Trong đợt cập nhật màu, các bộ Travel (91), cộng đồng trên trình duyệt (9), OTP (7) và 5 tệp Playwright về giao diện (10) đạt **117/117**. Đã kiểm tra yêu cầu gọi lại ở 320, 345, 390, 768, 1024 và 1440 px, chỉ gửi dữ liệu vào máy chủ kiểm thử cô lập. Khi đặt TT_CONTRAST=1, trình chụp ảnh có thể dùng @axe-core/playwright cài trong thư mục công cụ. Quy tắc color-contrast không ghi nhận vi phạm tự động trên 18 màn hình ở 1440 px và hai trạng thái hộp hỗ trợ ở 390 px. Công cụ không đánh giá được hết chữ trên ảnh. Một số yêu cầu ảnh ngoài và ô bản đồ bị hủy hoặc không tải được khi thay kích thước.

Đợt bàn giao ban đầu có **185 ca đạt** khi cộng các bộ trên, không cộng lại các lần chạy lặp. `git diff --check` sạch. Đã cập nhật bốn tệp kiểm thử cũ để kiểm tra logo SVG, màu và độ tương phản mới, các liên kết chân trang và cách gộp tám loại hình vào sáu phong cách đang dùng. Kiểm tra cũ đòi tám nút riêng xung đột với `planner-frontend.test.js`, vốn yêu cầu bỏ khối rời. Kiểm tra thay thế đối chiếu đủ tám mã và bật, tắt lựa chọn thật.

Chạy từ thư mục dự án sau khi đã cài phụ thuộc và Chromium. Nên chạy riêng bộ kiểm thử dữ liệu tỉnh vì bộ này kiểm tra danh sách bài viết rỗng ban đầu.

```powershell
npm test
npm run test:travel
npm run test:community
npm run test:e2e
node --expose-gc tests/isolated-server.js --test tests/explore-province-details-2026.test.js
node --expose-gc tests/isolated-server.js --test --test-concurrency=2 tests/profile-2027-browser.test.js tests/profile-2027.test.js tests/editorial-2027.test.js tests/journeys-2027.test.js tests/home-2027.test.js
```

## 9. Trình duyệt và luồng sử dụng

[Biên bản 18 trang](../reports/travel-trip-2027/audit.json) · [Kiểm tra bổ sung](../reports/travel-trip-2027/subset.json)

- Chromium chạy 18 trang ở 320, 360, 375, 390, 430, 768, 1024, 1366, 1440 và 1920 px. Trong 180 lượt kiểm tra theo độ rộng, không phát hiện tràn ngang quá 1 px, ảnh đang hiển thị bị hỏng, lỗi JavaScript, lỗi phản hồi HTTP nội bộ hay thiếu phông được kiểm tra.
- Đăng ký, đăng nhập, đăng xuất, đổi mật khẩu, nhập ý tưởng khi chưa đăng nhập, mở lại yêu cầu, lọc và tìm kiếm, lưu và mở lại hành trình. Trên điện thoại đã chuyển qua lại giữa hoạt động và bản đồ. Đã quan sát bốn điểm dừng của hai ngày ở Ninh Bình và đường nối theo ngày.
- Kiểm tra bài viết, đánh giá kèm ảnh, bình luận, kiểm duyệt, thông báo, danh sách trống, thử lại khi lỗi và phiên hết hạn. Kiểm tra avatar ở nội dung được duyệt, ảnh bìa riêng tư, cắt và thay ảnh, tệp hỏng, sai định dạng, quá dung lượng, đổi chủ phiên, dữ liệu khi đăng nhập lại và xem từ tài khoản khác.
- Đã kiểm tra giao diện sáng khi hệ điều hành dùng màu sáng hoặc tối, cùng tùy chọn giảm chuyển động. Đã chạy Chromium với WebGL2 qua SwiftShader, tắt chuyển động và kiểm tra thêm khi WebGL2 không khả dụng. Chưa đo tốc độ khung hình trên điện thoại thật hay chạy Safari và Firefox.
- Các luồng dùng ứng dụng và API cục bộ, tài khoản thử nghiệm, dữ liệu danh mục trong kho. Bộ chạy cô lập mô phỏng phản hồi AI và thời tiết, gửi thư vào bộ nhớ. Không suy ra chất lượng AI trực tuyến hoặc khả năng chuyển phát email từ các kết quả này.

## 10. Hiệu năng trước đợt đổi màu

Lighthouse 13.9.1, Chromium headless cục bộ, cấu hình desktop hoặc mobile, tắt GPU ở lượt đo cuối để tránh lỗi kết xuất khung hình màu xanh của trình duyệt headless. Vì vậy phép đo này không đánh giá chi phí 3D khi tương tác. Đã kiểm tra WebGL riêng. Các số sau là ảnh chụp một lần đo trên mỗi cấu hình sau tối ưu, có thể dao động. Phần khôi phục nháp tư vấn sau đăng nhập được thêm sau lượt đo.

| Trang | Hiệu năng | Truy cập | Thực hành tốt | SEO | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Trang chủ desktop](../reports/travel-trip-2027/lh-index-desktop.json) | 100 | 100 | 100 | 100 | 0,33 s | 0,0003 | 0 ms |
| [Trang chủ mobile](../reports/travel-trip-2027/lh-index.json) | 99 | 100 | 100 | 100 | 1,35 s | 0,0003 | 136 ms |
| [Khám phá desktop](../reports/travel-trip-2027/lh-explore-desktop.json) | 98 | 100 | 100 | 100 | 1,09 s | 0,0425 | 0 ms |
| [Khám phá mobile](../reports/travel-trip-2027/lh-explore.json) | 97 | 100 | 100 | 100 | 2,33 s | 0,0009 | 117 ms |

Trang chủ mobile tải khoảng 1,07 MB, Khám phá mobile khoảng 1,34 MB. Trước tối ưu, riêng yêu cầu danh sách điểm đến trả gần 3,8 MB. Chưa có INP thực địa. TBT là số đo trong phòng thử nghiệm. Không ngoại suy điểm Lighthouse cho 16 màn hình còn lại.

```powershell
npm install --prefix reports/travel-trip-2027/build --no-audit --no-fund --ignore-scripts lighthouse@13.9.1 esbuild
node --expose-gc tests/isolated-server.js tests/travel-2027-performance.cjs index-desktop index explore explore-desktop
```

## 11. Ảnh và gallery

[Gallery nội bộ](../reports/travel-trip-2027/gallery.html) · [Tổng hợp desktop](../reports/travel-trip-2027/desktop.jpg) · [Tổng hợp mobile](../reports/travel-trip-2027/mobile.jpg) · [Thư mục ảnh](../reports/travel-trip-2027/screenshots/) · [Sáu ảnh trước nâng cấp](../reports/travel-trip-2027/baseline/)

Gallery có 18 ảnh 1440 × 900, 18 ảnh 390 × 844, sáu ảnh bổ sung về hồ sơ, hai ảnh hỗ trợ và một ảnh riêng của bản đồ lịch trình. Đã mở đủ ba nhóm và giải mã 45 ảnh bằng Chromium. Chỉ dùng tài khoản kiểm thử. Gallery đọc ảnh bằng đường dẫn tương đối và không được phục vụ trong thư mục public. Thư mục reports được Git bỏ qua. Khi chuyển máy, chỉ mang theo gallery.html, screenshots, hai ảnh tổng hợp và các bản tóm tắt JSON cần thiết. Không chia sẻ thư mục build hoặc CSDL xem thử.

```powershell
$env:TRAVEL_PROFILE_SCREENSHOTS='1'
node --expose-gc tests/isolated-server.js --test tests/profile-2027-browser.test.js
node --expose-gc tests/isolated-server.js --test tests/light-support-2027.test.js
node --expose-gc tests/isolated-server.js tests/travel-2027-gallery.cjs
node scripts/travel-2027-gallery.js
```

## 12. Rủi ro và giới hạn

1. **Chặn triển khai với người dùng thật.** Mã xác thực sẵn có vẫn ghi mật khẩu dạng rõ của người dùng thường ở `users.plain_password` và API quản trị có thể trả giá trị đó. Xem `backend/services/auth.service.js`, `api/routes/admin.db.js` và `public/js/pages/admin.js`. Để giữ quyền và chức năng quản trị theo yêu cầu, đợt giao diện này chưa loại bỏ cơ chế đó. Khuyến nghị tách đợt xử lý bảo mật, dừng ghi và trả mật khẩu, thay thao tác xem bằng đặt lại, xử lý dữ liệu cũ kể cả bản sao lưu, đánh giá việc buộc đổi mật khẩu và thu hồi phiên. API hồ sơ mới không trả trường này.
2. Dịch vụ bản đồ bên ngoài đôi lúc ghi nhận yêu cầu thất bại hoặc bị hủy tới `routing.openstreetmap.de` và `tile.openstreetmap.org`. Lần chụp lại màn hình lịch trình đã tải được nền, điểm và đường đi. Chưa thay cơ chế chuyển tuyến của bản đồ.
3. Chưa kiểm tra Turso từ xa, môi trường Render, AI trả phí hay thư OTP thật. Danh mục cục bộ có bốn tin đã xuất bản, một số chỉ có tóm tắt. Giữ nội dung có sẵn. Đã bỏ liên kết tên miền chưa xác minh và mạng xã hội trống. Điện thoại, Zalo và email lấy từ dự án, chưa kiểm tra khả năng nhận liên hệ thực tế.

## 13. Chạy cục bộ

Website ở [http://127.0.0.1:3277/](http://127.0.0.1:3277/) đã được chuyển sang dữ liệu cục bộ theo yêu cầu cấp lại tài khoản trước đó. Không dùng website này để gửi dữ liệu thử. Chỉ sử dụng bộ chạy cô lập cho các bước tự động. Không đưa cơ sở dữ liệu hoặc thư mục reports vào bản phát hành.

Dự án đã được kiểm tra với Node.js 26. Trên máy mới dùng `npm ci` theo lockfile, `npx playwright install chromium` khi cần chạy kiểm thử. Tạo bản xem thử mới bằng `node scripts/preview-travel-2027.js`. Mỗi lần chạy tạo một SQLite mới ở `reports/travel-trip-2027/preview-*`, chỉ nhập danh mục địa điểm, liên kết loại hình và tin công khai từ bản cục bộ. Không nhập người dùng, phiên, bài viết cá nhân, ảnh cá nhân hoặc lịch trình cũ. Server tự chọn cổng kế nếu cổng bận. Dữ liệu lưu trong tệp của từng lần chạy.

Để chạy ứng dụng thông thường, cấu hình biến môi trường riêng. Kiểm tra `TURSO_DATABASE_URL` trước vì nếu có giá trị sẽ ưu tiên CSDL từ xa. Đặt `TRAVEL_TRIP_DB_PATH` trỏ tới bản sao SQLite riêng nếu dùng cục bộ. Dùng `npm start` sau khi đã xác định đúng CSDL vì khởi động sẽ chạy migration.

## 14. Chuẩn bị triển khai Render

- Xử lý mục 12.1 trước. Rà soát diff, các tệp chưa theo dõi và hai tệp phụ thuộc đã thay đổi sẵn. Bao gồm các WebP, SVG, phông, giấy phép và bundle trình duyệt. Không đưa .env, dữ liệu cá nhân, ảnh kiểm thử hoặc báo cáo nội bộ vào dịch vụ công khai.
- Chuẩn bị bản sao lưu có thể khôi phục. Chạy thử migration trên bản sao. Dùng dịch vụ Node với lệnh dựng `npm ci` và khởi động `npm start`. Kiểm tra phiên bản Node và Sharp trên máy đích. Dùng PORT môi trường cấp, tránh giới hạn host vào loopback.
- Chọn một nguồn dữ liệu bền vững. Dùng Turso với `TURSO_DATABASE_URL` và `TURSO_AUTH_TOKEN`, hoặc trỏ `TRAVEL_TRIP_DB_PATH` tới SQLite trên ổ bền vững. Theo dõi dung lượng BLOB ảnh. Đặt `NODE_ENV=production`, `JWT_SECRET`, `OTP_SECRET` riêng và cấu hình thư, OTP, AI qua bí mật môi trường theo nhu cầu. Không chạy script preview hoặc bộ mô phỏng kiểm thử trên dịch vụ.
- Chạy staging, xác minh HTTPS, cookie, phiên, OTP, quyền quản trị, đọc ghi hồ sơ và ảnh qua lần khởi động lại, tìm kiếm, tạo lịch, lưu và mở bản đồ. Kiểm tra dung lượng, lỗi API và nhật ký đã lọc bí mật trước khi quyết định phát hành.

## 15. Khôi phục

Giữ ảnh chụp trạng thái mã nguồn trước khi phát hành, kể cả thay đổi chưa commit của người dùng. Giữ bản sao CSDL và phiên bản cấu hình tương ứng ở nơi có kiểm soát truy cập. Nếu cần quay lại, ngừng ghi, sao lưu phần phát sinh, chuyển dịch vụ về bản mã và lockfile đã kiểm chứng. Migration mới chỉ bổ sung cột và bảng. Trước khi chạy lại mã cũ phải kiểm tra nó vẫn bảo vệ dữ liệu, xử lý được URL ảnh mới và không làm mất hồ sơ. Nếu cần khôi phục CSDL, thử trên bản sao, đối chiếu dữ liệu phát sinh và kiểm tra quyền truy cập trước khi chuyển kết nối. Không xóa bảng ảnh hoặc ghi đè CSDL đang dùng để hoàn tác giao diện.
