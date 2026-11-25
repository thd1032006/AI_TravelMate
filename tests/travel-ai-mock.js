'use strict';

const { randomUUID } = require('node:crypto');

function activity(time, place, estimatedCost, extras = {}) {
  return { time, place, estimatedCost, description: `Trải nghiệm ở ${place}.`, type: 'sightseeing', transport: 'Taxi', walkingMinutes: 10, ...extras };
}

function answer(input) {
  if (input.instruction) {
    const museum = input.trip?.destination === 'Hà Nội' ? 'Bảo tàng Dân tộc học Việt Nam' : 'Bảo tàng Điêu khắc Chăm';
    return { activities: [activity(input.period === 'morning' ? '09:00' : input.period === 'evening' ? '19:00' : '15:30', museum, 120000, { type: 'culture' })],
      budgetSuggestions: ['Chia sẻ chuyến taxi để giảm chi phí.'] };
  }
  if (input.dates) {
    const hanoi = input.trip.destination === 'Hà Nội';
    const days = input.dates.map((date, index) => ({ day: index + 1, date, title: `Khám phá ${input.trip.destination}`,
      activities: [activity('09:00', hanoi ? 'Hồ Hoàn Kiếm' : 'Bãi biển Mỹ Khê', 450000),
        activity('14:30', hanoi ? 'Văn Miếu – Quốc Tử Giám' : 'Bán đảo Sơn Trà', 400000),
        activity('19:00', `Bữa tối ở ${input.trip.destination}`, 350000, { type: 'food' })] }));
    return { days, estimatedTotal: 1200000 * days.length, assumptions: ['Chi phí ước tính cho cả nhóm, chưa gồm vé Hà Nội – Đà Nẵng.'],
      budgetSuggestions: ['Ưu tiên xe buýt và chọn bữa ăn địa phương.'] };
  }
  const message = input.message || '';
  if (message.includes('1+1')) return { reply: '1 + 1 = 2. Hôm nay bạn muốn mình gợi ý chỗ đi chơi ở đâu?', intent: 'reply' };
  if (/3 ngày 2 đêm|tạo lịch/i.test(message)) {
    if (/Nghệ An.*Hà Nội/i.test(message)) {
      return { reply: 'Mình sẽ lập lịch cho bạn.', intent: 'generate', placeName: 'Nghệ An', preferences: {} };
    }
    return { reply: 'Mình sẽ lập lịch cho bạn.', intent: 'generate', placeName: 'Đà Nẵng', preferences: {
      startingLocation: 'Hà Nội', budget: 4000000, budgetUnit: 'total', participants: 2, duration: 3,
      interests: ['biển'], avoid: ['đi bộ nhiều'],
    } };
  }
  if (/đổi|giảm|bớt/i.test(message)) return { reply: 'Mình sẽ điều chỉnh.', intent: 'revise', revision: { day: 2, period: 'afternoon', operation: 'indoor' } };
  if (/mưa|thời tiết|dự báo/i.test(message)) return { reply: 'Đây là dự báo đã tra cứu.', intent: 'forecast' };
  if (/chỗ nào|thích biển/i.test(message)) return { reply: 'Mình tìm được vài điểm gần biển.', intent: 'recommend', placeName: 'Đà Nẵng' };
  return { reply: input.knownPlace ? `Bạn muốn làm gì ở ${input.knownPlace}?` : 'Bạn muốn tìm hiểu điểm đến nào?', intent: 'reply' };
}

function installAiMock() {
  const realFetch = globalThis.fetch;
  process.env.GEMINI_API_KEY = randomUUID();
  globalThis.fetch = async (resource, options) => {
    const url = new URL(String(resource));
    if (url.host === 'generativelanguage.googleapis.com') {
      const body = JSON.parse(options.body);
      const input = JSON.parse(body.contents[0].parts[0].text);
      return Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(answer(input)) }] } }] });
    }
    if (url.host === 'api.open-meteo.com') {
      const today = new Date(`${new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date())}T00:00:00Z`);
      const time = Array.from({ length: 16 }, (_, index) => new Date(+today + index * 86400000).toISOString().slice(0, 10));
      return Response.json({ daily: { time, temperature_2m_min: time.map(() => 22), temperature_2m_max: time.map(() => 29),
        precipitation_probability_max: time.map((_, index) => index % 2 ? 40 : 65), weather_code: time.map(() => 61) } });
    }
    if (url.host === 'geocoding-api.open-meteo.com') return Response.json({ results: [] });
    return realFetch(resource, options);
  };
  return realFetch;
}

if (process.env.TRAVEL_TRIP_TEST_MOCK === '1') installAiMock();

module.exports = { answer, activity, installAiMock };
