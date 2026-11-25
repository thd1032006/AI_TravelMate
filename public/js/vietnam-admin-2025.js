/**
 * Travel Trip - Browser Module: Danh mục 34 tỉnh, thành phố Việt Nam sau sắp xếp năm 2025
 * Nguồn: Nghị quyết 202/2025/QH15 & Quyết định 19/2025/QĐ-TTg (hiệu lực 01/07/2025)
 */
(function (global) {
  'use strict';

  function normalizeText(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  function stripPrefix(value) {
    return normalizeText(value).replace(/^(?:tinh|thanh pho|tp)\s+/, '').trim();
  }

  const UNITS = [
    { destinationId: 1, adminCode: '01', mapCode: 'VN-HN', name: 'Hà Nội', officialName: 'Thành phố Hà Nội', region: 'Miền Bắc', merged: false, former: [{ code: '01', legacyMap: 'VN-HN', name: 'Hà Nội' }], aliases: ['ha noi', 'hanoi', 'thu do'] },
    { destinationId: 2, adminCode: '04', mapCode: 'VN-04', name: 'Cao Bằng', officialName: 'Tỉnh Cao Bằng', region: 'Miền Bắc', merged: false, former: [{ code: '04', legacyMap: 'VN-04', name: 'Cao Bằng' }], aliases: ['cao bang', 'ban gioc'] },
    { destinationId: 3, adminCode: '08', mapCode: 'VN-07', name: 'Tuyên Quang', officialName: 'Tỉnh Tuyên Quang', region: 'Miền Bắc', merged: true, former: [{ code: '08', legacyMap: 'VN-07', name: 'Tuyên Quang' }, { code: '02', legacyMap: 'VN-03', name: 'Hà Giang' }], aliases: ['tuyen quang', 'ha giang', 'dong van', 'lung cu', 'ma pi leng', 'tan trao', 'na hang'] },
    { destinationId: 4, adminCode: '11', mapCode: 'VN-71', name: 'Điện Biên', officialName: 'Tỉnh Điện Biên', region: 'Miền Bắc', merged: false, former: [{ code: '11', legacyMap: 'VN-71', name: 'Điện Biên' }], aliases: ['dien bien', 'dien bien phu'] },
    { destinationId: 5, adminCode: '12', mapCode: 'VN-01', name: 'Lai Châu', officialName: 'Tỉnh Lai Châu', region: 'Miền Bắc', merged: false, former: [{ code: '12', legacyMap: 'VN-01', name: 'Lai Châu' }], aliases: ['lai chau', 'sin ho'] },
    { destinationId: 6, adminCode: '14', mapCode: 'VN-05', name: 'Sơn La', officialName: 'Tỉnh Sơn La', region: 'Miền Bắc', merged: false, former: [{ code: '14', legacyMap: 'VN-05', name: 'Sơn La' }], aliases: ['son la', 'moc chau', 'ta xua'] },
    { destinationId: 7, adminCode: '15', mapCode: 'VN-02', name: 'Lào Cai', officialName: 'Tỉnh Lào Cai', region: 'Miền Bắc', merged: true, former: [{ code: '10', legacyMap: 'VN-02', name: 'Lào Cai' }, { code: '15', legacyMap: 'VN-06', name: 'Yên Bái' }], aliases: ['lao cai', 'sa pa', 'sapa', 'yen bai', 'mu cang chai', 'bac ha'] },
    { destinationId: 8, adminCode: '19', mapCode: 'VN-69', name: 'Thái Nguyên', officialName: 'Tỉnh Thái Nguyên', region: 'Miền Bắc', merged: true, former: [{ code: '19', legacyMap: 'VN-69', name: 'Thái Nguyên' }, { code: '06', legacyMap: 'VN-53', name: 'Bắc Kạn' }], aliases: ['thai nguyen', 'bac kan', 'bac can', 'ba be', 'tan cuong'] },
    { destinationId: 9, adminCode: '25', mapCode: 'VN-68', name: 'Phú Thọ', officialName: 'Tỉnh Phú Thọ', region: 'Miền Bắc', merged: true, former: [{ code: '25', legacyMap: 'VN-68', name: 'Phú Thọ' }, { code: '26', legacyMap: 'VN-70', name: 'Vĩnh Phúc' }, { code: '17', legacyMap: 'VN-14', name: 'Hòa Bình' }], aliases: ['phu tho', 'den hung', 'vinh phuc', 'tam dao', 'hoa binh', 'mai chau'] },
    { destinationId: 10, adminCode: '24', mapCode: 'VN-56', name: 'Bắc Ninh', officialName: 'Tỉnh Bắc Ninh', region: 'Miền Bắc', merged: true, former: [{ code: '27', legacyMap: 'VN-56', name: 'Bắc Ninh' }, { code: '24', legacyMap: 'VN-54', name: 'Bắc Giang' }], aliases: ['bac ninh', 'kinh bac', 'bac giang', 'tay yen tu'] },
    { destinationId: 11, adminCode: '22', mapCode: 'VN-13', name: 'Quảng Ninh', officialName: 'Tỉnh Quảng Ninh', region: 'Miền Bắc', merged: false, former: [{ code: '22', legacyMap: 'VN-13', name: 'Quảng Ninh' }], aliases: ['quang ninh', 'ha long', 'yen tu', 'co to'] },
    { destinationId: 12, adminCode: '31', mapCode: 'VN-HP', name: 'Hải Phòng', officialName: 'Thành phố Hải Phòng', region: 'Miền Bắc', merged: true, former: [{ code: '31', legacyMap: 'VN-HP', name: 'Hải Phòng' }, { code: '30', legacyMap: 'VN-61', name: 'Hải Dương' }], aliases: ['hai phong', 'hai duong', 'cat ba', 'do son', 'con son', 'kiep bac', 'chi linh'] },
    { destinationId: 13, adminCode: '33', mapCode: 'VN-66', name: 'Hưng Yên', officialName: 'Tỉnh Hưng Yên', region: 'Miền Bắc', merged: true, former: [{ code: '33', legacyMap: 'VN-66', name: 'Hưng Yên' }, { code: '34', legacyMap: 'VN-20', name: 'Thái Bình' }], aliases: ['hung yen', 'pho hien', 'thai binh', 'chua keo'] },
    { destinationId: 14, adminCode: '37', mapCode: 'VN-18', name: 'Ninh Bình', officialName: 'Tỉnh Ninh Bình', region: 'Miền Bắc', merged: true, former: [{ code: '37', legacyMap: 'VN-18', name: 'Ninh Bình' }, { code: '35', legacyMap: 'VN-63', name: 'Hà Nam' }, { code: '36', legacyMap: 'VN-67', name: 'Nam Định' }], aliases: ['ninh binh', 'trang an', 'tam coc', 'ha nam', 'tam chuc', 'nam dinh', 'phu day'] },
    { destinationId: 15, adminCode: '38', mapCode: 'VN-21', name: 'Thanh Hóa', officialName: 'Tỉnh Thanh Hóa', region: 'Miền Trung', merged: false, former: [{ code: '38', legacyMap: 'VN-21', name: 'Thanh Hóa' }], aliases: ['thanh hoa', 'sam son', 'pu luong'] },
    { destinationId: 16, adminCode: '40', mapCode: 'VN-22', name: 'Nghệ An', officialName: 'Tỉnh Nghệ An', region: 'Miền Trung', merged: false, former: [{ code: '40', legacyMap: 'VN-22', name: 'Nghệ An' }], aliases: ['nghe an', 'vinh', 'cua lo', 'kim lien'] },
    { destinationId: 17, adminCode: '42', mapCode: 'VN-23', name: 'Hà Tĩnh', officialName: 'Tỉnh Hà Tĩnh', region: 'Miền Trung', merged: false, former: [{ code: '42', legacyMap: 'VN-23', name: 'Hà Tĩnh' }], aliases: ['ha tinh', 'thien cam'] },
    { destinationId: 18, adminCode: '44', mapCode: 'VN-25', name: 'Quảng Trị', officialName: 'Tỉnh Quảng Trị', region: 'Miền Trung', merged: true, former: [{ code: '45', legacyMap: 'VN-25', name: 'Quảng Trị' }, { code: '44', legacyMap: 'VN-24', name: 'Quảng Bình' }], aliases: ['quang tri', 'quang binh', 'phong nha', 'dong hoi', 'son doong'] },
    { destinationId: 19, adminCode: '46', mapCode: 'VN-26', name: 'Huế', officialName: 'Thành phố Huế', region: 'Miền Trung', merged: false, former: [{ code: '46', legacyMap: 'VN-26', name: 'Thừa Thiên Huế' }], aliases: ['hue', 'thua thien hue', 'thanh pho hue', 'lang co'] },
    { destinationId: 20, adminCode: '48', mapCode: 'VN-DN', name: 'Đà Nẵng', officialName: 'Thành phố Đà Nẵng', region: 'Miền Trung', merged: true, former: [{ code: '48', legacyMap: 'VN-DN', name: 'Đà Nẵng' }, { code: '49', legacyMap: 'VN-27', name: 'Quảng Nam' }], aliases: ['da nang', 'danang', 'quang nam', 'hoi an', 'my son', 'hoang sa'] },
    { destinationId: 21, adminCode: '20', mapCode: 'VN-09', name: 'Lạng Sơn', officialName: 'Tỉnh Lạng Sơn', region: 'Miền Bắc', merged: false, former: [{ code: '20', legacyMap: 'VN-09', name: 'Lạng Sơn' }], aliases: ['lang son', 'mau son'] },
    { destinationId: 22, adminCode: '51', mapCode: 'VN-29', name: 'Quảng Ngãi', officialName: 'Tỉnh Quảng Ngãi', region: 'Miền Trung', merged: true, former: [{ code: '51', legacyMap: 'VN-29', name: 'Quảng Ngãi' }, { code: '62', legacyMap: 'VN-28', name: 'Kon Tum' }], aliases: ['quang ngai', 'ly son', 'kon tum', 'mang den'] },
    { destinationId: 23, adminCode: '52', mapCode: 'VN-30', name: 'Gia Lai', officialName: 'Tỉnh Gia Lai', region: 'Miền Trung', merged: true, former: [{ code: '64', legacyMap: 'VN-30', name: 'Gia Lai' }, { code: '52', legacyMap: 'VN-31', name: 'Bình Định' }], aliases: ['gia lai', 'pleiku', 'binh dinh', 'quy nhon', 'ky co', 'eo gio'] },
    { destinationId: 24, adminCode: '56', mapCode: 'VN-34', name: 'Khánh Hòa', officialName: 'Tỉnh Khánh Hòa', region: 'Miền Trung', merged: true, former: [{ code: '56', legacyMap: 'VN-34', name: 'Khánh Hòa' }, { code: '58', legacyMap: 'VN-36', name: 'Ninh Thuận' }], aliases: ['khanh hoa', 'nha trang', 'cam ranh', 'ninh thuan', 'phan rang', 'vinh hy', 'truong sa'] },
    { destinationId: 25, adminCode: '66', mapCode: 'VN-33', name: 'Đắk Lắk', officialName: 'Tỉnh Đắk Lắk', region: 'Miền Trung', merged: true, former: [{ code: '66', legacyMap: 'VN-33', name: 'Đắk Lắk' }, { code: '54', legacyMap: 'VN-32', name: 'Phú Yên' }], aliases: ['dak lak', 'dac lac', 'buon ma thuot', 'phu yen', 'tuy hoa', 'ganh da dia'] },
    { destinationId: 26, adminCode: '68', mapCode: 'VN-35', name: 'Lâm Đồng', officialName: 'Tỉnh Lâm Đồng', region: 'Miền Trung', merged: true, former: [{ code: '68', legacyMap: 'VN-35', name: 'Lâm Đồng' }, { code: '67', legacyMap: 'VN-72', name: 'Đắk Nông' }, { code: '60', legacyMap: 'VN-40', name: 'Bình Thuận' }], aliases: ['lam dong', 'da lat', 'dalat', 'dak nong', 'ta dung', 'binh thuan', 'phan thiet', 'mui ne'] },
    { destinationId: 27, adminCode: '75', mapCode: 'VN-39', name: 'Đồng Nai', officialName: 'Tỉnh Đồng Nai', region: 'Miền Nam', merged: true, former: [{ code: '75', legacyMap: 'VN-39', name: 'Đồng Nai' }, { code: '70', legacyMap: 'VN-58', name: 'Bình Phước' }], aliases: ['dong nai', 'bien hoa', 'binh phuoc', 'bu gia map'] },
    { destinationId: 28, adminCode: '79', mapCode: 'VN-SG', name: 'TP. Hồ Chí Minh', officialName: 'Thành phố Hồ Chí Minh', region: 'Miền Nam', merged: true, former: [{ code: '79', legacyMap: 'VN-SG', name: 'TP. Hồ Chí Minh' }, { code: '74', legacyMap: 'VN-57', name: 'Bình Dương' }, { code: '77', legacyMap: 'VN-43', name: 'Bà Rịa - Vũng Tàu' }], aliases: ['ho chi minh', 'tp ho chi minh', 'sai gon', 'tphcm', 'tp hcm', 'binh duong', 'ba ria', 'vung tau', 'con dao'] },
    { destinationId: 29, adminCode: '80', mapCode: 'VN-37', name: 'Tây Ninh', officialName: 'Tỉnh Tây Ninh', region: 'Miền Nam', merged: true, former: [{ code: '72', legacyMap: 'VN-37', name: 'Tây Ninh' }, { code: '80', legacyMap: 'VN-41', name: 'Long An' }], aliases: ['tay ninh', 'ba den', 'long an', 'tan an', 'tan lap'] },
    { destinationId: 30, adminCode: '82', mapCode: 'VN-45', name: 'Đồng Tháp', officialName: 'Tỉnh Đồng Tháp', region: 'Miền Nam', merged: true, former: [{ code: '87', legacyMap: 'VN-45', name: 'Đồng Tháp' }, { code: '82', legacyMap: 'VN-46', name: 'Tiền Giang' }], aliases: ['dong thap', 'sa dec', 'tien giang', 'my tho', 'cai be'] },
    { destinationId: 31, adminCode: '86', mapCode: 'VN-49', name: 'Vĩnh Long', officialName: 'Tỉnh Vĩnh Long', region: 'Miền Nam', merged: true, former: [{ code: '86', legacyMap: 'VN-49', name: 'Vĩnh Long' }, { code: '83', legacyMap: 'VN-50', name: 'Bến Tre' }, { code: '84', legacyMap: 'VN-51', name: 'Trà Vinh' }], aliases: ['vinh long', 'ben tre', 'tra vinh', 'con phung', 'ao ba om'] },
    { destinationId: 32, adminCode: '91', mapCode: 'VN-44', name: 'An Giang', officialName: 'Tỉnh An Giang', region: 'Miền Nam', merged: true, former: [{ code: '89', legacyMap: 'VN-44', name: 'An Giang' }, { code: '91', legacyMap: 'VN-47', name: 'Kiên Giang' }], aliases: ['an giang', 'chau doc', 'kien giang', 'phu quoc', 'ha tien', 'nam du'] },
    { destinationId: 33, adminCode: '92', mapCode: 'VN-CT', name: 'Cần Thơ', officialName: 'Thành phố Cần Thơ', region: 'Miền Nam', merged: true, former: [{ code: '92', legacyMap: 'VN-CT', name: 'Cần Thơ' }, { code: '94', legacyMap: 'VN-52', name: 'Sóc Trăng' }, { code: '93', legacyMap: 'VN-73', name: 'Hậu Giang' }], aliases: ['can tho', 'cai rang', 'soc trang', 'hau giang', 'lung ngoc hoang'] },
    { destinationId: 34, adminCode: '96', mapCode: 'VN-59', name: 'Cà Mau', officialName: 'Tỉnh Cà Mau', region: 'Miền Nam', merged: true, former: [{ code: '96', legacyMap: 'VN-59', name: 'Cà Mau' }, { code: '95', legacyMap: 'VN-55', name: 'Bạc Liêu' }], aliases: ['ca mau', 'dat mui', 'bac lieu'] }
  ];

  const lookup = new Map();
  for (const unit of UNITS) {
    lookup.set(unit.mapCode.toUpperCase(), { unit, former: null });
    lookup.set(unit.adminCode, { unit, former: null });
    lookup.set(stripPrefix(unit.name), { unit, former: null });
    lookup.set(stripPrefix(unit.officialName), { unit, former: null });
    for (const f of unit.former) {
      const isMergedFormer = stripPrefix(f.name) !== stripPrefix(unit.name);
      if (f.legacyMap && !lookup.has(f.legacyMap.toUpperCase())) {
        lookup.set(f.legacyMap.toUpperCase(), { unit, former: isMergedFormer ? f : null });
      }
      if (f.code && !lookup.has(f.code)) {
        lookup.set(f.code, { unit, former: isMergedFormer ? f : null });
      }
      const fk = stripPrefix(f.name);
      if (fk && (isMergedFormer || !lookup.has(fk))) {
        lookup.set(fk, { unit, former: isMergedFormer ? f : null });
      }
    }
  }
  lookup.set('sai gon', { unit: UNITS.find(u => u.destinationId === 28), former: null });
  lookup.set('tphcm', { unit: UNITS.find(u => u.destinationId === 28), former: null });
  lookup.set('tp hcm', { unit: UNITS.find(u => u.destinationId === 28), former: null });
  lookup.set('hcm', { unit: UNITS.find(u => u.destinationId === 28), former: null });

  function resolve(raw) {
    if (raw == null) return null;
    const str = String(raw).trim();
    if (!str) return null;
    if (/^\d{1,2}$/.test(str)) {
      const hit = lookup.get(str.padStart(2, '0'));
      if (hit) return hit;
    }
    const upper = str.toUpperCase();
    if (lookup.has(upper)) return lookup.get(upper);
    const key = stripPrefix(str);
    if (lookup.has(key)) return lookup.get(key);
    const first = stripPrefix(str.split(',')[0]);
    return first && lookup.has(first) ? lookup.get(first) : null;
  }

  global.VietnamAdmin2025 = {
    UNITS,
    normalizeText,
    stripPrefix,
    resolve,
    byDestinationId(id) {
      return UNITS.find(u => u.destinationId === Number(id)) || null;
    },
    byMapCode(code) {
      const hit = resolve(code);
      return hit ? hit.unit : null;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);

