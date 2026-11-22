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
  const tomorrow = /\b(?:ngay mai|mai co mua|mai co nang)\b/.test(text);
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

function forecastDays(daily) {
  if (!Array.isArray(daily?.time)) throw new Error('Ngày dự báo không hợp lệ');
  const numberOrNull = value => Number.isFinite(value) ? value : null;
  return daily.time.flatMap((date, index) => {
    if (!isDate(date)) return [];
    const low = numberOrNull(daily.temperature_2m_min?.[index]);
    const high = numberOrNull(daily.temperature_2m_max?.[index]);
    const probability = numberOrNull(daily.precipitation_probability_max?.[index]);
    const rainProbability = probability >= 0 && probability <= 100 ? probability : null;
    const description = weatherDescriptions[daily.weather_code?.[index]] || null;
    if (low === null && high === null && rainProbability === null && !description) return [];
    return [{ date, low, high, rainProbability, description }];
  }).sort((a, b) => a.date.localeCompare(b.date));
}

function createForecastService({ fetcher = (...args) => fetch(...args), clock = () => new Date(), resolvePoint = async place => place } = {}) {
  const cache = new Map();
  const pending = new Map();

  async function fetchWindow(place, key) {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.search = new URLSearchParams({
      latitude: place.latitude,
      longitude: place.longitude,
      timezone: place.timezone || TIMEZONE,
      forecast_days: MAX_DAYS,
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'
    });
    const response = await fetcher(url, { signal: AbortSignal.timeout(6500) });
    if (!response.ok) throw new Error('Không lấy được dữ liệu Open-Meteo');
    const payload = await response.json();
    const days = forecastDays(payload.daily);
    if (!days.length) throw new Error('Open-Meteo không trả về ngày dự báo');

    const result = { days, fetchedAt: clock().toISOString() };
    cache.delete(key);
    cache.set(key, result);
    if (cache.size > 200) cache.delete(cache.keys().next().value);
    return result;
  }

  return async function getForecast(place, { startDate, endDate } = {}) {
    const base = { place, source: SOURCE, days: [], fetchedAt: null, firstDate: null, lastDate: null };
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
      } catch {
        stale = Boolean(result && clock() - Date.parse(result.fetchedAt) <= STALE_MS);
        if (!stale) return { ...base, status: 'unavailable', message: 'Chưa lấy được dự báo từ Open-Meteo. Vui lòng thử lại.' };
      }
    }

    const firstDate = result.days[0].date;
    const lastDate = result.days.at(-1).date;
    const days = result.days.filter(day => day.date >= start && day.date <= end);
    const requestedDays = 1 + (Date.parse(end) - Date.parse(start)) / 86_400_000;
    const status = days.length === 0 ? 'out_of_range' : days.length < requestedDays ? 'partial' : 'ok';
    const messages = [];
    if (status !== 'ok') messages.push(`Open-Meteo hiện có dự báo từ ${displayDate(firstDate)} đến ${displayDate(lastDate)} tại vị trí này.`);
    if (stale) messages.push('Đang hiển thị dữ liệu đã lưu do chưa thể kết nối lại nguồn dự báo.');
    return {
      ...base, days, status, stale, firstDate, lastDate, startDate: start, endDate: end, fetchedAt: result.fetchedAt,
      ...(messages.length ? { message: messages.join(' ') } : {})
    };
  };
}

module.exports = { TIMEZONE, MAX_DAYS, normalize, localDate, isDate, addDays, parseForecastDates, createForecastService };
