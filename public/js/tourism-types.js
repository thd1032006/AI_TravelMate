/**
 * Browser-side canonical Tourism Types & Icon mapping shared across Home, Explore, Detail, Planner, Community.
 */
(function (global) {
  const TYPES = [
    {
      id: 1,
      code: 'SEA',
      name: 'Biển & Hải đảo',
      icon: 'fa-solid fa-umbrella-beach',
      description: 'Du lịch tắm biển, nghỉ dưỡng resort ven biển, lặn ngắm san hô, thể thao biển, hải đảo'
    },
    {
      id: 2,
      code: 'MOU',
      name: 'Núi & Cao nguyên',
      icon: 'fa-solid fa-mountain-sun',
      description: 'Du lịch khí hậu mát mẻ, săn mây, trekking, dù lượn, ruộng bậc thang, cảnh quan đèo núi'
    },
    {
      id: 3,
      code: 'ECO',
      name: 'Khám phá & Sinh thái',
      icon: 'fa-solid fa-leaf',
      description: 'Du lịch Vườn quốc gia, khám phá hang động, du lịch cộng đồng (homestay), nông nghiệp sinh thái'
    },
    {
      id: 4,
      code: 'HER',
      name: 'Di sản & Văn hóa',
      icon: 'fa-solid fa-landmark',
      description: 'Di tích lịch sử, kiến trúc cổ, bảo tàng, di sản UNESCO, không gian văn hóa truyền thống'
    },
    {
      id: 5,
      code: 'RIV',
      name: 'Sông nước & Miệt vườn',
      icon: 'fa-solid fa-ferry',
      description: 'Chợ nổi, chèo thuyền ngắm cảnh sông rạch, đầm phá, tham quan vườn cây ăn trái, trải nghiệm đời sống miệt vườn'
    },
    {
      id: 6,
      code: 'URB',
      name: 'Đô thị & Giải trí',
      icon: 'fa-solid fa-city',
      description: 'Vui chơi giải trí tổng hợp, công viên chủ đề (theme park), bar/pub, phố đi bộ, hội nghị MICE, trung tâm mua sắm, ẩm thực đêm'
    },
    {
      id: 7,
      code: 'SPI',
      name: 'Tâm linh & Tín ngưỡng',
      icon: 'fa-solid fa-vihara',
      description: 'Chùa chiền, đền phủ, thiền viện, nhà thờ cổ, thánh địa hành hương và không gian tín ngưỡng bản địa'
    },
    {
      id: 8,
      code: 'CRA',
      name: 'Làng nghề & Trải nghiệm',
      icon: 'fa-solid fa-palette',
      description: 'Làng nghề thủ công truyền thống, làm gốm, dệt lụa/thổ cẩm, làm nón, đúc đồng và trải nghiệm chế tác bản địa'
    }
  ];

  const BY_CODE = new Map(TYPES.map((t) => [t.code, t]));

  function stripAccents(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  }

  function normalizeCode(input) {
    if (!input) return '';
    if (typeof input === 'object') {
      if (input.code && BY_CODE.has(String(input.code).toUpperCase())) return String(input.code).toUpperCase();
      if (input.name) return normalizeCode(input.name);
      return '';
    }
    const raw = String(input).trim();
    const upper = raw.toUpperCase();
    if (BY_CODE.has(upper)) return upper;
    const clean = stripAccents(raw).replace(/t4hai/g, 'thai');
    for (const t of TYPES) {
      const norm = stripAccents(t.name);
      if (clean === norm || clean.includes(norm) || norm.includes(clean)) return t.code;
    }
    return '';
  }

  function getType(input) {
    const code = normalizeCode(input);
    return code ? (BY_CODE.get(code) || null) : null;
  }

  function getIconClass(input) {
    if (input && typeof input === 'object' && typeof input.icon === 'string' && input.icon.trim().startsWith('fa-')) {
      return input.icon.trim();
    }
    const found = getType(input);
    return found ? found.icon : 'fa-regular fa-compass';
  }

  function renderIconHtml(input, extraStyle) {
    const rawIcon = (input && typeof input === 'object' && input.icon) ? String(input.icon).trim() : '';
    const styleAttr = extraStyle ? ` style="${extraStyle}"` : '';
    if (rawIcon.startsWith('fa-')) {
      return `<i class="${rawIcon}" aria-hidden="true"${styleAttr}></i>`;
    }
    const found = getType(input);
    if (found) {
      return `<i class="${found.icon}" aria-hidden="true"${styleAttr}></i>`;
    }
    if (rawIcon) return rawIcon;
    return `<i class="fa-regular fa-compass" aria-hidden="true"${styleAttr}></i>`;
  }

  global.TOURISM_TYPES_CONFIG = {
    TYPES,
    BY_CODE,
    normalizeCode,
    getType,
    getIconClass,
    renderIconHtml
  };
})(typeof window !== 'undefined' ? window : globalThis);
