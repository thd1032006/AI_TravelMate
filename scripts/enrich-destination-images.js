'use strict';
/**
 * scripts/enrich-destination-images.js
 *
 * Step 1 (Multi-Source): Discover and rank high-quality iconic photos from
 * multiple open sources for the 34 destinations (`destinations.image_url`,
 * `destinations.banner_url`) and their curated `attractions` list:
 *   1. Vietnamese Wikipedia (vi.wikipedia.org) + Wikidata (P18, P373, sitelinks)
 *   2. English Wikipedia (en.wikipedia.org) via Wikidata sitelinks
 *   3. English Wikivoyage (en.wikivoyage.org) travel photography
 *   4. Wikimedia Commons Search (boosts Featured / Quality / Valued Assessments)
 *   5. Openverse API (api.openverse.org — Flickr, StockSnap, WordPress, Wikimedia)
 *   6. Flickr Public Feed (flickr.com/services/feeds/photos_public.gne)
 *
 * Outputs up to 6 diverse candidate photos per item into:
 *   - storage/enrichment/step1-destinations-preview.json
 *   - storage/enrichment/step1-destinations-preview.html (interactive picker)
 *
 * Usage:
 *   node scripts/enrich-destination-images.js --dry-run
 *   node scripts/enrich-destination-images.js --dry-run --province "Hà Nội"
 *   node scripts/enrich-destination-images.js --apply
 */

const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');
const {
  ADMIN_UNITS_34,
  normalizeAdminText,
  resolveAdminUnit,
  getUnitByDestinationId
} = require('../database/vietnam-admin-2025');

const USER_AGENT = 'AI_TravelMate_Enricher/2.0 (https://github.com/PhanTien16/AI_TravelMate)';
const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VALID_EXT_RE = /\.(jpe?g|png|webp)$/i;
const BAD_FILE_RE = /(?:^|[_\s\-/(])(?:map|ban[\s_]?do|bando|location|locator|flag|quoc[\s_]?ky|coat[\s_]?of[\s_]?arms|emblem|huy[\s_]?hieu|quoc[\s_]?huy|logo|icon|seal|symbol|red[\s_]?pog|blank|dia[\s_]?gioi|hanh[\s_]?chinh|administrative|chart|graph|diagram|stamp|signature|collage|montage|screenshot|hinh[\s_]?anh[\s_]?20\d{2}|wikivoyage[\s_]?banner|ubnd|uy[\s_]?ban|tru[\s_]?so|cong[\s_]?bao|ho[\s_]?so|van[\s_]?ban|to[\s_]?trinh|loi[\s_]?khai|than[\s_]?tich|than[\s_]?pha|chau[\s_]?ban|bia[\s_]?cuon[\s_]?sach|sach[\s_]?giao[\s_]?khoa|result|meeting|conference|workshop|seminar|infographic|flyer|poster|slide|presentation)(?:$|[_\s\-/.)])/i;
const SCENIC_BOOST_RE = /(?:sunrise|sunset|aerial|panoram|skyline|view|scenic|landscape|night|golden|pagoda|temple|waterfall|beach|bay|mountain|valley|pottery|ceramic|kiln|artisan|silk|incense|lantern|bridge|lake|cave|island|citadel|mausoleum|palace|cathedral|old[\s_]?quarter)/i;
const DULL_PHOTO_PENALTY_RE = /(?:foggy[\s_-]?road|parking|entrance[\s_-]?sign|street[\s_-]?sign|ticket[\s_-]?booth|toilet|restroom|18\d\d|19[0-5]\d|carte[\s_-]?postale|indochine|colonial|diary|dairy[\s_-]?cow|jungle[\s_-]?fowl|portrait|selfie|que[\s_-]?hong[\s_-]?diep)/i;

const FAMOUS_SUBLOCATIONS = [
  ['hoi an', 20], ['my son', 20], ['ba na', 20],
  ['da lat', 26], ['mui ne', 26], ['phan thiet', 26],
  ['nha trang', 24], ['cam ranh', 24],
  ['phu quoc', 32], ['ha tien', 32], ['chau doc', 32],
  ['sa pa', 7], ['sapa', 7], ['fansipan', 7],
  ['ha long', 11], ['yen tu', 11], ['cat ba', 12],
  ['phong nha', 18], ['tam coc', 14], ['trang an', 14],
  ['sai gon', 28], ['saigon', 28], ['vung tau', 28], ['con dao', 28]
];

function hasConflictingRegion(normalizedText, currentUnit) {
  const allowed = new Set();
  if (currentUnit) {
    allowed.add(normalizeAdminText(currentUnit.name));
    for (const f of currentUnit.formerUnits || []) allowed.add(normalizeAdminText(f.name));
  }
  const padded = ` ${normalizedText} `;
  for (const u of ADMIN_UNITS_34) {
    const names = [normalizeAdminText(u.name), ...(u.formerUnits || []).map(f => normalizeAdminText(f.name))];
    if (u.destinationId === currentUnit?.destinationId) continue;
    for (const n of names) {
      if (n && n.length >= 4 && !allowed.has(n) && padded.includes(` ${n} `)) {
        return true;
      }
    }
  }
  for (const [sub, ownerDestId] of FAMOUS_SUBLOCATIONS) {
    if (ownerDestId !== currentUnit?.destinationId && padded.includes(` ${sub} `)) {
      return true;
    }
  }
  return false;
}

const PROVINCE_WIKI_TITLES = {
  19: 'Huế',
  28: 'Thành phố Hồ Chí Minh'
};

const PROVINCE_FALLBACK_TITLES = {
  3: ['Cao nguyên đá Đồng Văn', 'Hồ Na Hang', 'Tuyên Quang'],
  17: ['Chùa Hương Tích (Hà Tĩnh)', 'Hồ Kẻ Gỗ', 'Hà Tĩnh'],
  18: ['Thành cổ Quảng Trị', 'Cầu Hiền Lương', 'Quảng Trị'],
  22: ['Đảo Lý Sơn', 'Quảng Ngãi'],
  24: ['Vịnh Nha Trang', 'Nha Trang', 'Khánh Hòa'],
  31: ['Cầu Mỹ Thuận', 'Vĩnh Long'],
  32: ['Rừng tràm Trà Sư', 'Miếu Bà Chúa Xứ Núi Sam', 'An Giang']
};

// Map Vietnamese landmark type prefixes -> crisp English travel photography terms
const VI_TO_EN_TYPE_HINTS = [
  [/^(?:làng gốm|gốm)\s+/i, 'pottery ceramic village'],
  [/^(?:làng lụa|lụa)\s+/i, 'silk village'],
  [/^(?:làng hương|hương)\s+/i, 'incense village'],
  [/^(?:làng cổ|làng nghề)\s+/i, 'ancient traditional village'],
  [/^(?:vườn quốc gia)\s+/i, 'national park mountain'],
  [/^(?:khu bảo tồn thiên nhiên|khu bảo tồn)\s+/i, 'nature reserve'],
  [/^(?:khu du lịch sinh thái)\s+/i, 'ecotourism nature'],
  [/^(?:phố cổ)\s+/i, 'old quarter'],
  [/^(?:hoàng thành|kinh thành)\s+/i, 'imperial citadel'],
  [/^(?:văn miếu)\s+/i, 'temple of literature'],
  [/^(?:lăng chủ tịch|lăng)\s+/i, 'mausoleum'],
  [/^(?:quảng trường)\s+/i, 'square'],
  [/^(?:chùa)\s+/i, 'pagoda'],
  [/^(?:đền|miếu|phủ)\s+/i, 'temple'],
  [/^(?:nhà thờ)\s+/i, 'cathedral church'],
  [/^(?:thác)\s+/i, 'waterfall'],
  [/^(?:bãi biển|biển|bãi)\s+/i, 'beach'],
  [/^(?:vịnh)\s+/i, 'bay'],
  [/^(?:đảo|cù lao|hòn)\s+/i, 'island'],
  [/^(?:hang|động)\s+/i, 'cave'],
  [/^(?:đèo)\s+/i, 'mountain pass'],
  [/^(?:núi|đỉnh)\s+/i, 'mountain'],
  [/^(?:hồ|đầm|suối)\s+/i, 'lake'],
  [/^(?:cầu)\s+/i, 'bridge'],
  [/^(?:chợ nổi)\s+/i, 'floating market'],
  [/^(?:chợ đêm|chợ)\s+/i, 'market'],
  [/^(?:đồi cát)\s+/i, 'sand dunes'],
  [/^(?:rừng tràm|rừng)\s+/i, 'forest'],
  [/^(?:thung lũng)\s+/i, 'valley'],
  [/^(?:bảo tàng)\s+/i, 'museum'],
  [/^(?:dinh|biệt điện)\s+/i, 'palace']
];

const STOP_WORDS = new Set([
  'khu', 'du', 'lich', 'sinh', 'thai', 'diem', 'tham', 'quan', 'di', 'tich',
  'quoc', 'gia', 'bao', 'ton', 'thien', 'nhien', 'trung', 'tam', 'thanh', 'pho',
  'tinh', 'huyen', 'xa', 'phuong', 'thi', 'tran', 'lang', 'nghe', 'truyen', 'thong',
  'va', 'tai', 'o', 'cua', 'cac', 'nhung', 'bai', 'bien', 'nui', 'ho', 'song',
  'chua', 'den', 'dinh', 'nha', 'tang', 'cong', 'vien', 'cho', 'dem',
  'vuon', 'dong', 'hang', 'thac', 'suoi', 'dao', 'vinh', 'deo', 'cau',
  'cum', 'the', 'van', 'hoa', 'lich', 'su', 'cach', 'mang', 'dac', 'biet', 'bo', 'tu', 'lenh'
]);

let openverseRemaining = 900;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let nextIdx = 0;
  async function worker() {
    while (nextIdx < items.length) {
      const i = nextIdx++;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

function parseArgs(argv) {
  const opts = {
    dryRun: true,
    apply: false,
    applySaved: false,
    province: null,
    onlyProvinces: false,
    skipOpenverse: false,
    delayMs: 140,
    dbPath: process.env.TRAVEL_TRIP_DB_PATH
      ? path.resolve(process.env.TRAVEL_TRIP_DB_PATH)
      : path.join(__dirname, '..', 'database', 'travelmate.db')
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--apply') {
      opts.apply = true;
      opts.dryRun = false;
    } else if (a === '--apply-saved') {
      opts.applySaved = true;
      opts.apply = true;
      opts.dryRun = false;
    } else if (a === '--dry-run') {
      opts.dryRun = true;
      opts.apply = false;
    } else if (a === '--only-provinces') {
      opts.onlyProvinces = true;
    } else if (a === '--skip-openverse') {
      opts.skipOpenverse = true;
    } else if (a === '--province' && argv[i + 1]) {
      opts.province = argv[++i];
    } else if (a === '--delay' && argv[i + 1]) {
      opts.delayMs = Math.max(50, parseInt(argv[++i], 10) || 140);
    } else if (a === '--db' && argv[i + 1]) {
      opts.dbPath = path.resolve(argv[++i]);
    }
  }
  return opts;
}

async function fetchJson(url, { retries = 2, baseDelayMs = 450, trackOpenverse = false } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'application/json'
        },
        signal: AbortSignal.timeout(12000)
      });
      if (trackOpenverse) {
        const rem = Number(res.headers.get('x-ratelimit-available-anon_sustained'));
        if (Number.isFinite(rem)) openverseRemaining = rem;
      }
      if (res.status === 429 || res.status >= 500) {
        if (attempt < retries) {
          const retryAfter = Number(res.headers.get('retry-after'));
          const waitMs = Number.isFinite(retryAfter) && retryAfter > 0
            ? Math.min(10000, retryAfter * 1000)
            : baseDelayMs * (2 ** attempt);
          await sleep(waitMs);
          continue;
        }
      }
      const text = await res.text();
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${text.slice(0, 120)}`);
      }
      return JSON.parse(text);
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await sleep(baseDelayMs * (2 ** attempt));
      }
    }
  }
  throw lastErr || new Error(`Failed to fetch ${url}`);
}

function chunkArray(items, size) {
  const out = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

function normalizeFileTitle(fileName) {
  if (!fileName) return null;
  let clean = String(fileName).trim();
  if (/^(File|Tập tin|Image):/i.test(clean)) {
    clean = clean.replace(/^(File|Tập tin|Image):/i, '');
  }
  clean = clean.replace(/\s+/g, '_');
  return `File:${clean}`;
}

function isAcceptableFilename(fileName) {
  if (!fileName) return false;
  const base = String(fileName).replace(/^(File|Tập tin|Image):/i, '').trim();
  if (!VALID_EXT_RE.test(base)) return false;
  const norm = normalizeAdminText(base).replace(/\s+/g, '_');
  if (BAD_FILE_RE.test(norm)) return false;
  if (/^\d{4}[-_]\d{2}[-_]\d{2}/.test(base)) return false;
  return true;
}

function significantTokens(text) {
  return normalizeAdminText(text)
    .split(/\s+/)
    .filter(t => t.length >= 2 && !STOP_WORDS.has(t));
}

function splitAttractionQueries(rawName) {
  const cleaned = String(rawName || '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[“”"']/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return [];

  const queries = [cleaned];
  const parts = cleaned
    .split(/\s+(?:và|&|–|—|-|\/|,|\+)\s+|\s*[–—]\s*/i)
    .map(p => p.trim())
    .filter(p => p.length >= 4);

  for (const part of parts) {
    if (!queries.includes(part)) queries.push(part);
  }

  const strippedPrefixes = [
    /^(khu du lịch sinh thái|khu du lịch|khu bảo tồn thiên nhiên|khu bảo tồn|khu di tích lịch sử|khu di tích|quần thể di tích|quần thể danh thắng|cụm di tích|danh thắng|di tích lịch sử|di tích)\s+/i,
    /^(làng nghề truyền thống|làng nghề|làng cổ|làng gốm|làng lụa|làng hương|phố cổ)\s+/i
  ];
  for (const base of [cleaned, ...parts]) {
    for (const re of strippedPrefixes) {
      const stripped = base.replace(re, '').trim();
      if (stripped.length >= 4 && !queries.includes(stripped)) {
        queries.push(stripped);
      }
    }
  }
  return queries;
}

function buildEnglishTravelQuery(rawName, enWikiTitle, unit) {
  if (enWikiTitle) {
    const cleanEn = enWikiTitle.replace(/\([^)]*\)/g, '').trim();
    if (cleanEn) return `${cleanEn} Vietnam`.replace(/\bVietnam\s+Vietnam\b/i, 'Vietnam');
  }
  const base = splitAttractionQueries(rawName)[0] || rawName;
  let enHint = '';
  let core = base;
  for (const [re, hint] of VI_TO_EN_TYPE_HINTS) {
    if (re.test(base)) {
      core = base.replace(re, '').trim();
      enHint = hint;
      break;
    }
  }
  const coreAscii = normalizeAdminText(core);
  const provAscii = unit?.name ? normalizeAdminText(unit.name) : '';
  return [coreAscii, enHint, provAscii && !coreAscii.includes(provAscii) ? provAscii : '', 'vietnam']
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildContextTerms(unit) {
  const terms = new Set();
  if (!unit) return terms;
  terms.add(normalizeAdminText(unit.name));
  for (const f of unit.formerUnits || []) {
    terms.add(normalizeAdminText(f.name));
  }
  return terms;
}

function stripHtml(str) {
  return String(str || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function isVietnamCoords(coord) {
  if (!coord) return true;
  const lat = Number(coord.latitude ?? coord.lat);
  const lng = Number(coord.longitude ?? coord.lon ?? coord.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return true;
  return lat >= 7.5 && lat <= 24.0 && lng >= 101.5 && lng <= 112.5;
}

function isAdminSubdivisionTitle(wikiTitle, queryName) {
  const isDisambigAdmin = /\((?:phường|xã|thị trấn|huyện|quận|tỉnh|đặc khu|thành phố)\)$/i.test(wikiTitle || '');
  const asksForAdmin = /^(?:phường|xã|thị trấn|huyện|quận)\s+/i.test(queryName || '');
  return isDisambigAdmin && !asksForAdmin;
}

function scoreWikiSearchMatch(attractionName, wikiResult, contextTerms) {
  const rawTitle = wikiResult.title || '';
  const titleNorm = normalizeAdminText(rawTitle);
  const snippetNorm = normalizeAdminText(stripHtml(wikiResult.snippet || ''));
  const combined = `${titleNorm} ${snippetNorm}`;

  if (/định hướng|danh sách|xã thuộc|phường thuộc|huyện thuộc/i.test(rawTitle)) {
    return -20;
  }

  const queries = splitAttractionQueries(attractionName);
  let bestScore = 0;

  for (let qi = 0; qi < queries.length; qi++) {
    const qNorm = normalizeAdminText(queries[qi]);
    if (!qNorm) continue;

    if (titleNorm === qNorm) {
      bestScore = Math.max(bestScore, qi === 0 ? 105 : 92);
      continue;
    }
    if (titleNorm.includes(qNorm) || qNorm.includes(titleNorm)) {
      const lenRatio = Math.min(titleNorm.length, qNorm.length) / Math.max(titleNorm.length, qNorm.length);
      if (lenRatio >= 0.5) {
        bestScore = Math.max(bestScore, 72 + Math.round(lenRatio * 20));
      }
    }

    const qTokens = significantTokens(queries[qi]);
    const tTokens = new Set(significantTokens(rawTitle));
    if (qTokens.length > 0) {
      const overlap = qTokens.filter(t => tTokens.has(t)).length;
      const ratio = overlap / qTokens.length;
      if (overlap >= 2 || (qTokens.length === 1 && overlap === 1)) {
        bestScore = Math.max(bestScore, Math.round(ratio * 78));
      }
    }
  }

  if (isAdminSubdivisionTitle(rawTitle, attractionName)) bestScore -= 45;
  const parenMatch = rawTitle.match(/\(([^)]+)\)\s*$/);
  if (parenMatch) {
    const parenNorm = normalizeAdminText(parenMatch[1]);
    const matchesContext = [...contextTerms].some(t => t && (parenNorm.includes(t) || t.includes(parenNorm)));
    if (!matchesContext && !/viet nam|di tich|lich su|chua|den|thac|nui|ho/i.test(parenNorm)) {
      bestScore -= 25;
    }
  }
  if (/^(?:bộ tư lệnh|ban quản lý|sở |ubnd )/i.test(rawTitle)) bestScore -= 35;

  for (const term of contextTerms) {
    if (term && combined.includes(term)) {
      bestScore += 18;
      break;
    }
  }

  return bestScore;
}

async function batchGetWikiPages(titles, { host = 'vi.wikipedia.org', delayMs = 130 } = {}) {
  const pageMap = new Map();
  const unique = [...new Set(titles.filter(Boolean))];
  for (const batch of chunkArray(unique, 40)) {
    const u = `https://${host}/w/api.php?action=query&format=json&redirects=1&titles=${encodeURIComponent(batch.join('|'))}&prop=pageimages|pageprops|extracts&exintro=1&explaintext=1&exsentences=2&piprop=thumbnail|original&pithumbsize=1280`;
    try {
      const data = await fetchJson(u);
      const redirects = new Map();
      for (const r of data.query?.redirects || []) redirects.set(r.from, r.to);
      const normalized = new Map();
      for (const n of data.query?.normalized || []) normalized.set(n.from, n.to);

      const byTitle = new Map();
      for (const page of Object.values(data.query?.pages || {})) {
        if (!page || page.missing != null) continue;
        byTitle.set(page.title, page);
      }
      for (const reqTitle of batch) {
        let resolved = normalized.get(reqTitle) || reqTitle;
        for (let hop = 0; hop < 3 && redirects.has(resolved); hop++) {
          resolved = redirects.get(resolved);
        }
        if (byTitle.has(resolved)) {
          pageMap.set(reqTitle, byTitle.get(resolved));
        }
      }
    } catch {}
    if (delayMs > 0) await sleep(delayMs);
  }
  return pageMap;
}

async function fetchSinglePageImages(wikiTitle, { host = 'vi.wikipedia.org', delayMs = 100 } = {}) {
  const u = `https://${host}/w/api.php?action=query&format=json&titles=${encodeURIComponent(wikiTitle)}&prop=images&imlimit=25`;
  try {
    const data = await fetchJson(u);
    if (delayMs > 0) await sleep(delayMs);
    const page = Object.values(data.query?.pages || {})[0];
    return (page?.images || []).map(i => i.title);
  } catch {
    return [];
  }
}

async function fetchCommonsCategoryFiles(categoryName, delayMs = 100) {
  if (!categoryName) return [];
  const u = `https://commons.wikimedia.org/w/api.php?action=query&format=json&list=categorymembers&cmtitle=${encodeURIComponent(`Category:${categoryName}`)}&cmnamespace=6&cmlimit=20`;
  try {
    const data = await fetchJson(u);
    if (delayMs > 0) await sleep(delayMs);
    return (data.query?.categorymembers || []).map(m => m.title);
  } catch {
    return [];
  }
}

async function batchGetWikidataClaims(qids, delayMs = 130) {
  const map = new Map();
  const unique = [...new Set(qids.filter(q => /^Q\d+$/.test(String(q))))];
  for (const batch of chunkArray(unique, 45)) {
    const u = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${batch.join('|')}&props=claims|labels|sitelinks&languages=vi|en&format=json`;
    try {
      const data = await fetchJson(u);
      for (const [qid, ent] of Object.entries(data.entities || {})) {
        if (!ent || ent.missing != null) continue;
        const p18 = (ent.claims?.P18 || [])
          .map(c => c.mainsnak?.datavalue?.value)
          .filter(Boolean);
        const p625 = ent.claims?.P625?.[0]?.mainsnak?.datavalue?.value || null;
        const p373 = ent.claims?.P373?.[0]?.mainsnak?.datavalue?.value || null;
        map.set(qid, {
          qid,
          labelVi: ent.labels?.vi?.value || null,
          labelEn: ent.labels?.en?.value || null,
          enWikiTitle: ent.sitelinks?.enwiki?.title || null,
          enWikivoyageTitle: ent.sitelinks?.enwikivoyage?.title || null,
          p18,
          coord: p625,
          commonsCategory: p373
        });
      }
    } catch {}
    if (delayMs > 0) await sleep(delayMs);
  }
  return map;
}

async function batchGetCommonsImageInfo(fileTitles, { width = 1280, delayMs = 130 } = {}) {
  const infoMap = new Map();
  const unique = [...new Set(fileTitles.map(normalizeFileTitle).filter(Boolean))];
  for (const batch of chunkArray(unique, 40)) {
    const u = `https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(batch.join('|'))}&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=${width}`;
    try {
      const data = await fetchJson(u);
      const normalized = new Map();
      for (const n of data.query?.normalized || []) normalized.set(n.from, n.to);
      const byTitle = new Map();
      for (const p of Object.values(data.query?.pages || {})) {
        if (!p || p.missing != null || !Array.isArray(p.imageinfo) || !p.imageinfo[0]) continue;
        byTitle.set(p.title, p.imageinfo[0]);
      }
      for (const reqTitle of batch) {
        const norm = normalized.get(reqTitle) || reqTitle;
        const info = byTitle.get(norm) || byTitle.get(reqTitle);
        if (info) infoMap.set(reqTitle, info);
      }
    } catch {}
    if (delayMs > 0) await sleep(delayMs);
  }
  return infoMap;
}

function cleanAttributionText(htmlStr) {
  return stripHtml(htmlStr).slice(0, 140) || 'Wikimedia Commons Contributors';
}

function scoreImageCandidate(cand, nameTokens = []) {
  const w = Number(cand.width) || 0;
  const h = Number(cand.height) || 0;
  if (w < 500 || h < 320) return -1;

  const ratio = w / h;
  if (ratio < 0.72 || ratio > 3.6) return -1;

  const combinedText = normalizeAdminText(`${cand.title || ''} ${cand.description || ''}`);
  if (BAD_FILE_RE.test(combinedText.replace(/\s+/g, '_'))) return -1;
  if (/bandeau|collage|montage|diagram|locator|location map|blank map|hanh chinh/.test(combinedText)) return -1;

  let score = Number(cand.baseScore || 50);

  // Landscape aspect ratio strongly preferred
  if (ratio >= 1.2 && ratio <= 2.1) score += 26;
  else if (ratio >= 1.0 && ratio <= 2.5) score += 14;
  else if (ratio < 1.0) score -= 32;
  else if (ratio > 2.5) score -= 12;

  // High resolution bonus
  if (w >= 1400) score += 12;
  else if (w >= 1000) score += 8;

  // Wikimedia Commons quality badges (Featured / Quality / Valued)
  const assess = String(cand.assessments || '').toLowerCase();
  if (assess.includes('featured')) score += 45;
  else if (assess.includes('quality')) score += 32;
  else if (assess.includes('valued')) score += 18;

  // Aesthetic / iconic landmark cues vs dull snapshots
  if (SCENIC_BOOST_RE.test(combinedText)) score += 14;
  if (DULL_PHOTO_PENALTY_RE.test(combinedText)) score -= 24;

  // Token relevance
  const tokenSet = new Set(combinedText.split(/\s+/));
  for (const t of nameTokens) {
    if (tokenSet.has(t)) score += 5;
  }

  return score;
}

function isRelevantExactPage(page, attractionName, contextTerms) {
  if (!page) return false;
  if (isAdminSubdivisionTitle(page.title, attractionName)) return false;
  const extractNorm = normalizeAdminText(page.extract || '');
  const titleNorm = normalizeAdminText(page.title || '');
  const combined = `${titleNorm} ${extractNorm}`;
  if (/dinh huong|trang dinh huong|co nhieu nghia/.test(combined)) return false;
  if (contextTerms.size === 0) return true;
  for (const term of contextTerms) {
    if (term && combined.includes(term)) return true;
  }
  if (combined.includes('viet nam')) return true;
  return false;
}

async function resolveAttractionWikiTitles(attractionEntries, delayMs = 130) {
  const allCandidateTitles = [];
  for (const entry of attractionEntries) {
    entry.queryVariants = splitAttractionQueries(entry.name);
    for (const q of entry.queryVariants) allCandidateTitles.push(q);
  }
  console.log(`   • Đang kiểm tra ${allCandidateTitles.length} tiêu đề trực tiếp trên Wikipedia Tiếng Việt...`);
  const exactPageMap = await batchGetWikiPages(allCandidateTitles, { host: 'vi.wikipedia.org', delayMs });

  const unmatchedForSearch = [];
  for (const entry of attractionEntries) {
    const contextTerms = buildContextTerms(entry.unit);
    let picked = null;
    for (const q of entry.queryVariants) {
      const p = exactPageMap.get(q);
      if (p && isRelevantExactPage(p, entry.name, contextTerms)) {
        picked = { title: p.title, page: p, score: 100, via: 'exact' };
        break;
      }
    }
    if (picked) entry.wikiMatch = picked;
    else unmatchedForSearch.push({ entry, contextTerms });
  }

  console.log(`   • Khớp trực tiếp ${attractionEntries.length - unmatchedForSearch.length}/${attractionEntries.length}; tìm kiếm bổ sung ${unmatchedForSearch.length} điểm...`);
  let searchDone = 0;
  await mapLimit(unmatchedForSearch, 4, async ({ entry, contextTerms }) => {
    const provinceName = entry.unit?.name || '';
    const searchTerms = [];
    for (const q of entry.queryVariants.slice(0, 2)) {
      const qNorm = normalizeAdminText(q);
      const hasProv = [...contextTerms].some(t => t && qNorm.includes(t));
      searchTerms.push(!hasProv && provinceName ? `${q} ${provinceName}` : q);
      if (!hasProv && provinceName) searchTerms.push(q);
    }

    const candidates = [];
    const seen = new Set();
    for (const term of searchTerms.slice(0, 2)) {
      const key = term.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      try {
        const u = `https://vi.wikipedia.org/w/api.php?action=query&format=json&list=search&srlimit=5&srsearch=${encodeURIComponent(term)}`;
        const data = await fetchJson(u);
        for (const item of data.query?.search || []) {
          const sc = scoreWikiSearchMatch(entry.name, item, contextTerms);
          if (sc >= 58) candidates.push({ title: item.title, score: sc, via: 'search' });
        }
      } catch {}
      if (delayMs > 0) await sleep(Math.min(90, delayMs));
      if (candidates.some(c => c.score >= 88)) break;
    }
    candidates.sort((a, b) => b.score - a.score);
    entry.wikiMatch = candidates[0] || null;
    searchDone++;
    if (searchDone % 50 === 0) {
      console.log(`     ... đã tìm kiếm ${searchDone}/${unmatchedForSearch.length} điểm`);
    }
  });
}

let openverseQueue = Promise.resolve();
let lastOpenverseAt = 0;

function throttleOpenverse(minGapMs = 680) {
  const run = openverseQueue.then(async () => {
    const wait = lastOpenverseAt + minGapMs - Date.now();
    if (wait > 0) await sleep(wait);
    lastOpenverseAt = Date.now();
  });
  openverseQueue = run.catch(() => {});
  return run;
}

function matchesAnyTokenGroup(normalizedText, tokenGroups) {
  const wordSet = new Set(normalizedText.split(/\s+/));
  const padded = ` ${normalizedText} `;
  return tokenGroups.some(tokens => {
    if (!tokens || tokens.length === 0) return false;
    if (tokens.length === 2) {
      // For 2-token place names (e.g. "duong lam", "ky co"), prefer contiguous phrase or both adjacent
      return padded.includes(` ${tokens.join(' ')} `) || padded.includes(` ${tokens.join('')} `);
    }
    const hits = tokens.filter(t => wordSet.has(t)).length;
    const needed = Math.max(2, Math.ceil(tokens.length * 0.65));
    return hits >= needed;
  });
}

async function searchOpenversePhotos(query, tokenGroups, unit, { limit = 6 } = {}) {
  if (!query || openverseRemaining < 20) return [];
  const u = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=${limit}&aspect_ratio=wide`;
  try {
    await throttleOpenverse(680);
    const data = await fetchJson(u, { trackOpenverse: true });
    const out = [];
    for (const r of data.results || []) {
      if (!r || !r.url || !r.url.startsWith('https://')) continue;
      const titleAndTags = normalizeAdminText(`${r.title || ''} ${(r.tags || []).map(t => t.name).join(' ')}`);
      if (BAD_FILE_RE.test(titleAndTags.replace(/\s+/g, '_'))) continue;
      if (hasConflictingRegion(titleAndTags, unit)) continue;
      if (!matchesAnyTokenGroup(titleAndTags, tokenGroups)) continue;

      const sourceLabel = r.source === 'flickr'
        ? 'Flickr (Openverse)'
        : (r.source === 'wikimedia' ? 'Wikimedia (Openverse)' : `${r.source || 'Openverse'}`);
      out.push({
        sourceKey: r.source === 'flickr' ? 'openverse_flickr' : 'openverse',
        sourceLabel,
        cardUrl: r.url,
        bannerUrl: r.url,
        thumbPreviewUrl: r.thumbnail || r.url,
        title: r.title || query,
        description: (r.tags || []).map(t => t.name).join(' '),
        width: Number(r.width) || 1024,
        height: Number(r.height) || 680,
        license: [r.license, r.license_version].filter(Boolean).join(' ').toUpperCase() || 'CC',
        author: r.creator || 'Openverse Creator',
        sourceUrl: r.foreign_landing_url || r.url,
        baseScore: r.source === 'flickr' ? 72 : 64
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function searchFlickrPublicFeed(tagsList, tokenGroups, unit, { delayMs = 150 } = {}) {
  const tags = tagsList.filter(Boolean).slice(0, 3).join(',');
  if (!tags) return [];
  const u = `https://www.flickr.com/services/feeds/photos_public.gne?format=json&nojsoncallback=1&tags=${encodeURIComponent(tags)}`;
  try {
    const data = await fetchJson(u);
    if (delayMs > 0) await sleep(delayMs);
    const out = [];
    for (const item of (data.items || []).slice(0, 8)) {
      const mUrl = item.media?.m;
      if (!mUrl || !mUrl.startsWith('https://')) continue;
      const bUrl = mUrl.replace(/_m\.(jpe?g|png)$/i, '_b.$1');
      const combined = normalizeAdminText(`${item.title || ''} ${item.tags || ''}`);
      if (BAD_FILE_RE.test(combined.replace(/\s+/g, '_'))) continue;
      if (hasConflictingRegion(combined, unit)) continue;
      if (!matchesAnyTokenGroup(combined, tokenGroups)) continue;

      out.push({
        sourceKey: 'flickr_feed',
        sourceLabel: 'Flickr Public',
        cardUrl: bUrl,
        bannerUrl: bUrl,
        title: item.title || tags,
        description: item.tags || '',
        width: 1024,
        height: 683,
        license: 'Flickr Public',
        author: (item.author || '').replace(/^nobody@flickr\.com\s*\("?|"?\)$/g, '') || 'Flickr Photographer',
        sourceUrl: item.link || bUrl,
        baseScore: 68
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function searchCommonsVisualCandidates(query, coreTokens, { delayMs = 130 } = {}) {
  if (!query || coreTokens.length < 1) return [];
  const u = `https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=8&gsrsearch=${encodeURIComponent(`${query} filetype:bitmap`)}&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280`;
  try {
    const data = await fetchJson(u);
    if (delayMs > 0) await sleep(delayMs);
    const out = [];
    for (const p of Object.values(data.query?.pages || {})) {
      if (!isAcceptableFilename(p.title)) continue;
      const info = p.imageinfo?.[0];
      if (!info || !ALLOWED_MIMES.has(String(info.mime || '').toLowerCase())) continue;
      const fTokens = new Set(normalizeAdminText(p.title.replace(/^File:/i, '')).split(/\s+/));
      const hits = coreTokens.filter(t => fTokens.has(t)).length;
      const needed = coreTokens.length <= 2 ? coreTokens.length : Math.max(2, Math.ceil(coreTokens.length * 0.5));
      if (hits < needed) continue;
      out.push({ fileTitle: p.title, info });
    }
    return out;
  } catch {
    return [];
  }
}

function makeCommonsCandidate(fileTitle, info, { sourceKey, sourceLabel, baseScore, wikiPage }) {
  if (!info || !ALLOWED_MIMES.has(String(info.mime || '').toLowerCase())) return null;
  const license = stripHtml(info.extmetadata?.LicenseShortName?.value || 'CC-BY-SA');
  const author = cleanAttributionText(info.extmetadata?.Artist?.value || 'Wikimedia Commons Contributors');
  const cleanTitle = fileTitle.replace(/^File:/i, '');
  const cardUrl = info.thumburl || info.url;
  const bannerUrl = info.thumburl ? info.thumburl.replace(/\/\d+px-/, '/1920px-') : info.url;
  return {
    sourceKey,
    sourceLabel,
    fileTitle: cleanTitle,
    cardUrl,
    bannerUrl,
    title: cleanTitle,
    description: stripHtml(info.extmetadata?.ImageDescription?.value || ''),
    assessments: stripHtml(info.extmetadata?.Assessments?.value || ''),
    width: info.thumbwidth || info.width || 0,
    height: info.thumbheight || info.height || 0,
    origWidth: info.width || 0,
    origHeight: info.height || 0,
    license,
    author,
    attribution: `${author} · ${license} (${sourceLabel})`,
    wikiTitle: wikiPage?.title || null,
    sourceUrl: wikiPage?.title
      ? `https://${wikiPage.host || 'vi.wikipedia.org'}/wiki/${encodeURIComponent(wikiPage.title.replace(/\s+/g, '_'))}`
      : `https://commons.wikimedia.org/wiki/${encodeURIComponent(fileTitle.replace(/\s+/g, '_'))}`,
    baseScore
  };
}

function deduplicateAndRankCandidates(rawCandidates, nameTokens, maxCount = 6) {
  const seenUrls = new Set();
  const seenFiles = new Set();
  const scored = [];

  for (const c of rawCandidates) {
    if (!c || !c.cardUrl) continue;
    const urlKey = c.cardUrl.split('?')[0];
    const fileKey = (c.fileTitle || urlKey).toLowerCase().replace(/^\d+px-/, '');
    if (seenUrls.has(urlKey) || seenFiles.has(fileKey)) continue;

    // Score using original image dimensions if available for accurate ratio/resolution
    const evalCand = {
      ...c,
      width: c.origWidth || c.width,
      height: c.origHeight || c.height
    };
    const score = scoreImageCandidate(evalCand, nameTokens);
    if (score <= 0) continue;

    seenUrls.add(urlKey);
    seenFiles.add(fileKey);
    scored.push({
      ...c,
      score,
      attribution: c.attribution || `${c.author} · ${c.license} (${c.sourceLabel})`
    });
  }

  scored.sort((a, b) => b.score - a.score);

  // Ensure diverse top choices (preferring not to show 6 identical Wikimedia shots when Flickr/Wikivoyage also exist)
  const picked = [];
  const perSourceCount = {};
  for (const cand of scored) {
    if (picked.length >= maxCount) break;
    const sk = cand.sourceKey;
    if ((perSourceCount[sk] || 0) >= 2 && scored.length > maxCount) continue;
    perSourceCount[sk] = (perSourceCount[sk] || 0) + 1;
    picked.push(cand);
  }
  for (const cand of scored) {
    if (picked.length >= maxCount) break;
    if (!picked.includes(cand)) picked.push(cand);
  }
  return picked;
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHtmlPreview(report) {
  const { stats, provinces } = report;
  const jsonPayload = JSON.stringify(
    provinces.map(p => ({
      id: p.id,
      name: p.name,
      selectedUrl: p.newImage || '',
      attractions: p.attractions.map(a => ({ idx: a.idx, name: a.name, selectedUrl: a.newImage || '' }))
    }))
  ).replace(/</g, '\\u003c');

  const provCards = provinces.map(p => {
    const badgeClass = p.status === 'matched' ? 'ok' : 'warn';
    const provCandStrip = (p.candidates || []).map((c, ci) => `
      <button type="button" class="cand-btn ${c.cardUrl === p.newImage ? 'active' : ''}"
              data-kind="province" data-dest="${p.id}" data-url="${escapeHtml(c.cardUrl)}"
              data-banner="${escapeHtml(c.bannerUrl || c.cardUrl)}"
              title="${escapeHtml(c.title)} (${c.width}x${c.height})">
        <img src="${escapeHtml(c.cardUrl)}" loading="lazy" alt="cand ${ci + 1}"/>
        <span>${escapeHtml(c.sourceLabel)}</span>
      </button>
    `).join('');

    const attRows = p.attractions.map(a => {
      const attCandStrip = (a.candidates || []).map((c, ci) => `
        <button type="button" class="cand-btn ${c.cardUrl === a.newImage ? 'active' : ''}"
                data-kind="attraction" data-dest="${p.id}" data-att="${a.idx}"
                data-url="${escapeHtml(c.cardUrl)}"
                title="${escapeHtml(c.title)} (${c.width}x${c.height})">
          <img src="${escapeHtml(c.cardUrl)}" loading="lazy" alt="cand ${ci + 1}"/>
          <span>${escapeHtml(c.sourceLabel)}</span>
        </button>
      `).join('');

      return `
        <tr data-att-row="${p.id}-${a.idx}" data-matched="${a.newImage ? '1' : '0'}">
          <td style="width:240px;">
            <strong>${escapeHtml(a.name)}</strong>
            <div class="meta">${a.wikiTitle ? `<a href="${escapeHtml(a.wikiUrl || '#')}" target="_blank">${escapeHtml(a.wikiTitle)}</a>` : 'Tìm đa nguồn'} · <code>${escapeHtml(a.method)}</code></div>
            <input type="url" class="custom-url" placeholder="Hoặc dán URL ảnh đẹp khác..."
                   data-kind="attraction" data-dest="${p.id}" data-att="${a.idx}" value=""/>
          </td>
          <td style="width:170px;"><img src="${escapeHtml(a.oldImage)}" alt="old" loading="lazy" class="thumb"/></td>
          <td style="width:210px;">
            <img id="sel-att-${p.id}-${a.idx}" src="${escapeHtml(a.newImage || a.oldImage)}" alt="${escapeHtml(a.name)}" loading="lazy" class="thumb ${a.newImage ? '' : 'dim'}"/>
            <div class="meta" id="lbl-att-${p.id}-${a.idx}">${a.newImage ? escapeHtml(a.sourceLabel || a.method) : 'Chưa khớp (giữ cũ)'}</div>
          </td>
          <td>
            <div class="cand-strip">${attCandStrip || '<span class="miss">Không tìm thấy ứng viên</span>'}</div>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <section class="prov-card" data-prov="${p.id}" data-name="${escapeHtml(p.name.toLowerCase())}">
        <div class="prov-head">
          <h2>#${p.id} ${escapeHtml(p.officialName || p.name)}</h2>
          <span class="badge ${badgeClass}">${p.matchedAttractions}/${p.totalAttractions} điểm khớp</span>
        </div>
        <div class="compare-grid">
          <div>
            <div class="lbl">Ảnh tỉnh cũ (Unsplash)</div>
            <img src="${escapeHtml(p.oldImage)}" alt="old" loading="lazy" class="hero-thumb"/>
          </div>
          <div>
            <div class="lbl" id="lbl-prov-${p.id}">Ảnh tỉnh đang chọn (${escapeHtml(p.sourceLabel || p.wikiTitle || 'N/A')})</div>
            <img id="sel-prov-${p.id}" src="${escapeHtml(p.newImage || p.oldImage)}" alt="${escapeHtml(p.name)}" loading="lazy" class="hero-thumb"/>
          </div>
        </div>
        <div class="cand-row-wrap">
          <div class="lbl">Chọn nhanh ảnh khác cho ${escapeHtml(p.name)} (${(p.candidates || []).length} ứng viên):</div>
          <div class="cand-strip">${provCandStrip}</div>
          <input type="url" class="custom-url" style="margin-top:8px;max-width:460px;" placeholder="Hoặc dán URL ảnh đẹp khác cho ${escapeHtml(p.name)}..."
                 data-kind="province" data-dest="${p.id}" value=""/>
        </div>
        ${p.attractions.length ? `
          <details>
            <summary>Xem &amp; chọn ảnh cho ${p.attractions.length} điểm nổi bật (${p.matchedAttractions} khớp)</summary>
            <table>
              <thead><tr><th>Địa điểm</th><th>Ảnh cũ</th><th>Đang chọn</th><th>Ứng viên đa nguồn (click để đổi)</th></tr></thead>
              <tbody>${attRows}</tbody>
            </table>
          </details>
        ` : ''}
      </section>
    `;
  }).join('\n');

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8"/>
  <meta name="referrer" content="no-referrer"/>
  <title>Step 1 Multi-Source Picker — Ảnh 34 Tỉnh Thành &amp; Điểm Nổi Bật</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 24px auto; max-width: 1360px; background: #0f172a; color: #e2e8f0; padding: 0 16px 80px; }
    h1 { margin-bottom: 8px; font-size: 22px; }
    .toolbar { position: sticky; top: 0; z-index: 20; background: rgba(15, 23, 42, 0.95); backdrop-filter: blur(8px); padding: 12px 0; border-bottom: 1px solid #334155; display: flex; gap: 12px; flex-wrap: wrap; align-items: center; margin-bottom: 20px; }
    .summary { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
    .stat { background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 10px 16px; font-size: 13px; }
    .stat b { font-size: 20px; display: block; color: #38bdf8; }
    .prov-card { background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 18px; margin-bottom: 18px; }
    .prov-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .prov-head h2 { margin: 0; font-size: 18px; }
    .badge { padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; }
    .badge.ok { background: #065f46; color: #a7f3d0; }
    .badge.warn { background: #78350f; color: #fde68a; }
    .compare-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .lbl { font-size: 12px; color: #94a3b8; margin-bottom: 6px; }
    .hero-thumb { width: 100%; height: 230px; object-fit: cover; border-radius: 10px; background: #0f172a; }
    .thumb { width: 170px; height: 106px; object-fit: cover; border-radius: 8px; background: #0f172a; }
    .thumb.dim { opacity: 0.45; }
    .cand-row-wrap { margin-top: 12px; }
    .cand-strip { display: flex; gap: 8px; flex-wrap: wrap; }
    .cand-btn { background: #0f172a; border: 2px solid #334155; border-radius: 8px; padding: 3px; cursor: pointer; display: flex; flex-direction: column; align-items: center; width: 112px; color: #cbd5e1; transition: border-color .15s; }
    .cand-btn:hover { border-color: #38bdf8; }
    .cand-btn.active { border-color: #22c55e; background: #052e16; }
    .cand-btn img { width: 104px; height: 64px; object-fit: cover; border-radius: 5px; display: block; }
    .cand-btn span { font-size: 10px; margin-top: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 102px; }
    .custom-url { width: 100%; margin-top: 6px; padding: 5px 8px; border-radius: 6px; border: 1px solid #334155; background: #0f172a; color: #e2e8f0; font-size: 11px; box-sizing: border-box; }
    .btn { padding: 8px 14px; border-radius: 8px; border: 1px solid #334155; background: #1e293b; color: #e2e8f0; font-size: 13px; font-weight: 600; cursor: pointer; }
    .btn.primary { background: #0284c7; border-color: #0284c7; color: #fff; }
    .btn.save { background: #16a34a; border-color: #16a34a; color: #fff; }
    details { margin-top: 14px; }
    summary { cursor: pointer; color: #38bdf8; font-weight: 600; font-size: 14px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th, td { border-top: 1px solid #334155; padding: 10px 8px; text-align: left; vertical-align: top; }
    .meta { font-size: 12px; color: #94a3b8; margin-top: 4px; }
    .meta a { color: #7dd3fc; }
    .miss { color: #fbbf24; font-size: 12px; }
    #save-status { font-size: 13px; color: #86efac; }
  </style>
</head>
<body>
  <h1>Step 1 Multi-Source Picker: Ảnh 34 Tỉnh Thành &amp; Điểm Nổi Bật</h1>
  <div class="summary">
    <div class="stat"><span>Tỉnh/Thành khớp ảnh</span><b>${stats.provincesMatched} / ${stats.provincesTotal}</b></div>
    <div class="stat"><span>Điểm nổi bật khớp ảnh</span><b>${stats.attractionsMatched} / ${stats.attractionsTotal}</b></div>
    <div class="stat"><span>Nguồn tìm kiếm</span><b>Wiki VI/EN · Wikivoyage · Commons · Openverse/Flickr</b></div>
  </div>
  <div class="toolbar">
    <input id="search-box" type="search" placeholder="Tìm tỉnh/thành..." style="padding:8px 12px;border-radius:8px;border:1px solid #334155;background:#1e293b;color:#fff;min-width:220px;"/>
    <button type="button" class="btn" id="expand-all-btn">Mở tất cả điểm</button>
    <button type="button" class="btn save" id="save-btn">💾 Lưu các lựa chọn</button>
    <span id="save-status"></span>
  </div>
  ${provCards}
  <script>
    const selections = {};
    const initial = ${jsonPayload};
    for (const p of initial) {
      selections[p.id] = { image: p.selectedUrl, attractions: {} };
      for (const a of p.attractions) selections[p.id].attractions[a.idx] = a.selectedUrl;
    }

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.cand-btn');
      if (!btn) return;
      const kind = btn.dataset.kind;
      const dest = btn.dataset.dest;
      const url = btn.dataset.url;
      const strip = btn.closest('.cand-strip');
      strip?.querySelectorAll('.cand-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (kind === 'province') {
        selections[dest].image = url;
        selections[dest].banner = btn.dataset.banner || url;
        const img = document.getElementById('sel-prov-' + dest);
        if (img) img.src = url;
        const lbl = document.getElementById('lbl-prov-' + dest);
        if (lbl) lbl.textContent = 'Ảnh tỉnh đang chọn (' + (btn.querySelector('span')?.textContent || 'Đã chọn') + ')';
      } else {
        const att = btn.dataset.att;
        selections[dest].attractions[att] = url;
        const img = document.getElementById('sel-att-' + dest + '-' + att);
        if (img) { img.src = url; img.classList.remove('dim'); }
        const lbl = document.getElementById('lbl-att-' + dest + '-' + att);
        if (lbl) lbl.textContent = btn.querySelector('span')?.textContent || 'Đã chọn';
      }
    });

    document.addEventListener('change', (e) => {
      const inp = e.target.closest('.custom-url');
      if (!inp) return;
      const val = inp.value.trim();
      if (!/^https?:\\/\\//i.test(val)) return;
      const dest = inp.dataset.dest;
      if (inp.dataset.kind === 'province') {
        selections[dest].image = val;
        selections[dest].banner = val;
        const img = document.getElementById('sel-prov-' + dest);
        if (img) img.src = val;
      } else {
        const att = inp.dataset.att;
        selections[dest].attractions[att] = val;
        const img = document.getElementById('sel-att-' + dest + '-' + att);
        if (img) { img.src = val; img.classList.remove('dim'); }
        const lbl = document.getElementById('lbl-att-' + dest + '-' + att);
        if (lbl) lbl.textContent = 'URL tùy chỉnh';
      }
    });

    document.getElementById('search-box')?.addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      document.querySelectorAll('.prov-card').forEach(el => {
        el.style.display = !q || el.dataset.name.includes(q) ? '' : 'none';
      });
    });

    document.getElementById('expand-all-btn')?.addEventListener('click', () => {
      document.querySelectorAll('details').forEach(d => d.open = true);
    });

    document.getElementById('save-btn')?.addEventListener('click', async () => {
      const status = document.getElementById('save-status');
      status.textContent = 'Đang lưu...';
      try {
        const res = await fetch('/api/save-selections', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(selections)
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        status.textContent = '✅ Đã lưu lựa chọn vào step1-user-selections.json!';
      } catch (err) {
        status.textContent = '⚠️ Chưa lưu qua server (' + err.message + ')';
      }
    });
  </script>
</body>
</html>`;
}

function applyReportToDatabase(db, finalProvinces, userSelections, { onlyProvinces = false } = {}) {
  const getDest = db.prepare('SELECT id, attractions FROM destinations WHERE id = ?');
  const updateDest = db.prepare(`
    UPDATE destinations
    SET image_url = COALESCE(@image_url, image_url),
        banner_url = COALESCE(@banner_url, banner_url),
        attractions = COALESCE(@attractions, attractions),
        updated_at = datetime('now','localtime')
    WHERE id = @id
  `);
  const updatePlace = db.prepare(`
    UPDATE candidate_places
    SET image_url = @image_url,
        image_attribution = @image_attribution,
        image_license = @image_license,
        image_source_url = @image_source_url,
        image_verified = 1,
        updated_at = datetime('now','localtime')
    WHERE place_id = @place_id
  `);

  let updatedProvinces = 0;
  let updatedPlaces = 0;

  const applyTx = db.transaction(() => {
    for (const summary of finalProvinces) {
      const destRow = getDest.get(summary.id);
      if (!destRow) continue;
      let existingAtts = [];
      try { existingAtts = JSON.parse(destRow.attractions || '[]'); } catch { existingAtts = []; }

      const sel = userSelections[String(summary.id)] || {};
      const chosenProvImg = sel.image || summary.newImage;
      const chosenProvBanner = sel.banner || sel.image || summary.newBanner;

      const updatedAtts = existingAtts.map((att, idx) => {
        const matched = summary.attractions[idx];
        const chosenUrl = sel.attractions?.[String(idx)] || matched?.newImage;
        if (!chosenUrl) return att;
        return typeof att === 'object'
          ? { ...att, image: chosenUrl }
          : { name: att, image: chosenUrl };
      });

      updateDest.run({
        id: summary.id,
        image_url: chosenProvImg,
        banner_url: chosenProvBanner,
        attractions: onlyProvinces ? null : JSON.stringify(updatedAtts)
      });
      updatedProvinces++;

      if (!onlyProvinces) {
        const existingPlaces = db.prepare('SELECT place_id, name FROM candidate_places WHERE destination_id = ?').all(summary.id);
        const placeByNorm = new Map(existingPlaces.map(p => [normalizeAdminText(p.name), p.place_id]));
        for (const attRes of summary.attractions) {
          const chosenUrl = sel.attractions?.[String(attRes.idx)] || attRes.newImage;
          if (!chosenUrl) continue;
          const pid = placeByNorm.get(normalizeAdminText(attRes.name));
          if (!pid) continue;
          const candMeta = (attRes.candidates || []).find(c => c.cardUrl === chosenUrl) || attRes.meta;
          updatePlace.run({
            place_id: pid,
            image_url: chosenUrl,
            image_attribution: candMeta?.attribution || 'Selected Photo',
            image_license: candMeta?.license || 'CC / Custom',
            image_source_url: candMeta?.sourceUrl || chosenUrl
          });
          updatedPlaces++;
        }
      }
    }
  });
  applyTx();
  return { updatedProvinces, updatedPlaces };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const outDir = path.join(__dirname, '..', 'storage', 'enrichment');
  const jsonPath = path.join(outDir, 'step1-destinations-preview.json');
  const htmlPath = path.join(outDir, 'step1-destinations-preview.html');
  const selPath = path.join(outDir, 'step1-user-selections.json');

  let userSelections = {};
  if (fs.existsSync(selPath)) {
    try { userSelections = JSON.parse(fs.readFileSync(selPath, 'utf8')); } catch {}
  }

  if (opts.applySaved) {
    if (!fs.existsSync(jsonPath)) {
      throw new Error(`Chưa có file preview JSON để áp dụng: ${jsonPath}`);
    }
    const saved = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    const db = new Database(opts.dbPath);
    const res = applyReportToDatabase(db, saved.provinces || [], userSelections, { onlyProvinces: opts.onlyProvinces });
    db.close();
    console.log(`✅ Đã áp dụng từ preview đã lưu: ${res.updatedProvinces} tỉnh/thành, ${res.updatedPlaces} địa điểm candidate_places.`);
    return;
  }

  const db = new Database(opts.dbPath, { readonly: !opts.apply });

  let filterDestId = null;
  if (opts.province) {
    if (/^\d+$/.test(String(opts.province).trim())) {
      filterDestId = Number(opts.province);
    } else {
      filterDestId = resolveAdminUnit(opts.province)?.unit?.destinationId || null;
    }
    if (!filterDestId) throw new Error(`Không tìm thấy tỉnh/thành: ${opts.province}`);
  }

  const destinations = filterDestId
    ? db.prepare('SELECT * FROM destinations WHERE id = ? ORDER BY id').all(filterDestId)
    : db.prepare('SELECT * FROM destinations ORDER BY id').all();

  console.log(`🔎 Tìm ảnh ĐA NGUỒN cho ${destinations.length} tỉnh/thành (${opts.apply ? 'APPLY -> DB' : 'DRY-RUN'})...`);

  // ── 1. Batch lookup all provinces (Wiki VI + Wikidata + Wiki EN + Wikivoyage) ──
  const provTitleQueue = [];
  const provPrimaryTitle = new Map();
  for (const d of destinations) {
    const primary = PROVINCE_WIKI_TITLES[d.id] || d.name;
    provPrimaryTitle.set(d.id, primary);
    provTitleQueue.push(primary);
    for (const fb of PROVINCE_FALLBACK_TITLES[d.id] || []) provTitleQueue.push(fb);
  }

  const provPages = await batchGetWikiPages(provTitleQueue, { host: 'vi.wikipedia.org', delayMs: opts.delayMs });
  const provQids = [...provPages.values()].map(p => p.pageprops?.wikibase_item).filter(Boolean);
  const provWd = await batchGetWikidataClaims(provQids, opts.delayMs);

  const provEnTitles = [];
  const provVoyageTitles = [];
  for (const wd of provWd.values()) {
    if (wd.enWikiTitle) provEnTitles.push(wd.enWikiTitle);
    if (wd.enWikivoyageTitle) provVoyageTitles.push(wd.enWikivoyageTitle);
  }
  const [provEnPages, provVoyagePages] = await Promise.all([
    batchGetWikiPages(provEnTitles, { host: 'en.wikipedia.org', delayMs: opts.delayMs }),
    batchGetWikiPages(provVoyageTitles, { host: 'en.wikivoyage.org', delayMs: opts.delayMs })
  ]);

  const provCandidateRefs = new Map();
  const allProvFiles = [];
  for (const d of destinations) {
    const orderedTitles = PROVINCE_FALLBACK_TITLES[d.id]
      ? [...PROVINCE_FALLBACK_TITLES[d.id], provPrimaryTitle.get(d.id)]
      : [provPrimaryTitle.get(d.id)];

    const refs = [];
    let matchedPage = null;
    for (let tIdx = 0; tIdx < orderedTitles.length; tIdx++) {
      const page = provPages.get(orderedTitles[tIdx]);
      if (!page) continue;
      const wd = provWd.get(page.pageprops?.wikibase_item);
      if (wd && !isVietnamCoords(wd.coord)) continue;
      if (!matchedPage) matchedPage = page;
      const tierPenalty = tIdx * 10;

      const addRef = (rawFile, sourceKey, sourceLabel, baseScore, host = 'vi.wikipedia.org', pRef = page) => {
        const ft = normalizeFileTitle(rawFile);
        if (!ft || !isAcceptableFilename(ft)) return;
        refs.push({ ft, sourceKey, sourceLabel, baseScore: baseScore - tierPenalty, wikiPage: { ...pRef, host } });
        allProvFiles.push(ft);
      };

      for (const f of wd?.p18 || []) addRef(f, 'wikidata_p18', 'Wikidata P18', 72);
      if (page.pageprops?.page_image_free) addRef(page.pageprops.page_image_free, 'wikipedia_pageimage', 'Wiki VI', 68);

      const enPage = wd?.enWikiTitle ? provEnPages.get(wd.enWikiTitle) : null;
      if (enPage?.pageprops?.page_image_free) {
        addRef(enPage.pageprops.page_image_free, 'enwiki', 'Wiki EN', 75, 'en.wikipedia.org', enPage);
      }
      const voyPage = wd?.enWikivoyageTitle ? provVoyagePages.get(wd.enWikivoyageTitle) : null;
      if (voyPage?.pageprops?.page_image_free) {
        addRef(voyPage.pageprops.page_image_free, 'wikivoyage', 'Wikivoyage', 78, 'en.wikivoyage.org', voyPage);
      }
    }
    provCandidateRefs.set(d.id, { refs, matchedPage, wd: matchedPage ? provWd.get(matchedPage.pageprops?.wikibase_item) : null });
  }
  const provCommonsInfo = await batchGetCommonsImageInfo(allProvFiles, { width: 1280, delayMs: opts.delayMs });

  // ── 2. Lookup attractions across selected destinations ──────
  const provinceResults = [];
  const allAttEntries = [];

  for (const d of destinations) {
    const unit = getUnitByDestinationId(d.id);
    let attractions = [];
    try { attractions = JSON.parse(d.attractions || '[]'); } catch { attractions = []; }

    const pInfo = provCandidateRefs.get(d.id);
    const provRawCands = [];
    for (const ref of pInfo.refs) {
      const c = makeCommonsCandidate(ref.ft, provCommonsInfo.get(ref.ft), ref);
      if (c) provRawCands.push(c);
    }

    // Also pull Openverse / Flickr / Commons travel photography for the province itself!
    const enProvQuery = buildEnglishTravelQuery(d.name, pInfo.wd?.enWikiTitle || pInfo.wd?.labelEn, unit);
    const provTokens = normalizeAdminText(enProvQuery).split(/\s+/).filter(t => t.length >= 2 && t !== 'vietnam');
    if (!opts.skipOpenverse) {
      const ovProv = await searchOpenversePhotos(enProvQuery, [provTokens], unit, { limit: 6, delayMs: opts.delayMs });
      provRawCands.push(...ovProv);
    }
    const rankedProvCands = deduplicateAndRankCandidates(provRawCands, significantTokens(d.name), 6);
    const provBest = rankedProvCands[0] || null;

    const attItems = opts.onlyProvinces ? [] : attractions;
    const attEntries = attItems.map((att, idx) => ({
      idx,
      raw: att,
      name: typeof att === 'string' ? att : (att?.name || ''),
      oldImage: typeof att === 'object' ? (att.image || '') : '',
      unit,
      wikiMatch: null
    }));

    allAttEntries.push(...attEntries);
    provinceResults.push({ dest: d, unit, attractions, provBest, rankedProvCands, provMatchedPage: pInfo.matchedPage, attEntries });
  }

  if (allAttEntries.length > 0) {
    await resolveAttractionWikiTitles(allAttEntries, Math.min(120, opts.delayMs));
  }

  const searchTitlesToFetch = allAttEntries
    .filter(e => e.wikiMatch && !e.wikiMatch.page)
    .map(e => e.wikiMatch.title);
  const searchedPages = await batchGetWikiPages(searchTitlesToFetch, { host: 'vi.wikipedia.org', delayMs: opts.delayMs });

  const matchedQids = [];
  for (const entry of allAttEntries) {
    if (!entry.wikiMatch) continue;
    const page = entry.wikiMatch.page || searchedPages.get(entry.wikiMatch.title) || null;
    entry.page = page;
    if (page?.pageprops?.wikibase_item) matchedQids.push(page.pageprops.wikibase_item);
  }
  const attWd = await batchGetWikidataClaims(matchedQids, opts.delayMs);

  // Batch fetch English Wikipedia + Wikivoyage pages via Wikidata sitelinks
  const enAttTitles = [];
  const voyAttTitles = [];
  for (const wd of attWd.values()) {
    if (wd.enWikiTitle) enAttTitles.push(wd.enWikiTitle);
    if (wd.enWikivoyageTitle) voyAttTitles.push(wd.enWikivoyageTitle);
  }
  const [enAttPages, voyAttPages] = await Promise.all([
    batchGetWikiPages(enAttTitles, { host: 'en.wikipedia.org', delayMs: opts.delayMs }),
    batchGetWikiPages(voyAttTitles, { host: 'en.wikivoyage.org', delayMs: opts.delayMs })
  ]);

  const primaryAttFiles = [];
  for (const entry of allAttEntries) {
    entry.commonsRefs = [];
    if (!entry.page) continue;
    const wd = attWd.get(entry.page.pageprops?.wikibase_item);
    if (wd && !isVietnamCoords(wd.coord)) {
      entry.page = null;
      continue;
    }
    entry.wd = wd;

    const addAttRef = (rawFile, sourceKey, sourceLabel, baseScore, host = 'vi.wikipedia.org', pRef = entry.page) => {
      const ft = normalizeFileTitle(rawFile);
      if (!ft || !isAcceptableFilename(ft)) return;
      entry.commonsRefs.push({ ft, sourceKey, sourceLabel, baseScore, wikiPage: { ...pRef, host } });
      primaryAttFiles.push(ft);
    };

    for (const f of wd?.p18 || []) addAttRef(f, 'wikidata_p18', 'Wikidata P18', 70);
    if (entry.page.pageprops?.page_image_free) addAttRef(entry.page.pageprops.page_image_free, 'wikipedia_pageimage', 'Wiki VI', 66);

    const enPage = wd?.enWikiTitle ? enAttPages.get(wd.enWikiTitle) : null;
    if (enPage?.pageprops?.page_image_free) {
      addAttRef(enPage.pageprops.page_image_free, 'enwiki', 'Wiki EN', 64, 'en.wikipedia.org', enPage);
    }
    const voyPage = wd?.enWikivoyageTitle ? voyAttPages.get(wd.enWikivoyageTitle) : null;
    if (voyPage?.pageprops?.page_image_free) {
      addAttRef(voyPage.pageprops.page_image_free, 'wikivoyage', 'Wikivoyage', 78, 'en.wikivoyage.org', voyPage);
    }
  }
  const attCommonsInfo = await batchGetCommonsImageInfo(primaryAttFiles, { width: 1280, delayMs: opts.delayMs });

  // Multi-source enrichment across Wikimedia Commons Category, Commons English/Vietnamese Search,
  // Openverse (Flickr + StockSnap + Wikimedia), and Flickr Public Feed!
  console.log(`🌐 Đang thu thập ứng viên ảnh đẹp từ nhiều nguồn (Wiki EN, Wikivoyage, Commons Quality, Openverse/Flickr) cho ${allAttEntries.length} điểm...`);
  const extraCommonsFiles = [];
  let doneCount = 0;

  await mapLimit(allAttEntries, 3, async (entry) => {
    entry.rawCandidates = [];
    for (const ref of entry.commonsRefs) {
      const c = makeCommonsCandidate(ref.ft, attCommonsInfo.get(ref.ft), ref);
      if (c) entry.rawCandidates.push(c);
    }

    const enQuery = buildEnglishTravelQuery(entry.name, entry.wd?.enWikiTitle || entry.wd?.labelEn, entry.unit);
    const provTokens = new Set([...buildContextTerms(entry.unit)].flatMap(t => t.split(/\s+/)));
    const firstQuery = splitAttractionQueries(entry.name)[0] || entry.name;
    let coreTokens = significantTokens(firstQuery).filter(t => !provTokens.has(t));
    if (coreTokens.length < 2) {
      coreTokens = normalizeAdminText(firstQuery).split(/\s+/).filter(t => t.length >= 2);
    }
    const enTokens = normalizeAdminText(enQuery)
      .split(/\s+/)
      .filter(t => t.length >= 2 && t !== 'vietnam' && !['village', 'city', 'province', 'district', 'ward'].includes(t));
    const tokenGroups = [coreTokens, enTokens].filter(g => g.length >= 2 || (g.length === 1 && !provTokens.has(g[0])));

    // Pull up to 8 Commons Category files (surfaces Quality/Featured shots cleanly)
    if (entry.wd?.commonsCategory) {
      const catFiles = await fetchCommonsCategoryFiles(entry.wd.commonsCategory, 80);
      for (const f of catFiles.slice(0, 8)) {
        const ft = normalizeFileTitle(f);
        if (ft && isAcceptableFilename(ft)) {
          entry.extraCatRefs = entry.extraCatRefs || [];
          entry.extraCatRefs.push({ ft, sourceKey: 'commons_category', sourceLabel: 'Commons Cat', baseScore: 64, wikiPage: entry.page });
          extraCommonsFiles.push(ft);
        }
      }
    }

    // Search Wikimedia Commons with English travel query (surfaces Quality Images like Bat-Trang-Ceramic-Village1.jpg!)
    if (coreTokens.length >= 1) {
      const cmHits = await searchCommonsVisualCandidates(enQuery, coreTokens, { delayMs: 90 });
      for (const hit of cmHits) {
        const c = makeCommonsCandidate(hit.fileTitle, hit.info, {
          sourceKey: 'commons_search',
          sourceLabel: 'Commons',
          baseScore: 65,
          wikiPage: entry.page
        });
        if (c) entry.rawCandidates.push(c);
      }
    }

    // Query Openverse (Flickr + StockSnap + WordPress + Wikimedia) if rate-limit budget allows
    const hasFeaturedOrQuality = entry.rawCandidates.some(c =>
      /featured|quality/i.test(c.assessments || '') && (c.origWidth || c.width) >= (c.origHeight || c.height)
    );
    if (!opts.skipOpenverse && openverseRemaining > 25 && tokenGroups.length > 0 && (!hasFeaturedOrQuality || entry.rawCandidates.length < 3)) {
      const ov = await searchOpenversePhotos(enQuery, tokenGroups, entry.unit, { limit: 6 });
      entry.rawCandidates.push(...ov);
    }

    // Query Flickr Public Feed when we still have < 3 strong candidates
    if (entry.rawCandidates.length < 3 && tokenGroups.length > 0) {
      const tagTokens = (enTokens.length ? enTokens : coreTokens).slice(0, 2);
      const tag1 = tagTokens.join('');
      const fl = await searchFlickrPublicFeed([tag1, ...tagTokens], tokenGroups, entry.unit, { delayMs: 100 });
      entry.rawCandidates.push(...fl);
    }

    doneCount++;
    if (doneCount % 40 === 0) {
      console.log(`   ... đã tổng hợp đa nguồn ${doneCount}/${allAttEntries.length} điểm (Openverse còn ${openverseRemaining})`);
    }
  });

  const extraCommonsInfo = await batchGetCommonsImageInfo(extraCommonsFiles, { width: 1280, delayMs: opts.delayMs });
  for (const entry of allAttEntries) {
    for (const ref of entry.extraCatRefs || []) {
      const c = makeCommonsCandidate(ref.ft, extraCommonsInfo.get(ref.ft), ref);
      if (c) entry.rawCandidates.push(c);
    }
  }

  let provincesMatched = 0;
  let attractionsTotal = 0;
  let attractionsMatched = 0;

  const finalProvinces = [];
  for (const pr of provinceResults) {
    const { dest, unit, provBest, rankedProvCands, provMatchedPage, attEntries } = pr;
    if (provBest) provincesMatched++;

    const resolvedAttractions = [];
    let matchedCountHere = 0;

    for (const entry of attEntries) {
      attractionsTotal++;
      const ranked = deduplicateAndRankCandidates(entry.rawCandidates, significantTokens(entry.name), 6);
      const best = ranked[0] || null;
      if (best) {
        attractionsMatched++;
        matchedCountHere++;
      }

      resolvedAttractions.push({
        idx: entry.idx,
        name: entry.name,
        oldImage: entry.oldImage,
        newImage: best ? best.cardUrl : null,
        sourceLabel: best ? best.sourceLabel : null,
        license: best ? best.license : null,
        attribution: best ? best.attribution : null,
        wikiTitle: best?.wikiTitle || entry.wikiMatch?.title || null,
        wikiUrl: best?.sourceUrl || null,
        method: best ? best.sourceKey : 'unmatched',
        candidates: ranked.map(c => ({
          cardUrl: c.cardUrl,
          bannerUrl: c.bannerUrl,
          sourceKey: c.sourceKey,
          sourceLabel: c.sourceLabel,
          title: c.title,
          width: c.width,
          height: c.height,
          license: c.license,
          attribution: c.attribution,
          sourceUrl: c.sourceUrl,
          score: c.score
        })),
        meta: best
      });
    }

    finalProvinces.push({
      id: dest.id,
      name: dest.name,
      officialName: dest.official_name || unit?.officialName || dest.name,
      oldImage: dest.image_url,
      oldBanner: dest.banner_url,
      newImage: provBest?.cardUrl || null,
      newBanner: provBest?.bannerUrl || null,
      sourceLabel: provBest?.sourceLabel || null,
      license: provBest?.license || null,
      attribution: provBest?.attribution || null,
      wikiTitle: provBest?.wikiTitle || provMatchedPage?.title || null,
      wikiUrl: provBest?.sourceUrl || null,
      status: provBest ? 'matched' : 'unmatched',
      candidates: rankedProvCands.map(c => ({
        cardUrl: c.cardUrl,
        bannerUrl: c.bannerUrl,
        sourceKey: c.sourceKey,
        sourceLabel: c.sourceLabel,
        title: c.title,
        width: c.width,
        height: c.height,
        license: c.license,
        attribution: c.attribution,
        sourceUrl: c.sourceUrl,
        score: c.score
      })),
      totalAttractions: resolvedAttractions.length,
      matchedAttractions: matchedCountHere,
      attractions: resolvedAttractions
    });
  }

  const report = {
    generatedAt: new Date().toISOString(),
    mode: opts.apply ? 'apply' : 'dry-run',
    stats: {
      provincesTotal: finalProvinces.length,
      provincesMatched,
      attractionsTotal,
      attractionsMatched
    },
    provinces: finalProvinces
  };

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf8');
  fs.writeFileSync(htmlPath, buildHtmlPreview(report), 'utf8');

  if (opts.apply) {
    const res = applyReportToDatabase(db, finalProvinces, userSelections, { onlyProvinces: opts.onlyProvinces });
    console.log(`✅ Đã áp dụng ảnh mới vào database (${res.updatedProvinces} tỉnh/thành, ${res.updatedPlaces} địa điểm candidate_places).`);
  }

  console.log('\n📊 KẾT QUẢ STEP 1 (ĐA NGUỒN):');
  console.log(`   • Tỉnh/Thành khớp ảnh: ${provincesMatched}/${finalProvinces.length}`);
  if (!opts.onlyProvinces) {
    console.log(`   • Điểm nổi bật khớp ảnh: ${attractionsMatched}/${attractionsTotal}`);
  }
  console.log(`   • Preview HTML: ${htmlPath}`);
  console.log(`   • Preview JSON: ${jsonPath}`);
  db.close();
}

main().catch(err => {
  console.error('❌ Lỗi script:', err);
  process.exit(1);
});
