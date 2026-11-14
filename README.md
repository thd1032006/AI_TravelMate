# 🌏 AI TravelMate - Trợ lý lập kế hoạch du lịch thông minh

> Nền tảng lập kế hoạch du lịch được hỗ trợ bởi AI, giúp bạn tạo lịch trình hoàn hảo cho mọi chuyến đi.

## ✨ Tính năng chính

### 🤖 AI-Powered Planning
- **Tạo lịch trình tự động**: AI tạo lịch trình chi tiết dựa trên sở thích và ngân sách
- **Trợ lý chat thông minh**: Tư vấn 24/7 về điểm đến, ngân sách, thời tiết
- **Tối ưu hóa tuyến đường**: AI gợi ý lộ trình hợp lý nhất

### 🗺️ Quản lý chuyến đi
- Tạo và quản lý nhiều chuyến đi
- Lịch trình chi tiết theo từng ngày
- Quản lý ngân sách và chi phí
- Bản đồ tương tác với Leaflet
- Chia sẻ chuyến đi công khai/riêng tư

### 📍 Khám phá điểm đến
- 11+ điểm đến Việt Nam với thông tin chi tiết
- Đánh giá và review từ cộng đồng
- Lọc theo danh mục: Biển đảo, Thiên nhiên, Văn hóa, Thành phố
- Tích hợp GPS và bản đồ

### 👥 Cộng đồng
- Chia sẻ kinh nghiệm du lịch
- Xem lịch trình của người khác
- Hệ thống đánh giá và bình luận

### 🛡️ Admin Dashboard
- Quản lý người dùng và phân quyền
- Quản lý điểm đến
- Giám sát hoạt động AI
- Kiểm duyệt nội dung cộng đồng
- Thống kê hệ thống

## 🚀 Công nghệ sử dụng

### Backend
- **Node.js** + Express.js
- **SQLite** (better-sqlite3) - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### Frontend
- **Vanilla JavaScript** (ES6+)
- **CSS3** với ITCSS Architecture
- **Leaflet.js** - Interactive maps
- **Lucide Icons** - Modern icon system

### DevOps
- Git version control
- Environment variables (.env)

## 📦 Cài đặt

### Yêu cầu
- Node.js v18+ 
- npm hoặc yarn

### Các bước cài đặt

1. **Clone repository**
```bash
git clone <repository-url>
cd TKDL-AI-NEW
```

2. **Cài đặt dependencies**
```bash
npm install
```

3. **Tạo file .env** (copy từ .env.example)
```bash
cp .env.example .env
```

Nội dung file .env:
```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

4. **Khởi tạo database** (seed data mẫu)
```bash
npm run seed
```

5. **Chạy server**
```bash
npm start
# hoặc
npm run dev
```

Server sẽ chạy tại: **http://localhost:3000**

## 👤 Tài khoản demo

### Admin Account
```
Email: dangsmile103@gmail.com
Password: Dang1032006@
```

hoặc

```
Email: admin@travelmate.vn
Password: admin123
```

### User Account
```
Email: demo@travelmate.vn
Password: demo123
```

## 📁 Cấu trúc thư mục

```
TKDL-AI-NEW/
├── api/
│   └── routes/              # API routes
│       ├── auth.db.js       # Authentication endpoints
│       ├── admin.db.js      # Admin endpoints
│       ├── destinations.db.js
│       ├── trips.db.js
│       └── community.db.js
├── database/
│   ├── db.js               # Database connection
│   ├── schema.sql          # Database schema
│   ├── seed.js             # Seed data
│   └── travelmate.db       # SQLite database file
├── public/
│   ├── css/                # Stylesheets (ITCSS)
│   │   ├── 01-settings/    # Variables, tokens
│   │   ├── 03-generic/     # Reset, normalize
│   │   ├── 05-objects/     # Layout patterns
│   │   ├── 06-components/  # UI components
│   │   ├── 07-pages/       # Page-specific styles
│   │   └── 08-utilities/   # Helper classes
│   ├── js/
│   │   ├── api.js          # API service layer
│   │   ├── app.js          # Core app logic
│   │   ├── auth-guard.js   # Auth protection
│   │   └── pages/          # Page-specific scripts
│   ├── components/         # Reusable HTML components
│   ├── index.html          # Homepage
│   ├── explore.html        # Khám phá điểm đến
│   ├── planner.html        # AI Trip Planner
│   ├── trip-detail.html    # Chi tiết chuyến đi
│   ├── community.html      # Cộng đồng
│   ├── admin-login.html    # Admin login
│   └── admin-dashboard.html # Admin dashboard
├── server.js               # Express server
├── package.json
└── .env                    # Environment variables
```

## 🔌 API Endpoints

### Public Endpoints
- `GET /api/v1/destinations` - Danh sách điểm đến
- `GET /api/v1/destinations/:id` - Chi tiết điểm đến
- `GET /api/v1/community` - Cộng đồng trips
- `POST /api/v1/auth/register` - Đăng ký
- `POST /api/v1/auth/login` - Đăng nhập

### Protected Endpoints (yêu cầu JWT token)
- `GET /api/v1/trips` - Danh sách chuyến đi của user
- `POST /api/v1/trips` - Tạo chuyến đi mới
- `PUT /api/v1/trips/:id` - Cập nhật chuyến đi
- `DELETE /api/v1/trips/:id` - Xóa chuyến đi
- `POST /api/v1/trips/ai-generate` - AI tạo lịch trình

### Admin Endpoints (yêu cầu role='admin')
- `GET /api/v1/admin/stats` - Thống kê hệ thống
- `GET /api/v1/admin/users` - Danh sách users
- `POST /api/v1/admin/users` - Tạo user mới
- `PATCH /api/v1/admin/users/:id/role` - Đổi role
- `DELETE /api/v1/admin/users/:id` - Xóa user
- `GET /api/v1/admin/chat-logs` - Lịch sử AI chat
- `GET /api/v1/admin/reviews` - Quản lý reviews

## 🎨 CSS Architecture (ITCSS)

Dự án sử dụng **ITCSS** (Inverted Triangle CSS) để tổ chức CSS:

1. **Settings** - Variables, design tokens
2. **Generic** - Reset, normalize
3. **Objects** - Layout patterns (grid, container)
4. **Components** - UI components (buttons, cards, modals)
5. **Pages** - Page-specific styles
6. **Utilities** - Helper classes, animations

## 🔐 Bảo mật

- JWT authentication với token expiry
- Password hashing với bcryptjs (10 salt rounds)
- Role-based access control (User/Admin)
- Protected API endpoints với middleware
- Input validation và sanitization
- SQL injection protection với prepared statements

## 🧪 Testing

### Test các trang
```bash
# Tất cả trang nên trả về status 200
curl http://localhost:3000
curl http://localhost:3000/explore.html
curl http://localhost:3000/planner.html
curl http://localhost:3000/admin-login.html
```

### Test API
```bash
# Test destinations
curl http://localhost:3000/api/v1/destinations

# Test login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@travelmate.vn","password":"demo123"}'
```

## 📝 Scripts

```json
{
  "start": "node server.js",
  "dev": "node server.js",
  "seed": "node database/seed.js",
  "db:reset": "rm -f database/travelmate.db && npm run seed"
}
```

## 🌟 Tính năng nổi bật

### 1. AI Trip Planner (5 bước)
- **Bước 1**: Chọn điểm đến và thời gian
- **Bước 2**: Ngân sách và số người
- **Bước 3**: Phong cách du lịch
- **Bước 4**: Sở thích và nhịp độ
- **Bước 5**: Review và tạo bằng AI

### 2. Interactive Map
- Leaflet.js với OpenStreetMap
- Markers cho mỗi địa điểm
- Popup với thông tin chi tiết
- Filter theo ngày

### 3. Budget Management
- Track chi phí theo category
- Warning khi vượt ngân sách
- Biểu đồ progress bar
- Tổng hợp thống kê

### 4. Admin Dashboard
- Real-time statistics
- User management với RBAC
- AI monitoring (chat logs)
- Content moderation

## 🐛 Known Issues

- Encoding UTF-8 trong một số file JS (không ảnh hưởng chức năng)
- Register API cần validation tốt hơn

## 🚧 Roadmap

- [ ] Tích hợp AI thực (OpenAI/Gemini)
- [ ] Upload ảnh cho trips
- [ ] Export PDF lịch trình
- [ ] Tích hợp thanh toán
- [ ] Mobile responsive improvements
- [ ] PWA support
- [ ] Social login (Google, Facebook)
- [ ] Email notifications
- [ ] Multi-language support

## 👨‍💻 Đóng góp

Mọi đóng góp đều được chào đón! Vui lòng:
1. Fork repository
2. Tạo branch mới (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Mở Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Credits

- **Icons**: Lucide Icons
- **Maps**: Leaflet + OpenStreetMap
- **Fonts**: Be Vietnam Pro (Google Fonts)
- **Images**: Unsplash

## 📞 Liên hệ

- **Email**: dangsmile103@gmail.com
- **GitHub**: [Your GitHub Profile]

---

Made with ❤️ by AI TravelMate Team
