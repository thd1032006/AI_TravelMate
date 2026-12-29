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
    const dests = Array.isArray(input.destinations) && input.destinations.length ? input.destinations : [input.trip.destination];
    if (dests.length >= 2 && dests.some(d => /tuyên quang/i.test(d)) && dests.some(d => /thanh hóa/i.test(d))) {
      const days = input.dates.map((date, index) => {
        const stopName = index === 0 ? dests[0] : dests[1];
        const spot1 = index === 0 ? 'Phố cổ Đồng Văn' : (index === 1 ? 'Thành nhà Hồ' : 'Biển Sầm Sơn');
        const spot2 = index === 0 ? 'Khu di tích Tân Trào' : (index === 1 ? 'Khu bảo tồn thiên nhiên Pù Luông' : 'Khu di tích Lam Kinh');
        return {
          day: index + 1,
          date,
          title: `Chặng ${index + 1}: ${stopName}`,
          destinations: [stopName],
          activities: [
            activity('08:30', spot1, 300000),
            activity('14:30', spot2, 250000),
            activity('19:00', `Bữa tối địa phương tại ${stopName}`, 250000, { type: 'food' })
          ]
        };
      });
      return {
        days,
        estimatedTotal: 800000 * days.length,
        assumptions: ['Lịch trình liên tỉnh dài ngày, cần sắp xếp thời gian di chuyển phù hợp.'],
        budgetSuggestions: ['Tối ưu chặng đường bằng xe khách đêm hoặc tàu hỏa.']
      };
    }
    const hanoi = input.trip.destination === 'Hà Nội';
    const hcm = /hồ chí minh/i.test(input.trip.destination || '');
    const days = input.dates.map((date, index) => ({ day: index + 1, date, title: `Khám phá ${input.trip.destination}`,
      activities: [activity('09:00', hanoi ? 'Hồ Hoàn Kiếm' : (hcm ? 'Dinh Độc Lập' : 'Bãi biển Mỹ Khê'), 450000),
        activity('14:30', hanoi ? 'Văn Miếu – Quốc Tử Giám' : (hcm ? 'Chợ Bến Thành' : 'Bán đảo Sơn Trà'), 400000),
        activity('19:00', `Bữa tối ở ${input.trip.destination}`, 350000, { type: 'food' })] }));
    return { days, estimatedTotal: 1200000 * days.length, assumptions: ['Chi phí ước tính cho cả nhóm, chưa gồm vé Hà Nội – Đà Nẵng.'],
      budgetSuggestions: ['Ưu tiên xe buýt và chọn bữa ăn địa phương.'] };
  }
  const message = input.message || '';
  if (message.includes('1+1')) return { reply: '1 + 1 = 2. Hôm nay bạn muốn mình gợi ý chỗ đi chơi ở đâu?', intent: 'reply' };
  if (/di chuyển.*hội an.*hồ chí minh/i.test(message)) {
    return {
      reply: 'Từ Hội An đến TP. Hồ Chí Minh, bạn đi xe khoảng 30 km ra sân bay Đà Nẵng rồi bay thẳng vào Tân Sơn Nhất (~1 giờ 25 phút), hoặc đi tàu SE từ ga Đà Nẵng vào ga Sài Gòn (~16-18 giờ), hoặc xe khách giường nằm.',
      intent: 'transport',
      placeName: 'Hồ Chí Minh',
      preferences: { startingLocation: 'Hội An', destinations: ['Hồ Chí Minh'] }
    };
  }
  if (/lập lịch giúp tôi 3 ngày/i.test(message)) {
    return {
      reply: 'Mình đã lập lịch trình 3 ngày theo tuyến Hội An đến TP. Hồ Chí Minh cho bạn.',
      intent: 'generate',
      placeName: 'Hồ Chí Minh',
      preferences: { duration: 3 }
    };
  }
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
    if (process.env.TEST_MANUAL_ROUTES && url.host === 'routing.openstreetmap.de') {
      if (url.pathname.includes('routed-bike')) return Response.json({}, {status:503});
      const coordinates=url.pathname.split('/').at(-1).split(';').map(pair=>pair.split(',').map(Number));
      return Response.json({routes:[{geometry:{coordinates},legs:[{distance:7000,duration:1200}]}]});
    }
    if (url.host === 'generativelanguage.googleapis.com') {
      const body = JSON.parse(options.body);
      const input = JSON.parse(body.contents[0].parts[0].text);
      return Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(answer(input)) }] } }] });
    }
    if (url.host === 'api.open-meteo.com') {
      const today = new Date(`${new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date())}T00:00:00Z`);
      const time = Array.from({ length: 16 }, (_, index) => new Date(+today + index * 86400000).toISOString().slice(0, 10));
      const hourlyTime = [];
      const hourlyTemp = [];
      const hourlyRain = [];
      const hourlyCode = [];
      const hourlyIsDay = [];
      time.forEach((d, dayIdx) => {
        for (let h = 0; h < 24; h++) {
          hourlyTime.push(`${d}T${String(h).padStart(2, '0')}:00`);
          hourlyTemp.push(22 + (h % 8) + (dayIdx % 3));
          hourlyRain.push(dayIdx % 2 ? 20 : 60);
          hourlyCode.push(dayIdx % 2 ? 2 : 61);
          hourlyIsDay.push(h >= 6 && h < 18 ? 1 : 0);
        }
      });
      return Response.json({
        timezone: 'Asia/Ho_Chi_Minh',
        current: {
          temperature_2m: 26, weather_code: 2, is_day: 1, apparent_temperature: 27.5,
          relative_humidity_2m: 85, wind_speed_10m: 3.2, surface_pressure: 1018, precipitation: 0
        },
        daily: {
          time,
          sunrise: time.map((d, i) => d + 'T06:' + (10 + i)),
          sunset: time.map((d, i) => d + 'T17:' + (20 + i)),
          uv_index_max: time.map((_, i) => 4 + (i % 5)),
          precipitation_sum: time.map((_, i) => i * 2),
          temperature_2m_min: time.map(() => 22),
          temperature_2m_max: time.map((_, i) => 29 + (i % 3)),
          precipitation_probability_max: time.map((_, index) => index % 2 ? 40 : 65),
          weather_code: time.map((_, index) => index % 2 ? 2 : 61)
        },
        hourly: {
          time: hourlyTime,
          temperature_2m: hourlyTemp,
          apparent_temperature: hourlyTemp.map(t => t + 1),
          relative_humidity_2m: hourlyTime.map((_, i) => i % 24 === 0 ? null : 60 + Math.floor(i / 24)),
          wind_speed_10m: hourlyTime.map((_, i) => 4 + Math.floor(i / 24)),
          surface_pressure: hourlyTime.map((_, i) => 990 + Math.floor(i / 24)),
          visibility: hourlyTime.map((_, i) => 10000 + 1000 * Math.floor(i / 24)),
          precipitation_probability: hourlyRain,
          weather_code: hourlyCode,
          is_day: hourlyIsDay
        }
      });
    }
    if (url.host === 'geocoding-api.open-meteo.com') return Response.json({ results: [] });
    return realFetch(resource, options);
  };
  return realFetch;
}

if (process.env.TRAVEL_TRIP_TEST_MOCK === '1') installAiMock();

module.exports = { answer, activity, installAiMock };
