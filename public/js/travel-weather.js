(function () {
'use strict';

const TIMEZONE = 'Asia/Ho_Chi_Minh';
const SOURCE = { name: 'Open-Meteo', url: 'https://open-meteo.com/en/docs' };
const MAX_DAYS = 16;
const FRESH_MS = 20 * 60_000;
const STALE_MS = 3 * 60 * 60_000;

function normalize(value) {
  return String(value ?? '').toLowerCase().normalize('NFD').replace(/\p{Mark}/gu, '')
    .replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
}

function localDate(now = new Date(), timezone = TIMEZONE) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: timezone }).format(now);
}

function isDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === date;
}

function addDays(date, amount) {
  const parsed = new Date(`${date}T00:00:00Z`);
  parsed.setUTCDate(parsed.getUTCDate() + amount);
  return parsed.toISOString().slice(0, 10);
}

function displayDate(date) {
  return date.split('-').reverse().join('/');
}

function explicitDates(message, today) {
  const dates = [];
  const pattern = /\b(\d{4}-\d{2}-\d{2})\b|\b(?:ngày\s+)?(\d{1,2})\s*(?:\/|\btháng\b)\s*(\d{1,2})(?:(?:\/|\s+năm\s+)(\d{4}))?\b/giu;
  let reference = today;
  for (const match of message.matchAll(pattern)) {
    if (match[1]) {
      if (!isDate(match[1])) continue;
      dates.push(match[1]);
      reference = match[1];
      continue;
    }
    const monthDay = `${match[3].padStart(2, '0')}-${match[2].padStart(2, '0')}`;
    const year = Number(reference.slice(0, 4));
    let date = `${match[4] || year}-${monthDay}`;
    if (!match[4] && date < reference) date = `${year + 1}-${monthDay}`;
    if (!isDate(date)) continue;
    dates.push(date);
    reference = date;
  }
  return dates;
}

function parseForecastDates(message, timezone = TIMEZONE, now = new Date()) {
  const text = normalize(message);
  const today = localDate(now, timezone);
  const dates = explicitDates(String(message ?? ''), today);
  if (dates.length) return { startDate: dates[0], endDate: dates[1] || dates[0] };

  if (/\bcuoi tuan(?: nay)?\b/.test(text) && !/\bcuoi tuan (?:sau|toi)\b/.test(text)) {
    const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
    const saturday = addDays(today, weekday === 0 ? -1 : 6 - weekday);
    return { startDate: weekday === 0 ? today : saturday, endDate: addDays(saturday, 1) };
  }

  const relativeDays = text.match(/\b(\d{1,2}|mot|hai|ba|bon|nam|sau|bay|tam|chin|muoi) ngay (?:toi|sap toi|ke tiep)\b/);
  const words = ['mot', 'hai', 'ba', 'bon', 'nam', 'sau', 'bay', 'tam', 'chin', 'muoi'];
  const count = relativeDays && (Number(relativeDays[1]) || words.indexOf(relativeDays[1]) + 1);
  const tomorrow = /\b(?:ngay mai|mai)(?! chau)\b/.test(text);
  const afterTomorrow = /\b(?:ngay mot|ngay kia)\b/.test(text);
  if (!count && !tomorrow && !afterTomorrow && !/\bhom nay\b/.test(text)) return null;
  const startDate = addDays(today, afterTomorrow ? 2 : tomorrow ? 1 : 0);
  return { startDate, endDate: addDays(startDate, Math.max(1, count || 1) - 1) };
}

const weatherDescriptions = {
  0: 'Trời quang', 1: 'Ít mây', 2: 'Mây rải rác', 3: 'Nhiều mây',
  45: 'Sương mù', 48: 'Sương mù đóng băng',
  51: 'Mưa phùn nhẹ', 53: 'Mưa phùn vừa', 55: 'Mưa phùn dày',
  56: 'Mưa phùn đóng băng nhẹ', 57: 'Mưa phùn đóng băng dày',
  61: 'Mưa nhẹ', 63: 'Mưa vừa', 65: 'Mưa to', 66: 'Mưa đóng băng nhẹ', 67: 'Mưa đóng băng to',
  71: 'Tuyết nhẹ', 73: 'Tuyết vừa', 75: 'Tuyết dày', 77: 'Tuyết hạt',
  80: 'Mưa rào nhẹ', 81: 'Mưa rào vừa', 82: 'Mưa rào to', 85: 'Mưa tuyết nhẹ', 86: 'Mưa tuyết to',
  95: 'Dông', 96: 'Dông kèm mưa đá nhẹ', 99: 'Dông kèm mưa đá mạnh'
};

function numberOrNull(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function boolFromFlag(value) {
  if (value === 1 || value === true) return true;
  if (value === 0 || value === false) return false;
  return null;
}

function weatherCodeInfo(code) {
  if (typeof code !== 'number' || !Number.isInteger(code)) {
    return { code: null, description: null, category: 'unknown' };
  }
  const description = weatherDescriptions[code] || null;
  if (!description) return { code, description: null, category: 'unknown' };
  let category = 'cloudy';
  if (code === 0) category = 'clear';
  else if (code === 1 || code === 2) category = 'partly_cloudy';
  else if (code === 3) category = 'overcast';
  else if (code === 45 || code === 48) category = 'fog';
  else if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) category = 'rain';
  else if ((code >= 71 && code <= 77) || code === 85 || code === 86) category = 'snow';
  else if (code >= 95) category = 'storm';
  return { code, description, category };
}

function forecastDays(daily) {
  if (!Array.isArray(daily?.time)) throw new Error('Ngày dự báo không hợp lệ');
  return daily.time.flatMap((date, index) => {
    if (!isDate(date)) return [];
    const low = numberOrNull(daily.temperature_2m_min?.[index]);
    const high = numberOrNull(daily.temperature_2m_max?.[index]);
    const probability = numberOrNull(daily.precipitation_probability_max?.[index]);
    const rainProbability = probability != null && probability >= 0 && probability <= 100 ? probability : null;
    const rawCode = numberOrNull(daily.weather_code?.[index]);
    const info = weatherCodeInfo(rawCode);
    const description = info.description;
    if (low === null && high === null && rainProbability === null && !description) return [];
    const precipitationSum = numberOrNull(daily.precipitation_sum?.[index]);
    const uvIndexMax = numberOrNull(daily.uv_index_max?.[index]);
    const windSpeedMax = numberOrNull(daily.wind_speed_10m_max?.[index]);
    const sunrise = typeof daily.sunrise?.[index] === 'string' ? daily.sunrise[index] : null;
    const sunset = typeof daily.sunset?.[index] === 'string' ? daily.sunset[index] : null;
    return [{
      date,
      low,
      high,
      rainProbability,
      description,
      weatherCode: info.code,
      weather_code: info.code,
      category: info.category,
      precipitationSum,
      precipitationHours: numberOrNull(daily.precipitation_hours?.[index]),
      uvIndexMax,
      windSpeedMax,
      sunrise,
      sunset
    }];
  }).sort((a, b) => a.date.localeCompare(b.date));
}

function parseCurrentWeather(current, todayDay = null) {
  if (!current || typeof current !== 'object') return null;
  const rawCode = numberOrNull(current.weather_code);
  const info = weatherCodeInfo(rawCode);
  const isDay = boolFromFlag(current.is_day);
  const temp = numberOrNull(current.temperature_2m);
  const feelsLike = numberOrNull(current.apparent_temperature);
  const humidity = numberOrNull(current.relative_humidity_2m);
  const windSpeed = numberOrNull(current.wind_speed_10m);
  const windDirection = numberOrNull(current.wind_direction_10m);
  const precipitation = numberOrNull(current.precipitation);
  const pressure = numberOrNull(current.surface_pressure);
  const cloudCover = numberOrNull(current.cloud_cover);
  const visibility = numberOrNull(current.visibility);
  const uvIndex = numberOrNull(current.uv_index);
  if (temp === null && info.code === null && humidity === null && windSpeed === null) return null;
  return {
    time: typeof current.time === 'string' ? current.time : null,
    temperature: temp,
    apparentTemperature: feelsLike,
    humidity,
    windSpeed,
    windDirection,
    precipitation,
    pressure,
    cloudCover,
    visibility,
    uvIndex,
    weatherCode: info.code,
    weather_code: info.code,
    category: info.category,
    description: info.description,
    isDay,
    is_day: isDay === null ? null : (isDay ? 1 : 0),
    sunrise: todayDay?.sunrise || null,
    sunset: todayDay?.sunset || null,
    high: todayDay?.high ?? null,
    low: todayDay?.low ?? null,
    rainProbability: todayDay?.rainProbability ?? null
  };
}

function parseHourlyItem(hourly, i) {
  const time = hourly.time[i];
  if (typeof time !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(time)) return null;
  const rawCode = numberOrNull(hourly.weather_code?.[i]);
  const info = weatherCodeInfo(rawCode);
  const isDay = boolFromFlag(hourly.is_day?.[i]);
  const prob = numberOrNull(hourly.precipitation_probability?.[i]);
  return {
    time,
    date: time.slice(0, 10),
    hour: time.slice(11, 16),
    temperature: numberOrNull(hourly.temperature_2m?.[i]),
    apparentTemperature: numberOrNull(hourly.apparent_temperature?.[i]),
    humidity: numberOrNull(hourly.relative_humidity_2m?.[i]),
    windSpeed: numberOrNull(hourly.wind_speed_10m?.[i]),
    pressure: numberOrNull(hourly.surface_pressure?.[i]),
    weatherCode: info.code,
    weather_code: info.code,
    category: info.category,
    description: info.description,
    isDay,
    is_day: isDay === null ? null : (isDay ? 1 : 0),
    rainProbability: prob != null && prob >= 0 && prob <= 100 ? prob : null,
    precipitation: numberOrNull(hourly.precipitation?.[i]),
    uvIndex: numberOrNull(hourly.uv_index?.[i]),
    visibility: numberOrNull(hourly.visibility?.[i])
  };
}

function parseHourlyByDate(hourly) {
  const grouped = {};
  if (!Array.isArray(hourly?.time)) return grouped;
  const seen = new Set();
  for (let i = 0; i < hourly.time.length; i++) {
    const item = parseHourlyItem(hourly, i);
    if (!item || seen.has(item.time)) continue;
    seen.add(item.time);
    if (!grouped[item.date]) grouped[item.date] = [];
    grouped[item.date].push(item);
  }
  for (const date of Object.keys(grouped)) {
    grouped[date].sort((a, b) => a.time.localeCompare(b.time));
  }
  return grouped;
}

function localHourKey(nowIso, timezone) {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23'
  }).format(new Date(nowIso)).replace(' ', 'T');
}

function parseHourlyForecast(hourly, nowIso = null, timezone = TIMEZONE) {
  if (!Array.isArray(hourly?.time)) return [];
  let startIdx = 0;
  if (nowIso) {
    const nowHourKey = localHourKey(nowIso, timezone);
    const found = hourly.time.findIndex(t => typeof t === 'string' && t.slice(0, 13) >= nowHourKey);
    if (found >= 0) startIdx = found;
  }
  const items = [];
  for (let i = startIdx; i < Math.min(hourly.time.length, startIdx + 24); i++) {
    const item = parseHourlyItem(hourly, i);
    if (item) items.push(item);
  }
  return items;
}

function createForecastService({ fetcher = (...args) => fetch(...args), clock = () => new Date(), resolvePoint = async place => place } = {}) {
  const cache = new Map();
  const pending = new Map();

  async function fetchWindow(place, key) {
    const timezone = place.timezone || TIMEZONE;
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.search = new URLSearchParams({
      latitude: place.latitude,
      longitude: place.longitude,
      timezone,
      forecast_days: MAX_DAYS,
      current: 'temperature_2m,apparent_temperature,relative_humidity_2m,is_day,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m',
      hourly: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,surface_pressure,weather_code,precipitation_probability,precipitation,is_day,uv_index,visibility',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,precipitation_hours,sunrise,sunset,uv_index_max,wind_speed_10m_max'
    });
    const response = await fetcher(url, { signal: AbortSignal.timeout(6500) });
    if (!response.ok) throw new Error('Open-Meteo HTTP ' + response.status);
    const payload = await response.json();
    const days = forecastDays(payload.daily);
    if (!days.length) throw new Error('Open-Meteo không trả về ngày dự báo');

    const nowIso = clock().toISOString();
    const hourly = parseHourlyForecast(payload.hourly, nowIso, timezone);
    const hourlyByDate = parseHourlyByDate(payload.hourly);
    const currentHour = typeof payload.current?.time === 'string'
      ? payload.current.time.slice(0, 13) : localHourKey(nowIso, timezone);
    const currentDate = currentHour.slice(0, 10);
    const current = parseCurrentWeather(payload.current, days.find(day => day.date === currentDate));
    const slot = hourlyByDate[currentDate]?.find(item => item.time.slice(0, 13) === currentHour);
    if (current && slot) {
      current.uvIndex ??= slot.uvIndex;
      current.visibility ??= slot.visibility;
    }

    const result = { days, current, hourly, hourlyByDate, timezone, fetchedAt: nowIso };
    cache.delete(key);
    cache.set(key, result);
    if (cache.size > 200) cache.delete(cache.keys().next().value);
    return result;
  }

  return async function getForecast(place, { startDate, endDate } = {}) {
    const base = {
      place, source: SOURCE, days: [], current: null, hourly: [], hourlyByDate: {},
      timezone: place?.timezone || TIMEZONE, fetchedAt: null, firstDate: null, lastDate: null
    };
    if (!place) return { ...base, status: 'unavailable', message: 'Hãy chọn địa điểm để xem dự báo.' };

    const today = localDate(clock(), place.timezone || TIMEZONE);
    const start = startDate ?? today;
    const end = endDate ?? start;
    if (!isDate(start) || !isDate(end) || start > end) {
      return { ...base, status: 'unavailable', message: 'Khoảng ngày dự báo không hợp lệ.' };
    }

    const point = await resolvePoint(place);
    base.place = point;
    if (!Number.isFinite(point.latitude) || !Number.isFinite(point.longitude)) {
      return { ...base, status: 'unavailable', message: `Chưa có tọa độ để tra dự báo cho ${point.name}.` };
    }

    // Mỗi bản ghi cache chứa khoảng dự báo bắt đầu ngày hiện tại tại điểm đến.
    const key = `${point.latitude},${point.longitude}/${point.timezone || TIMEZONE}/${today}`;
    let result = cache.get(key);
    let stale = false;
    if (!result || clock() - Date.parse(result.fetchedAt) >= FRESH_MS) {
      if (!pending.has(key)) pending.set(key, fetchWindow(point, key).finally(() => pending.delete(key)));
      try {
        result = await pending.get(key);
      } catch (error) {
        console.warn("[weather]", error.name, error.cause?.code || error.message);
        stale = Boolean(result && clock() - Date.parse(result.fetchedAt) <= STALE_MS);
        if (!stale) return { ...base, startDate: start, endDate: end, status: 'unavailable', message: 'Chưa lấy được dự báo từ Open-Meteo. Vui lòng thử lại.' };
      }
    }

    const firstDate = result.days[0].date;
    const lastDate = result.days.at(-1).date;
    const allHourlyByDate = result.hourlyByDate || {};
    const hourlyByDate = {};
    const days = result.days
      .filter(day => day.date >= start && day.date <= end)
      .map(day => {
        const slots = Array.isArray(allHourlyByDate[day.date]) ? allHourlyByDate[day.date] : [];
        hourlyByDate[day.date] = slots;
        return {
          ...day,
          hourlyCount: slots.length,
          hasHourly: slots.length > 0
        };
      });
    const requestedDays = 1 + (Date.parse(end) - Date.parse(start)) / 86_400_000;
    const status = days.length === 0 ? 'out_of_range' : days.length < requestedDays ? 'partial' : 'ok';
    const messages = [];
    if (status !== 'ok') messages.push(`Open-Meteo hiện có dự báo từ ${displayDate(firstDate)} đến ${displayDate(lastDate)} tại vị trí này.`);
    if (stale) messages.push('Đang hiển thị dữ liệu đã lưu do chưa thể kết nối lại nguồn dự báo.');
    return {
      ...base,
      days,
      current: result.current || null,
      hourly: result.hourly || [],
      hourlyByDate,
      timezone: result.timezone || TIMEZONE,
      status,
      stale,
      firstDate,
      lastDate,
      startDate: start,
      endDate: end,
      fetchedAt: result.fetchedAt,
      ...(messages.length ? { message: messages.join(' ') } : {})
    };
  };
}

const weather = {
  TIMEZONE, MAX_DAYS, normalize, localDate, isDate, addDays,
  parseForecastDates, parseHourlyByDate, parseHourlyForecast,
  createForecastService, weatherCodeInfo, weatherDescriptions
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = weather;
} else {
  const forecast = createForecastService({
    fetcher: (url, options) => fetch(url, { ...options, credentials: 'omit', referrerPolicy: 'no-referrer' })
  });
  window.recoverWeather = async data => {
    if (data?.status !== 'unavailable' || !data.place || !data.startDate || !data.endDate) return data;
    try {
      return await forecast(data.place, data);
    } catch {
      return data;
    }
  };
}
})();
