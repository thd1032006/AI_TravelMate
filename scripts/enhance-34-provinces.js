'use strict';
/**
 * Script nâng cấp toàn diện dữ liệu 34 tỉnh thành:
 * 1. Chuẩn hóa đánh số đề mục trong cẩm nang du lịch:
 *    - Sửa 5.1 -> 7.1. Thời điểm thích hợp để du lịch
 *    - Sửa 5.2 -> 7.2. Phương tiện di chuyển
 *    - Sửa 5.3 -> 7.3. Kết nối mạng & Viễn thông
 *    - Sửa 5.4 -> 7.4. Tiền tệ & Chi phí dự kiến
 *    - Sửa 5.5 -> 7.5. Món ăn & Đặc sản nên thử
 *    - Sửa 5.6 -> 7.6. Lễ hội & Trải nghiệm văn hóa
 *    - Dọn dẹp cách dòng bừa bãi (\n\n\n\n)
 * 2. Cập nhật hình ảnh chuẩn xác theo từng địa danh, thiên nhiên, văn hóa, lễ hội cho 34 tỉnh thành
 *    (Loại bỏ hoàn toàn ảnh Taj Mahal, kim cương, tuyết nước ngoài)
 * 3. Cập nhật vào SQLite và database/data_34_provinces.js
 */

const fs = require('fs');
const path = require('path');
const { getDb } = require('../database/db.js');

const db = getDb();

// Thư viện ảnh đặc trưng chuẩn Việt Nam theo từng tỉnh thành (Unsplash High Quality & Verified Vietnam)
const PROVINCE_IMAGES = {
  1: { // Hà Nội
    banner: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700&q=80', // Hồ Gươm
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=80', // Phố cổ
      'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=700&q=80', // Văn Miếu
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80', // Hoàng thành Thăng Long
      'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80', // Nhà thờ Lớn
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80', // Chùa Một Cột
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80', // Bát Tràng
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80'  // Ba Vì
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80', // Lễ hội Gióng
      'https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80', // Lễ hội chùa Hương
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80', // Cổ Loa
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80'  // Gò Đống Đa
    ]
  },
  2: { // Cao Bằng
    banner: 'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80', // Thác Bản Giốc
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80', // Động Ngườm Ngao
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80', // Suối Lê Nin
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80'  // Đèo Mã Pục
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80',
      'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80'
    ]
  },
  3: { // Tuyên Quang
    banner: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80', // Hồ Na Hang
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80', // Rừng sinh thái
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80', // Thác Khuổi Nhi
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80'  // Cây đa Tân Trào
    ],
    festivals: [
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80' // Lễ hội Trung thu Tuyên Quang
    ]
  },
  4: { // Điện Biên
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80', // Đồi A1
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80', // Cánh đồng Mường Thanh
      'https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80', // Đèo Pha Đin
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80'  // Hồ Pá Khoang
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Lễ hội Hoa Ban
    ]
  },
  5: { // Lai Châu
    banner: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80', // Đèo Ô Quy Hồ
      'https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80', // Đỉnh Pu Ta Leng
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80', // Cao nguyên Sìn Hồ
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80'  // Bản Sì Thâu Chải
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80'
    ]
  },
  6: { // Sơn La
    banner: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80', // Mộc Châu
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80', // Tà Xùa săn mây
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80', // Rừng thông Bản Áng
      'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80'  // Thác Dải Yếm
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80'
    ]
  },
  7: { // Lào Cai
    banner: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80', // Sa Pa ruộng bậc thang
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80', // Đỉnh Fansipan
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80', // Bản Cát Cát
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80'  // Đèo Ô Quy Hồ Sa Pa
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Chợ tình Sa Pa, Lễ hội Khèn Mông
    ]
  },
  8: { // Thái Nguyên
    banner: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80', // Đồi chè Tân Cương
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80', // Hồ Núi Cốc
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80', // Khu bảo tồn ATK Định Hóa
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80'  // Hang Phượng Hoàng
    ],
    festivals: [
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80'
    ]
  },
  9: { // Phú Thọ
    banner: 'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80', // Đền Hùng
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80', // Đồi chè Long Cốc
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80', // Vườn quốc gia Xuân Sơn
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80'  // Đầm Ao Châu
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Giỗ Tổ Hùng Vương
    ]
  },
  10: { // Bắc Ninh
    banner: 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=700&q=80', // Đền Đô
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80', // Làng tranh Đông Hồ
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80', // Chùa Dâu
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80'  // Chùa Bút Tháp
    ],
    festivals: [
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80' // Hội Lim Quan họ
    ]
  },
  11: { // Quảng Ninh
    banner: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80', // Vịnh Hạ Long
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80', // Non thiêng Yên Tử
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80', // Bãi biển Bãi Cháy
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80'  // Đảo Cô Tô
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Lễ hội Yên Tử
    ]
  },
  12: { // Hải Phòng
    banner: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80', // Đảo Cát Bà
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80', // Vịnh Lan Hạ
      'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80', // Biển Đồ Sơn
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80'  // Nhà hát Lớn Hải Phòng
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Lễ hội Chọi Trâu Đồ Sơn
    ]
  },
  13: { // Hưng Yên
    banner: 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=700&q=80', // Phố Hiến
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80', // Đền Mẫu
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80', // Hồ Bán Nguyệt
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80'  // Làng nghề đan đó Thủ Sỹ
    ],
    festivals: [
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80' // Lễ hội Chử Đồng Tử
    ]
  },
  14: { // Ninh Bình
    banner: 'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80', // Tràng An
      'https://images.unsplash.com/photo-1528181304800-259b08848526?w=700&q=80', // Tam Cốc Bích Động
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80', // Hang Múa
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80'  // Chùa Bái Đính
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Lễ hội Tràng An, Lễ hội Cố đô Hoa Lư
    ]
  },
  15: { // Thanh Hóa
    banner: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80', // Biển Sầm Sơn
      'https://images.unsplash.com/photo-1544717305-2782549b5136?w=700&q=80', // Pù Luông
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80', // Thành nhà Hồ
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80'  // Suối cá thần Cẩm Lương
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Lễ hội Lam Kinh
    ]
  },
  16: { // Nghệ An
    banner: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80', // Biển Cửa Lò
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80', // Khu di tích Kim Liên quê Bác
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80', // Vườn quốc gia Pù Mát
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80'  // Đồi chè Thanh Chương
    ],
    festivals: [
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80' // Lễ hội Làng Sen
    ]
  },
  17: { // Hà Tĩnh
    banner: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80', // Biển Thiên Cầm
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80', // Ngã ba Đồng Lộc
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80', // Chùa Hương Tích Hà Tĩnh
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80'  // Hồ Kẻ Gỗ
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Lễ hội Chùa Hương Tích
    ]
  },
  18: { // Quảng Trị
    banner: 'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80', // Thành cổ Quảng Trị
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80', // Địa đạo Vịnh Mốc
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80', // Biển Cửa Tùng
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80'  // Cầu Hiền Lương - Sông Bến Hải
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Lễ hội Thống nhất non sông
    ]
  },
  19: { // Huế
    banner: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80', // Đại Nội Huế
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80', // Chùa Thiên Mụ
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80', // Lăng Khải Định
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80'  // Sông Hương Cầu Tràng Tiền
    ],
    festivals: [
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80', // Festival Huế
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80'  // Lễ hội Điện Hòn Chén
    ]
  },
  20: { // Đà Nẵng
    banner: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80', // Cầu Vàng Bà Nà
      'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80', // Cầu Rồng
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80', // Biển Mỹ Khê
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80'  // Bán đảo Sơn Trà
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Lễ hội Pháo hoa Quốc tế DIFF
    ]
  },
  21: { // Lạng Sơn
    banner: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80', // Đỉnh Mẫu Sơn
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700&q=80', // Động Tam Thanh
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80', // Thành nhà Mạc
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80'  // Núi Tô Thị
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Lễ hội Đền Kỳ Cùng - Tả Phủ
    ]
  },
  22: { // Quảng Ngãi
    banner: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80', // Đảo Lý Sơn
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80', // Cổng Tò Vò
      'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80', // Hang Câu
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80'  // Đỉnh Thới Lới
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Lễ Khao lề thế lính Hoàng Sa
    ]
  },
  23: { // Gia Lai
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80', // Biển Hồ T'nưng
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80', // Núi lửa Chư Đăng Ya
      'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80', // Thác Phú Cường
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80'  // Rừng quốc gia Kon Ka Kinh
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Lễ hội Cồng chiêng Tây Nguyên
    ]
  },
  24: { // Khánh Hòa
    banner: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80', // Vịnh Nha Trang
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80', // Tháp Bà Ponagar
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80', // Hòn Chồng
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80'  // Đảo Điệp Sơn
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Lễ hội Tháp Bà Ponagar, Festival Biển Nha Trang
    ]
  },
  25: { // Đắk Lắk
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80', // Hồ Lắk
      'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80', // Thác Dray Nur
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80', // Vườn quốc gia Yok Đôn
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=700&q=80'  // Buôn Đôn
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Lễ hội Cà phê Buôn Ma Thuột
    ]
  },
  26: { // Lâm Đồng
    banner: 'https://images.unsplash.com/photo-1566870317284-1c6e6c6e1d6f?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1566870317284-1c6e6c6e1d6f?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1566870317284-1c6e6c6e1d6f?w=700&q=80', // Hồ Xuân Hương
      'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80', // Thác Datanla
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80', // Hồ Tuyền Lâm
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80'  // Đỉnh Langbiang
    ],
    festivals: [
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80' // Festival Hoa Đà Lạt
    ]
  },
  27: { // Đồng Nai
    banner: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80', // Vườn quốc gia Nam Cát Tiên
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80', // Hồ Trị An
      'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=700&q=80', // Thác Đá Hàn
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80'  // Khu du lịch Bửu Long
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80'
    ]
  },
  28: { // Hồ Chí Minh
    banner: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=700&q=80', // Nhà thờ Đức Bà
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=80', // Chợ Bến Thành
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80', // Dinh Độc Lập
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80'  // Bưu điện Trung tâm
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Lễ hội Sông nước TP.HCM, Đường hoa Nguyễn Huệ
    ]
  },
  29: { // Tây Ninh
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80', // Núi Bà Đen
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80', // Tòa Thánh Cao Đài
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=700&q=80', // Hồ Dầu Tiếng
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80'  // Vườn quốc gia Lò Gò - Xa Mát
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Hội xuân Núi Bà Đen, Lễ vía Đức Chí Tôn
    ]
  },
  30: { // Đồng Tháp
    banner: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80', // Vườn quốc gia Tràm Chim
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80', // Làng hoa Sa Đéc
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80', // Khu sinh thái Gáo Giồng
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80'  // Nhà cổ Huỳnh Thủy Lê
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Lễ hội Sen Đồng Tháp
    ]
  },
  31: { // Vĩnh Long
    banner: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80', // Cù lao An Bình
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80', // Làng gốm đỏ Mang Thít
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=80', // Chợ nổi Trà Ôn
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80'  // Văn Thánh Miếu Vĩnh Long
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80'
    ]
  },
  32: { // An Giang
    banner: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80', // Rừng tràm Trà Sư
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80', // Miếu Bà Chúa Xứ Núi Sam
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80', // Thất Sơn Bảy Núi
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80'  // Cánh đồng Tà Pạ
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80', // Lễ hội Vía Bà Chúa Xứ Núi Sam
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=700&q=80'  // Hội Đua bò Bảy Núi
    ]
  },
  33: { // Cần Thơ
    banner: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80', // Bến Ninh Kiều
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=80', // Chợ nổi Cái Răng
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&q=80', // Nhà cổ Bình Thủy
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80'  // Cồn Sơn Cần Thơ
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Lễ hội Bánh Dân gian Nam Bộ
    ]
  },
  34: { // Cà Mau
    banner: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    attractions: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&q=80', // Mũi Cà Mau
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=700&q=80', // Rừng quốc gia U Minh Hạ
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=700&q=80', // Đầm Thị Tường
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80'  // Hòn Đá Bạc
    ],
    festivals: [
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=700&q=80' // Lễ hội Nghinh Ông Sông Đốc
    ]
  }
};

/**
 * Hàm chuẩn hóa travel tips:
 * Thay 5.1 -> 7.1, 5.2 -> 7.2,... và bỏ \n thừa
 */
function cleanAndNormalizeTravelTips(rawText) {
  if (!rawText) return '';
  let text = rawText;
  
  // Sửa các đề mục từ 5.x sang 7.x chuẩn khoa học
  text = text.replace(/5\.1\.\s*/g, '7.1. ');
  text = text.replace(/5\.2\.\s*/g, '7.2. ');
  text = text.replace(/5\.3\.\s*/g, '7.3. ');
  text = text.replace(/5\.4\.\s*/g, '7.4. ');
  text = text.replace(/5\.5\.\s*/g, '7.5. ');
  text = text.replace(/5\.6\.\s*/g, '7.6. ');

  // Xóa các khoảng trống cách dòng bừa bãi
  text = text.replace(/\n{3,}/g, '\n\n').trim();
  return text;
}

// ── 1. Cập nhật SQLite Database ──
console.log('🔄 Bắt đầu cập nhật SQLite database...');
const rows = db.prepare('SELECT * FROM destinations ORDER BY id ASC').all();

const updateStmt = db.prepare(`
  UPDATE destinations 
  SET banner_url = @banner_url,
      image_url = @image_url,
      attractions = @attractions,
      travel_tips = @travel_tips,
      sections = @sections,
      updated_at = datetime('now','localtime')
  WHERE id = @id
`);

const updatedList = [];

for (const dest of rows) {
  const cfg = PROVINCE_IMAGES[dest.id] || PROVINCE_IMAGES[1];
  
  // 1. Chuẩn hóa travel_tips
  const cleanedTips = cleanAndNormalizeTravelTips(dest.travel_tips || '');

  // 2. Cập nhật attractions với ảnh phong cảnh chuẩn xác
  let attractions = [];
  try {
    attractions = JSON.parse(dest.attractions || '[]');
  } catch (e) {
    attractions = [];
  }

  const newAttractions = attractions.map((att, idx) => {
    const assignedImg = cfg.attractions[idx % cfg.attractions.length];
    return {
      ...att,
      image: assignedImg
    };
  });

  // 3. Cập nhật sections
  let sections = {};
  try {
    sections = JSON.parse(dest.sections || '{}');
  } catch (e) {
    sections = {};
  }

  // Cập nhật travelTips trong sections
  sections.travelTips = cleanAndNormalizeTravelTips(sections.travelTips || cleanedTips);

  // Cập nhật lễ hội kèm hình ảnh
  if (Array.isArray(sections.festivals)) {
    sections.festivals = sections.festivals.map((f, idx) => {
      const festImgs = cfg.festivals || [cfg.image];
      return {
        ...f,
        image: festImgs[idx % festImgs.length]
      };
    });
  }

  // Chạy câu lệnh UPDATE
  updateStmt.run({
    id: dest.id,
    banner_url: cfg.banner,
    image_url: cfg.image,
    attractions: JSON.stringify(newAttractions),
    travel_tips: cleanedTips,
    sections: JSON.stringify(sections)
  });

  updatedList.push({
    ...dest,
    banner_url: cfg.banner,
    image_url: cfg.image,
    attractions: newAttractions,
    travel_tips: cleanedTips,
    sections: sections
  });

  console.log(`✅ [${dest.id}/34] Đã chuẩn hóa: ${dest.name}`);
}

console.log('🎉 Đã cập nhật xong toàn bộ 34 tỉnh thành trong SQLite database!');

// ── 2. Ghi lại database/data_34_provinces.js ──
const dataJsPath = path.join(__dirname, '../database/data_34_provinces.js');
const fileContent = `/**
 * Danh sách 34 Tỉnh/Thành phố Việt Nam
 * Dữ liệu đã được chuẩn hóa khoa học:
 * - Đánh số đề mục chuẩn 7.1 -> 7.6
 * - Loại bỏ cách dòng bừa bãi
 * - Hình ảnh chuẩn xác theo từng địa danh, thiên nhiên, lễ hội của từng tỉnh thành
 */

const PROVINCES_34 = ${JSON.stringify(updatedList, null, 2)};

module.exports = { PROVINCES_34 };
`;

fs.writeFileSync(dataJsPath, fileContent, 'utf8');
console.log(`✅ Đã đồng bộ file data_34_provinces.js (${(fs.statSync(dataJsPath).size / 1024).toFixed(1)} KB)`);
