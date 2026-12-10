/**
 * Canonical 8 Tourism Types shared across DB migrations, backend APIs, AI planner & tests.
 * Icons use FontAwesome v7 classes matching the Homepage Intro ("Khám phá theo sở thích của bạn").
 */

const TOURISM_TYPES = [
  {
    id: 1,
    code: 'SEA',
    name: 'Biển & Hải đảo',
    icon: 'fa-solid fa-umbrella-beach',
    description: 'Du lịch tắm biển, nghỉ dưỡng resort ven biển, lặn ngắm san hô, thể thao biển, hải đảo',
    keywords: ['bien', 'hai dao', 'dao', 'vinh', 'bai tam', 'san ho', 'resort ven bien', 'tau bien', 'cua bien']
  },
  {
    id: 2,
    code: 'MOU',
    name: 'Núi & Cao nguyên',
    icon: 'fa-solid fa-mountain-sun',
    description: 'Du lịch khí hậu mát mẻ, săn mây, trekking, dù lượn, ruộng bậc thang, cảnh quan đèo núi',
    keywords: ['nui', 'cao nguyen', 'san may', 'trekking', 'deo', 'dinh', 'ruong bac thang', 'thac', 'cao nguyen da']
  },
  {
    id: 3,
    code: 'ECO',
    name: 'Khám phá & Sinh thái',
    icon: 'fa-solid fa-leaf',
    description: 'Du lịch Vườn quốc gia, khám phá hang động, du lịch cộng đồng (homestay), nông nghiệp sinh thái',
    keywords: ['sinh thai', 'vuon quoc gia', 'hang dong', 'dong', 'kham pha', 'rung', 'ho', 'thac', 'khu bao ton', 'cong dong', 'homestay']
  },
  {
    id: 4,
    code: 'HER',
    name: 'Di sản & Văn hóa',
    icon: 'fa-solid fa-landmark',
    description: 'Di tích lịch sử, kiến trúc cổ, bảo tàng, di sản UNESCO, không gian văn hóa truyền thống',
    keywords: ['di san', 'van hoa', 'di tich', 'lich su', 'bao tang', 'co do', 'thanh co', 'pho co', 'lang tam', 'nha co', 'unesco']
  },
  {
    id: 5,
    code: 'RIV',
    name: 'Sông nước & Miệt vườn',
    icon: 'fa-solid fa-ferry',
    description: 'Chợ nổi, chèo thuyền ngắm cảnh sông rạch, đầm phá, tham quan vườn cây ăn trái, trải nghiệm đời sống miệt vườn',
    keywords: ['song nuoc', 'miet vuon', 'cho noi', 'song', 'kenh rach', 'dam pha', 'thuyen', 'vuon trai cay', 'cu lao']
  },
  {
    id: 6,
    code: 'URB',
    name: 'Đô thị & Giải trí',
    icon: 'fa-solid fa-city',
    description: 'Vui chơi giải trí tổng hợp, công viên chủ đề (theme park), bar/pub, phố đi bộ, hội nghị MICE, trung tâm mua sắm, ẩm thực đêm',
    keywords: ['do thi', 'giai tri', 'pho di bo', 'cho dem', 'cong vien', 'trung tam thuong mai', 'mice', 'checkin', 'quang truong']
  },
  {
    id: 7,
    code: 'SPI',
    name: 'Tâm linh & Tín ngưỡng',
    icon: 'fa-solid fa-vihara',
    description: 'Chùa chiền, đền phủ, thiền viện, nhà thờ cổ, thánh địa hành hương và không gian tín ngưỡng bản địa',
    keywords: ['tam linh', 'tin nguong', 'chua', 'den', 'mieu', 'phu', 'thien vien', 'nha tho', 'thanh dia', 'hanh huong', 'le hoi']
  },
  {
    id: 8,
    code: 'CRA',
    name: 'Làng nghề & Trải nghiệm',
    icon: 'fa-solid fa-palette',
    description: 'Làng nghề thủ công truyền thống, làm gốm, dệt lụa/thổ cẩm, làm nón, đúc đồng và trải nghiệm chế tác bản địa',
    keywords: ['lang nghe', 'trai nghiem', 'thu cong', 'gom', 'det', 'lua', 'tho cam', 'non la', 'duc dong', 'lam huong', 'tranh dan gian']
  }
];

const TOURISM_TYPE_MAP = new Map(TOURISM_TYPES.map((t) => [t.code, t]));
const TOURISM_TYPE_CODES = TOURISM_TYPES.map((t) => t.code);

function stripAccents(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

const NAME_TO_CODE = new Map();
for (const t of TOURISM_TYPES) {
  NAME_TO_CODE.set(t.code.toLowerCase(), t.code);
  NAME_TO_CODE.set(stripAccents(t.name), t.code);
}
// Known aliases & source typos
NAME_TO_CODE.set('kham pha & sinh t4hai', 'ECO');
NAME_TO_CODE.set('kham pha & sinh thai', 'ECO');
NAME_TO_CODE.set('tam linh & tin nguong', 'SPI');
NAME_TO_CODE.set('lang nghe & trai nghiem', 'CRA');

function normalizeTourismTypeCode(input) {
  if (!input) return null;
  if (typeof input === 'object') {
    if (input.code && TOURISM_TYPE_MAP.has(String(input.code).toUpperCase())) {
      return String(input.code).toUpperCase();
    }
    if (input.name) return normalizeTourismTypeCode(input.name);
    return null;
  }
  const raw = String(input).trim();
  if (!raw) return null;
  const upper = raw.toUpperCase();
  if (TOURISM_TYPE_MAP.has(upper)) return upper;

  const clean = stripAccents(raw)
    .replace(/\s+/g, ' ')
    .replace(/t4hai/g, 'thai');
  if (NAME_TO_CODE.has(clean)) return NAME_TO_CODE.get(clean);

  // Substring match against canonical names
  for (const t of TOURISM_TYPES) {
    const normName = stripAccents(t.name);
    if (clean.includes(normName) || normName.includes(clean)) {
      return t.code;
    }
  }
  return null;
}

function getTourismTypeByCode(code) {
  const norm = normalizeTourismTypeCode(code);
  return norm ? TOURISM_TYPE_MAP.get(norm) || null : null;
}

function normalizeTourismTypesList(items) {
  const arr = Array.isArray(items)
    ? items
    : (typeof items === 'string' && items.trim()
        ? (() => {
            try { return JSON.parse(items); } catch { return items.split(/[,|]+/); }
          })()
        : []);
  const out = [];
  const seen = new Set();
  for (const item of arr) {
    const code = normalizeTourismTypeCode(item);
    if (code && !seen.has(code)) {
      seen.add(code);
      out.push(code);
    }
  }
  return out;
}

/**
 * Resolve mixed user selections (codes, labels, or travel styles) into matching tourism type codes.
 */
function resolveTourismCodesFromSelections(selections = []) {
  const codes = new Set();
  const styleToCodes = {
    'kham pha & danh thang': ['ECO', 'MOU', 'HER'],
    'bien dao & nghi duong': ['SEA', 'RIV'],
    'am thuc & cho dem': ['URB', 'RIV', 'HER'],
    'van hoa, di san & tam linh': ['HER', 'SPI', 'CRA'],
    'thien nhien, nui rung & sinh thai': ['MOU', 'ECO', 'RIV'],
    'gia dinh & trai nghiem nhe nhang': ['URB', 'SEA', 'CRA', 'ECO'],
    'tham quan': ['HER', 'ECO', 'SPI', 'MOU'],
    'nghi duong': ['SEA', 'RIV'],
    'am thuc': ['URB', 'RIV', 'HER'],
    'gia dinh': ['URB', 'SEA', 'CRA', 'ECO'],
    'cap doi': ['SEA', 'MOU', 'URB'],
    'ban be': ['MOU', 'ECO', 'URB', 'SEA'],
    'kham pha': ['ECO', 'MOU', 'HER'],
    'van hoa': ['HER', 'CRA', 'SPI'],
    'tam linh': ['SPI', 'HER'],
    'lang nghe': ['CRA', 'HER']
  };

  for (const item of Array.isArray(selections) ? selections : [selections]) {
    if (!item) continue;
    const direct = normalizeTourismTypeCode(item);
    if (direct) {
      codes.add(direct);
      continue;
    }
    const clean = stripAccents(typeof item === 'object' ? (item.name || item.code || '') : item);
    for (const [key, mapped] of Object.entries(styleToCodes)) {
      if (clean.includes(key)) {
        mapped.forEach((c) => codes.add(c));
      }
    }
    for (const t of TOURISM_TYPES) {
      if (t.keywords.some((kw) => clean.includes(kw))) {
        codes.add(t.code);
      }
    }
  }
  return [...codes];
}

module.exports = {
  TOURISM_TYPES,
  TOURISM_TYPE_MAP,
  TOURISM_TYPE_CODES,
  stripAccents,
  normalizeTourismTypeCode,
  getTourismTypeByCode,
  normalizeTourismTypesList,
  resolveTourismCodesFromSelections
};
