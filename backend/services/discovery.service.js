'use strict';

const { normalizedText, cleanedText } = require('./itinerary.service');

const themes = [
  ['biển', /\b(?:bien|hai dao|bai tam)\b/], ['núi', /\b(?:nui|trekking|cao nguyen)\b/],
  ['thiên nhiên', /\b(?:thien nhien|sinh thai|rung)\b/], ['văn hoá', /\b(?:van hoa|lich su|di san)\b/],
  ['ẩm thực', /\b(?:am thuc|an uong|dac san)\b/], ['đô thị', /\b(?:do thi|kham pha thanh pho)\b/],
  ['nghỉ dưỡng', /\b(?:nghi duong|thu gian)\b/], ['gia đình', /\b(?:gia dinh|tre em)\b/],
];

function list(value, limit) {
  return Array.isArray(value) ? value.slice(-limit) : [];
}

async function discoveryTurn({ text, service, context, history, preferences }) {
  if (!service.catalog || /\b(?:lich trinh|lap lich|goi y lich|ke hoach|ngay \d|\d+ ngay|thoi tiet|du bao|mua|chi phi|ngan sach|trieu|so sanh|co nen|nen khong|nen di dau neu|di chuyen)\b/.test(text)) return;
  const previous = context.recommendations || {};
  const changingRegion = /\b(?:(?:tinh(?: thanh)?|thanh pho|vung|mien) (?:nao )?khac|(?:doi|chuyen|sang) (?:sang )?(?:tinh|thanh pho|vung|mien))\b/.test(text);
  const anotherSpot = /\b(?:cho|noi|diem|dia diem) (?:nao )?(?:khac|nua)\b/.test(text);
  const returning = /\b(?:quay|tro) (?:lai|ve)\b/.test(text);
  const currentThemes = themes.filter(([,pattern])=>pattern.test(text)).map(([name])=>name);
  const shortFollowup = /^(?:(?:ban|ban oi|vay|the|cu|hay|xin|cho minh) )*(?:goi y|gui|tiep tuc|them|ke tiep|gioi thieu)(?: (?:cho minh|giup minh|tiep|di|nua|them|luon|nhe|voi))*$/.test(text);
  const requested = /\b(?:goi y|gioi thieu|muon tham quan|muon kham pha|tham quan o dau|nen ghe dau|nen di dau|ghe dau)\b/.test(text);
  const bareWantToGo = /^(?:(?:minh|toi|em|chung toi)\s+)?(?:dang\s+)?(?:muon|dinh|du dinh)?\s*(?:di|den|toi|du lich|di du lich)\s+/.test(text) && !requested && !anotherSpot && !changingRegion;
  if (bareWantToGo) return;
  if (!(changingRegion || returning || anotherSpot || requested || (shortFollowup && context.lastIntent==='recommend') ||
      (currentThemes.length && /\b(?:muon|thich|tim|du lich|di)\b/.test(text) && !bareWantToGo))) return;
  // Budget comparisons, itineraries and travel advice have their own tool selection.
  if (/\b(?:tot hon|yen tinh hon|gan day|di dau gan|phuong tien|bao lau|bao nhieu|nen doi|vay co dang)\b/.test(text)) return;
  const { destinations, places:catalogPlaces } = await service.catalog();
  if (!Array.isArray(catalogPlaces)) return;
  const originClause = /\b(?:(?:minh|toi|nha minh) (?:dang |song )?o|(?:xuat phat )?tu) (.+?)(?= (?:muon|thich|di|den|tim|goi y|tham quan|quay)|$)/.exec(text);
  const resolve = async query => query ? (await service.resolveLocation(query)).place : null;
  const origin = await resolve(originClause?.[1]);
  const targetText = originClause ? text.replace(originClause[0], '').trim() : text;
  const named = await resolve(targetText);
  const target = destinations.find(d=>d.destinationId===named?.destinationId);
  const previousCards = [...history].reverse().find(m=>m.role==='assistant')?.cards || [];
  const recentIds = list(previous.lastPlaces, 6);
  const recent = catalogPlaces.filter(p=>previousCards.length ? previousCards.includes(p.id) : recentIds.includes(p.id));
  const excluded = new Set(list(previous.excludedRegions, 100).filter(Number.isInteger));
  const seen = new Set([...list(previous.seenPlaces, 1000), ...recent.map(p=>p.id)]);
  let region = target || destinations.find(d=>d.destinationId===previous.regionId);
  if (changingRegion) {
    for(const p of recent) excluded.add(p.destinationId);
    if(region) excluded.add(region.destinationId);
    if(!recent.length && !region && context.lastIntent==='recommend' && context.destinationId) excluded.add(context.destinationId);
    region=target || null;
    if(target) excluded.delete(target.destinationId);
  } else if (target) {
    excluded.delete(target.destinationId);
  } else if (!region && anotherSpot && !previous.lastPlaces && recent.length && recent.every(p=>p.destinationId===recent[0].destinationId)) {
    region=destinations.find(p=>p.destinationId===recent[0].destinationId);
  }
  const interests = currentThemes.length ? currentThemes : returning ? [] :
    list(previous.interests || preferences.interests, 12);
  const countMatch = /\b(\d+|mot|hai|ba|bon|nam|sau)\s+(?:cho|noi|diem|dia diem)\b/.exec(text);
  const countWords = { mot: 1, hai: 2, ba: 3, bon: 4, nam: 5, sau: 6 };
  const parsedCount = countMatch ? (countWords[countMatch[1]] || Number(countMatch[1])) : 3;
  const count = Math.max(1, Math.min(6, Number.isFinite(parsedCount) ? parsedCount : 3));
  const results = (await service.getRecommendations({place:region, interests, limit:count,
    discovery:{excludedRegions:excluded,seenPlaces:seen}})).places;
  const lines = results.map(p=>{
    const reason = cleanedText(p.reason, 500).split(/(?<=[.!?])\s+/)[0] || 'Điểm tham quan trong danh mục địa phương.';
    const short = reason.length>125 ? reason.slice(0,122).replace(/\s+\S*$/,'')+'…' : reason;
    return `${p.name} (${p.destinationName}) — ${short}`;
  });
  if(results.length<count) lines.push('Danh mục hiện có ít lựa chọn phù hợp hơn yêu cầu. Bạn có muốn mở rộng phạm vi không?');
  for(const p of results)seen.add(p.id);
  const startingLocation=origin?.name || preferences.startingLocation || context.startingLocation || null;
  const nextPreferences={...preferences,interests};
  if(startingLocation)nextPreferences.startingLocation=startingLocation;
  if(region)nextPreferences.destinations=[region.name];
  else delete nextPreferences.destinations;
  return {intent:'recommend',reply:lines.join('\n\n'), places:results,showPlaceCards:Boolean(results.length),place:region || null,weather:null,actions:[],
    context:{...context,placeId:region?.id || null,destination:region?.name || null,destinationId:region?.destinationId || null,
      startingLocation,preferences:nextPreferences,lastIntent:'recommend',pendingPlan:false,
      recommendations:{regionId:region?.destinationId || null,interests,excludedRegions:[...excluded],seenPlaces:[...seen],lastPlaces:results.map(p=>p.id)}}};
}
module.exports={discoveryTurn};
