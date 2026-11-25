'use strict';

const { geminiProvider, TravelAiError, invalidModelOutput } = require('./gemini.service');
const {
  SYSTEM, MAX_DAYS, cleanedText, toList, normalizedText, shiftDate, validDate, objectSchema, amountFromText,
  createItineraryService, forecastEvidence, compactPlaces,
} = require('./itinerary.service');

const presets = ['reply', 'recommend', 'forecast', 'generate', 'revise'];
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
    return content ? [{ role: turn.role, content }] : [];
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
  const route = /(?:^|\s)từ\s+(.+?)\s+(?:đi(?:\s+đến)?|đến|tới|ra|vào|về|→)\s+(.+?)(?=\s+\d{1,2}\s*ngày\b|[,;!?]|$)/iu.exec(message);
  const duration = Number(/\b(\d{1,2})\s*ngay\b/.exec(text)?.[1]);
  const people = /\b(\d{1,2}|mot|hai|ba|bon|nam|sau|bay|tam|chin|muoi)\s*nguoi\b/.exec(text)?.[1];
  const numberWords = { mot: 1, hai: 2, ba: 3, bon: 4, nam: 5, sau: 6, bay: 7, tam: 8, chin: 9, muoi: 10 };
  if (duration >= 1 && duration <= MAX_DAYS) result.duration = duration;
  if (route) {
    result.startingLocation = cleanedText(route[1], 160);
    result.destinations = [cleanedText(route[2], 160)];
  }
  const interests = /(?:^|\s)thích\s+([^,;!?]+)(?=[,;!?]|$)/iu.exec(message)?.[1];
  if (interests) result.interests = toList(interests.split(/\s+và\s+/iu));
  if (people && (Number(people) >= 1 || people in numberWords)) result.participants = numberWords[people] || Number(people);
  if (amount != null && !/\b(giam|bot|tiet kiem)\b/.test(text)) {
    result.budget = amount;
    if (/\b(moi nguoi|mot nguoi|tren nguoi)\b/.test(text)) result.budgetUnit = 'per_person';
    if (/\b(tong|ca nhom|ca chuyen|cho \d{1,2} nguoi)\b/.test(text)) result.budgetUnit = 'total';
  }
  return result;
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

function revisionTarget(message, proposal, draft) {
  const text = normalizedText(message);
  const ordinal = /\bngay\s+(?:thu\s+)?(\d+|mot|hai|ba|tu|bon|nam|sau|bay|tam|chin|muoi)\b/.exec(text)?.[1];
  const weekdays = { mot: 1, hai: 2, ba: 3, tu: 4, bon: 4, nam: 5, sau: 6, bay: 7, tam: 8, chin: 9, muoi: 10 };
  const inferredPeriod = /\b(?:buoi\s+)?(sang|chieu|toi)\s+ngay\b/.exec(text)?.[1]
    || /\bngay\s+(?:thu\s+)?\w+\s+(?:buoi\s+)?(sang|chieu|toi)\b/.exec(text)?.[1];
  const periods = { sang: 'morning', chieu: 'afternoon', toi: 'evening' };
  const operation = /\btrong nha\b/.test(text) ? 'indoor' : /\b(?:giam|bot|tiet kiem)\b/.test(text) ? 'budget' : proposal?.operation;
  const highestCostDay = draft.days.reduce((largest, day, index) => {
    const cost = (day.activities || []).reduce((sum, act) => sum + (Number(act.estimatedCost) || 0), 0);
    return cost > largest.cost ? { index: index + 1, cost } : largest;
  }, { index: 1, cost: 0 }).index;
  return { instruction: message, day: ordinal ? weekdays[ordinal] || Number(ordinal) : proposal?.day || (operation === 'budget' ? highestCostDay : null),
    period: periods[inferredPeriod] || (ordinal ? 'all' : proposal?.period) || 'all', activityIndex: proposal?.activityIndex, operation };
}

async function forecastFor(travelData, place, message, preferences) {
  if (!place) return null;
  const parsed = travelData.parseForecastDates(message, place.timezone);
  const dates = parsed || (preferences.startDate ? { startDate: preferences.startDate, endDate: preferences.endDate || preferences.startDate } : {});
  return travelData.getForecast(place, dates);
}

function forecastReply(weather, place) {
  if (!place) return 'Bạn muốn xem dự báo cho địa điểm nào? Cho mình tên tỉnh, thành phố hoặc điểm tham quan nhé.';
  if (!weather?.days?.length) return weather?.message || `Mình chưa lấy được dự báo cho ${place.name}.`;
  const subject = weather.place?.approximate ? `khu vực gần ${place.name}` : place.name;
  return `Dự báo cho ${subject} từ ${weather.source?.name || 'nhà cung cấp thời tiết'} ở bên dưới.${weather.message ? ` ${weather.message}` : ''}`;
}

function createTravelAssistant({ provider = geminiProvider, travelData, itinerary } = {}) {
  async function chat(input, ownedTrip) {
    if (typeof input.message !== 'string' || !input.message.trim() || input.message.length > 2000) {
      throw new TravelAiError('CHAT_MESSAGE', 400, 'Nhập một tin nhắn từ 1 đến 2.000 ký tự.');
    }
    const message = input.message.trim();
    const text = normalizedText(message);
    const history = historyOf(input.history);
    const requestedContext = input.context || input.tripContext || {};
    const context = ownedTrip && requestedContext.resetTripContext ? { tripId: ownedTrip.id } : requestedContext;
    const service = travelData || require('../../api/services/travel-data');
    const planner = itinerary || createItineraryService({ provider, travelData: service });
    const draft = ownedTrip || input.draft;
    const pastPreferences = { ...preferencesOf(draft), ...preferencesOf(context.preferences) };
    const explicitPreferences = explicitTripPreferences(message);
    const explicitRevision = draft?.days?.length && !/\bhoat dong (?:thu )?\d+\b/.test(text) &&
      /^(?:(?:minh|toi|ban|giup minh) )?(?:doi|thay|chinh|sua|giam|bot)\b/.test(text)
      ? revisionTarget(message, null, draft) : null;
    let priorPlace = await placeContext(service, context, draft);
    if (!priorPlace && !context.destination && !context.placeId && !draft?.destination) {
      for (const entry of [...history].reverse()) {
        if (entry.role !== 'user') continue;
        priorPlace = service.resolveLocation(entry.content).place;
        if (priorPlace) break;
      }
    }
    const planRequest = /\b(?:lap|len|tao|dat)\s+(?:giup\s+)?(?:lich|ke hoach)|\b\d{1,2}\s*ngay\s*(?:\d{1,2}\s*dem|\S+\s+ngan sach)/.test(text);
    const placeQuestion = /\b(?:co gi hay|co gi choi|co gi tham quan|nen an gi|cho nao hay|co gi noi bat)\b/.test(text);
    const isPlan = (planRequest || explicitPreferences.destinations && explicitPreferences.duration) && !placeQuestion;
    const arrivalPhrase = explicitPreferences.destinations?.[0] ||
      (isPlan ? /(?:^|\s)(?:đi|đến|tới)\s+([^,;!?]+)/iu.exec(message)?.[1] : '');
    const resolved = service.resolveLocation(arrivalPhrase || message, { contextPlace: priorPlace });
    const chosenPlace = resolved.choices?.find(candidate => candidate.id === context.placeId);
    if (resolved.status === 'ambiguous' && !chosenPlace) {
      return { reply: 'Có nhiều địa điểm cùng tên. Bạn muốn hỏi ở tỉnh hoặc thành phố nào?', choices: resolved.choices, places: [], actions: [], context };
    }
    let place = resolved.place || chosenPlace || priorPlace;
    const isForecast = /\b(?:thoi tiet|du bao|troi mua|mua khong|co mua|xac suat mua|nhiet do|weather|rain|forecast)\b/.test(text);
    const isPlaceQuestion = placeQuestion || /\b(?:cho nao|o dau|tham quan|di choi|bai bien|goi y|an gi|quan an|phuong tien|di chuyen)\b/.test(text);
    const foodInterests = /\b(?:an gi|quan an|mon an)\b/.test(text) ? ['ẩm thực'] : [];
    provider.assertConfigured?.();
    let weather = isForecast ? await forecastFor(service, place, message, pastPreferences) : null;
    let places = place && (isPlaceQuestion || isPlan) ? service.getRecommendations({ place, interests: [message, ...foodInterests, ...toList(pastPreferences.interests)], limit: 6 }).places : [];
    let turn;
    try {
      turn = explicitRevision?.day && !isForecast
        ? { intent: 'revise', reply: 'Mình sẽ điều chỉnh lịch.' }
        : await provider.generateJson({
        system: `${SYSTEM}
Phân loại intent. reply cho trò chuyện; recommend cho hỏi gợi ý địa điểm hoặc điểm đến có gì hay; forecast cho dự báo; generate khi người dùng đề nghị lập lịch hoặc mô tả rõ chuyến đi với số ngày và sở thích/ngân sách; revise khi muốn chỉnh một phần lịch đã có. Trả placeName chỉ khi tin nhắn nêu rõ nơi người dùng đang hỏi/đi tới (không dùng nơi xuất phát, không đoán từ “ở đó”). Khi người dùng mô tả tuyến, đưa nơi xuất phát vào startingLocation, danh sách điểm đến theo thứ tự vào destinations, nơi kết thúc vào endingLocation, dùng returnToOrigin nếu họ muốn quay về nơi xuất phát. Giữ sở thích đã biết trong context; preferences chỉ chứa dữ kiện mới có căn cứ và ngày ISO YYYY-MM-DD, với ngân sách VND và budgetUnit ('total' cho cả nhóm, 'per_person' cho từng người). Với chỉnh lịch, xuất day, period và operation khi có căn cứ, bỏ trống activityIndex nếu không chỉ rõ. Hỏi thêm đúng chi tiết cần thiết khi thiếu điểm đến hoặc thời lượng cho lịch, không hỏi lại dữ kiện đã có. Nếu chưa chốt ngày đi, có thể làm lịch theo thứ tự ngày. Khi weather hoặc candidates có dữ liệu, dựa vào đó để trả lời; khi thiếu nguồn, nói chưa xác nhận. Câu trả lời ngắn gọn, ưu tiên tiếng Việt có dấu khi người dùng hỏi tiếng Việt.`,
        input: { message, history, knownPlace: place?.name || cleanedText(context.destination, 160), preferences: pastPreferences,
          pendingPlan: context.pendingPlan === true,
          currentDate: new Intl.DateTimeFormat('en-CA', { timeZone: place?.timezone || 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()),
          currentDraft: Array.isArray(draft?.days) ? { duration: draft.days.length, summaries: draft.days.map(day => ({ title: cleanedText(day?.title, 160), date: day?.date })) } : null,
          candidates: compactPlaces(places), forecast: forecastEvidence(weather) },
        schema: turnSchema,
        maxOutputTokens: 2500,
      });
      if (!cleanedText(turn?.reply) || !presets.includes(turn.intent)) throw invalidModelOutput();
    } catch (aiErr) {
      if (isPlan || context.pendingPlan || draft?.days?.length || ['AI_NOT_CONFIGURED', 'AI_INVALID_KEY', 'AI_MODEL_UNAVAILABLE'].includes(aiErr.code)) {
        throw aiErr;
      }
      console.warn('AI service temporary issue, using smart local fallback:', aiErr.message);
      if (weather && place) {
        turn = { intent: 'forecast', reply: forecastReply(weather, place), placeName: place.name };
      } else if (place) {
        turn = {
          intent: 'recommend',
          reply: `Chào bạn! ${place.name} có rất nhiều điểm tham quan và ẩm thực hấp dẫn. Mình gợi ý một số địa điểm nổi bật dưới đây để bạn tham khảo nhé.`,
          placeName: place.name
        };
      } else {
        turn = {
          intent: 'reply',
          reply: 'Chào bạn! Mình là Trợ lý Travel Trip. Bạn đang lên kế hoạch du lịch hoặc muốn tìm hiểu điểm đến nào ở Việt Nam?',
          placeName: ''
        };
      }
    }

    if (!isForecast && !placeQuestion && turn.intent !== 'revise' && (isPlan || (context.pendingPlan && (place || explicitPreferences.duration)))) turn.intent = 'generate';
    if (placeQuestion && turn.intent === 'generate' && !isPlan) turn.intent = 'recommend';
    let reply = cleanedText(turn.reply, 4800);
    const weatherRequest = isForecast || turn.intent === 'forecast';
    const explicitPlace = cleanedText(arrivalPhrase && explicitPreferences.destinations ? arrivalPhrase : turn.placeName, 160);
    let unresolvedName = '';
    if (explicitPlace && normalizedText(explicitPlace) !== normalizedText(place?.name)) {
      const lookup = typeof service.lookupLocation === 'function' ? await service.lookupLocation(explicitPlace, { contextPlace: priorPlace, exact: true })
        : service.resolveLocation(explicitPlace, { contextPlace: priorPlace, exact: true });
      if (lookup.status === 'ambiguous') {
        return { reply: `Bạn muốn hỏi về ${explicitPlace} ở khu vực nào?`, choices: lookup.choices, places: [], actions: [], context };
      }
      if (lookup.place?.id !== place?.id) {
        place = lookup.place || null;
        weather = null;
        places = [];
      }
      if (!lookup.place && !place) unresolvedName = explicitPlace;
    }

    const modelPreferences = preferencesOf(turn.preferences);
    const { destinations: explicitDestinations, ...explicitChanges } = explicitPreferences;
    const changes = {
      ...modelPreferences,
      ...(turn.intent === 'generate' ? explicitChanges : {}),
      ...(turn.intent === 'generate' && explicitDestinations?.length && !(modelPreferences.destinations?.length > 1)
        ? { destinations: explicitDestinations } : {}),
    };
    const preferences = { ...pastPreferences, ...changes };
    if (changes.startDate && !changes.endDate) delete preferences.endDate;
    if (changes.duration && preferences.startDate && !changes.endDate) preferences.endDate = shiftDate(preferences.startDate, changes.duration - 1);
    if (!preferences.duration && preferences.startDate && preferences.endDate) preferences.duration = (Date.parse(preferences.endDate) - Date.parse(preferences.startDate)) / 86400000 + 1;

    if (weatherRequest) {
      weather ||= await forecastFor(service, place, message, preferences);
      reply = unresolvedName ? `Mình chưa xác định được tọa độ của ${unresolvedName}. Bạn cho mình thêm tỉnh hoặc thành phố nhé.` : forecastReply(weather, place);
      if (place && /\b(?:trong nha|neu mua|troi mua)\b/.test(text)) {
        places = service.getRecommendations({ place, interests: ['trong nhà', ...toList(preferences.interests)], limit: 4 }).places;
      }
    }
    if (turn.intent === 'recommend' && !places.length && !unresolvedName) {
      places = service.getRecommendations({ place, interests: [message, ...foodInterests, ...toList(preferences.interests)], limit: 6 }).places;
      if (places.length) reply = place ? `Mình tìm được các gợi ý dưới đây ở khu vực ${place.name}.` : 'Mình tìm được một vài điểm đến để bạn cân nhắc.';
    }

    let nextDraft;
    let pendingPlan = Boolean(context.pendingPlan);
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
      const target = explicitRevision?.day ? explicitRevision : revisionTarget(message, turn.revision, draft);
      if (target.day) {
        nextDraft = await planner.revise(target, draft, ownedTrip?.daysVersion);
        reply = `Mình đã chuẩn bị bản xem trước cho ngày ${target.day}. Bạn có thể xem chênh lệch chi phí rồi xác nhận.`;
        const remaining = nextDraft.revision.remainingSavings;
        if (remaining > 0) reply += ` Phần đã chọn còn thiếu ${new Intl.NumberFormat('vi-VN').format(remaining)} đồng so với mức bạn muốn giảm.`;
      } else {
        reply = 'Bạn muốn chỉnh ngày nào trong lịch trình? Có thể ghi thêm buổi hoặc tên hoạt động.';
      }
    }

    const actions = nextDraft ? [ownedTrip && nextDraft.revision
      ? { type: 'open_trip', label: 'Mở chuyến đi', url: `/planner.html?id=${ownedTrip.id}` }
      : { type: 'open_planner', label: 'Mở lịch trình', url: '/planner.html' }] : [];
    return {
      reply, place, places, weather, actions,
      ...(nextDraft ? { draft: nextDraft, revision: nextDraft.revision } : {}),
      context: {
        destination: place?.name || unresolvedName || cleanedText(context.destination || draft?.destination, 160) || null,
        destinationId: place?.destinationId || null,
        placeId: place?.id || null,
        tripId: ownedTrip?.id || null,
        pendingPlan,
        preferences,
      },
    };
  }

  return { chat };
}

module.exports = { createTravelAssistant };
