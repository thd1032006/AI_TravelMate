'use strict';

const { getDb } = require('../../database/db');
const { TIMEZONE, normalize, parseForecastDates, createForecastService } = require('./travel-weather');
const {
  ADMIN_UNITS_34,
  normalizeAdminText,
  stripAdminPrefix,
  getUnitByDestinationId,
  formatFormerAreaNote,
  resolvePlaceFormerCode,
  parseFormerCodes
} = require('../../database/vietnam-admin-2025');
const { inferFormerProvince } = require('../../scripts/import-admin-2025');
const { resolveTourismCodesFromSelections, normalizeTourismTypesList } = require('../../database/tourism-types-config');

const cityReferences = [
  { name: 'Đà Lạt', parent: 'Lâm Đồng', formerProvince: 'Lâm Đồng', latitude: 11.94646, longitude: 108.44193, source: 'https://digital.library.unt.edu/explore/locations/p19502/' },
  { name: 'Hội An', parent: 'Đà Nẵng', formerProvince: 'Quảng Nam', latitude: 15.87944, longitude: 108.335, source: 'https://www.geonames.org/1580541/hoi-an.html' },
  { name: 'Nha Trang', parent: 'Khánh Hòa', formerProvince: 'Khánh Hòa', latitude: 12.24507, longitude: 109.19432, source: 'https://www.geonames.org/1572151/nha-trang.html' },
  { name: 'Sa Pa', parent: 'Lào Cai', formerProvince: 'Lào Cai', latitude: 22.34023, longitude: 103.84415, source: 'https://www.geonames.org/1568043/sa-pa.html' },
  { name: 'Quy Nhơn', parent: 'Gia Lai', formerProvince: 'Bình Định', latitude: 13.78297, longitude: 109.21966, source: 'https://www.geonames.org/1568574/quy-nhon.html' },
  { name: 'Vũng Tàu', parent: 'Hồ Chí Minh', formerProvince: 'Bà Rịa - Vũng Tàu', latitude: 10.346, longitude: 107.0843, source: 'https://www.geonames.org/1562414/vung-tau.html' },
  { name: 'Phan Thiết', parent: 'Lâm Đồng', formerProvince: 'Bình Thuận', latitude: 10.9289, longitude: 108.1021, source: 'https://www.geonames.org/1571058/phan-thiet.html' }
];

const additionalLandmarks = [{
  id: 'source:my-khe-quang-ngai', name: 'Bãi biển Mỹ Khê', parent: 'Quảng Ngãi', formerProvince: 'Quảng Ngãi', area: 'Tịnh Khê, Quảng Ngãi',
  latitude: 15.17268, longitude: 108.895973, approximate: true, coordinateLabel: 'Điểm tham chiếu ven biển Mỹ Khê, Quảng Ngãi',
  coordinateSource: { name: 'Tạp chí Khoa học Công nghệ Hàng hải', url: 'https://jmst.vimaru.edu.vn/index.php/jmst/article/download/949/707/3142' },
  reason: 'Bãi biển nằm ven cửa sông Kinh, giữa vùng ven biển Tịnh Khê.', url: 'https://csdl.vietnamtourism.gov.vn/dest/?item=919'
}];

// Points published for these specific landmarks. Other POIs keep verified candidate_places coords or an explicitly labeled regional fallback.
const landmarkPoints = new Map([
  ['da nang/bai bien my khe', [16.070278, 108.246389, 'https://www.wikidata.org/wiki/Q10796763']],
  ['da nang/cau rong', [16.061111, 108.226667, 'https://www.wikidata.org/wiki/Q5305270']],
  ['da nang/bao tang dieu khac cham', [16.059894, 108.222642, 'https://www.wikidata.org/wiki/Q6940790']],
  ['da nang/chua cau', [15.87719, 108.325968, 'https://www.wikidata.org/wiki/Q1091054']],
  ['an giang/phu quoc', [10.233333, 103.95, 'https://www.wikidata.org/wiki/Q146695']]
]);

const districtAliases = {
  'ho chi minh': ['sai gon', 'tphcm', 'hcm', 'tp hcm', 'ho chi minh city'],
  'ha noi': ['hanoi'], 'da nang': ['danang'], 'hue': ['thua thien hue'], 'da lat': ['dalat'], 'sa pa': ['sapa'],
  'phu quoc': ['dao phu quoc'],
  'ba ria vung tau': ['ba ria - vung tau', 'vung tau'],
  'dak nong': ['dac nong'], 'dak lak': ['dac lac'], 'bac kan': ['bac can']
};

const interestRules = [
  { query: /\b(bien|sea|beach|hai dao|tam bien|bo bien|lan bien|ven bien)\b/, match: /\b(bien(?! gioi)|bai tam|bai but|bai dai|bai nam o|bo bien|hai dao|ban dao|bai cat|tam bien|song bien|beach|lan ngam san ho)\b/, types: ['SEA'] },
  { query: /\b(trong nha|indoor|troi mua|ngay mua|bao tang)\b/, match: /\b(bao tang|phong trung bay|thu vien|nha hat|thuy cung|trien lam|museum|vien hai duong hoc)\b/, types: [] },
  { query: /\b(nui|trekking|leo nui|cao nguyen)\b/, match: /\b(nui(?! long)|trekking|leo nui|cao nguyen|deo|dinh nui)\b/, types: ['MOU'] },
  { query: /\b(thien nhien|sinh thai|rung|nature)\b/, match: /\b(sinh thai|thien nhien|rung|thac|vuon quoc gia|ho nuoc)\b/, types: ['ECO'] },
  { query: /\b(van hoa|lich su|di san|chua|den|kientruc|kien truc)\b/, match: /\b(van hoa|lich su|di san|chua|bao tang|dinh thu|pho co|di tich)\b/, types: ['HER'] },
  { query: /\b(am thuc|food|an uong|cho dem|ca phe|dac san)\b/, match: /\b(am thuc|an uong|quan an|cho dem|cho lang|cho noi|ca phe|dac san|cho han|banh|pho|bun|com|hai san)\b/, types: [] },
  { query: /\b(nghi duong|resort|nghi ngoi|khach san|suoi khoang|thu gian)\b/, match: /\b(nghi duong|nghi ngoi|resort|suoi khoang|khach san|homestay|sinh thai|bai bien|tam bien|ho nuoc|vuon quoc gia|spa)\b/, types: ['SEA', 'ECO'] },
  { query: /\b(tham quan|kham pha|pho bien|noi tieng)\b/, match: /\b(tham quan|di tich|danh thang|bao tang|chua|den|vinh|dao|pho co|quang truong|vuon quoc gia)\b/, types: ['HER', 'ECO'] },
  { query: /\b(gia dinh|tre em)\b/, match: /\b(cong vien|bao tang|thuy cung|vui choi|sinh thai|vuon thu|bai bien|khu du lich)\b/, types: ['URB', 'ECO'] },
  { query: /\b(cap doi|lang man)\b/, match: /\b(hoang hon|binh minh|ca phe|doi|vinh|pho co|bai bien|thac|ho|cau)\b/, types: ['SEA', 'MOU'] },
  { query: /\b(ban be|nhom ban|soi noi)\b/, match: /\b(cho dem|pho di bo|vui choi|giai tri|cam trai|trekking|check in|cong vien)\b/, types: ['URB', 'MOU'] },
  { query: /\b(song nuoc|miet vuon|song|cho noi)\b/, match: /\b(song nuoc|miet vuon|song|cho noi|kenh rach|ben tau)\b/, types: ['RIV'] },
  { query: /\b(do thi|giai tri|city|vui choi)\b/, match: /\b(do thi|giai tri|cong vien|quang truong|vui choi|trung tam thanh pho)\b/, types: ['URB'] },
  { query: /\b(tam linh|tin nguong|chua|den|mieu|thien vien|hanh huong)\b/, match: /\b(tam linh|tin nguong|chua|den|mieu|phu|thien vien|nha tho|thanh dia|hanh huong)\b/, types: ['SPI'] },
  { query: /\b(lang nghe|trai nghiem|thu cong|gom|lua|tho cam|non la)\b/, match: /\b(lang nghe|trai nghiem|thu cong|gom|det|lua|tho cam|non la|duc dong|nhang|tranh)\b/, types: ['CRA'] }
];

function parseList(json) {
  try {
    const list = JSON.parse(json);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function pointOf(latitude, longitude) {
  if (latitude == null || longitude == null || String(latitude).trim() === '' || String(longitude).trim() === '') return null;
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { latitude: lat, longitude: lng };
}

function aliasesFor(place) {
  const name = normalize(place.name);
  const shortName = name.replace(/^(?:tinh |thanh pho |tp )/, '');
  const extra = Array.isArray(place.aliases) ? place.aliases.map(normalize) : [];
  const aliases = [name, shortName, ...(districtAliases[shortName] || []), ...extra];
  if (place.kind === 'attraction') {
    const shortAttraction = name.replace(/^(?:bai bien|bai tam|bao tang|pho co|dinh|vinh|dao|thi tran|khu du lich|khu di tich) /, '');
    if (shortAttraction.split(' ').length >= 2 && shortAttraction.length >= 5) aliases.push(shortAttraction);
  }
  return [...new Set(aliases.filter(Boolean))];
}

async function catalog(db = getDb()) {
  const rows = await db.all('SELECT id, name, location, category, description, image_url, lat, lng, attractions FROM destinations WHERE is_active = 1 ORDER BY id');
  let candidates = [];
  try {
    const cpMod = await approvedSql(db, 'candidate_places');
    const hasEntityType = await tableHasColumn(db, 'candidate_places', 'entity_type');
    const entityClause = hasEntityType ? " AND coalesce(entity_type,'attraction') != 'accommodation'" : '';
    candidates = await db.all(`SELECT * FROM candidate_places WHERE is_active = 1${cpMod}${entityClause} AND place_id NOT LIKE '%:cui:%'`);
  } catch (error) {
    // Older catalogues only have destinations.attractions.
    if (!/no such table: (?:main\.)?candidate_places/i.test(error.message)) throw error;
  }
  return buildCatalog(rows, candidates);
}

const { publicPoint, disputedPoint, routingMetadata } = require('../../backend/services/coordinate-review');
const { approvedSql, tableHasColumn } = require('../../backend/services/moderation-columns');

function buildCatalog(rows, candidates) {
  const destinations = rows.map(row => {
    const unit = getUnitByDestinationId(row.id);
    return {
      id: `dest:${row.id}`, name: row.name, officialName: unit?.officialName || row.name,
      adminCode: unit?.adminCode || null, mapCode: unit?.mapCode || null,
      formerProvinces: unit ? unit.formerUnits.map(f => f.name) : [],
      area: row.location, destinationId: row.id, destinationName: row.name,
      kind: 'destination', url: `/destination-detail.html?id=${row.id}`, timezone: TIMEZONE,
      latitude: null, longitude: null, ...pointOf(row.lat, row.lng), approximate: true,
      coordinateLabel: `Điểm đại diện của ${row.name}`, coordinateSource: row.lat != null && row.lng != null ? { name: 'Danh mục Travel Trip' } : null,
      reason: row.description?.trim() || `Khám phá các địa điểm thuộc nhóm ${row.category.toLowerCase()} tại ${row.name}.`,
      category: row.category, image: row.image_url
    };
  });

  // Load verified candidate_places if the table exists so catalog() uses real verified coordinates & former_province tags
  const cpByDestAndName = new Map();
  const unavailable = new Set();
  const cpRows = [];
  for (const cp of candidates.map(publicPoint)) {
    const key = `${cp.destination_id}:${normalize(cp.name)}`;
    if (['closed','temp_closed'].includes(cp.open_status)) {
      unavailable.add(key);
      continue;
    }
    const hasNewCols = 'coord_status' in cp;
    const entry = {
      ...cp,
      former_province: hasNewCols ? cp.former_province : null,
      coord_status: hasNewCols ? cp.coord_status : (cp.lat != null && cp.lng != null ? 'verified' : 'missing'),
      aliases: hasNewCols ? parseList(cp.aliases) : []
    };
    cpRows.push(entry);
    if (!cpByDestAndName.has(key) || entry.coord_status === 'verified') {
      cpByDestAndName.set(key, entry);
    }
  }

  const seenAttractionKeys = new Set();
  const attractions = rows.flatMap((row, rowIndex) => parseList(row.attractions).flatMap((item, index) => {
    const label = typeof item === 'string' ? item : item?.name;
    const name = typeof label === 'string' ? label.trim() : '';
    if (!name || /\b(tours? from|day tours?|package tours?|tour packages?|travel guide|tour du lich)\b/.test(normalize(name))) return [];
    if (unavailable.has(row.id + ':' + normalize(name))) return [];
    const parent = destinations[rowIndex];
    const cpMatch = cpByDestAndName.get(`${row.id}:${normalize(name)}`);
    const [wLat, wLng, verifiedUrl] = landmarkPoints.get(`${normalize(row.name)}/${normalize(name)}`) || [];
    const ownPoint = pointOf(item.lat ?? item.latitude, item.lng ?? item.lon ?? item.longitude);
    const cpPoint = (cpMatch && cpMatch.coord_status === 'verified') ? pointOf(cpMatch.lat, cpMatch.lng) : null;
    const verifiedPoint = pointOf(wLat, wLng);
    const point = [cpPoint, ownPoint, verifiedPoint].find(p => p && !disputedPoint(row.id,p.latitude,p.longitude,name));
    const url = `${parent.url}&spot=${index}#att-name-${index}`;
    const description = item.desc || item.description || cpMatch?.description;
    const formerProvince = cpMatch?.former_province || item.formerProvince || inferFormerProvince(row.id, name, item.address || '', description || '') || null;
    const formerProvinceCode = cpMatch?.former_province_code || resolvePlaceFormerCode({ destination_id: row.id, former_province: formerProvince });
    const formerAreaNote = formatFormerAreaNote(formerProvince, parent.officialName || parent.name);
    seenAttractionKeys.add(`${row.id}:${normalize(name)}`);

    return [{
      id: cpMatch?.place_id || `spot:${row.id}:${normalize(name)}`,
      ...routingMetadata(cpMatch || item),
      legacyId: `poi:${row.id}:${index}`,
      name,
      area: item.address || cpMatch?.address || parent.area,
      destinationId: row.id,
      destinationName: row.name,
      officialName: parent.officialName,
      formerProvince,
      formerProvinceCode,
      formerAreaNote,
      entityType: cpMatch?.entity_type || 'attraction',
      parentPlaceId: cpMatch?.parent_place_id || null,
      aliases: cpMatch?.aliases || [],
      tourismTypes: normalizeTourismTypesList(item.tourismTypes || cpMatch?.tourism_types_json),
      kind: 'attraction',
      url,
      timezone: TIMEZONE,
      latitude: parent.latitude,
      longitude: parent.longitude,
      ...point,
      approximate: !point,
      coordinateLabel: point ? name : parent.coordinateLabel,
      coordinateSource: point && point === ownPoint
        ? { name: 'Danh mục Travel Trip' }
        : cpPoint
          ? { name: cpMatch.source_name || 'Danh mục Travel Trip', url: cpMatch.coord_source?.startsWith('https://') ? cpMatch.coord_source : cpMatch.source_url || undefined }
          : point && point === verifiedPoint
            ? { name: 'Wikidata', url: verifiedUrl }
            : parent.coordinateSource,
      reason: (typeof description === 'string' && description.trim()) || `Điểm tham quan trong danh mục ${row.name}.`,
      image: item.image || cpMatch?.image_url || null
    }];
  }));

  // Also include curated candidate_places that weren't in destinations.attractions
  for (const cp of cpRows) {
    const parent = destinations.find(d => d.destinationId === cp.destination_id);
    if (!parent) continue;
    const key = `${cp.destination_id}:${normalize(cp.name)}`;
    if (seenAttractionKeys.has(key)) continue;
    seenAttractionKeys.add(key);
    const pt = cp.coord_status === 'verified' ? pointOf(cp.lat, cp.lng) : null;
    attractions.push({
      id: cp.place_id,
      ...routingMetadata(cp),
      name: cp.name,
      area: cp.address || parent.area,
      destinationId: parent.destinationId,
      destinationName: parent.name,
      officialName: parent.officialName,
      formerProvince: cp.former_province || null,
      formerProvinceCode: cp.former_province_code || resolvePlaceFormerCode(cp),
      formerAreaNote: formatFormerAreaNote(cp.former_province, parent.officialName || parent.name),
      entityType: cp.entity_type || 'attraction',
      parentPlaceId: cp.parent_place_id || null,
      aliases: cp.aliases || [],
      tourismTypes: normalizeTourismTypesList(cp.tourism_types_json),
      kind: 'attraction',
      url: cp.tourism_url || parent.url,
      timezone: TIMEZONE,
      latitude: parent.latitude,
      longitude: parent.longitude,
      ...pt,
      approximate: !pt,
      coordinateLabel: pt ? cp.name : parent.coordinateLabel,
      coordinateSource: pt ? { name: cp.source_name || 'Danh mục Travel Trip', url: cp.coord_source?.startsWith('https://') ? cp.coord_source : cp.source_url || undefined } : parent.coordinateSource,
      reason: cp.description || `Điểm tham quan tại ${parent.name}.`,
      image: cp.image_url || null
    });
  }

  for (const landmark of additionalLandmarks) {
    const parent = destinations.find(place => place.name === landmark.parent);
    if (!parent || attractions.some(place => place.destinationId === parent.destinationId && normalize(place.name) === normalize(landmark.name))) continue;
    const { parent: parentName, ...details } = landmark;
    attractions.push({ ...details, destinationId: parent.destinationId, destinationName: parentName, kind: 'attraction', timezone: TIMEZONE });
  }

  const cities = cityReferences.flatMap(city => {
    const parent = destinations.find(place => place.name === city.parent);
    if (!parent) return [];
    return [{
      ...parent,
      id: `city:${normalize(city.name).replace(/ /g, '-')}`,
      name: city.name,
      formerProvince: city.formerProvince || null,
      formerAreaNote: formatFormerAreaNote(city.formerProvince, parent.officialName || parent.name),
      area: parent.name,
      kind: 'city',
      latitude: city.latitude,
      longitude: city.longitude,
      approximate: false,
      coordinateLabel: city.name,
      coordinateSource: { name: 'Dữ liệu địa danh', url: city.source }
    }];
  });

  // Expose former merged-into provinces (e.g. Hải Dương, Hà Giang, Quảng Nam, Bình Định, Bình Phước, Long An...)
  // as first-class resolvable references preserving their link to the current 2025 province!
  const formerRefs = [];
  for (const unit of ADMIN_UNITS_34) {
    const parent = destinations.find(d => d.destinationId === unit.destinationId);
    if (!parent) continue;
    for (const former of unit.formerUnits) {
      if (former.status !== 'merged_into') continue;
      formerRefs.push({
        ...parent,
        id: `former:${former.oldCode}`,
        name: former.name,
        officialName: unit.officialName,
        formerProvince: former.name,
        formerProvinceCode: former.oldCode,
        formerAreaNote: formatFormerAreaNote(former.name, unit.officialName),
        area: `${former.name} trước đây · nay thuộc ${unit.officialName}`,
        kind: 'former_province',
        approximate: true,
        coordinateLabel: `Khu vực ${former.name} trước đây (${unit.officialName})`,
        reason: `Khu vực ${former.name} trước đây, nay thuộc ${unit.officialName} theo Nghị quyết 202/2025/QH15.`
      });
    }
  }

  return { destinations, attractions, formerRefs, places: [...destinations, ...formerRefs, ...cities, ...attractions] };
}

const includesPhrase = (text, name) => ` ${text} `.includes(` ${name} `);
const missing = { status: 'not_found' };

function asResult(choices) {
  if (choices.length === 1) return { status: 'resolved', place: choices[0] };
  return choices.length ? { status: 'ambiguous', choices: choices.slice(0, 8) } : missing;
}

async function resolveLocation(query, { placeId, contextPlace, exact = false, db } = {}) {
  const { places } = await catalog(db);
  const text = normalize(query).replace(/^(?:tinh |thanh pho |tp )/, '');
  const context = contextPlace?.id && (places.find(place => place.id === contextPlace.id) || contextPlace);
  if (placeId) return asResult(places.filter(place => place.id === placeId ||
    (place.legacyId === placeId && normalize(query) === normalize(place.name))));
  if (!text) return context ? asResult([context]) : missing;

  const matches = places.flatMap(place => {
    const matchedName = aliasesFor(place).filter(alias => includesPhrase(text, alias))
      .sort((a, b) => b.length - a.length)[0];
    if (!matchedName) return [];
    const realName = matchedName === normalize(place.name);
    const area = normalize(place.destinationName);
    const former = normalize(place.formerProvince);
    const scoped = (area !== matchedName && includesPhrase(text, area)) ||
      (Boolean(former) && former !== matchedName && includesPhrase(text, former));
    if (exact && text !== matchedName && text !== `${matchedName} viet nam` && !scoped) return [];
    const travelTarget = [`di ${matchedName}`, `den ${matchedName}`, `toi ${matchedName}`].some(phrase => includesPhrase(text, phrase));
    // Slight tie-breaker when destination / former_province matches exact province query
    const kindBonus = (exact && (place.kind === 'destination' || place.kind === 'former_province') && realName) ? 2 : 0;
    return [{ place, score: matchedName.length * 4 + Number(realName) + Number(scoped) * 3 + Number(travelTarget) * 80 + kindBonus }];
  });
  if (!matches.length) {
    return context && /\b(o do|noi do|cho do|tai do|dia diem nay|noi nay|o day|tai day|there)\b/.test(text)
      ? asResult([context]) : missing;
  }
  const topScore = Math.max(...matches.map(match => match.score));
  const choices = matches.filter(match => match.score === topScore).map(match => match.place);
  if (choices.length > 1 && context) {
    const sameArea = choices.filter(place => place.destinationId === context.destinationId);
    if (sameArea.length === 1) return asResult(sameArea);
  }
  return asResult(choices);
}

const geocodingCache = new Map();
const geocodingPending = new Map();

async function geoRequest(resource, params) {
  const url = new URL(`https://geocoding-api.open-meteo.com/v1/${resource}`);
  url.search = new URLSearchParams(params);
  const key = url.toString();
  const cached = geocodingCache.get(key);
  if (cached && cached.until > Date.now()) return cached.payload;
  if (!geocodingPending.has(key)) {
    geocodingPending.set(key, (async () => {
      const response = await fetch(url, { signal: AbortSignal.timeout(2800) });
      if (!response.ok) return null;
      const payload = await response.json();
      geocodingCache.set(key, { payload, until: Date.now() + 24 * 60 * 60_000 });
      if (geocodingCache.size > 250) geocodingCache.delete(geocodingCache.keys().next().value);
      return payload;
    })().catch(() => null).finally(() => geocodingPending.delete(key)));
  }
  return geocodingPending.get(key);
}

async function geoPlace(match) {
  const coords = pointOf(match?.latitude, match?.longitude);
  if (!coords || match.country_code !== 'VN' || !Number.isSafeInteger(match.id)) return null;
  const parents = (await catalog()).destinations;
  const parent = parents.find(place => normalize(match.admin1).includes(normalize(place.name)));
  const area = [...new Set([match.admin2, match.admin1, match.country].filter(part => part && part !== match.name))].join(', ');
  const source = { name: 'GeoNames', url: `https://www.geonames.org/${match.id}/` };
  return {
    ...coords, id: `geo:${match.id}`, name: match.name, area, kind: 'locality', timezone: TIMEZONE,
    destinationId: parent?.destinationId ?? null, destinationName: parent?.name ?? null,
    approximate: false, coordinateLabel: match.name, coordinateSource: source, url: parent?.url || source.url
  };
}

async function geoSearch(text) {
  const payload = await geoRequest('search', { name: text, count: 12, language: 'vi', countryCode: 'VN' });
  return Array.isArray(payload?.results) ? payload.results : [];
}

async function lookupLocation(query, options = {}) {
  const placeId = String(options.placeId || '');
  if (/^geo:\d{1,12}$/.test(placeId)) {
    const match = await geoRequest('get', { id: placeId.slice(4), language: 'vi' });
    const place = match && await geoPlace(match);
    return place ? asResult([place]) : missing;
  }
  const [name, qualifier] = String(query ?? '').trim().split(/,\s*/, 2);
  const local = await resolveLocation(query, { ...options, exact: options.exact ?? true });
  if (local.status !== 'not_found' || placeId || name.length < 2 || name.length > 80) return local;
  const normalized = normalize(name).replace(/^(?:tinh |thanh pho |tp )/, '');
  const hits = await geoSearch(name);
  const choices = (await Promise.all(hits.filter(hit => normalize(hit.name) === normalized)
    .map(geoPlace))).filter(Boolean)
    .filter(place => !qualifier || includesPhrase(normalize(place.area), normalize(qualifier)));
  if (choices.length) return asResult(choices);
  // Trình tra cứu có thể đề nghị các tên đang được nhập dở, nhưng không tự chọn tên khác.
  if (!options.suggest) return missing;
  const prefix = (await catalog(options.db)).places.filter(place => aliasesFor(place).some(alias => alias.startsWith(normalized)));
  return prefix.length ? { status: 'suggestions', choices: prefix.slice(0, 8) } : missing;
}

async function resolveForecastPoint(place) {
  if (place.kind !== 'attraction' || !place.approximate) return place;
  const matches = await geoSearch(place.name);
  const name = normalize(place.name);
  const areas = [normalize(place.destinationName), normalize(place.area)].filter(Boolean);
  const hits = matches.filter(hit => normalize(hit.name) === name && !/^ADM|^PPL/.test(hit.feature_code || '') &&
    [hit.admin1, hit.admin2].some(admin => admin && areas.some(area => includesPhrase(area, normalize(admin).replace(/^(?:tinh |thanh pho )/, '')))));
  if (hits.length !== 1) return place;
  const precise = await geoPlace(hits[0]);
  return precise ? {
    ...place, latitude: precise.latitude, longitude: precise.longitude, approximate: false,
    coordinateLabel: place.name, coordinateSource: precise.coordinateSource
  } : place;
}

const getForecast = createForecastService({ resolvePoint: resolveForecastPoint });

async function readSignals(db) {
  const stats = await db.all(`
    WITH interactions AS (
      SELECT destination_id, user_id, created_at FROM reviews WHERE is_approved = 1 AND destination_id IS NOT NULL
      UNION ALL
      SELECT destination_id, user_id, created_at FROM user_favorites
    )
    SELECT destination_id, COUNT(DISTINCT user_id) AS visitors,
      COUNT(DISTINCT CASE WHEN created_at >= datetime('now','localtime','start of day',
        '-' || ((strftime('%w','now','localtime') + 6) % 7) || ' days')
        AND created_at <= datetime('now','localtime') THEN user_id END) AS weekly
    FROM interactions GROUP BY destination_id
  `);
  const ratings = await db.all('SELECT destination_id, AVG(rating) AS score FROM reviews WHERE is_approved = 1 GROUP BY destination_id');
  return {
    stats: new Map(stats.map(stat => [stat.destination_id, stat])),
    ratings: new Map(ratings.map(rating => [rating.destination_id, rating.score]))
  };
}

async function getRecommendations({ place, interests = [], limit = 6, formerCodes = null, scopeMode = null, discovery, db = getDb() } = {}) {
  const { attractions, destinations } = await catalog(db);
  const tags = await db.all(`
    SELECT dt.destination_id, t.code, t.name FROM destination_tourism_types dt
    JOIN tourism_types t ON t.code = dt.tourism_type_code ORDER BY dt.priority, t.id
  `);
  const { stats, ratings } = await readSignals(db);
  const max = Math.min(36, Math.max(1, Number(limit) || 6));
  const knownInterests = normalize(Array.isArray(interests) ? interests.join(' ') : interests);
  const rules = interestRules.filter(rule => rule.query.test(knownInterests));
  const selectedTypeCodes = resolveTourismCodesFromSelections(Array.isArray(interests) ? interests : [interests]);

  if (place || rules.length || selectedTypeCodes.length || discovery) {
    const specific = ['city', 'locality'].includes(place?.kind);
    const unit = place?.destinationId ? getUnitByDestinationId(place.destinationId) : null;
    const explicitCodes = unit ? parseFormerCodes(formerCodes, unit) : [];
    const inferredFormerCodes = (String(scopeMode || '').toLowerCase() === 'all')
      ? []
      : explicitCodes.length
        ? explicitCodes
        : (place?.kind === 'former_province' && place.formerProvinceCode ? [place.formerProvinceCode] : []);
    const isHardSubset = Boolean(unit?.merged && inferredFormerCodes.length > 0 && inferredFormerCodes.length < unit.formerUnits.length);
    const isFormerScope = isHardSubset || (place?.kind === 'former_province' && Boolean(place.formerProvince));
    const targetFormerNorm = place?.formerProvince ? stripAdminPrefix(place.formerProvince) : '';
    const areaName = normalize(place?.name);

    const localAttractions = (place ? attractions.filter(attraction => attraction.destinationId === place.destinationId &&
      (!specific || includesPhrase(normalize(`${attraction.name} ${attraction.area} ${attraction.reason}`), areaName))) : attractions)
      .filter(attraction => {
        if (!isHardSubset) return true;
        const code = attraction.formerProvinceCode || resolvePlaceFormerCode(attraction);
        // Never auto-assign unknown formerProvinceCode into a hard subset!
        return Boolean(code && inferredFormerCodes.includes(code));
      });

    const shownRegions = new Set();
    const shownNames = new Set();
    const placeKey = p => p.destinationId + ':' + normalize(p.name).replace(/^(?:khu du lich|diem du lich|khu danh thang|bai bien|bien) /,'');
    if (discovery) {
      for (const p of attractions) {
        if (discovery.seenPlaces.has(p.id)) {
          shownRegions.add(p.destinationId);
          shownNames.add(placeKey(p));
        }
      }
    }
    const seaside = discovery && rules.some(rule=>rule.types.includes('SEA') && rule.query.test('bien'));
    const eligibleAttractions = discovery ? localAttractions.filter(p => {
      if (discovery.excludedRegions.has(p.destinationId) || shownNames.has(placeKey(p))) return false;
      if (!seaside) return true;
      // Vietnamese uses “biển” for freshwater lakes, clouds and borders as well.
      const description = normalize([p.name, p.reason].join(' '))
        .replace(/\bbien (?:ho|may|gioi|hieu|bao|doi|phap)\b/g,'');
      return /\b(?:bien|bai tam|ven bo bien|bo cat|hai dao|ban dao|lan ngam san ho|beach)\b/.test(description);
    }) : localAttractions;
    // Break nationwide ties by province instead of always promoting the smallest database ID.
    const regionOrder = new Map();
    if (discovery && !place) {
      const day = Math.floor(Date.now() / 86400000);
      destinations.forEach((d,index)=>regionOrder.set(d.destinationId, (index + day) % destinations.length));
    }
    const ranked = eligibleAttractions.map(attraction => {
      const name = normalize(attraction.name);
      const details = normalize(`${attraction.area} ${attraction.reason} ${attraction.formerProvince || ''}`);
      const attTypes = Array.isArray(attraction.tourismTypes) ? attraction.tourismTypes : [];
      const typeBonus = selectedTypeCodes.reduce((sum, code) => sum + (attTypes.includes(code) ? 12 : 0), 0);
      const fit = typeBonus + rules.reduce((score, rule) => score + (rule.match.test(name) ? 6 : rule.match.test(details) ? 2 : 0), 0);
      const formerBonus = isFormerScope && (
        (inferredFormerCodes.length && inferredFormerCodes.includes(attraction.formerProvinceCode)) ||
        (targetFormerNorm && stripAdminPrefix(attraction.formerProvince) === targetFormerNorm)
      ) ? 100 : 0;
      return { attraction, fit, formerBonus, name };
    }).sort((a, b) =>
      b.formerBonus - a.formerBonus ||
      b.fit - a.fit ||
      Number(shownRegions.has(a.attraction.destinationId)) - Number(shownRegions.has(b.attraction.destinationId)) ||
      Number(a.attraction.approximate) - Number(b.attraction.approximate) ||
      (regionOrder.get(a.attraction.destinationId) || 0) - (regionOrder.get(b.attraction.destinationId) || 0)
    );

    const matches = ranked.filter(item => item.fit > 0);
    let candidates = !(rules.length || selectedTypeCodes.length) ? ranked : matches;

    const seen = new Set();
    const regions = new Set();
    const places = candidates.flatMap(({ attraction, name }) => {
      const key = discovery ? placeKey(attraction) : name;
      if (seen.has(key)) return [];
      if (discovery && !place && regions.has(attraction.destinationId)) return [];
      seen.add(key);
      regions.add(attraction.destinationId);
      return [attraction];
    }).slice(0, max);
    if (places.length || place || discovery) {
      const subsetNames = isHardSubset
        ? inferredFormerCodes.map(c => unit.formerUnits.find(f => f.oldCode === c)?.name).filter(Boolean).join(', ')
        : place?.formerProvince;
      return {
        heading: isFormerScope && subsetNames ? `Gợi ý tại khu vực ${subsetNames} trước đây (nay thuộc ${place.officialName || place.destinationName})` : 'Gợi ý phù hợp',
        places
      };
    }
  }

  const entries = destinations.map(destination => {
    const types = tags.filter(tag => tag.destination_id === destination.destinationId);
    const fit = rules.reduce((sum, rule) => sum + (types.some(type => rule.types.includes(type.code)) ? 3 : 0) +
      (rule.match.test(normalize(`${destination.category} ${destination.reason}`)) ? 1 : 0), 0);
    const { weekly = 0, visitors = 0 } = stats.get(destination.destinationId) || {};
    return { destination, fit, weekly, visitors, rating: ratings.get(destination.destinationId) || 0, types };
  });
  const eligible = rules.length ? entries.filter(item => item.fit > 0) : entries;
  const trending = !knownInterests && eligible.filter(item => item.weekly >= 3);
  const showTrending = trending && trending.length >= 2;
  const ranked = showTrending
    ? trending.sort((a, b) => b.weekly - a.weekly || b.rating - a.rating)
    : eligible.sort((a, b) => b.fit - a.fit || b.visitors - a.visitors || b.rating - a.rating);

  // Khi tín hiệu tương tác còn ít, ưu tiên cho thấy nhiều loại hình du lịch.
  if (!showTrending && !rules.length) {
    const firstByType = new Set();
    const varied = ranked.filter(entry => {
      const type = entry.types[0]?.code || entry.destination.category;
      if (firstByType.has(type)) return false;
      firstByType.add(type);
      return true;
    });
    ranked.splice(0, ranked.length, ...varied, ...ranked.filter(entry => !varied.includes(entry)));
  }

  return {
    heading: showTrending ? 'Đang hot tuần này' : 'Gợi ý phù hợp',
    places: ranked.slice(0, max).map(({ destination, types, weekly }) => ({
      ...destination, types: types.map(type => type.name), ...(showTrending ? { weeklyInteractions: weekly } : {})
    }))
  };
}

module.exports = { catalog, buildCatalog, resolveLocation, lookupLocation, parseForecastDates, getForecast, getRecommendations };
