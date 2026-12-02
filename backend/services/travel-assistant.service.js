'use strict';

const { geminiProvider, TravelAiError, invalidModelOutput } = require('./gemini.service');
const { discoveryTurn } = require('./discovery.service');
const {
  SYSTEM, MAX_DAYS, cleanedText, toList, normalizedText, shiftDate, validDate, objectSchema, amountFromText,
  createItineraryService, forecastEvidence, compactPlaces,
} = require('./itinerary.service');

const presets = ['reply', 'advice', 'compare', 'cost', 'recommend', 'transport', 'forecast', 'generate', 'revise'];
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

function explicitTripPreferences(message) {
  const text = normalizedText(message);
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
  if (!result.startingLocation && origin) result.startingLocation=cleanedText(origin[1],160);
  if (people && (Number(people) >= 1 || people in numberWords)) result.participants = numberWords[people] || Number(people);
  if (amount != null && !/\b(giam|bot|tiet kiem)\b/.test(text)) {
    result.budget = amount;
    result.budgetUnit = 'total';
    if (/\b(moi nguoi|mot nguoi|tren nguoi)\b/.test(text)) result.budgetUnit = 'per_person';
    if (/\b(tong|ca nhom|ca chuyen|cho \d{1,2} nguoi)\b/.test(text)) result.budgetUnit = 'total';
  }
  return result;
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
  const resolved = travelData.resolveLocation(name, options);
  return resolved.place || null;
}

function revisionTarget(message, proposal, draft, context = {}) {
  const text = normalizedText(message);
  const ordinal = /\bngay\s+(?:thu\s+)?(\d+|mot|hai|ba|tu|bon|nam|sau|bay|tam|chin|muoi)\b/.exec(text)?.[1];
  const firstDayHint = /\b(?:hom dau|ngay dau|dau tien)\b/.test(text);
  const lastDayHint = /\b(?:hom cuoi|ngay cuoi)\b/.test(text);
  const multiDayHint = /\b(?:ca hai ngay|ca 2 ngay|tat ca cac ngay|ca chuyen|toan bo chuyen|moi ngay|cac ngay|ca lich)\b/.test(text);
  const weekdays = { mot: 1, hai: 2, ba: 3, tu: 4, bon: 4, nam: 5, sau: 6, bay: 7, tam: 8, chin: 9, muoi: 10 };

  const keptPeriodMatch = /\bgiu\s+(?:nguyen\s+)?(?:buoi\s+)?(sang|chieu|toi)\b/.exec(text);
  const keptPeriod = keptPeriodMatch?.[1] || null;
  let inferredPeriod = null;
  if (keptPeriod) {
    const otherPeriods = ['sang', 'chieu', 'toi', 'khuya'].filter(p => p !== keptPeriod);
    const otherRx = new RegExp(`\\b(?:buoi\\s+)?(${otherPeriods.join('|')})\\b`);
    inferredPeriod = otherRx.exec(text)?.[1] || null;
  }
  if (!inferredPeriod) {
    inferredPeriod = /\b(?:buoi\s+)?(sang|chieu|toi|khuya)\s+(?:ngay|hom)\b/.exec(text)?.[1]
      || /\b(?:ngay|hom)\s+(?:thu\s+)?\w+\s+(?:buoi\s+)?(sang|chieu|toi|khuya)\b/.exec(text)?.[1]
      || (/\b(?:an khuya|dem khuya|sau 0h|sau nua dem)\b/.test(text) ? 'khuya' : null);
  }
  const periods = { sang: 'morning', chieu: 'afternoon', toi: 'evening', khuya: 'evening' };
  const operation = /\btrong nha\b/.test(text)
    ? 'indoor'
    : /\b(?:giam|bot\s+\d|tiet kiem|re hon|ngan sach|con \d+\s*(?:k|nghin|ngan|trieu|d))\b/.test(text) && !/\bbot di bo\b/.test(text)
      ? 'budget'
      : (proposal?.operation || 'activity');

  // Follow-up reference to last suggested activity ("đổi riêng quán vừa gợi ý" / "giữ quán vừa chọn")
  let activityIndex = proposal?.activityIndex ?? null;
  let day = ordinal ? (weekdays[ordinal] || Number(ordinal))
    : firstDayHint ? 1
    : lastDayHint ? draft.days.length
    : (proposal?.day || null);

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

  // Detect multi-day explicit request (do NOT blindly pick highestCostDay for multi-day or whole-trip requests!)
  let days = null;
  if (multiDayHint && draft.days.length > 1) {
    days = draft.days.map((_, idx) => idx + 1);
    day = day || 1;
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
    period: periods[inferredPeriod] || (ordinal || firstDayHint ? 'all' : proposal?.period) || 'all',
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

function createTravelAssistant({ provider = geminiProvider, travelData, itinerary } = {}) {
  async function chat(input, ownedTrip) {
    if (typeof input.message !== 'string' || !input.message.trim() || input.message.length > 2000) {
      throw new TravelAiError('CHAT_MESSAGE', 400, 'Nhập một tin nhắn từ 1 đến 2.000 ký tự.');
    }
    const message = input.message.trim();
    const text = normalizedText(message).replace(/\b(?:ko|khong|k)\b/g,'khong').replace(/\bdc\b/g,'duoc');
    const history = historyOf(input.history);
    const requestedContext = input.context || input.tripContext || {};
    const context = ownedTrip && requestedContext.resetTripContext ? { tripId: ownedTrip.id } : requestedContext;
    const service = travelData || require('../../api/services/travel-data');
    const planner = itinerary || createItineraryService({ provider, travelData: service });
    const draft = ownedTrip || input.draft;
    const pastPreferences = { ...preferencesOf(draft), ...preferencesOf(context.preferences) };
    const explicitPreferences = explicitTripPreferences(message);
    const discovery = discoveryTurn({ text, service, context, history, preferences:{...pastPreferences,...explicitPreferences} });
    if (discovery) return discovery;
    const activityPhrase=/(?:nên|nen)\s+((?:đi|di|ghé|ghe|thăm|tham|dạo|dao)\s+[^?!.]+?)(?:\s+(?:ko|k|không|khong))?[?!.]*$/iu.exec(message)?.[1];
    const isCancelProposal = Boolean(draft?.days?.length && /^(?:(?:minh|toi) )?(?:huy|bo|khong ap dung|bo qua|thoi khong sua|giu nhu cu)(?: (?:de xuat|ban sua|thay doi|phuong an))?(?: (?:nay|do|nhe|di))?$/.test(text));
    if (isCancelProposal) {
      return {
        intent: 'reply',
        reply: 'Mình đã hủy đề xuất chỉnh sửa vừa rồi và giữ nguyên lịch trình hiện tại của bạn.',
        cancelledProposal: true,
        places: [],
        actions: [],
        context: { ...context, pendingProposal: null }
      };
    }

    const decisionQuestion = /\b(?:nen|dang di|dang de|phan van|can nhac|tu van|loi khuyen|so sanh|tot hon|hop hon|hon khong|cho nao khac|noi nao khac|di dau|chon dau|chi phi|bao nhieu tien)\b/.test(text);
    const isAdvisoryQuestion = decisionQuestion || /^(?:(?:cho hoi|hoi|co nen|tu |tu van|bao xa|mat bao lau|nen di|co gi|o dau|may gio)\b)/.test(text) ||
      (/\?$/.test(message) && !/\b(?:doi|thay|chinh|sua|them|bo |giam|bot|giu)\b/.test(text));
    const looksLikeEditCommand = Boolean(draft?.days?.length && !isAdvisoryQuestion && (
      /^(?:(?:minh|toi|ban|giup minh|hay) )?(?:doi|thay|chinh|sua|them|bo |giam|bot|giu)\b/.test(text) ||
      /\b(?:doi rieng|thay rieng|giu sang|giu quan|them an khuya|bot di bo|cho bo me|an chay|sang chu dau)\b/.test(text)
    ));
    const explicitRevision = looksLikeEditCommand && !/\bhoat dong (?:thu )?\d+\b/.test(text)
      ? revisionTarget(message, null, draft, context) : null;

    if (explicitRevision?.ambiguousRef) {
      return {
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
        priorPlace = service.resolveLocation(entry.content).place;
        if (priorPlace) break;
      }
    }

    const planRequest = /\b(?:lap|len|tao|dat)\s+(?:giup\s+)?(?:toi\s+|minh\s+)?(?:lich|ke hoach)|\b\d{1,2}\s*ngay\s*(?:\d{1,2}\s*dem|\S+\s+ngan sach)/.test(text);
    const shortDurationFollowup = Boolean(
      !explicitPreferences.destinations &&
      explicitPreferences.duration &&
      /^(?:(?:minh|toi|di|khoang|tam|cho|giup|lam|lap)\s+){0,3}\d{1,2}\s*ngay(?:\s+\d{1,2}\s*dem)?(?:\s+(?:nha|nhe|di|thoi|ban|a))?$/.test(text) &&
      (priorPlace || pastPreferences.destinations?.length || context.destination)
    );
    const placeQuestion = /\b(?:co gi hay|co gi choi|co gi tham quan|nen an gi|cho nao hay|co gi noi bat)\b/.test(text);
    const isPlan = !decisionQuestion && (planRequest || (shortDurationFollowup && context.pendingPlan) || (explicitPreferences.destinations && explicitPreferences.duration)) && !placeQuestion;
    const weatherTopic = /\b(?:mua|nang nong|bao|ret)\b/.test(normalizedText(message.replace(/mùa/giu,'')));
    const isForecast = weatherTopic || /\b(?:thoi tiet|du bao|troi mua|mua khong|co mua|xac suat mua|nhiet do|weather|rain|forecast)\b/.test(text);
    const isTransportQuestion = !decisionQuestion && !isPlan && !isForecast && !placeQuestion && !explicitRevision && (
      /\b(?:di chuyen|phuong tien|di bang gi|di xe gi|cach di|cach di chuyen|may bay|tau hoa|xe khach|xe buyt|xe limousine|mat bao lau|bao xa|di tu)\b/.test(text) ||
      Boolean(explicitPreferences.startingLocation && explicitPreferences.destinations?.length)
    );
    const isPlaceQuestion = !isTransportQuestion && (
      placeQuestion || /\b(?:cho nao|o dau|tham quan|di choi|bai bien|goi y|an gi|quan an)\b/.test(text)
    );

    const arrivalPhrase = explicitPreferences.destinations?.[0] ||
      (isPlan ? /(?:^|\s)(?:đi|đến|tới)\s+([^,;!?]+)/iu.exec(message)?.[1] : '');
    const resolved = service.resolveLocation(arrivalPhrase || message, { contextPlace: priorPlace });
    const chosenPlace = resolved.choices?.find(candidate => candidate.id === context.placeId);
    if (resolved.status === 'ambiguous' && !chosenPlace && !isTransportQuestion) {
      return { reply: 'Có nhiều địa điểm cùng tên. Bạn muốn hỏi ở tỉnh hoặc thành phố nào?', choices: resolved.choices, places: [], actions: [], context };
    }
    let place = resolved.place || chosenPlace || priorPlace;
    const originPlace = explicitPreferences.startingLocation
      ? service.resolveLocation(explicitPreferences.startingLocation, { exact: true }).place
      : (pastPreferences.startingLocation ? service.resolveLocation(pastPreferences.startingLocation, { exact: true }).place : null);

    const foodInterests = /\b(?:an gi|quan an|mon an)\b/.test(text) ? ['ẩm thực'] : [];
    const dateRange=service.parseForecastDates(message,place?.timezone);
    const hasDate=Boolean(dateRange || pastPreferences.startDate || context.startDate);
    let isRainAdvice=decisionQuestion && (weatherTopic || (context.lastIntent==='forecast' && /\b(?:di|choi|tham quan)\b/.test(text)));
    let weather = (isForecast || isRainAdvice) ? await forecastFor(service, place, message, pastPreferences) : null;
    // NEVER fetch sightseeing cards for transport questions!
    const requestedCount=/\b(?:mot|1) (?:diem|noi|cho|lua chon|dia diem)\b/.test(text) ? 1 : 6;
    let places = !isTransportQuestion && place && (isPlaceQuestion || isPlan)
      ? service.getRecommendations({ place, interests: [message, ...foodInterests, ...toList(pastPreferences.interests)], limit: requestedCount }).places.slice(0,requestedCount)
      : [];

    // Include both sides of a comparison and nearby alternatives for an origin-only question.
    let comparisonPlaces = [];
    let namedChoices = [];
    if (decisionQuestion && !isRainAdvice && service.catalog) {
      const { destinations } = service.catalog();
      const named = destinations.filter(p => (' '+text+' ').includes(' '+normalizedText(p.name)+' '));
      if (named.length > 1) {
        comparisonPlaces = named;
        namedChoices = named.map(place => place.name);
      }
      else if (originPlace && /\b(?:gan|gan day|yen tinh|hon khong)\b/.test(text)) {
        comparisonPlaces=destinations.filter(p=>p.id!==originPlace.id && haversineKm(originPlace,p)!=null)
          .sort((a,b)=>haversineKm(originPlace,a)-haversineKm(originPlace,b)).slice(0,4);
      }
    }
    const candidates = comparisonPlaces.length ? comparisonPlaces.flatMap(p=>service.getRecommendations({
      place:p,interests:[message,...toList(pastPreferences.interests)],limit:2
    }).places) : places;
    let turn;
    const directPlanReady = Boolean(
      isPlan && !isForecast && !explicitRevision?.day &&
      (explicitPreferences.duration || pastPreferences.duration) &&
      (place || explicitPreferences.destinations?.length || pastPreferences.destinations?.length || context.destination)
    );
    try {
      provider.assertConfigured?.();
      turn = explicitRevision?.day && !isForecast
        ? { intent: 'revise', reply: 'Mình sẽ điều chỉnh lịch.' }
        : directPlanReady
          ? { intent: 'generate', reply: 'Mình đang tạo lịch trình theo yêu cầu của bạn.', preferences: explicitPreferences }
          : await provider.generateJson({
        system: `${SYSTEM}
Tin nhắn mới nhất quyết định nhiệm vụ. Lịch sử và bản nháp chỉ cung cấp ngữ cảnh.
- "advice" khi cần quyết định, "compare" khi cân nhắc nhiều điểm, "cost" khi hỏi chi phí. Mở đầu bằng lựa chọn có điều kiện, lý do và phương án thực tế theo số người, tổng ngân sách, sở thích, điểm xuất phát và thời gian đã biết. Trả đúng số lựa chọn được hỏi.
- Khi so sánh, nêu ưu và nhược của từng nơi theo tiêu chí người dùng. Nếu schema yêu cầu choiceName, chọn một nơi và giải thích trong choiceReason. Phần reply bổ sung ưu nhược điểm cho lựa chọn đó. Không đề nghị lập lịch ở cuối câu tư vấn. Không ghi sở thích hay phương tiện suy đoán vào preferences.
- Nếu lo mưa, cân nhắc mục đích ngoài trời, mưa nhẹ hay kéo dài và ngày đi. Chỉ diễn giải bằng chứng dự báo đúng nơi và ngày. Xác suất mưa không cho biết thời lượng. Khi thiếu ngày, tư vấn trước rồi hỏi ngày. Không đoán giá vé, chỗ trống hoặc dự báo nơi khác.
- Chỉ tạo/sửa bản nháp khi lượt hiện tại yêu cầu hành động đó. Đọc cả câu và hiểu tiếng Việt không dấu, k/ko/đc.
Phân loại intent chính xác:
- "transport": khi người dùng hỏi cách di chuyển, phương tiện, quãng đường, thời gian đi từ điểm A đến điểm B (ví dụ: "Tôi muốn di chuyển từ Hội An đến TP.HCM"). BẮT BUỘC trả lời trực tiếp các phương án di chuyển phù hợp giữa điểm đi và điểm đến (máy bay / tàu hỏa / xe khách / ô tô kèm ghi chú lịch chạy và giá vé thực tế chưa xác minh trực tiếp). Có thể hỏi tối đa 1 câu ngắn về khung giờ, ngân sách hoặc phương tiện ưu tiên. TUYỆT ĐỐI KHÔNG hỏi "bạn muốn đi mấy ngày" và KHÔNG gợi ý điểm tham quan khi người dùng chỉ đang hỏi cách di chuyển. Luôn điền startingLocation và destinations vào preferences để giữ ngữ cảnh cho lượt sau.
- "recommend": khi hỏi địa điểm tham quan, ăn uống, bãi biển, điểm nổi bật.
- "forecast": khi hỏi thời tiết, mưa nắng, nhiệt độ.
- "generate": khi người dùng đề nghị lập lịch hoặc cung cấp số ngày cho điểm đến đã biết.
- "revise": khi muốn chỉnh sửa một phần lịch trình đã có.
- "reply": khi trò chuyện thông thường hoặc câu hỏi chung.
Trả placeName chỉ khi tin nhắn nêu rõ nơi người dùng đang hỏi/đi tới (không dùng nơi xuất phát, không đoán từ “ở đó”). Khi người dùng mô tả tuyến, đưa nơi xuất phát vào startingLocation, danh sách điểm đến theo thứ tự vào destinations, nơi kết thúc vào endingLocation, dùng returnToOrigin nếu họ muốn quay về nơi xuất phát. Giữ sở thích đã biết trong context; preferences chỉ chứa dữ kiện mới có căn cứ và ngày ISO YYYY-MM-DD, với ngân sách VND và budgetUnit ('total' cho cả nhóm, 'per_person' cho từng người). Với chỉnh lịch, xuất day, period và operation khi có căn cứ, bỏ trống activityIndex nếu không chỉ rõ. Hỏi thêm đúng chi tiết cần thiết khi thiếu điểm đến hoặc thời lượng cho lịch, không hỏi lại dữ kiện đã có. Nếu chưa chốt ngày đi, có thể làm lịch theo thứ tự ngày. Khi weather hoặc candidates có dữ liệu, dựa vào đó để trả lời; khi thiếu nguồn, nói chưa xác nhận. Câu trả lời ngắn gọn, ưu tiên tiếng Việt có dấu khi người dùng hỏi tiếng Việt.`,
        input: {
          message, history,
          knownPlace: place?.name || cleanedText(context.destination, 160),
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
          currentDraft: !decisionQuestion && Array.isArray(draft?.days) ? { duration: draft.days.length, summaries: draft.days.map(day => ({ title: cleanedText(day?.title, 160), date: day?.date })) } : null,
          candidates: isTransportQuestion ? [] : compactPlaces(candidates),
          forecast: forecastEvidence(weather)
        },
        schema: namedChoices.length ? objectSchema({
          ...turnSchema.properties,
          choiceName: { ...string, enum: namedChoices },
          choiceReason: { ...string, description: 'Một lý do ngắn theo tiêu chí người hỏi, dùng sau từ “vì”.' },
          ...Object.fromEntries(namedChoices.map((name, i) => [`option${i + 1}`, {
            ...string, description: `Một câu so sánh cụ thể ưu điểm hoặc hạn chế của ${name} theo tiêu chí người hỏi.`,
          }])),
        }, [...turnSchema.required, 'choiceName', 'choiceReason', ...namedChoices.map((_, i) => `option${i + 1}`)]) : turnSchema,
        maxOutputTokens: 2500,
      });
      if (!cleanedText(turn?.reply) || !presets.includes(turn.intent)) throw invalidModelOutput();
    } catch (aiErr) {
      if (!isRainAdvice && (isPlan || looksLikeEditCommand || ['AI_NOT_CONFIGURED', 'AI_INVALID_KEY', 'AI_MODEL_UNAVAILABLE'].includes(aiErr.code))) {
        throw aiErr;
      }
      console.warn('AI service temporary issue, using smart local fallback:', aiErr.message);
      if (isRainAdvice) turn = { intent:'advice',reply:rainAdvice(place,weather,hasDate,activityPhrase) };
      else if (weather && place) {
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
      } else if (place && isPlaceQuestion) {
        turn = {
          intent: 'recommend',
          reply: `Chào bạn! ${place.name} có nhiều điểm tham quan và ẩm thực nổi bật. Mình gợi ý một số địa điểm dưới đây để bạn tham khảo.`,
          placeName: place.name
        };
      } else {
        turn = {
          intent: 'reply',
          reply: 'Chào bạn! Mình là Trợ lý Travel Trip. Bạn đang muốn tìm hiểu cách di chuyển, điểm tham quan hay lập lịch trình du lịch ở đâu tại Việt Nam?',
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
    if (isPlan && !isForecast && !looksLikeEditCommand) turn.intent='generate';
    const wrongAction=(turn.intent==='generate' && !isPlan) || (turn.intent==='revise' && !looksLikeEditCommand);
    if (isRainAdvice && (wrongAction || turn.intent==='forecast')) {
      turn={...turn,intent:'advice',reply:rainAdvice(place,weather,hasDate,activityPhrase)};
    } else if (wrongAction) {
      turn={...turn,intent:'reply',reply:'Bạn đang cân nhắc lựa chọn nào cho chuyến đi? Mình có thể so sánh theo mục tiêu và ngân sách của bạn.'};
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
        : service.resolveLocation(explicitPlace, { contextPlace: priorPlace, exact: true });
      if (lookup.status === 'ambiguous' && !isTransportQuestion) {
        return { reply: `Bạn muốn hỏi về ${explicitPlace} ở khu vực nào?`, choices: lookup.choices, places: [], actions: [], context };
      }
      // A landmark can be absent from geocoding. Keep the known city forecast explicitly regional for an outing.
      const useRegionalForecast=!lookup.place && isRainAdvice && activityPhrase && priorPlace && place?.id===priorPlace.id;
      if (useRegionalForecast && weather) weather={...weather,message:[weather.message,
        `Dự báo theo khu vực ${place.name}. Chưa xác minh riêng tại ${explicitPlace}.`].filter(Boolean).join(' ')};
      if (!useRegionalForecast && lookup.place?.id !== place?.id) {
        place = lookup.place || null;
        weather = null;
        places = [];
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
      if (isRainAdvice && (!hasDate || !weather?.days?.length)) {
        reply=rainAdvice(place,weather,hasDate,activityPhrase);
        turn.intent='advice';
      }
      if (!isRainAdvice) reply = unresolvedName ? `Mình chưa xác định được tọa độ của ${unresolvedName}. Bạn cho mình thêm tỉnh hoặc thành phố nhé.` : forecastReply(weather, place);
      if (place && /\b(?:trong nha|neu mua|troi mua)\b/.test(text)) {
        places = service.getRecommendations({ place, interests: ['trong nhà', ...toList(preferences.interests)], limit: 4 }).places;
      }
    }
    if (comparisonPlaces.length) places=[];
    if (turn.intent === 'recommend' && !comparisonPlaces.length && !places.length && !unresolvedName) {
      places = service.getRecommendations({ place, interests: [message, ...foodInterests, ...toList(preferences.interests)], limit: requestedCount }).places.slice(0,requestedCount);

    }
    // Strictly suppress place cards for non-recommendation intents (transport, reply, generate, revise)
    if (!['recommend', 'forecast','advice','compare','cost'].includes(turn.intent)) {
      places = [];
    }

    let nextDraft;
    let pendingPlan = false;
    if (turn.intent === 'generate') {
      const destination = place?.name || unresolvedName || preferences.destinations?.[0] || cleanedText(context.destination || draft?.destination, 160);
      pendingPlan = true;
      if (destination && preferences.duration) {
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
          reply = `Mình đã chuẩn bị đề xuất chỉnh sửa cho ${dayLabel}. Bạn có thể xem trước–sau, chênh lệch chi phí rồi chọn Áp dụng hoặc Bỏ qua.`;
          const remaining = nextDraft.revision.remainingSavings;
          if (remaining > 0) reply += ` Phần đã chọn còn thiếu ${new Intl.NumberFormat('vi-VN').format(remaining)} đồng so với mức bạn muốn giảm.`;
        } catch (revErr) {
          if (revErr instanceof TravelAiError && ['SCOPE_CONFLICT', 'AI_SCOPE_VIOLATION'].includes(revErr.code)) {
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
    return {
      intent: turn.intent,
      reply,
      place: turn.intent === 'transport' ? null : place,
      places,
      showPlaceCards: places.length > 0,
      weather,
      actions,
      ...(nextDraft ? { draft: nextDraft, revision: nextDraft.revision } : {}),
      context: {
        destination: place?.name || unresolvedName || preferences.destinations?.[0] || cleanedText(context.destination || draft?.destination, 160) || null,
        destinationId: place?.destinationId || draft?.destinationId || null,
        formerCodes: draft?.formerCodes || context.formerCodes || [],
        scopeMode: draft?.scopeMode || context.scopeMode || 'all',
        placeId: place?.id || null,
        startingLocation: preferences.startingLocation || context.startingLocation || null,
        tripId: ownedTrip?.id || null,
        pendingPlan,
        lastIntent: turn.intent,
        ...(context.recommendations ? {recommendations:context.recommendations} : {}),
        lastRevision: lastRevisionMeta,
        preferences,
      },
    };
  }

  return { chat };
}

module.exports = { createTravelAssistant };
