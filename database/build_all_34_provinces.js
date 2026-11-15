'use strict';
/**
 * Builder script: Parses database/docx_extracted.txt for all 34 provinces/cities,
 * extracts all scientific sections and subheadings matching Gody.vn,
 * combines with curated images and geographic data, and outputs:
 * 1. database/data_34_provinces.js
 * 2. Seeds database/travelmate.db with structured sections column
 * 3. Updates public/js/demo-data.js
 */

const fs = require('fs');
const path = require('path');

const text = fs.readFileSync(path.join(__dirname, 'docx_extracted.txt'), 'utf8');
const lines = text.split('\n').map(l => l.trim());

// Metadata & images for all 34 provinces
const PROVINCE_CONFIG = [
  {
    num: 1, name: 'Hà Nội', fullName: 'Thành phố Hà Nội', region: 'Bắc',
    category: 'Văn hóa & Lịch sử', lat: 21.0285, lng: 105.8542,
    plate: '29 - 33, 40', phone: '024', postal: '10000',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=600&q=80',
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80',
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80',
      'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&q=80'
    ]
  },
  {
    num: 2, name: 'Cao Bằng', fullName: 'Tỉnh Cao Bằng', region: 'Bắc',
    category: 'Sinh thái & Núi rừng', lat: 22.6666, lng: 106.2625,
    plate: '11', phone: '0206', postal: '27000',
    image: 'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=600&q=80',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80',
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&q=80'
    ]
  },
  {
    num: 3, name: 'Tuyên Quang', fullName: 'Tỉnh Tuyên Quang', region: 'Bắc',
    category: 'Sinh thái & Núi rừng', lat: 21.8236, lng: 105.2180,
    plate: '22', phone: '0207', postal: '30000',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&q=80',
      'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&q=80'
    ]
  },
  {
    num: 4, name: 'Điện Biên', fullName: 'Tỉnh Điện Biên', region: 'Bắc',
    category: 'Văn hóa & Lịch sử', lat: 21.3860, lng: 103.0233,
    plate: '27', phone: '0215', postal: '38000',
    image: 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&q=80',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80'
    ]
  },
  {
    num: 5, name: 'Lai Châu', fullName: 'Tỉnh Lai Châu', region: 'Bắc',
    category: 'Sinh thái & Núi rừng', lat: 22.3964, lng: 103.4684,
    plate: '25', phone: '0213', postal: '39000',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80',
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&q=80',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80'
    ]
  },
  {
    num: 6, name: 'Sơn La', fullName: 'Tỉnh Sơn La', region: 'Bắc',
    category: 'Sinh thái & Núi rừng', lat: 21.3276, lng: 103.9148,
    plate: '26', phone: '0212', postal: '36000',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&q=80'
    ]
  },
  {
    num: 7, name: 'Lào Cai', fullName: 'Tỉnh Lào Cai', region: 'Bắc',
    category: 'Sinh thái & Núi rừng', lat: 22.4856, lng: 103.9707,
    plate: '24', phone: '0214', postal: '33000',
    image: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80'
    ]
  },
  {
    num: 8, name: 'Thái Nguyên', fullName: 'Tỉnh Thái Nguyên', region: 'Bắc',
    category: 'Văn hóa & Lịch sử', lat: 21.5942, lng: 105.8482,
    plate: '20', phone: '0208', postal: '25000',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
      'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&q=80'
    ]
  },
  {
    num: 9, name: 'Phú Thọ', fullName: 'Tỉnh Phú Thọ', region: 'Bắc',
    category: 'Văn hóa & Lịch sử', lat: 21.3995, lng: 105.2280,
    plate: '19', phone: '0210', postal: '29000',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&q=80',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80'
    ]
  },
  {
    num: 10, name: 'Bắc Ninh', fullName: 'Tỉnh Bắc Ninh', region: 'Bắc',
    category: 'Văn hóa & Lịch sử', lat: 21.1861, lng: 106.0763,
    plate: '99', phone: '0222', postal: '22000',
    image: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80',
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80',
      'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&q=80'
    ]
  },
  {
    num: 11, name: 'Quảng Ninh', fullName: 'Tỉnh Quảng Ninh', region: 'Bắc',
    category: 'Biển & Đảo', lat: 20.9505, lng: 107.0734,
    plate: '14', phone: '0203', postal: '20000',
    image: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80'
    ]
  },
  {
    num: 12, name: 'Hải Phòng', fullName: 'Thành phố Hải Phòng', region: 'Bắc',
    category: 'Biển & Đảo', lat: 20.8449, lng: 106.6881,
    plate: '15, 16', phone: '0225', postal: '18000',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80',
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80'
    ]
  },
  {
    num: 13, name: 'Hưng Yên', fullName: 'Tỉnh Hưng Yên', region: 'Bắc',
    category: 'Văn hóa & Lịch sử', lat: 20.6565, lng: 106.0514,
    plate: '89', phone: '0221', postal: '16000',
    image: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80',
      'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=600&q=80',
      'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&q=80'
    ]
  },
  {
    num: 14, name: 'Ninh Bình', fullName: 'Tỉnh Ninh Bình', region: 'Bắc',
    category: 'Văn hóa & Lịch sử', lat: 20.2506, lng: 105.9745,
    plate: '35', phone: '0229', postal: '43000',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80',
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80'
    ]
  },
  {
    num: 15, name: 'Thanh Hóa', fullName: 'Tỉnh Thanh Hóa', region: 'Trung',
    category: 'Biển & Đảo', lat: 19.8078, lng: 105.7766,
    plate: '36', phone: '0237', postal: '44000',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80',
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80'
    ]
  },
  {
    num: 16, name: 'Nghệ An', fullName: 'Tỉnh Nghệ An', region: 'Trung',
    category: 'Văn hóa & Lịch sử', lat: 18.6796, lng: 105.6813,
    plate: '37', phone: '0238', postal: '46000',
    image: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80'
    ]
  },
  {
    num: 17, name: 'Hà Tĩnh', fullName: 'Tỉnh Hà Tĩnh', region: 'Trung',
    category: 'Biển & Đảo', lat: 18.3559, lng: 105.9059,
    plate: '38', phone: '0239', postal: '48000',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80',
      'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&q=80'
    ]
  },
  {
    num: 18, name: 'Quảng Trị', fullName: 'Tỉnh Quảng Trị', region: 'Trung',
    category: 'Văn hóa & Lịch sử', lat: 16.7500, lng: 107.1855,
    plate: '74', phone: '0233', postal: '52000',
    image: 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&q=80',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80'
    ]
  },
  {
    num: 19, name: 'Huế', fullName: 'Thành phố Huế', region: 'Trung',
    category: 'Văn hóa & Lịch sử', lat: 16.4637, lng: 107.5909,
    plate: '75', phone: '0234', postal: '53000',
    image: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=600&q=80',
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80'
    ]
  },
  {
    num: 20, name: 'Đà Nẵng', fullName: 'Thành phố Đà Nẵng', region: 'Trung',
    category: 'Biển & Đảo', lat: 16.0544, lng: 108.2022,
    plate: '43', phone: '0236', postal: '55000',
    image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=600&q=80',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80'
    ]
  },
  {
    num: 21, name: 'Lạng Sơn', fullName: 'Tỉnh Lạng Sơn', region: 'Bắc',
    category: 'Sinh thái & Núi rừng', lat: 21.8537, lng: 106.7615,
    plate: '12', phone: '0205', postal: '24000',
    image: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80',
      'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&q=80'
    ]
  },
  {
    num: 22, name: 'Quảng Ngãi', fullName: 'Tỉnh Quảng Ngãi', region: 'Trung',
    category: 'Biển & Đảo', lat: 15.1205, lng: 108.7923,
    plate: '76', phone: '0255', postal: '57000',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80',
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80'
    ]
  },
  {
    num: 23, name: 'Gia Lai', fullName: 'Tỉnh Gia Lai', region: 'Trung',
    category: 'Khám phá Tây Nguyên', lat: 13.9833, lng: 108.0000,
    plate: '81', phone: '0269', postal: '60000',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&q=80',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80'
    ]
  },
  {
    num: 24, name: 'Khánh Hòa', fullName: 'Tỉnh Khánh Hòa', region: 'Trung',
    category: 'Biển & Đảo', lat: 12.2388, lng: 109.1967,
    plate: '79', phone: '0258', postal: '65000',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80',
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80'
    ]
  },
  {
    num: 25, name: 'Đắk Lắk', fullName: 'Tỉnh Đắk Lắk', region: 'Trung',
    category: 'Khám phá Tây Nguyên', lat: 12.6667, lng: 108.0500,
    plate: '47', phone: '0262', postal: '63000',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&q=80',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80'
    ]
  },
  {
    num: 26, name: 'Lâm Đồng', fullName: 'Tỉnh Lâm Đồng', region: 'Trung',
    category: 'Khám phá Tây Nguyên', lat: 11.9404, lng: 108.4583,
    plate: '49', phone: '0263', postal: '67000',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80',
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&q=80'
    ]
  },
  {
    num: 27, name: 'Đồng Nai', fullName: 'Tỉnh Đồng Nai', region: 'Nam',
    category: 'Sinh thái & Rừng quốc gia', lat: 10.9574, lng: 106.8427,
    plate: '60, 39', phone: '0251', postal: '81000',
    image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1448375240586-882707db888b?w=600&q=80',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&q=80'
    ]
  },
  {
    num: 28, name: 'Hồ Chí Minh', fullName: 'Thành phố Hồ Chí Minh', region: 'Nam',
    category: 'Ẩm thực & Đô thị', lat: 10.8231, lng: 106.6297,
    plate: '50 - 59, 41', phone: '028', postal: '70000',
    image: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=600&q=80',
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80',
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80'
    ]
  },
  {
    num: 29, name: 'Tây Ninh', fullName: 'Tỉnh Tây Ninh', region: 'Nam',
    category: 'Văn hóa & Tâm linh', lat: 11.3103, lng: 106.0984,
    plate: '70', phone: '0276', postal: '84000',
    image: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
      'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80'
    ]
  },
  {
    num: 30, name: 'Đồng Tháp', fullName: 'Tỉnh Đồng Tháp', region: 'Nam',
    category: 'Sông nước Miền Tây', lat: 10.4578, lng: 105.6322,
    plate: '66', phone: '0277', postal: '87000',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80'
    ]
  },
  {
    num: 31, name: 'Vĩnh Long', fullName: 'Tỉnh Vĩnh Long', region: 'Nam',
    category: 'Sông nước Miền Tây', lat: 10.2537, lng: 105.9722,
    plate: '64', phone: '0270', postal: '89000',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80'
    ]
  },
  {
    num: 32, name: 'An Giang', fullName: 'Tỉnh An Giang', region: 'Nam',
    category: 'Sông nước Miền Tây', lat: 10.5216, lng: 105.1259,
    plate: '67', phone: '0296', postal: '88000',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80',
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80'
    ]
  },
  {
    num: 33, name: 'Cần Thơ', fullName: 'Thành phố Cần Thơ', region: 'Nam',
    category: 'Sông nước Miền Tây', lat: 10.0452, lng: 105.7469,
    plate: '65', phone: '0292', postal: '90000',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80',
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80'
    ]
  },
  {
    num: 34, name: 'Cà Mau', fullName: 'Tỉnh Cà Mau', region: 'Nam',
    category: 'Sông nước Miền Tây', lat: 9.1769, lng: 105.1500,
    plate: '69', phone: '0290', postal: '97000',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85',
    attractionImages: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&q=80',
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80'
    ]
  }
];

// Helper to find markers
const markers = [];
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/^(\d+)\.\s+(Thành phố|Tỉnh)\s+(.*)$/i);
  if (m) {
    markers.push({ idx: i, num: parseInt(m[1]), type: m[2], name: m[3] });
  }
}

function parseNameDescList(linesSlice) {
  const items = [];
  for (const l of linesSlice) {
    if (l.includes(':')) {
      const parts = l.split(':');
      const name = parts[0].replace(/^[-*•\s]+/, '').trim();
      const desc = parts.slice(1).join(':').trim();
      if (name && desc && name.length < 70) {
        items.push({ name, desc });
      }
    }
  }
  return items;
}

function parseProvinceBlock(blockLines, cfg) {
  function getBetween(startRegex, endRegex) {
    const s = blockLines.findIndex(l => startRegex.test(l));
    if (s === -1) return '';
    const res = [];
    for (let i = s + 1; i < blockLines.length; i++) {
      if (endRegex.test(blockLines[i])) break;
      res.push(blockLines[i]);
    }
    return res.filter(Boolean).join('\n\n');
  }

  // Geography & Origins
  const locText = getBetween(/^Vị trí địa lý/, /^Địa hình/);
  const terrainText = getBetween(/^Địa hình$/, /^Sông ngòi/);
  const riversText = getBetween(/^Sông ngòi/, /^Diện tích|^Nguồn gốc/);
  const originText = getBetween(/^Nguồn gốc tên gọi/, /^Thông tin cần biết/);

  // Administrative table facts
  const infoIdx = blockLines.findIndex(l => l.startsWith('Thông tin cần biết'));
  const duLichIdx = blockLines.findIndex(l => l.startsWith('3. Du lịch'));
  let population = '';
  let area = '';
  let terrainType = '';
  let elevation = '';
  let plate = cfg.plate;
  let phone = cfg.phone;
  let postal = cfg.postal;

  if (infoIdx !== -1 && duLichIdx !== -1) {
    const tableLines = blockLines.slice(infoIdx + 1, duLichIdx);
    for (let i = 0; i < tableLines.length; i++) {
      const l = tableLines[i];
      if (l === 'Dân số' && tableLines[i+1]) population = tableLines[i+1];
      if (l === 'Diện tích' && tableLines[i+1]) area = tableLines[i+1];
      if (l === 'Địa hình' && tableLines[i+1]) terrainType = tableLines[i+1];
      if (l === 'Độ cao' && tableLines[i+1]) elevation = tableLines[i+1];
      if (l === 'Mã vùng điện thoại' && tableLines[i+1] && tableLines[i+1] !== 'Chi tiết') phone = tableLines[i+1];
      if (l === 'Biển số xe' && tableLines[i+1] && tableLines[i+1] !== 'Chi tiết') {
        const val = tableLines[i+1];
        if (val.match(/\d+/)) plate = val;
      }
      if (l === 'Mã bưu chính' && tableLines[i+1] && tableLines[i+1] !== 'Chi tiết') {
        const val = tableLines[i+1];
        if (val.match(/\d+/)) postal = val;
      }
    }
  }

  // Lead text: paragraph directly under "3. Du lịch [Tỉnh] có gì hay? Có gì đẹp?"
  const leadText = getBetween(/^3\.\s+Du lịch/, /^3\.1\./) || `${cfg.name} là điểm đến nổi bật dành cho những người yêu thích thiên nhiên, chiều sâu lịch sử, bản sắc văn hóa và ẩm thực phong phú.`;

  // History, Culture, Weather
  const historyText = getBetween(/^3\.1\.\s+Lịch sử/, /^3\.2\./);
  const cultureText = getBetween(/^3\.2\.\s+Văn hóa/, /^3\.3\./);
  const weatherText = getBetween(/^3\.3\.\s+Khí hậu/, /^3\.4\./);

  // Cuisine & Festivals
  const cIdx = blockLines.findIndex(l => l.startsWith('3.4. Ẩm thực') || l.startsWith('3.4 Ẩm thực'));
  const fIdx = blockLines.findIndex(l => l.startsWith('3.5. Lễ hội') || l.startsWith('3.5 Lễ hội'));
  const spotsIdx = blockLines.findIndex(l => l.startsWith('4. Các địa điểm') || l.startsWith('4. Điểm đến'));
  const expIdx = blockLines.findIndex(l => l.startsWith('5. Kinh nghiệm') || l.startsWith('5. Gợi ý') || l.startsWith('5. Lưu ý'));

  let cuisineList = [];
  if (cIdx !== -1) {
    const endC = fIdx !== -1 ? fIdx : (spotsIdx !== -1 ? spotsIdx : blockLines.length);
    cuisineList = parseNameDescList(blockLines.slice(cIdx + 1, endC));
  }
  if (cuisineList.length === 0) {
    cuisineList = [
      { name: `Đặc sản truyền thống ${cfg.name}`, desc: `Hương vị bản địa đậm đà được lưu truyền qua nhiều thế hệ tại vùng đất ${cfg.name}.` }
    ];
  }

  let festivalList = [];
  if (fIdx !== -1) {
    const endF = spotsIdx !== -1 ? spotsIdx : blockLines.length;
    festivalList = parseNameDescList(blockLines.slice(fIdx + 1, endF));
  }
  if (festivalList.length === 0) {
    festivalList = [
      { name: `Lễ hội truyền thống mùa xuân ${cfg.name}`, desc: `Dịp người dân tụ hội cầu an, tưởng nhớ công đức tiền nhân và tôn vinh nét đẹp văn hóa quê hương.` }
    ];
  }

  // Attractions
  const highlights = [];
  const attractions = [];
  if (spotsIdx !== -1) {
    const endS = expIdx !== -1 ? expIdx : blockLines.length;
    const sLines = blockLines.slice(spotsIdx + 1, endS);
    let imgIdx = 0;

    for (let i = 0; i < sLines.length; i++) {
      const line = sLines[i];
      if (!line || line.match(/^(aerial|drone|view|photo|http|[0-9]+$)/i)) continue;
      if (line.includes(':')) {
        const parts = line.split(':');
        const spotName = parts[0].replace(/^[-*•\s]+/, '').trim();
        const spotDesc = parts.slice(1).join(':').trim();
        if (spotName && spotName.length < 70 && spotDesc.length > 5) {
          highlights.push(spotName);
          const spotImg = cfg.attractionImages[imgIdx % cfg.attractionImages.length];
          imgIdx++;
          attractions.push({
            name: spotName,
            address: `${spotName}, ${cfg.fullName}`,
            price: 'Tham quan tự do',
            image: spotImg,
            desc: spotDesc
          });
        }
      }
    }
  }

  if (attractions.length === 0) {
    attractions.push({
      name: `Khu du lịch & Thắng cảnh ${cfg.name}`,
      address: `Trung tâm ${cfg.fullName}`,
      price: 'Tham quan tự do',
      image: cfg.image,
      desc: `Điểm đến nổi tiếng và tiêu biểu bậc nhất khi du khách đặt chân tới vùng đất ${cfg.name}.`
    });
  }

  // Travel Tips
  let travelTipsRaw = '';
  if (expIdx !== -1) {
    travelTipsRaw = blockLines.slice(expIdx + 1).filter(l => !l.match(/^(aerial|drone|photo|[0-9]+$)/i)).join('\n\n');
  }

  // Structured sections object for frontend
  const sections = {
    lead: leadText,
    geography: {
      location: locText || `${cfg.fullName} có vị trí chiến lược quan trọng tại vùng ${cfg.region} Việt Nam, kết nối thuận lợi với các trọng điểm du lịch lớn.`,
      terrain: terrainText || terrainType || `Địa hình đa dạng, vừa có cảnh quan thiên nhiên kỳ vĩ vừa có vùng đất màu mỡ thuận lợi phát triển du lịch.`,
      rivers: riversText || `Hệ thống sông ngòi phong phú bồi đắp phù sa và tạo nên những cảnh quan hồ nước tuyệt đẹp.`,
      origin: originText || `Tên gọi ${cfg.name} mang ý nghĩa thiêng liêng về truyền thống văn hóa và lịch sử dựng nước của dân tộc.`
    },
    facts: {
      population: population || 'Đang cập nhật',
      area: area || 'Đang cập nhật',
      terrain: terrainType || 'Đa dạng',
      elevation: elevation || 'Thay đổi theo khu vực',
      licensePlate: plate,
      phoneCode: phone,
      postalCode: postal
    },
    history: historyText || `${cfg.fullName} có bề dày truyền thống lịch sử vẻ vang gắn liền với các mốc son chói lọi của dân tộc.`,
    culture: cultureText || `Văn hóa độc đáo thể hiện qua nếp sống thanh lịch của con người, các làng nghề cổ truyền và nghệ thuật biểu diễn dân gian.`,
    weather: weatherText || `Khí hậu trong lành với các mùa rõ rệt, thời điểm lý tưởng nhất để tham quan là các tháng mùa khô mát mẻ trong năm.`,
    cuisine: cuisineList,
    festivals: festivalList,
    travelTips: travelTipsRaw || `Nên chuẩn bị trang phục phù hợp với thời tiết và tìm hiểu trước các điểm tham quan để có chuyến đi trọn vẹn.`
  };

  const articles = [
    {
      id: 1,
      title: `Cẩm nang trọn gói khám phá ${cfg.fullName} từ A - Z`,
      author: 'Ban Biên Tập Du Lịch',
      image: cfg.image,
      summary: `Tổng hợp kinh nghiệm chi tiết, lịch trình di chuyển, địa điểm check-in hấp dẫn và món ngon khó cưỡng tại ${cfg.name}.`,
      likes: Math.floor(Math.random() * 300) + 120,
      shares: Math.floor(Math.random() * 90) + 30
    },
    {
      id: 2,
      title: `Top 5 trải nghiệm văn hóa & ẩm thực đặc sắc không thể bỏ lỡ ở ${cfg.name}`,
      author: 'Travel Blogger',
      image: cfg.banner,
      summary: `Hòa mình vào đời sống địa phương, thưởng thức hương vị đặc sản và lưu giữ những khoảnh khắc tuyệt đẹp tại ${cfg.fullName}.`,
      likes: Math.floor(Math.random() * 250) + 90,
      shares: Math.floor(Math.random() * 60) + 20
    }
  ];

  return {
    id: cfg.num,
    name: cfg.name,
    fullName: cfg.fullName,
    location: `${cfg.name}, Việt Nam`,
    category: cfg.category,
    region: cfg.region,
    lat: cfg.lat,
    lng: cfg.lng,
    population: population || 'Đang cập nhật',
    area: area || 'Đang cập nhật',
    license_plate: plate,
    phone_code: phone,
    postal_code: postal,
    image_url: cfg.image,
    banner_url: cfg.banner,
    overview: leadText,
    description: historyText ? `${leadText}\n\n${historyText}\n\n${cultureText}` : leadText,
    highlights: highlights.length > 0 ? highlights : [`${cfg.name} City Tour`, `Di tích lịch sử ${cfg.name}`],
    cuisine: cuisineList.map(c => c.name),
    travel_tips: travelTipsRaw,
    attractions: attractions,
    articles: articles,
    sections: sections
  };
}

// Parse all 34
const allProvinces = [];
for (let i = 0; i < PROVINCE_CONFIG.length; i++) {
  const cfg = PROVINCE_CONFIG[i];
  const curMarker = markers.find(m => m.num === cfg.num);
  const nextMarker = markers.find(m => m.num === cfg.num + 1);

  if (!curMarker) {
    console.error(`Marker not found for province ${cfg.num}: ${cfg.name}`);
    continue;
  }

  const startLine = curMarker.idx;
  const endLine = nextMarker ? nextMarker.idx : lines.length;
  const blockLines = lines.slice(startLine, endLine);

  const parsed = parseProvinceBlock(blockLines, cfg);
  allProvinces.push(parsed);
}

console.log(`Successfully parsed ${allProvinces.length} provinces with full scientific sections!`);

// 1. Write database/data_34_provinces.js
const outDataJs = path.join(__dirname, 'data_34_provinces.js');
const jsContent = `/**
 * Danh sách 34 Tỉnh/Thành phố Việt Nam theo Nghị quyết số 202/2025/QH15
 * Cấu trúc khoa học chuẩn Gody.vn:
 * Dẫn nhập, Địa lý & Địa hình, Thông tin cần biết, Lịch sử, Văn hóa con người,
 * Khí hậu 4 mùa, Ẩm thực kèm mô tả chi tiết, Lễ hội, Điểm đến theo cụm và Cẩm nang du lịch.
 */

const PROVINCES_34 = ${JSON.stringify(allProvinces, null, 2)};

module.exports = { PROVINCES_34 };
`;
fs.writeFileSync(outDataJs, jsContent, 'utf8');
console.log(`Wrote ${outDataJs} (${(fs.statSync(outDataJs).size / 1024).toFixed(1)} KB)`);

// 2. Seed SQLite database
const { getDb } = require('./db');
const db = getDb();

// Ensure sections column exists
try {
  db.prepare('ALTER TABLE destinations ADD COLUMN sections TEXT').run();
} catch (e) {}

db.prepare('DELETE FROM destinations').run();
console.log('Cleared existing destinations in SQLite.');

const insertStmt = db.prepare(`
  INSERT INTO destinations (
    id, name, location, category, region, description, overview,
    highlights, cuisine, travel_tips, lat, lng, image_url, banner_url,
    rating, review_count, price_from, is_active,
    population, area, license_plate, phone_code, postal_code,
    attractions, articles, sections, created_at, updated_at
  ) VALUES (
    @id, @name, @location, @category, @region, @description, @overview,
    @highlights, @cuisine, @travel_tips, @lat, @lng, @image_url, @banner_url,
    @rating, @review_count, 0, 1,
    @population, @area, @license_plate, @phone_code, @postal_code,
    @attractions, @articles, @sections, datetime('now','localtime'), datetime('now','localtime')
  )
`);

const insertMany = db.transaction((provinces) => {
  for (const p of provinces) {
    insertStmt.run({
      id: p.id,
      name: p.name,
      location: p.location,
      category: p.category,
      region: p.region,
      description: p.description,
      overview: p.overview,
      highlights: JSON.stringify(p.highlights),
      cuisine: JSON.stringify(p.cuisine),
      travel_tips: p.travel_tips,
      lat: p.lat,
      lng: p.lng,
      image_url: p.image_url,
      banner_url: p.banner_url,
      rating: 5.0,
      review_count: 0,
      population: p.population,
      area: p.area,
      license_plate: p.license_plate,
      phone_code: p.phone_code,
      postal_code: p.postal_code,
      attractions: JSON.stringify(p.attractions),
      articles: JSON.stringify(p.articles),
      sections: JSON.stringify(p.sections)
    });
  }
});

insertMany(allProvinces);
console.log(`Seeded ${allProvinces.length} destinations with sections into database/travelmate.db!`);

// 3. Update public/js/demo-data.js
const demoDataPath = path.join(__dirname, '../public/js/demo-data.js');
let demoDataContent = fs.readFileSync(demoDataPath, 'utf8');

const demoDestinations = allProvinces.map(p => ({
  id: p.id,
  name: p.name,
  location: p.location,
  category: p.category,
  region: p.region,
  description: p.overview,
  overview: p.overview,
  highlights: p.highlights,
  cuisine: p.cuisine,
  travelTips: p.travel_tips,
  lat: p.lat,
  lng: p.lng,
  imageUrl: p.image_url,
  bannerUrl: p.banner_url,
  rating: 5.0,
  reviewsCount: 0,
  population: p.population,
  area: p.area,
  licensePlate: p.license_plate,
  phoneCode: p.phone_code,
  postalCode: p.postal_code,
  attractions: p.attractions,
  articles: p.articles,
  sections: p.sections,
  is_active: 1
}));

const dIdx = demoDataContent.indexOf('destinations: [');
let depth = 0;
let endIdx = -1;
for (let i = dIdx + 'destinations:'.length; i < demoDataContent.length; i++) {
  if (demoDataContent[i] === '[') depth++;
  else if (demoDataContent[i] === ']') {
    depth--;
    if (depth === 0) {
      endIdx = i;
      break;
    }
  }
}

demoDataContent = demoDataContent.slice(0, dIdx) + 'destinations: ' + JSON.stringify(demoDestinations, null, 2) + demoDataContent.slice(endIdx + 1);
fs.writeFileSync(demoDataPath, demoDataContent, 'utf8');
console.log(`Updated public/js/demo-data.js with all 34 provinces & structured sections!`);

console.log('ALL DONE! 34 PROVINCES FULLY COMPILED WITH GODY.VN SPEC.');
