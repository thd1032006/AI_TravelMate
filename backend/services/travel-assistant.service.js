'use strict';

const {
  geminiProvider,
  resolveChatModel,
  resolvePlannerEditModel,
  resolvePlannerEditFallbackModels,
  TravelAiError,
  invalidModelOutput,
} = require('./gemini.service');
const { discoveryTurn } = require('./discovery.service');
const { approvedSql } = require('./moderation-columns');
const { lookupHybridRestaurants } = require('./culinary.service');
const {
  buildFloatingAssistantSystemPrompt,
  buildPlannerChatSystemPrompt,
  classifyChatIntent
} = require('./ai-prompts');
const {
  SYSTEM, MAX_DAYS, cleanedText, toList, normalizedText, shiftDate, validDate, objectSchema, amountFromText,
  createItineraryService, forecastEvidence, compactPlaces,
} = require('./itinerary.service');

const presets = ['reply', 'advice', 'compare', 'cost', 'recommend', 'transport', 'forecast', 'generate', 'revise'];
const ASSISTANT_PRESETS = ['reply', 'advice', 'compare', 'cost', 'recommend', 'transport', 'forecast'];

const FLOATING_ASSISTANT_SYSTEM = buildFloatingAssistantSystemPrompt();
const PLANNER_CHAT_SYSTEM = buildPlannerChatSystemPrompt();

function buildWebGuideFallback(text) {
  const asksEditSaved = /\b(?:sua|chinh|cap nhat|xoa|bo|doi)\b/.test(text) && /\b(?:ngay|chuyen di|da luu|hoat dong|lich)\b/.test(text);
  if (asksEditSaved) {
    return 'Để sửa một ngày trong chuyến đi đã lưu trên Travel Trip, bạn làm theo các bước sau:\n' +
      '1. Trên thanh menu, vào mục “Chuyến đi” (/my-trips.html).\n' +
      '2. Tìm chuyến đi cần chỉnh và bấm “Tiếp tục chỉnh sửa” (hoặc “Xem & Chỉnh sửa”).\n' +
      '3. Trên thanh chọn ngày, chọn đúng “Ngày 1”, “Ngày 2”,… cần sửa (hoặc mở tab “Tất cả”).\n' +
      '4. Bạn có thể chỉnh tay bằng nút “+ Thêm hoạt động”, “Chỉnh nhanh” hoặc “Xóa” trên từng thẻ; hoặc nhập yêu cầu vào khung “AI Lập lịch trình · Hỏi đáp & chỉnh sửa chuyến đi” bên dưới rồi bấm “Áp dụng”.\n' +
      '5. Cuối cùng bấm “Lưu” (hoặc “Hoàn tất”) để lưu thay đổi.';
  }
  const asksCreate = /\b(?:tao|lap|len|bat dau)\b/.test(text) && /\b(?:lich|ke hoach|chuyen di)\b/.test(text);
  if (asksCreate) {
    return 'Để tạo lịch trình mới trên Travel Trip, bạn làm theo các bước sau:\n' +
      '1. Trên thanh menu, chọn “Lập kế hoạch” (/planner.html) — hoặc vào “Chuyến đi” rồi bấm “+ Tạo chuyến đi mới”.\n' +
      '2. Nhập “Nơi xuất phát”, “Điểm đến” (chọn trong 34 tỉnh thành; có thể bấm “+ Thêm điểm đến trên hành trình”) và chọn “Ngày đi” – “Ngày về” (hoặc tích “Chưa xác định ngày đi” rồi nhập “Số ngày”).\n' +
      '3. (Tùy chọn) Mở mục “Tùy chọn chuyến đi” để chọn phong cách, sở thích, mức ngân sách, số người và điểm muốn ghé.\n' +
      '4. Bấm “Nhờ AI gợi ý” để AI tạo lịch tự động (hoặc “Tự tạo lịch trình” để tự xếp thủ công).\n' +
      '5. Xem lại các ngày đề xuất rồi bấm “Dùng lịch trình này” và bấm “Lưu” (hoặc “Hoàn tất”) để lưu chuyến đi.';
  }
  return 'Trên Travel Trip bạn có thể dùng các mục chính trên thanh điều hướng: “Khám phá” (/explore.html) để xem điểm đến, “Bản đồ của tôi” (/my-travel-map.html) để đánh dấu nơi đã đi, “Lập kế hoạch” (/planner.html) để tạo và chỉnh lịch với AI Lập lịch trình, “Chuyến đi” (/my-trips.html) để mở lại chuyến đã lưu và “Cộng đồng” (/community.html) để xem chia sẻ. Bạn muốn hướng dẫn chi tiết thao tác nào?';
}

function summarizeLiveItinerary(draft) {
  if (!Array.isArray(draft?.days) || !draft.days.length) return null;
  const destinations = Array.isArray(draft.destinations)
    ? draft.destinations.map(d => (typeof d === 'object' ? d?.name : d)).filter(Boolean)
    : (draft.destination ? [draft.destination] : []);
  return {
    title: cleanedText(draft.title, 160) || null,
    destination: cleanedText(draft.destination, 160) || destinations[0] || null,
    destinations,
    startingLocation: cleanedText(draft.startingLocation, 160) || null,
    startDate: draft.startDate || null,
    endDate: draft.endDate || null,
    duration: draft.days.length,
    participants: Number.isInteger(Number(draft.participants)) ? Number(draft.participants) : null,
    totalBudget: draft.totalBudget ?? draft.budget ?? null,
    estimatedTotal: draft.estimatedTotal ?? draft.total_cost_vnd ?? null,
    travelStyle: cleanedText(draft.travelStyle, 120) || null,
    interests: Array.isArray(draft.interests) ? draft.interests.slice(0, 12) : [],
    days: draft.days.map((d, idx) => ({
      day: Number(d?.day) || idx + 1,
      date: d?.date || null,
      title: cleanedText(d?.title, 160) || `Ngày ${idx + 1}`,
      destinations: Array.isArray(d?.destinations) && d.destinations.length ? d.destinations : destinations.slice(0, 1),
      activityCount: Array.isArray(d?.activities) ? d.activities.length : 0,
      activities: (Array.isArray(d?.activities) ? d.activities : []).map((a, aIdx) => ({
        index: aIdx,
        time: cleanedText(a?.time || a?.start_time, 40),
        period: a?.period || null,
        place: cleanedText(a?.place || a?.title, 160),
        type: a?.type || null,
        estimatedCost: a?.estimatedCost ?? a?.estimated_cost_vnd ?? null,
        notes: cleanedText(a?.notes || a?.description, 180) || null,
      })),
    })),
  };
}

function buildPlannerAnalysisFallback(draft, text) {
  const days = Array.isArray(draft?.days) ? draft.days : [];
  if (!days.length) return 'Hiện chưa có lịch trình nào được mở để phân tích.';
  const dayNumMatch = /\bngay\s+(?:thu\s+)?(\d+|mot|hai|ba|tu|bon|nam)\b/.exec(text);
  const wordMap = { mot: 1, hai: 2, ba: 3, tu: 4, bon: 4, nam: 5 };
  const targetNum = dayNumMatch ? (wordMap[dayNumMatch[1]] || Number(dayNumMatch[1])) : null;
  const targetDay = targetNum && days[targetNum - 1] ? days[targetNum - 1] : null;
  if (targetDay) {
    const acts = Array.isArray(targetDay.activities) ? targetDay.activities : [];
    const names = acts.map(a => `${a.time ? `${a.time} ` : ''}${a.place || a.title}`).filter(Boolean);
    const densityNote = acts.length >= 6
      ? `Ngày ${targetNum} đang có ${acts.length} hoạt động, nhịp đi khá dày`
      : acts.length >= 4
        ? `Ngày ${targetNum} có ${acts.length} hoạt động, mật độ vừa phải`
        : `Ngày ${targetNum} có ${acts.length} hoạt động, nhịp độ khá thoáng`;
    return `${densityNote}: ${names.join(' → ')}. Nếu muốn nhẹ hơn, bạn có thể nhắn “Bỏ điểm cuối ngày ${targetNum}” hoặc “Bỏ điểm cuối ngày ${targetNum} và dành buổi chiều nghỉ ngơi” ngay tại đây.`;
  }
  const summary = days.map((d, idx) => `Ngày ${d.day || idx + 1} (${(d.activities || []).length} hoạt động)`).join(', ');
  return `Lịch trình hiện tại tại ${draft.destination || 'điểm đến'} gồm ${days.length} ngày: ${summary}. Bạn muốn đánh giá cụ thể ngày nào hay muốn chỉnh sửa hoạt động nào?`;
}
const string = { type: 'string' };
const integer = { type: 'integer' };
const stringList = { type: 'array', items: string };
const preferencesSchema = objectSchema({
  startingLocation: string, endingLocation: string, returnToOrigin: { type: 'boolean' }, destinations: stringList,
  startDate: string, endDate: string, duration: integer, participants: integer,
  budget: integer, budgetUnit: { ...string, enum: ['total', 'per_person'] }, travelStyle: string, travelPace: string,
  interests: stringList, mustVisit: stringList, avoid: stringList, notes: string, transport: string,
}, []);
const turnSchema = objectSchema({
  reply: string,
  intent: { ...string, enum: presets },
  placeName: string,
  preferences: preferencesSchema,
  revision: objectSchema({
    day: integer,
    period: { ...string, enum: ['all', 'morning', 'afternoon', 'evening'] },
    activityIndex: integer,
    operation: { ...string, enum: ['activity', 'budget', 'indoor'] },
  }, []),
}, ['reply', 'intent']);

function historyOf(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(-12).flatMap(turn => {
    if (!['assistant', 'user'].includes(turn?.role)) return [];
    const content = cleanedText(turn.content, 2000);
    const cards = turn.role === 'assistant' && Array.isArray(turn.cards) ? turn.cards.filter(id=>typeof id==='string').slice(0,6) : [];
    return content ? [{ role: turn.role, content, ...(cards.length ? {cards} : {}) }] : [];
  });
}

function preferencesOf(value = {}) {
  const result = {};
  if (!value || typeof value !== 'object') return result;
  for (const key of ['startingLocation', 'endingLocation', 'travelStyle', 'travelPace', 'notes', 'transport']) {
    if (cleanedText(value[key])) result[key] = cleanedText(value[key], key === 'notes' ? 1200 : 160);
  }
  for (const key of ['interests', 'mustVisit', 'avoid']) {
    if (value[key] != null) result[key] = toList(value[key]);
  }
  if (typeof value.returnToOrigin === 'boolean') result.returnToOrigin = value.returnToOrigin;
  if (Array.isArray(value.destinations)) {
    const destinations = toList(value.destinations.map(entry => typeof entry === 'object' ? entry?.name : entry), MAX_DAYS);
    if (destinations.length) result.destinations = destinations;
  }
  for (const key of ['startDate', 'endDate']) {
    if (validDate(value[key])) result[key] = value[key];
  }
  if (Number.isInteger(value.duration) && value.duration >= 1 && value.duration <= MAX_DAYS) result.duration = value.duration;
  if (Number.isInteger(value.participants) && value.participants >= 1 && value.participants <= 100) result.participants = value.participants;
  if (Number.isSafeInteger(value.budget) && value.budget >= 0 && value.budget <= 1000000000000) result.budget = value.budget;
  if (['total', 'per_person'].includes(value.budgetUnit)) result.budgetUnit = value.budgetUnit;
  return result;
}

function normalizeColloquial(value) {
  return normalizedText(value)
    .replace(/\b(?:ny|ng\s*yeu|ngy)\b/g, 'nguoi yeu')
    .replace(/\bbg\b/g, 'ban gai')
    .replace(/\bbt\b/g, 'ban trai')
    .replace(/\bvc\b/g, 'vo chong')
    .replace(/\b(?:ko|khong|k|hok|hem)\b/g, 'khong')
    .replace(/\bdc\b/g, 'duoc')
    .replace(/\bntn\b/g, 'nhu the nao')
    .replace(/\bvs\b/g, 'voi');
}

const FLOATING_SPOT_PROFILES = [
  {
    name: 'Hà Nội',
    aliases: ['ha noi', 'hanoi', 'thu do'],
    couple: true, relax: true, family: true, culture: true,
    vibe: 'nhịp phố cổ rất có hồn, sáng dạo quanh Hồ Hoàn Kiếm, ghé Văn Miếu – Quốc Tử Giám hay Hoàng thành Thăng Long rồi chiều tối hóng gió Hồ Tây, thưởng thức cà phê trứng và ẩm thực phố cổ',
    stayTip: 'ở khu quận Hoàn Kiếm (quanh phố cổ hoặc gần Nhà Thờ Lớn) để tiện đi bộ ra hồ Gươm, phố ẩm thực và các điểm di tích chính',
    relaxNote: 'hợp kiểu dạo phố thong thả, khám phá văn hóa – lịch sử ngàn năm kết hợp ăn ngon, ngồi cà phê vỉa hè'
  },
  {
    name: 'Đà Nẵng',
    aliases: ['tp da nang', 'thanh pho da nang'],
    couple: true, relax: true, family: true, beach: true,
    vibe: 'biển Mỹ Khê sạch đẹp, đường lên bán đảo Sơn Trà thoáng đãng, tối dạo bờ sông Hàn ngắm Cầu Rồng và ăn hải sản tươi rất tiện',
    stayTip: 'ở khu ven biển Mỹ Khê nếu thích sáng tắm biển, hoặc khu Hải Châu dọc sông Hàn để tối đi ăn uống, dạo phố trung tâm',
    relaxNote: 'hạ tầng gọn gàng, vừa có biển nghỉ dưỡng vừa tiện kết hợp đi Ngũ Hành Sơn, Bà Nà Hills hay Hội An'
  },
  {
    name: 'TP. Hồ Chí Minh',
    aliases: ['ho chi minh', 'tp ho chi minh', 'tphcm', 'sai gon', 'saigon'],
    couple: true, relax: false, family: true, culture: true,
    vibe: 'nhịp sống sôi động cả ngày lẫn đêm, ban ngày ghé Dinh Độc Lập, Nhà thờ Đức Bà, Bưu điện Trung tâm rồi tối dạo bến Bạch Đằng, phố đi bộ Nguyễn Huệ và khám phá thiên đường ẩm thực',
    stayTip: 'ở khu Quận 1 hoặc Quận 3 để dễ dàng đi bộ hoặc bắt taxi ngắn tới hầu hết các điểm biểu tượng và khu ăn uống',
    relaxNote: 'sôi nổi, hiện đại, cực hợp đi ăn uống, cà phê, bảo tàng và vui chơi buổi tối'
  },
  {
    name: 'Đà Lạt',
    aliases: ['da lat', 'dalat', 'lam dong'],
    couple: true, relax: true, family: true, nature: true,
    vibe: 'trời se lạnh, sáng ngồi cà phê ngắm đồi thông rồi chiều dạo quanh hồ Xuân Hương khá nhẹ nhàng',
    stayTip: 'chọn chỗ ở gần trung tâm hoặc khu đường Trần Phú, Hồ Tùng Mậu nếu tối muốn đi ăn và đi bộ cho tiện',
    relaxNote: 'hợp kiểu nghỉ nhẹ nhàng trên cao nguyên, không khí mát mẻ quanh năm, sáng cà phê chiều dạo hồ mà không cần di chuyển quá xa'
  },
  {
    name: 'Phú Quốc',
    aliases: ['phu quoc', 'an giang', 'kien giang'],
    couple: true, relax: true, family: true, beach: true,
    vibe: 'biển êm, hoàng hôn đẹp và nhiều resort ven biển yên tĩnh để nằm nghỉ đúng nghĩa',
    stayTip: 'ở khu Bãi Trường hoặc Bãi Ông Lang nếu muốn yên tĩnh, tối chạy vào Dương Đông ăn hải sản',
    relaxNote: 'nhỉnh hơn hẳn nếu ưu tiên nghỉ dưỡng trọn vẹn ở resort biển, tắm nắng, nghe sóng và hầu như không phải chạy lịch'
  },
  {
    name: 'Hội An',
    aliases: ['hoi an', 'da nang', 'quang nam'],
    couple: true, relax: true, family: true, culture: true,
    vibe: 'phố cổ buổi tối lên đèn rất lãng mạn, ban ngày đạp xe ra biển An Bàng hoặc đồng lúa Cẩm Thanh cực thư thái',
    stayTip: 'chọn homestay gần phố cổ hoặc ven sông Thu Bồn để tối đi bộ ngắm đèn lồng rồi về nghỉ cho thoải mái',
    relaxNote: 'vừa có nhịp sống chậm ở khu phố cổ và biển An Bàng, vừa tiện kết hợp ăn ngon và ghé Đà Nẵng nếu thích'
  },
  {
    name: 'Sa Pa',
    aliases: ['sa pa', 'sapa', 'lao cai'],
    couple: true, relax: false, family: false, nature: true,
    vibe: 'khí hậu mát lạnh, mây núi hùng vĩ, ngồi cà phê ngắm thung lũng Mường Hoa hoặc bản Tả Van rất tình',
    stayTip: 'ở khu Tả Van nếu muốn yên tĩnh gần ruộng bậc thang, hoặc trung tâm thị xã để tiện ăn lẩu cá hồi buổi tối',
    relaxNote: 'đẹp và mát nhưng địa hình đồi dốc nên sẽ hơi thiên về ngắm cảnh, di chuyển nhiều hơn là nghỉ dưỡng thuần'
  },
  {
    name: 'Ninh Bình',
    aliases: ['ninh binh', 'trang an', 'tam coc'],
    couple: true, relax: true, family: true, nature: true,
    vibe: 'núi đá vôi và sông nước yên bình, ngồi thuyền Tràng An rồi ở homestay nhìn ra đồng lúa Tam Cốc rất dễ chịu',
    stayTip: 'chọn bungalow khu Tam Cốc hoặc gần Tràng An để sáng dậy ngắm núi mây, không khí tách hẳn ồn ào thành phố',
    relaxNote: 'yên tĩnh, gần thiên nhiên và đi lại nhẹ nhàng nếu đi ngắn ngày từ phía Bắc'
  },
  {
    name: 'Nha Trang',
    aliases: ['nha trang', 'khanh hoa'],
    couple: true, relax: true, family: true, beach: true,
    vibe: 'biển xanh nắng đẹp, nhiều resort ven vịnh lẫn quán hải sản tươi ngon ngay trong phố',
    stayTip: 'ở trục đường Trần Phú cho tiện ăn uống dạo biển, hoặc khu Bãi Dài nếu muốn không gian nghỉ dưỡng riêng tư',
    relaxNote: 'dễ kết hợp nghỉ resort biển với ăn uống, dịch vụ đầy đủ và thuận tiện di chuyển'
  },
  {
    name: 'Quy Nhơn',
    aliases: ['quy nhon', 'gia lai', 'binh dinh'],
    couple: true, relax: true, family: true, beach: true,
    vibe: 'biển còn khá thoáng, đồ ăn địa phương ngon mà giá dễ chịu, chiều ngắm hoàng hôn ở Eo Gió hay Kỳ Co rất đã',
    stayTip: 'chọn khách sạn dọc đường Xuân Diệu để sáng đi bộ ra biển, tối tạt vào các quán bánh xèo tôm nhảy, hải sản',
    relaxNote: 'yên bình, ít đông đúc hơn các thành phố biển lớn nên đi nghỉ khá thoải mái'
  },
  {
    name: 'Huế',
    aliases: ['hue', 'co do hue'],
    couple: true, relax: true, family: true, culture: true,
    vibe: 'nhịp sống chậm, nhiều di tích cổ, chiều dạo bờ sông Hương rồi ăn bún bò, bánh bèo, chè hẻm rất hợp gu nhẹ nhàng',
    stayTip: 'chọn khách sạn khu bờ Nam sông Hương để tối đi bộ phố đi bộ và quán ăn địa phương gần tay',
    relaxNote: 'chậm rãi, sâu lắng, hợp đi dạo thưởng thức ẩm thực và không gian di sản yên tĩnh'
  },
  {
    name: 'Mộc Châu',
    aliases: ['moc chau', 'son la'],
    couple: true, relax: true, family: true, nature: true,
    vibe: 'đồi chè xanh mướt, khí hậu mát mẻ và nhiều homestay gỗ nằm giữa thung lũng rất yên bình',
    stayTip: 'ở khu vực nông trường hoặc thung lũng mận Nà Ka để sáng sớm đón sương và không khí trong lành',
    relaxNote: 'mát mẻ, tách biệt và nhẹ nhàng cho chuyến trốn phố ngắn ngày'
  }
];

function extractDiscussedDestinations(rawText, catalogDestinations = []) {
  const norm = ` ${normalizedText(rawText)} `;
  if (!norm.trim()) return [];
  const hits = [];
  const seen = new Set();
  const candidates = [];
  for (const p of FLOATING_SPOT_PROFILES) {
    candidates.push({ name: p.name, norm: normalizedText(p.name) });
    for (const al of p.aliases) {
      if (al.length >= 4 && !['lam dong', 'an giang', 'kien giang', 'da nang', 'quang nam', 'lao cai', 'khanh hoa', 'gia lai', 'binh dinh', 'son la'].includes(al)) {
        candidates.push({ name: p.name, norm: al });
      }
    }
  }
  for (const d of catalogDestinations) {
    if (d?.name) candidates.push({ name: d.name, norm: normalizedText(d.name) });
  }
  // Find matches in order of appearance in rawText
  for (const c of candidates) {
    if (!c.norm || c.norm.length < 3) continue;
    const idx = norm.indexOf(` ${c.norm} `);
    if (idx !== -1 && !seen.has(normalizedText(c.name))) {
      seen.add(normalizedText(c.name));
      hits.push({ idx, name: c.name });
    }
  }
  return hits.sort((a, b) => a.idx - b.idx).map(h => h.name);
}

function mergeDiscussedDestinations(existing = [], newlyFound = []) {
  const list = Array.isArray(existing) ? existing.filter(x => typeof x === 'string' && x.trim()) : [];
  const out = [...list];
  for (const name of newlyFound) {
    if (!name) continue;
    const key = normalizedText(name);
    const idx = out.findIndex(x => normalizedText(x) === key);
    if (idx >= 0) out.splice(idx, 1);
    out.push(name);
  }
  return out.slice(-8);
}

function findSpotProfile(name) {
  const key = normalizedText(name);
  if (!key) return null;
  return FLOATING_SPOT_PROFILES.find(p =>
    normalizedText(p.name) === key || p.aliases.includes(key)
  ) || null;
}

function buildNaturalFloatingFallback({
  text,
  place,
  preferences,
  discussedDestinations = [],
  comparisonNames = [],
  isAlternativeQuery = false,
  isOpinionOnPlace = false,
  isOpenDiscovery = false,
  isPlaceQuestion = false,
  candidates = []
}) {
  const style = preferences?.travelStyle || '';
  const isCouple = style === 'Cặp đôi' || /\bnguoi yeu|ban gai|ban trai|vo chong|cap doi\b/.test(text);
  const isFamily = style === 'Gia đình' || /\bgia dinh|bo me|tre em|con nho\b/.test(text);
  const who = isCouple ? 'hai bạn' : isFamily ? 'cả nhà' : 'bạn';
  const wantsRelax = /\b(?:nghi duong|di nghi|thu gian|yen tinh|chill|nhe nhang)\b/.test(text);

  // 1. Comparing 2 destinations (explicit or back-referenced "giữa hai chỗ đó")
  if (comparisonNames.length >= 2) {
    const [aName, bName] = comparisonNames.slice(-2);
    const a = findSpotProfile(aName);
    const b = findSpotProfile(bName);
    if (wantsRelax) {
      const aRelax = Boolean(a?.relax);
      const bRelax = Boolean(b?.relax);
      const aBeach = Boolean(a?.beach);
      const bBeach = Boolean(b?.beach);
      const winner = (aRelax && !bRelax) ? aName
        : (bRelax && !aRelax) ? bName
        : (aBeach && !bBeach) ? aName
        : (bBeach && !aBeach) ? bName
        : aName;
      const other = winner === aName ? bName : aName;
      const winProf = findSpotProfile(winner);
      const otherProf = findSpotProfile(other);
      const winDetail = winProf?.relaxNote || `có nhịp sống nhẹ nhàng và nhiều không gian nghỉ ngơi thoải mái`;
      const otherDetail = otherProf?.relaxNote || `thiên về đi dạo, ngắm cảnh và khám phá nhiều điểm hơn`;
      return `Nếu ưu tiên đi nghỉ cho thật thư giãn thì ${winner} hợp hơn một chút — ở đây ${winDetail}. Còn ${other} thì ${otherDetail}.`;
    }
    const aDesc = a?.vibe || 'nhiều điểm tham quan và đồ ăn địa phương thú vị';
    const bDesc = b?.vibe || 'không khí riêng và trải nghiệm khá đa dạng';
    return `${aName} thiên về kiểu ${aDesc}; còn ${bName} lại hợp nếu ${who} thích ${bDesc}. ${who.charAt(0).toUpperCase() + who.slice(1)} đang nghiêng về nghỉ ngơi nhẹ nhàng hay thích đi nhiều nơi hơn?`;
  }

  // 2. Alternative provinces / places ("các tỉnh khác thì sao?", "còn chỗ nào khác?")
  if (isAlternativeQuery) {
    const excludedKeys = new Set([
      ...discussedDestinations.map(normalizedText),
      ...(place?.name ? [normalizedText(place.name)] : [])
    ]);
    const pool = FLOATING_SPOT_PROFILES.filter(p => !excludedKeys.has(normalizedText(p.name)));
    const picks = (isCouple ? pool.filter(p => p.couple) : isFamily ? pool.filter(p => p.family) : pool).slice(0, 2);
    if (picks.length >= 2) {
      const intro = isCouple
        ? `Nếu muốn đổi gió sang nơi khác để đi cùng người yêu, ${picks[0].name} và ${picks[1].name} đều rất đáng cân nhắc.`
        : `Nếu muốn đổi sang nơi khác, bạn có thể cân nhắc ${picks[0].name} hoặc ${picks[1].name}.`;
      return `${intro} ${picks[0].name} thì ${picks[0].vibe}. Còn ${picks[1].name} lại hợp kiểu ${picks[1].vibe}.`;
    }
    if (picks.length === 1) {
      return `Ngoài những nơi vừa nhắc, ${picks[0].name} cũng rất hợp với ${who} vì ${picks[0].vibe}.`;
    }
  }

  // 3. Opinion on a specific place ("Đà Lạt đc k?", "Phú Quốc ổn không?")
  if (isOpinionOnPlace && place?.name) {
    const prof = findSpotProfile(place.name);
    if (prof) {
      return `Được chứ. Nếu ${who} thích ${prof.vibe} thì ${prof.name} khá hợp. Mình sẽ ${prof.stayTip}.`;
    }
    return `Được chứ, ${place.name} là lựa chọn khá ổn cho ${who}. Bạn chỉ cần chọn chỗ ở gần khu trung tâm hoặc khu cảnh đẹp chính để đỡ mất thời gian di chuyển, còn lại cứ đi thong thả theo sức mình là vui.`;
  }

  // 4. Open discovery with companion ("đi với ny nên đi đâu?")
  if (isOpenDiscovery || isCouple || isFamily) {
    if (isCouple) {
      return `Đi với người yêu thì Đà Lạt, Hội An hoặc Phú Quốc đều rất hợp. Nếu thích không khí se lạnh, sáng cà phê chiều dạo hồ thì Đà Lạt cực dễ chịu; thích phố cổ buổi tối lên đèn lãng mạn thì chọn Hội An; còn muốn nghỉ resort biển ngắm hoàng hôn thì Phú Quốc rất ổn. Hai bạn thiên về núi mát hay biển hơn?`;
    }
    if (isFamily) {
      return `Đi gia đình thì Đà Nẵng, Phú Quốc hoặc Nha Trang khá nhẹ nhàng vì đường sá thuận tiện, đồ ăn dễ hợp khẩu vị cả nhà và có đủ chỗ nghỉ lẫn vui chơi. Nhà mình ưu tiên nghỉ dưỡng gần biển hay thích đi thăm cảnh quan mát mẻ hơn?`;
    }
    return `Tùy gu của bạn thích biển hay núi mát: muốn thư giãn bên biển thì Phú Quốc, Quy Nhơn hay Đà Nẵng rất ổn; còn muốn đổi gió mát mẻ thì Đà Lạt, Sa Pa hoặc Ninh Bình đều đẹp. Bạn đang muốn đi mấy ngày và thiên về kiểu nghỉ ngơi hay khám phá?`;
  }

  if (place?.name) {
    const prof = findSpotProfile(place.name);
    const spotNames = (Array.isArray(candidates) ? candidates : [])
      .map(c => cleanedText(c?.name, 100))
      .filter(n => n && normalizedText(n) !== normalizedText(place.name))
      .slice(0, 4);
    if (isPlaceQuestion && spotNames.length) {
      const vibeTail = prof ? ` Ở đây ${prof.vibe}.` : '';
      return `Ở ${place.name} có khá nhiều điểm đáng ghé như ${spotNames.join(', ')}.${vibeTail} Bạn thích thiên về di tích – văn hóa, dạo phố chụp ảnh hay không gian thoáng mát để mình gợi ý kỹ hơn?`;
    }
    if (prof) {
      return `${place.name} khá hay đó — ${prof.vibe}. Bạn đang định đi khoảng mấy ngày hoặc muốn hỏi kỹ hơn về chỗ ở, ăn uống hay thời tiết ở đây?`;
    }
    if (spotNames.length) {
      return `Ở ${place.name}, bạn có thể ghé các điểm nổi bật như ${spotNames.join(', ')}. Bạn đang quan tâm nhóm điểm tham quan nào nhất?`;
    }
    return `${place.name} có nhiều góc hay để đi chơi và ăn uống. Bạn đang cân nhắc điều gì nhất cho chuyến đi này?`;
  }

  return 'Bạn đang phân vân chọn điểm đến ở miền nào, đi cùng ai hay muốn hỏi về thời tiết, ăn uống ở đâu? Cứ kể qua gu của bạn để mình gợi ý sát nhất nhé.';
}

function explicitTripPreferences(message) {
  const text = normalizeColloquial(message);
  const amount = amountFromText(message);
  const result = {};
  const route = /(?:^|\s)từ\s+(.+?)\s+(?:đi(?:\s+đến)?|đến|tới|ra|vào|về|sang|→)\s+(.+?)(?=\s+(?:\d{1,2}\s*ngày\b|bằng\b|như thế nào\b|mất bao lâu\b|bao xa\b)|[,;!?]|$)/iu.exec(message);
  const duration = Number(/\b(\d{1,2})\s*ngay\b/.exec(text)?.[1]);
  const people = /\b(\d{1,2}|mot|hai|ba|bon|nam|sau|bay|tam|chin|muoi)\s*nguoi\b/.exec(text)?.[1];
  const numberWords = { mot: 1, hai: 2, ba: 3, bon: 4, nam: 5, sau: 6, bay: 7, tam: 8, chin: 9, muoi: 10 };
  if (duration >= 1 && duration <= MAX_DAYS) result.duration = duration;
  if (route && !/\b(?:thi|nen)\b/.test(normalizedText(route[1])) && !/^dau\b/.test(normalizedText(route[2]))) {
    result.startingLocation = cleanedText(route[1], 160);
    result.destinations = [cleanedText(route[2], 160)];
  }
  const interests = /(?:^|\s)thích\s+([^,;!?]+)(?=[,;!?]|$)/iu.exec(message)?.[1];
  if (interests) result.interests = toList(interests.split(/\s+và\s+/iu));
  const origin = /(?:^|\s)từ\s+(.+?)(?=\s+(?:thì|nên|đi đâu|với|trong)|[,;!?]|$)/iu.exec(message);
  if (!result.startingLocation && origin) result.startingLocation = cleanedText(origin[1], 160);
  if (people && (Number(people) >= 1 || people in numberWords)) result.participants = numberWords[people] || Number(people);

  // Extract companions / travelStyle cleanly without overwriting explicit participant count
  if (/\b(?:nguoi yeu|ban gai|ban trai|vo chong|cap doi|hai vo chong)\b/.test(text)) {
    result.travelStyle = 'Cặp đôi';
    result.travelStyles = ['Cặp đôi'];
    if (!result.participants) result.participants = 2;
  } else if (/\b(?:gia dinh|bo me|tre em|tre nho|con nho|ca nha)\b/.test(text)) {
    result.travelStyle = 'Gia đình';
    result.travelStyles = ['Gia đình'];
  } else if (/\b(?:ban be|nhom ban|hoi ban)\b/.test(text)) {
    result.travelStyle = 'Bạn bè';
    result.travelStyles = ['Bạn bè'];
  } else if (/\b(?:mot minh|di 1 minh|solo)\b/.test(text)) {
    if (!result.participants) result.participants = 1;
  }

  if (amount != null && !/\b(giam|bot|tiet kiem)\b/.test(text)) {
    result.budget = amount;
    result.budgetUnit = 'total';
    if (/\b(moi nguoi|mot nguoi|tren nguoi)\b/.test(text)) result.budgetUnit = 'per_person';
    if (/\b(tong|ca nhom|ca chuyen|cho \d{1,2} nguoi)\b/.test(text)) result.budgetUnit = 'total';
  }
  return result;
}

async function queryLocalFoodSummary(place) {
  if (!place?.destinationId) return [];
  try {
    const { getDb } = require('../../database/db');
    const db = getDb();
    const items = [];
    const seen = new Set();
    const add = (name, note) => {
      const clean = cleanedText(name, 120);
      const key = normalizedText(clean);
      if (!clean || !key || seen.has(key)) return;
      seen.add(key);
      items.push({ name: clean, note: cleanedText(note, 180) });
    };
    const hasSpec = await db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='regional_specialties'");
    if (hasSpec) {
      const specs = await db.all('SELECT name, former_province_code, origin_story FROM regional_specialties WHERE destination_id = ? AND is_active = 1', place.destinationId);
      const filtered = place.formerProvinceCode
        ? specs.filter(s => s.former_province_code === place.formerProvinceCode)
        : specs;
      for (const s of filtered.slice(0, 6)) {
        add(s.name, s.origin_story || '');
      }
    }
    const cpModClause = await approvedSql(db, 'candidate_places');
    const foodCps = await db.all(`
      SELECT name, former_province_code, description FROM candidate_places
      WHERE destination_id = ? AND is_active = 1 AND open_status NOT IN ('closed','temp_closed') AND category IN ('an_uong', 'ca_phe')${cpModClause}
      LIMIT 12
    `, place.destinationId);
    const filteredCps = place.formerProvinceCode
      ? foodCps.filter(c => c.former_province_code === place.formerProvinceCode)
      : foodCps;
    for (const c of filteredCps.slice(0, 6)) {
      add(String(c.name || '').replace(/^Thưởng thức\s+/i, ''), c.description || '');
    }
    const destRow = await db.get('SELECT cuisine FROM destinations WHERE id = ?', place.destinationId);
    if (!place.formerProvinceCode && destRow?.cuisine) {
      try {
        const list = JSON.parse(destRow.cuisine);
        for (const entry of (Array.isArray(list) ? list : []).slice(0, 8)) {
          add(typeof entry === 'string' ? entry : entry?.name, typeof entry === 'object' ? entry?.desc : '');
        }
      } catch {}
    }
    return items.slice(0, 6);
  } catch {
    return [];
  }
}

function haversineKm(a, b) {
  if (!a || !b) return null;
  const lat1 = Number(a.latitude ?? a.lat), lng1 = Number(a.longitude ?? a.lng);
  const lat2 = Number(b.latitude ?? b.lat), lng2 = Number(b.longitude ?? b.lng);
  if (![lat1, lng1, lat2, lng2].every(Number.isFinite)) return null;
  const rad = v => v * Math.PI / 180;
  const dLat = rad(lat2 - lat1), dLng = rad(lng2 - lng1);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(Math.min(1, h))));
}

function buildTransportFallback(originName, destName, originPlace, destPlace) {
  const from = originName || originPlace?.name || 'điểm xuất phát';
  const to = destName || destPlace?.name || 'điểm đến';
  const airKm = haversineKm(originPlace, destPlace);
  const distNote = airKm != null ? ` (khoảng cách ước tính ~${airKm} km đường chim bay)` : '';
  if (airKm != null && airKm >= 400) {
    return `Để di chuyển từ ${from} đến ${to}${distNote}, bạn có thể cân nhắc các phương án chính:\n` +
      `1. Máy bay: nhanh nhất nếu gần sân bay quốc nội (từ khu vực trung tâm/sân bay lân cận như Đà Nẵng, Nội Bài, Tân Sơn Nhất...).\n` +
      `2. Tàu hỏa: phù hợp nếu muốn ngắm cảnh hoặc đi tàu đêm (chặng dài thường mất nhiều giờ).\n` +
      `3. Xe khách giường nằm / limousine đường dài: tiết kiệm hơn nhưng thời gian ngồi xe lâu.\n` +
      `Lưu ý: lịch chạy và giá vé thực tế chưa được xác minh trực tiếp trên hệ thống — bạn nên kiểm tra hãng vận chuyển theo ngày đi. Bạn ưu tiên phương án nhanh nhất, tiết kiệm chi phí hay dự kiến đi vào khung giờ nào?`;
  }
  return `Để di chuyển từ ${from} đến ${to}${distNote}, bạn có thể chọn ô tô riêng/xe công nghệ, xe khách hoặc tàu hỏa tùy điểm xuất phát cụ thể. Lưu ý: thời gian chạy và giá vé thực tế chưa được xác minh trực tiếp. Bạn ưu tiên tiết kiệm chi phí, đi nhanh hay có khung giờ xuất phát cụ thể nào?`;
}

async function placeContext(travelData, context, draft) {
  const name = cleanedText(context.destination || draft?.destination, 160);
  const destinationId = Number(context.destinationId ?? draft?.destinationId);
  const placeId = cleanedText(context.placeId || draft?.placeId, 100) ||
    (Number.isSafeInteger(destinationId) && destinationId > 0 ? `dest:${destinationId}` : '');
  if (!name && !placeId) return null;
  const options = { placeId: placeId || undefined, exact: true };
  if (placeId.startsWith('geo:') && typeof travelData.lookupLocation === 'function') {
    return (await travelData.lookupLocation(name, options)).place || null;
  }
  const resolved = await travelData.resolveLocation(name, options);
  return resolved.place || null;
}

function parseActStartMinutes(act) {
  const raw = String(act?.start_time || act?.time || '').trim();
  const m = /^(\d{1,2}):(\d{2})/.exec(raw);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

function isFoodLikeActivity(act) {
  if (!act) return false;
  if (act.type === 'food' || act.mealSlot) return true;
  const hay = normalizedText(`${act.place || ''} ${act.title || ''} ${act.description || ''} ${act.notes || ''}`);
  return /\b(?:an sang|an trua|an toi|an khuya|bua sang|bua trua|bua toi|nha hang|quan |pho |bun |mi |com |hai san|am thuc|thuong thuc|dac san)\b/.test(hay);
}

async function lookupChatRestaurants({ text, message, place, draft, role, service }) {
  const foodCountMatch = /\b(\d+|mot|hai|ba|bon|nam|sau)\s+(?:quan(?:\s+an)?|nha hang|tiem|dia diem|diem|noi|cho)\b/.exec(text);
  const countWords = { mot: 1, hai: 2, ba: 3, bon: 4, nam: 5, sau: 6 };
  const parsedCount = foodCountMatch ? (countWords[foodCountMatch[1]] || Number(foodCountMatch[1])) : 3;
  const maxResults = Math.max(1, Math.min(4, Number.isFinite(parsedCount) ? parsedCount : 3));

  const mealSlot = /\b(?:an sang|bua sang|buoi sang)\b/.test(text) ? 'breakfast'
    : /\b(?:an khuya|an dem|dem khuya|sau 0h)\b/.test(text) ? 'late_night'
    : /\b(?:an toi|bua toi|buoi toi)\b/.test(text) ? 'dinner'
    : 'lunch';
  const dietary = /\b(?:an chay|quan chay|mon chay|chay)\b/.test(text) ? 'vegetarian'
    : /\b(?:hai san)\b/.test(text) ? 'seafood'
    : '';

  let targetPlace = place;
  let anchorLat = null;
  let anchorLng = null;
  let anchorName = '';
  let targetDayNumber = null;

  if (role === 'planner' && Array.isArray(draft?.days) && draft.days.length) {
    const dayMatch = /\bngay\s+(?:thu\s+)?(\d+|mot|hai|ba|tu|bon|nam|sau|bay)\b/.exec(text);
    const dayWords = { mot: 1, hai: 2, ba: 3, tu: 4, bon: 4, nam: 5, sau: 6, bay: 7 };
    const dayNum = dayMatch ? (dayWords[dayMatch[1]] || Number(dayMatch[1])) : null;
    const dayObj = (dayNum && draft.days[dayNum - 1]) ? draft.days[dayNum - 1] : null;
    if (dayObj) {
      targetDayNumber = dayObj.day || dayNum;
      const dayDestName = Array.isArray(dayObj.destinations) && dayObj.destinations.length
        ? dayObj.destinations[0]
        : (draft.destination || '');
      if (dayDestName && (!targetPlace || dayMatch)) {
        const resolvedDayPlace = (await service.resolveLocation(dayDestName, { exact: true })).place;
        if (resolvedDayPlace) targetPlace = resolvedDayPlace;
      }
      const sightseeingAnchor = (dayObj.activities || []).find(a =>
        a && a.type !== 'food' && a.type !== 'transport' &&
        Number.isFinite(Number(a.lat ?? a.latitude)) && Number.isFinite(Number(a.lng ?? a.longitude))
      );
      if (sightseeingAnchor) {
        anchorLat = Number(sightseeingAnchor.lat ?? sightseeingAnchor.latitude);
        anchorLng = Number(sightseeingAnchor.lng ?? sightseeingAnchor.longitude);
        anchorName = sightseeingAnchor.place || sightseeingAnchor.title || '';
      }
    }
  }

  if (!targetPlace) {
    return { place: null, cards: [], shouldShowCards: false, fallbackReply: null };
  }

  const cleanDishQuery = /\b(?:hai san|mi quang|bun bo|com hen|pho|bun cha|cha ca|banh xeo|com tam|lau ga|banh trang|nem nuong|chay)\b/.exec(text)?.[0] || '';

  const lookup = await lookupHybridRestaurants({
    destinationId: targetPlace.destinationId || null,
    destinationName: targetPlace.formerProvince || targetPlace.name || '',
    formerCodes: targetPlace.formerProvinceCode ? [targetPlace.formerProvinceCode] : null,
    mealSlot,
    anchorLat,
    anchorLng,
    anchorName,
    query: cleanDishQuery,
    dietary,
    maxResults
  });

  const cards = (lookup.restaurants || []).map(r => {
    const reasonBits = [
      r.mainDish ? `Món nổi bật: ${r.mainDish}` : '',
      r.openingHours ? `Giờ mở cửa: ${r.openingHours}` : '',
      r.googleRating != null ? `Google Maps: ★ ${r.googleRating}${r.googleUserRatingCount ? ` (${r.googleUserRatingCount} đánh giá)` : ''}` : ''
    ].filter(Boolean);
    return {
      id: r.id || r.venueId,
      venueId: r.venueId || r.id,
      name: r.name,
      isFoodVenue: true,
      mainDish: r.mainDish || '',
      address: r.address,
      display_address: r.display_address || r.address,
      area: r.destinationName || targetPlace.name,
      destinationId: r.destinationId || targetPlace.destinationId || null,
      destinationName: r.destinationName || targetPlace.name,
      lat: r.lat ?? null,
      lng: r.lng ?? null,
      openingHours: r.openingHours || null,
      pricePerPersonVnd: r.pricePerPersonVnd || null,
      googleRating: r.googleRating ?? null,
      googleUserRatingCount: r.googleUserRatingCount ?? null,
      googleMapsUrl: r.googleMapsUrl,
      google_maps_url: r.google_maps_url || r.googleMapsUrl,
      googleMapsDirectionsUrl: r.googleMapsDirectionsUrl,
      google_maps_directions_url: r.google_maps_directions_url || r.googleMapsDirectionsUrl,
      targetDayNumber,
      source: r.source,
      reason: reasonBits.join(' · ')
    };
  });

  const asksMapsOrLink = /\b(?:google maps|gg maps|ban do|chi duong|dan duong|duong di toi|cho link|gui link|xin link|link quan|dia chi)\b/.test(text);
  const wantsVenueOrMapCards = asksMapsOrLink ||
    /\b(?:quan|nha hang|tiem|o dau|cho nao|goi y\s+\d+\s+mon|the|danh sach)\b/.test(text);

  if (!cards.length && asksMapsOrLink && lookup.fallbackSearchUrl) {
    cards.push({
      id: `gmaps-food-search:${targetPlace.destinationId || targetPlace.name}`,
      name: `Tìm quán ăn thật tại ${targetPlace.name} trên Google Maps`,
      isFoodVenue: true,
      address: targetPlace.name,
      display_address: `Khu vực ${anchorName || targetPlace.name}`,
      destinationId: targetPlace.destinationId || null,
      destinationName: targetPlace.name,
      googleMapsUrl: lookup.fallbackSearchUrl,
      google_maps_url: lookup.fallbackSearchUrl,
      googleMapsDirectionsUrl: lookup.fallbackSearchUrl,
      google_maps_directions_url: lookup.fallbackSearchUrl,
      targetDayNumber,
      source: 'google_maps_search',
      reason: 'Mở danh sách quán ăn thực tế kèm chỉ đường trực tiếp trên Google Maps.'
    });
  }

  const shouldShowCards = cards.length > 0 && (role === 'planner' || wantsVenueOrMapCards);
  let fallbackReply = null;
  if (cards.length > 0 && cards[0].source !== 'google_maps_search') {
    const lines = cards.map((c, idx) => {
      const dish = c.mainDish ? ` (${c.mainDish})` : '';
      const hrs = c.openingHours ? ` · Mở cửa: ${c.openingHours}` : '';
      return `${cards.length > 1 ? `${idx + 1}. ` : ''}${c.name}${dish} — Địa chỉ: ${c.display_address}${hrs}.`;
    });
    fallbackReply = cards.length === 1
      ? `Ở ${targetPlace.name}, bạn có thể ghé ${lines[0]} Bạn bấm nút “Chỉ đường Google Maps ↗” ngay trên thẻ bên dưới để dẫn đường trực tiếp tới quán nhé.`
      : `Ở ${targetPlace.name}, mình gợi ý ${cards.length} quán ăn thật dễ đi:\n${lines.join('\n')}\nBạn bấm “Chỉ đường Google Maps ↗” trên thẻ quán muốn ghé để mở dẫn đường ngay nhé.`;
  } else if (cards.length > 0) {
    fallbackReply = `Hiện danh mục nội bộ tại ${targetPlace.name} chưa lưu sẵn quán cố định cho yêu cầu này. Mình gửi sẵn nút mở tìm quán ăn thực tế trên Google Maps quanh ${anchorName || targetPlace.name} ở thẻ bên dưới để bạn xem và chỉ đường ngay nhé.`;
  }

  return { place: targetPlace, cards, shouldShowCards, fallbackReply };
}

function revisionTarget(message, proposal, draft, context = {}) {
  const text = normalizedText(message);
  const weekdays = { mot: 1, hai: 2, ba: 3, tu: 4, bon: 4, nam: 5, sau: 6, bay: 7, tam: 8, chin: 9, muoi: 10 };
  const parseDayToken = (tok) => {
    if (!tok) return null;
    const n = weekdays[tok] || Number(tok);
    return Number.isInteger(n) && n >= 1 && n <= (draft?.days?.length || 14) ? n : null;
  };
  const allDayMatches = [...text.matchAll(/\bngay\s+(?:thu\s+)?(\d+|mot|hai|ba|tu|bon|nam|sau|bay|tam|chin|muoi)\b/g)]
    .map(m => parseDayToken(m[1]))
    .filter(Boolean);
  const ordinal = allDayMatches[0] || null;
  const firstDayHint = /\b(?:hom dau|ngay dau|dau tien)\b/.test(text);
  const lastDayHint = /\b(?:hom cuoi|ngay cuoi)\b/.test(text);
  const multiDayHint = /\b(?:ca hai ngay|ca 2 ngay|tat ca cac ngay|ca chuyen|toan bo chuyen|moi ngay|cac ngay|ca lich)\b/.test(text);
  const activeContextDay = Number.isInteger(Number(context?.activeDay)) && Number(context.activeDay) >= 1 && Number(context.activeDay) <= (draft?.days?.length || 0)
    ? Number(context.activeDay)
    : null;

  let activityIndex = proposal?.activityIndex ?? null;
  let day = ordinal
    || (firstDayHint ? 1 : null)
    || (lastDayHint ? draft.days.length : null)
    || (proposal?.day || null);

  // PHẦN 1: Detect cross-day move/swap ("đưa X lên ngày 1", "chuyển X sang ngày 2", "đổi chỗ X và Y")
  const moveDayTargetMatch = /\b(?:dua|chuyen|doi)\s+.+\s+(?:len|sang|xuong|qua)\s+ngay\s+(?:thu\s+)?(\d+|mot|hai|ba|tu|bon|nam|sau|bay|tam|chin|muoi)\b/.exec(text);
  const swapMatch = /\b(?:doi cho|hoan doi|dao)\b/.test(text);
  let moveTargetDay = moveDayTargetMatch ? parseDayToken(moveDayTargetMatch[1]) : null;
  let moveSourceDay = null;
  if (moveTargetDay || swapMatch || !day) {
    // Scan all days in draft to see if a specific activity name is mentioned
    let foundDay = null;
    let foundIdx = -1;
    let foundLen = 0;
    const matchText = text.split(/\b(?:thay bang|doi sang|doi thanh)\b/)[0] || text;
    (draft?.days || []).forEach((dObj, dIdx) => {
      (dObj?.activities || []).forEach((act, aIdx) => {
        const pNorm = normalizedText(act?.place || act?.title || '');
        if (pNorm.length >= 5 && matchText.includes(pNorm) && pNorm.length > foundLen) {
          foundDay = dIdx + 1;
          foundIdx = aIdx;
          foundLen = pNorm.length;
        }
      });
    });
    if (foundDay) {
      moveSourceDay = foundDay;
      if (!day) {
        day = foundDay;
        if (activityIndex == null && !moveTargetDay && !swapMatch) {
          activityIndex = foundIdx;
        }
      }
    }
  }

  // Fallback to context.activeDay (e.g., user is viewing tab Ngày 2 and types "đổi điểm chiều nay sang bảo tàng")
  if (!day && activeContextDay) {
    day = activeContextDay;
  }
  if (!day && draft?.days?.length === 1) {
    day = 1;
  }

  // 1) Pinpoint SINGLE MEAL target first ("Đổi bữa trưa Ngày 1 sang quán ăn ngon gần điểm tham quan buổi sáng")
  //    so subordinate clauses like "gần điểm tham quan buổi sáng" NEVER trigger period='morning' and NEVER delete morning activities!
  const mealTargetMatch = /\b(?:doi|thay|sua|chinh|chuyen|bo|xoa|chon\s+lai)\s+(?:rieng\s+|giup\s+(?:minh\s+|toi\s+|em\s+)?)?(?:quan\s+(?:an\s+)?|nha\s+hang\s+|dia\s+diem\s+|cho\s+|muc\s+)?(?:bua\s+|an\s+)(sang|trua|chieu|toi|khuya|dem)\b/.exec(text)
    || /\b(?:bua|quan\s+an|an)\s+(sang|trua|toi|khuya|dem)\s+(?:ngay\s+(?:thu\s+)?(?:\d+|mot|hai|ba|tu|bon|nam|sau|bay)|hom\s+nay)\b/.exec(text);

  let matchedSpecificSlot = false;
  if (mealTargetMatch && day && Array.isArray(draft?.days?.[day - 1]?.activities)) {
    const slotKey = mealTargetMatch[1];
    const dayActs = draft.days[day - 1].activities;
    const candidates = dayActs
      .map((act, idx) => ({ act, idx, min: parseActStartMinutes(act), isFood: isFoodLikeActivity(act) }))
      .filter(item => item.isFood);

    let best = null;
    if (slotKey === 'sang') {
      best = candidates.find(c => c.act.mealSlot === 'breakfast' || (c.min != null && c.min < 630));
    } else if (slotKey === 'trua') {
      const lunchHits = candidates.filter(c => c.act.mealSlot === 'lunch' || (c.min != null && c.min >= 630 && c.min < 960));
      lunchHits.sort((a, b) => Math.abs((a.min ?? 750) - 750) - Math.abs((b.min ?? 750) - 750));
      best = lunchHits[0] || null;
    } else if (slotKey === 'chieu') {
      best = candidates.find(c => c.min != null && c.min >= 870 && c.min < 1050);
    } else if (slotKey === 'toi') {
      const dinnerHits = candidates.filter(c => c.act.mealSlot === 'dinner' || (c.min != null && c.min >= 1020 && c.min < 1300));
      dinnerHits.sort((a, b) => Math.abs((a.min ?? 1140) - 1140) - Math.abs((b.min ?? 1140) - 1140));
      best = dinnerHits[0] || null;
    } else if (slotKey === 'khuya' || slotKey === 'dem') {
      best = candidates.find(c => c.act.mealSlot === 'late_night' || (c.min != null && (c.min >= 1260 || c.min < 240)));
    }
    if (best) {
      activityIndex = best.idx;
      matchedSpecificSlot = true;
    }
  }

  // 2) Pinpoint SINGLE NAMED ACTIVITY target ("Đổi Nhà thờ Đức Bà ngày 1 sang...", "Xóa Chợ đêm Sơn Trà ngày 3", "Không thích Bà Nà Hills")
  const targetsWholePeriod = /\b(?:ca\s+buoi|toan\s+bo\s+buoi|danh\s+buoi|doi\s+(?:rieng\s+)?(?:hoat\s+dong\s+)?(?:buoi\s+)?(?:sang|chieu|toi)\s+(?:ngay|nay))\b/.test(text);
  if (!matchedSpecificSlot && activityIndex == null && !targetsWholePeriod && day && Array.isArray(draft?.days?.[day - 1]?.activities)) {
    const targetClause = text.split(/\b(?:sang|thanh|bang|thay\s+bang)\b/)[0] || text;
    const dayActs = draft.days[day - 1].activities;
    let bestIdx = -1;
    let bestLen = 0;
    dayActs.forEach((act, idx) => {
      const pNorm = normalizedText(act?.place || act?.title || '');
      if (pNorm.length >= 5 && targetClause.includes(pNorm) && pNorm.length > bestLen) {
        bestIdx = idx;
        bestLen = pNorm.length;
      }
    });
    if (bestIdx >= 0) {
      activityIndex = bestIdx;
      matchedSpecificSlot = true;
    }
  }

  const keptPeriodMatch = /\bgiu\s+(?:nguyen\s+)?(?:buoi\s+|bua\s+)?(sang|chieu|toi)\b/.exec(text);
  const keptPeriod = keptPeriodMatch?.[1] || null;
  let inferredPeriod = null;
  if (!matchedSpecificSlot) {
    if (keptPeriod) {
      const otherPeriods = ['sang', 'chieu', 'toi', 'khuya'].filter(p => p !== keptPeriod);
      const otherRx = new RegExp(`\\b(?:buoi\\s+)?(${otherPeriods.join('|')})\\b`);
      inferredPeriod = otherRx.exec(text)?.[1] || null;
    }
    if (!inferredPeriod) {
      inferredPeriod = /\b(?:buoi\s+)?(sang|chieu|toi|khuya)\s+(?:ngay|hom|nay)\b/.exec(text)?.[1]
        || /\b(?:ngay|hom)\s+(?:thu\s+)?\w+\s+(?:buoi\s+)?(sang|chieu|toi|khuya)\b/.exec(text)?.[1]
        || /\b(?:danh|chuyen|doi|sua|bo|nghi|them|chen)\s+(?:ca\s+|rieng\s+|diem\s+)?(?:buoi\s+)?(sang|chieu|toi)\b/.exec(text)?.[1]
        || (/\b(?:an khuya|dem khuya|sau 0h|sau nua dem)\b/.test(text) ? 'khuya' : null);
    }
  }
  const periods = { sang: 'morning', chieu: 'afternoon', toi: 'evening', khuya: 'evening' };
  const asksRemoveLast = /\b(?:bo|xoa|huy|cat)\s+(?:di\s+)?(?:diem|hoat dong|dia diem|muc)\s+cuoi(?:\s+cung)?\b/.test(text);
  const asksPureRemoveSlot = (matchedSpecificSlot || activityIndex != null) &&
    /\b(?:bo|xoa|huy|cat|khong thich|khong muon di)\b/.test(text) &&
    !/\b(?:sang|thanh|bang|thay\s+bang|doi\s+sang|thay\s+the)\b/.test(text);
  const alsoAsksRestOrReplace = /\b(?:va danh|thay bang|doi sang|chuyen sang|nghi ngoi|them|de nghi|buoi chieu nghi|buoi sang nghi|buoi toi nghi)\b/.test(text);
  const isPureRemoveLast = asksRemoveLast && !alsoAsksRestOrReplace;
  const asksAdd = /\b(?:them|chen)\s+(?:them\s+)?(?:diem|quan|hoat dong|lich|vao|an khuya|ca phe|bao tang|cho|bien|chua|den|\S+)/.test(text) &&
    !/\b(?:doi|thay|bo|xoa)\b/.test(text);
  const asksReorder = /\b(?:sap xep lai|toi uu lai|cho do di vong|do di vong|xep lai thu tu)\b/.test(text);
  const asksMoveOrSwap = Boolean((moveTargetDay && moveSourceDay && moveTargetDay !== moveSourceDay) || (swapMatch && allDayMatches.length >= 2));

  const operation = asksMoveOrSwap
    ? (swapMatch ? 'swap' : 'move_day')
    : asksReorder
      ? 'reorder'
      : (isPureRemoveLast || asksPureRemoveSlot)
        ? 'remove'
        : asksAdd
          ? 'add'
          : /\btrong nha\b/.test(text)
            ? 'indoor'
            : /\b(?:giam|bot\s+\d|tiet kiem|re hon|ngan sach|con \d+\s*(?:k|nghin|ngan|trieu|d))\b/.test(text) && !/\bbot di bo\b/.test(text)
              ? 'budget'
              : (proposal?.operation || 'activity');

  if (isPureRemoveLast && day && draft.days[day - 1]?.activities?.length) {
    const dayActs = draft.days[day - 1].activities;
    const asksSpotSpecifically = /\b(?:diem|dia diem)\s+cuoi\b/.test(text);
    const lastSightIdx = asksSpotSpecifically
      ? dayActs.findLastIndex(a => !isFoodLikeActivity(a) && !['transport', 'di_chuyen', 'stay', 'accommodation'].includes(String(a?.type || '').toLowerCase()))
      : -1;
    activityIndex = lastSightIdx >= 0 ? lastSightIdx : (dayActs.length - 1);
  }
  if (operation === 'add' || operation === 'reorder') {
    activityIndex = null;
  }

  let resolvedPeriod = (activityIndex != null || matchedSpecificSlot || operation === 'reorder')
    ? 'all'
    : (periods[inferredPeriod] || (ordinal || firstDayHint ? 'all' : proposal?.period) || 'all');
  if (isPureRemoveLast || asksPureRemoveSlot) {
    resolvedPeriod = 'all';
  } else if (asksRemoveLast && alsoAsksRestOrReplace && day && draft.days[day - 1]?.activities?.length) {
    const dayActs = draft.days[day - 1].activities;
    const lastAct = dayActs[dayActs.length - 1];
    const lastPeriod = lastAct?.period || (/^1[89]:|^2[0-3]:/.test(lastAct?.time || '') ? 'evening' : (/^1[2-7]:/.test(lastAct?.time || '') ? 'afternoon' : 'morning'));
    if (resolvedPeriod === 'afternoon' && lastPeriod === 'evening') {
      resolvedPeriod = 'all';
    }
  }

  if (/\b(?:vua goi y|vua chon|quan vua|diem vua)\b/.test(text) && context.lastRevision?.day) {
    day = context.lastRevision.day;
    const targetDayObj = draft.days[day - 1];
    if (targetDayObj?.activities?.length && context.lastRevision.lastSuggestedPlace) {
      const matchIdx = targetDayObj.activities.findIndex(a =>
        normalizedText(a.place || a.title) === normalizedText(context.lastRevision.lastSuggestedPlace)
      );
      if (matchIdx >= 0) activityIndex = matchIdx;
    }
  }

  // Detect multi-day explicit request (including cross-day move_day / swap!)
  let days = null;
  if (asksMoveOrSwap) {
    const pair = [...new Set([moveSourceDay, moveTargetDay, ...allDayMatches].filter(Boolean))].sort((a, b) => a - b);
    if (pair.length >= 2) {
      days = pair;
      day = pair[0];
    }
  } else if (multiDayHint && draft.days.length > 1) {
    days = draft.days.map((_, idx) => idx + 1);
    day = day || 1;
  } else if (!day && operation === 'reorder' && draft.days.length > 1) {
    days = draft.days.map((_, idx) => idx + 1);
    day = 1;
  } else if (!day && operation === 'budget' && /\b(?:ca nhom|ca doan)\b/.test(text) && draft.days.length > 1 && !/\bngay\b/.test(text)) {
    days = draft.days.map((_, idx) => idx + 1);
    day = 1;
  } else if (!day && operation === 'budget') {
    const highestCostDay = draft.days.reduce((largest, entry, index) => {
      const cost = (entry.activities || []).reduce((sum, act) => sum + (Number(act.estimatedCost) || 0), 0);
      return cost > largest.cost ? { index: index + 1, cost } : largest;
    }, { index: 1, cost: 0 }).index;
    day = highestCostDay;
  }

  // Detect ambiguous pronoun ("đổi chỗ đó", "thay điểm kia") when no day/lastRevision/activity is clear
  const ambiguousRef = /\b(?:cho do|diem do|cho kia|diem kia|quan do|noi do)\b/.test(text) && !day && activityIndex == null && !context.lastRevision?.day;

  return {
    instruction: message,
    day,
    days,
    period: resolvedPeriod,
    activityIndex,
    operation,
    ambiguousRef
  };
}

async function forecastFor(travelData, place, message, preferences) {
  if (!place) return null;
  const parsed = travelData.parseForecastDates(message, place.timezone);
  const dates = parsed || (preferences.startDate ? { startDate: preferences.startDate, endDate: preferences.endDate || preferences.startDate } : {});
  try { return await travelData.getForecast(place, dates); }
  catch { return { status:'unavailable',place,days:[],message:'Chưa xác minh được dự báo cho khoảng ngày này.' }; }
}

function rainAdvice(place, weather, hasDate, activity) {
  const name = place?.name || 'điểm đến';
  const first=weather?.days?.[0];
  const duration=hasDate && first?.precipitationHours!=null ? 'Dự báo ngày '+first.date+' có khoảng '+first.precipitationHours+' giờ có mưa. ' : '';
  const missing = !weather?.days?.length ? (weather?.message || 'Chưa xác minh được dự báo cho chuyến đi.')+' ' : '';
  if (activity) {
    return `Nếu lúc đi trời tạnh hoặc chỉ có mưa nhẹ ngắt quãng, bạn có thể giữ kế hoạch ${activity} và chọn đoạn dễ quay về. Nếu có dông hoặc mưa kéo dài, hãy đổi buổi hoặc ghé một nơi trong nhà ở ${name}. ${duration}${missing}${hasDate ? 'Kiểm tra dự báo theo giờ trước khi ra ngoài.' : 'Bạn định đi ngày nào?'}`;
  }
  return `Nếu chỉ mưa nhẹ và giờ đi linh hoạt, bạn có thể giữ chuyến đi ${name}, dành lúc mưa để ghé bảo tàng hoặc quán cà phê. Nếu hoạt động ngoài trời là mục tiêu chính và dự báo sát ngày cho thấy mưa kéo dài, hãy đổi buổi hoặc đổi ngày trước khi chọn điểm khác. ${duration}${missing}${hasDate ? 'Hãy xem dự báo theo giờ trước khi khởi hành.' : 'Bạn định đi ngày nào?'}`;
}

function forecastReply(weather, place) {
  if (!place) return 'Bạn muốn xem dự báo cho địa điểm nào? Cho mình tên tỉnh, thành phố hoặc điểm tham quan nhé.';
  if (!weather?.days?.length) return weather?.message || `Mình chưa lấy được dự báo cho ${place.name}.`;
  const subject = weather.place?.approximate ? `khu vực gần ${place.name}` : place.name;
  const day=weather.days[0];
  const summary=[day.description,day.rainProbability != null ? 'xác suất mưa '+day.rainProbability+'%' : null].filter(Boolean).join(', ');
  const date = String(day.date || '').split('-').reverse().join('/');
  const sentence = summary ? `${subject} ngày ${date}: ${summary}.` : `Bạn có thể xem dự báo cho ${subject} ở bên dưới.`;
  return [sentence, weather.message].filter(Boolean).join(' ');
}

function createTravelAssistant({ provider = geminiProvider, travelData, itinerary, model } = {}) {
  async function chat(input, ownedTrip) {
    if (typeof input.message !== 'string' || !input.message.trim() || input.message.length > 2000) {
      throw new TravelAiError('CHAT_MESSAGE', 400, 'Nhập một tin nhắn từ 1 đến 2.000 ký tự.');
    }
    const message = input.message.trim();
    const surface = input.surface === 'floating' ? 'floating' : (input.surface === 'planner_inline' ? 'planner_inline' : 'api');
    const role = input.role === 'planner' || surface === 'planner_inline'
      ? 'planner'
      : (input.role === 'assistant' || surface === 'floating' ? 'assistant' : 'legacy_api');
    const text = normalizeColloquial(message);
    const history = historyOf(input.history);
    const requestedContext = input.context || input.tripContext || {};
    const context = role === 'assistant'
      ? { ...requestedContext, tripId: undefined }
      : (ownedTrip && requestedContext.resetTripContext ? { tripId: ownedTrip.id } : requestedContext);
    const service = travelData || require('../../api/services/travel-data');
    const planner = itinerary || createItineraryService({ provider, travelData: service });
    const draft = role === 'assistant' ? null : (ownedTrip || input.draft);
    const pastPreferences = { ...preferencesOf(draft), ...preferencesOf(context.preferences) };
    const explicitPreferences = explicitTripPreferences(message);
    const classified = classifyChatIntent({
      message,
      text,
      role,
      surface,
      draft,
      explicitPreferences
    });
    const explicitCardRequest = classified.explicitSightseeingCardRequest;
    const isAlternativeRegionQuery = classified.isAlternativeRegionQuery;
    const isBackRefComparison = classified.isBackRefComparison;
    const catalogDestinations = typeof service.catalog === 'function' ? ((await service.catalog()).destinations || []) : [];
    const historyMentions = [];
    for (const h of history) {
      historyMentions.push(...extractDiscussedDestinations(h.content, catalogDestinations));
    }
    const currentUserMentions = extractDiscussedDestinations(message, catalogDestinations);
    const baseDiscussed = mergeDiscussedDestinations(
      mergeDiscussedDestinations(context.discussedDestinations || [], context.destination ? [context.destination] : []),
      mergeDiscussedDestinations(historyMentions, currentUserMentions)
    );
    const chatModel = model || resolveChatModel();

    // ═══════════════════════════════════════════════════════════════════════
    // ROLE 2: FLOATING TRAVEL TRIP ASSISTANT (completely isolated from Planner AI)
    // - NEVER reads/modifies trips or drafts, NEVER calls planner.generate / planner.revise
    // - NEVER auto-switches to planning based on keywords like "đi đâu", "2 ngày", "lịch trình"
    // - Guides web usage using exact real UI button labels & routes
    // ═══════════════════════════════════════════════════════════════════════
    if (role === 'assistant') {
      const isWebGuideQuestion = classified.isWebGuideQuestion;
      const isFoodQuestion = classified.isFoodQuestion;
      const isRainGearQuestion = classified.isRainGearQuestion;
      const isStayAreaQuestion = classified.isStayAreaQuestion;
      const isOpinionOnPlace = classified.isOpinionOnPlace;
      const decisionQuestion = classified.decisionQuestion;
      const weatherTopic = classified.weatherTopic;
      const isForecast = classified.isForecast;
      const isTransportQuestion = classified.isTransportQuestion;
      const isPlaceQuestion = classified.isPlaceQuestion;
      const isExplicitCreateCommand = classified.isExplicitCreateCommand;
      const isExplicitEditCommand = classified.isExplicitEditCommand;

      if (isExplicitCreateCommand || isExplicitEditCommand) {
        const isEdit = isExplicitEditCommand && !isExplicitCreateCommand;
        const targetUrl = isEdit ? '/my-trips.html' : '/planner.html';
        const targetLabel = isEdit ? 'Mở Chuyến đi của tôi' : 'Mở trang Lập kế hoạch';
        const replyText = isEdit
          ? 'Mình là Trợ lý Travel Trip (chuyên tư vấn & hướng dẫn dùng web) nên không trực tiếp chỉnh sửa chuyến đi. Để chỉnh lịch trình đã lưu, bạn vào mục “Chuyến đi” → bấm “Tiếp tục chỉnh sửa” (hoặc “Xem & Chỉnh sửa”) rồi dùng khung chat AI Lập lịch trình ngay trong trang đó nhé.'
          : 'Mình là Trợ lý Travel Trip (chuyên tư vấn điểm đến & hướng dẫn dùng web) nên không tự tạo lịch trình tại đây. Để tạo lịch trình chi tiết, bạn mở trang “Lập kế hoạch”, điền điểm đến – thời gian rồi bấm “Nhờ AI gợi ý” nhé.';
        return {
          role: 'assistant',
          intent: 'reply',
          responseType: 'planner_redirect',
          reply: replyText,
          place: null,
          places: [],
          showPlaceCards: false,
          weather: null,
          actions: [{ type: isEdit ? 'open_my_trips' : 'open_planner', label: targetLabel, url: targetUrl }],
          context: {
            ...context,
            tripId: undefined,
            discussedDestinations: baseDiscussed,
            lastIntent: 'planner_redirect',
          },
        };
      }

      // CRITICAL: Never allow `explicitCardRequest` ("cho link") to hijack food/restaurant queries into sightseeing `discoveryTurn`!
      if (explicitCardRequest && !isWebGuideQuestion && !isFoodQuestion) {
        const discovery = await discoveryTurn({ text, service, context, history, preferences: { ...pastPreferences, ...explicitPreferences } });
        if (discovery) {
          const discNames = mergeDiscussedDestinations(baseDiscussed, discovery.place?.name ? [discovery.place.name] : []);
          return {
            ...discovery,
            role: 'assistant',
            context: { ...discovery.context, tripId: undefined, discussedDestinations: discNames },
          };
        }
      }

      let priorPlace = await placeContext(service, context, null);
      if (!priorPlace && !context.destination && !context.placeId) {
        for (const entry of [...history].reverse()) {
          priorPlace = (await service.resolveLocation(entry.content)).place;
          if (priorPlace) break;
        }
      }

      const originPlace = explicitPreferences.startingLocation
        ? (await service.resolveLocation(explicitPreferences.startingLocation, { exact: true })).place
        : (pastPreferences.startingLocation ? (await service.resolveLocation(pastPreferences.startingLocation, { exact: true })).place : null);

      const arrivalPhrase = explicitPreferences.destinations?.[0] || '';
      const resolved = (isAlternativeRegionQuery && !currentUserMentions.length) || isWebGuideQuestion
        ? { status: 'not_found', place: null }
        : await service.resolveLocation(arrivalPhrase || message, { contextPlace: isAlternativeRegionQuery ? null : priorPlace });
      const chosenPlace = resolved.choices?.find(candidate => candidate.id === context.placeId);
      if (resolved.status === 'ambiguous' && !chosenPlace && !isTransportQuestion && !isWebGuideQuestion) {
        return {
          role: 'assistant',
          intent: 'reply',
          responseType: 'text',
          reply: 'Có nhiều địa điểm cùng tên. Bạn muốn hỏi ở tỉnh hoặc thành phố nào?',
          choices: resolved.choices,
          places: [],
          showPlaceCards: false,
          actions: [],
          context: { ...context, tripId: undefined },
        };
      }
      let place = isWebGuideQuestion
        ? null
        : (isAlternativeRegionQuery && !currentUserMentions.length ? null : (resolved.place || chosenPlace || priorPlace));

      const dateRange = isWebGuideQuestion ? null : service.parseForecastDates(message, place?.timezone);
      const hasDate = Boolean(dateRange || pastPreferences.startDate || context.startDate);
      const isRainAdvice = !isWebGuideQuestion && decisionQuestion && (weatherTopic || (context.lastIntent === 'forecast' && /\b(?:di|choi|tham quan|ao mua|mang o|mang du|du che)\b/.test(text)));
      let weather = (isForecast || isRainAdvice) ? await forecastFor(service, place, message, pastPreferences) : null;

      const countMatch = /\b(\d+|mot|hai|ba|bon|nam|sau)\s+(?:diem|noi|cho|lua chon|dia diem)\b/.exec(text);
      const countWords = { mot: 1, hai: 2, ba: 3, bon: 4, nam: 5, sau: 6 };
      const parsedReqCount = countMatch ? (countWords[countMatch[1]] || Number(countMatch[1])) : 6;
      const requestedCount = Math.max(1, Math.min(6, Number.isFinite(parsedReqCount) ? parsedReqCount : 6));
      let places = !isWebGuideQuestion && !isTransportQuestion && !isFoodQuestion && !isStayAreaQuestion && place && isPlaceQuestion
        ? (await service.getRecommendations({
            place,
            interests: [message, ...(isForecast || /\b(?:trong nha|troi mua)\b/.test(text) ? ['trong nhà'] : []), ...toList(pastPreferences.interests)],
            limit: requestedCount,
          })).places.slice(0, requestedCount)
        : [];
      const localFoods = isFoodQuestion && place ? await queryLocalFoodSummary(place) : [];
      const foodLookup = isFoodQuestion
        ? await lookupChatRestaurants({ text, message, place, draft: null, role: 'assistant', service })
        : { place, cards: [], shouldShowCards: false, fallbackReply: null };
      if (foodLookup.place && !place) place = foodLookup.place;
      const realRestaurants = foodLookup.cards.filter(c => c.source !== 'google_maps_search').map(c => ({
        name: c.name,
        mainDish: c.mainDish,
        address: c.display_address,
        openingHours: c.openingHours,
        googleRating: c.googleRating,
        googleMapsDirectionsUrl: c.googleMapsDirectionsUrl
      }));

      let comparisonPlaces = [];
      let namedChoices = [];
      if (!isWebGuideQuestion && decisionQuestion && !isRainAdvice && service.catalog) {
        const { destinations } = await service.catalog();
        const named = destinations.filter(p => (` ${text} `).includes(` ${normalizedText(p.name)} `));
        if (named.length > 1) {
          comparisonPlaces = named;
          namedChoices = named.map(p => p.name);
        } else if (isBackRefComparison && baseDiscussed.length >= 2) {
          const lastTwo = baseDiscussed.slice(-2);
          namedChoices = lastTwo;
          comparisonPlaces = (await Promise.all(lastTwo.map(async name => (await service.resolveLocation(name, { exact: true })).place))).filter(Boolean);
        }
      }
      const candidates = comparisonPlaces.length
        ? (await Promise.all(comparisonPlaces.map(async p => (await service.getRecommendations({ place: p, interests: [message, ...toList(pastPreferences.interests)], limit: 2 })).places))).flat()
        : places;
      const isOpenCompanionDiscovery = Boolean(
        !isWebGuideQuestion && !place && !isForecast && !isTransportQuestion &&
        (isAlternativeRegionQuery || /\b(?:nen di dau|di dau|chon dau|di choi o dau)\b/.test(text))
      );

      let turn;
      try {
        provider.assertConfigured?.(chatModel);
        turn = await provider.generateJson({
          model: chatModel,
          task: 'chat_floating',
          timeoutMs: role === 'planner' ? 45000 : 28000,
          system: FLOATING_ASSISTANT_SYSTEM,
          input: {
            role: 'assistant',
            surface: 'floating',
            message,
            history,
            isWebGuideQuestion,
            isStayAreaQuestion,
            isFoodQuestion,
            isRainGearQuestion,
            knownPlace: place?.name || cleanedText(context.destination, 160) || null,
            discussedDestinations: baseDiscussed,
            excludedDestinations: isAlternativeRegionQuery ? baseDiscussed : [],
            compareChoices: namedChoices,
            routeDetected: explicitPreferences.startingLocation && explicitPreferences.destinations?.length
              ? { from: explicitPreferences.startingLocation, to: explicitPreferences.destinations[0], approxAirKm: haversineKm(originPlace, place) }
              : null,
            preferences: { ...pastPreferences, ...explicitPreferences, ...dateRange },
            forecastDatesRequested: hasDate,
            currentDate: new Intl.DateTimeFormat('en-CA', { timeZone: place?.timezone || 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()),
            localFoods,
            realRestaurants,
            candidates: (isWebGuideQuestion || isTransportQuestion || isFoodQuestion || isStayAreaQuestion) ? [] : compactPlaces(candidates),
            forecast: forecastEvidence(weather),
          },
          schema: turnSchema,
          maxOutputTokens: 2500,
        });
        if (!cleanedText(turn?.reply)) throw invalidModelOutput();
        if (!ASSISTANT_PRESETS.includes(turn.intent)) {
          turn.intent = decisionQuestion ? 'advice' : 'reply';
        }
      } catch (aiErr) {
        console.warn(
          `[Gemini] LOCAL_FALLBACK task=chat_floating requested=${chatModel} code=${aiErr?.code || 'ERROR'} reason=${aiErr?.details?.reason || aiErr?.message || 'Unknown'} (dùng kết quả dự phòng nội bộ)`
        );
        const mergedFallbackPrefs = { ...pastPreferences, ...explicitPreferences };
        if (isWebGuideQuestion) {
          turn = { intent: 'reply', reply: buildWebGuideFallback(text) };
        } else if (isRainGearQuestion && weather?.days?.length) {
          const maxRain = Math.max(...weather.days.map(d => Number(d.rainProbability) || 0));
          const verdict = maxRain >= 50
            ? `Có, bạn nên mang theo áo mưa gọn nhẹ khi đi ${place?.name || 'chuyến này'} vì xác suất mưa dự báo lên tới ${maxRain}%.`
            : maxRain >= 25
              ? `Nên mang phòng một chiếc áo mưa mỏng hoặc ô gọn vì ${place?.name || 'khu vực này'} có xác suất mưa khoảng ${maxRain}%.`
              : `Không bắt buộc mang áo mưa dày vì xác suất mưa dự báo tại ${place?.name || 'điểm đến'} khá thấp (tối đa ${maxRain}%).`;
          turn = { intent: 'advice', reply: verdict };
        } else if (isRainAdvice) {
          turn = { intent: 'advice', reply: rainAdvice(place, weather, hasDate, null) };
        } else if (isFoodQuestion && place) {
          if (foodLookup.fallbackReply) {
            turn = { intent: 'recommend', reply: foodLookup.fallbackReply };
          } else {
            const foodNames = localFoods.slice(0, 4).map(f => f.name);
            turn = {
              intent: 'reply',
              reply: foodNames.length
                ? `Tới ${place.name} thì nên thử ${foodNames.join(', ')}. Mấy món địa phương ở khu trung tâm hoặc quán lâu năm thường chuẩn vị hơn.`
                : `Ở ${place.name}, bạn nên thử các món đặc sản địa phương quanh khu chợ trung tâm hoặc quán bản địa lâu năm.`,
            };
          }
        } else if (isStayAreaQuestion && place) {
          const prof = findSpotProfile(place.name);
          const asksWalk = /\b(?:di bo|tien di bo|cho do|khu do)\b/.test(text);
          if (asksWalk) {
            turn = {
              intent: 'advice',
              reply: prof
                ? `Rất tiện đi bộ nhé! ${prof.stayTip.charAt(0).toUpperCase() + prof.stayTip.slice(1)} — từ đây bạn có thể tản bộ ra bờ sông/phố đi bộ, quán cà phê và hàng ăn buổi tối mà hầu như không cần gọi xe.`
                : `Khu vực trung tâm ${place.name} khá tiện để đi bộ dạo phố, ăn uống buổi tối và ra các điểm gần nhau; còn những điểm xa ngoại ô hơn bạn mới cần đi xe.`,
            };
          } else {
            turn = {
              intent: 'advice',
              reply: prof
                ? `Ở ${place.name}, bạn nên ${prof.stayTip} để đi lại, ăn uống và tham quan các điểm chính thuận tiện nhất.`
                : `Ở ${place.name}, bạn nên chọn khu trung tâm hoặc gần tuyến điểm tham quan chính để đỡ mất thời gian di chuyển và tiện ăn uống buổi tối.`,
            };
          }
        } else if (weather && place) {
          turn = { intent: 'forecast', reply: forecastReply(weather, place), placeName: place.name };
        } else if (isTransportQuestion) {
          turn = {
            intent: 'transport',
            reply: buildTransportFallback(
              explicitPreferences.startingLocation || pastPreferences.startingLocation,
              explicitPreferences.destinations?.[0] || place?.name,
              originPlace,
              place
            ),
            placeName: explicitPreferences.destinations?.[0] || place?.name || '',
            preferences: explicitPreferences,
          };
        } else {
          turn = {
            intent: namedChoices.length >= 2 ? 'compare' : (decisionQuestion ? 'advice' : 'reply'),
            reply: buildNaturalFloatingFallback({
              text,
              place,
              preferences: mergedFallbackPrefs,
              discussedDestinations: baseDiscussed,
              comparisonNames: namedChoices,
              isAlternativeQuery: isAlternativeRegionQuery,
              isOpinionOnPlace,
              isOpenDiscovery: isOpenCompanionDiscovery,
              isPlaceQuestion,
              candidates,
            }),
            placeName: place?.name || '',
          };
        }
      }

      let reply = cleanedText(turn.reply, 4800);
      const weatherRequest = !isWebGuideQuestion && (isRainAdvice || isForecast || (turn.intent === 'forecast' && !isPlaceQuestion && !decisionQuestion));
      if (weatherRequest) {
        weather ||= await forecastFor(service, place, message, { ...pastPreferences, ...explicitPreferences, ...dateRange });
        if (isRainGearQuestion && weather?.days?.length && !/^(?:co|nen|khong)\b/.test(normalizedText(reply))) {
          const maxRain = Math.max(...weather.days.map(d => Number(d.rainProbability) || 0));
          const lead = maxRain >= 50
            ? `Có, bạn nên mang theo áo mưa gọn nhẹ vì xác suất mưa dự báo tại ${place?.name || 'điểm đến'} lên tới ${maxRain}%.`
            : maxRain >= 25
              ? `Nên mang phòng áo mưa mỏng hoặc ô gọn vì xác suất mưa tại ${place?.name || 'điểm đến'} khoảng ${maxRain}%.`
              : `Không bắt buộc mang áo mưa dày vì xác suất mưa dự báo tại ${place?.name || 'điểm đến'} thấp (tối đa ${maxRain}%).`;
          reply = `${lead} ${reply}`;
        } else if (!isRainAdvice && weather) {
          reply = forecastReply(weather, place);
        }
      }

      let showAssistantCards = false;
      if (isFoodQuestion && foodLookup.shouldShowCards && foodLookup.cards.length) {
        places = foodLookup.cards;
        showAssistantCards = true;
      } else if (!explicitCardRequest || isWebGuideQuestion || isStayAreaQuestion || isFoodQuestion || isRainGearQuestion) {
        places = [];
      } else {
        showAssistantCards = places.length > 0;
      }

      const guideActions = [];
      if (isWebGuideQuestion) {
        if (/\b(?:sua|chinh|cap nhat|xoa|bo|doi)\b/.test(text) && /\b(?:da luu|chuyen di|ngay)\b/.test(text)) {
          guideActions.push({ type: 'open_my_trips', label: 'Mở Chuyến đi của tôi', url: '/my-trips.html' });
        } else if (/\b(?:tao|lap|len)\b/.test(text) && /\b(?:lich|ke hoach|chuyen di)\b/.test(text)) {
          guideActions.push({ type: 'open_planner', label: 'Mở trang Lập kế hoạch', url: '/planner.html' });
        }
      }

      const replyMentions = isWebGuideQuestion ? [] : extractDiscussedDestinations(reply, catalogDestinations);
      const nextDiscussedDestinations = mergeDiscussedDestinations(
        mergeDiscussedDestinations(baseDiscussed, place?.name ? [place.name] : []),
        replyMentions
      );
      const mergedPrefs = { ...pastPreferences, ...explicitPreferences, ...(dateRange || {}) };
      const responseType = isWebGuideQuestion ? 'guide'
        : (weather && !isRainAdvice && !isRainGearQuestion) ? 'weather'
        : places.length ? 'places'
        : 'text';

      return {
        role: 'assistant',
        intent: turn.intent,
        responseType,
        reply,
        place: (isWebGuideQuestion || turn.intent === 'transport') ? null : place,
        places,
        showPlaceCards: showAssistantCards,
        weather: (isRainGearQuestion || isWebGuideQuestion) ? null : weather,
        actions: guideActions,
        context: {
          destination: place?.name || cleanedText(context.destination, 160) || null,
          destinationId: place?.destinationId || context.destinationId || null,
          placeId: place?.id || context.placeId || null,
          startingLocation: mergedPrefs.startingLocation || context.startingLocation || null,
          discussedDestinations: nextDiscussedDestinations,
          lastIntent: turn.intent,
          preferences: mergedPrefs,
        },
      };
    }

    // ═══════════════════════════════════════════════════════════════════════
    // ROLE 1: PLANNER AI (inside /planner.html) & LEGACY API COMPATIBILITY
    // ═══════════════════════════════════════════════════════════════════════
    const allowDiscoveryIntercept = role === 'legacy_api' && !classified.isFoodQuestion;
    const discovery = allowDiscoveryIntercept
      ? await discoveryTurn({ text, service, context, history, preferences: { ...pastPreferences, ...explicitPreferences } })
      : null;
    if (discovery) {
      const discNames = mergeDiscussedDestinations(baseDiscussed, discovery.place?.name ? [discovery.place.name] : []);
      return {
        ...discovery,
        context: { ...discovery.context, discussedDestinations: discNames }
      };
    }
    const activityPhrase=/(?:nên|nen)\s+((?:đi|di|ghé|ghe|thăm|tham|dạo|dao)\s+[^?!.]+?)(?:\s+(?:ko|k|không|khong))?[?!.]*$/iu.exec(message)?.[1];
    const isCancelProposal = Boolean(draft?.days?.length && /^(?:(?:minh|toi) )?(?:huy|bo|khong ap dung|bo qua|thoi khong sua|giu nhu cu)(?: (?:de xuat|ban sua|thay doi|phuong an))?(?: (?:nay|do|nhe|di))?$/.test(text));
    if (isCancelProposal) {
      return {
        role,
        intent: 'reply',
        reply: 'Mình đã hủy đề xuất chỉnh sửa vừa rồi và giữ nguyên lịch trình hiện tại của bạn.',
        cancelledProposal: true,
        places: [],
        actions: [],
        context: { ...context, pendingProposal: null }
      };
    }

    const isFoodQuestion = classified.isFoodQuestion;
    const isRainGearQuestion = classified.isRainGearQuestion;
    const isOpinionOnPlace = classified.isOpinionOnPlace;
    const decisionQuestion = classified.decisionQuestion;
    const isAdvisoryQuestion = classified.isAdvisoryQuestion;
    const looksLikeEditCommand = Boolean(draft?.days?.length && !isAdvisoryQuestion && !isFoodQuestion && (
      classified.isPlannerScopedEdit ||
      /\b(?:doi rieng|thay rieng|giu sang|giu quan|them an khuya|bot di bo|cho bo me|an chay|sang chu dau|bo diem cuoi|xoa diem cuoi|bo hoat dong cuoi|xoa hoat dong cuoi|sap xep lai|do di vong|khong thich|rut ngan|keo dai)\b/.test(text)
    ));
    const startManualPlan = role==='planner' && draft?.manualSchedule &&
      draft.days?.length && draft.days.every(d=>!d.activities?.length) &&
      /\b(?:lap|len|tao|xay dung|goi y)\s+(?:giup\s+)?(?:(?:toi|minh)\s+)?(?:lich|ke hoach)\b/.test(text);
    const explicitFullRegen = startManualPlan || Boolean(
      role === 'planner' &&
      /\b(?:tao lai|lap lai|len lai)\s+(?:toan bo|ca|lai tu dau|toan chuyen)\b/.test(text)
    );
    const explicitRevision = looksLikeEditCommand && !explicitFullRegen && !/\bhoat dong (?:thu )?\d+\b/.test(text)
      ? revisionTarget(message, null, draft, context) : null;

    if (explicitRevision?.ambiguousRef) {
      return {
        role,
        intent: 'reply',
        reply: 'Bạn muốn đổi hoạt động cụ thể nào (ngày mấy và buổi nào) trong lịch trình hiện tại?',
        places: [],
        actions: [],
        context
      };
    }

    let priorPlace = await placeContext(service, context, draft);
    if (!priorPlace && !context.destination && !context.placeId && !draft?.destination) {
      for (const entry of [...history].reverse()) {
        if (entry.role !== 'user') continue;
        priorPlace = (await service.resolveLocation(entry.content)).place;
        if (priorPlace) break;
      }
    }

    const planRequest = role === 'planner'
      ? explicitFullRegen
      : /\b(?:lap|len|tao|dat)\s+(?:giup\s+)?(?:toi\s+|minh\s+)?(?:lich|ke hoach)|\b\d{1,2}\s*ngay\s*(?:\d{1,2}\s*dem|\S+\s+ngan sach)/.test(text);
    const shortDurationFollowup = Boolean(
      role === 'legacy_api' &&
      !explicitPreferences.destinations &&
      explicitPreferences.duration &&
      /^(?:(?:minh|toi|di|khoang|tam|cho|giup|lam|lap)\s+){0,3}\d{1,2}\s*ngay(?:\s+\d{1,2}\s*dem)?(?:\s+(?:nha|nhe|di|thoi|ban|a))?$/.test(text) &&
      (priorPlace || pastPreferences.destinations?.length || context.destination)
    );
    const placeQuestion = /\b(?:co gi hay|co gi choi|co gi tham quan|nen an gi|cho nao hay|co gi noi bat|nen ghe dau|ghe dau|goi y \d+ diem)\b/.test(text);
    const isPlan = !decisionQuestion && !isFoodQuestion && (
      planRequest ||
      (role === 'legacy_api' && ((shortDurationFollowup && context.pendingPlan) || (explicitPreferences.destinations && explicitPreferences.duration)))
    ) && !placeQuestion;
    const weatherTopic = isRainGearQuestion || /\b(?:mua|nang nong|bao|ret)\b/.test(normalizedText(message.replace(/mùa/giu,'')));
    const isForecast = weatherTopic || /\b(?:thoi tiet|du bao|troi mua|mua khong|co mua|xac suat mua|nhiet do|weather|rain|forecast)\b/.test(text);
    const isTransportQuestion = !decisionQuestion && !isPlan && !isForecast && !placeQuestion && !isFoodQuestion && !explicitRevision && (
      /\b(?:di chuyen|phuong tien|di bang gi|di xe gi|cach di|cach di chuyen|may bay|tau hoa|xe khach|xe buyt|xe limousine|mat bao lau|bao xa|di tu)\b/.test(text) ||
      Boolean(explicitPreferences.startingLocation && explicitPreferences.destinations?.length)
    );
    const isPlaceQuestion = !isTransportQuestion && !isFoodQuestion && (
      placeQuestion || /\b(?:cho nao|o dau|tham quan|di choi|bai bien|goi y|nen ghe dau|ghe dau|co diem nao hop)\b/.test(text)
    );

    const arrivalPhrase = explicitPreferences.destinations?.[0] ||
      (isPlan ? /(?:^|\s)(?:đi|đến|tới)\s+([^,;!?]+)/iu.exec(message)?.[1] : '');
    const resolved = (isAlternativeRegionQuery && !currentUserMentions.length)
      ? { status: 'not_found', place: null }
      : await service.resolveLocation(arrivalPhrase || message, { contextPlace: isAlternativeRegionQuery ? null : priorPlace });
    const chosenPlace = resolved.choices?.find(candidate => candidate.id === context.placeId);
    if (resolved.status === 'ambiguous' && !chosenPlace && !isTransportQuestion) {
      return { reply: 'Có nhiều địa điểm cùng tên. Bạn muốn hỏi ở tỉnh hoặc thành phố nào?', choices: resolved.choices, places: [], actions: [], context };
    }
    let place = isAlternativeRegionQuery && !currentUserMentions.length
      ? null
      : (resolved.place || chosenPlace || priorPlace);

    // ── ITEM 10: Bare initial exploration ("Tôi muốn đi Hà Giang" / "Mình muốn đi Đà Lạt") ──
    // Ask ONLY 1 brief clarifying question (days & time), attach ZERO place cards, ZERO itinerary!
    const isBareExplore = Boolean(
      resolved.place &&
      !isForecast && !isTransportQuestion && !isFoodQuestion && !isPlaceQuestion && !isPlan && !decisionQuestion && !explicitRevision &&
      !explicitPreferences.duration && !explicitPreferences.startingLocation && !explicitPreferences.budget && !explicitPreferences.interests?.length &&
      !/\?/.test(message) &&
      /^(?:(?:minh|toi|em|chung toi|nhom minh|gia dinh minh)\s+)?(?:dang\s+)?(?:muon|dinh|du dinh|sap|se)?\s*(?:di|den|toi|du lich|di du lich|di choi|ghe)\s+/.test(text) &&
      text.split(/\s+/).length <= 8
    );
    if (isBareExplore) {
      return {
        intent: 'reply',
        responseType: 'clarify',
        reply: `Bạn dự định đi ${resolved.place.name} mấy ngày và khoảng thời gian nào?`,
        place: null,
        places: [],
        showPlaceCards: false,
        weather: null,
        actions: [],
        context: {
          ...context,
          destination: resolved.place.name,
          destinationId: resolved.place.destinationId || null,
          formerCodes: resolved.place.formerProvinceCode ? [resolved.place.formerProvinceCode] : [],
          scopeMode: resolved.place.formerProvinceCode ? 'subset' : 'all',
          placeId: resolved.place.id || null,
          pendingPlan: false,
          offeredPlanner: false,
          lastIntent: 'clarify',
          preferences: {
            ...pastPreferences,
            destinations: [resolved.place.name]
          }
        }
      };
    }

    // ── ITEM 10: Floating chatbox planner handoff (NEVER render multi-day itinerary in tiny popup) ──
    if (surface === 'floating' && isPlan) {
      const mergedPrefs = { ...pastPreferences, ...explicitPreferences };
      const destName = place?.name || mergedPrefs.destinations?.[0] || cleanedText(context.destination, 160) || '';
      if (!destName) {
        return {
          intent: 'reply',
          responseType: 'clarify',
          reply: 'Bạn muốn lập lịch trình đi tỉnh hoặc thành phố nào?',
          place: null,
          places: [],
          showPlaceCards: false,
          weather: null,
          actions: [],
          context: { ...context, pendingPlan: true, offeredPlanner: false, lastIntent: 'clarify', preferences: mergedPrefs }
        };
      }
      const handoff = {
        destination: destName,
        destinations: mergedPrefs.destinations?.length ? mergedPrefs.destinations : [destName],
        destinationId: place?.destinationId || context.destinationId || null,
        formerCodes: place?.formerProvinceCode ? [place.formerProvinceCode] : (context.formerCodes || []),
        scopeMode: (place?.formerProvinceCode || context.formerCodes?.length) ? 'subset' : 'all',
        startingLocation: mergedPrefs.startingLocation || context.startingLocation || '',
        startDate: mergedPrefs.startDate || null,
        endDate: mergedPrefs.endDate || null,
        duration: mergedPrefs.duration || 3,
        participants: mergedPrefs.participants || 2,
        travelStyle: mergedPrefs.travelStyle || '',
        travelStyles: mergedPrefs.travelStyles || (mergedPrefs.travelStyle ? [mergedPrefs.travelStyle] : []),
        interests: mergedPrefs.interests || [],
        budget: mergedPrefs.budget ?? null,
        budgetUnit: mergedPrefs.budgetUnit || 'total',
        notes: mergedPrefs.notes || ''
      };
      const summaryBits = [
        destName,
        handoff.duration ? `${handoff.duration} ngày` : '',
        handoff.travelStyle || (handoff.participants ? `${handoff.participants} người` : '')
      ].filter(Boolean);
      return {
        intent: 'reply',
        responseType: 'handoff_planner',
        reply: `Mình đã tổng hợp sẵn thông tin chuyến ${summaryBits.join(' · ')}. Bạn bấm nút bên dưới để mở trang Lập kế hoạch với ngữ cảnh đã điền sẵn nhé.`,
        place: null,
        places: [],
        showPlaceCards: false,
        weather: null,
        plannerHandoff: handoff,
        actions: [{ type: 'open_planner', label: 'Mở trình lập lịch trình', url: '/planner.html?draft=assistant' }],
        context: {
          ...context,
          destination: destName,
          destinationId: handoff.destinationId,
          formerCodes: handoff.formerCodes,
          scopeMode: handoff.scopeMode,
          placeId: place?.id || context.placeId || null,
          pendingPlan: false,
          offeredPlanner: false,
          lastIntent: 'handoff_planner',
          preferences: mergedPrefs
        }
      };
    }

    const originPlace = explicitPreferences.startingLocation
      ? (await service.resolveLocation(explicitPreferences.startingLocation, { exact: true })).place
      : (pastPreferences.startingLocation ? (await service.resolveLocation(pastPreferences.startingLocation, { exact: true })).place : null);

    const foodInterests = isFoodQuestion ? ['ẩm thực'] : [];
    const dateRange = service.parseForecastDates(message, place?.timezone);
    const hasDate = Boolean(dateRange || pastPreferences.startDate || context.startDate);
    let isRainAdvice = decisionQuestion && (weatherTopic || (context.lastIntent === 'forecast' && /\b(?:di|choi|tham quan|ao mua|mang o|mang du|du che)\b/.test(text)));
    let weather = (isForecast || isRainAdvice) ? await forecastFor(service, place, message, pastPreferences) : null;
    // Parse exact requested place count (e.g. "Gợi ý 3 điểm ở Huế" -> 3; "1 điểm" -> 1)
    const countMatch = /\b(\d+|mot|hai|ba|bon|nam|sau)\s+(?:diem|noi|cho|lua chon|dia diem)\b/.exec(text);
    const countWords = { mot: 1, hai: 2, ba: 3, bon: 4, nam: 5, sau: 6 };
    const parsedReqCount = countMatch ? (countWords[countMatch[1]] || Number(countMatch[1])) : 6;
    const requestedCount = Math.max(1, Math.min(6, Number.isFinite(parsedReqCount) ? parsedReqCount : 6));
    // NEVER fetch sightseeing cards for transport or food-only questions!
    let places = !isTransportQuestion && !isFoodQuestion && place && (isPlaceQuestion || isPlan)
      ? (await service.getRecommendations({
        place,
        interests: [message, ...(isForecast || /\b(?:trong nha|troi mua)\b/.test(text) ? ['trong nhà'] : []), ...toList(pastPreferences.interests)],
        limit: requestedCount
      })).places.slice(0, requestedCount)
      : [];
    const localFoods = isFoodQuestion && place ? await queryLocalFoodSummary(place) : [];
    const plannerFoodLookup = isFoodQuestion
      ? await lookupChatRestaurants({ text, message, place, draft, role, service })
      : { place, cards: [], shouldShowCards: false, fallbackReply: null };
    if (plannerFoodLookup.place && (!place || role === 'planner')) {
      place = plannerFoodLookup.place;
    }
    const realRestaurants = plannerFoodLookup.cards.filter(c => c.source !== 'google_maps_search').map(c => ({
      name: c.name,
      mainDish: c.mainDish,
      address: c.display_address,
      openingHours: c.openingHours,
      googleRating: c.googleRating,
      googleMapsDirectionsUrl: c.googleMapsDirectionsUrl
    }));

    // For planner_inline advisory questions about a specific day (e.g. "Chiều ngày 2 gần đây có điểm nào hợp nếu trời mưa?")
    let inlineDayContext = null;
    if (draft?.days?.length && isAdvisoryQuestion) {
      const targetInfo = revisionTarget(message, null, draft, context);
      const dayObj = targetInfo.day ? draft.days[targetInfo.day - 1] : draft.days[0];
      if (dayObj) {
        inlineDayContext = {
          day: dayObj.day,
          date: dayObj.date || null,
          activities: (dayObj.activities || []).map(a => ({ time: a.time, place: a.place || a.title, address: a.address || '', type: a.type }))
        };
      }
    }

    // Include both sides of a comparison and nearby alternatives for an origin-only question.
    let comparisonPlaces = [];
    let namedChoices = [];
    if (decisionQuestion && !isRainAdvice && service.catalog) {
      const { destinations } = await service.catalog();
      const named = destinations.filter(p => (' '+text+' ').includes(' '+normalizedText(p.name)+' '));
      if (named.length > 1) {
        comparisonPlaces = named;
        namedChoices = named.map(place => place.name);
      } else if (isBackRefComparison && baseDiscussed.length >= 2) {
        const lastTwo = baseDiscussed.slice(-2);
        namedChoices = lastTwo;
        comparisonPlaces = (await Promise.all(lastTwo
          .map(async name => (await service.resolveLocation(name, { exact: true })).place)))
          .filter(Boolean);
      }
      else if (originPlace && /\b(?:gan|gan day|yen tinh|hon khong)\b/.test(text)) {
        comparisonPlaces=destinations.filter(p=>p.id!==originPlace.id && haversineKm(originPlace,p)!=null)
          .sort((a,b)=>haversineKm(originPlace,a)-haversineKm(originPlace,b)).slice(0,4);
      }
    }
    const candidates = comparisonPlaces.length ? (await Promise.all(comparisonPlaces.map(async p=>(await service.getRecommendations({
      place:p,interests:[message,...toList(pastPreferences.interests)],limit:2
    })).places))).flat() : places;
    const isOpenCompanionDiscovery = Boolean(
      surface === 'floating' && !place && !isPlan && !isForecast && !isTransportQuestion &&
      (isAlternativeRegionQuery || /\b(?:nen di dau|di dau|chon dau|di choi o dau)\b/.test(text))
    );
    const floatingPromptAddon = surface === 'floating' ? `
PHONG CÁCH CHATBOX NỔI (RẤT QUAN TRỌNG):
- Hãy trò chuyện tự nhiên bằng tiếng Việt như một người bạn am hiểu du lịch Việt Nam, gần gũi, thẳng thắn, dễ đọc.
- Trả lời thẳng điều người dùng đang cân nhắc ngay câu đầu tiên (ví dụ họ hỏi "Đà Lạt đc k?" thì mở đầu tự nhiên như "Được chứ..." rồi đưa 1–2 chi tiết thực tế về không khí, trải nghiệm hoặc gợi ý khu ở).
- Điều chỉnh độ dài theo câu hỏi: câu hỏi ngắn đáp gọn 2–4 câu mạch lạc; câu so sánh phân tích thẳng ưu/nhược theo tiêu chí người hỏi; câu hỏi thời tiết chỉ trả lời thời tiết.
- KHÔNG ép mỗi lượt phải có tiêu đề, danh sách gạch đầu dòng, lời chào lặp lại ("Chào bạn!") hay câu hỏi kết thúc. Chỉ hỏi lại khi thông tin còn thiếu thực sự ảnh hưởng câu trả lời.
- KHÔNG tự mời lập lịch ở cuối mỗi lượt trò chuyện (chỉ hỗ trợ chuyển sang trang Lập kế hoạch khi người dùng chủ động yêu cầu tạo lịch).
- Tận dụng lịch sử hội thoại, người đi cùng trong preferences (ví dụ Cặp đôi / đi với người yêu), các địa điểm đã bàn trong discussedDestinations và tránh lặp lại các nơi trong excludedDestinations khi người dùng hỏi "các tỉnh khác thì sao?" hay "còn chỗ nào khác?".
- Khi người dùng hỏi so sánh kiểu "giữa hai chỗ đó chỗ nào hợp đi nghỉ hơn?", hãy dựa đúng vào 2 điểm gần nhất trong discussedDestinations/compareChoices để phân tích tự nhiên.
- Có thể nhắc tên địa điểm tự nhiên ngay trong câu văn kèm lý do đáng đi; không tự chèn nút hay danh sách rập khuôn. Không bịa giá vé, giờ mở cửa hay dự báo thời tiết chưa có dữ liệu.` : '';
    const useStructuredCompare = Boolean(namedChoices.length && surface !== 'floating');
    let turn;
    const isDetailsFollowup = Boolean(
      surface === 'floating' &&
      !isPlan && !isForecast && !isTransportQuestion && !isFoodQuestion && !isPlaceQuestion && !decisionQuestion && !explicitRevision &&
      (explicitPreferences.duration || explicitPreferences.travelStyle || explicitPreferences.participants) &&
      (place || context.destination)
    );
    const directPlanReady = Boolean(
      surface !== 'floating' &&
      isPlan && !isForecast && !explicitRevision?.day &&
      (explicitPreferences.duration || pastPreferences.duration) &&
      (place || explicitPreferences.destinations?.length || pastPreferences.destinations?.length || context.destination)
    );
    const chatTask = role === 'planner' ? 'planner_chat' : 'chat';
    const activeTurnModel = role === 'planner' ? (model || resolvePlannerEditModel()) : chatModel;
    const activeTurnFallbacks = role === 'planner' && !model ? resolvePlannerEditFallbackModels() : undefined;
    const currentItinerary = role === 'planner' ? summarizeLiveItinerary(draft) : null;
    try {
      if (explicitRevision?.day && !isForecast) {
        turn = { intent: 'revise', reply: 'Mình sẽ điều chỉnh lịch.' };
      } else if (directPlanReady) {
        turn = { intent: 'generate', reply: 'Mình đang tạo lịch trình theo yêu cầu của bạn.', preferences: explicitPreferences };
      } else {
        provider.assertConfigured?.(activeTurnModel, { task: chatTask });
        turn = await provider.generateJson({
        model: activeTurnModel,
        ...(Array.isArray(activeTurnFallbacks) ? { fallbackModels: activeTurnFallbacks } : {}),
        task: chatTask,
        timeoutMs: role === 'planner' ? 60000 : 28000,
        system: `${role === 'planner' ? PLANNER_CHAT_SYSTEM : SYSTEM}${floatingPromptAddon}
Tin nhắn mới nhất quyết định nhiệm vụ. Lịch sử và bản nháp chỉ cung cấp ngữ cảnh.
- Trả lời thẳng trọng tâm ngay câu đầu tiên, ngắn gọn và dễ quét cho khung chat nhỏ. Với câu hỏi có/không (ví dụ "Có nên mang áo mưa không?"), kết luận Có/Nên hoặc Không ngay câu đầu rồi giải thích ngắn theo dữ liệu thực tế.
- Nếu người dùng hỏi ăn uống (isFoodQuestion=true), CHỈ trả lời món ngon/đặc sản/ẩm thực đúng địa phương (ưu tiên danh sách localFoods), KHÔNG chèn điểm tham quan hay tự lập lịch.
- Nếu người dùng hỏi thời tiết, CHỈ trả lời thời tiết đúng điểm đến và khoảng ngày; KHÔNG chèn điểm tham quan hay gợi ý lập lịch.
- Nếu người dùng đang ở màn lịch trình (currentItinerary hoặc inlineDayContext có dữ liệu) và hỏi nhận xét/tư vấn (ví dụ "Ngày 2 có đi quá nhiều không?", hoạt động vừa chỉnh tay có hợp không, trời mưa nên ghé đâu), hãy đọc chính xác currentItinerary (mọi ngày & mọi hoạt động kể cả mục vừa chỉnh tay) để phân tích và trả lời với intent="advice", TUYỆT ĐỐI KHÔNG tự sửa lịch.
- "advice" khi cần quyết định, "compare" khi cân nhắc nhiều điểm, "cost" khi hỏi chi phí. Mở đầu bằng lựa chọn có điều kiện, lý do và phương án thực tế theo số người, tổng ngân sách, sở thích, điểm xuất phát và thời gian đã biết. Trả đúng số lựa chọn được hỏi.
- Khi so sánh, nêu ưu và nhược của từng nơi theo tiêu chí người dùng. Nếu schema yêu cầu choiceName, chọn một nơi và giải thích trong choiceReason. Phần reply bổ sung ưu nhược điểm cho lựa chọn đó. Không đề nghị lập lịch ở cuối câu tư vấn. Không ghi sở thích hay phương tiện suy đoán vào preferences.
- Nếu lo mưa, cân nhắc mục đích ngoài trời, mưa nhẹ hay kéo dài và ngày đi. Chỉ diễn giải bằng chứng dự báo đúng nơi và ngày. Xác suất mưa không cho biết thời lượng. Khi thiếu ngày, tư vấn trước rồi hỏi ngày. Không đoán giá vé, chỗ trống hoặc dự báo nơi khác.
- Chỉ tạo/sửa bản nháp khi lượt hiện tại yêu cầu hành động đó. Không bao giờ hỏi lại điểm đến, số ngày hoặc đối tượng đi cùng đã có trong preferences. Đọc cả câu và hiểu tiếng Việt không dấu, ny, k/ko/đc.
Phân loại intent chính xác:
- "transport": khi người dùng hỏi cách di chuyển, phương tiện, quãng đường, thời gian đi từ điểm A đến điểm B (ví dụ: "Tôi muốn di chuyển từ Hội An đến TP.HCM"). BẮT BUỘC trả lời trực tiếp các phương án di chuyển phù hợp giữa điểm đi và điểm đến (máy bay / tàu hỏa / xe khách / ô tô kèm ghi chú lịch chạy và giá vé thực tế chưa xác minh trực tiếp). Có thể hỏi tối đa 1 câu ngắn về khung giờ, ngân sách hoặc phương tiện ưu tiên. TUYỆT ĐỐI KHÔNG hỏi "bạn muốn đi mấy ngày" và KHÔNG gợi ý điểm tham quan khi người dùng chỉ đang hỏi cách di chuyển. Luôn điền startingLocation và destinations vào preferences để giữ ngữ cảnh cho lượt sau.
- "recommend": khi hỏi địa điểm tham quan, bãi biển, điểm nổi bật.
- "forecast": khi hỏi thời tiết, mưa nắng, nhiệt độ.
- "generate": CHỈ khi người dùng yêu cầu rõ lập/tạo lịch trình.
- "revise": CHỈ khi muốn chỉnh sửa một phần lịch trình đã có.
- "reply": khi trò chuyện thông thường, chia sẻ thêm thông tin chuyến đi (số ngày, người đi cùng) hoặc hỏi ăn uống/thông tin chung.
Trả placeName chỉ khi tin nhắn nêu rõ nơi người dùng đang hỏi/đi tới (không dùng nơi xuất phát, không đoán từ “ở đó”). Khi người dùng mô tả tuyến, đưa nơi xuất phát vào startingLocation, danh sách điểm đến theo thứ tự vào destinations, nơi kết thúc vào endingLocation, dùng returnToOrigin nếu họ muốn quay về nơi xuất phát. Giữ sở thích đã biết trong context; preferences chỉ chứa dữ kiện mới có căn cứ và ngày ISO YYYY-MM-DD, với ngân sách VND và budgetUnit ('total' cho cả nhóm, 'per_person' cho từng người). Với chỉnh lịch, xuất day, period và operation khi có căn cứ, bỏ trống activityIndex nếu không chỉ rõ. Khi weather hoặc candidates có dữ liệu, dựa vào đó để trả lời; khi thiếu nguồn, nói chưa xác nhận. Câu trả lời ngắn gọn, ưu tiên tiếng Việt có dấu khi người dùng hỏi tiếng Việt.`,
        input: {
          role,
          surface,
          message, history,
          isFoodQuestion,
          isRainGearQuestion,
          isDetailsFollowup,
          knownPlace: place?.name || cleanedText(context.destination, 160),
          discussedDestinations: baseDiscussed,
          excludedDestinations: isAlternativeRegionQuery ? baseDiscussed : [],
          compareChoices: namedChoices,
          routeDetected: explicitPreferences.startingLocation && explicitPreferences.destinations?.length
            ? {
              from: explicitPreferences.startingLocation,
              to: explicitPreferences.destinations[0],
              approxAirKm: haversineKm(originPlace, place)
            }
            : null,
          preferences: { ...pastPreferences,...explicitPreferences,...dateRange },
          pendingPlan: !decisionQuestion && context.pendingPlan === true,
          forecastDatesRequested:hasDate,
          currentDate: new Intl.DateTimeFormat('en-CA', { timeZone: place?.timezone || 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()),
          currentItinerary,
          currentDraft: !decisionQuestion && Array.isArray(draft?.days) ? { duration: draft.days.length, summaries: draft.days.map(day => ({ title: cleanedText(day?.title, 160), date: day?.date })) } : null,
          inlineDayContext,
          localFoods,
          realRestaurants,
          candidates: isTransportQuestion || isFoodQuestion ? [] : compactPlaces(candidates),
          forecast: forecastEvidence(weather)
        },
        schema: useStructuredCompare ? objectSchema({
          ...turnSchema.properties,
          choiceName: { ...string, enum: namedChoices },
          choiceReason: { ...string, description: 'Một lý do ngắn theo tiêu chí người hỏi, dùng sau từ “vì”.' },
          ...Object.fromEntries(namedChoices.map((name, i) => [`option${i + 1}`, {
            ...string, description: `Một câu so sánh cụ thể ưu điểm hoặc hạn chế của ${name} theo tiêu chí người hỏi.`,
          }])),
        }, [...turnSchema.required, 'choiceName', 'choiceReason', ...namedChoices.map((_, i) => `option${i + 1}`)]) : turnSchema,
        maxOutputTokens: 2500,
      });
      }
      if (!cleanedText(turn?.reply) || !presets.includes(turn.intent)) throw invalidModelOutput();
    } catch (aiErr) {
      if (!isRainAdvice && (isPlan || looksLikeEditCommand || (surface !== 'floating' && ['AI_NOT_CONFIGURED', 'AI_INVALID_KEY', 'AI_MODEL_UNAVAILABLE'].includes(aiErr.code)))) {
        throw aiErr;
      }
      console.warn(
        `[Gemini] LOCAL_FALLBACK task=${chatTask} requested=${chatModel} code=${aiErr?.code || 'ERROR'} reason=${aiErr?.details?.reason || aiErr?.message || 'Unknown'} (dùng kết quả dự phòng nội bộ)`
      );
      const mergedFallbackPrefs = { ...pastPreferences, ...explicitPreferences };
      if (isRainGearQuestion && weather?.days?.length) {
        const maxRain = Math.max(...weather.days.map(d => Number(d.rainProbability) || 0));
        const verdict = maxRain >= 50
          ? `Có, bạn nên mang theo áo mưa gọn nhẹ khi đi ${place?.name || 'chuyến này'} vì xác suất mưa dự báo lên tới ${maxRain}%.`
          : maxRain >= 25
            ? `Nên mang phòng một chiếc áo mưa mỏng hoặc ô gọn vì ${place?.name || 'khu vực này'} có xác suất mưa khoảng ${maxRain}%.`
            : `Không bắt buộc mang áo mưa dày vì xác suất mưa dự báo tại ${place?.name || 'điểm đến'} khá thấp (tối đa ${maxRain}%), nhưng vẫn nên xem lại dự báo sát giờ đi.`;
        turn = { intent: 'advice', reply: verdict };
      } else if (isRainAdvice) {
        turn = { intent: 'advice', reply: rainAdvice(place, weather, hasDate, activityPhrase) };
      } else if (isFoodQuestion && place) {
        if (plannerFoodLookup.fallbackReply) {
          turn = { intent: 'recommend', reply: plannerFoodLookup.fallbackReply };
        } else {
          const foodNames = localFoods.slice(0, 4).map(f => f.name);
          turn = {
            intent: 'reply',
            reply: foodNames.length
              ? `Tới ${place.name} thì nên thử ${foodNames.join(', ')}. Mấy món địa phương ở khu chợ trung tâm hoặc quán lâu năm trong phố ăn thường chuẩn vị và dễ chịu hơn.`
              : `Ở ${place.name}, bạn nên thử mấy món đặc sản địa phương quanh khu chợ trung tâm hoặc quán ăn dân bản địa hay ghé.`
          };
        }
      } else if (isDetailsFollowup) {
        const destLabel = place?.name || context.destination;
        const durLabel = explicitPreferences.duration || pastPreferences.duration;
        const styleLabel = explicitPreferences.travelStyle || pastPreferences.travelStyle;
        const bits = [destLabel, durLabel ? `${durLabel} ngày` : '', styleLabel ? `đi ${styleLabel.toLowerCase()}` : ''].filter(Boolean).join(', ');
        turn = {
          intent: 'reply',
          reply: `Mình nhớ rồi — ${bits} là khoảng thời gian khá thoải mái để đi thong thả, kết hợp cảnh đẹp và ăn uống đặc sản ở ${destLabel}. Bạn muốn hỏi thêm về chỗ ở, món ngon hay thời tiết ở đây không?`
        };
      } else if (weather && place) {
        turn = { intent: 'forecast', reply: forecastReply(weather, place), placeName: place.name };
      } else if (isTransportQuestion) {
        turn = {
          intent: 'transport',
          reply: buildTransportFallback(
            explicitPreferences.startingLocation || pastPreferences.startingLocation,
            explicitPreferences.destinations?.[0] || place?.name,
            originPlace,
            place
          ),
          placeName: explicitPreferences.destinations?.[0] || place?.name || '',
          preferences: explicitPreferences
        };
      } else if (surface === 'floating' && (namedChoices.length >= 2 || isAlternativeRegionQuery || isOpinionOnPlace || isOpenCompanionDiscovery)) {
        turn = {
          intent: namedChoices.length >= 2 ? 'compare' : 'advice',
          reply: buildNaturalFloatingFallback({
            text,
            place,
            preferences: mergedFallbackPrefs,
            discussedDestinations: baseDiscussed,
            comparisonNames: namedChoices,
            isAlternativeQuery: isAlternativeRegionQuery,
            isOpinionOnPlace,
            isOpenDiscovery: isOpenCompanionDiscovery,
            isPlaceQuestion,
            candidates
          }),
          placeName: place?.name || ''
        };
      } else if (place && isPlaceQuestion && explicitCardRequest) {
        turn = {
          intent: 'recommend',
          reply: `Ở ${place.name} có mấy điểm này khá đáng ghé, bạn xem thử nhé.`,
          placeName: place.name
        };
      } else if (surface === 'floating') {
        turn = {
          intent: 'reply',
          reply: buildNaturalFloatingFallback({
            text,
            place,
            preferences: mergedFallbackPrefs,
            discussedDestinations: baseDiscussed,
            comparisonNames: namedChoices,
            isAlternativeQuery: isAlternativeRegionQuery,
            isOpinionOnPlace,
            isOpenDiscovery: isOpenCompanionDiscovery,
            isPlaceQuestion,
            candidates
          }),
          placeName: place?.name || ''
        };
      } else if (role === 'planner' && draft?.days?.length) {
        turn = {
          intent: 'advice',
          reply: buildPlannerAnalysisFallback(draft, text),
          placeName: place?.name || draft.destination || '',
        };
      } else if (place && isPlaceQuestion) {
        turn = {
          intent: 'recommend',
          reply: `${place.name} có nhiều điểm tham quan nổi bật. Mình gợi ý một số địa điểm dưới đây để bạn tham khảo.`,
          placeName: place.name
        };
      } else {
        turn = {
          intent: 'reply',
          reply: 'Bạn đang định đi tỉnh nào, đi cùng ai hay muốn hỏi thời tiết, ăn uống ở đâu? Nhắn tự nhiên để mình gợi ý sát nhu cầu nhé.',
          placeName: ''
        };
      }
    }

    if (weatherTopic && ['advice','compare','cost'].includes(turn.intent)) isRainAdvice=true;
    // Guard against intent drift:
    // - Transport questions MUST stay 'transport' and NEVER return sightseeing cards!
    if (isTransportQuestion && turn.intent !== 'revise') {
      turn.intent = 'transport';
      places = [];
    }
    if (isPlan && !isForecast && (!looksLikeEditCommand || explicitFullRegen)) turn.intent='generate';
    // PHẦN 1: When role === 'planner' with active draft, TRUST structured LLM intent='revise'
    // (remove faulty wrongAction downgrade that forced natural Vietnamese edits back to 'advice'!).
    // Only protect pure advice questions ("Ngày 2 có dày quá không?", "Trời mưa thì sao?") from unintended mutation.
    const isPureAdviceGuard = Boolean(
      isOpinionOnPlace && !looksLikeEditCommand &&
      !/\b(?:doi|thay|chinh|sua|them|chen|bo|xoa|chuyen|dua|sap xep|rut ngan|keo dai|giam ngan sach|khong thich)\b/.test(text)
    );
    if (role === 'planner' && draft?.days?.length && looksLikeEditCommand && !explicitFullRegen && !['revise', 'generate'].includes(turn.intent)) {
      turn.intent = 'revise';
    }
    const wrongAction = (turn.intent === 'generate' && !isPlan) ||
      (turn.intent === 'revise' && (
        role !== 'planner'
          ? !looksLikeEditCommand
          : (!draft?.days?.length || isPureAdviceGuard || isFoodQuestion)
      ));
    if (isRainAdvice && (wrongAction || turn.intent==='forecast')) {
      turn={...turn,intent:'advice',reply:rainAdvice(place,weather,hasDate,activityPhrase)};
    } else if (wrongAction) {
      if (role === 'planner' && draft?.days?.length) {
        turn = { ...turn, intent: 'advice', reply: cleanedText(turn.reply, 4800) || buildPlannerAnalysisFallback(draft, text) };
      } else {
        turn={...turn,intent:'reply',reply:'Bạn đang cân nhắc lựa chọn nào cho chuyến đi? Mình có thể so sánh theo mục tiêu và ngân sách của bạn.'};
      }
    }

    let reply = cleanedText(turn.reply, 4800);
    if (namedChoices.includes(turn.choiceName) && cleanedText(turn.choiceReason)) {
      turn.intent = 'compare';
      const reason = cleanedText(turn.choiceReason, 350).replace(/^vì\s+/iu, '').replace(/[.!?]+$/u, '');
      const details = namedChoices.map((name, i) => {
        const note = cleanedText(turn[`option${i + 1}`], 550);
        return note ? `${name}: ${note}` : '';
      });
      reply = `Mình chọn ${turn.choiceName} vì ${reason}.\n\n${details.every(Boolean) ? details.join('\n') : reply}`;
    }
    const weatherRequest = isRainAdvice || isForecast || (turn.intent === 'forecast' && !isPlaceQuestion && !decisionQuestion);
    const explicitPlace = cleanedText(arrivalPhrase || resolved.place?.name || turn.placeName, 160);
    let unresolvedName = '';
    if (explicitPlace && normalizedText(explicitPlace) !== normalizedText(place?.name)) {
      const lookup = typeof service.lookupLocation === 'function' ? await service.lookupLocation(explicitPlace, { contextPlace: priorPlace, exact: true })
        : await service.resolveLocation(explicitPlace, { contextPlace: priorPlace, exact: true });
      if (lookup.status === 'ambiguous' && !isTransportQuestion) {
        return { reply: `Bạn muốn hỏi về ${explicitPlace} ở khu vực nào?`, choices: lookup.choices, places: [], actions: [], context };
      }
      // A landmark can be absent from geocoding. Keep the known city forecast explicitly regional for an outing.
      const useRegionalForecast=!lookup.place && isRainAdvice && activityPhrase && priorPlace && place?.id===priorPlace.id;
      if (useRegionalForecast && weather) weather={...weather,message:[weather.message,
        `Dự báo theo khu vực ${place.name}. Chưa xác minh riêng tại ${explicitPlace}.`].filter(Boolean).join(' ')};
      if (!useRegionalForecast && lookup.place?.id !== place?.id) {
        if (role !== 'planner' || lookup.place) {
          place = lookup.place || null;
          weather = null;
          places = [];
        }
      }
      if (!lookup.place && !place) unresolvedName = explicitPlace;
    }

    const modelPreferences = preferencesOf(turn.preferences);
    if (['advice','compare','cost','recommend'].includes(turn.intent)) {
      for (const key of ['mustVisit','avoid','interests','destinations']) {
        const grounded = (modelPreferences[key] || []).filter(value => text.includes(normalizedText(value)));
        if (grounded.length) modelPreferences[key] = grounded;
        else delete modelPreferences[key];
      }
      for (const key of ['notes','travelPace','travelStyle','transport','startingLocation','endingLocation']) {
        if (modelPreferences[key] && !text.includes(normalizedText(modelPreferences[key]))) delete modelPreferences[key];
      }
    }
    const { destinations: explicitDestinations, ...explicitChanges } = explicitPreferences;
    const keepExplicitRoute = turn.intent === 'generate' || turn.intent === 'transport';
    const changes = {
      ...modelPreferences,
      ...explicitChanges,
      ...(dateRange || {}),
      ...(keepExplicitRoute && explicitDestinations?.length && !(modelPreferences.destinations?.length > 1)
        ? { destinations: explicitDestinations } : {}),
    };
    const preferences = { ...pastPreferences, ...changes };
    if (changes.startDate && !changes.endDate) delete preferences.endDate;
    if (changes.duration && preferences.startDate && !changes.endDate) preferences.endDate = shiftDate(preferences.startDate, changes.duration - 1);
    if (!preferences.duration && preferences.startDate && preferences.endDate) preferences.duration = (Date.parse(preferences.endDate) - Date.parse(preferences.startDate)) / 86400000 + 1;

    if (weatherRequest) {
      weather ||= await forecastFor(service, place, message, preferences);
      // A forecast defaulting to today cannot establish conditions for an undated trip.
      const isIndoorPlaceQuery = /\b(?:co diem nao|diem nao hop|cho nao hop|goi y.*trong nha|trong nha)\b/.test(text);
      if (isRainGearQuestion && weather?.days?.length) {
        turn.intent = 'advice';
        if (!/^(?:co|nen|khong)\b/.test(normalizedText(reply))) {
          const maxRain = Math.max(...weather.days.map(d => Number(d.rainProbability) || 0));
          const lead = maxRain >= 50
            ? `Có, bạn nên mang theo áo mưa gọn nhẹ vì xác suất mưa dự báo tại ${place?.name || 'điểm đến'} lên tới ${maxRain}%.`
            : maxRain >= 25
              ? `Nên mang phòng áo mưa mỏng hoặc ô gọn vì xác suất mưa tại ${place?.name || 'điểm đến'} khoảng ${maxRain}%.`
              : `Không bắt buộc mang áo mưa dày vì xác suất mưa dự báo tại ${place?.name || 'điểm đến'} thấp (tối đa ${maxRain}%).`;
          reply = `${lead} ${reply}`;
        }
      } else if (isRainAdvice && !isIndoorPlaceQuery && (!hasDate || !weather?.days?.length)) {
        reply = rainAdvice(place, weather, hasDate, activityPhrase);
        turn.intent = 'advice';
      }
      if (!isRainAdvice && !isIndoorPlaceQuery) reply = unresolvedName ? `Mình chưa xác định được tọa độ của ${unresolvedName}. Bạn cho mình thêm tỉnh hoặc thành phố nhé.` : forecastReply(weather, place);
      if (place && /\b(?:trong nha|neu mua|troi mua|co diem nao)\b/.test(text) && !isRainGearQuestion) {
        // Strictly filter for indoor places only — never mix outdoor beach/mountain interests into rainy-day suggestions!
        places = (await service.getRecommendations({ place, interests: ['trong nhà'], limit: 4 })).places;
      } else if (!isPlaceQuestion) {
        places = [];
      }
    }
    let showPlannerFoodCards = false;
    if (isFoodQuestion) {
      if (plannerFoodLookup.shouldShowCards && plannerFoodLookup.cards.length) {
        places = plannerFoodLookup.cards;
        showPlannerFoodCards = true;
      } else {
        places = [];
      }
    }
    if (comparisonPlaces.length && !showPlannerFoodCards) places = [];
    if (turn.intent === 'recommend' && !comparisonPlaces.length && !places.length && !unresolvedName && !isFoodQuestion) {
      places = (await service.getRecommendations({ place, interests: [message, ...foodInterests, ...toList(preferences.interests)], limit: requestedCount })).places.slice(0, requestedCount);
    }
    // Strictly suppress sightseeing place cards for non-recommendation intents, while preserving real restaurant cards on food searches!
    if (!showPlannerFoodCards) {
      if (!['recommend', 'forecast', 'advice', 'compare', 'cost'].includes(turn.intent) || isDetailsFollowup || isRainGearQuestion) {
        places = [];
      }
      if (surface === 'floating' && !explicitCardRequest) {
        places = [];
      }
    }

    let nextDraft;
    let pendingPlan = false;
    if (turn.intent === 'generate') {
      const destination = place?.name || unresolvedName || preferences.destinations?.[0] || cleanedText(context.destination || draft?.destination, 160);
      pendingPlan = true;
      if (role==='planner' && draft?.manualSchedule && draft.destinations?.length) {
        // The chat supplies preferences. The open form owns the route and calendar.
        nextDraft=await planner.generate({...preferences,
          startingLocation:draft.startingLocation,destination:draft.destination,destinations:draft.destinations,
          duration:draft.days.length,startDate:draft.startDate,endDate:draft.endDate,
          participants:draft.participants || preferences.participants,returnToOrigin:draft.returnToOrigin,
          transportMode:draft.transportMode,intraCityTransportMode:draft.intraCityTransportMode,
          legTransports:draft.legTransports,travelStyles:draft.travelStyles,mustVisit:draft.mustVisit,
          notes:draft.notes,avoid:draft.avoid || preferences.avoid
        });
        pendingPlan=false;
        reply='Mình đã lập lịch '+nextDraft.duration+' ngày theo hành trình của bạn. Hãy xem trước và chọn Áp dụng.';
      } else if (destination && preferences.duration) {
        const destinations = preferences.destinations?.length > 1 ? preferences.destinations : [destination];
        nextDraft = await planner.generate({ ...preferences, destination, destinations, placeId: place?.id });
        pendingPlan = false;
        reply = `Mình đã tạo bản nháp ${nextDraft.duration} ngày ở ${nextDraft.destination} cho ${nextDraft.participants} người. Bạn có thể xem và chỉnh lịch trước khi lưu.`;
      } else if (!destination) {
        reply = 'Bạn muốn lên lịch đi đâu?';
      } else {
        reply = `Bạn định đi ${destination} mấy ngày?`;
      }
    }
    if (turn.intent === 'revise' && draft?.days?.length) {
      const target = explicitRevision?.day ? explicitRevision : revisionTarget(message, turn.revision, draft, context);
      if (target.ambiguousRef) {
        reply = 'Bạn muốn đổi hoạt động cụ thể nào (ngày mấy và buổi nào) trong lịch trình hiện tại?';
      } else if (target.day || (Array.isArray(target.days) && target.days.length)) {
        try {
          nextDraft = await planner.revise(target, draft, ownedTrip?.daysVersion || draft.daysVersion || null);
          const dayLabel = Array.isArray(target.days) && target.days.length > 1
            ? `các ngày ${target.days.join(', ')}`
            : `ngày ${target.day}`;
          const revReason = cleanedText(nextDraft.revision?.reason, 300);
          reply = revReason
            ? `Đã cập nhật lịch trình ${dayLabel}: ${revReason}`
            : `Đã cập nhật lịch trình ${dayLabel} theo yêu cầu của bạn.`;
          const remaining = nextDraft.revision.remainingSavings;
          if (remaining > 0) reply += ` Phần đã chọn còn thiếu ${new Intl.NumberFormat('vi-VN').format(remaining)} đồng so với mức bạn muốn giảm.`;
        } catch (revErr) {
          if (revErr instanceof TravelAiError && ['SCOPE_CONFLICT', 'AI_SCOPE_VIOLATION', 'PLAN_NO_OPTION', 'PLAN_NO_SAVINGS'].includes(revErr.code)) {
            reply = revErr.message;
          } else {
            throw revErr;
          }
        }
      } else {
        reply = 'Bạn muốn chỉnh ngày nào trong lịch trình? Có thể ghi thêm buổi hoặc tên hoạt động.';
      }
    }

    const actions = nextDraft ? [ownedTrip && nextDraft.revision
      ? { type: 'open_trip', label: 'Mở chuyến đi', url: `/planner.html?id=${ownedTrip.id}` }
      : { type: 'open_planner', label: 'Mở lịch trình', url: '/planner.html' }] : [];
    const lastRevisionMeta = nextDraft?.revision
      ? {
        day: nextDraft.revision.day,
        days: nextDraft.revision.days || [nextDraft.revision.day],
        period: nextDraft.revision.period,
        lastSuggestedPlace: nextDraft.revision.after?.[0]?.place || nextDraft.revision.after?.[0]?.title || null
      }
      : (context.lastRevision || null);
    const offeredPlanner = Boolean(
      surface === 'floating' &&
      !nextDraft &&
      /mở trình lập lịch|trình lập lịch trình|lập lịch trình cho chuyến này|mở trang lập kế hoạch/i.test(reply)
    );
    const replyMentions = extractDiscussedDestinations(reply, catalogDestinations);
    const nextDiscussedDestinations = mergeDiscussedDestinations(
      mergeDiscussedDestinations(baseDiscussed, place?.name ? [place.name] : []),
      replyMentions
    );
    const responseType = nextDraft ? (nextDraft.revision ? 'revision' : 'draft')
      : weather && !isRainAdvice ? 'weather'
      : places.length ? 'places'
      : 'text';
    return {
      role,
      intent: turn.intent,
      responseType,
      reply,
      place: turn.intent === 'transport' ? null : place,
      places,
      showPlaceCards: places.length > 0 && (showPlannerFoodCards || surface !== 'floating' || explicitCardRequest),
      weather: isRainGearQuestion ? null : weather,
      actions,
      ...(nextDraft ? { draft: nextDraft, revision: nextDraft.revision } : {}),
      context: {
        destination: place?.name || unresolvedName || preferences.destinations?.[0] || cleanedText(context.destination || draft?.destination, 160) || null,
        destinationId: place?.destinationId || draft?.destinationId || null,
        formerCodes: place?.formerProvinceCode ? [place.formerProvinceCode] : (draft?.formerCodes || context.formerCodes || []),
        scopeMode: place?.formerProvinceCode ? 'subset' : (draft?.scopeMode || context.scopeMode || 'all'),
        placeId: place?.id || null,
        startingLocation: preferences.startingLocation || context.startingLocation || null,
        tripId: ownedTrip?.id || null,
        pendingPlan,
        offeredPlanner,
        discussedDestinations: nextDiscussedDestinations,
        lastIntent: turn.intent,
        ...(context.recommendations ? { recommendations: context.recommendations } : {}),
        lastRevision: lastRevisionMeta,
        preferences,
      },
    };
  }

  return { chat };
}

module.exports = { createTravelAssistant };
