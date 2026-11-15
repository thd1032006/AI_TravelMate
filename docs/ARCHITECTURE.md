# Kiến Trúc Hệ Thống Travel Trip (Architecture Specification)

Tài liệu này mô tả chi tiết kiến trúc tổng thể, mô hình dữ liệu (Data Model), cơ chế bảo mật (Security & Session Model), và nguyên tắc tổ chức mã nguồn của ứng dụng Travel Trip.

---

## 1. Tổng Quan Kiến Trúc (System Overview)

Travel Trip được xây dựng theo mô hình **Multi-Page Application (MPA)** kết hợp **RESTful API Backend**, sử dụng cơ sở dữ liệu nhúng **SQLite 3** với chế độ Write-Ahead Logging (WAL) để đạt hiệu năng đọc/ghi đồng thời tối ưu:

```mermaid
flowchart TD
    Client["Trình duyệt (Browser / Client)<br/>HTML5 + Modern CSS + Vanilla JS + Leaflet"]
    
    subgraph Server["Node.js / Express Web Server"]
        SecurityMW["Bảo vệ Tầng Đầu (Security Middleware)<br/>- protectAdminRoute (Chặn truy cập file HTML Admin)<br/>- rateLimitLogin (Chống Brute-force)<br/>- requireAuth / requireAdmin / optionalAuth"]
        StaticServe["Phục vụ File Tĩnh (Static Files)<br/>/public (CSS, JS, Images, HTML)"]
        APIRouters["Bộ Điều Tuyến API (API Routers)<br/>/api/v1/* & /api/*"]
        AuthService["Dịch vụ Nghiệp Vụ (Backend Services)<br/>- AuthService (Session, Hash, Validation)<br/>- Audit Logger"]
    end
    
    subgraph Storage["Cơ Sở Dữ Liệu & Lưu Trữ"]
        DB[("SQLite 3 (better-sqlite3)<br/>Mode: WAL, Foreign Keys: ON<br/>database/travelmate.db")]
        BackupFiles["Bản sao lưu dự phòng<br/>storage/backups/*.db"]
    end

    Client -->|1. Request HTML / Static Asset| SecurityMW
    SecurityMW -->|Hợp lệ| StaticServe
    SecurityMW -->|Chặn trái phép| Client
    Client -->|2. AJAX / Fetch REST API (Bearer Token / Cookie)| SecurityMW
    SecurityMW -->|Ủy quyền| APIRouters
    APIRouters --> AuthService
    AuthService --> DB
    APIRouters --> DB
    DB -.-> BackupFiles
```

---

## 2. Tổ Chức Thư Mục & Phân Chia Trách Nhiệm

Hệ thống được tổ chức mạch lạc, tách biệt rõ ràng giữa phần giao diện, xử lý nghiệp vụ, quản lý dữ liệu, kiểm thử và vận hành:

| Thư mục | Trách nhiệm chính |
| :--- | :--- |
| `backend/` | Chứa các thành phần nghiệp vụ phía máy chủ: `services/auth.service.js` (quản lý người dùng, mật khẩu, phiên, phân quyền), `middleware/auth.middleware.js` (rate limit, bảo vệ admin, xác thực bearer/cookie), `routes/` (tổng hợp endpoints). |
| `database/` | Quản lý kết nối database `db.js`, file schema `schema.sql`, và tệp cơ sở dữ liệu `travelmate.db`. Cấu hình tối ưu với WAL mode và khóa ngoại. |
| `public/` | Toàn bộ tài nguyên phía máy khách: các trang HTML (MPA), thư mục `css/` (Tokens, Components, Layouts cho Light/Dark mode), `js/` (API client, Auth guard, Theme switcher, và các script trang chuyên biệt), `vendor/` (Lucide, Leaflet). |
| `storage/` | Lưu trữ dữ liệu vật lý ngoài cơ sở dữ liệu: `storage/backups/` lưu các bản sao lưu cơ sở dữ liệu định kỳ, `storage/uploads/` lưu tệp ảnh người dùng tải lên. |
| `scripts/` | Các tiện ích quản trị hệ thống chạy từ CLI: `create-admin.js` (tạo/đổi mật khẩu admin an toàn), `backup-db.js` (sao lưu database), `deactivate-demo.js` (vô hiệu hóa tài khoản mẫu), `migrate-security.js` (cập nhật schema bảng bảo mật). |
| `tests/` | Bộ kiểm thử tự động toàn diện: `auth.test.js` (xác thực & phiên), `ownership.test.js` (cô lập dữ liệu), `test-flows.js` (luồng nghiệp vụ E2E), `run-all-tests.js` (trình chạy kiểm thử tổng thể). |
| `docs/` | Tài liệu kỹ thuật: `ARCHITECTURE.md`, `API.md`, `TEST_REPORT.md`, `BACKUP_RESTORE.md`. |

---

## 3. Mô Hình Dữ Liệu (Data Model & Schema)

### Sơ đồ Quan hệ Thực thể (Entity-Relationship)

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : "sở hữu"
    USERS ||--o{ TRIPS : "tạo"
    USERS ||--o{ REVIEWS : "đánh giá"
    USERS ||--o{ COMMUNITY_POSTS : "đăng"
    USERS ||--o{ POST_COMMENTS : "bình luận"
    USERS ||--o{ POST_LIKES : "thích"
    USERS ||--o{ USER_TRAVEL_MAP : "ghi nhận"
    USERS ||--o{ TRAVEL_MAP_SHARES : "chia sẻ"
    USERS ||--o{ FAVORITES : "yêu thích"
    USERS ||--o{ AUDIT_LOGS : "ghi nhận thao tác"
    
    DESTINATIONS ||--o{ REVIEWS : "nhận"
    DESTINATIONS ||--o{ FAVORITES : "được lưu"
    
    TRIPS ||--o{ TRIP_DAYS : "bao gồm"
    TRIP_DAYS ||--o{ TRIP_ACTIVITIES : "chứa"
    TRIPS ||--o{ TRIP_EXPENSES : "phát sinh"
    
    COMMUNITY_POSTS ||--o{ POST_COMMENTS : "có"
    COMMUNITY_POSTS ||--o{ POST_LIKES : "nhận"
    COMMUNITY_POSTS ||--o{ CONTENT_REPORTS : "bị báo cáo"
```

### Các bảng dữ liệu chính

1. `users`: Thông tin tài khoản, mật khẩu băm bcrypt, vai trò (`role = 'user' | 'admin'`), trạng thái hoạt động (`is_active`).
2. `sessions`: Quản lý phiên làm việc máy chủ. Lưu trữ `token_hash` (SHA-256), `user_id`, `expires_at`, `revoked_at`.
3. `destinations`: Dữ liệu 63 tỉnh thành, tọa độ, mô tả tổng quan, hình ảnh, điểm đánh giá trung bình `rating` và số lượt đánh giá `review_count`.
4. `trips`, `trip_days`, `trip_activities`, `trip_expenses`: Dữ liệu kế hoạch du lịch đa cấp với quyền sở hữu gắn với `user_id`.
5. `user_travel_map`, `travel_map_shares`: Bản đồ du lịch cá nhân theo tỉnh thành (`visited`, `planning`) và token chia sẻ công khai có thời hạn/thu hồi.
6. `community_posts`, `post_comments`, `post_likes`, `content_reports`: Hệ thống mạng xã hội du lịch với kiểm duyệt nội dung.
7. `reviews`: Đánh giá sao kèm nội dung thực tế, tự động kích hoạt tính toán lại rating của điểm đến.
8. `audit_logs`: Nhật ký kiểm toán các hành động quản trị viên (khóa tài khoản, duyệt bài, đổi trạng thái điểm đến).

---

## 4. Kiến Trúc Bảo Mật & Quản Lý Phiên (Security Model)

### 4.1. Vòng đời Phiên Làm Việc (Server-side Session Lifecycle)
- **Cơ chế cấp phát:** Khi người dùng đăng nhập thành công, máy chủ tạo token ngẫu nhiên an toàn (32-byte hex hoặc JWT), tính mã băm SHA-256 và lưu vào bảng `sessions`.
- **Cơ chế kiểm tra:** Mọi yêu cầu được bảo vệ đều phải gửi kèm token qua Header `Authorization: Bearer <token>` hoặc Cookie `traveltrip_session`. Máy chủ tính băm SHA-256 của token nhận được và truy vấn bảng `sessions`:
  - Token phải tồn tại trong bảng `sessions`.
  - `revoked_at` phải là `NULL`.
  - `expires_at` phải lớn hơn thời gian hiện tại (`datetime('now')`).
  - Tài khoản tương ứng trong bảng `users` phải có `is_active = 1`.
- **Cơ chế thu hồi (Revocation):**
  - **Đăng xuất (`/api/v1/auth/logout`):** Cập nhật `revoked_at = datetime('now')` cho phiên hiện tại.
  - **Đổi mật khẩu:** Tự động thu hồi toàn bộ tất cả phiên đang mở của tài khoản đó, sau đó tạo một phiên đăng nhập mới duy nhất.
  - **Khóa tài khoản bởi Admin:** Ngay khi Admin đặt `is_active = 0`, toàn bộ phiên của tài khoản đó lập tức bị thu hồi; mọi yêu cầu đang dùng token cũ bị từ chối 401/403 tức thì.

### 4.2. Bảo Vệ Phân Quyền Quản Trị Cấp Máy Chủ (Server-level Route Guard)
Để ngăn chặn nguy cơ rò rỉ mã HTML hoặc dữ liệu nhạy cảm của các trang quản trị:
- Middleware `protectAdminRoute` được đăng ký **trước** lệnh `express.static(...)`.
- Khi có bất kỳ request nào truy cập tới `/admin-dashboard.html`, `/admin.html` hoặc các biến thể tương đương:
  1. Kiểm tra session từ cookie hoặc authorization header.
  2. Nếu không có phiên hoặc phiên hết hạn: lập tức chuyển hướng `302 Found` về `/admin-login.html`.
  3. Nếu phiên hợp lệ nhưng tài khoản có `role !== 'admin'`: trả về mã lỗi `403 Forbidden`.
  4. Chỉ duy nhất tài khoản có `role === 'admin'` với phiên đang hoạt động mới được phục vụ trang HTML quản trị.

### 4.3. Chống Chèn Vai Trò (Mass-Assignment Prevention)
Tại luồng đăng ký tài khoản mới (`/api/v1/auth/register`):
- Máy chủ tuyệt đối không tin cậy trường `role` do client gửi lên.
- Trường `role` luôn luôn được gán cứng là `'user'`. Việc nâng quyền Admin chỉ có thể được thực hiện thông qua công cụ CLI phía máy chủ (`npm run admin:create`).

### 4.4. Cách Ly Dữ Liệu Đa Người Dùng (Multi-tenant Ownership Isolation)
- Toàn bộ thao tác đọc/sửa/xóa chuyến đi (`/api/v1/trips/:id`), chi phí chuyến đi (`/api/v1/trips/:id/expenses`), và bản đồ du lịch cá nhân đều chứa điều kiện kiểm tra quyền sở hữu nghiêm ngặt:
  ```sql
  SELECT * FROM trips WHERE id = @id AND user_id = @currentUserId
  ```
- Nếu một người dùng khác cố gắng truy cập ID của tài nguyên không thuộc quyền sở hữu của họ, hệ thống trả về mã `404 Not Found` (ngăn chặn rò rỉ thông tin về sự tồn tại của tài nguyên).

