'use strict';
/**
 * Script migration bảng phân loại 6 loại hình du lịch cho 34 tỉnh thành
 * Dựa trên file TravelMate_Phan_loai_6_loai_hinh_du_lich_34_tinh_thanh.docx
 */

const { getDb } = require('../database/db');

const db = getDb();

console.log('🚀 Bắt đầu cập nhật database loại hình du lịch...');

// 1. Tạo bảng tourism_types nếu chưa có
db.exec(`
  CREATE TABLE IF NOT EXISTS tourism_types (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    code        TEXT UNIQUE NOT NULL,
    name        TEXT NOT NULL,
    icon        TEXT NOT NULL,
    description TEXT DEFAULT NULL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now','localtime'))
  );

  CREATE TABLE IF NOT EXISTS destination_tourism_types (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    destination_id     INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    tourism_type_code  TEXT NOT NULL REFERENCES tourism_types(code) ON DELETE CASCADE,
    priority           INTEGER NOT NULL DEFAULT 1, -- 1: Chính, 2: Phụ
    notes              TEXT DEFAULT NULL,
    UNIQUE(destination_id, tourism_type_code)
  );

  CREATE INDEX IF NOT EXISTS idx_dest_tourism_types_dest ON destination_tourism_types(destination_id);
  CREATE INDEX IF NOT EXISTS idx_dest_tourism_types_code ON destination_tourism_types(tourism_type_code);
`);

// 2. Thêm cột tourism_types vào bảng destinations nếu chưa có (dưới dạng JSON để truy vấn nhanh)
try {
  const columns = db.pragma('table_info(destinations)');
  const hasCol = columns.some(c => c.name === 'tourism_types');
  if (!hasCol) {
    db.exec(`ALTER TABLE destinations ADD COLUMN tourism_types TEXT DEFAULT NULL;`);
    console.log('✅ Đã thêm cột tourism_types vào bảng destinations');
  }
} catch (e) {
  console.log('Lưu ý cột tourism_types:', e.message);
}

// 3. Seed dữ liệu 6 loại hình du lịch
const tourismTypesData = [
  { code: 'SEA', name: 'Biển & Hải đảo', icon: '🏖️', description: 'Du lịch tắm biển, nghỉ dưỡng resort ven biển, lặn ngắm san hô, thể thao biển, hải đảo' },
  { code: 'MOU', name: 'Núi & Cao nguyên', icon: '🏔️', description: 'Du lịch khí hậu mát mẻ, săn mây, trekking, dù lượn, ruộng bậc thang, cảnh quan đèo núi' },
  { code: 'ECO', name: 'Khám phá & Sinh thái', icon: '🌿', description: 'Du lịch Vườn quốc gia, khám phá hang động, du lịch cộng đồng (homestay), nông nghiệp sinh thái' },
  { code: 'HER', name: 'Di sản & Văn hóa', icon: '🏛️', description: 'Di tích lịch sử, đền chùa tâm linh, kiến trúc cổ, làng nghề truyền thống, lễ hội dân gian' },
  { code: 'RIV', name: 'Sông nước & Miệt vườn', icon: '🚤', description: 'Chợ nổi, chèo thuyền ngắm cảnh sông rạch, tham quan vườn cây ăn trái, trải nghiệm đời sống miệt vườn' },
  { code: 'URB', name: 'Đô thị & Giải trí', icon: '🏙️', description: 'Vui chơi giải trí tổng hợp, công viên chủ đề (theme park), bar/pub, phố đi bộ, hội nghị MICE, trung tâm mua sắm, ẩm thực đêm' }
];

const insertType = db.prepare(`
  INSERT INTO tourism_types (code, name, icon, description)
  VALUES (@code, @name, @icon, @description)
  ON CONFLICT(code) DO UPDATE SET
    name = excluded.name,
    icon = excluded.icon,
    description = excluded.description
`);

tourismTypesData.forEach(t => insertType.run(t));
console.log('✅ Đã cập nhật 6 loại hình du lịch vào tourism_types');

// 4. Ma trận phân loại 34 tỉnh thành từ tài liệu người dùng
// 1: Chính (Thế mạnh chủ đạo), 2: Phụ (Tiềm năng kết hợp)
const matrix = {
  1:  { HER: 1, URB: 1, ECO: 2 },                         // Hà Nội
  2:  { MOU: 1, ECO: 1, HER: 1 },                         // Cao Bằng
  3:  { MOU: 1, ECO: 1, HER: 1 },                         // Tuyên Quang
  4:  { MOU: 1, HER: 1, ECO: 2 },                         // Điện Biên
  5:  { MOU: 1, ECO: 1, HER: 2 },                         // Lai Châu
  6:  { MOU: 1, ECO: 1, HER: 1 },                         // Sơn La
  7:  { MOU: 1, ECO: 1, HER: 1 },                         // Lào Cai
  8:  { ECO: 1, HER: 1, MOU: 2 },                         // Thái Nguyên
  9:  { MOU: 1, ECO: 1, HER: 1 },                         // Phú Thọ
  10: { HER: 1 },                                         // Bắc Ninh
  11: { SEA: 1, ECO: 1, HER: 1, URB: 1 },                 // Quảng Ninh
  12: { SEA: 1, ECO: 1, HER: 1, URB: 1 },                 // Hải Phòng
  13: { HER: 1 },                                         // Hưng Yên
  14: { ECO: 1, HER: 1, URB: 2 },                         // Ninh Bình
  15: { SEA: 1, MOU: 1, ECO: 1, HER: 1 },                 // Thanh Hóa
  16: { SEA: 1, ECO: 1, HER: 1, MOU: 2 },                 // Nghệ An
  17: { SEA: 1, HER: 1, ECO: 2 },                         // Hà Tĩnh
  18: { SEA: 1, ECO: 1, HER: 1, MOU: 2 },                 // Quảng Trị
  19: { SEA: 1, ECO: 1, HER: 1, URB: 2 },                 // Huế
  20: { SEA: 1, MOU: 1, ECO: 1, HER: 1, URB: 1 },         // Đà Nẵng
  21: { MOU: 1, ECO: 1, HER: 1 },                         // Lạng Sơn
  22: { SEA: 1, MOU: 1, ECO: 1, HER: 1 },                 // Quảng Ngãi
  23: { SEA: 1, MOU: 1, ECO: 1, HER: 1 },                 // Gia Lai (Bình Định sáp nhập -> biển Quy Nhơn)
  24: { SEA: 1, ECO: 1, HER: 1, URB: 1, MOU: 2 },         // Khánh Hòa
  25: { SEA: 1, MOU: 1, ECO: 1, HER: 1 },                 // Đắk Lắk (Phú Yên sáp nhập -> biển Tuy Hòa)
  26: { SEA: 1, MOU: 1, ECO: 1, HER: 1, URB: 2 },         // Lâm Đồng (Bình Thuận sáp nhập -> biển Mũi Né)
  27: { ECO: 1, MOU: 2, HER: 2 },                         // Đồng Nai
  28: { SEA: 1, HER: 1, URB: 1, ECO: 2 },                 // TP. Hồ Chí Minh (Bà Rịa Vũng Tàu sáp nhập)
  29: { ECO: 1, HER: 1, MOU: 2 },                         // Tây Ninh
  30: { ECO: 1, HER: 1, RIV: 1 },                         // Đồng Tháp
  31: { HER: 1, RIV: 1, ECO: 2 },                         // Vĩnh Long
  32: { SEA: 1, ECO: 1, HER: 1, MOU: 2, RIV: 2 },         // An Giang (Kiên Giang sáp nhập -> Phú Quốc)
  33: { RIV: 1, URB: 1, ECO: 2, HER: 2 },                 // Cần Thơ
  34: { ECO: 1, SEA: 2, HER: 2, RIV: 2 }                  // Cà Mau
};

// Clear existing mappings
db.prepare('DELETE FROM destination_tourism_types').run();

const insertDestType = db.prepare(`
  INSERT INTO destination_tourism_types (destination_id, tourism_type_code, priority)
  VALUES (?, ?, ?)
`);

const updateDestJSON = db.prepare(`
  UPDATE destinations SET tourism_types = ? WHERE id = ?
`);

const typeMap = {};
tourismTypesData.forEach(t => { typeMap[t.code] = t; });

let count = 0;
for (const [destId, types] of Object.entries(matrix)) {
  const jsonArr = [];
  for (const [code, priority] of Object.entries(types)) {
    insertDestType.run(Number(destId), code, priority);
    jsonArr.push({
      code,
      name: typeMap[code].name,
      icon: typeMap[code].icon,
      priority // 1: Chính, 2: Phụ
    });
    count++;
  }
  updateDestJSON.run(JSON.stringify(jsonArr), Number(destId));
}

console.log(`✅ Đã thêm ${count} liên kết loại hình du lịch cho 34 tỉnh thành.`);
console.log('🎉 Hoàn tất migration!');
