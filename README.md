# Travel Trip - Nền Tảng Du Lịch & Lập Kế Hoạch Thông Minh

Travel Trip là ứng dụng web du lịch thông minh đa chức năng, được thiết kế với kiến trúc Multi-Page Application (MPA) chuẩn hóa, kết hợp giao diện hiện đại hỗ trợ Light/Dark mode, tích hợp cơ sở dữ liệu Turso hoặc SQLite cục bộ qua `@libsql/client`, quản lý phiên máy chủ (Server-side Session), xác thực bảo mật và phân quyền nghiêm ngặt.

---

## 📌 Tính Năng Cốt Lõi

1. **Khám Phá Điểm Đến (Destinations):**
   - Danh mục 63 tỉnh thành Việt Nam với bộ lọc vùng miền, chủ đề và tìm kiếm tiếng Việt thông minh.
   - Trang chi tiết điểm đến cung cấp ẩm thực, lễ hội, địa điểm tham quan và bài viết hướng dẫn.
2. **Bản Đồ Du Lịch Cá Nhân (My Travel Map):**
   - Bản đồ SVG/GeoJSON tương tác 63 tỉnh thành Việt Nam và bản đồ Thế giới (Leaflet).
   - Đánh dấu trạng thái: Đã đi (visited), Dự định (planning), Chưa đến.
   - Thống kê tỷ lệ khám phá %, tạo liên kết chia sẻ công khai an toàn (Public Share Token).
3. **Lập Kế Hoạch & Quản Lý Chuyến Đi (Planner & Trips):**
   - Lập lịch trình tự động theo ngày, thêm hoạt động, địa điểm và phương tiện di chuyển.
   - Quản lý chi phí chi tiết theo danh mục (lưu trú, ăn uống, di chuyển, vé tham quan).
   - Cách ly dữ liệu hoàn toàn: Người dùng chỉ có quyền đọc/ghi chuyến đi do chính mình sở hữu.
4. **Cộng Đồng & Bài Viết (Community):**
   - Đăng bài chia sẻ kinh nghiệm du lịch, tải ảnh, phân loại theo chủ đề.
   - Thả tim (Like), bình luận theo luồng (Comments), báo cáo vi phạm nội dung (Report).
5. **Đánh Giá & Xếp Hạng Thực (Reviews):**
   - Gửi đánh giá sao (1-5 sao), hình ảnh thực tế và tự động cập nhật điểm trung bình của điểm đến.
   - Bỏ phiếu hữu ích (helpful votes) và hiển thị trực tiếp từ cơ sở dữ liệu.
6. **Bảng Điều Khiển Quản Trị (Admin Dashboard):**
   - Thống kê tổng quan hệ thống thời gian thực (người dùng, chuyến đi, bài viết, đánh giá).
   - Bảo vệ route từ cấp máy chủ (Server-level Route Guard), khóa/mở tài khoản người dùng, duyệt nội dung và ghi nhận nhật ký kiểm toán (Audit Logs).

---

## 🛠️ Yêu Cầu Môi Trường

- **Node.js**: >= 22
- **NPM**: >= 9.x
- **Hệ điều hành**: Windows, macOS, hoặc Linux
- **Cơ sở dữ liệu**: Turso hoặc SQLite cục bộ qua `@libsql/client`

---

## 🚀 Cài Đặt & Khởi Động

### 1. Cài đặt thư viện
```bash
npm install
```

### 2. Thiết lập biến môi trường
Trên Windows, chạy trong PowerShell tại thư mục dự án.

```powershell
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
notepad .env.local
```

Điền khóa của dự án Google AI Studio vào `GEMINI_API_KEY`. `GEMINI_MODEL` mặc định là `gemini-3.5-flash`. Để đổi model, điền mã model hỗ trợ đầu ra có cấu trúc và khả dụng với dự án của bạn, rồi khởi động lại máy chủ. [Các model Gemini](https://aistudio.google.com/docs/models)

Máy chủ đọc `.env.local` trước `.env`. Bản checkout hiện tại theo dõi `.env` trong Git, vì vậy hãy lưu khóa thật trong `.env.local` đã được bỏ qua. Có thể để trống `GEMINI_API_KEY` khi chỉ xem điểm đến, dự báo và chuyến đi đã lưu.

#### Chạy thử và thuyết trình

- Khi tập thử, chạy `npm run practice`. Tạo lịch, sửa lịch và chat dùng khóa chung `GEMINI_API_KEY` với Flash Lite 3.5 rồi Flash Lite 3.1. Mỗi yêu cầu AI vẫn dùng hạn mức của model Lite.
- Khi thuyết trình, dừng máy chủ tập thử bằng `Ctrl+C` rồi chạy `npm start`. Máy chủ nạp lại cấu hình đã lưu. Kiểm tra tên model tại `/health` trong mục `aiStatus.models.planner` mà không cần gọi Gemini.
- Khóa `GEMINI_PLANNER_API_KEY` dành cho tạo lịch mới. Khóa `GEMINI_PLANNER_EDIT_API_KEY` dành cho trao đổi và sửa lịch đang mở. Tác vụ nào thiếu khóa riêng sẽ dùng khóa chung.
- `GEMINI_PLANNER_MODEL` được ưu tiên trước các model trong `GEMINI_PLANNER_FALLBACK_MODELS`. Theo cấu hình mẫu, thứ tự là Helium → Hydrogen → Flash 3.8 → Flash 3.6 → Flash 3.5 → Flash Lite 3.5 → Flash Lite 3.1. Máy chủ bỏ qua model đang phải chờ hoặc đã chạm giới hạn. Nhật ký `PLANNER_OK` cho biết model thực sự tạo kết quả ở trường `finalModel`.

### 3. Di chuyển Schema & Khởi tạo Bảo mật
Chạy lệnh migration để bảo đảm các bảng `sessions` và `audit_logs` đã được tạo đầy đủ:
```bash
npm run db:migrate
```

### 4. Tạo Tài Khoản Quản Trị (Admin)
Hệ thống cung cấp CLI quản trị chạy an toàn phía máy chủ:
```bash
npm run admin:create
```
*(CLI sẽ nhắc nhập Tên, Email và Mật khẩu an toàn với tính năng ẩn mật khẩu khi gõ)*.

Hoặc truyền trực tiếp đối số:
```bash
node scripts/create-admin.js --email=admin@example.com --password=YourStrongPassword! --name="Administrator"
```

### 5. Khởi động Máy chủ
```bash
# Khởi chạy chế độ sản phẩm / chuẩn:
npm start

# Hoặc:
node server.js
```
Truy cập website tại: `http://localhost:3000`

---

## Demo trong 2 phút

1. Mở **Lập kế hoạch** (`/planner.html`), nhập Nghệ An → Hà Nội, chọn ngày đi **27/11** và ngày về **29/11**. Chọn **Tự tạo lịch trình** để mở bản nháp 3 ngày 2 đêm.
2. Thêm Hồ Hoàn Kiếm và Phố Cổ Hà Nội vào Ngày 1. Thêm Văn Miếu vào Ngày 2, rồi dùng **Chuyển ngày…** để đưa Phố Cổ lên đầu Ngày 2. Chọn hoạt động để xem ghim tương ứng.
3. Chọn **Lưu** hoặc **Hoàn tất**, sau đó mở lại từ **Chuyến đi của tôi** (`/my-trips.html`). Khách có thể tiếp tục bản nháp trên thiết bị và đăng nhập để lưu vào tài khoản.
4. Thử **Nhờ AI gợi ý** từ biểu mẫu. Xem các ngày và bản đồ trước khi chọn **Dùng lịch trình này**. Hoặc mở widget Trợ lý Travel Trip và nhập “Mình từ Nghệ An ra Hà Nội 3 ngày 2 đêm, đi hai người, thích ăn uống và chụp ảnh”. Thử “Đổi ngày 2 sang tham quan bảo tàng”, rồi chọn **Dùng lịch trình này** trên đề xuất mới.

Trên Render, đặt `TURSO_DATABASE_URL` và `TURSO_AUTH_TOKEN` trong biến môi trường. Khi URL để trống, ứng dụng dùng `file:database/travelmate.db`. Khởi động máy chủ sẽ tạo bảng còn thiếu. Dữ liệu từ tệp SQLite cục bộ cần được nhập riêng nếu muốn dùng trên Turso.

Máy chủ tự nâng cấp cấu trúc lưu chuyến khi khởi động. Lệnh `npm run db:migrate` cũng áp dụng phần nâng cấp này. Bản đồ dùng Leaflet và OpenStreetMap. Thời gian ô tô chỉ hiện khi dịch vụ OSRM có kết quả, và nếu lỗi ứng dụng vẫn hiển thị các ghim đã định vị. Luồng AI dùng Gemini với thiết lập trong `.env.local`.

## Kiểm thử trên bản sao SQLite

Các bộ HTTP và Chrome tự tạo bản sao SQLite tạm, tài khoản kiểm thử và máy chủ loopback. Chạy các lệnh sau tại thư mục dự án.

```powershell
npm test
npm run test:travel
npm run test:community
npm run test:e2e
```

Bộ E2E dùng Chrome đã cài trên Windows, biến CHROME_BIN hoặc Chromium của Playwright. Chạy `node tests/assistant-live-smoke.js` để thử Gemini và Open-Meteo thật bằng cấu hình backend. [Báo cáo kiểm thử và phạm vi](docs/COMMUNITY_QA.md).

Trước khi khởi động máy chủ, chạy `node database/migrate-community.js` để xem ID dữ liệu mẫu. Chạy `npm run db:backup` rồi `npm run db:migrate` để cập nhật schema và ẩn dữ liệu đã xác định. Máy chủ cũng áp dụng migration khi khởi động.

## 🧪 Kiểm Thử Tự Động (Automated Testing)

Hệ thống được tích hợp bộ kiểm thử tự động toàn diện bao gồm 57 assertions kiểm tra an ninh, phân quyền và chức năng:

```bash
# Chạy toàn bộ test suites (Auth, Ownership, E2E Flows):
npm test

# Hoặc chạy từng suite riêng biệt:
npm run test:auth          # Kiểm tra 19 kịch bản xác thực, session, token và admin guard
npm run test:ownership     # Kiểm tra 17 kịch bản cô lập dữ liệu chuyến đi, chi phí và bản đồ
npm run test:integration   # Kiểm tra 21 kịch bản luồng tính năng thực tế (Favorites, Community, Review, Admin)
```

---

## 📂 Cấu Trúc Thư Mục Chuẩn Hóa

```text
TKDL-AI-NEW/
├── backend/                  # Mã nguồn nghiệp vụ phía Server
│   ├── middleware/           # Auth guard, Admin guard, Rate limiters
│   ├── routes/               # Modular route exports
│   └── services/             # Auth service, Session management, DB operations
├── database/                 # Cơ sở dữ liệu và Schema
│   ├── db.js                 # Kết nối Turso hoặc SQLite cục bộ
│   ├── schema.sql            # Định nghĩa toàn bộ schema cơ sở dữ liệu
│   └── travelmate.db         # Tệp SQLite cục bộ
├── storage/                  # Thư mục lưu trữ tệp tin và dữ liệu sao lưu
│   ├── backups/              # Các bản sao lưu database an toàn
│   └── uploads/              # Tệp tin người dùng tải lên
├── public/                   # Giao diện người dùng MPA (Frontend)
│   ├── css/                  # Design tokens, components, page layouts (Light/Dark)
│   ├── js/                   # Frontend modules (api.js, auth-guard.js, pages/)
│   ├── vendor/               # Thư viện Leaflet, Lucide cục bộ
│   └── *.html                # Các trang HTML theo mô hình MPA
├── scripts/                  # Công cụ quản trị và vận hành
│   ├── admin-create.js       # CLI khởi tạo hoặc đặt lại quyền Admin
│   ├── backup-db.js          # Công cụ sao lưu database an toàn
│   ├── deactivate-demo.js    # Kịch bản vô hiệu hóa tài khoản demo an toàn
│   └── migrate-security.js   # Kịch bản nâng cấp schema bảo mật
├── tests/                    # Bộ kiểm thử tự động (Unit & Integration)
│   ├── auth.test.js          # Kiểm tra xác thực & phiên làm việc
│   ├── ownership.test.js     # Kiểm tra quyền sở hữu & cô lập tài nguyên
│   ├── test-flows.js         # Kiểm tra luồng tính năng E2E
│   └── run-all-tests.js      # Unified test runner
├── docs/                     # Tài liệu kỹ thuật chi tiết
│   ├── ARCHITECTURE.md       # Kiến trúc hệ thống, Data model & Security model
│   ├── API.md                # Tài liệu kỹ thuật API v1 chi tiết
│   ├── TEST_REPORT.md        # Báo cáo kết quả kiểm thử an toàn
│   └── BACKUP_RESTORE.md     # Hướng dẫn quy trình sao lưu và phục hồi dữ liệu
├── server.js                 # Điểm vào chính của Express server
├── package.json              # Khai báo phụ thuộc và npm scripts
└── README.md                 # Hướng dẫn tổng quan dự án
```

---

## 🔐 Nguyên Tắc An Ninh & Vận Hành

1. **Không Dùng Dữ Liệu Giả Lập / Mock Fallback:**
   - Đã loại bỏ hoàn toàn các token giả định (`demo-token-xyz`), các nút điền sẵn mật khẩu demo và mock timeout.
   - Khi API gặp lỗi hoặc tài nguyên không tồn tại, giao diện trả về trạng thái lỗi/trống rõ ràng, không giả lập thành công.
2. **Server-side Session Management:**
   - Phiên làm việc được lưu trong bảng `sessions` với mã băm SHA-256 của token.
   - Đăng xuất thu hồi phiên ngay lập tức; đổi mật khẩu thu hồi toàn bộ các phiên trước đó; tài khoản bị khóa mất quyền truy cập tức thì.
3. **Bảo Vệ Trang Quản Trị Ở Tầng HTTP:**
   - Route guard `protectAdminRoute` chặn truy cập trực tiếp tới các trang `.html` quản trị từ trước khi Express phục vụ file tĩnh. Khách vãng lai bị chuyển hướng về `/admin-login.html`, tài khoản thường nhận mã 403 Forbidden.
4. **Bảo Toàn Dữ Liệu Thật:**
   - Tài khoản demo trước đây (`demo@travelmate.vn`, `admin@travelmate.vn`) đã được chuyển trạng thái `is_active = 0` và thu hồi phiên; toàn bộ bài viết, chuyến đi và dữ liệu lịch sử liên kết được bảo toàn nguyên vẹn.

---

## 📞 Thông Tin Liên Hệ & Hỗ Trợ

- **Đơn vị phát triển / Chủ sở hữu**: Travel Trip Team
- **Email hỗ trợ**: `dangsmile103@gmail.com`
- **Hotline / Zalo**: `0966559760` ([Zalo Chat](https://zalo.me/0966559760))
- **Facebook**: [facebook.com/tranhaidang1032006](https://www.facebook.com/tranhaidang1032006)
- **Instagram**: [@heis.dang06](https://www.instagram.com/heis.dang06)
