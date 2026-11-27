'use strict';

/**
 * Travel Trip - Danh mục hành chính Việt Nam 34 tỉnh, thành phố (sau sắp xếp 2025)
 *
 * Nguồn pháp lý chuẩn:
 * - Nghị quyết số 202/2025/QH15 ngày 12/06/2025 của Quốc hội khóa XV (vận hành từ 01/07/2025)
 *   https://vanban.chinhphu.vn/?classid=1&docid=213930&orggroupid=1&pageid=27160
 * - Quyết định số 19/2025/QĐ-TTg ngày 30/06/2025 của Thủ tướng Chính phủ (hiệu lực từ 01/07/2025)
 *   https://xaydungchinhsach.chinhphu.vn/bang-danh-muc-va-ma-so-cua-34-tinh-thanh-moi-cac-don-vi-hanh-chinh-cap-xa-moi-11925070418263625.htm
 * - Ngày kiểm tra đối chiếu: 2026-11-25
 */

const ADMIN_REFORM_META = Object.freeze({
  resolution: 'Nghị quyết 202/2025/QH15',
  resolutionDate: '2025-06-12',
  decision: 'Quyết định 19/2025/QĐ-TTg',
  decisionDate: '2025-06-30',
  effectiveDate: '2025-07-01',
  checkedAt: '2026-11-25',
  sources: [
    {
      name: 'Nghị quyết 202/2025/QH15 (bản ký chính thức PDF)',
      url: 'https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/6/202qh.signed.pdf'
    },
    {
      name: 'Nghị quyết 202/2025/QH15 - Cổng Thông tin điện tử Chính phủ',
      url: 'https://vanban.chinhphu.vn/?classid=1&docid=213930&orggroupid=1&pageid=27160'
    },
    {
      name: 'Quyết định 19/2025/QĐ-TTg - Bảng danh mục và mã số 34 tỉnh, thành mới',
      url: 'https://xaydungchinhsach.chinhphu.vn/bang-danh-muc-va-ma-so-cua-34-tinh-thanh-moi-cac-don-vi-hanh-chinh-cap-xa-moi-11925070418263625.htm'
    }
  ]
});

/**
 * 34 đơn vị hành chính cấp tỉnh hiện hành (giữ nguyên destinationId 1..34 trong SQLite,
 * mã hành chính 2 chữ số giữ số 0 đứng đầu theo QĐ 19/2025/QĐ-TTg, và ánh xạ đủ 63 đơn vị trước sắp xếp).
 */
const ADMIN_UNITS_34 = [
  {
    destinationId: 1, adminCode: '01', mapCode: 'VN-HN', name: 'Hà Nội', officialName: 'Thành phố Hà Nội',
    type: 'city', region: 'Bắc', merged: false,
    aliases: ['ha noi', 'hanoi', 'thu do', 'tp ha noi', 'thanh pho ha noi'],
    geoSources: ['Ha Noi city'],
    formerUnits: [
      { oldCode: '01', legacyMapCode: 'VN-HN', name: 'Hà Nội', officialName: 'Thành phố Hà Nội', status: 'unchanged', aliases: ['ha noi', 'hanoi'] }
    ]
  },
  {
    destinationId: 2, adminCode: '04', mapCode: 'VN-04', name: 'Cao Bằng', officialName: 'Tỉnh Cao Bằng',
    type: 'province', region: 'Bắc', merged: false,
    aliases: ['cao bang', 'ban gioc'],
    geoSources: ['Cao Bang'],
    formerUnits: [
      { oldCode: '04', legacyMapCode: 'VN-04', name: 'Cao Bằng', officialName: 'Tỉnh Cao Bằng', status: 'unchanged', aliases: ['cao bang'] }
    ]
  },
  {
    destinationId: 3, adminCode: '08', mapCode: 'VN-07', name: 'Tuyên Quang', officialName: 'Tỉnh Tuyên Quang',
    type: 'province', region: 'Bắc', merged: true,
    aliases: ['tuyen quang', 'ha giang', 'dong van', 'lung cu', 'tan trao', 'na hang'],
    geoSources: ['Tuyen Quang', 'Ha Giang'],
    formerUnits: [
      { oldCode: '08', legacyMapCode: 'VN-07', name: 'Tuyên Quang', officialName: 'Tỉnh Tuyên Quang', status: 'merged_retained_name', aliases: ['tuyen quang', 'tan trao', 'na hang'] },
      { oldCode: '02', legacyMapCode: 'VN-03', name: 'Hà Giang', officialName: 'Tỉnh Hà Giang', status: 'merged_into', aliases: ['ha giang', 'dong van', 'lung cu', 'ma pi leng', 'meo vac', 'hoang su phi', 'quan ba'] }
    ]
  },
  {
    destinationId: 4, adminCode: '11', mapCode: 'VN-71', name: 'Điện Biên', officialName: 'Tỉnh Điện Biên',
    type: 'province', region: 'Bắc', merged: false,
    aliases: ['dien bien', 'dien bien phu'],
    geoSources: ['Dien Bien'],
    formerUnits: [
      { oldCode: '11', legacyMapCode: 'VN-71', name: 'Điện Biên', officialName: 'Tỉnh Điện Biên', status: 'unchanged', aliases: ['dien bien', 'dien bien phu'] }
    ]
  },
  {
    destinationId: 5, adminCode: '12', mapCode: 'VN-01', name: 'Lai Châu', officialName: 'Tỉnh Lai Châu',
    type: 'province', region: 'Bắc', merged: false,
    aliases: ['lai chau', 'sin ho', 'o quy ho'],
    geoSources: ['Lai Chau'],
    formerUnits: [
      { oldCode: '12', legacyMapCode: 'VN-01', name: 'Lai Châu', officialName: 'Tỉnh Lai Châu', status: 'unchanged', aliases: ['lai chau'] }
    ]
  },
  {
    destinationId: 6, adminCode: '14', mapCode: 'VN-05', name: 'Sơn La', officialName: 'Tỉnh Sơn La',
    type: 'province', region: 'Bắc', merged: false,
    aliases: ['son la', 'moc chau', 'ta xua'],
    geoSources: ['Son La'],
    formerUnits: [
      { oldCode: '14', legacyMapCode: 'VN-05', name: 'Sơn La', officialName: 'Tỉnh Sơn La', status: 'unchanged', aliases: ['son la', 'moc chau'] }
    ]
  },
  {
    destinationId: 7, adminCode: '15', mapCode: 'VN-02', name: 'Lào Cai', officialName: 'Tỉnh Lào Cai',
    type: 'province', region: 'Bắc', merged: true,
    aliases: ['lao cai', 'sa pa', 'sapa', 'yen bai', 'mu cang chai', 'bac ha', 'y ty'],
    geoSources: ['Lao Cai', 'Yen Bai'],
    formerUnits: [
      { oldCode: '10', legacyMapCode: 'VN-02', name: 'Lào Cai', officialName: 'Tỉnh Lào Cai', status: 'merged_retained_name', aliases: ['lao cai', 'sa pa', 'sapa', 'bac ha', 'fansipan'] },
      { oldCode: '15', legacyMapCode: 'VN-06', name: 'Yên Bái', officialName: 'Tỉnh Yên Bái', status: 'merged_into', aliases: ['yen bai', 'mu cang chai', 'tram tau', 'tu le', 'nghia lo', 'ho thac ba'] }
    ]
  },
  {
    destinationId: 8, adminCode: '19', mapCode: 'VN-69', name: 'Thái Nguyên', officialName: 'Tỉnh Thái Nguyên',
    type: 'province', region: 'Bắc', merged: true,
    aliases: ['thai nguyen', 'bac kan', 'ba be', 'tan cuong', 'ho nui coc'],
    geoSources: ['Thai Nguyen', 'Bac Kan'],
    formerUnits: [
      { oldCode: '19', legacyMapCode: 'VN-69', name: 'Thái Nguyên', officialName: 'Tỉnh Thái Nguyên', status: 'merged_retained_name', aliases: ['thai nguyen', 'tan cuong', 'ho nui coc'] },
      { oldCode: '06', legacyMapCode: 'VN-53', name: 'Bắc Kạn', officialName: 'Tỉnh Bắc Kạn', status: 'merged_into', aliases: ['bac kan', 'bac can', 'ba be', 'ho ba be'] }
    ]
  },
  {
    destinationId: 9, adminCode: '25', mapCode: 'VN-68', name: 'Phú Thọ', officialName: 'Tỉnh Phú Thọ',
    type: 'province', region: 'Bắc', merged: true,
    aliases: ['phu tho', 'den hung', 'vinh phuc', 'tam dao', 'hoa binh', 'mai chau', 'viet tri'],
    geoSources: ['Phu Tho', 'Vinh Phuc', 'Hoa Binh'],
    formerUnits: [
      { oldCode: '25', legacyMapCode: 'VN-68', name: 'Phú Thọ', officialName: 'Tỉnh Phú Thọ', status: 'merged_retained_name', aliases: ['phu tho', 'den hung', 'viet tri', 'long coc'] },
      { oldCode: '26', legacyMapCode: 'VN-70', name: 'Vĩnh Phúc', officialName: 'Tỉnh Vĩnh Phúc', status: 'merged_into', aliases: ['vinh phuc', 'tam dao', 'tay thien', 'dai lai', 'vinh yen'] },
      { oldCode: '17', legacyMapCode: 'VN-14', name: 'Hòa Bình', officialName: 'Tỉnh Hòa Bình', status: 'merged_into', aliases: ['hoa binh', 'mai chau', 'thung nai', 'kim boi', 'ban lac'] }
    ]
  },
  {
    destinationId: 10, adminCode: '24', mapCode: 'VN-56', name: 'Bắc Ninh', officialName: 'Tỉnh Bắc Ninh',
    type: 'province', region: 'Bắc', merged: true,
    aliases: ['bac ninh', 'kinh bac', 'bac giang', 'tay yen tu', 'dong ho'],
    geoSources: ['Bac Ninh', 'Bac Giang'],
    formerUnits: [
      { oldCode: '27', legacyMapCode: 'VN-56', name: 'Bắc Ninh', officialName: 'Tỉnh Bắc Ninh', status: 'merged_retained_name', aliases: ['bac ninh', 'kinh bac', 'den do', 'chua dau'] },
      { oldCode: '24', legacyMapCode: 'VN-54', name: 'Bắc Giang', officialName: 'Tỉnh Bắc Giang', status: 'merged_into', aliases: ['bac giang', 'tay yen tu', 'chua vinh nghiem', 'chua bo da', 'luc ngan', 'yen the'] }
    ]
  },
  {
    destinationId: 11, adminCode: '22', mapCode: 'VN-13', name: 'Quảng Ninh', officialName: 'Tỉnh Quảng Ninh',
    type: 'province', region: 'Bắc', merged: false,
    aliases: ['quang ninh', 'ha long', 'vinh ha long', 'yen tu', 'co to', 'van don', 'binh lieu'],
    geoSources: ['Quang Ninh'],
    formerUnits: [
      { oldCode: '22', legacyMapCode: 'VN-13', name: 'Quảng Ninh', officialName: 'Tỉnh Quảng Ninh', status: 'unchanged', aliases: ['quang ninh', 'ha long'] }
    ]
  },
  {
    destinationId: 12, adminCode: '31', mapCode: 'VN-HP', name: 'Hải Phòng', officialName: 'Thành phố Hải Phòng',
    type: 'city', region: 'Bắc', merged: true,
    aliases: ['hai phong', 'tp hai phong', 'thanh pho hai phong', 'hai duong', 'cat ba', 'do son', 'con son', 'kiep bac'],
    geoSources: ['Hai Phong city', 'Hai Duong'],
    formerUnits: [
      { oldCode: '31', legacyMapCode: 'VN-HP', name: 'Hải Phòng', officialName: 'Thành phố Hải Phòng', status: 'merged_retained_name', aliases: ['hai phong', 'cat ba', 'lan ha', 'do son', 'bach long vi'] },
      { oldCode: '30', legacyMapCode: 'VN-61', name: 'Hải Dương', officialName: 'Tỉnh Hải Dương', status: 'merged_into', aliases: ['hai duong', 'chi linh', 'con son', 'kiep bac', 'mao dien', 'chu dau', 'chi lang nam'] }
    ]
  },
  {
    destinationId: 13, adminCode: '33', mapCode: 'VN-66', name: 'Hưng Yên', officialName: 'Tỉnh Hưng Yên',
    type: 'province', region: 'Bắc', merged: true,
    aliases: ['hung yen', 'pho hien', 'thai binh', 'chua keo', 'dong chau'],
    geoSources: ['Hung Yen', 'Thai Binh'],
    formerUnits: [
      { oldCode: '33', legacyMapCode: 'VN-66', name: 'Hưng Yên', officialName: 'Tỉnh Hưng Yên', status: 'merged_retained_name', aliases: ['hung yen', 'pho hien', 'lang nom'] },
      { oldCode: '34', legacyMapCode: 'VN-20', name: 'Thái Bình', officialName: 'Tỉnh Thái Bình', status: 'merged_into', aliases: ['thai binh', 'chua keo', 'dong chau', 'con den', 'con vanh'] }
    ]
  },
  {
    destinationId: 14, adminCode: '37', mapCode: 'VN-18', name: 'Ninh Bình', officialName: 'Tỉnh Ninh Bình',
    type: 'province', region: 'Bắc', merged: true,
    aliases: ['ninh binh', 'trang an', 'tam coc', 'ha nam', 'tam chuc', 'nam dinh', 'phu day', 'den tran'],
    geoSources: ['Ninh Binh', 'Ha Nam', 'Nam Dinh'],
    formerUnits: [
      { oldCode: '37', legacyMapCode: 'VN-18', name: 'Ninh Bình', officialName: 'Tỉnh Ninh Bình', status: 'merged_retained_name', aliases: ['ninh binh', 'trang an', 'tam coc', 'hoa lu', 'bai dinh', 'cuc phuong'] },
      { oldCode: '35', legacyMapCode: 'VN-63', name: 'Hà Nam', officialName: 'Tỉnh Hà Nam', status: 'merged_into', aliases: ['ha nam', 'tam chuc', 'dia tang phi lai', 'phu ly'] },
      { oldCode: '36', legacyMapCode: 'VN-67', name: 'Nam Định', officialName: 'Tỉnh Nam Định', status: 'merged_into', aliases: ['nam dinh', 'den tran', 'phu day', 'xuan thuy', 'thinh long', 'bui chu', 'phu nhai'] }
    ]
  },
  {
    destinationId: 15, adminCode: '38', mapCode: 'VN-21', name: 'Thanh Hóa', officialName: 'Tỉnh Thanh Hóa',
    type: 'province', region: 'Trung', merged: false,
    aliases: ['thanh hoa', 'sam son', 'pu luong', 'lam kinh', 'thanh nha ho'],
    geoSources: ['Thanh Hoa'],
    formerUnits: [
      { oldCode: '38', legacyMapCode: 'VN-21', name: 'Thanh Hóa', officialName: 'Tỉnh Thanh Hóa', status: 'unchanged', aliases: ['thanh hoa', 'sam son', 'pu luong'] }
    ]
  },
  {
    destinationId: 16, adminCode: '40', mapCode: 'VN-22', name: 'Nghệ An', officialName: 'Tỉnh Nghệ An',
    type: 'province', region: 'Trung', merged: false,
    aliases: ['nghe an', 'vinh', 'cua lo', 'kim lien', 'pu mat'],
    geoSources: ['Nghe An'],
    formerUnits: [
      { oldCode: '40', legacyMapCode: 'VN-22', name: 'Nghệ An', officialName: 'Tỉnh Nghệ An', status: 'unchanged', aliases: ['nghe an', 'vinh', 'cua lo'] }
    ]
  },
  {
    destinationId: 17, adminCode: '42', mapCode: 'VN-23', name: 'Hà Tĩnh', officialName: 'Tỉnh Hà Tĩnh',
    type: 'province', region: 'Trung', merged: false,
    aliases: ['ha tinh', 'thien cam', 'hong linh', 'dong loc'],
    geoSources: ['Ha Tinh'],
    formerUnits: [
      { oldCode: '42', legacyMapCode: 'VN-23', name: 'Hà Tĩnh', officialName: 'Tỉnh Hà Tĩnh', status: 'unchanged', aliases: ['ha tinh', 'thien cam'] }
    ]
  },
  {
    destinationId: 18, adminCode: '44', mapCode: 'VN-25', name: 'Quảng Trị', officialName: 'Tỉnh Quảng Trị',
    type: 'province', region: 'Trung', merged: true,
    aliases: ['quang tri', 'quang binh', 'phong nha', 'dong hoi', 'son doong', 'vinh moc', 'con co'],
    geoSources: ['Quang Tri', 'Quang Binh'],
    formerUnits: [
      { oldCode: '45', legacyMapCode: 'VN-25', name: 'Quảng Trị', officialName: 'Tỉnh Quảng Trị', status: 'merged_retained_name', aliases: ['quang tri', 'dong ha', 'vinh moc', 'hien luong', 'con co', 'la vang'] },
      { oldCode: '44', legacyMapCode: 'VN-24', name: 'Quảng Bình', officialName: 'Tỉnh Quảng Bình', status: 'merged_into', aliases: ['quang binh', 'dong hoi', 'phong nha', 'ke bang', 'son doong', 'nhat le'] }
    ]
  },
  {
    destinationId: 19, adminCode: '46', mapCode: 'VN-26', name: 'Huế', officialName: 'Thành phố Huế',
    type: 'city', region: 'Trung', merged: false,
    aliases: ['hue', 'thanh pho hue', 'tp hue', 'thua thien hue', 'thua thien - hue', 'lang co', 'bach ma'],
    geoSources: ['Thua Thien - Hue'],
    formerUnits: [
      { oldCode: '46', legacyMapCode: 'VN-26', name: 'Thừa Thiên Huế', officialName: 'Tỉnh Thừa Thiên Huế (nay là Thành phố Huế)', status: 'renamed_unchanged_boundary', aliases: ['thua thien hue', 'thua thien - hue', 'hue'] }
    ]
  },
  {
    destinationId: 20, adminCode: '48', mapCode: 'VN-DN', name: 'Đà Nẵng', officialName: 'Thành phố Đà Nẵng',
    type: 'city', region: 'Trung', merged: true,
    aliases: ['da nang', 'danang', 'tp da nang', 'thanh pho da nang', 'quang nam', 'hoi an', 'my son', 'cu lao cham', 'ba na', 'hoang sa'],
    geoSources: ['Da Nang city', 'Quang Nam'],
    formerUnits: [
      { oldCode: '48', legacyMapCode: 'VN-DN', name: 'Đà Nẵng', officialName: 'Thành phố Đà Nẵng', status: 'merged_retained_name', aliases: ['da nang', 'danang', 'son tra', 'ba na', 'my khe', 'ngu hanh son', 'hoang sa'] },
      { oldCode: '49', legacyMapCode: 'VN-27', name: 'Quảng Nam', officialName: 'Tỉnh Quảng Nam', status: 'merged_into', aliases: ['quang nam', 'hoi an', 'tam ky', 'my son', 'cu lao cham', 'tra que'] }
    ]
  },
  {
    destinationId: 21, adminCode: '20', mapCode: 'VN-09', name: 'Lạng Sơn', officialName: 'Tỉnh Lạng Sơn',
    type: 'province', region: 'Bắc', merged: false,
    aliases: ['lang son', 'mau son', 'bac son', 'huu lien'],
    geoSources: ['Lang Son'],
    formerUnits: [
      { oldCode: '20', legacyMapCode: 'VN-09', name: 'Lạng Sơn', officialName: 'Tỉnh Lạng Sơn', status: 'unchanged', aliases: ['lang son', 'mau son'] }
    ]
  },
  {
    destinationId: 22, adminCode: '51', mapCode: 'VN-29', name: 'Quảng Ngãi', officialName: 'Tỉnh Quảng Ngãi',
    type: 'province', region: 'Trung', merged: true,
    aliases: ['quang ngai', 'ly son', 'sa huynh', 'kon tum', 'mang den', 'kon klor'],
    geoSources: ['Quang Ngai', 'Kon Tum'],
    formerUnits: [
      { oldCode: '51', legacyMapCode: 'VN-29', name: 'Quảng Ngãi', officialName: 'Tỉnh Quảng Ngãi', status: 'merged_retained_name', aliases: ['quang ngai', 'ly son', 'sa huynh', 'son my'] },
      { oldCode: '62', legacyMapCode: 'VN-28', name: 'Kon Tum', officialName: 'Tỉnh Kon Tum', status: 'merged_into', aliases: ['kon tum', 'mang den', 'kon klor', 'pa sy', 'bo y'] }
    ]
  },
  {
    destinationId: 23, adminCode: '52', mapCode: 'VN-30', name: 'Gia Lai', officialName: 'Tỉnh Gia Lai',
    type: 'province', region: 'Trung', merged: true,
    aliases: ['gia lai', 'pleiku', 'bien ho', 'binh dinh', 'quy nhon', 'ky co', 'eo gio'],
    geoSources: ['Gia Lai', 'Binh Dinh'],
    formerUnits: [
      { oldCode: '64', legacyMapCode: 'VN-30', name: 'Gia Lai', officialName: 'Tỉnh Gia Lai', status: 'merged_retained_name', aliases: ['gia lai', 'pleiku', 'bien ho', 'chu dang ya'] },
      { oldCode: '52', legacyMapCode: 'VN-31', name: 'Bình Định', officialName: 'Tỉnh Bình Định', status: 'merged_into', aliases: ['binh dinh', 'quy nhon', 'ky co', 'eo gio', 'ghenh rang', 'cu lao xanh'] }
    ]
  },
  {
    destinationId: 24, adminCode: '56', mapCode: 'VN-34', name: 'Khánh Hòa', officialName: 'Tỉnh Khánh Hòa',
    type: 'province', region: 'Trung', merged: true,
    aliases: ['khanh hoa', 'nha trang', 'cam ranh', 'van phong', 'truong sa', 'ninh thuan', 'phan rang', 'vinh hy', 'hang rai'],
    geoSources: ['Khanh Hoa', 'Ninh Thuan'],
    formerUnits: [
      { oldCode: '56', legacyMapCode: 'VN-34', name: 'Khánh Hòa', officialName: 'Tỉnh Khánh Hòa', status: 'merged_retained_name', aliases: ['khanh hoa', 'nha trang', 'cam ranh', 'van phong', 'truong sa'] },
      { oldCode: '58', legacyMapCode: 'VN-36', name: 'Ninh Thuận', officialName: 'Tỉnh Ninh Thuận', status: 'merged_into', aliases: ['ninh thuan', 'phan rang', 'thap cham', 'vinh hy', 'hang rai', 'po klong garai', 'nam cuong'] }
    ]
  },
  {
    destinationId: 25, adminCode: '66', mapCode: 'VN-33', name: 'Đắk Lắk', officialName: 'Tỉnh Đắk Lắk',
    type: 'province', region: 'Trung', merged: true,
    aliases: ['dak lak', 'dac lac', 'buon ma thuot', 'buon don', 'ho lak', 'phu yen', 'tuy hoa', 'ganh da dia', 'mui dien'],
    geoSources: ['Dak Lak', 'Phu Yen'],
    formerUnits: [
      { oldCode: '66', legacyMapCode: 'VN-33', name: 'Đắk Lắk', officialName: 'Tỉnh Đắk Lắk', status: 'merged_retained_name', aliases: ['dak lak', 'dac lac', 'buon ma thuot', 'buon don', 'yok don', 'ho lak'] },
      { oldCode: '54', legacyMapCode: 'VN-32', name: 'Phú Yên', officialName: 'Tỉnh Phú Yên', status: 'merged_into', aliases: ['phu yen', 'tuy hoa', 'ganh da dia', 'ghenh da dia', 'mui dien', 'bai xep', 'dam o loan', 'xuan dai'] }
    ]
  },
  {
    destinationId: 26, adminCode: '68', mapCode: 'VN-35', name: 'Lâm Đồng', officialName: 'Tỉnh Lâm Đồng',
    type: 'province', region: 'Trung', merged: true,
    aliases: ['lam dong', 'da lat', 'dalat', 'bao loc', 'dak nong', 'ta dung', 'binh thuan', 'phan thiet', 'mui ne', 'phu quy'],
    geoSources: ['Lam Dong', 'Dak Nong', 'Binh Thuan'],
    formerUnits: [
      { oldCode: '68', legacyMapCode: 'VN-35', name: 'Lâm Đồng', officialName: 'Tỉnh Lâm Đồng', status: 'merged_retained_name', aliases: ['lam dong', 'da lat', 'dalat', 'bao loc', 'langbiang'] },
      { oldCode: '67', legacyMapCode: 'VN-72', name: 'Đắk Nông', officialName: 'Tỉnh Đắk Nông', status: 'merged_into', aliases: ['dak nong', 'dac nong', 'gia nghia', 'ta dung', 'chu bluk', 'lieng nung'] },
      { oldCode: '60', legacyMapCode: 'VN-40', name: 'Bình Thuận', officialName: 'Tỉnh Bình Thuận', status: 'merged_into', aliases: ['binh thuan', 'phan thiet', 'mui ne', 'bau trang', 'ke ga', 'phu quy'] }
    ]
  },
  {
    destinationId: 27, adminCode: '75', mapCode: 'VN-39', name: 'Đồng Nai', officialName: 'Tỉnh Đồng Nai',
    type: 'province', region: 'Nam', merged: true,
    aliases: ['dong nai', 'bien hoa', 'cat tien', 'tri an', 'binh phuoc', 'bu gia map', 'bu lach', 'dong xoai'],
    geoSources: ['Dong Nai', 'Binh Phuoc'],
    formerUnits: [
      { oldCode: '75', legacyMapCode: 'VN-39', name: 'Đồng Nai', officialName: 'Tỉnh Đồng Nai', status: 'merged_retained_name', aliases: ['dong nai', 'bien hoa', 'cat tien', 'tri an', 'buu long'] },
      { oldCode: '70', legacyMapCode: 'VN-58', name: 'Bình Phước', officialName: 'Tỉnh Bình Phước', status: 'merged_into', aliases: ['binh phuoc', 'dong xoai', 'bu gia map', 'bu lach', 'ta thiet', 'ba ra'] }
    ]
  },
  {
    destinationId: 28, adminCode: '79', mapCode: 'VN-SG', name: 'Hồ Chí Minh', officialName: 'Thành phố Hồ Chí Minh',
    type: 'city', region: 'Nam', merged: true,
    aliases: ['ho chi minh', 'tp ho chi minh', 'thanh pho ho chi minh', 'tphcm', 'tp hcm', 'hcm', 'sai gon', 'ho chi minh city', 'binh duong', 'ba ria vung tau', 'ba ria - vung tau', 'vung tau', 'con dao'],
    geoSources: ['Ho Chi Minh city', 'Binh Duong', 'Ba Ria - Vung Tau'],
    formerUnits: [
      { oldCode: '79', legacyMapCode: 'VN-SG', name: 'TP. Hồ Chí Minh', officialName: 'Thành phố Hồ Chí Minh', status: 'merged_retained_name', aliases: ['ho chi minh', 'sai gon', 'tphcm', 'cu chi', 'can gio'] },
      { oldCode: '74', legacyMapCode: 'VN-57', name: 'Bình Dương', officialName: 'Tỉnh Bình Dương', status: 'merged_into', aliases: ['binh duong', 'thu dau mot', 'dai nam', 'lai thieu'] },
      { oldCode: '77', legacyMapCode: 'VN-43', name: 'Bà Rịa - Vũng Tàu', officialName: 'Tỉnh Bà Rịa - Vũng Tàu', status: 'merged_into', aliases: ['ba ria vung tau', 'ba ria - vung tau', 'vung tau', 'ba ria', 'con dao', 'ho tram', 'ho coc'] }
    ]
  },
  {
    destinationId: 29, adminCode: '80', mapCode: 'VN-37', name: 'Tây Ninh', officialName: 'Tỉnh Tây Ninh',
    type: 'province', region: 'Nam', merged: true,
    aliases: ['tay ninh', 'ba den', 'long an', 'tan an', 'tan lap', 'moc hoa'],
    geoSources: ['Tay Ninh', 'Long An'],
    formerUnits: [
      { oldCode: '72', legacyMapCode: 'VN-37', name: 'Tây Ninh', officialName: 'Tỉnh Tây Ninh', status: 'merged_retained_name', aliases: ['tay ninh', 'ba den', 'toa thanh cao dai', 'dau tieng'] },
      { oldCode: '80', legacyMapCode: 'VN-41', name: 'Long An', officialName: 'Tỉnh Long An', status: 'merged_into', aliases: ['long an', 'tan an', 'tan lap', 'lang noi tan lap', 'vam nhut tao'] }
    ]
  },
  {
    destinationId: 30, adminCode: '82', mapCode: 'VN-45', name: 'Đồng Tháp', officialName: 'Tỉnh Đồng Tháp',
    type: 'province', region: 'Nam', merged: true,
    aliases: ['dong thap', 'sa dec', 'tram chim', 'cao lanh', 'tien giang', 'my tho', 'thoi son', 'cai be', 'go cong'],
    geoSources: ['Dong Thap', 'Tien Giang'],
    formerUnits: [
      { oldCode: '87', legacyMapCode: 'VN-45', name: 'Đồng Tháp', officialName: 'Tỉnh Đồng Tháp', status: 'merged_retained_name', aliases: ['dong thap', 'sa dec', 'cao lanh', 'tram chim', 'xeo quyt'] },
      { oldCode: '82', legacyMapCode: 'VN-46', name: 'Tiền Giang', officialName: 'Tỉnh Tiền Giang', status: 'merged_into', aliases: ['tien giang', 'my tho', 'thoi son', 'cai be', 'go cong', 'vinh trang'] }
    ]
  },
  {
    destinationId: 31, adminCode: '86', mapCode: 'VN-49', name: 'Vĩnh Long', officialName: 'Tỉnh Vĩnh Long',
    type: 'province', region: 'Nam', merged: true,
    aliases: ['vinh long', 'an binh', 'mang thit', 'ben tre', 'con phung', 'tra vinh', 'ao ba om', 'chua ang'],
    geoSources: ['Vinh Long', 'Ben Tre', 'Tra Vinh'],
    formerUnits: [
      { oldCode: '86', legacyMapCode: 'VN-49', name: 'Vĩnh Long', officialName: 'Tỉnh Vĩnh Long', status: 'merged_retained_name', aliases: ['vinh long', 'an binh', 'mang thit'] },
      { oldCode: '83', legacyMapCode: 'VN-50', name: 'Bến Tre', officialName: 'Tỉnh Bến Tre', status: 'merged_into', aliases: ['ben tre', 'con phung', 'cai mon', 'lan vuong', 'con bung'] },
      { oldCode: '84', legacyMapCode: 'VN-51', name: 'Trà Vinh', officialName: 'Tỉnh Trà Vinh', status: 'merged_into', aliases: ['tra vinh', 'ao ba om', 'chua ang', 'ba dong', 'con chim'] }
    ]
  },
  {
    destinationId: 32, adminCode: '91', mapCode: 'VN-44', name: 'An Giang', officialName: 'Tỉnh An Giang',
    type: 'province', region: 'Nam', merged: true,
    aliases: ['an giang', 'chau doc', 'nui sam', 'tra su', 'kien giang', 'phu quoc', 'ha tien', 'nam du', 'rach gia'],
    geoSources: ['An Giang', 'Kien Giang'],
    formerUnits: [
      { oldCode: '89', legacyMapCode: 'VN-44', name: 'An Giang', officialName: 'Tỉnh An Giang', status: 'merged_retained_name', aliases: ['an giang', 'chau doc', 'long xuyen', 'nui sam', 'nui cam', 'tra su', 'oc eo'] },
      { oldCode: '91', legacyMapCode: 'VN-47', name: 'Kiên Giang', officialName: 'Tỉnh Kiên Giang', status: 'merged_into', aliases: ['kien giang', 'rach gia', 'phu quoc', 'ha tien', 'nam du', 'hon son'] }
    ]
  },
  {
    destinationId: 33, adminCode: '92', mapCode: 'VN-CT', name: 'Cần Thơ', officialName: 'Thành phố Cần Thơ',
    type: 'city', region: 'Nam', merged: true,
    aliases: ['can tho', 'tp can tho', 'thanh pho can tho', 'cai rang', 'ninh kieu', 'soc trang', 'hau giang', 'lung ngoc hoang'],
    geoSources: ['Can Tho city', 'Soc Trang', 'Hau Giang'],
    formerUnits: [
      { oldCode: '92', legacyMapCode: 'VN-CT', name: 'Cần Thơ', officialName: 'Thành phố Cần Thơ', status: 'merged_retained_name', aliases: ['can tho', 'ninh kieu', 'cai rang', 'con son', 'binh thuy'] },
      { oldCode: '94', legacyMapCode: 'VN-52', name: 'Sóc Trăng', officialName: 'Tỉnh Sóc Trăng', status: 'merged_into', aliases: ['soc trang', 'chua doi', 'som rong', 'khleang', 'vinh chau'] },
      { oldCode: '93', legacyMapCode: 'VN-73', name: 'Hậu Giang', officialName: 'Tỉnh Hậu Giang', status: 'merged_into', aliases: ['hau giang', 'vi thanh', 'lung ngoc hoang', 'nga bay'] }
    ]
  },
  {
    destinationId: 34, adminCode: '96', mapCode: 'VN-59', name: 'Cà Mau', officialName: 'Tỉnh Cà Mau',
    type: 'province', region: 'Nam', merged: true,
    aliases: ['ca mau', 'dat mui', 'mui ca mau', 'u minh ha', 'bac lieu', 'cong tu bac lieu', 'tac say'],
    geoSources: ['Ca Mau', 'Bac Lieu'],
    formerUnits: [
      { oldCode: '96', legacyMapCode: 'VN-59', name: 'Cà Mau', officialName: 'Tỉnh Cà Mau', status: 'merged_retained_name', aliases: ['ca mau', 'mui ca mau', 'dat mui', 'u minh ha', 'hon da bac'] },
      { oldCode: '95', legacyMapCode: 'VN-55', name: 'Bạc Liêu', officialName: 'Tỉnh Bạc Liêu', status: 'merged_into', aliases: ['bac lieu', 'nha cong tu bac lieu', 'dien gio bac lieu', 'tac say'] }
    ]
  }
];

function normalizeAdminText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function stripAdminPrefix(value) {
  return normalizeAdminText(value).replace(/^(?:tinh|thanh pho|tp)\s+/, '').trim();
}

const byDestId = new Map();
const byAdminCode = new Map();
const byMapCode = new Map();
const byKey = new Map(); // normalized unit/former name or legacy code -> { unit, formerUnit, isFormerOnly }

for (const unit of ADMIN_UNITS_34) {
  byDestId.set(unit.destinationId, unit);
  byAdminCode.set(unit.adminCode, unit);
  byMapCode.set(unit.mapCode.toUpperCase(), unit);

  const register = (rawKey, formerUnit = null, isFormerOnly = false) => {
    const key = stripAdminPrefix(rawKey);
    if (!key) return;
    if (!byKey.has(key) || !isFormerOnly) {
      byKey.set(key, { unit, formerUnit, isFormerOnly });
    }
  };

  register(unit.name, null, false);
  register(unit.officialName, null, false);
  register(unit.mapCode, null, false);
  register(unit.adminCode, null, false);
  for (const former of unit.formerUnits) {
    const isFormerOnly = former.status === 'merged_into' || former.status === 'renamed_unchanged_boundary';
    const formerEntry = { unit, formerUnit: former, isFormerOnly };
    const fName = stripAdminPrefix(former.name);
    if (fName && (isFormerOnly || !byKey.has(fName))) {
      byKey.set(fName, formerEntry);
    }
    const fOfficial = stripAdminPrefix(former.officialName);
    if (fOfficial && !byKey.has(fOfficial)) {
      byKey.set(fOfficial, formerEntry);
    }
    if (former.legacyMapCode) {
      const lm = former.legacyMapCode.toUpperCase();
      if (!byMapCode.has(lm)) byMapCode.set(lm, unit);
      const lmKey = stripAdminPrefix(lm);
      if (!byKey.has(lmKey)) byKey.set(lmKey, formerEntry);
    }
    if (former.oldCode && !byAdminCode.has(former.oldCode)) {
      byAdminCode.set(former.oldCode, unit);
    }
  }
}

// Common abbreviations for current units
for (const [abbr, destId] of [
  ['hanoi', 1], ['tphcm', 28], ['hcm', 28], ['tp hcm', 28], ['sai gon', 28], ['saigon', 28],
  ['ho chi minh city', 28], ['danang', 20], ['thua thien hue', 19], ['dac lac', 25],
  ['dac nong', 26], ['bac can', 8], ['vung tau', 28], ['ba ria', 28], ['ba ria vung tau', 28]
]) {
  const unit = byDestId.get(destId);
  if (!unit) continue;
  const former = abbr === 'dac nong'
    ? unit.formerUnits.find(f => f.name === 'Đắk Nông')
    : abbr === 'bac can'
      ? unit.formerUnits.find(f => f.name === 'Bắc Kạn')
      : ['vung tau', 'ba ria', 'ba ria vung tau'].includes(abbr)
        ? unit.formerUnits.find(f => f.name === 'Bà Rịa - Vũng Tàu')
        : abbr === 'thua thien hue'
          ? unit.formerUnits[0]
          : null;
  byKey.set(stripAdminPrefix(abbr), {
    unit,
    formerUnit: former,
    isFormerOnly: Boolean(former && former.status !== 'merged_retained_name')
  });
}

function getUnitByDestinationId(id) {
  return byDestId.get(Number(id)) || null;
}

function getUnitByAdminCode(code) {
  if (code == null) return null;
  const str = String(code).trim().padStart(2, '0');
  return byAdminCode.get(str) || null;
}

function resolveAdminUnit(query) {
  if (query == null) return null;
  const raw = String(query).trim();
  if (!raw) return null;

  if (/^\d{1,2}$/.test(raw)) {
    const padded = raw.padStart(2, '0');
    const unit = byAdminCode.get(padded);
    if (unit) {
      const former = unit.formerUnits.find(f => f.oldCode === padded) || null;
      return {
        unit,
        formerUnit: former && former.status === 'merged_into' ? former : null,
        isFormerOnly: Boolean(former && former.status === 'merged_into')
      };
    }
  }

  const upper = raw.toUpperCase();
  if (byMapCode.has(upper)) {
    const unit = byMapCode.get(upper);
    const former = unit.formerUnits.find(f => f.legacyMapCode === upper && f.status === 'merged_into') || null;
    return { unit, formerUnit: former, isFormerOnly: Boolean(former) };
  }

  const key = stripAdminPrefix(raw);
  if (byKey.has(key)) return byKey.get(key);

  // Also support comma-separated forms like "Hải Dương, Việt Nam" or "Thành phố Hải Phòng, Việt Nam"
  const firstPart = stripAdminPrefix(raw.split(',')[0]);
  if (firstPart && byKey.has(firstPart)) return byKey.get(firstPart);

  return null;
}

function resolveMapCode(rawCode) {
  const match = resolveAdminUnit(rawCode);
  if (!match) return null;
  return {
    mapCode: match.unit.mapCode,
    adminCode: match.unit.adminCode,
    destinationId: match.unit.destinationId,
    unit: match.unit,
    formerUnit: match.formerUnit,
    isFormerOnly: match.isFormerOnly
  };
}

function formatFormerAreaNote(formerProvince, currentOfficialName) {
  if (!formerProvince) return '';
  const fNorm = stripAdminPrefix(formerProvince);
  const cNorm = stripAdminPrefix(currentOfficialName);
  if (!fNorm || fNorm === cNorm) return '';
  return `Khu vực ${formerProvince} trước đây · nay thuộc ${currentOfficialName}`;
}

function getAllFormerMappings() {
  return ADMIN_UNITS_34.flatMap(unit =>
    unit.formerUnits.map(former => ({
      oldCode: former.oldCode,
      legacyMapCode: former.legacyMapCode,
      formerName: former.name,
      formerOfficialName: former.officialName,
      status: former.status,
      currentAdminCode: unit.adminCode,
      currentMapCode: unit.mapCode,
      currentDestinationId: unit.destinationId,
      currentName: unit.name,
      currentOfficialName: unit.officialName,
      region: unit.region
    }))
  );
}

function normalizeCodeString(code) {
  if (code == null) return null;
  const raw = String(code).trim();
  if (!/^\d{1,2}$/.test(raw)) return null;
  return raw.padStart(2, '0');
}

function getFormerUnitByCode(destinationId, oldCode) {
  const unit = getUnitByDestinationId(destinationId);
  const code = normalizeCodeString(oldCode);
  if (!unit || !code) return null;
  return unit.formerUnits.find(f => f.oldCode === code) || null;
}

function getFormerUnitByName(destinationId, formerName) {
  const unit = getUnitByDestinationId(destinationId);
  const key = stripAdminPrefix(formerName);
  if (!unit || !key) return null;
  return unit.formerUnits.find(f =>
    stripAdminPrefix(f.name) === key || stripAdminPrefix(f.officialName) === key
  ) || null;
}

function resolvePlaceFormerCode(place) {
  if (!place) return null;
  const explicit = normalizeCodeString(place.former_province_code ?? place.formerProvinceCode);
  if (explicit) return explicit;
  const destId = Number(place.destination_id ?? place.destinationId);
  const unit = getUnitByDestinationId(destId);
  if (!unit) return null;
  if (!unit.merged || unit.formerUnits.length === 1) {
    return unit.formerUnits[0]?.oldCode || unit.adminCode;
  }
  const formerName = place.former_province ?? place.formerProvince;
  if (!formerName) return null;
  const found = getFormerUnitByName(destId, formerName);
  return found ? found.oldCode : null;
}

function parseFormerCodes(rawCodes, unit) {
  if (!unit || !unit.merged) return [];
  const rawList = Array.isArray(rawCodes)
    ? rawCodes
    : (typeof rawCodes === 'string' && rawCodes.trim() ? rawCodes.split(/[,;\s]+/) : []);
  const validCodes = new Set(unit.formerUnits.map(f => f.oldCode));
  const out = [];
  for (const item of rawList) {
    const asCode = normalizeCodeString(item);
    if (asCode && validCodes.has(asCode) && !out.includes(asCode)) {
      out.push(asCode);
      continue;
    }
    const byName = getFormerUnitByName(unit.destinationId, item);
    if (byName && !out.includes(byName.oldCode)) {
      out.push(byName.oldCode);
    }
  }
  return out;
}

/**
 * Normalizes a destination leg (string or object) into a canonical structure with
 * explicit scopeMode ('all' | 'subset'), formerCodes (string[] preserving leading zeros),
 * and formerNames (string[]).
 */
function normalizeDestinationScope(entry) {
  const isObj = entry != null && typeof entry === 'object';
  const rawName = String(isObj ? (entry.name || entry.destination || '') : (entry || '')).trim();
  const rawId = isObj ? Number(entry.id ?? entry.destinationId) : NaN;
  const unitById = Number.isSafeInteger(rawId) && rawId > 0 ? getUnitByDestinationId(rawId) : null;
  const resolved = rawName ? resolveAdminUnit(rawName) : null;
  const unit = unitById || resolved?.unit || null;

  if (!unit) {
    return {
      name: rawName,
      id: Number.isSafeInteger(rawId) && rawId > 0 ? rawId : null,
      adminCode: null,
      scopeMode: 'all',
      formerCodes: [],
      formerNames: []
    };
  }

  const requestedMode = isObj ? String(entry.scopeMode || '').toLowerCase() : '';
  const explicitCodes = isObj
    ? parseFormerCodes(entry.formerCodes ?? entry.former_codes ?? entry.formerProvinceCodes ?? entry.formerProvinces, unit)
    : [];

  let formerCodes = [];
  let scopeMode = 'all';

  if (unit.merged) {
    if (requestedMode === 'all') {
      formerCodes = [];
      scopeMode = 'all';
    } else if (explicitCodes.length > 0 && explicitCodes.length < unit.formerUnits.length) {
      formerCodes = explicitCodes;
      scopeMode = 'subset';
    } else if (explicitCodes.length === 0 && resolved?.isFormerOnly && resolved.formerUnit && (!unitById || unitById.destinationId === resolved.unit.destinationId)) {
      formerCodes = [resolved.formerUnit.oldCode];
      scopeMode = 'subset';
    } else {
      formerCodes = [];
      scopeMode = 'all';
    }
  }

  const formerNames = formerCodes
    .map(code => unit.formerUnits.find(f => f.oldCode === code)?.name)
    .filter(Boolean);

  return {
    name: rawName || unit.name,
    canonicalName: unit.name,
    officialName: unit.officialName,
    id: unit.destinationId,
    adminCode: unit.adminCode,
    merged: unit.merged,
    scopeMode,
    formerCodes,
    formerNames
  };
}

function matchesRegionScope(place, scope) {
  if (!scope || scope.scopeMode !== 'subset' || !Array.isArray(scope.formerCodes) || !scope.formerCodes.length) {
    return true;
  }
  const destId = Number(place?.destination_id ?? place?.destinationId);
  if (scope.id && destId && destId !== Number(scope.id)) {
    return false;
  }
  const code = resolvePlaceFormerCode(place);
  // NEVER auto-assign places with unknown former_province_code into a subset!
  if (!code) return false;
  return scope.formerCodes.includes(code);
}

function formatScopeLabel(unit, formerCodes = []) {
  if (!unit) return '';
  if (!unit.merged || !Array.isArray(formerCodes) || !formerCodes.length || formerCodes.length >= unit.formerUnits.length) {
    return unit.type === 'city'
      ? `Toàn TP. ${unit.name.replace(/^TP\.\s*/i, '')}`
      : `Toàn tỉnh ${unit.name}`;
  }
  return formerCodes
    .map(code => unit.formerUnits.find(f => f.oldCode === code)?.name)
    .filter(Boolean)
    .map(name => `${name} trước sáp nhập`)
    .join(', ');
}

module.exports = {
  ADMIN_REFORM_META,
  ADMIN_UNITS_34,
  normalizeAdminText,
  stripAdminPrefix,
  getUnitByDestinationId,
  getUnitByAdminCode,
  resolveAdminUnit,
  resolveMapCode,
  formatFormerAreaNote,
  getAllFormerMappings,
  normalizeCodeString,
  getFormerUnitByCode,
  getFormerUnitByName,
  resolvePlaceFormerCode,
  parseFormerCodes,
  normalizeDestinationScope,
  matchesRegionScope,
  formatScopeLabel
};

