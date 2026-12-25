'use strict';
/**
 * backend/services/culinary.service.js
 * Separates regional specialty dishes (regional_specialties) from real dining venues (dining_venues)
 * with many-to-many links (specialty_venues).
 * - Never turns a takeaway gift (e.g. Bánh đậu xanh, Bánh gai Ninh Giang) into a main lunch/dinner venue.
 * - Handles breakfast, lunch, dinner, and late-night (including past-midnight hours like 18:00-02:00).
 * - Computes group cost estimates transparently, marks unverified prices, never uses trip budget as dish price.
 * - Keeps Google Places rating strictly separate from internal ratings and works cleanly without Places key.
 */

const { getDb } = require('../../database/db');
const { approvedSql } = require('./moderation-columns');
const { parseFormerCodes, getUnitByDestinationId, resolveAdminUnit, normalizeAdminText, stripAdminPrefix } = require('../../database/vietnam-admin-2025');
const { createGooglePlacesAdapter, googlePlacesAdapter } = require('./google-places.adapter');
const {
  buildGoogleMapsUrl,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsNearbyFoodSearchUrl,
  formatSpecificAddress
} = require('./place-location.service');

const CURATED_SPECIALTIES = [
  // Hải Phòng trước sáp nhập (destId 12, formerCode '31')
  {
    specialty_id: 'spec:hp:banh-da-cua',
    name: 'Bánh đa cua Hải Phòng',
    destination_id: 12,
    former_province: 'Hải Phòng',
    former_province_code: '31',
    food_role: 'main_meal',
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['seafood'],
    origin_story: 'Món nước biểu tượng của đất Cảng với sợi bánh đa đỏ dai, nước dùng gạch cua đồng thơm ngọt, chả lá lốt, tôm và rau muống.',
    typical_price_min: 35000,
    typical_price_max: 65000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Hải Phòng',
    source_url: 'https://dulichhaiphong.gov.vn/'
  },
  {
    specialty_id: 'spec:hp:banh-mi-que-cay',
    name: 'Bánh mì que cay Hải Phòng',
    destination_id: 12,
    former_province: 'Hải Phòng',
    former_province_code: '31',
    food_role: 'snack',
    meal_slots: ['breakfast', 'afternoon', 'late_night'],
    dietary_tags: [],
    origin_story: 'Bánh mì nhỏ giòn kẹp pate gan béo ngậy chấm chí chương cay đặc trưng phố cảng.',
    typical_price_min: 15000,
    typical_price_max: 35000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Hải Phòng',
    source_url: 'https://dulichhaiphong.gov.vn/'
  },
  {
    specialty_id: 'spec:hp:nem-cua-be',
    name: 'Nem cua bể Hải Phòng',
    destination_id: 12,
    former_province: 'Hải Phòng',
    former_province_code: '31',
    food_role: 'main_meal',
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['seafood'],
    origin_story: 'Nem gói vuông giòn rụm với nhân cua bể tươi, thịt nạc, mộc nhĩ, ăn kèm bún và nước chấm chua ngọt.',
    typical_price_min: 70000,
    typical_price_max: 140000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Hải Phòng',
    source_url: 'https://dulichhaiphong.gov.vn/'
  },
  {
    specialty_id: 'spec:hp:sui-din',
    name: 'Sủi dìn Hải Phòng',
    destination_id: 12,
    former_province: 'Hải Phòng',
    former_province_code: '31',
    food_role: 'snack',
    meal_slots: ['evening', 'late_night'],
    dietary_tags: ['vegetarian_friendly'],
    origin_story: 'Món chè bánh trôi nóng nhân mè đen đậu phộng chan nước đường gừng ấm, quen thuộc buổi tối và đêm muộn Hải Phòng.',
    typical_price_min: 20000,
    typical_price_max: 35000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Hải Phòng',
    source_url: 'https://dulichhaiphong.gov.vn/'
  },
  // Hải Dương trước sáp nhập (destId 12, formerCode '30')
  {
    specialty_id: 'spec:hd:bun-ca-ro-dong',
    name: 'Bún cá rô đồng Hải Dương',
    destination_id: 12,
    former_province: 'Hải Dương',
    former_province_code: '30',
    food_role: 'main_meal',
    meal_slots: ['breakfast', 'lunch'],
    dietary_tags: ['fish'],
    origin_story: 'Đặc sản đồng chiêm Hải Dương với cá rô đồng rán giòn hoặc rim thơm, nước dùng ninh xương cá thanh ngọt ăn kèm rau cải.',
    typical_price_min: 35000,
    typical_price_max: 55000,
    price_verified: 1,
    source_name: 'Cục Du lịch Quốc gia Việt Nam',
    source_url: 'https://vietnamtourism.gov.vn/'
  },
  {
    specialty_id: 'spec:hd:banh-dau-xanh',
    name: 'Bánh đậu xanh Hải Dương',
    destination_id: 12,
    former_province: 'Hải Dương',
    former_province_code: '30',
    food_role: 'takeaway_gift',
    meal_slots: [],
    dietary_tags: ['vegetarian_friendly'],
    origin_story: 'Đặc sản quà biếu trứ danh xứ Đông làm từ bột đậu xanh rang mịn, đường và dầu thực vật, thưởng thức cùng trà nóng.',
    typical_price_min: 35000,
    typical_price_max: 90000,
    price_verified: 1,
    source_name: 'Cục Du lịch Quốc gia Việt Nam',
    source_url: 'https://vietnamtourism.gov.vn/'
  },
  {
    specialty_id: 'spec:hd:banh-gai-ninh-giang',
    name: 'Bánh gai Ninh Giang',
    destination_id: 12,
    former_province: 'Hải Dương',
    former_province_code: '30',
    food_role: 'takeaway_gift',
    meal_slots: ['snack'],
    dietary_tags: ['vegetarian_friendly'],
    origin_story: 'Đặc sản truyền thống vùng Ninh Giang (Hải Dương trước đây) làm từ lá gai, gạo nếp cái hoa vàng, nhân đậu xanh, mứt bí, hạt sen — phù hợp ăn vặt hoặc mua làm quà mang về.',
    typical_price_min: 50000,
    typical_price_max: 100000,
    price_verified: 1,
    source_name: 'Cục Du lịch Quốc gia Việt Nam',
    source_url: 'https://vietnamtourism.gov.vn/'
  },
  {
    specialty_id: 'spec:hd:cha-ruoi-tu-ky',
    name: 'Chả rươi Tứ Kỳ',
    destination_id: 12,
    former_province: 'Hải Dương',
    former_province_code: '30',
    food_role: 'main_meal',
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    origin_story: 'Món đặc sản theo mùa vùng nước lợ Tứ Kỳ (Hải Dương trước đây) đánh trứng với vỏ quýt, thì là, hành hoa rán vàng thơm.',
    typical_price_min: 80000,
    typical_price_max: 180000,
    price_verified: 0,
    source_name: 'Cục Du lịch Quốc gia Việt Nam',
    source_url: 'https://vietnamtourism.gov.vn/'
  },
  // Hà Nội (destId 1)
  {
    specialty_id: 'spec:hn:pho-bo',
    name: 'Phở bò Hà Nội',
    destination_id: 1,
    former_province: 'Hà Nội',
    former_province_code: '01',
    food_role: 'main_meal',
    meal_slots: ['breakfast', 'lunch', 'dinner', 'late_night'],
    dietary_tags: [],
    origin_story: 'Món phở truyền thống nước dùng xương bò trong ngọt thanh, bánh phở mềm và thịt bò chín/tái.',
    typical_price_min: 50000,
    typical_price_max: 80000,
    price_verified: 1,
    source_name: 'Cục Du lịch Quốc gia Việt Nam',
    source_url: 'https://vietnamtourism.gov.vn/'
  },
  // Đà Nẵng (destId 20)
  {
    specialty_id: 'spec:dn:mi-quang',
    name: 'Mì Quảng Đà Nẵng',
    destination_id: 20,
    former_province: 'Đà Nẵng',
    former_province_code: '48',
    food_role: 'main_meal',
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: [],
    origin_story: 'Sợi mì gạo bản dẹt với nước nhưn đậm đà, tôm thịt hoặc ếch, ăn kèm rau sống và bánh tráng mè nướng.',
    typical_price_min: 40000,
    typical_price_max: 65000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Đà Nẵng',
    source_url: 'https://danangfantasticity.com/'
  },
  // Bắc Ninh (destId 10, formerCode '27')
  {
    specialty_id: 'spec:bn:banh-phu-the-dinh-bang',
    name: 'Bánh phu thê Đình Bảng',
    destination_id: 10,
    former_province: 'Bắc Ninh',
    former_province_code: '27',
    food_role: 'takeaway_gift',
    meal_slots: ['snack'],
    dietary_tags: ['vegetarian_friendly'],
    origin_story: 'Đặc sản truyền thống làng Đình Bảng (Từ Sơn, Bắc Ninh) làm từ bột nếp cái hoa vàng, đậu xanh, dừa, đu đủ — phù hợp ăn thử hoặc mua làm quà mang về, không thay thế bữa chính.',
    typical_price_min: 35000,
    typical_price_max: 70000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Bắc Ninh',
    source_url: 'https://bacninh.gov.vn/'
  },
  {
    specialty_id: 'spec:bn:chao-ca-tich-nghi',
    name: 'Cháo cá Tích Nghi Bắc Ninh',
    destination_id: 10,
    former_province: 'Bắc Ninh',
    former_province_code: '27',
    food_role: 'main_meal',
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['fish'],
    origin_story: 'Món ăn chính nổi tiếng TP. Bắc Ninh với cá chép/cá trắm tươi ninh cùng gạo thơm, rau cải cúc và thì là.',
    typical_price_min: 50000,
    typical_price_max: 90000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Bắc Ninh',
    source_url: 'https://bacninh.gov.vn/'
  },
  {
    specialty_id: 'spec:bn:com-que-kinh-bac',
    name: 'Cơm quê Kinh Bắc & Gà Hồ',
    destination_id: 10,
    former_province: 'Bắc Ninh',
    former_province_code: '27',
    food_role: 'main_meal',
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    origin_story: 'Bữa cơm truyền thống vùng Kinh Bắc gồm gà Hồ luộc, nem Bùi cuốn lá sung và canh cua đồng.',
    typical_price_min: 120000,
    typical_price_max: 220000,
    price_verified: 0,
    source_name: 'Danh mục nội bộ Travel Trip',
    source_url: null
  },
  // Huế (destId 19, formerCode '46')
  {
    specialty_id: 'spec:hue:bun-bo-hue',
    name: 'Bún bò Huế',
    destination_id: 19,
    former_province: 'Thừa Thiên Huế',
    former_province_code: '46',
    food_role: 'main_meal',
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: [],
    origin_story: 'Món nước trứ danh Cố đô với nước dùng sả mắm ruốc đậm đà, bắp bò, giò heo và chả cua.',
    typical_price_min: 40000,
    typical_price_max: 65000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Huế',
    source_url: 'https://visithue.vn/'
  },
  {
    specialty_id: 'spec:hue:me-xung-hue',
    name: 'Mè xửng Huế',
    destination_id: 19,
    former_province: 'Thừa Thiên Huế',
    former_province_code: '46',
    food_role: 'takeaway_gift',
    meal_slots: ['snack'],
    dietary_tags: ['vegetarian_friendly'],
    origin_story: 'Đặc sản kẹo mè dẻo bùi truyền thống của Huế, phù hợp nhâm nhi cùng trà hoặc mua làm quà biếu.',
    typical_price_min: 30000,
    typical_price_max: 60000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Huế',
    source_url: 'https://visithue.vn/'
  },
  // Hà Nội bổ sung ('01')
  {
    specialty_id: 'spec:hn:bun-cha',
    name: 'Bún chả Hà Nội',
    destination_id: 1,
    former_province: 'Hà Nội',
    former_province_code: '01',
    food_role: 'main_meal',
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    origin_story: 'Thịt ba chỉ và chả viên nướng than hoa thơm lừng dùng kèm bún rối, đu đủ xanh ngâm và nước chấm chua ngọt.',
    typical_price_min: 50000,
    typical_price_max: 85000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Hà Nội',
    source_url: 'https://sodulich.hanoi.gov.vn/'
  },
  {
    specialty_id: 'spec:hn:cha-ca-la-vong',
    name: 'Chả cá Lã Vọng Hà Nội',
    destination_id: 1,
    former_province: 'Hà Nội',
    former_province_code: '01',
    food_role: 'main_meal',
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['fish'],
    origin_story: 'Cá lăng tẩm nghệ riềng nướng rồi đảo nóng cùng thì là, hành hoa trên chảo gang, ăn kèm bún và lạc rang.',
    typical_price_min: 140000,
    typical_price_max: 220000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Hà Nội',
    source_url: 'https://sodulich.hanoi.gov.vn/'
  },
  // Đà Nẵng & Hội An bổ sung (destId 20)
  {
    specialty_id: 'spec:dn:banh-trang-thit-heo',
    name: 'Bánh tráng cuốn thịt heo Đà Nẵng',
    destination_id: 20,
    former_province: 'Đà Nẵng',
    former_province_code: '48',
    food_role: 'main_meal',
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    origin_story: 'Thịt heo hai đầu da luộc khéo cuốn bánh tráng phơi sương, rau sống xứ Quảng chấm mắm nêm đậm vị.',
    typical_price_min: 80000,
    typical_price_max: 150000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Đà Nẵng',
    source_url: 'https://danangfantasticity.com/'
  },
  {
    specialty_id: 'spec:dn:hai-san-bien',
    name: 'Hải sản tươi sống biển Đà Nẵng',
    destination_id: 20,
    former_province: 'Đà Nẵng',
    former_province_code: '48',
    food_role: 'main_meal',
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['seafood'],
    origin_story: 'Tôm, cua, mực, chip chip đánh bắt trong ngày dọc biển Mỹ Khê – Sơn Trà chế biến hấp sả hoặc nướng mọi.',
    typical_price_min: 150000,
    typical_price_max: 350000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Đà Nẵng',
    source_url: 'https://danangfantasticity.com/'
  },
  {
    specialty_id: 'spec:qn:cao-lau-com-ga-hoi-an',
    name: 'Cao lầu & Cơm gà Hội An',
    destination_id: 20,
    former_province: 'Quảng Nam',
    former_province_code: '49',
    food_role: 'main_meal',
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    origin_story: 'Đặc sản trứ danh phố Hội với sợi cao lầu vàng dai ăn kèm thịt xá xíu, tóp mỡ giòn hoặc cơm gà ta xé phay.',
    typical_price_min: 45000,
    typical_price_max: 85000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Hội An',
    source_url: 'https://hoianworldheritage.org.vn/'
  },
  // Huế bổ sung (destId 19)
  {
    specialty_id: 'spec:hue:com-hen-banh-hue',
    name: 'Cơm hến & Bánh bèo nậm lọc Huế',
    destination_id: 19,
    former_province: 'Thừa Thiên Huế',
    former_province_code: '46',
    food_role: 'main_meal',
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: [],
    origin_story: 'Ẩm thực dân dã và cung đình Cố đô gồm cơm hến cồn Hến và khay bánh bèo chén, bánh nậm, bánh lọc lá chuối.',
    typical_price_min: 35000,
    typical_price_max: 85000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Huế',
    source_url: 'https://visithue.vn/'
  },
  // TP. Hồ Chí Minh (destId 28, '79')
  {
    specialty_id: 'spec:hcm:com-tam-sai-gon',
    name: 'Cơm tấm sườn bì chả Sài Gòn',
    destination_id: 28,
    former_province: 'TP. Hồ Chí Minh',
    former_province_code: '79',
    food_role: 'main_meal',
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: [],
    origin_story: 'Hạt tấm dẻo thơm ăn cùng sườn nướng mật ong cháy cạnh, bì thính, chả trứng hấp và mỡ hành.',
    typical_price_min: 55000,
    typical_price_max: 110000,
    price_verified: 1,
    source_name: 'Sở Du lịch TP. Hồ Chí Minh',
    source_url: 'https://visithcmc.vn/'
  },
  {
    specialty_id: 'spec:hcm:am-thuc-nam-bo',
    name: 'Cơm nhà & Bánh xèo Nam Bộ Sài Gòn',
    destination_id: 28,
    former_province: 'TP. Hồ Chí Minh',
    former_province_code: '79',
    food_role: 'main_meal',
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    origin_story: 'Thực đơn cơm gia đình Nam Bộ (cá kho tộ, canh chua bông điên điển, bánh xèo giòn cuốn rau rừng).',
    typical_price_min: 90000,
    typical_price_max: 220000,
    price_verified: 1,
    source_name: 'Sở Du lịch TP. Hồ Chí Minh',
    source_url: 'https://visithcmc.vn/'
  },
  // Ninh Bình (destId 14, '37')
  {
    specialty_id: 'spec:nb:de-nui-com-chay',
    name: 'Thịt dê núi & Cơm cháy Ninh Bình',
    destination_id: 14,
    former_province: 'Ninh Bình',
    former_province_code: '37',
    food_role: 'main_meal',
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    origin_story: 'Dê chăn thả trên núi đá vôi Tràng An – Hoa Lư chế biến tái chanh, nướng tảng ăn kèm cơm cháy sốt tim cật.',
    typical_price_min: 120000,
    typical_price_max: 240000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Ninh Bình',
    source_url: 'https://sodulich.ninhbinh.gov.vn/'
  },
  // Đà Lạt / Lâm Đồng (destId 26, '68')
  {
    specialty_id: 'spec:dl:lau-ga-la-e-banh-uot',
    name: 'Lẩu gà lá é & Bánh ướt lòng gà Đà Lạt',
    destination_id: 26,
    former_province: 'Lâm Đồng',
    former_province_code: '68',
    food_role: 'main_meal',
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    origin_story: 'Nồi lẩu gà ta nấu măng tươi và lá é the mát ấm bụng giữa tiết trời se lạnh cao nguyên Lâm Viên.',
    typical_price_min: 80000,
    typical_price_max: 160000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Lâm Đồng',
    source_url: 'https://dalat.lamdong.gov.vn/'
  },
  // Nha Trang / Khánh Hòa (destId 24, '56')
  {
    specialty_id: 'spec:nt:nem-nuong-bun-ca-nha-trang',
    name: 'Nem nướng Ninh Hòa & Bún cá sứa Nha Trang',
    destination_id: 24,
    former_province: 'Khánh Hòa',
    former_province_code: '56',
    food_role: 'main_meal',
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['seafood'],
    origin_story: 'Đặc sản biển Nha Trang với bún chả cá thu – sứa giòn ngọt thanh và nem nướng cuốn bánh tráng chiên giòn.',
    typical_price_min: 45000,
    typical_price_max: 120000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Khánh Hòa',
    source_url: 'https://nhatrang-travel.com/'
  },
  // Phú Quốc / An Giang (destId 32, '91')
  {
    specialty_id: 'spec:pq:bun-quay-goi-ca-trich',
    name: 'Bún quậy & Hải sản gỏi cá trích Phú Quốc',
    destination_id: 32,
    former_province: 'Kiên Giang',
    former_province_code: '91',
    food_role: 'main_meal',
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['seafood'],
    origin_story: 'Bún tươi ép tại chỗ chan nước luộc chả tôm mực ngọt lịm cùng gỏi cá trích cuốn dừa nạo đặc trưng đảo ngọc.',
    typical_price_min: 60000,
    typical_price_max: 220000,
    price_verified: 1,
    source_name: 'Cục Du lịch Quốc gia Việt Nam',
    source_url: 'https://vietnamtourism.gov.vn/'
  },
  // Sa Pa / Lào Cai (destId 7, '10')
  {
    specialty_id: 'spec:sp:lau-ca-tam-thang-co',
    name: 'Lẩu cá tầm, Cá hồi & Ẩm thực Tây Bắc Sa Pa',
    destination_id: 7,
    former_province: 'Lào Cai',
    former_province_code: '10',
    food_role: 'main_meal',
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['fish'],
    origin_story: 'Cá tầm, cá hồi nuôi nước suối lạnh Hoàng Liên Sơn nhúng lẩu rau rừng cải mèo, su su ngọt giòn.',
    typical_price_min: 140000,
    typical_price_max: 260000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Lào Cai',
    source_url: 'https://dulichlaocai.vn/'
  },
  // Hạ Long / Quảng Ninh (destId 11, '22')
  {
    specialty_id: 'spec:hl:cha-muc-hai-san-ha-long',
    name: 'Bánh cuốn chả mực & Hải sản vịnh Hạ Long',
    destination_id: 11,
    former_province: 'Quảng Ninh',
    former_province_code: '22',
    food_role: 'main_meal',
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['seafood'],
    origin_story: 'Chả mực giã tay vàng ruộm ăn kèm bánh cuốn tráng mỏng nóng hổi và hải sản bề bề, ngán biển Hạ Long.',
    typical_price_min: 55000,
    typical_price_max: 260000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Quảng Ninh',
    source_url: 'https://halongtourism.com.vn/'
  },
  // Phú Thọ (destId 9, '25')
  {
    specialty_id: 'spec:pt:ca-lang-song-lo',
    name: 'Cá lăng sông Lô & Gà đồi Phú Thọ',
    destination_id: 9,
    former_province: 'Phú Thọ',
    former_province_code: '25',
    food_role: 'main_meal',
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['fish'],
    origin_story: 'Cá lăng tự nhiên ngã ba sông Bạch Hạc nướng riềng mẻ hoặc om chuối đậu, thịt chắc ngọt không xương dăm.',
    typical_price_min: 120000,
    typical_price_max: 220000,
    price_verified: 1,
    source_name: 'Cổng Thông tin Du lịch Phú Thọ',
    source_url: 'https://dulichphutho.com.vn/'
  }
];

const CURATED_VENUES = [
  // Hải Phòng trước sáp nhập ('31')
  {
    venue_id: 'venue:hp:banh-da-cua-ba-cu',
    name: 'Quán Bánh đa cua Bà Cụ',
    destination_id: 12,
    former_province: 'Hải Phòng',
    former_province_code: '31',
    address: '179 Cầu Đất, khu vực Hải Phòng trước đây, TP. Hải Phòng',
    lat: 20.8548,
    lng: 106.6836,
    coord_status: 'verified',
    phone: null,
    opening_hours: '07:00 - 22:00',
    hours: [{ open: '07:00', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 45000,
    price_max_vnd: 65000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['seafood'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Hải Phòng',
    source_url: 'https://dulichhaiphong.gov.vn/',
    specialties: ['spec:hp:banh-da-cua']
  },
  {
    venue_id: 'venue:hp:banh-mi-que-ba-gia',
    name: 'Bánh mì que Bà Già',
    destination_id: 12,
    former_province: 'Hải Phòng',
    former_province_code: '31',
    address: '57 Lê Lợi, khu vực Hải Phòng trước đây, TP. Hải Phòng',
    lat: 20.8551,
    lng: 106.6889,
    coord_status: 'verified',
    phone: null,
    opening_hours: '06:30 - 21:30',
    hours: [{ open: '06:30', close: '21:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 20000,
    price_max_vnd: 40000,
    price_verified: 1,
    meal_slots: ['breakfast', 'snack'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Hải Phòng',
    source_url: 'https://dulichhaiphong.gov.vn/',
    specialties: ['spec:hp:banh-mi-que-cay']
  },
  {
    venue_id: 'venue:hp:nem-cua-be-phuong-mai',
    name: 'Quán Nem cua bể Phương Mai',
    destination_id: 12,
    former_province: 'Hải Phòng',
    former_province_code: '31',
    address: '87 Cát Cụt, khu vực Hải Phòng trước đây, TP. Hải Phòng',
    lat: 20.8531,
    lng: 106.6788,
    coord_status: 'verified',
    phone: null,
    opening_hours: '09:00 - 21:00',
    hours: [{ open: '09:00', close: '21:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 75000,
    price_max_vnd: 130000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['seafood'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Hải Phòng',
    source_url: 'https://dulichhaiphong.gov.vn/',
    specialties: ['spec:hp:nem-cua-be', 'spec:hp:banh-da-cua']
  },
  {
    venue_id: 'venue:hp:banh-da-cua-dem-lach-tray',
    name: 'Phố ẩm thực đêm Lạch Tray – Bánh đa cua & Cháo cay đêm',
    destination_id: 12,
    former_province: 'Hải Phòng',
    former_province_code: '31',
    address: 'Đường Lạch Tray, khu vực Hải Phòng trước đây, TP. Hải Phòng',
    lat: 20.8484,
    lng: 106.6914,
    coord_status: 'verified',
    phone: null,
    opening_hours: '18:00 - 02:00',
    hours: [{ open: '18:00', close: '02:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 1,
    price_min_vnd: 35000,
    price_max_vnd: 70000,
    price_verified: 1,
    meal_slots: ['dinner', 'late_night'],
    dietary_tags: ['seafood'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Hải Phòng',
    source_url: 'https://dulichhaiphong.gov.vn/',
    specialties: ['spec:hp:banh-da-cua', 'spec:hp:sui-din']
  },
  {
    venue_id: 'venue:hp:com-chay-bo-de',
    name: 'Quán Cơm chay Tâm An Hải Phòng',
    destination_id: 12,
    former_province: 'Hải Phòng',
    former_province_code: '31',
    address: 'Khu vực trung tâm Hải Phòng trước đây, TP. Hải Phòng',
    lat: 20.8562,
    lng: 106.6812,
    coord_status: 'verified',
    phone: null,
    opening_hours: '07:00 - 20:30',
    hours: [{ open: '07:00', close: '20:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 0,
    serves_late_night: 0,
    price_min_vnd: 40000,
    price_max_vnd: 80000,
    price_verified: 0,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['vegetarian_friendly', 'vegetarian'],
    open_status: 'open',
    source_name: 'Danh mục nội bộ Travel Trip',
    source_url: null,
    specialties: []
  },
  // Hải Dương trước sáp nhập ('30') — Note: NO late-night verified venue after 00:00 (used for realistic fallback!)
  {
    venue_id: 'venue:hd:bun-ca-ro-dong-le-thanh-nghi',
    name: 'Quán Bún cá rô đồng phố Lê Thanh Nghị',
    destination_id: 12,
    former_province: 'Hải Dương',
    former_province_code: '30',
    address: 'Đường Lê Thanh Nghị, khu vực Hải Dương trước đây, TP. Hải Phòng',
    lat: 20.9373,
    lng: 106.3145,
    coord_status: 'verified',
    phone: null,
    opening_hours: '06:00 - 13:30',
    hours: [{ open: '06:00', close: '13:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 35000,
    price_max_vnd: 55000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch'],
    dietary_tags: ['fish'],
    open_status: 'open',
    source_name: 'Cục Du lịch Quốc gia Việt Nam',
    source_url: 'https://vietnamtourism.gov.vn/',
    specialties: ['spec:hd:bun-ca-ro-dong']
  },
  {
    venue_id: 'venue:hd:com-que-chi-linh',
    name: 'Nhà hàng Ẩm thực Xứ Đông – Khu vực Chí Linh',
    destination_id: 12,
    former_province: 'Hải Dương',
    former_province_code: '30',
    address: 'Sao Đỏ, Chí Linh, khu vực Hải Dương trước đây, TP. Hải Phòng',
    lat: 21.1165,
    lng: 106.3892,
    coord_status: 'verified',
    phone: null,
    opening_hours: '09:30 - 21:30',
    hours: [{ open: '09:30', close: '21:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 0,
    serves_late_night: 0,
    price_min_vnd: 90000,
    price_max_vnd: 160000,
    price_verified: 0,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Danh mục nội bộ Travel Trip',
    source_url: null,
    specialties: ['spec:hd:cha-ruoi-tu-ky']
  },
  // Hà Nội ('01')
  {
    venue_id: 'venue:hn:pho-bat-dan',
    name: 'Phở Gia Truyền Bát Đàn',
    destination_id: 1,
    former_province: 'Hà Nội',
    former_province_code: '01',
    address: '49 Bát Đàn, Hoàn Kiếm, Hà Nội',
    lat: 21.0331,
    lng: 105.8475,
    coord_status: 'verified',
    phone: null,
    opening_hours: '06:00 - 10:00 & 18:00 - 20:30',
    hours: [
      { open: '06:00', close: '10:00', days: [0, 1, 2, 3, 4, 5, 6] },
      { open: '18:00', close: '20:30', days: [0, 1, 2, 3, 4, 5, 6] }
    ],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 55000,
    price_max_vnd: 75000,
    price_verified: 1,
    meal_slots: ['breakfast', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Danh mục Travel Trip',
    source_url: null,
    specialties: ['spec:hn:pho-bo']
  },
  {
    venue_id: 'venue:hn:pho-ganh-hang-chieu',
    name: 'Phở gánh đêm Hàng Chiếu',
    destination_id: 1,
    former_province: 'Hà Nội',
    former_province_code: '01',
    address: 'Ngã tư Hàng Chiếu – Hàng Đường, Hoàn Kiếm, Hà Nội',
    lat: 21.0365,
    lng: 105.8505,
    coord_status: 'verified',
    phone: null,
    opening_hours: '22:00 - 04:00',
    hours: [{ open: '22:00', close: '04:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 1,
    price_min_vnd: 50000,
    price_max_vnd: 70000,
    price_verified: 1,
    meal_slots: ['late_night'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Danh mục Travel Trip',
    source_url: null,
    specialties: ['spec:hn:pho-bo']
  },
  // Đà Nẵng ('48')
  {
    venue_id: 'venue:dn:mi-quang-ba-mua',
    name: 'Mì Quảng Bà Mua',
    destination_id: 20,
    former_province: 'Đà Nẵng',
    former_province_code: '48',
    address: '19-21 Trần Bình Trọng, Hải Châu, Đà Nẵng',
    lat: 16.0655,
    lng: 108.2195,
    coord_status: 'verified',
    phone: null,
    opening_hours: '06:30 - 21:30',
    hours: [{ open: '06:30', close: '21:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 45000,
    price_max_vnd: 65000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Đà Nẵng',
    source_url: 'https://danangfantasticity.com/',
    specialties: ['spec:dn:mi-quang']
  },
  // Bắc Ninh ('27')
  {
    venue_id: 'venue:bn:chao-ca-tich-nghi',
    name: 'Quán Cháo cá Tích Nghi',
    destination_id: 10,
    former_province: 'Bắc Ninh',
    former_province_code: '27',
    address: 'Đường Ngô Gia Tự, Phường Tiền An, TP. Bắc Ninh, Tỉnh Bắc Ninh',
    lat: 21.1862,
    lng: 106.0718,
    coord_status: 'verified',
    phone: null,
    opening_hours: '07:00 - 21:30',
    hours: [{ open: '07:00', close: '21:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 50000,
    price_max_vnd: 90000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['fish'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Bắc Ninh',
    source_url: 'https://bacninh.gov.vn/',
    specialties: ['spec:bn:chao-ca-tich-nghi']
  },
  {
    venue_id: 'venue:bn:com-que-kinh-bac-tu-son',
    name: 'Nhà hàng Cơm quê Kinh Bắc – Từ Sơn',
    destination_id: 10,
    former_province: 'Bắc Ninh',
    former_province_code: '27',
    address: 'Đường Lý Thánh Tông, Phường Đồng Nguyên, TP. Từ Sơn, Tỉnh Bắc Ninh',
    lat: 21.1132,
    lng: 105.9625,
    coord_status: 'verified',
    phone: null,
    opening_hours: '10:00 - 21:30',
    hours: [{ open: '10:00', close: '21:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 120000,
    price_max_vnd: 200000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Bắc Ninh',
    source_url: 'https://bacninh.gov.vn/',
    specialties: ['spec:bn:com-que-kinh-bac']
  },
  {
    venue_id: 'venue:bn:banh-phu-the-minh-thu',
    name: 'Cơ sở Bánh phu thê Minh Thu – Đình Bảng',
    destination_id: 10,
    former_province: 'Bắc Ninh',
    former_province_code: '27',
    address: 'Phố Đền Đô, Phường Đình Bảng, TP. Từ Sơn, Tỉnh Bắc Ninh',
    lat: 21.1065,
    lng: 105.9554,
    coord_status: 'verified',
    phone: null,
    opening_hours: '07:00 - 20:00',
    hours: [{ open: '07:00', close: '20:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 35000,
    price_max_vnd: 70000,
    price_verified: 1,
    meal_slots: ['snack'],
    dietary_tags: ['vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Bắc Ninh',
    source_url: 'https://bacninh.gov.vn/',
    specialties: ['spec:bn:banh-phu-the-dinh-bang']
  },
  // Huế ('46')
  {
    venue_id: 'venue:hue:bun-bo-ba-tuyet',
    name: 'Quán Bún bò Huế Bà Tuyết',
    destination_id: 19,
    former_province: 'Thừa Thiên Huế',
    former_province_code: '46',
    address: '47 Nguyễn Công Trứ, Phường Phú Hội, TP. Huế',
    lat: 16.4694,
    lng: 107.5944,
    coord_status: 'verified',
    phone: null,
    opening_hours: '06:30 - 21:00',
    hours: [{ open: '06:30', close: '21:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 40000,
    price_max_vnd: 65000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Huế',
    source_url: 'https://visithue.vn/',
    specialties: ['spec:hue:bun-bo-hue']
  },
  {
    venue_id: 'venue:hue:quan-hanh-banh-hue',
    name: 'Quán Hạnh – Đặc sản bánh Huế',
    destination_id: 19,
    former_province: 'Thừa Thiên Huế',
    former_province_code: '46',
    address: '11 Phó Đức Chính, Phường Phú Hội, TP. Huế',
    lat: 16.4666,
    lng: 107.5936,
    coord_status: 'verified',
    phone: null,
    opening_hours: '10:00 - 21:00',
    hours: [{ open: '10:00', close: '21:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 55000,
    price_max_vnd: 110000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Huế',
    source_url: 'https://visithue.vn/',
    specialties: ['spec:hue:com-hen-banh-hue']
  },
  {
    venue_id: 'venue:hue:com-hen-hoa-dong',
    name: 'Quán Cơm hến Hoa Đông – Cồn Hến',
    destination_id: 19,
    former_province: 'Thừa Thiên Huế',
    former_province_code: '46',
    address: '64 Kiệt 7 Ứng Bình, Phường Vỹ Dạ, TP. Huế',
    lat: 16.4805,
    lng: 107.6052,
    coord_status: 'verified',
    phone: null,
    opening_hours: '06:30 - 20:30',
    hours: [{ open: '06:30', close: '20:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 25000,
    price_max_vnd: 50000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Huế',
    source_url: 'https://visithue.vn/',
    specialties: ['spec:hue:com-hen-banh-hue']
  },
  {
    venue_id: 'venue:hue:nha-hang-tinh-gia-vien',
    name: 'Nhà hàng Les Jardins de La Carambole Huế',
    destination_id: 19,
    former_province: 'Thừa Thiên Huế',
    former_province_code: '46',
    address: '32 Đặng Trần Côn, Phường Thuận Hòa, TP. Huế',
    lat: 16.4698,
    lng: 107.5755,
    coord_status: 'verified',
    phone: null,
    opening_hours: '07:30 - 22:00',
    hours: [{ open: '07:30', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 120000,
    price_max_vnd: 250000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Huế',
    source_url: 'https://visithue.vn/',
    specialties: ['spec:hue:com-hen-banh-hue']
  },
  {
    venue_id: 'venue:hue:chay-lien-hoa',
    name: 'Nhà hàng Chay Liên Hoa Huế',
    destination_id: 19,
    former_province: 'Thừa Thiên Huế',
    former_province_code: '46',
    address: '3 Lê Quý Đôn, Phường Phú Nhuận, TP. Huế',
    lat: 16.4633,
    lng: 107.5924,
    coord_status: 'verified',
    phone: null,
    opening_hours: '07:00 - 21:00',
    hours: [{ open: '07:00', close: '21:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 45000,
    price_max_vnd: 95000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['vegetarian', 'vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Huế',
    source_url: 'https://visithue.vn/',
    specialties: []
  },
  // Hà Nội bổ sung ('01')
  {
    venue_id: 'venue:hn:bun-cha-huong-lien',
    name: 'Bún chả Hương Liên',
    destination_id: 1,
    former_province: 'Hà Nội',
    former_province_code: '01',
    address: '24 Lê Văn Hưu, Phường Phạm Đình Hổ, Hai Bà Trưng, Hà Nội',
    lat: 21.0183,
    lng: 105.8531,
    coord_status: 'verified',
    phone: null,
    opening_hours: '08:00 - 20:30',
    hours: [{ open: '08:00', close: '20:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 50000,
    price_max_vnd: 85000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Sở Du lịch Hà Nội',
    source_url: 'https://sodulich.hanoi.gov.vn/',
    specialties: ['spec:hn:bun-cha']
  },
  {
    venue_id: 'venue:hn:cha-ca-thang-long',
    name: 'Chả cá Thăng Long',
    destination_id: 1,
    former_province: 'Hà Nội',
    former_province_code: '01',
    address: '6B Đường Thành, Phường Cửa Đông, Hoàn Kiếm, Hà Nội',
    lat: 21.0319,
    lng: 105.8468,
    coord_status: 'verified',
    phone: null,
    opening_hours: '10:30 - 21:30',
    hours: [{ open: '10:30', close: '21:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 150000,
    price_max_vnd: 220000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['fish'],
    open_status: 'open',
    source_name: 'Sở Du lịch Hà Nội',
    source_url: 'https://sodulich.hanoi.gov.vn/',
    specialties: ['spec:hn:cha-ca-la-vong']
  },
  {
    venue_id: 'venue:hn:quan-an-ngon-phan-boi-chau',
    name: 'Quán Ăn Ngon Phan Bội Châu',
    destination_id: 1,
    former_province: 'Hà Nội',
    former_province_code: '01',
    address: '18 Phan Bội Châu, Phường Cửa Nam, Hoàn Kiếm, Hà Nội',
    lat: 21.0261,
    lng: 105.8428,
    coord_status: 'verified',
    phone: null,
    opening_hours: '07:00 - 22:00',
    hours: [{ open: '07:00', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 80000,
    price_max_vnd: 180000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Sở Du lịch Hà Nội',
    source_url: 'https://sodulich.hanoi.gov.vn/',
    specialties: ['spec:hn:bun-cha', 'spec:hn:pho-bo']
  },
  {
    venue_id: 'venue:hn:banh-cuon-ba-hoanh',
    name: 'Bánh cuốn Bà Hoành',
    destination_id: 1,
    former_province: 'Hà Nội',
    former_province_code: '01',
    address: '66 Tô Hiến Thành, Phường Bùi Thị Xuân, Hai Bà Trưng, Hà Nội',
    lat: 21.0138,
    lng: 105.8497,
    coord_status: 'verified',
    phone: null,
    opening_hours: '06:00 - 20:00',
    hours: [{ open: '06:00', close: '20:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 40000,
    price_max_vnd: 70000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Sở Du lịch Hà Nội',
    source_url: 'https://sodulich.hanoi.gov.vn/',
    specialties: []
  },
  {
    venue_id: 'venue:hn:chay-uu-dam',
    name: 'Nhà hàng Chay Ưu Đàm',
    destination_id: 1,
    former_province: 'Hà Nội',
    former_province_code: '01',
    address: '55 Nguyễn Du, Phường Nguyễn Du, Hai Bà Trưng, Hà Nội',
    lat: 21.0196,
    lng: 105.8461,
    coord_status: 'verified',
    phone: null,
    opening_hours: '10:30 - 21:30',
    hours: [{ open: '10:30', close: '21:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 120000,
    price_max_vnd: 250000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['vegetarian', 'vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Sở Du lịch Hà Nội',
    source_url: 'https://sodulich.hanoi.gov.vn/',
    specialties: []
  },
  // Đà Nẵng ('48') & Hội An ('49') bổ sung
  {
    venue_id: 'venue:dn:banh-trang-thit-heo-tran',
    name: 'Đặc sản Bánh tráng thịt heo Trần',
    destination_id: 20,
    former_province: 'Đà Nẵng',
    former_province_code: '48',
    address: '4 Lê Duẩn, Phường Hải Châu 1, Hải Châu, Đà Nẵng',
    lat: 16.0718,
    lng: 108.2208,
    coord_status: 'verified',
    phone: null,
    opening_hours: '09:00 - 22:00',
    hours: [{ open: '09:00', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 95000,
    price_max_vnd: 165000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Đà Nẵng',
    source_url: 'https://danangfantasticity.com/',
    specialties: ['spec:dn:banh-trang-thit-heo']
  },
  {
    venue_id: 'venue:dn:hai-san-be-man',
    name: 'Hải sản Bé Mặn Đà Nẵng',
    destination_id: 20,
    former_province: 'Đà Nẵng',
    former_province_code: '48',
    address: 'Lô 8 Võ Nguyên Giáp, Phường Mân Thái, Sơn Trà, Đà Nẵng',
    lat: 16.0715,
    lng: 108.2468,
    coord_status: 'verified',
    phone: null,
    opening_hours: '09:00 - 23:00',
    hours: [{ open: '09:00', close: '23:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 160000,
    price_max_vnd: 350000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['seafood'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Đà Nẵng',
    source_url: 'https://danangfantasticity.com/',
    specialties: ['spec:dn:hai-san-bien']
  },
  {
    venue_id: 'venue:dn:bep-cuon-da-nang',
    name: 'Nhà hàng Bếp Cuốn Đà Nẵng',
    destination_id: 20,
    former_province: 'Đà Nẵng',
    former_province_code: '48',
    address: '31-33 Trần Bạch Đằng, Phường Phước Mỹ, Sơn Trà, Đà Nẵng',
    lat: 16.0535,
    lng: 108.2452,
    coord_status: 'verified',
    phone: null,
    opening_hours: '10:30 - 21:30',
    hours: [{ open: '10:30', close: '21:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 90000,
    price_max_vnd: 180000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Đà Nẵng',
    source_url: 'https://danangfantasticity.com/',
    specialties: ['spec:dn:banh-trang-thit-heo', 'spec:dn:mi-quang']
  },
  {
    venue_id: 'venue:dn:bun-cha-ca-ba-lu',
    name: 'Bún chả cá Bà Lữ Đà Nẵng',
    destination_id: 20,
    former_province: 'Đà Nẵng',
    former_province_code: '48',
    address: '319 Hùng Vương, Phường Vĩnh Trung, Thanh Khê, Đà Nẵng',
    lat: 16.0669,
    lng: 108.2098,
    coord_status: 'verified',
    phone: null,
    opening_hours: '06:00 - 22:00',
    hours: [{ open: '06:00', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 35000,
    price_max_vnd: 60000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['fish', 'seafood'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Đà Nẵng',
    source_url: 'https://danangfantasticity.com/',
    specialties: []
  },
  {
    venue_id: 'venue:dn:nha-hang-madame-lan',
    name: 'Nhà hàng Madame Lân Đà Nẵng',
    destination_id: 20,
    former_province: 'Đà Nẵng',
    former_province_code: '48',
    address: '4 Bạch Đằng, Phường Thạch Thang, Hải Châu, Đà Nẵng',
    lat: 16.0778,
    lng: 108.2244,
    coord_status: 'verified',
    phone: null,
    opening_hours: '06:30 - 21:30',
    hours: [{ open: '06:30', close: '21:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 120000,
    price_max_vnd: 250000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Đà Nẵng',
    source_url: 'https://danangfantasticity.com/',
    specialties: ['spec:dn:mi-quang', 'spec:dn:banh-trang-thit-heo']
  },
  {
    venue_id: 'venue:qn:com-ga-ba-buoi',
    name: 'Cơm gà Bà Buội Hội An',
    destination_id: 20,
    former_province: 'Quảng Nam',
    former_province_code: '49',
    address: '22 Phan Chu Trinh, Phường Minh An, Hội An, Đà Nẵng',
    lat: 15.8788,
    lng: 108.3292,
    coord_status: 'verified',
    phone: null,
    opening_hours: '10:30 - 20:00',
    hours: [{ open: '10:30', close: '20:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 45000,
    price_max_vnd: 75000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Hội An',
    source_url: 'https://hoianworldheritage.org.vn/',
    specialties: ['spec:qn:cao-lau-com-ga-hoi-an']
  },
  {
    venue_id: 'venue:qn:morning-glory-hoi-an',
    name: 'Nhà hàng Morning Glory Original Hội An',
    destination_id: 20,
    former_province: 'Quảng Nam',
    former_province_code: '49',
    address: '106 Nguyễn Thái Học, Phường Minh An, Hội An, Đà Nẵng',
    lat: 15.8768,
    lng: 108.3279,
    coord_status: 'verified',
    phone: null,
    opening_hours: '11:00 - 22:00',
    hours: [{ open: '11:00', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 120000,
    price_max_vnd: 240000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Hội An',
    source_url: 'https://hoianworldheritage.org.vn/',
    specialties: ['spec:qn:cao-lau-com-ga-hoi-an']
  },
  {
    venue_id: 'venue:qn:cao-lau-khong-gian-xanh',
    name: 'Cao lầu Không Gian Xanh Hội An',
    destination_id: 20,
    former_province: 'Quảng Nam',
    former_province_code: '49',
    address: '687 Hai Bà Trưng, Phường Minh An, Hội An, Đà Nẵng',
    lat: 15.8794,
    lng: 108.3266,
    coord_status: 'verified',
    phone: null,
    opening_hours: '09:30 - 21:00',
    hours: [{ open: '09:30', close: '21:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 40000,
    price_max_vnd: 80000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Hội An',
    source_url: 'https://hoianworldheritage.org.vn/',
    specialties: ['spec:qn:cao-lau-com-ga-hoi-an']
  },
  // TP. Hồ Chí Minh (destId 28, '79')
  {
    venue_id: 'venue:hcm:com-tam-ba-ghien',
    name: 'Cơm tấm Ba Ghiền',
    destination_id: 28,
    former_province: 'TP. Hồ Chí Minh',
    former_province_code: '79',
    address: '84 Đặng Văn Ngữ, Phường 10, Phú Nhuận, TP. Hồ Chí Minh',
    lat: 10.7937,
    lng: 106.6708,
    coord_status: 'verified',
    phone: null,
    opening_hours: '07:30 - 20:30',
    hours: [{ open: '07:30', close: '20:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 75000,
    price_max_vnd: 140000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Sở Du lịch TP. Hồ Chí Minh',
    source_url: 'https://visithcmc.vn/',
    specialties: ['spec:hcm:com-tam-sai-gon']
  },
  {
    venue_id: 'venue:hcm:pho-hoa-pasteur',
    name: 'Phở Hòa Pasteur',
    destination_id: 28,
    former_province: 'TP. Hồ Chí Minh',
    former_province_code: '79',
    address: '260C Pasteur, Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh',
    lat: 10.7867,
    lng: 106.6885,
    coord_status: 'verified',
    phone: null,
    opening_hours: '06:00 - 22:00',
    hours: [{ open: '06:00', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 85000,
    price_max_vnd: 115000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Sở Du lịch TP. Hồ Chí Minh',
    source_url: 'https://visithcmc.vn/',
    specialties: []
  },
  {
    venue_id: 'venue:hcm:cuc-gach-quan',
    name: 'Cục Gạch Quán Sài Gòn',
    destination_id: 28,
    former_province: 'TP. Hồ Chí Minh',
    former_province_code: '79',
    address: '10 Đặng Tất, Phường Tân Định, Quận 1, TP. Hồ Chí Minh',
    lat: 10.7924,
    lng: 106.6897,
    coord_status: 'verified',
    phone: null,
    opening_hours: '09:00 - 23:00',
    hours: [{ open: '09:00', close: '23:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 150000,
    price_max_vnd: 300000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Sở Du lịch TP. Hồ Chí Minh',
    source_url: 'https://visithcmc.vn/',
    specialties: ['spec:hcm:am-thuc-nam-bo']
  },
  {
    venue_id: 'venue:hcm:nha-hang-ngon-pasteur',
    name: 'Nhà hàng Ngon 160 Pasteur',
    destination_id: 28,
    former_province: 'TP. Hồ Chí Minh',
    former_province_code: '79',
    address: '160 Pasteur, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    lat: 10.7782,
    lng: 106.6974,
    coord_status: 'verified',
    phone: null,
    opening_hours: '07:30 - 22:30',
    hours: [{ open: '07:30', close: '22:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 90000,
    price_max_vnd: 220000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Sở Du lịch TP. Hồ Chí Minh',
    source_url: 'https://visithcmc.vn/',
    specialties: ['spec:hcm:com-tam-sai-gon', 'spec:hcm:am-thuc-nam-bo']
  },
  {
    venue_id: 'venue:hcm:banh-xeo-46a',
    name: 'Bánh xèo 46A Đinh Công Tráng',
    destination_id: 28,
    former_province: 'TP. Hồ Chí Minh',
    former_province_code: '79',
    address: '46A Đinh Công Tráng, Phường Tân Định, Quận 1, TP. Hồ Chí Minh',
    lat: 10.7894,
    lng: 106.6907,
    coord_status: 'verified',
    phone: null,
    opening_hours: '10:00 - 14:00 & 16:00 - 21:00',
    hours: [
      { open: '10:00', close: '14:00', days: [0, 1, 2, 3, 4, 5, 6] },
      { open: '16:00', close: '21:00', days: [0, 1, 2, 3, 4, 5, 6] }
    ],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 95000,
    price_max_vnd: 160000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Sở Du lịch TP. Hồ Chí Minh',
    source_url: 'https://visithcmc.vn/',
    specialties: ['spec:hcm:am-thuc-nam-bo']
  },
  {
    venue_id: 'venue:hcm:hum-vegetarian',
    name: 'Nhà hàng Chay Hum Garden & Restaurant',
    destination_id: 28,
    former_province: 'TP. Hồ Chí Minh',
    former_province_code: '79',
    address: '32 Võ Văn Tần, Phường Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh',
    lat: 10.7770,
    lng: 106.6901,
    coord_status: 'verified',
    phone: null,
    opening_hours: '10:00 - 22:00',
    hours: [{ open: '10:00', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 150000,
    price_max_vnd: 300000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['vegetarian', 'vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Sở Du lịch TP. Hồ Chí Minh',
    source_url: 'https://visithcmc.vn/',
    specialties: []
  },
  // Ninh Bình (destId 14, '37')
  {
    venue_id: 'venue:nb:duc-de-ninh-binh',
    name: 'Nhà hàng Đức Dê Ninh Bình',
    destination_id: 14,
    former_province: 'Ninh Bình',
    former_province_code: '37',
    address: '29 Ngõ 458 Nguyễn Huệ, Phường Nam Bình, Hoa Lư, Ninh Bình',
    lat: 20.2442,
    lng: 105.9746,
    coord_status: 'verified',
    phone: null,
    opening_hours: '08:00 - 22:00',
    hours: [{ open: '08:00', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 120000,
    price_max_vnd: 220000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Ninh Bình',
    source_url: 'https://sodulich.ninhbinh.gov.vn/',
    specialties: ['spec:nb:de-nui-com-chay']
  },
  {
    venue_id: 'venue:nb:chinh-thu-de-nui',
    name: 'Nhà hàng Chính Thư – Đặc sản Dê núi Tràng An',
    destination_id: 14,
    former_province: 'Ninh Bình',
    former_province_code: '37',
    address: 'Khê Thượng, Xã Ninh Xuân, Hoa Lư, Ninh Bình',
    lat: 20.2584,
    lng: 105.9212,
    coord_status: 'verified',
    phone: null,
    opening_hours: '08:30 - 21:30',
    hours: [{ open: '08:30', close: '21:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 130000,
    price_max_vnd: 240000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Ninh Bình',
    source_url: 'https://sodulich.ninhbinh.gov.vn/',
    specialties: ['spec:nb:de-nui-com-chay']
  },
  {
    venue_id: 'venue:nb:thang-long-trang-an',
    name: 'Nhà hàng Thăng Long Tràng An',
    destination_id: 14,
    former_province: 'Ninh Bình',
    former_province_code: '37',
    address: 'Thôn Chi Phong, Xã Trường Yên, Hoa Lư, Ninh Bình',
    lat: 20.2798,
    lng: 105.9082,
    coord_status: 'verified',
    phone: null,
    opening_hours: '08:00 - 21:30',
    hours: [{ open: '08:00', close: '21:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 120000,
    price_max_vnd: 230000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Ninh Bình',
    source_url: 'https://sodulich.ninhbinh.gov.vn/',
    specialties: ['spec:nb:de-nui-com-chay']
  },
  {
    venue_id: 'venue:nb:tam-coc-lantern',
    name: 'Nhà hàng Chookie’s Tam Cốc Ninh Bình',
    destination_id: 14,
    former_province: 'Ninh Bình',
    former_province_code: '37',
    address: 'Đội 1 Văn Lâm, Xã Ninh Hải, Hoa Lư, Ninh Bình',
    lat: 20.2165,
    lng: 105.9361,
    coord_status: 'verified',
    phone: null,
    opening_hours: '10:00 - 22:00',
    hours: [{ open: '10:00', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 110000,
    price_max_vnd: 220000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['vegetarian', 'vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Ninh Bình',
    source_url: 'https://sodulich.ninhbinh.gov.vn/',
    specialties: []
  },
  {
    venue_id: 'venue:nb:mien-luon-ba-phan',
    name: 'Miến lươn Bà Phấn Ninh Bình',
    destination_id: 14,
    former_province: 'Ninh Bình',
    former_province_code: '37',
    address: '999 Trần Hưng Đạo, Phường Vân Giang, Hoa Lư, Ninh Bình',
    lat: 20.2566,
    lng: 105.9752,
    coord_status: 'verified',
    phone: null,
    opening_hours: '06:00 - 13:00',
    hours: [{ open: '06:00', close: '13:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 40000,
    price_max_vnd: 65000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Ninh Bình',
    source_url: 'https://sodulich.ninhbinh.gov.vn/',
    specialties: []
  },
  // Đà Lạt / Lâm Đồng (destId 26, '68')
  {
    venue_id: 'venue:dl:lau-ga-la-e-tao-ngo',
    name: 'Lẩu gà lá é Tao Ngộ Đà Lạt',
    destination_id: 26,
    former_province: 'Lâm Đồng',
    former_province_code: '68',
    address: '5 Đường 3 Tháng 4, Phường 3, Đà Lạt, Lâm Đồng',
    lat: 11.9334,
    lng: 108.4426,
    coord_status: 'verified',
    phone: null,
    opening_hours: '08:00 - 22:00',
    hours: [{ open: '08:00', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 100000,
    price_max_vnd: 170000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Lâm Đồng',
    source_url: 'https://dalat.lamdong.gov.vn/',
    specialties: ['spec:dl:lau-ga-la-e-banh-uot']
  },
  {
    venue_id: 'venue:dl:banh-uot-long-ga-trang',
    name: 'Quán Bánh ướt lòng gà Trang Đà Lạt',
    destination_id: 26,
    former_province: 'Lâm Đồng',
    former_province_code: '68',
    address: '15F Tăng Bạt Hổ, Phường 1, Đà Lạt, Lâm Đồng',
    lat: 11.9438,
    lng: 108.4363,
    coord_status: 'verified',
    phone: null,
    opening_hours: '11:00 - 20:00',
    hours: [{ open: '11:00', close: '20:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 45000,
    price_max_vnd: 75000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Lâm Đồng',
    source_url: 'https://dalat.lamdong.gov.vn/',
    specialties: ['spec:dl:lau-ga-la-e-banh-uot']
  },
  {
    venue_id: 'venue:dl:tiem-com-hoi-no',
    name: 'Tiệm Cơm Hồi Nớ Đà Lạt',
    destination_id: 26,
    former_province: 'Lâm Đồng',
    former_province_code: '68',
    address: '3B/1 Trần Hưng Đạo, Phường 10, Đà Lạt, Lâm Đồng',
    lat: 11.9389,
    lng: 108.4525,
    coord_status: 'verified',
    phone: null,
    opening_hours: '10:30 - 20:30',
    hours: [{ open: '10:30', close: '20:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 75000,
    price_max_vnd: 140000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Lâm Đồng',
    source_url: 'https://dalat.lamdong.gov.vn/',
    specialties: []
  },
  {
    venue_id: 'venue:dl:lau-bo-ba-toa-quan-go',
    name: 'Lẩu bò Ba Toa Quán Gỗ Đà Lạt',
    destination_id: 26,
    former_province: 'Lâm Đồng',
    former_province_code: '68',
    address: '1/29 Hoàng Diệu, Phường 5, Đà Lạt, Lâm Đồng',
    lat: 11.9382,
    lng: 108.4278,
    coord_status: 'verified',
    phone: null,
    opening_hours: '10:00 - 22:00',
    hours: [{ open: '10:00', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 120000,
    price_max_vnd: 200000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Lâm Đồng',
    source_url: 'https://dalat.lamdong.gov.vn/',
    specialties: []
  },
  {
    venue_id: 'venue:dl:chay-hoa-sen-da-lat',
    name: 'Nhà hàng Chay Hoa Sen Đà Lạt',
    destination_id: 26,
    former_province: 'Lâm Đồng',
    former_province_code: '68',
    address: '62 Phan Đình Phùng, Phường 1, Đà Lạt, Lâm Đồng',
    lat: 11.9462,
    lng: 108.4342,
    coord_status: 'verified',
    phone: null,
    opening_hours: '06:30 - 21:00',
    hours: [{ open: '06:30', close: '21:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 50000,
    price_max_vnd: 110000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['vegetarian', 'vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Lâm Đồng',
    source_url: 'https://dalat.lamdong.gov.vn/',
    specialties: []
  },
  // Nha Trang / Khánh Hòa (destId 24, '56')
  {
    venue_id: 'venue:nt:hai-san-thanh-suong',
    name: 'Hải sản Thanh Sương Nha Trang',
    destination_id: 24,
    former_province: 'Khánh Hòa',
    former_province_code: '56',
    address: '15 Trần Phú, Phường Vĩnh Nguyên, Nha Trang, Khánh Hòa',
    lat: 12.2089,
    lng: 109.2134,
    coord_status: 'verified',
    phone: null,
    opening_hours: '09:30 - 22:30',
    hours: [{ open: '09:30', close: '22:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 150000,
    price_max_vnd: 320000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['seafood'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Khánh Hòa',
    source_url: 'https://nhatrang-travel.com/',
    specialties: ['spec:nt:nem-nuong-bun-ca-nha-trang']
  },
  {
    venue_id: 'venue:nt:nem-nuong-dang-van-quyen',
    name: 'Nem nướng Đặng Văn Quyên Nha Trang',
    destination_id: 24,
    former_province: 'Khánh Hòa',
    former_province_code: '56',
    address: '16A Lãn Ông, Phường Xương Huân, Nha Trang, Khánh Hòa',
    lat: 12.2535,
    lng: 109.1924,
    coord_status: 'verified',
    phone: null,
    opening_hours: '07:30 - 21:30',
    hours: [{ open: '07:30', close: '21:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 55000,
    price_max_vnd: 95000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Khánh Hòa',
    source_url: 'https://nhatrang-travel.com/',
    specialties: ['spec:nt:nem-nuong-bun-ca-nha-trang']
  },
  {
    venue_id: 'venue:nt:bun-ca-nam-beo',
    name: 'Bún cá Năm Beo Chợ Đầm Nha Trang',
    destination_id: 24,
    former_province: 'Khánh Hòa',
    former_province_code: '56',
    address: 'B2 Chung cư Phan Bội Châu, Phường Xương Huân, Nha Trang, Khánh Hòa',
    lat: 12.2546,
    lng: 109.1931,
    coord_status: 'verified',
    phone: null,
    opening_hours: '06:00 - 21:00',
    hours: [{ open: '06:00', close: '21:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 40000,
    price_max_vnd: 65000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['seafood', 'fish'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Khánh Hòa',
    source_url: 'https://nhatrang-travel.com/',
    specialties: ['spec:nt:nem-nuong-bun-ca-nha-trang']
  },
  {
    venue_id: 'venue:nt:com-nieu-huong-viet',
    name: 'Nhà hàng Cơm niêu Hương Việt Nha Trang',
    destination_id: 24,
    former_province: 'Khánh Hòa',
    former_province_code: '56',
    address: '100 Trần Phú, Phường Lộc Thọ, Nha Trang, Khánh Hòa',
    lat: 12.2312,
    lng: 109.1972,
    coord_status: 'verified',
    phone: null,
    opening_hours: '10:00 - 22:00',
    hours: [{ open: '10:00', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 100000,
    price_max_vnd: 200000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Khánh Hòa',
    source_url: 'https://nhatrang-travel.com/',
    specialties: []
  },
  // Phú Quốc / An Giang (destId 32, '91')
  {
    venue_id: 'venue:pq:bun-quay-kien-xay',
    name: 'Bún quậy Kiến Xây Phú Quốc',
    destination_id: 32,
    former_province: 'Kiên Giang',
    former_province_code: '91',
    address: '28 Bạch Đằng, Phường Dương Đông, Phú Quốc, An Giang',
    lat: 10.2178,
    lng: 103.9592,
    coord_status: 'verified',
    phone: null,
    opening_hours: '07:00 - 23:00',
    hours: [{ open: '07:00', close: '23:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 55000,
    price_max_vnd: 90000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['seafood'],
    open_status: 'open',
    source_name: 'Cục Du lịch Quốc gia Việt Nam',
    source_url: 'https://vietnamtourism.gov.vn/',
    specialties: ['spec:pq:bun-quay-goi-ca-trich']
  },
  {
    venue_id: 'venue:pq:nha-hang-ra-khoi',
    name: 'Nhà hàng Hải sản Ra Khơi Phú Quốc',
    destination_id: 32,
    former_province: 'Kiên Giang',
    former_province_code: '91',
    address: '131 Đường 30 Tháng 4, Phường Dương Đông, Phú Quốc, An Giang',
    lat: 10.2135,
    lng: 103.9672,
    coord_status: 'verified',
    phone: null,
    opening_hours: '09:00 - 22:30',
    hours: [{ open: '09:00', close: '22:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 160000,
    price_max_vnd: 350000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['seafood'],
    open_status: 'open',
    source_name: 'Cục Du lịch Quốc gia Việt Nam',
    source_url: 'https://vietnamtourism.gov.vn/',
    specialties: ['spec:pq:bun-quay-goi-ca-trich']
  },
  {
    venue_id: 'venue:pq:hai-san-xin-chao',
    name: 'Nhà hàng Xin Chào Phú Quốc',
    destination_id: 32,
    former_province: 'Kiên Giang',
    former_province_code: '91',
    address: '66 Trần Hưng Đạo, Phường Dương Đông, Phú Quốc, An Giang',
    lat: 10.2116,
    lng: 103.9588,
    coord_status: 'verified',
    phone: null,
    opening_hours: '10:00 - 22:30',
    hours: [{ open: '10:00', close: '22:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 150000,
    price_max_vnd: 320000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['seafood', 'vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Cục Du lịch Quốc gia Việt Nam',
    source_url: 'https://vietnamtourism.gov.vn/',
    specialties: ['spec:pq:bun-quay-goi-ca-trich']
  },
  {
    venue_id: 'venue:pq:bun-ken-ut-luom',
    name: 'Bún kèn Út Lượm Phú Quốc',
    destination_id: 32,
    former_province: 'Kiên Giang',
    former_province_code: '91',
    address: '42 Đường 30 Tháng 4, Phường Dương Đông, Phú Quốc, An Giang',
    lat: 10.2156,
    lng: 103.9621,
    coord_status: 'verified',
    phone: null,
    opening_hours: '06:00 - 12:00',
    hours: [{ open: '06:00', close: '12:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 35000,
    price_max_vnd: 55000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch'],
    dietary_tags: ['fish'],
    open_status: 'open',
    source_name: 'Cục Du lịch Quốc gia Việt Nam',
    source_url: 'https://vietnamtourism.gov.vn/',
    specialties: []
  },
  // Sa Pa / Lào Cai (destId 7, '10')
  {
    venue_id: 'venue:sp:nha-hang-a-phu',
    name: 'Nhà hàng A Phủ Sa Pa',
    destination_id: 7,
    former_province: 'Lào Cai',
    former_province_code: '10',
    address: '15 Fansipan, Phường Sa Pa, TX. Sa Pa, Lào Cai',
    lat: 22.3338,
    lng: 103.8407,
    coord_status: 'verified',
    phone: null,
    opening_hours: '09:00 - 22:30',
    hours: [{ open: '09:00', close: '22:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 140000,
    price_max_vnd: 260000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['fish'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Lào Cai',
    source_url: 'https://dulichlaocai.vn/',
    specialties: ['spec:sp:lau-ca-tam-thang-co']
  },
  {
    venue_id: 'venue:sp:vua-ca-tam-sapa',
    name: 'Nhà hàng Lẩu cá tầm Vua Cá Tầm Sa Pa',
    destination_id: 7,
    former_province: 'Lào Cai',
    former_province_code: '10',
    address: '09B Xuân Viên, Phường Sa Pa, TX. Sa Pa, Lào Cai',
    lat: 22.3361,
    lng: 103.8434,
    coord_status: 'verified',
    phone: null,
    opening_hours: '09:30 - 22:30',
    hours: [{ open: '09:30', close: '22:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 150000,
    price_max_vnd: 280000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['fish'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Lào Cai',
    source_url: 'https://dulichlaocai.vn/',
    specialties: ['spec:sp:lau-ca-tam-thang-co']
  },
  {
    venue_id: 'venue:sp:red-dzao-house',
    name: 'Nhà hàng Red Dzao House Sa Pa',
    destination_id: 7,
    former_province: 'Lào Cai',
    former_province_code: '10',
    address: '4B Thác Bạc, Phường Sa Pa, TX. Sa Pa, Lào Cai',
    lat: 22.3382,
    lng: 103.8392,
    coord_status: 'verified',
    phone: null,
    opening_hours: '08:00 - 22:00',
    hours: [{ open: '08:00', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 130000,
    price_max_vnd: 250000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch', 'dinner'],
    dietary_tags: ['vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Lào Cai',
    source_url: 'https://dulichlaocai.vn/',
    specialties: ['spec:sp:lau-ca-tam-thang-co']
  },
  {
    venue_id: 'venue:sp:con-sui-ong-ha',
    name: 'Phở Cốn Sủi Ông Há Sa Pa',
    destination_id: 7,
    former_province: 'Lào Cai',
    former_province_code: '10',
    address: '436 Điện Biên Phủ, Phường Sa Pa, TX. Sa Pa, Lào Cai',
    lat: 22.3408,
    lng: 103.8476,
    coord_status: 'verified',
    phone: null,
    opening_hours: '06:00 - 14:00',
    hours: [{ open: '06:00', close: '14:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 40000,
    price_max_vnd: 60000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Lào Cai',
    source_url: 'https://dulichlaocai.vn/',
    specialties: []
  },
  // Hạ Long / Quảng Ninh (destId 11, '22')
  {
    venue_id: 'venue:hl:hong-hanh-3',
    name: 'Nhà hàng Hồng Hạnh 3 Bãi Cháy Hạ Long',
    destination_id: 11,
    former_province: 'Quảng Ninh',
    former_province_code: '22',
    address: '50 Hạ Long, Phường Bãi Cháy, Hạ Long, Quảng Ninh',
    lat: 20.9576,
    lng: 107.0528,
    coord_status: 'verified',
    phone: null,
    opening_hours: '09:30 - 22:30',
    hours: [{ open: '09:30', close: '22:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 180000,
    price_max_vnd: 350000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['seafood'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Quảng Ninh',
    source_url: 'https://halongtourism.com.vn/',
    specialties: ['spec:hl:cha-muc-hai-san-ha-long']
  },
  {
    venue_id: 'venue:hl:cua-vang-bai-chay',
    name: 'Nhà hàng Cua Vàng Bãi Cháy Hạ Long',
    destination_id: 11,
    former_province: 'Quảng Ninh',
    former_province_code: '22',
    address: '32 Phan Chu Trinh, Phường Bãi Cháy, Hạ Long, Quảng Ninh',
    lat: 20.9554,
    lng: 107.0436,
    coord_status: 'verified',
    phone: null,
    opening_hours: '09:30 - 22:30',
    hours: [{ open: '09:30', close: '22:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 180000,
    price_max_vnd: 360000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['seafood'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Quảng Ninh',
    source_url: 'https://halongtourism.com.vn/',
    specialties: ['spec:hl:cha-muc-hai-san-ha-long']
  },
  {
    venue_id: 'venue:hl:banh-cuon-cha-muc-ba-ngan',
    name: 'Bánh cuốn chả mực Bà Ngân Hạ Long',
    destination_id: 11,
    former_province: 'Quảng Ninh',
    former_province_code: '22',
    address: '34 Đoàn Thị Điểm, Phường Bạch Đằng, Hạ Long, Quảng Ninh',
    lat: 20.9522,
    lng: 107.0816,
    coord_status: 'verified',
    phone: null,
    opening_hours: '06:00 - 13:30',
    hours: [{ open: '06:00', close: '13:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 45000,
    price_max_vnd: 75000,
    price_verified: 1,
    meal_slots: ['breakfast', 'lunch'],
    dietary_tags: ['seafood'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Quảng Ninh',
    source_url: 'https://halongtourism.com.vn/',
    specialties: ['spec:hl:cha-muc-hai-san-ha-long']
  },
  {
    venue_id: 'venue:hl:phuong-nam-ha-long',
    name: 'Nhà hàng Phương Nam Hạ Long',
    destination_id: 11,
    former_province: 'Quảng Ninh',
    former_province_code: '22',
    address: 'Đường Đỗ Sỹ Họa, Khu đô thị Cái Dăm, Phường Bãi Cháy, Hạ Long, Quảng Ninh',
    lat: 20.9518,
    lng: 107.0221,
    coord_status: 'verified',
    phone: null,
    opening_hours: '09:30 - 22:00',
    hours: [{ open: '09:30', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 150000,
    price_max_vnd: 300000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['seafood', 'vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Quảng Ninh',
    source_url: 'https://halongtourism.com.vn/',
    specialties: ['spec:hl:cha-muc-hai-san-ha-long']
  },
  // Phú Thọ & Tam Đảo (destId 9, '25' / '26')
  {
    venue_id: 'venue:pt:ca-lang-song-lo-viet-tri',
    name: 'Nhà hàng Cá Lăng Sông Lô Việt Trì',
    destination_id: 9,
    former_province: 'Phú Thọ',
    former_province_code: '25',
    address: 'Đường Nguyễn Tất Thành, Phường Trưng Vương, Việt Trì, Phú Thọ',
    lat: 21.3186,
    lng: 105.4148,
    coord_status: 'verified',
    phone: null,
    opening_hours: '09:30 - 22:00',
    hours: [{ open: '09:30', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 130000,
    price_max_vnd: 220000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['fish'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Phú Thọ',
    source_url: 'https://dulichphutho.com.vn/',
    specialties: ['spec:pt:ca-lang-song-lo']
  },
  {
    venue_id: 'venue:pt:nha-hang-hai-dang-viet-tri',
    name: 'Nhà hàng Hải Đăng Việt Trì',
    destination_id: 9,
    former_province: 'Phú Thọ',
    former_province_code: '25',
    address: 'Khu đô thị Đồng Cả, Phường Tiên Cát, Việt Trì, Phú Thọ',
    lat: 21.3095,
    lng: 105.3982,
    coord_status: 'verified',
    phone: null,
    opening_hours: '09:00 - 21:30',
    hours: [{ open: '09:00', close: '21:30', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 110000,
    price_max_vnd: 190000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: ['vegetarian_friendly'],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Phú Thọ',
    source_url: 'https://dulichphutho.com.vn/',
    specialties: ['spec:pt:ca-lang-song-lo']
  },
  {
    venue_id: 'venue:pt:khong-gian-quan-tam-dao',
    name: 'Nhà hàng Không Gian Quán Tam Đảo',
    destination_id: 9,
    former_province: 'Vĩnh Phúc',
    former_province_code: '26',
    address: 'Khu 1 Thị trấn Tam Đảo, Tam Đảo, khu vực Vĩnh Phúc trước đây, Phú Thọ',
    lat: 21.4566,
    lng: 105.6442,
    coord_status: 'verified',
    phone: null,
    opening_hours: '08:30 - 22:00',
    hours: [{ open: '08:30', close: '22:00', days: [0, 1, 2, 3, 4, 5, 6] }],
    hours_verified: 1,
    serves_late_night: 0,
    price_min_vnd: 120000,
    price_max_vnd: 220000,
    price_verified: 1,
    meal_slots: ['lunch', 'dinner'],
    dietary_tags: [],
    open_status: 'open',
    source_name: 'Cổng Thông tin Du lịch Phú Thọ',
    source_url: 'https://dulichphutho.com.vn/',
    specialties: []
  }
];

function parseJsonSafe(raw, fallback = []) {
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw || 'null');
    return parsed == null ? fallback : parsed;
  } catch {
    return fallback;
  }
}

async function seedCulinaryCatalog(db = getDb()) {
  const hasSpec = await db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='regional_specialties'");
  if (!hasSpec) return { specialties: 0, venues: 0 };

  const upsertSpec = `
    INSERT INTO regional_specialties (
      specialty_id, name, destination_id, former_province, former_province_code,
      food_role, meal_slots_json, dietary_tags_json, origin_story,
      typical_price_min, typical_price_max, price_verified,
      source_name, source_url, checked_at, is_active
    ) VALUES (
      @specialty_id, @name, @destination_id, @former_province, @former_province_code,
      @food_role, @meal_slots_json, @dietary_tags_json, @origin_story,
      @typical_price_min, @typical_price_max, @price_verified,
      @source_name, @source_url, date('now','localtime'), 1
    )
    ON CONFLICT(specialty_id) DO NOTHING
  `;

  const upsertVenue = `
    INSERT INTO dining_venues (
      venue_id, name, destination_id, former_province, former_province_code,
      address, lat, lng, coord_status, phone, opening_hours, hours_json,
      hours_verified, serves_late_night, price_min_vnd, price_max_vnd, price_verified,
      meal_slots_json, dietary_tags_json, open_status, source_name, source_url, checked_at, is_active
    ) VALUES (
      @venue_id, @name, @destination_id, @former_province, @former_province_code,
      @address, @lat, @lng, @coord_status, @phone, @opening_hours, @hours_json,
      @hours_verified, @serves_late_night, @price_min_vnd, @price_max_vnd, @price_verified,
      @meal_slots_json, @dietary_tags_json, @open_status, @source_name, @source_url, date('now','localtime'), 1
    )
    ON CONFLICT(venue_id) DO NOTHING
  `;

  const linkStmt = 'INSERT OR IGNORE INTO specialty_venues (specialty_id, venue_id) VALUES (?, ?)';
  const destIds = new Set((await db.all('SELECT id FROM destinations')).map(r => Number(r.id)));

  await db.batchWrites(write => {
    for (const s of CURATED_SPECIALTIES) {
      if (!destIds.has(s.destination_id)) continue;
      write(upsertSpec, {
        ...s,
        meal_slots_json: JSON.stringify(s.meal_slots),
        dietary_tags_json: JSON.stringify(s.dietary_tags)
      });
    }
    for (const v of CURATED_VENUES) {
      if (!destIds.has(v.destination_id)) continue;
      write(upsertVenue, {
        ...v,
        hours_json: JSON.stringify(v.hours),
        meal_slots_json: JSON.stringify(v.meal_slots),
        dietary_tags_json: JSON.stringify(v.dietary_tags)
      });
      for (const specId of v.specialties || []) {
        write(linkStmt, specId, v.venue_id);
      }
    }
  });

  return {
    specialties: (await db.get('SELECT COUNT(*) as c FROM regional_specialties WHERE is_active = 1')).c,
    venues: (await db.get('SELECT COUNT(*) as c FROM dining_venues WHERE is_active = 1')).c
  };
}

function hhmmToMinutes(hhmm) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '').trim());
  if (!m) return null;
  const h = Number(m[1]), min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

/**
 * Checks whether a venue's opening hours cover a requested HH:MM time,
 * accurately handling past-midnight spans such as 18:00 - 02:00 or 22:00 - 04:00!
 */
function isVenueOpenAt(venue, timeHHMM, dayOfWeek = null) {
  const target = hhmmToMinutes(timeHHMM);
  if (target === null) return true;
  const spans = parseJsonSafe(venue.hours_json ?? venue.hours, []);
  if (!spans.length) return false; // Unverified / missing structured hours must NOT pretend to be open!
  for (const span of spans) {
    const openMin = hhmmToMinutes(span.open);
    const closeMin = hhmmToMinutes(span.close);
    if (openMin === null || closeMin === null) continue;
    const serviceDay = openMin > closeMin && target < closeMin ? (dayOfWeek + 6) % 7 : dayOfWeek;
    if (dayOfWeek != null && Array.isArray(span.days) && !span.days.includes(serviceDay)) continue;
    if (openMin < closeMin) {
      if (target >= openMin && target < closeMin) return true;
    } else if (openMin > closeMin) {
      // Past-midnight range e.g. 18:00 -> 02:00 (1080..1439 OR 0..120)
      if (target >= openMin || target < closeMin) return true;
    } else {
      return true; // 24h
    }
  }
  return false;
}

function haversineKm(lat1, lng1, lat2, lng2) {
  if (![lat1, lng1, lat2, lng2].every(v => typeof v === 'number' && Number.isFinite(v))) return null;
  const rad = d => d * Math.PI / 180;
  const dLat = rad(lat2 - lat1), dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Number((12742 * Math.asin(Math.sqrt(Math.min(1, a)))).toFixed(1));
}

function hydrateSpecialty(row) {
  return {
    specialtyId: row.specialty_id,
    name: row.name,
    destinationId: row.destination_id,
    formerProvince: row.former_province,
    formerProvinceCode: row.former_province_code,
    foodRole: row.food_role,
    mealSlots: parseJsonSafe(row.meal_slots_json, []),
    dietaryTags: parseJsonSafe(row.dietary_tags_json, []),
    originStory: row.origin_story,
    typicalPriceMin: row.typical_price_min,
    typicalPriceMax: row.typical_price_max,
    priceVerified: Boolean(row.price_verified),
    sourceName: row.source_name,
    sourceUrl: row.source_url,
    checkedAt: row.checked_at,
    imageUrl: row.image_url || null
  };
}

function hydrateVenue(row, specialties = [], participants = 1, nearPoint = null) {
  const count = Math.max(1, Number(participants) || 1);
  const perPersonMin = row.price_min_vnd != null ? Number(row.price_min_vnd) : null;
  const perPersonMax = row.price_max_vnd != null ? Number(row.price_max_vnd) : null;
  const groupEstimateMin = perPersonMin != null ? perPersonMin * count : null;
  const groupEstimateMax = perPersonMax != null ? perPersonMax * count : null;
  const distanceKm = nearPoint ? haversineKm(nearPoint.lat, nearPoint.lng, row.lat, row.lng) : null;

  return {
    venueId: row.venue_id,
    name: row.name,
    destinationId: row.destination_id,
    formerProvince: row.former_province,
    formerProvinceCode: row.former_province_code,
    address: row.address,
    lat: row.coord_status === 'verified' ? row.lat : null,
    lng: row.coord_status === 'verified' ? row.lng : null,
    coordStatus: row.coord_status,
    phone: row.phone || null,
    openingHours: row.opening_hours || null,
    hours: parseJsonSafe(row.hours_json, []),
    hoursVerified: Boolean(row.hours_verified),
    servesLateNight: Boolean(row.serves_late_night),
    mealSlots: parseJsonSafe(row.meal_slots_json, []),
    dietaryTags: parseJsonSafe(row.dietary_tags_json, []),
    openStatus: row.open_status,
    pricePerPersonVnd: perPersonMin != null ? { min: perPersonMin, max: perPersonMax ?? perPersonMin } : null,
    groupEstimateVnd: groupEstimateMin != null ? { min: groupEstimateMin, max: groupEstimateMax ?? groupEstimateMin, participants: count } : null,
    priceVerified: Boolean(row.price_verified),
    priceNote: row.price_verified ? 'Khoảng giá tham khảo có nguồn' : 'Giá ước tính chưa xác minh trực tiếp',
    internalRating: row.internal_rating != null ? Number(row.internal_rating) : null,
    internalReviewCount: Number(row.internal_review_count) || 0,
    isFamousVenue: isFamousDiningVenue(row),
    // Google rating is strictly separate and NEVER defaulted to 4.5!
    googlePlaces: row.google_place_id ? {
      placeId: row.google_place_id,
      rating: row.google_rating != null ? Number(row.google_rating) : null,
      userRatingCount: row.google_user_rating_count != null ? Number(row.google_user_rating_count) : null,
      mapsUri: row.google_maps_uri || null,
      fetchedAt: row.google_fetched_at || null
    } : null,
    distanceKm,
    specialties,
    imageUrl: row.image_url || null,
    moderationStatus: row.moderation_status || 'approved',
    submittedBy: row.submitted_by ?? null,
    sourceName: row.source_name,
    sourceUrl: row.source_url,
    checkedAt: row.checked_at
  };
}

async function listVenues(destinationId, db = getDb(), { includePending = false } = {}) {
  const venueModClause = includePending ? '' : await approvedSql(db, 'dining_venues', 'v');
  const rows = await db.all(`
    SELECT v.*, s.name AS dish FROM dining_venues v
    JOIN destinations d ON d.id=v.destination_id AND d.is_active=1
    LEFT JOIN specialty_venues l ON l.venue_id=v.venue_id
    LEFT JOIN regional_specialties s ON s.specialty_id=l.specialty_id AND s.is_active=1
      AND s.destination_id=v.destination_id
    WHERE v.is_active=1 AND v.destination_id=? AND v.open_status NOT IN ('closed','temp_closed')${venueModClause}
    ORDER BY v.hours_verified DESC, v.name, v.venue_id, s.name`,destinationId);
  const results = new Map();
  for (const row of rows) {
    if (!results.has(row.venue_id)) results.set(row.venue_id, hydrateVenue(row));
    if (row.dish) results.get(row.venue_id).specialties.push(row.dish);
  }
  return [...results.values()];
}

async function listSpecialties({ destinationId, formerCodes = null, foodRole = null, db = getDb() } = {}) {
  const unit = destinationId ? getUnitByDestinationId(destinationId) : null;
  const allowedCodes = unit ? parseFormerCodes(formerCodes, unit) : [];
  const isSubset = Boolean(unit?.merged && allowedCodes.length > 0 && allowedCodes.length < unit.formerUnits.length);

  let sql = 'SELECT * FROM regional_specialties WHERE is_active = 1';
  const params = [];
  if (destinationId) { sql += ' AND destination_id = ?'; params.push(Number(destinationId)); }
  if (foodRole) { sql += ' AND food_role = ?'; params.push(foodRole); }
  sql += ' ORDER BY name ASC';

  return (await db.all(sql, ...params))
    .filter(row => !isSubset || (row.former_province_code && allowedCodes.includes(row.former_province_code)))
    .map(hydrateSpecialty);
}

async function recommendMeals({
  destinationId,
  formerCodes = null,
  mealSlot = 'lunch',
  timeHHMM = null,
  dayOfWeek = null,
  participants = 2,
  groupBudgetVnd = null,
  dietary = null,
  nearLat = null,
  nearLng = null,
  enrichWithPlaces = false,
  placesAdapter = null,
  db = getDb()
} = {}) {
  const unit = destinationId ? getUnitByDestinationId(destinationId) : null;
  const allowedCodes = unit ? parseFormerCodes(formerCodes, unit) : [];
  const isSubset = Boolean(unit?.merged && allowedCodes.length > 0 && allowedCodes.length < unit.formerUnits.length);
  const slot = ['breakfast', 'lunch', 'dinner', 'late_night', 'snack'].includes(mealSlot) ? mealSlot : 'lunch';
  const defaultTimeBySlot = { breakfast: '07:30', lunch: '12:00', dinner: '19:00', late_night: '00:30', snack: '15:30' };
  const targetTime = timeHHMM || defaultTimeBySlot[slot];
  const nearPoint = nearLat != null && nearLng != null && Number.isFinite(Number(nearLat)) && Number.isFinite(Number(nearLng))
    ? { lat: Number(nearLat), lng: Number(nearLng) }
    : null;
  const count = Math.max(1, Number(participants) || 1);
  const wantVeg = dietary && /chay|veg/i.test(String(dietary));

  const specRows = (await db.all('SELECT * FROM regional_specialties WHERE is_active = 1' + (destinationId ? ' AND destination_id = ?' : ''), ...(destinationId ? [Number(destinationId)] : [])))
    .filter(s => !isSubset || (s.former_province_code && allowedCodes.includes(s.former_province_code)));

  const links = await db.all('SELECT specialty_id, venue_id FROM specialty_venues');
  const specsByVenue = new Map();
  const specMap = new Map(specRows.map(s => [s.specialty_id, hydrateSpecialty(s)]));
  for (const l of links) {
    if (!specMap.has(l.specialty_id)) continue;
    if (!specsByVenue.has(l.venue_id)) specsByVenue.set(l.venue_id, []);
    specsByVenue.get(l.venue_id).push(specMap.get(l.specialty_id));
  }

  const venueModClause = await approvedSql(db, 'dining_venues');
  const venueRows = (await db.all("SELECT * FROM dining_venues WHERE is_active = 1 AND open_status NOT IN ('closed','temp_closed')" + venueModClause + (destinationId ? ' AND destination_id = ?' : ''), ...(destinationId ? [Number(destinationId)] : [])))
    .filter(v => !isSubset || (v.former_province_code && allowedCodes.includes(v.former_province_code)));

  const matched = [];
  for (const row of venueRows) {
    const slots = parseJsonSafe(row.meal_slots_json, []);
    const tags = parseJsonSafe(row.dietary_tags_json, []);
    const venueSpecs = specsByVenue.get(row.venue_id) || [];

    // NEVER turn a pure takeaway_gift shop into a main meal venue
    if (['breakfast', 'lunch', 'dinner'].includes(slot) && venueSpecs.length > 0 && venueSpecs.every(s => s.foodRole !== 'main_meal')) {
      continue;
    }

    if (wantVeg && !tags.some(t => /veg|chay/i.test(t))) continue;

    // Late-night rule: MUST have verified past-midnight / late-night service AND be open at targetTime!
    if (slot === 'late_night') {
      if (!row.serves_late_night || !row.hours_verified || !isVenueOpenAt(row, targetTime, dayOfWeek)) {
        continue;
      }
    } else {
      const slotMatches = slots.length ? slots.includes(slot) : isVenueOpenAt(row, targetTime, dayOfWeek);
      if (!slotMatches) continue;
      if (row.hours_verified && !isVenueOpenAt(row, targetTime, dayOfWeek)) continue;
    }

    const hydrated = hydrateVenue(row, venueSpecs, count, nearPoint);
    if (groupBudgetVnd != null && Number.isFinite(Number(groupBudgetVnd)) && hydrated.groupEstimateVnd?.min != null) {
      if (hydrated.groupEstimateVnd.min > Number(groupBudgetVnd)) continue;
    }
    matched.push(hydrated);
  }

  // Sort by distance (if provided), then verified hours/price, then name
  matched.sort((a, b) =>
    (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999) ||
    Number(b.hoursVerified) - Number(a.hoursVerified) ||
    Number(b.priceVerified) - Number(a.priceVerified) ||
    a.name.localeCompare(b.name, 'vi')
  );

  // Optional backend Google Places enrichment (strictly respecting policy & working cleanly without key)
  const adapter = placesAdapter || createGooglePlacesAdapter();
  let placesApiStatus = adapter.isConfigured() ? 'configured' : 'unconfigured';
  if (enrichWithPlaces && adapter.isConfigured() && matched.length) {
    for (const venue of matched.slice(0, 3)) {
      const res = await adapter.lookupVenue({
        name: venue.name,
        address: venue.address,
        lat: venue.lat,
        lng: venue.lng,
        placeId: venue.googlePlaces?.placeId
      });
      if (res.status === 'ok' && res.data) {
        venue.googlePlaces = {
          placeId: res.data.googlePlaceId,
          rating: res.data.googleRating,
          userRatingCount: res.data.googleUserRatingCount,
          mapsUri: res.data.googleMapsUri,
          openingHoursWeekdayText: res.data.openingHoursWeekdayText,
          fetchedAt: res.data.fetchedAt,
          attribution: res.attribution
        };
      } else if (res.status === 'quota_exceeded') {
        placesApiStatus = 'quota_exceeded';
        break;
      }
    }
  }

  // Reference specialties separated by role (main meals vs snacks vs takeaway gifts)
  const allSpecs = specRows.map(hydrateSpecialty);
  const takeawayGifts = allSpecs.filter(s => s.foodRole === 'takeaway_gift');
  const mealSpecialties = allSpecs.filter(s => s.foodRole !== 'takeaway_gift');

  if (!matched.length) {
    const suggestion = slot === 'late_night'
      ? `Chưa có quán ăn đêm đã xác minh mở cửa lúc ${targetTime} trong khu vực đã chọn. Bạn nên đổi sang ăn tối sớm hơn (trước 21:30) hoặc tham khảo món đặc sản địa phương dưới đây (chưa có địa chỉ quán mở khuya được xác minh).`
      : `Chưa tìm thấy quán phục vụ phù hợp cho bữa ${slot} lúc ${targetTime} theo tiêu chí đã chọn. Bạn có thể nới khung giờ, đổi chế độ ăn hoặc tham khảo các đặc sản vùng bên dưới.`;
    return {
      status: 'no_open_venue',
      mealSlot: slot,
      requestedTime: targetTime,
      participants: count,
      placesApiStatus,
      source: 'internal_catalog',
      message: suggestion,
      venues: [],
      referenceSpecialties: mealSpecialties,
      takeawayGifts
    };
  }

  return {
    status: 'ok',
    mealSlot: slot,
    requestedTime: targetTime,
    participants: count,
    placesApiStatus,
    source: 'internal_catalog',
    venues: matched,
    referenceSpecialties: mealSpecialties,
    takeawayGifts
  };
}

/**
 * Hybrid real restaurant lookup used by both AI Planner & 2 AI Chatboxes:
 * 1. Prioritizes Google Places API (New) when configured (respecting short-TTL cache & strict rating separation)
 * 2. Combines/falls back seamlessly to verified internal `dining_venues`
 * 3. Attaches both `googleMapsUrl` (place view) and `googleMapsDirectionsUrl` (1-click navigation `/maps/dir/?api=1&...`)
 * 4. Provides an honest `fallbackSearchUrl` when neither Places API nor internal catalog has a venue in a sparse region.
 */
async function lookupHybridRestaurants({
  destinationId = null,
  destinationName = '',
  formerCodes = null,
  mealSlot = 'lunch',
  timeHHMM = null,
  anchorLat = null,
  anchorLng = null,
  anchorName = '',
  anchorAddress = '',
  travelMode = 'driving',
  query = '',
  dietary = '',
  budgetTier = '',
  participants = 2,
  excludeVenueIds = new Set(),
  excludeNames = new Set(),
  maxResults = 3,
  placesAdapter = null,
  db = getDb()
} = {}) {
  let resolvedDestId = destinationId ? Number(destinationId) : null;
  let resolvedDestName = String(destinationName || '').trim();
  let resolvedFormerCodes = Array.isArray(formerCodes) ? [...formerCodes] : null;
  if (!resolvedDestId && resolvedDestName) {
    const adminHit = resolveAdminUnit(resolvedDestName);
    if (adminHit?.unit) {
      resolvedDestId = adminHit.unit.destinationId;
      if (!resolvedFormerCodes?.length && adminHit.former?.oldCode && stripAdminPrefix(normalizeAdminText(resolvedDestName)) !== stripAdminPrefix(normalizeAdminText(adminHit.unit.name))) {
        resolvedFormerCodes = [adminHit.former.oldCode];
      }
      resolvedDestName = adminHit.former?.name || adminHit.unit.name;
    }
  } else if (resolvedDestId && !resolvedDestName) {
    resolvedDestName = getUnitByDestinationId(resolvedDestId)?.name || '';
  }

  const adapter = placesAdapter || googlePlacesAdapter || createGooglePlacesAdapter();
  const excludedIds = excludeVenueIds instanceof Set ? excludeVenueIds : new Set(excludeVenueIds || []);
  const excludedNorms = new Set([...(excludeNames || [])].map(n => normalizeAdminText(n)).filter(Boolean));
  const limit = Math.max(1, Math.min(8, Number(maxResults) || 3));
  const results = [];
  const seenNorm = new Set();

  const pushCard = card => {
    if (!card?.name) return;
    const norm = normalizeAdminText(card.name);
    if (!norm || seenNorm.has(norm) || excludedNorms.has(norm)) return;
    if (card.venueId && excludedIds.has(card.venueId)) return;
    if (card.googlePlaceId && excludedIds.has(card.googlePlaceId)) return;
    seenNorm.add(norm);
    results.push(card);
  };

  // 1. Google Places API (New) primary lookup when configured
  let placesStatus = adapter.isConfigured() ? 'configured' : 'unconfigured';
  if (adapter.isConfigured()) {
    const gpRes = await adapter.searchNearbyRestaurants({
      lat: anchorLat,
      lng: anchorLng,
      radiusMeters: anchorLat != null && anchorLng != null ? 4500 : 12000,
      query,
      destinationName: resolvedDestName,
      mealSlot,
      dietary,
      budgetTier,
      openAtHHMM: timeHHMM || '',
      maxResultCount: Math.max(limit + 2, 5)
    });
    placesStatus = gpRes.status;
    if (gpRes.status === 'ok' && Array.isArray(gpRes.restaurants)) {
      for (const r of gpRes.restaurants) {
        const addrInfo = formatSpecificAddress({ address: r.address || '', destinationName: resolvedDestName });
        const displayAddr = addrInfo.verified ? addrInfo.address : (r.address || resolvedDestName);
        const mapsUrl = r.googleMapsUri || buildGoogleMapsUrl({
          name: r.name,
          address: displayAddr,
          googlePlaceId: r.googlePlaceId,
          destinationName: resolvedDestName
        });
        const dirUrl = buildGoogleMapsDirectionsUrl({
          destinationName: r.name,
          destinationAddress: displayAddr,
          destinationPlaceId: r.googlePlaceId,
          destLat: r.lat,
          destLng: r.lng,
          provinceName: resolvedDestName,
          originLat: anchorLat,
          originLng: anchorLng,
          originName: anchorName,
          originAddress: anchorAddress,
          travelMode
        });
        pushCard({
          id: r.googlePlaceId,
          venueId: `gplace:${r.googlePlaceId}`,
          googlePlaceId: r.googlePlaceId,
          name: r.name,
          mainDish: r.primaryTypeLabel || 'Ẩm thực địa phương',
          address: displayAddr,
          display_address: displayAddr,
          addressVerified: Boolean(r.address),
          destinationId: resolvedDestId,
          destinationName: resolvedDestName,
          lat: r.lat,
          lng: r.lng,
          openingHours: r.openingHours || null,
          googleRating: r.googleRating,
          googleUserRatingCount: r.googleUserRatingCount,
          googleMapsUrl: mapsUrl,
          google_maps_url: mapsUrl,
          googleMapsDirectionsUrl: dirUrl,
          google_maps_directions_url: dirUrl,
          source: 'google_places',
          attribution: gpRes.attribution
        });
        if (results.length >= limit) break;
      }
    }
  }

  // 2. Hybrid merge / fallback with verified internal `dining_venues`
  if (results.length < limit && resolvedDestId) {
    const internal = await recommendMeals({
      destinationId: resolvedDestId,
      formerCodes: resolvedFormerCodes,
      mealSlot,
      timeHHMM,
      participants,
      dietary,
      nearLat: anchorLat,
      nearLng: anchorLng,
      enrichWithPlaces: false,
      placesAdapter: adapter,
      db
    });
    const qNorm = normalizeAdminText(query);
    let internalVenues = Array.isArray(internal.venues) ? [...internal.venues] : [];
    if (qNorm) {
      internalVenues.sort((a, b) => {
        const aHit = normalizeAdminText(`${a.name} ${a.address} ${(a.specialties || []).map(s => s.name).join(' ')}`).includes(qNorm) ? 1 : 0;
        const bHit = normalizeAdminText(`${b.name} ${b.address} ${(b.specialties || []).map(s => s.name).join(' ')}`).includes(qNorm) ? 1 : 0;
        return bHit - aHit;
      });
    }
    for (const v of internalVenues) {
      const mainSpec = (v.specialties || []).find(s => s.foodRole === 'main_meal') || (v.specialties || [])[0] || null;
      const addrInfo = formatSpecificAddress({
        address: v.address || '',
        destinationName: resolvedDestName,
        formerProvince: v.formerProvince
      });
      const gPlaceId = v.googlePlaces?.placeId || null;
      const mapsUrl = v.googlePlaces?.mapsUri || buildGoogleMapsUrl({
        name: v.name,
        address: addrInfo.verified ? addrInfo.address : '',
        googlePlaceId: gPlaceId,
        destinationName: resolvedDestName,
        formerProvince: v.formerProvince
      });
      const dirUrl = buildGoogleMapsDirectionsUrl({
        destinationName: v.name,
        destinationAddress: addrInfo.verified ? addrInfo.address : '',
        destinationPlaceId: gPlaceId,
        destLat: v.lat,
        destLng: v.lng,
        provinceName: resolvedDestName,
        formerProvince: v.formerProvince,
        originLat: anchorLat,
        originLng: anchorLng,
        originName: anchorName,
        originAddress: anchorAddress,
        travelMode
      });
      pushCard({
        id: v.venueId,
        venueId: v.venueId,
        googlePlaceId: gPlaceId,
        name: v.name,
        mainDish: mainSpec?.name || v.name,
        address: addrInfo.address,
        display_address: addrInfo.address,
        addressVerified: addrInfo.verified,
        destinationId: v.destinationId,
        destinationName: resolvedDestName,
        formerProvince: v.formerProvince || null,
        formerProvinceCode: v.formerProvinceCode || null,
        lat: v.lat,
        lng: v.lng,
        distanceKm: v.distanceKm ?? null,
        openingHours: v.openingHours || null,
        pricePerPersonVnd: v.pricePerPersonVnd || null,
        groupEstimateVnd: v.groupEstimateVnd || null,
        googleRating: v.googlePlaces?.rating ?? null,
        googleUserRatingCount: v.googlePlaces?.userRatingCount ?? null,
        googleMapsUrl: mapsUrl,
        google_maps_url: mapsUrl,
        googleMapsDirectionsUrl: dirUrl,
        google_maps_directions_url: dirUrl,
        source: 'internal_catalog'
      });
      if (results.length >= limit) break;
    }
  }

  const mealLabel = mealSlot === 'breakfast' ? 'Quán ăn sáng'
    : mealSlot === 'dinner' ? 'Nhà hàng ăn tối'
    : 'Quán ăn ngon';
  const fallbackSearchUrl = buildGoogleMapsNearbyFoodSearchUrl({
    anchorName: anchorName || query,
    destinationName: resolvedDestName,
    lat: anchorLat,
    lng: anchorLng,
    mealLabel
  });

  return {
    status: results.length ? 'ok' : 'fallback_search_only',
    placesApiStatus: placesStatus,
    destinationId: resolvedDestId,
    destinationName: resolvedDestName,
    restaurants: results.slice(0, limit),
    fallbackSearchUrl
  };
}

// ── PHẦN 5: Curated Famous Culinary Institutions & 34-Province Regional Main Dishes ──
const FAMOUS_VENUE_PATTERNS = [
  /bun cha huong lien|bun cha obama/,
  /pho thin lo duc|pho gia truyen bat dan|pho bat dan|pho ly quoc su|pho hoa pasteur|pho le/,
  /cha ca la vong|cha ca thang long|banh cuon ba hoanh|xoi yen|bun thang ba duc/,
  /mi quang ba mua|mi quang ech bep trang|hai san be man|banh trang cuon thit heo tran|bun cha ca ba lu/,
  /banh mi phuong|banh mi madam khanh|com ga ba buoi|cao lau ba be/,
  /bun bo hue ba tuyet|bun bo ba tuyet|bun bo ba nga|com hen hoa dong|banh beo ba do|banh ep gia di/,
  /com tam ba ghien|banh xeo 46a|hu tieu nam vang nhan quan|bun moc thanh mai/,
  /banh can le|nem nuong ba hung|lau ga la e tao ngo|banh uot long ga trang/,
  /cha muc thoan|sua chua tran chau ha long|banh da cua ba cu|bun ca cay thang to|banh mi que ba gia/,
  /chao luon ba lieu|luon xu nghe|sup luon ba ngo|chao luon hong son|banh muot/,
  /com chay thit de chinh thu|de nui hoang giang|com chay ninh binh/,
  /bun quay kien xay|goi ca trich|hai san ham ninh/,
  /banh canh cua|nem nuong ninh hoa dang van quyen|bun ca nguyen loan|bo lac canh/,
  /banh xeo tom nhay gia vy|banh hoi chao long|pho kho ngoc son|bun mam co ba/,
  /hu tieu my tho|hu tieu sa dec ba sam|lau mam da ly|ca loc nuong trui|banh cong co ut/
];

const REGIONAL_MAIN_DISHES_BY_PROVINCE = {
  'ha noi': ['Phở bò Hà Nội', 'Bún thang Hà Nội', 'Bánh cuốn Thanh Trì', 'Bún chả nướng than hoa', 'Chả cá Lã Vọng', 'Bún đậu mắm tôm', 'Xôi xéo phố cổ'],
  'cao bang': ['Bánh cuốn canh xương Cao Bằng', 'Phở chua Cao Bằng', 'Phở vịt quay Cao Bằng', 'Vịt quay 7 vị', 'Cá trầm hương nướng', 'Khâu nhục Cao Bằng', 'Lạp xưởng hun khói'],
  'tuyen quang': ['Bánh cuốn trứng Tuyên Quang', 'Phở chua vùng cao', 'Cháo ấu tẩu Hà Giang', 'Cơm lam Bắc Mê', 'Cá lăng sông Lô nướng', 'Thắng cố vùng cao', 'Gà đen hầm thuốc bắc'],
  'dien bien': ['Xôi nếp nương Điện Biên', 'Bún cá sông Đà', 'Bánh cuốn nóng Điện Biên', 'Gà nướng mắc khén', 'Pa pỉnh tộp (cá suối nướng)', 'Nộm hoa ban', 'Thịt trâu gác bếp'],
  'lai chau': ['Xôi tím Lai Châu', 'Bánh cuốn nóng Lai Châu', 'Cháo cá suối', 'Lợn cắp nách nướng', 'Cá bống vùi tro', 'Canh rêu đá', 'Gà đen nướng mật ong'],
  'son la': ['Bánh cuốn nóng Sơn La', 'Xôi nếp Mộc Châu', 'Phở bò bản địa', 'Bê chao Mộc Châu', 'Cá suối nướng Pa Pỉnh Tộp', 'Gà đồi nướng mắc khén', 'Cá hồi tươi Mộc Châu'],
  'lao cai': ['Phở chua Bắc Hà', 'Bún chả cá hồi', 'Bánh cuốn nóng Sa Pa', 'Lẩu cá hồi – cá tầm Sa Pa', 'Cơm lam thịt nướng', 'Thắng cố ngựa', 'Đồ nướng đêm Sa Pa'],
  'thai nguyen': ['Bánh cuốn nóng Thái Nguyên', 'Bún vịt quay', 'Xôi ngũ sắc Định Hóa', 'Cơm lam Định Hóa', 'Bánh chưng Bờ Đậu', 'Cá hồ Núi Cốc nướng', 'Gà đồi Phú Bình'],
  'phu tho': ['Bánh tai Phú Thọ', 'Phở thịt chua', 'Xôi ngũ sắc vùng đất Tổ', 'Cá lăng Việt Trì nướng', 'Thịt chua Thanh Sơn', 'Cơm nắm lá cọ', 'Gà nhiều cựa Tân Sơn'],
  'bac ninh': ['Phở gan cháy Đáp Cầu', 'Cháo cá Tích Nghi', 'Bánh cuốn làng Chờ', 'Bánh tẻ làng Chờ', 'Cơm quê Kinh Bắc & Gà Hồ', 'Chim trời nướng Kinh Bắc', 'Gà đồi Yên Thế'],
  'quang ninh': ['Bún bề bề Hạ Long', 'Bánh cuốn chả mực giã tay', 'Cháo hà sữa Hạ Long', 'Sam biển xào chua ngọt', 'Hải sản tươi vịnh Hạ Long', 'Gà đồi Tiên Yên', 'Ngán biển nướng mỡ hành'],
  'hai phong': ['Bánh đa cua Hải Phòng', 'Bún cá cay Hải Phòng', 'Bánh mì que cay', 'Bún cá rô đồng Hải Dương', 'Nem cua bể', 'Chả chìa Hạ Lũng', 'Chả rươi Tứ Kỳ'],
  'hung yen': ['Bún thang lươn Phố Hiến', 'Canh cá Quỳnh Côi', 'Bánh cuốn Phú Thị', 'Bánh dày làng Gàu', 'Gà Đông Tảo hấp/nướng', 'Ếch om Phượng Tường', 'Chả gà Tiểu Quan'],
  'ninh binh': ['Miến lươn Ninh Bình', 'Bún mọc Kim Sơn', 'Xôi trứng kiến Nho Quan', 'Thịt dê núi tái chanh', 'Cơm cháy sốt dê Ninh Bình', 'Gỏi cá nhệch Kim Sơn', 'Ốc núi hấp gừng'],
  'thanh hoa': ['Bánh cuốn nóng Thanh Hóa', 'Cháo canh Thanh Hóa', 'Bún chả nướng', 'Chả tôm nướng', 'Nem chua Thanh Hóa', 'Gỏi cá nhệch Nga Sơn', 'Hải sản Sầm Sơn tươi'],
  'nghe an': ['Cháo lươn – Súp lươn xứ Nghệ', 'Bánh mướt Diễn Châu', 'Miến lươn xào nghệ', 'Lươn om chuối đậu xứ Nghệ', 'Mực nhảy Cửa Lò', 'Hải sản tươi Cửa Lò', 'Gà đồi nướng Thanh Chương'],
  'ha tinh': ['Bún bò Đò Trai', 'Cháo canh Hà Tĩnh', 'Bánh mướt ram', 'Gỏi cá đục Nghi Xuân', 'Mực nhảy Vũng Áng', 'Hến xúc bánh đa Đức Thọ', 'Gà cỏ nướng Kỳ Anh'],
  'quang tri': ['Cháo bột cá lóc (bánh canh cá lóc)', 'Bún hến Mai Xá', 'Cháo canh Quảng Bình', 'Bánh khoái cá kình', 'Hải sản tươi Nhật Lệ', 'Thịt trâu lá trơng', 'Gà đồi chấm muối cheo'],
  'hue': ['Bún bò Huế', 'Bánh ướt thịt nướng Kim Long', 'Bún hến – Cơm hến', 'Bánh bèo – nậm – lọc – ram ít', 'Bánh khoái Huế', 'Bánh ép Huế', 'Cơm cung đình / cơm gia đình Huế'],
  'da nang': ['Mì Quảng', 'Bún chả cá Đà Nẵng', 'Bánh mì Hội An', 'Cao lầu Hội An', 'Bánh tráng cuốn thịt heo hai đầu da', 'Cơm gà Hội An', 'Hải sản tươi sống biển Đà Nẵng'],
  'lang son': ['Bánh cuốn trứng nóng Lạng Sơn', 'Phở chua Lạng Sơn', 'Bún vịt quay', 'Vịt quay lá mắc mật Lạng Sơn', 'Khâu nhục', 'Lợn quay lá mắc mật', 'Ốc đá hấp sả'],
  'quang ngai': ['Bún chả cá Quảng Ngãi', 'Bánh bèo nóng', 'Phở sắn Quế Sơn', 'Don Quảng Ngãi', 'Cá bống sông Trà kho tiêu', 'Gỏi lá Kon Tum', 'Cơm gà xé Quảng Ngãi'],
  'gia lai': ['Phở khô Gia Lai (phở hai tô)', 'Bún chả cá Quy Nhơn', 'Bánh hỏi cháo lòng', 'Bún cua thối Pleiku', 'Bánh xèo tôm nhảy Quy Nhơn', 'Gà nướng cơm lam Tây Nguyên', 'Bò một nắng muối kiến vàng'],
  'khanh hoa': ['Bún chả cá sứa Nha Trang', 'Bánh căn hải sản', 'Bánh canh chả cá', 'Nem nướng Ninh Hòa', 'Hải sản tươi vịnh Nha Trang', 'Bò nướng Lạc Cảnh', 'Gỏi cá mai Ninh Chữ'],
  'dak lak': ['Bún đỏ Buôn Ma Thuột', 'Bánh ướt thịt nướng Ban Mê', 'Bánh hỏi lòng heo Phú Yên', 'Mắt cá ngừ đại dương Tuy Hòa', 'Gà nướng Bản Đôn cơm lam', 'Cá lăng sông Sêrêpôk nướng', 'Sò huyết đầm Ô Loan'],
  'lam dong': ['Bánh căn Đà Lạt', 'Bánh ướt lòng gà Đà Lạt', 'Bánh mì xíu mại chấm', 'Bánh canh chả cá Phan Thiết', 'Lẩu gà lá é Đà Lạt', 'Nem nướng Đà Lạt', 'Lẩu thả Phan Thiết – Mũi Né'],
  'dong nai': ['Hủ tiếu Biên Hòa', 'Bánh canh giò heo Trảng Bom', 'Bún bò – phở sáng Biên Hòa', 'Gỏi cá Biên Hòa', 'Lẩu lá khổ qua rừng', 'Cơm gà cá mặn', 'Gà hấp bưởi Tân Triều', 'Vịt nướng lá mắc mật'],
  'ho chi minh': ['Hủ tiếu Nam Vang', 'Cơm tấm sườn bì chả', 'Phở Nam / Bánh mì Sài Gòn', 'Bánh khọt Vũng Tàu', 'Bánh xèo Nam Bộ', 'Lẩu cá đuối Vũng Tàu', 'Gỏi gà măng cụt Lái Thiêu'],
  'tay ninh': ['Bánh canh Trảng Bàng', 'Hủ tiếu bò viên Tây Ninh', 'Bánh cuốn nóng Tây Ninh', 'Bò tơ Tây Ninh cuốn bánh tráng phơi sương', 'Ốc xu núi Bà Đen', 'Thằn lằn núi / Gà nướng đất sét', 'Lẩu mắm đồng quê Long An'],
  'dong thap': ['Hủ tiếu Sa Đéc', 'Hủ tiếu Mỹ Tho', 'Bánh tằm bì Đồng Tháp', 'Cá lóc nướng trui cuốn lá sen non', 'Lẩu cá linh bông điên điển', 'Cơm gói lá sen Tháp Mười', 'Vịt nướng Sa Đéc'],
  'vinh long': ['Bún nước lèo Trà Vinh', 'Hủ tiếu nước dừa Bến Tre', 'Bánh canh bột xắt', 'Cá tai tượng chiên xù cuốn bánh tráng', 'Cơm dừa Bến Tre & tôm rang', 'Bánh xèo hến cù lao', 'Lẩu cua đồng miệt vườn'],
  'an giang': ['Bún cá Châu Đốc', 'Bún quậy Phú Quốc', 'Bánh bò thốt nốt – xôi sáng', 'Gỏi cá trích Phú Quốc', 'Gà đốt Ô Thum', 'Lẩu mắm Châu Đốc', 'Hải sản tươi Phú Quốc – Hà Tiên'],
  'can tho': ['Hủ tiếu gõ / Hủ tiếu khô Cần Thơ', 'Bún nước lèo Sóc Trăng', 'Bánh hỏi mặt võng Phong Điền', 'Lẩu mắm Cần Thơ', 'Bánh xèo củ hũ dừa', 'Vịt nấu chao', 'Cá lóc nướng trui miệt vườn'],
  'ca mau': ['Bún nước lèo Cà Mau', 'Bánh tằm cay Cà Mau', 'Hủ tiếu hải sản', 'Cua biển Cà Mau hấp / rang me', 'Lẩu mắm U Minh', 'Cá thòi lòi nướng muối ớt', 'Tôm tích / Vọp nướng mỡ hành']
};

function normCulinaryKey(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/^(?:tinh|thanh pho|tp\.?)\s+/, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function isFamousDiningVenue(venueOrName) {
  if (!venueOrName) return false;
  if (typeof venueOrName === 'object') {
    if (venueOrName.isFamousVenue === true || venueOrName.is_famous_venue === 1) return true;
    // High-signal Google Places institution (>= 4.3 rating & >= 300 reviews)
    const gRating = Number(venueOrName.googleRating ?? venueOrName.google_rating ?? venueOrName.googlePlaces?.rating ?? 0);
    const gCount = Number(venueOrName.googleUserRatingCount ?? venueOrName.google_user_rating_count ?? venueOrName.googlePlaces?.userRatingCount ?? 0);
    if (gRating >= 4.3 && gCount >= 300) return true;
    const nameStr = normCulinaryKey(venueOrName.name || venueOrName.place || '');
    return Boolean(nameStr && FAMOUS_VENUE_PATTERNS.some(re => re.test(nameStr)));
  }
  const nameStr = normCulinaryKey(venueOrName);
  return Boolean(nameStr && FAMOUS_VENUE_PATTERNS.some(re => re.test(nameStr)));
}

const REGULAR_SLOT_DISHES_BY_MEAL = {
  breakfast: ['Phở hoặc bún nước nóng', 'Bánh cuốn / xôi sáng', 'Bánh mì địa phương'],
  lunch: ['Cơm phần gia đình / cơm địa phương', 'Bún hoặc mì đặc trưng buổi trưa', 'Món xào & canh theo mùa'],
  dinner: ['Món nướng / lẩu hoặc hải sản tươi', 'Cơm tối địa phương', 'Món đặc trưng quán phục vụ buổi tối']
};

const BREAKFAST_SAFE_DISH_RX = /\b(pho|bun|banh cuon|xoi|chao|banh canh|hu tieu|mi quang|cao lau|banh da|banh mi|banh can|banh uot|banh hoi|banh beo|mien|hoanh thanh|com tam|sup luon|banh tam|banh tai|banh day|banh muot|canh ca)\b/;
const HEAVY_LUNCH_DINNER_DISH_RX = /\b(lau|goi ca|nuong|com que|com ga|com nieu|com phan|hai san|ga doi|lon man|be thui|de nui|vit nuong|ca lang|cha ca|thit trau|thang co|nem cua be|bo to|banh trang cuon thit heo|cua bien|ga hap|vit nau chao|ga dot|khau nhuc|muc nhay|ca tai tuong|ca loc|ech om|oc nui|sam bien)\b/;

function isBreakfastAppropriateDish(dishName = '') {
  const k = normCulinaryKey(dishName);
  if (!k) return false;
  if (HEAVY_LUNCH_DINNER_DISH_RX.test(k)) return false;
  return BREAKFAST_SAFE_DISH_RX.test(k);
}

function matchesProvinceStrict(item, destinationName = '', destinationId = null) {
  if (!item || typeof item !== 'object') return false;
  const targetId = destinationId != null ? Number(destinationId) : null;
  const itemId = item.destinationId ?? item.destination_id;
  if (targetId && itemId != null) {
    return Number(itemId) === targetId;
  }
  const targetKey = normCulinaryKey(destinationName);
  const itemKey = normCulinaryKey(item.destinationName || item.destination_name || '');
  if (targetKey && itemKey) {
    return targetKey === itemKey;
  }
  // If we have a target province but the item carries NO province metadata, NEVER assume it belongs!
  if (targetKey || targetId) return false;
  return true;
}

/**
 * Returns VERIFIED local specialties strictly belonging to the exact province/area.
 * If the province/area has NO verified specialty entries in the data, returns `[]`
 * (NEVER invents or borrows specialties from another region!).
 */
function getVerifiedLocalSpecialties({ destinationId = null, destinationName = '', specialties = [], limit = 4 } = {}) {
  const out = [];
  const seen = new Set();
  for (const s of (specialties || [])) {
    if (!s || typeof s !== 'object') continue;
    if (!matchesProvinceStrict(s, destinationName, destinationId)) continue;
    const clean = String(s.name || '').trim();
    const key = normCulinaryKey(clean);
    if (!clean || !key || seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= limit) break;
  }
  return out;
}

/**
 * Aggregates verified local specialties ONCE per destination province for the Trip Overview section.
 * Provinces without verified specialty records are omitted (never fabricated or borrowed).
 */
function buildTripLocalSpecialties(culinaryByLeg = [], limitPerProvince = 4) {
  const out = [];
  const seenProv = new Set();
  for (const leg of (culinaryByLeg || [])) {
    if (!leg || typeof leg !== 'object') continue;
    const provName = String(leg.destinationName || '').trim();
    const provKey = normCulinaryKey(provName);
    if (!provName || !provKey || seenProv.has(provKey)) continue;
    const scopedSpecs = (leg.specialties || []).map(s => ({
      ...s,
      destinationId: s.destination_id ?? s.destinationId ?? leg.destinationId ?? null,
      destinationName: s.destinationName || s.destination_name || provName
    }));
    let dishes = getVerifiedLocalSpecialties({
      destinationId: leg.destinationId ?? null,
      destinationName: provName,
      specialties: scopedSpecs,
      limit: limitPerProvince
    });
    // If province is one of the 34 real Vietnam provinces in REGIONAL_MAIN_DISHES_BY_PROVINCE,
    // enrich up to `limitPerProvince` when catalog specialties has fewer entries (never for unknown/test provinces!)
    if (leg.includeRegionalFallback !== false && dishes.length < limitPerProvince && Array.isArray(REGIONAL_MAIN_DISHES_BY_PROVINCE[provKey]) && scopedSpecs.length > 0) {
      const seen = new Set(dishes.map(normCulinaryKey));
      for (const d of REGIONAL_MAIN_DISHES_BY_PROVINCE[provKey]) {
        const dk = normCulinaryKey(d);
        if (!dk || seen.has(dk)) continue;
        seen.add(dk);
        dishes.push(d);
        if (dishes.length >= limitPerProvince) break;
      }
    } else if (!dishes.length && leg.includeRegionalFallback && Array.isArray(REGIONAL_MAIN_DISHES_BY_PROVINCE[provKey])) {
      dishes = REGIONAL_MAIN_DISHES_BY_PROVINCE[provKey].slice(0, limitPerProvince);
    }
    if (!dishes.length) continue;
    seenProv.add(provKey);
    out.push({
      province: provName,
      destinationId: leg.destinationId ?? null,
      dishes
    });
  }
  return out;
}

/**
 * Returns regular meal dish recommendations ("Gợi ý món ăn") appropriate for the venue/meal slot
 * in the EXACT current province — cleanly separated from "Đặc sản địa phương".
 * Strictly prevents lunch/dinner heavy dishes (Lẩu, Gỏi cá, Nướng...) from leaking into breakfast!
 */
function getMealRecommendedDishes({
  destinationId = null,
  destinationName = '',
  mealSlot = 'lunch',
  venueMainDish = '',
  specialties = [],
  excludeDishes = null,
  limit = 3
} = {}) {
  const out = [];
  const seen = new Set();
  const excludedKeys = new Set();
  if (excludeDishes) {
    for (const d of excludeDishes) {
      const k = normCulinaryKey(d);
      if (k) excludedKeys.add(k);
    }
  }
  const slotKey = ['breakfast', 'lunch', 'dinner'].includes(mealSlot) ? mealSlot : 'lunch';
  const pushDish = (name, { allowExcluded = false } = {}) => {
    const clean = String(name || '').trim();
    const key = normCulinaryKey(clean);
    if (!clean || !key || seen.has(key)) return;
    if (!allowExcluded && excludedKeys.has(key)) return;
    if (slotKey === 'breakfast' && HEAVY_LUNCH_DINNER_DISH_RX.test(key)) return;
    seen.add(key);
    out.push(clean);
  };

  // 1. Always prioritize the venue's own signature main dish first (if provided & slot-safe)
  if (venueMainDish && !/^ăn\s+(sáng|trưa|tối)/i.test(String(venueMainDish).trim())) {
    if (slotKey !== 'breakfast' || !HEAVY_LUNCH_DINNER_DISH_RX.test(normCulinaryKey(venueMainDish))) {
      pushDish(venueMainDish, { allowExcluded: true });
    }
  }

  // 2. Add main-meal dishes strictly matching this exact province from verified catalog (if any)
  for (const s of (specialties || [])) {
    if (!s || typeof s !== 'object') continue;
    if (!matchesProvinceStrict(s, destinationName, destinationId)) continue;
    const role = String(s.foodRole || s.food_role || '').toLowerCase();
    if (role && role !== 'main_meal') continue;
    const slots = Array.isArray(s.mealSlots) ? s.mealSlots : (Array.isArray(s.meal_slots) ? s.meal_slots : []);
    if (slots.length) {
      if (!slots.includes(slotKey)) continue;
    } else if (slotKey === 'breakfast' && !isBreakfastAppropriateDish(s.name)) {
      // Missing meal_slots MUST NOT leak lunch/dinner dishes into breakfast!
      continue;
    }
    pushDish(s.name);
    if (out.length >= limit) return out;
  }

  // 3. Add slot-appropriate dishes from the exact province's curated dish table (if province matches)
  const destKey = normCulinaryKey(destinationName);
  const direct = REGIONAL_MAIN_DISHES_BY_PROVINCE[destKey];
  if (Array.isArray(direct)) {
    const filtered = slotKey === 'breakfast'
      ? direct.filter(d => isBreakfastAppropriateDish(d))
      : (slotKey === 'dinner'
        ? direct.filter(d => !isBreakfastAppropriateDish(d)).concat(direct.filter(d => isBreakfastAppropriateDish(d)))
        : direct.filter(d => !isBreakfastAppropriateDish(d) || /\b(mi quang|cao lau|bun cha|bun bo|com tam|banh canh|hu tieu|bun ca|banh da cua)\b/.test(normCulinaryKey(d))));
    // For breakfast: NEVER fall back to lunch/dinner `direct` when no breakfast-safe dish matches!
    const pool = slotKey === 'breakfast' ? filtered : (filtered.length ? filtered : direct);
    for (const d of pool) {
      pushDish(d);
      if (out.length >= limit) return out;
    }
  }

  // 4. Fallback ONLY to neutral meal-slot regular food suggestions (NEVER fake specialties!)
  const neutralPool = REGULAR_SLOT_DISHES_BY_MEAL[slotKey] || REGULAR_SLOT_DISHES_BY_MEAL.lunch;
  for (const d of neutralPool) {
    pushDish(d);
    if (out.length >= limit) return out;
  }
  return out.slice(0, limit);
}

function getRegionalRecommendedDishes(destinationName = '', specialties = [], limit = 4, { destinationId = null, mealSlot = 'lunch', venueMainDish = '' } = {}) {
  return getMealRecommendedDishes({
    destinationId,
    destinationName,
    mealSlot,
    venueMainDish,
    specialties,
    limit
  });
}

module.exports = {
  listVenues, seedCulinaryCatalog,
  listSpecialties,
  recommendMeals,
  lookupHybridRestaurants,
  isVenueOpenAt,
  isFamousDiningVenue,
  isBreakfastAppropriateDish,
  buildTripLocalSpecialties,
  getRegionalRecommendedDishes,
  getMealRecommendedDishes,
  getVerifiedLocalSpecialties,
  REGIONAL_MAIN_DISHES_BY_PROVINCE,
  CURATED_SPECIALTIES,
  CURATED_VENUES
};

