# Travel Trip · Bàn giao kiểm thử ngày 02/12/2026

## Lỗi và kết quả

| Lỗi | Nguyên nhân | Cách sửa | Test xác minh | Kết quả |
|---|---|---|---|---|
| Bài và báo cáo mẫu xuất hiện trên web | Seed cũ và bộ HTTP ghi vào máy chủ được cấu hình sẵn | Bỏ nguồn sinh bài mẫu, nhận diện bản ghi theo nội dung gốc, cô lập DB cho từng lần chạy test | Xem trước trên bản sao, giữ bài gần giống, chạy migration và seed hai lần | 8 bài, 7 báo cáo được ẩn trên DB dự án. Lần xem trước tiếp theo trả 0/0 |
| Đường dẫn trực tiếp còn trả 200 sau khi tác giả đóng tài khoản | Truy vấn theo ID và bảng tin dùng điều kiện hiển thị khác nhau. Dữ liệu cũ chỉ có cờ hoạt động | Ghi dấu xoá riêng và dùng chung điều kiện xuất bản cho danh sách và chi tiết. Giữ lịch sử kiểm duyệt | Khoá, đóng tài khoản, truy cập trực tiếp, tìm kiếm và tương tác qua API | Bài của tài khoản bị khoá còn hiển thị. Bài của tài khoản đã xoá bị ẩn |
| Trả lời thành bình luận ngang hàng, API cảm xúc trả 404 | DB thiếu quan hệ cha và bản ghi cảm xúc theo người dùng | Lưu nhánh, kiểm tra bài cha, giới hạn một cảm xúc mỗi người trên mỗi bình luận, chống gửi trùng | Hai phiên độc lập, thao tác đồng thời, đổi/gỡ và tải lại | Nội dung còn đúng nhánh, số đếm và trạng thái theo tài khoản đúng |
| Admin thiếu ngữ cảnh và kết quả xử lý báo cáo | Danh sách, màn hình xem bài và thao tác xét duyệt rời nhau | Mở bài gốc cùng báo cáo, lưu người xử lý, lý do và thời gian. Ghi quyết định và thông báo trong cùng giao dịch | Hai admin cạnh tranh, nhiều báo cáo trên một bài, hai nhánh duyệt/xoá qua Chrome | Duyệt giữ bài. Xoá gỡ bài ở API công khai, đóng báo cáo còn mở và gửi kết quả đúng người |
| Người dùng không nhận được cập nhật, API chuông trả 404 | Thiếu hộp thư riêng cho mỗi tài khoản | Lưu sự kiện và trạng thái đọc ở SQLite, liên kết tới bình luận, bài hoặc kết quả xử lý | A/B/admin, đọc từng mục và tất cả, tải lại, kiểm tra quyền, đổi tài khoản | Chuông đồng bộ sau tải lại, tác giả không nhận danh tính người báo cáo |
| Xin lời khuyên sau đề xuất lại tạo lịch, thẻ dự báo lấn câu trả lời | Cờ chờ tạo lịch của lượt trước chi phối công cụ, nhánh dự báo ghi đè văn bản và giao diện giữ đề xuất cũ | Xét yêu cầu mới trước, lấy dự báo theo nơi/ngày, gắn thẻ với từng lượt, tách ngữ cảnh theo người/phiên/chuyến và yêu cầu xác nhận khi sửa | A–G với provider kiểm soát, A–D với provider thật, áp dụng/bỏ qua trên SQLite thật | A trả lời cách quyết định. C chọn một nơi và giải thích cả hai. D giữ tổng ngân sách, số người và điểm xuất phát |
| Bảng tin lỗi lại báo trống, biểu mẫu đánh giá bị lỗi | Client nuốt lỗi tải. Trang đánh giá gọi sai hàm xác thực và truy vấn sai cột địa điểm | Tách lỗi và trạng thái trống, bổ sung thử lại, sửa client và truy vấn | Giả lập 503 rồi tải lại, gửi và đọc đánh giá qua giao diện | Đạt trên Chrome |

## Phạm vi theo vai trò

| Vai trò | Trang và luồng | Mức xác minh |
|---|---|---|
| Khách | Trang chủ, khám phá, chi tiết điểm đến, điểm nổi bật, tin tức, thời tiết, đăng ký và đăng nhập. Bản đồ chia sẻ cho phép truy cập bằng mã | Đối chiếu route/guard, kiểm thử xác thực và chia sẻ. E2E đăng ký hai tài khoản, đăng xuất và đăng nhập lại |
| Người dùng | Cộng đồng, thảo luận, cảm xúc, báo cáo, chuông, hồ sơ, kế hoạch, chuyến đi và chi tiết, bản đồ, đánh giá và chat | HTTP kiểm tra quyền sở hữu, lưu và đọc SQLite. Chrome thao tác tìm điểm đến, gửi đánh giá, xử lý tương tác, thử lại và xác nhận/bỏ qua sửa lịch. Trang chủ, tin, điểm nổi bật, hồ sơ, bản đồ, danh sách chuyến và trang thời tiết có kiểm tra mở trang |
| Admin | Cổng đăng nhập admin, dashboard, danh sách báo cáo và trình đọc bài, chuông | Chrome mở thẳng dashboard khi chưa đăng nhập, đăng nhập đúng cổng và thực hiện riêng hai quyết định. HTTP kiểm tra chặn quyền và tranh chấp giữa hai admin |

Trang tĩnh do Express phục vụ. Dùng `npm start` hoặc `npm run dev` để mở cả web và API. `node database/seed.js` nạp danh mục. Các ca ghi dữ liệu chạy trên SQLite tạm.

Trên máy chủ production cục bộ, Chrome cũng mở trực tiếp 14 URL bằng phiên khách mới. Cả 6 trang công khai giữ đúng URL, 7 trang hạn chế chuyển về đăng nhập người dùng và dashboard chuyển về đăng nhập admin.

## Lệnh và bằng chứng

| Lệnh | Kết quả |
|---|---|
| `npm test` | Xác thực 19/19, quyền sở hữu 17/17, tích hợp 21/21. Tổng 57, lỗi 0, bỏ qua 0 |
| `npm run test:travel` | 78 đạt, 0 lỗi, 0 bỏ qua |
| `npm run test:community` | 4 đạt, 0 lỗi, 0 bỏ qua |
| `npm run test:e2e` | 9 đạt, 0 lỗi, 0 bỏ qua. Chrome desktop 1366 px, mobile cảm ứng giả lập 390 px, sáng và tối |
| `node tests/assistant-live-smoke.js` | 6 lượt qua HTTP cho A–D trên tài khoản tạm. Lượt cuối Gemini và Open-Meteo trả 200, mã thoát 0 |
| Production và kiểm tra tĩnh | `NODE_ENV=production` với `node server.js`, health báo SQLite connected, bảng tin trả 200 và 0 bài. 118 tệp JS và 18 script nội tuyến qua kiểm tra cú pháp. `git diff --check` đạt. Dự án không khai báo lệnh lint, typecheck hoặc build |

Mốc trước sửa: bộ travel đạt 71/71. Bộ xác thực cũ lỗi 5 assertion. Riêng script luồng tích hợp từng gặp ngoại lệ nhưng trả mã thoát thành công. Đã sửa runner để ngoại lệ và tiến trình con thất bại làm bộ test thất bại.

Chrome ghi nhận 0 ngoại lệ JavaScript chưa xử lý. Lượt cuối ghi nhận 404 khi mở bài đã xoá, 503 do test giả lập, mất mạng có chủ đích, một số request bị huỷ khi đổi trang và 6 request ảnh Unsplash bị Chrome chặn (ERR_BLOCKED_BY_ORB). Chưa xác minh được toàn bộ ảnh bên ngoài. Kiểm thử mobile dùng trình duyệt giả lập, chưa chạy trên điện thoại vật lý. Các ca chat thời tiết ổn định dùng provider mô phỏng cho mưa nhẹ, mưa kéo dài, ngoài phạm vi và timeout. Smoke thật từng gặp 429 từ Open-Meteo và trả tư vấn có điều kiện. Lượt cuối lấy được dự báo thật.

[Admin xem xét bài](qa-community/admin-delete.png) · [Nhánh thảo luận mobile](qa-community/mobile-discussion.png) · [Chuông mobile](qa-community/mobile-inbox.png) · [Chat desktop sáng](qa-community/chat-1366-light.png) · [Chat mobile tối](qa-community/chat-390-dark.png)

## Đối chiếu hội thoại

Sau một đề xuất đổi sáng ngày 2, người dùng hỏi **“Hà Nội chuẩn bị mưa rồi thì nên đổi du lịch chỗ khác k?”**

**Trước sửa**, khi tái hiện với provider kiểm soát, trợ lý trả “Mình đã tạo bản nháp 2 ngày ở Hà Nội cho 2 người. Bạn có thể xem và chỉnh lịch trước khi lưu.” Công cụ được gọi là `generate`.

**Sau sửa**, qua Gemini và Open-Meteo thật, trợ lý trả “Nếu chỉ mưa nhẹ và giờ đi linh hoạt, bạn có thể giữ chuyến đi Hà Nội, dành lúc mưa để ghé bảo tàng hoặc quán cà phê. Nếu hoạt động ngoài trời là mục tiêu chính và dự báo sát ngày cho thấy mưa kéo dài, hãy đổi buổi hoặc đổi ngày trước khi chọn điểm khác. Bạn định đi ngày nào?”

API trả `intent=advice`, `weather=ok`, không có bản nháp. Cả hai nhà cung cấp trả HTTP 200. Số chuyến lưu của tài khoản kiểm thử là 0 trước và sau. Ca hồi quy với bản nháp sẵn có kiểm tra chỉ gọi dự báo và nội dung bản nháp giữ nguyên.

## Dữ liệu và mã nguồn

DB dự án đã được sao lưu vào `storage/backups/travelmate_backup_2026-12-01T17-44-36-664Z.db`. Migration ẩn bài ID 9–16 và báo cáo ID 1–7. Danh tính tài khoản fixture, nội dung, loại bài, điểm đến và dấu vết của bộ test cũ khớp nhau. Không xoá vật lý các bản ghi này. Sau migration còn 4 tài khoản, 12 chuyến, kiểm tra toàn vẹn SQLite trả `ok` và không có lỗi khoá ngoại. Với tài khoản cũ chỉ có cờ vô hiệu hoá, không đủ bằng chứng để quy thành tự xoá. Giữ nguyên phân loại cho các trường hợp này.

Trên DB khác, dừng máy chủ trước khi xem trước vì máy chủ tự nâng schema khi khởi động.

```powershell
node database/migrate-community.js
npm run db:backup
npm run db:migrate
node database/migrate-community.js
```

| Phần | File chính |
|---|---|
| Dữ liệu và nghiệp vụ | `database/migrate-community.js`, `database/db.js`, `database/seed.js`, `backend/services/community.service.js` |
| API và quyền | `api/routes/community.db.js`, `api/routes/admin.db.js`, `api/routes/auth.db.js`, `api/routes/notifications.db.js` |
| Giao diện | `public/community.html`, `public/js/pages/community.js`, `public/js/pages/admin.js`, `public/js/app.js`, `public/js/api.js` |
| Chat, dự báo và xác nhận | `backend/services/travel-assistant.service.js`, `api/services/travel-weather.js`, `public/js/travel-assistant.js`, `public/js/pages/planner.js` |
| Kiểm thử tái lập | `tests/isolated-server.js`, `tests/community-http.test.js`, `tests/community-browser.test.js`, `tests/assistant-decisions.test.js`, `tests/assistant-live-smoke.js` |
