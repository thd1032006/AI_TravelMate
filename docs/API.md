# Tài Liệu Kỹ Thuật API (REST API Specification)

Tất cả các endpoints đều hỗ trợ định tuyến theo hai tiền tố: `/api/v1/*` (khuyến nghị cho các phiên bản phát triển mới) và `/api/*` (để tương thích ngược với các trang hiện có).

Định dạng dữ liệu: `application/json`.
Xác thực: Header `Authorization: Bearer <session_token>` hoặc Cookie `traveltrip_session`.

---

## 1. Xác Thực & Phiên Làm Việc (Authentication - `/api/v1/auth`)

### `POST /api/v1/auth/register`
Đăng ký tài khoản người dùng mới.
- **Quyền:** Công khai (Guest)
- **Body:**
  ```json
  {
    "name": "Nguyễn Văn A",
    "email": "user@example.com",
    "password": "Password123!"
  }
  ```
  *(Lưu ý: Mọi tham số `role` gửi lên đều bị bỏ qua; tài khoản luôn được tạo với vai trò `user`)*
- **Response 201 Created:**
  ```json
  {
    "success": true,
    "data": {
      "user": { "id": 18, "name": "Nguyễn Văn A", "email": "user@example.com", "role": "user" },
      "token": "d7a42... (session token)"
    },
    "message": "Đăng ký tài khoản thành công"
  }
  ```

### `POST /api/v1/auth/login`
Đăng nhập tài khoản, xác thực mật khẩu qua bcrypt, tạo phiên làm việc mới trên cơ sở dữ liệu.
- **Quyền:** Công khai (Có áp dụng Rate Limiting: tối đa 12 lần thử trong 5 phút trên mỗi IP/Email)
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "Password123!"
  }
  ```
- **Response 200 OK:**
  ```json
  {
    "success": true,
    "data": {
      "user": { "id": 18, "name": "Nguyễn Văn A", "email": "user@example.com", "role": "user" },
      "token": "d7a42... (session token)"
    },
    "message": "Đăng nhập thành công"
  }
  ```
- **Lỗi 401 Unauthorized:** Mật khẩu không đúng hoặc tài khoản đã bị vô hiệu hóa (`is_active = 0`).

### `GET /api/v1/auth/me`
Lấy thông tin người dùng hiện tại và xác thực tính hợp lệ của phiên trên cơ sở dữ liệu.
- **Quyền:** Đã đăng nhập (`requireAuth`)
- **Headers:** `Authorization: Bearer <token>`
- **Response 200 OK:**
  ```json
  {
    "success": true,
    "data": { "id": 18, "name": "Nguyễn Văn A", "email": "user@example.com", "role": "user", "is_active": 1 }
  }
  ```

### `POST /api/v1/auth/logout`
Thu hồi phiên làm việc trên cơ sở dữ liệu và xóa cookie.
- **Quyền:** Đã đăng nhập (`requireAuth`)
- **Response 200 OK:**
  ```json
  { "success": true, "message": "Đăng xuất thành công" }
  ```

### `POST /api/v1/auth/change-password`
Đổi mật khẩu tài khoản. Khi đổi thành công, toàn bộ phiên làm việc cũ bị thu hồi và cấp phiên mới.
- **Quyền:** Đã đăng nhập (`requireAuth`)
- **Body:**
  ```json
  {
    "currentPassword": "OldPassword123!",
    "newPassword": "NewSecurePassword456!"
  }
  ```

---

## 2. Điểm Đến Du Lịch (Destinations - `/api/v1/destinations`)

### `GET /api/v1/destinations`
Lấy danh sách các tỉnh thành điểm đến (có hỗ trợ tìm kiếm và lọc).
- **Query params:**
  - `q`: Từ khóa tìm kiếm (hỗ trợ tiếng Việt có dấu và không dấu).
  - `region`: Bộ lọc vùng miền (`bac`, `trung`, `nam`).
  - `category`: Thể loại du lịch.
- **Response 200 OK:**
  ```json
  {
    "success": true,
    "data": [
      { "id": 1, "name": "Hà Nội", "province": "Hà Nội", "region": "Bắc", "rating": 4.8, "review_count": 12, ... }
    ]
  }
  ```

### `GET /api/v1/destinations/:id`
Lấy chi tiết đầy đủ của một tỉnh thành bao gồm các phần nội dung cấu trúc (ẩm thực, lễ hội, địa điểm tham quan).

---

## 3. Quản Lý Chuyến Đi (Trips - `/api/v1/trips`)

### `GET /api/v1/trips`
Lấy danh sách các chuyến đi do người dùng hiện tại tạo.
- **Quyền:** Đã đăng nhập (`requireAuth`)
- **Response 200 OK:** Mảng các chuyến đi thuộc sở hữu của `user_id`.

### `POST /api/v1/trips`
Tạo một chuyến đi mới.
- **Quyền:** Đã đăng nhập (`requireAuth`)
- **Body:**
  ```json
  {
    "title": "Chuyến đi Đà Nẵng 3N2Đ",
    "destination": "Đà Nẵng",
    "startDate": "2026-12-10",
    "endDate": "2026-12-12",
    "duration": 3,
    "totalBudget": 5000000,
    "isPublic": 0
  }
  ```

### `GET /api/v1/trips/:id`
Lấy thông tin chi tiết của chuyến đi bao gồm danh sách các ngày (`days`), hoạt động (`activities`) và các khoản chi phí (`expenses`).
- **Quyền:** Người sở hữu chuyến đi (hoặc chuyến đi công khai `is_public = 1`).
- **Lỗi 404:** Trả về khi chuyến đi không tồn tại hoặc người dùng không có quyền truy cập.

### `POST /api/v1/trips/:id/expenses`
Thêm khoản chi phí vào chuyến đi.
- **Quyền:** Người sở hữu chuyến đi (`requireAuth` + Ownership check).
- **Body:**
  ```json
  {
    "category": "Lưu trú",
    "amount": 1200000,
    "note": "Khách sạn ven biển 2 đêm",
    "date": "2026-12-10"
  }
  ```

### `DELETE /api/v1/trips/:id/expenses/:expId`
Xóa khoản chi phí thuộc chuyến đi của người dùng.

---

## 4. Bản Đồ Du Lịch Cá Nhân (My Travel Map - `/api/v1/travel-map`)

### `GET /api/v1/travel-map`
Lấy dữ liệu các tỉnh thành đã đánh dấu của người dùng đăng nhập.
- **Response 200 OK:**
  ```json
  {
    "success": true,
    "visited": ["VN-HN", "VN-SG", "VN-DN"],
    "planning": ["VN-HG", "VN-LC"],
    "details": {
      "VN-HN": { "status": "visited", "visited_date": "2026-05-01", "notes": "Phố cổ tuyệt đẹp" }
    }
  }
  ```

### `POST /api/v1/travel-map/province`
Cập nhật trạng thái đánh dấu của một tỉnh thành.
- **Body:**
  ```json
  {
    "province_code": "VN-HN",
    "status": "visited",
    "visited_date": "2026-05-01",
    "notes": "Hà Nội mùa thu"
  }
  ```

### `POST /api/v1/travel-map/share`
Tạo token liên kết công khai để chia sẻ bản đồ cá nhân mà không cần đăng nhập.
- **Body:**
  ```json
  { "include_notes": false }
  ```
- **Response 200 OK:**
  ```json
  {
    "success": true,
    "share_token": "ddc5a8f6e623bfb814a6ec091b4dce90",
    "share_url": "/my-travel-map.html?share=ddc5a8f6e623bfb814a6ec091b4dce90"
  }
  ```

### `GET /api/v1/travel-map/public/:token`
Xem bản đồ du lịch công khai của người dùng khác qua token an toàn.
- **Quyền:** Công khai (Guest không cần đăng nhập).

---

## 5. Đánh Giá Điểm Đến (Reviews - `/api/v1/reviews`)

### `GET /api/v1/reviews`
Lấy danh sách các đánh giá đã được duyệt (`is_approved = 1`).
- **Query params:** `destination_id`, `sort` (`newest`, `rating`, `helpful`), `limit`.
- **Response 200 OK:** Trả về mảng bài đánh giá kèm thông tin người gửi, số sao, nội dung và hình ảnh.

### `POST /api/v1/reviews`
Gửi đánh giá điểm đến mới.
- **Quyền:** Đã đăng nhập (`requireAuth`)
- **Body:**
  ```json
  {
    "destinationId": 1,
    "rating": 5,
    "title": "Mùa thu Hà Nội",
    "content": "Không khí se lạnh dễ chịu, đồ ăn ngon và người dân thân thiện.",
    "images": ["https://images.unsplash.com/..."]
  }
  ```
- **Tác động:** Hệ thống tự động tính toán lại điểm trung bình (`rating`) và số lượng bài đánh giá (`review_count`) trong bảng `destinations`.

### `POST /api/v1/reviews/:id/helpful`
Bỏ phiếu hữu ích cho bài đánh giá.
- **Quyền:** Công khai.

---

## 6. Cộng Đồng (Community - `/api/v1/community`)

### `GET /api/v1/community`
Lấy danh sách bài viết cộng đồng kèm số lượt thích và số lượt bình luận.

### `POST /api/v1/community`
Đăng bài viết mới vào cộng đồng.
- **Quyền:** Đã đăng nhập (`requireAuth`).

### `POST /api/v1/community/:id/like`
Thả tim / Bỏ thả tim bài viết.

### `POST /api/v1/community/:id/comments`
Bình luận vào bài viết.

### `POST /api/v1/community/:id/report`
Gửi báo cáo vi phạm nội dung để quản trị viên kiểm duyệt.

---

## 7. Quản Trị Hệ Thống (Admin - `/api/v1/admin`)

Tất cả các endpoints trong nhóm này yêu cầu nghiêm ngặt quyền Quản Trị Viên (`requireAdmin`).

### `GET /api/v1/admin/stats`
Lấy số liệu thống kê thời gian thực từ cơ sở dữ liệu: tổng số người dùng, số chuyến đi, số bài viết cộng đồng, số đánh giá và các báo cáo chờ xử lý.

### `GET /api/v1/admin/users`
Danh sách toàn bộ người dùng trong hệ thống (phân trang, lọc theo vai trò và trạng thái).

### `PATCH /api/v1/admin/users/:id/status`
Khóa hoặc mở khóa tài khoản người dùng (`is_active: 0` hoặc `1`).
- Khi khóa tài khoản, toàn bộ phiên làm việc của người dùng này lập tức bị thu hồi trên database.

### `GET /api/v1/admin/reports`
Danh sách các báo cáo vi phạm nội dung từ người dùng.

### `PATCH /api/v1/admin/reports/:id/resolve`
Giải quyết báo cáo vi phạm: gỡ bỏ nội dung (`remove`) hoặc bỏ qua (`dismiss`). Ghi nhận thao tác vào bảng `audit_logs`.

