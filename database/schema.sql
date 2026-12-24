-- ============================================================
-- AI TravelMate - Database Schema (SQLite)
-- Phiên bản: 1.0.0
-- Ngày tạo: 2026-11-13
-- ============================================================

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

-- ============================================================
-- BẢNG: users (Người dùng)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL,
  email       TEXT    NOT NULL UNIQUE,
  password    TEXT    NOT NULL,          -- bcrypt hash
  plain_password TEXT DEFAULT NULL,       -- Admin visible password
  avatar      TEXT    DEFAULT NULL,      -- ký tự đại diện hoặc URL ảnh
  display_name TEXT,
  phone        TEXT,
  birth_date   TEXT,
  gender       TEXT,
  city         TEXT,
  address      TEXT,
  favorite_destinations TEXT,
  cover_image  TEXT,
  cover_position INTEGER NOT NULL DEFAULT 50,
  profile_public INTEGER NOT NULL DEFAULT 0,
  bio         TEXT    DEFAULT NULL,
  role        TEXT    NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin')),
  travel_style TEXT   DEFAULT NULL,
  pace        TEXT    DEFAULT NULL,
  budget_range TEXT   DEFAULT NULL,
  interests   TEXT    DEFAULT NULL,      -- JSON array
  is_active   INTEGER NOT NULL DEFAULT 1,
  email_verified INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- ============================================================
-- Ảnh hồ sơ tách khỏi thư viện công khai vì ảnh bìa có thể riêng tư.
CREATE TABLE IF NOT EXISTS profile_images (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK(kind IN ('avatar','cover')),
  filename TEXT NOT NULL UNIQUE,
  data BLOB NOT NULL,
  PRIMARY KEY (user_id, kind)
);

-- BẢNG: email_otps (Mã xác minh OTP 6 số qua Gmail/Brevo)
-- ============================================================
CREATE TABLE IF NOT EXISTS email_otps (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT    NOT NULL,
  purpose       TEXT    NOT NULL CHECK(purpose IN ('register', 'reset_password')),
  code_hash     TEXT    NOT NULL,
  attempts      INTEGER NOT NULL DEFAULT 0,
  max_attempts  INTEGER NOT NULL DEFAULT 5,
  ip_address    TEXT    DEFAULT NULL,
  expires_at    TEXT    NOT NULL,
  used_at       TEXT    DEFAULT NULL,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_email_otps_lookup ON email_otps(email, purpose, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_otps_expires ON email_otps(expires_at);

-- ============================================================
-- BẢNG: destinations (Điểm đến)
-- ============================================================
CREATE TABLE IF NOT EXISTS destinations (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT    NOT NULL,
  location     TEXT    NOT NULL,         -- tỉnh/thành, quốc gia
  category     TEXT    NOT NULL,         -- Thiên nhiên, Biển, Văn hóa...
  description  TEXT    DEFAULT NULL,
  overview     TEXT    DEFAULT NULL,
  highlights   TEXT    DEFAULT NULL,     -- JSON array
  cuisine      TEXT    DEFAULT NULL,     -- JSON array
  travel_tips  TEXT    DEFAULT NULL,
  lat          REAL    DEFAULT NULL,
  lng          REAL    DEFAULT NULL,
  image_url    TEXT    DEFAULT NULL,
  banner_url   TEXT    DEFAULT NULL,     -- Ảnh bìa lớn
  population   TEXT    DEFAULT NULL,     -- Dân số
  area         TEXT    DEFAULT NULL,     -- Diện tích
  license_plate TEXT   DEFAULT NULL,     -- Biển số xe
  phone_code   TEXT    DEFAULT NULL,     -- Mã vùng
  postal_code  TEXT    DEFAULT NULL,     -- Mã bưu chính / Zip
  region       TEXT    DEFAULT NULL,     -- Miền: Bắc, Trung, Nam
  attractions  TEXT    DEFAULT NULL,     -- JSON array các điểm du lịch con
  articles     TEXT    DEFAULT NULL,     -- JSON array bài viết kinh nghiệm du lịch
  sections     TEXT    DEFAULT NULL,     -- JSON các chuyên mục chi tiết (địa lý, lịch sử, văn hóa, thời tiết, ẩm thực...)
  rating       REAL    NOT NULL DEFAULT 0,
  review_count INTEGER NOT NULL DEFAULT 0,
  price_from   INTEGER NOT NULL DEFAULT 0,  -- VND
  tourism_types TEXT   DEFAULT NULL,     -- JSON array [{code, name, icon, priority}]
  admin_code   TEXT    DEFAULT NULL,     -- Mã hành chính 2 chữ số theo QĐ 19/2025/QĐ-TTg (giữ số 0 đầu)
  map_code     TEXT    DEFAULT NULL,     -- Mã bản đồ chuẩn (VN-HN, VN-HP, ...)
  official_name TEXT   DEFAULT NULL,     -- Tên hành chính đầy đủ (Thành phố ..., Tỉnh ...)
  former_provinces TEXT DEFAULT NULL,    -- JSON array các đơn vị hành chính trước sắp xếp 2025
  admin_source TEXT    DEFAULT NULL,     -- JSON nguồn pháp lý & mốc áp dụng
  is_active    INTEGER NOT NULL DEFAULT 1,
  created_at   TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  updated_at   TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- ============================================================
-- BẢNG: tourism_types (6 Loại hình du lịch chuẩn hóa)
-- ============================================================
CREATE TABLE IF NOT EXISTS tourism_types (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  code        TEXT UNIQUE NOT NULL,      -- SEA, MOU, ECO, HER, RIV, URB
  name        TEXT NOT NULL,
  icon        TEXT NOT NULL,
  description TEXT DEFAULT NULL,
  created_at  TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

-- ============================================================
-- BẢNG: destination_tourism_types (Liên kết n - n giữa điểm đến & loại hình)
-- ============================================================
CREATE TABLE IF NOT EXISTS destination_tourism_types (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  destination_id     INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  tourism_type_code  TEXT NOT NULL REFERENCES tourism_types(code) ON DELETE CASCADE,
  priority           INTEGER NOT NULL DEFAULT 1, -- 1: Chính (chủ đạo), 2: Phụ (tiềm năng/kết hợp)
  notes              TEXT DEFAULT NULL,
  UNIQUE(destination_id, tourism_type_code)
);

CREATE INDEX IF NOT EXISTS idx_dest_tourism_types_dest ON destination_tourism_types(destination_id);
CREATE INDEX IF NOT EXISTS idx_dest_tourism_types_code ON destination_tourism_types(tourism_type_code);

-- ============================================================
-- BẢNG: trips (Chuyến đi)
-- ============================================================
CREATE TABLE IF NOT EXISTS trips (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id           INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  destination_id    INTEGER REFERENCES destinations(id) ON DELETE SET NULL,
  title             TEXT    NOT NULL,
  destination       TEXT    NOT NULL,     -- tên điểm đến (text)
  starting_location TEXT    DEFAULT NULL,
  cover_image       TEXT    DEFAULT NULL,
  start_date        TEXT    DEFAULT NULL, -- ISO date YYYY-MM-DD
  end_date          TEXT    DEFAULT NULL,
  duration          INTEGER NOT NULL DEFAULT 1,
  total_budget      INTEGER NOT NULL DEFAULT 0,
  status            TEXT    NOT NULL DEFAULT 'planning'
                    CHECK(status IN ('planning','upcoming','ongoing','completed','cancelled')),
  is_public         INTEGER NOT NULL DEFAULT 0,
  participants      INTEGER NOT NULL DEFAULT 1,
  travel_style      TEXT    DEFAULT NULL,
  travel_pace       TEXT    DEFAULT NULL,
  interests         TEXT    DEFAULT NULL, -- JSON array
  notes             TEXT    DEFAULT NULL,
  days              TEXT    DEFAULT NULL, -- JSON (lịch trình từng ngày)
  version           INTEGER NOT NULL DEFAULT 1,
  created_at        TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  updated_at        TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- ============================================================
-- BẢNG: thiết lập lịch trình và yêu cầu lưu chuyến đi
-- ============================================================
CREATE TABLE IF NOT EXISTS trip_planner_settings (
  trip_id  INTEGER PRIMARY KEY REFERENCES trips(id) ON DELETE CASCADE,
  settings TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS trip_save_requests (
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id  TEXT NOT NULL,
  trip_id     INTEGER REFERENCES trips(id) ON DELETE SET NULL,
  fingerprint TEXT NOT NULL,
  PRIMARY KEY (user_id, request_id)
);

-- ============================================================
-- BẢNG: trip_activities (Hoạt động trong chuyến đi)
-- ============================================================
CREATE TABLE IF NOT EXISTS trip_activities (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  trip_id        INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  day_number     INTEGER NOT NULL DEFAULT 1,
  day_date       TEXT    DEFAULT NULL,    -- ISO date
  time_slot      TEXT    DEFAULT NULL,    -- HH:MM
  place          TEXT    NOT NULL,
  description    TEXT    DEFAULT NULL,
  type           TEXT    DEFAULT 'sightseeing'
                 CHECK(type IN ('transport','accommodation','food','sightseeing',
                                'adventure','culture','shopping','leisure','specialty','dac_san','other')),
  estimated_cost INTEGER NOT NULL DEFAULT 0,
  transport      TEXT    DEFAULT NULL,
  lat            REAL    DEFAULT NULL,
  lng            REAL    DEFAULT NULL,
  created_at     TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- ============================================================
-- BẢNG: trip_expenses (Chi phí thực tế chuyến đi)
-- ============================================================
CREATE TABLE IF NOT EXISTS trip_expenses (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  trip_id     INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  category    TEXT    NOT NULL,           -- Di chuyển, Ăn uống, Lưu trú...
  amount      INTEGER NOT NULL DEFAULT 0, -- VND
  description TEXT    DEFAULT NULL,
  date        TEXT    DEFAULT NULL,       -- ISO date
  created_at  TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- ============================================================
-- BẢNG: reviews (Đánh giá & nhận xét)
-- ============================================================
CREATE TABLE IF NOT EXISTS reviews (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id           INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  destination_id    INTEGER REFERENCES destinations(id) ON DELETE CASCADE,
  trip_id           INTEGER REFERENCES trips(id) ON DELETE SET NULL,
  rating            REAL    NOT NULL CHECK(rating >= 1 AND rating <= 5),
  title             TEXT    DEFAULT NULL,
  content           TEXT    NOT NULL,
  images            TEXT    DEFAULT NULL,    -- JSON array of URLs
  place_name        TEXT    DEFAULT NULL,
  place_id          TEXT    DEFAULT NULL,
  community_post_id INTEGER DEFAULT NULL,
  helpful_count     INTEGER NOT NULL DEFAULT 0,
  is_approved       INTEGER NOT NULL DEFAULT 1,
  created_at        TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  updated_at        TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- ============================================================
-- BẢNG: community_trips (Chuyến đi cộng đồng - chia sẻ công khai)
-- ============================================================
CREATE TABLE IF NOT EXISTS community_trips (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  trip_id         INTEGER REFERENCES trips(id) ON DELETE SET NULL,
  user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title           TEXT    NOT NULL,
  destinations    TEXT    NOT NULL,          -- JSON array
  destination_id  INTEGER DEFAULT NULL,
  place_name      TEXT    DEFAULT NULL,
  place_id        TEXT    DEFAULT NULL,
  cover_image     TEXT    DEFAULT NULL,
  images_json     TEXT    DEFAULT NULL,
  duration        INTEGER NOT NULL DEFAULT 1,
  total_budget    INTEGER NOT NULL DEFAULT 0,
  description     TEXT    DEFAULT NULL,
  content         TEXT    DEFAULT NULL,      -- Nội dung chi tiết bài viết / hỏi đáp
  post_type       TEXT    DEFAULT 'trip',    -- 'trip' | 'blog' | 'qa'
  category        TEXT    DEFAULT 'general', -- 'general' | 'beach' | 'mountain' | 'culture' | 'food' | 'tips'
  tags            TEXT    DEFAULT NULL,      -- JSON array
  rating          REAL    DEFAULT NULL,
  review_id       INTEGER DEFAULT NULL,
  visit_month     TEXT,
  province_ids    TEXT,                    -- Ordered, unique destination IDs at publication
  review_request  TEXT,
  moderation_note TEXT    DEFAULT NULL,
  likes           INTEGER NOT NULL DEFAULT 0,
  saves           INTEGER NOT NULL DEFAULT 0,
  views           INTEGER NOT NULL DEFAULT 0,
  is_featured     INTEGER NOT NULL DEFAULT 0,
  status          TEXT    DEFAULT 'published', -- 'published' | 'pending' | 'hidden' | 'deleted'
  created_at      TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  updated_at      TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- ============================================================
-- Quyền sao chép lịch trình riêng cho từng bài đánh giá
-- ============================================================
CREATE TABLE IF NOT EXISTS community_trip_shares (
  post_id INTEGER PRIMARY KEY REFERENCES community_trips(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id TEXT,
  schedule TEXT,
  UNIQUE(user_id, request_id)
);

-- BẢNG: community_likes (Lượt thích cộng đồng)
CREATE TABLE IF NOT EXISTS community_likes (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  community_trip_id  INTEGER NOT NULL REFERENCES community_trips(id) ON DELETE CASCADE,
  user_id            INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at         TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  UNIQUE(community_trip_id, user_id)
);

-- ============================================================
-- BẢNG: community_saves (Lưu chuyến đi cộng đồng)
-- ============================================================
CREATE TABLE IF NOT EXISTS community_saves (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  community_trip_id  INTEGER NOT NULL REFERENCES community_trips(id) ON DELETE CASCADE,
  user_id            INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at         TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  UNIQUE(community_trip_id, user_id)
);

-- ============================================================
-- BẢNG: news (Tin tức du lịch)
-- ============================================================
CREATE TABLE IF NOT EXISTS news (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  title          TEXT    NOT NULL,
  slug           TEXT    NOT NULL UNIQUE,
  summary        TEXT    DEFAULT NULL,
  content        TEXT    DEFAULT NULL,
  image_url      TEXT    DEFAULT NULL,
  category       TEXT    DEFAULT 'general',
  author         TEXT    DEFAULT 'Ban biên tập',
  view_count     INTEGER NOT NULL DEFAULT 0,
  is_published   INTEGER NOT NULL DEFAULT 1,
  published_at   TEXT    DEFAULT (datetime('now','localtime')),
  created_at     TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- ============================================================
-- BẢNG: ai_chat_logs (Lịch sử chat AI)
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_chat_logs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER REFERENCES users(id) ON DELETE SET NULL,
  session_id  TEXT    DEFAULT NULL,
  message     TEXT    NOT NULL,
  reply       TEXT    NOT NULL,
  trip_id     INTEGER REFERENCES trips(id) ON DELETE SET NULL,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- ============================================================
-- BẢNG: community_comments (Bình luận & Câu trả lời Q&A)
-- ============================================================
CREATE TABLE IF NOT EXISTS community_comments (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id    INTEGER NOT NULL REFERENCES community_trips(id) ON DELETE CASCADE,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content    TEXT    NOT NULL,
  is_answer  INTEGER NOT NULL DEFAULT 0,
  is_hidden  INTEGER NOT NULL DEFAULT 0,
  created_at TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- ============================================================
-- BẢNG: uploaded_images (Ảnh tải lên lưu trực tiếp trong SQLite)
-- ============================================================
CREATE TABLE IF NOT EXISTS uploaded_images (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  filename   TEXT    NOT NULL UNIQUE,
  mime_type  TEXT    NOT NULL,
  size_bytes INTEGER NOT NULL,
  data       BLOB    NOT NULL,
  user_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);
CREATE INDEX IF NOT EXISTS idx_uploaded_images_filename ON uploaded_images(filename);

-- ============================================================
-- BẢNG: user_travel_maps (Bản đồ du lịch Việt Nam theo người dùng)
-- ============================================================
CREATE TABLE IF NOT EXISTS user_travel_maps (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  province_code TEXT    NOT NULL,
  status        TEXT    NOT NULL CHECK(status IN ('visited', 'planning')),
  visited_date  TEXT    DEFAULT NULL,
  notes         TEXT    DEFAULT NULL,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  updated_at    TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  UNIQUE(user_id, province_code)
);

-- ============================================================
-- BẢNG: user_map_shares (Chia sẻ bản đồ công khai chỉ đọc)
-- ============================================================
CREATE TABLE IF NOT EXISTS user_map_shares (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  share_token   TEXT    NOT NULL UNIQUE,
  is_active     INTEGER NOT NULL DEFAULT 1,
  include_notes INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- ============================================================
-- BẢNG: user_world_maps (Bản đồ du lịch thế giới theo người dùng)
-- ============================================================
CREATE TABLE IF NOT EXISTS user_world_maps (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  country_code  TEXT    NOT NULL,
  status        TEXT    NOT NULL CHECK(status IN ('visited', 'planning')),
  visited_date  TEXT    DEFAULT NULL,
  notes         TEXT    DEFAULT NULL,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  updated_at    TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  UNIQUE(user_id, country_code)
);

-- ============================================================
-- BẢNG: user_favorites (Địa điểm yêu thích đã lưu của người dùng)
-- ============================================================
CREATE TABLE IF NOT EXISTS user_favorites (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  destination_id INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  created_at     TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
  UNIQUE(user_id, destination_id)
);

-- ============================================================
-- BẢNG: content_reports (Báo cáo vi phạm nội dung)
-- ============================================================
CREATE TABLE IF NOT EXISTS content_reports (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  reporter_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_type   TEXT    NOT NULL CHECK(item_type IN ('trip', 'post', 'review', 'comment')),
  item_id     INTEGER NOT NULL,
  reason      TEXT    NOT NULL,
  status      TEXT    NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'resolved', 'dismissed')),
  created_at  TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- ============================================================
-- BẢNG: sessions (Phiên đăng nhập phía Server)
-- ============================================================
CREATE TABLE IF NOT EXISTS sessions (
  id          TEXT    PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token       TEXT    NOT NULL UNIQUE,
  expires_at  TEXT    NOT NULL,
  user_agent  TEXT,
  ip_address  TEXT,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- ============================================================
-- BẢNG: audit_logs (Nhật ký kiểm toán quản trị)
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_id    INTEGER,
  action      TEXT    NOT NULL,
  target_type TEXT,
  target_id   INTEGER,
  details     TEXT,
  ip_address  TEXT,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
);

-- ============================================================
-- INDEX để tăng hiệu năng truy vấn
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_trips_user_id       ON trips(user_id);
CREATE INDEX IF NOT EXISTS idx_trips_status         ON trips(status);
CREATE INDEX IF NOT EXISTS idx_trips_is_public      ON trips(is_public);
CREATE INDEX IF NOT EXISTS idx_activities_trip_id   ON trip_activities(trip_id);
CREATE INDEX IF NOT EXISTS idx_expenses_trip_id     ON trip_expenses(trip_id);
CREATE INDEX IF NOT EXISTS idx_reviews_dest_id      ON reviews(destination_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user_id      ON reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_community_user_id    ON community_trips(user_id);
CREATE INDEX IF NOT EXISTS idx_news_slug            ON news(slug);
CREATE INDEX IF NOT EXISTS idx_destinations_cat     ON destinations(category);
CREATE INDEX IF NOT EXISTS idx_chat_user_id         ON ai_chat_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_token       ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id     ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_admin     ON audit_logs(admin_id);

-- ============================================================
-- BẢNG: candidate_places (Kho địa điểm ứng viên cho AI & Lập lịch)
-- ============================================================
CREATE TABLE IF NOT EXISTS candidate_places (
  place_id         TEXT PRIMARY KEY,
  name             TEXT NOT NULL,
  destination_id   INTEGER REFERENCES destinations(id) ON DELETE SET NULL,
  destination_name TEXT NOT NULL,
  category         TEXT NOT NULL, -- tham_quan, an_uong, ca_phe, vui_choi, nghi_ngoi, mua_sam, thu_gian, khac
  lat              REAL DEFAULT NULL,
  lng              REAL DEFAULT NULL,
  address          TEXT,
  avg_cost_vnd     INTEGER NOT NULL DEFAULT 0,
  avg_duration_min INTEGER NOT NULL DEFAULT 90,
  opening_hours    TEXT DEFAULT '07:00 - 22:00',
  best_time        TEXT DEFAULT 'Cả ngày',
  tags             TEXT DEFAULT '[]', -- JSON array
  rating           REAL NOT NULL DEFAULT 4.5,
  image_url        TEXT,
  description      TEXT,
  aliases          TEXT DEFAULT '[]',
  former_province  TEXT DEFAULT NULL,
  coord_status     TEXT NOT NULL DEFAULT 'missing',
  source_name      TEXT DEFAULT NULL,
  source_url       TEXT DEFAULT NULL,
  checked_at       TEXT DEFAULT NULL,
  record_origin    TEXT NOT NULL DEFAULT 'existing',
  tourism_url      TEXT DEFAULT NULL,
  is_active        INTEGER NOT NULL DEFAULT 1,
  created_at       TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  updated_at       TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE INDEX IF NOT EXISTS idx_candidate_places_dest ON candidate_places(destination_id);
CREATE INDEX IF NOT EXISTS idx_candidate_places_cat  ON candidate_places(category);
CREATE INDEX IF NOT EXISTS idx_candidate_places_name ON candidate_places(name);

