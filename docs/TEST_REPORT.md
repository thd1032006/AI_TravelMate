# Báo Cáo Kiểm Thử Toàn Diện (Automated Test Report)

- **Dự án:** Travel Trip
- **Môi trường:** Node.js v18+, Express, better-sqlite3, Windows 11
- **Thời gian thực hiện:** Ngày 15 tháng 11 năm 2026
- **Kết quả tổng quát:** **56/56 PASS (100% ĐẠT) — 0 FAILED**

---

## 1. Tóm Tắt Kết Quả Kiểm Thử (Executive Summary)

Hệ thống đã trải qua quá trình kiểm thử tự động chuyên sâu, bao gồm ba tầng kiểm thử:
1. **Kiểm thử Bảo mật & Xác thực (Auth & Security Suite):** Kiểm chứng toàn bộ cơ chế quản lý phiên trên cơ sở dữ liệu, chặn các token demo cũ, bảo vệ các trang quản trị ở tầng HTTP, và ngăn chặn chèn quyền.
2. **Kiểm thử Quyền Sở Hữu & Cô Lập Dữ Liệu (Resource Ownership Suite):** Giả lập hai người dùng độc lập để kiểm chứng tính toàn vẹn và cô lập dữ liệu chuyến đi, chi phí và bản đồ du lịch cá nhân.
3. **Kiểm thử Luồng Tính Năng Đầu-Cuối (End-to-End Flows Suite):** Kiểm tra tính năng yêu thích điểm đến, bản đồ cá nhân & chia sẻ token công khai, mạng xã hội cộng đồng (bài viết, bình luận, báo cáo vi phạm), và gửi đánh giá thực tế cập nhật điểm trung bình của tỉnh thành.

```text
======================================================
📊 FINAL TEST RUN RESULTS SUMMARY:
======================================================
  ✅ Auth & Security Suite:       18/18 PASSED (100%)
  ✅ Resource Ownership Suite:    17/17 PASSED (100%)
  ✅ End-to-End Flows Suite:      21/21 PASSED (100%)
======================================================
🎉 ALL TEST SUITES COMPLETED SUCCESSFULLY WITH 0 FAILURES!
```

---

## 2. Lệnh Tái Hiện Kiểm Thử (Reproduction Commands)

Tất cả các kiểm thử đều có thể được chạy độc lập hoặc kết hợp thông qua các script npm tích hợp sẵn:

```bash
# 1. Chạy toàn bộ các test suites:
npm test

# 2. Chạy riêng Suite Bảo Mật & Xác Thực:
npm run test:auth

# 3. Chạy riêng Suite Quyền Sở Hữu & Cô Lập Tài Nguyên:
npm run test:ownership

# 4. Chạy riêng Suite Luồng Tính Năng E2E:
npm run test:integration
```

---

## 3. Ma Trận Chi Tiết Các Kịch Bản Đã Kiểm Thử

### Suite 1: Xác Thực & An Ninh Hệ Thống (`tests/auth.test.js` - 18 Tests)

| STT | Kịch bản kiểm thử | Kết quả | Mô tả & Khẳng định an ninh |
| :---: | :--- | :---: | :--- |
| 1 | Từ chối token demo cũ `"demo-token-xyz"` | **PASS** | Nhận mã 401 Unauthorized; không cho phép bypass xác thực. |
| 2 | Từ chối token demo cũ `"demo-token-reg"` | **PASS** | Nhận mã 401 Unauthorized. |
| 3 | Chặn đăng nhập tài khoản demo đã bị vô hiệu hóa | **PASS** | `demo@travelmate.vn` (`is_active = 0`) bị từ chối 401. |
| 4 | Mật khẩu sai không tạo phiên | **PASS** | Nhận mã 401, không ghi nhận phiên mới trong bảng `sessions`. |
| 5 | Ngăn chặn chèn quyền khi đăng ký (Role injection) | **PASS** | Client gửi `role = 'admin'` nhưng máy chủ luôn ép kiểu `role = 'user'`. |
| 6 | Khách vãng lai gọi Admin API | **PASS** | Nhận mã 401 Unauthorized. |
| 7 | Người dùng thông thường gọi Admin API | **PASS** | Nhận mã 403 Forbidden. |
| 8 | Quản trị viên đăng nhập thành công | **PASS** | Nhận token phiên máy chủ hợp lệ và vai trò `role = 'admin'`. |
| 9 | Quản trị viên truy cập Admin API thành công | **PASS** | Nhận mã 200 OK với các chỉ số thống kê thực tế từ SQLite. |
| 10 | Bảo vệ file HTML Admin ở tầng máy chủ | **PASS** | Khách truy cập `/admin-dashboard.html` bị chuyển hướng 302 về `/admin-login.html`. |
| 11 | Endpoint Đăng xuất trả về thành công | **PASS** | Đăng xuất cập nhật `revoked_at` trên bảng `sessions`. |
| 12 | Token bị thu hồi không thể tái sử dụng | **PASS** | Yêu cầu tiếp theo dùng token cũ bị từ chối 401 Unauthorized. |
| 13 | Admin khóa tài khoản mục tiêu | **PASS** | Admin cập nhật `is_active = 0` thành công. |
| 14 | Tài khoản bị khóa mất quyền truy cập tức thì | **PASS** | Token đang hoạt động bị từ chối 401/403 ngay lập tức. |
| 15 | Đổi mật khẩu với mật khẩu hiện tại sai bị từ chối | **PASS** | Nhận mã 400 Bad Request. |
| 16 | Đổi mật khẩu thành công với mật khẩu đúng | **PASS** | Cập nhật mật khẩu mới qua bcrypt thành công. |
| 17 | Toàn bộ phiên cũ bị thu hồi khi đổi mật khẩu | **PASS** | Phiên đang dùng trước khi đổi mật khẩu bị từ chối 401. |
| 18 | Phiên mới cấp sau khi đổi mật khẩu hoạt động | **PASS** | Truy vấn xác thực `/api/v1/auth/me` thành công với phiên mới. |

---

### Suite 2: Quyền Sở Hữu & Cô Lập Tài Nguyên (`tests/ownership.test.js` - 17 Tests)

| STT | Kịch bản kiểm thử | Kết quả | Mô tả & Khẳng định an ninh |
| :---: | :--- | :---: | :--- |
| 1 | Khởi tạo Người dùng Alpha (Chủ sở hữu) | **PASS** | Đăng ký và cấp phiên làm việc riêng biệt. |
| 2 | Khởi tạo Người dùng Beta (Kẻ tấn công / Bên thứ 3) | **PASS** | Đăng ký và cấp phiên làm việc riêng biệt. |
| 3 | Người dùng A tạo chuyến đi riêng tư | **PASS** | Tạo chuyến đi với `is_public = 0`. |
| 4 | Người dùng A thêm chi phí riêng tư vào chuyến đi | **PASS** | Thêm khoản chi phí liên kết `trip_id`. |
| 5 | Người dùng B không thể đọc chuyến đi của A | **PASS** | Trả về mã 404 Not Found (ngăn dò quét ID). |
| 6 | Người dùng B không thể đọc chi phí chuyến đi của A | **PASS** | Trả về mã 404 Not Found. |
| 7 | Người dùng B không thể chèn chi phí vào chuyến của A | **PASS** | Trả về mã 404 Not Found. |
| 8 | Người dùng B không thể xóa chi phí của A | **PASS** | Trả về mã 404 Not Found. |
| 9 | Người dùng B không thể xóa chuyến đi của A | **PASS** | Trả về mã 404 Not Found. |
| 10 | Người dùng A lưu bản đồ du lịch cá nhân | **PASS** | Đánh dấu tỉnh thành trong `user_travel_map`. |
| 11 | Bản đồ của B hoàn toàn độc lập với A | **PASS** | B truy vấn bản đồ không nhìn thấy tỉnh thành A đã đánh dấu. |
| 12 | Người dùng B không thể hủy đánh dấu tỉnh của A | **PASS** | B gửi yêu cầu xóa tỉnh của A nhưng bản đồ A không đổi. |
| 13 | Dữ liệu bản đồ của A vẫn nguyên vẹn sau tấn công | **PASS** | Tỉnh thành của A vẫn hiển thị đúng trạng thái. |
| 14 | Người dùng A tạo liên kết chia sẻ công khai | **PASS** | Cấp mã token chia sẻ 32 ký tự an toàn ngẫu nhiên. |
| 15 | Bản đồ chia sẻ ẩn ghi chú riêng tư khi thiết lập tắt | **PASS** | Khách truy cập không xem được ghi chú cá nhân của A. |
| 16 | Người dùng A thu hồi liên kết chia sẻ | **PASS** | Xóa bản ghi chia sẻ khỏi database. |
| 17 | Token chia sẻ đã thu hồi lập tức bị từ chối | **PASS** | Truy vấn với token cũ trả về mã 404 Not Found. |

---

### Suite 3: Luồng Tính Năng Đầu-Cuối (`tests/test-flows.js` - 21 Tests)

| STT | Kịch bản kiểm thử | Kết quả | Mô tả & Khẳng định an ninh |
| :---: | :--- | :---: | :--- |
| 1 | Kiểm tra sức khỏe máy chủ `/api/health` | **PASS** | Trả về status 'ok' và kết nối SQLite sẵn sàng. |
| 2 | Đăng ký người dùng và cấp token phiên | **PASS** | Đăng ký thành công và nhận phiên. |
| 3 | Đăng nhập Admin và cấp token admin | **PASS** | Đăng nhập với tài khoản `dangsmile103@gmail.com`. |
| 4 | Lưu bản đồ du lịch cá nhân | **PASS** | Cập nhật tỉnh thành qua API. |
| 5 | Lấy dữ liệu bản đồ du lịch cá nhân | **PASS** | Trả về đúng danh sách tỉnh `visited`. |
| 6 | Tạo token chia sẻ bản đồ công khai | **PASS** | Tạo token chia sẻ thành công. |
| 7 | Khách xem bản đồ chia sẻ không cần đăng nhập | **PASS** | Xem công khai thành công qua token. |
| 8 | Bật/Tắt yêu thích điểm đến (Favorite Toggle) | **PASS** | Thêm điểm đến vào danh sách yêu thích. |
| 9 | Kiểm tra trạng thái yêu thích khớp với toggle | **PASS** | `isFavorite` trả về `true`. |
| 10 | Lấy danh sách điểm đến yêu thích của người dùng | **PASS** | Trả về mảng các điểm đến yêu thích. |
| 11 | Đăng bài viết cộng đồng mới | **PASS** | Lưu bài viết thành công vào database. |
| 12 | Bài viết mới xuất hiện trong danh sách cộng đồng | **PASS** | Lọc theo chủ đề tìm thấy bài viết vừa tạo. |
| 13 | Thả tim (Like) bài viết cộng đồng | **PASS** | Số lượt like tăng chính xác. |
| 14 | Thêm bình luận vào bài viết | **PASS** | Lưu bình luận thành công. |
| 15 | Lấy luồng bình luận của bài viết | **PASS** | Trả về bình luận vừa thêm. |
| 16 | Báo cáo bài viết vi phạm (Report) | **PASS** | Ghi nhận báo cáo vào bảng `content_reports`. |
| 17 | Admin lấy danh sách báo cáo vi phạm | **PASS** | Admin truy xuất được báo cáo vừa tạo. |
| 18 | Admin xử lý báo cáo vi phạm | **PASS** | Cập nhật trạng thái xử lý thành công. |
| 19 | Gửi đánh giá điểm đến thực tế (Real Review) | **PASS** | Lưu bài đánh giá sao và ảnh vào database. |
| 20 | Đánh giá vừa gửi xuất hiện trong danh sách điểm đến | **PASS** | Query trả về đúng bài đánh giá kèm thông tin user. |
| 21 | Bỏ phiếu hữu ích cho bài đánh giá (Helpful Vote) | **PASS** | Số lượt `helpful_count` tăng chính xác. |

