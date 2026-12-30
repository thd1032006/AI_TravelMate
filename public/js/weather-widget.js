/* global API */
/**
 * Travel Trip Shared Weather Widget
 * - Custom inline SVG illustrations: sun behind clouds, clear day sun, night moon & stars,
 *   overcast, fog, rain, snow, thunderstorm, and neutral unknown state.
 * - Strictly separates outdoor is_day (day/night) from website light/dark mode!
 * - Shared across /weather.html, /destination-detail.html, and /planner.html.
 */
(function (global) {
  'use strict';

  const TIMEZONE = 'Asia/Ho_Chi_Minh';
  const numFmt = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
  const intFmt = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });

  const DESCRIPTIONS = {
    0: 'Trời quang', 1: 'Ít mây', 2: 'Mây rải rác', 3: 'Nhiều mây',
    45: 'Sương mù', 48: 'Sương mù đóng băng',
    51: 'Mưa phùn nhẹ', 53: 'Mưa phùn vừa', 55: 'Mưa phùn dày',
    56: 'Mưa phùn đóng băng nhẹ', 57: 'Mưa phùn đóng băng dày',
    61: 'Mưa nhẹ', 63: 'Mưa vừa', 65: 'Mưa to',
    66: 'Mưa đóng băng nhẹ', 67: 'Mưa đóng băng to',
    71: 'Tuyết nhẹ', 73: 'Tuyết vừa', 75: 'Tuyết dày', 77: 'Tuyết hạt',
    80: 'Mưa rào nhẹ', 81: 'Mưa rào vừa', 82: 'Mưa rào to',
    85: 'Mưa tuyết nhẹ', 86: 'Mưa tuyết to',
    95: 'Dông', 96: 'Dông kèm mưa đá nhẹ', 99: 'Dông kèm mưa đá mạnh'
  };

  function classifyCode(code) {
    if (typeof code !== 'number' || !Number.isInteger(code) || !(code in DESCRIPTIONS)) {
      return { category: 'unknown', label: 'Chưa rõ trạng thái' };
    }
    if (code === 0) return { category: 'clear', label: DESCRIPTIONS[code] };
    if (code === 1 || code === 2) return { category: 'partly', label: DESCRIPTIONS[code] };
    if (code === 3) return { category: 'cloudy', label: DESCRIPTIONS[code] };
    if (code === 45 || code === 48) return { category: 'fog', label: DESCRIPTIONS[code] };
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { category: 'rain', label: DESCRIPTIONS[code] };
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { category: 'snow', label: DESCRIPTIONS[code] };
    if (code >= 95) return { category: 'storm', label: DESCRIPTIONS[code] };
    return { category: 'unknown', label: 'Chưa rõ trạng thái' };
  }

  function resolveIsDay(value) {
    if (value === true || value === 1) return true;
    if (value === false || value === 0) return false;
    return null;
  }

  function skyThemeFor(code, isDayRaw) {
    const { category } = classifyCode(code);
    if (category === 'unknown') return 'unknown';
    const isDay = resolveIsDay(isDayRaw);
    const prefix = isDay === false ? 'night' : 'day';
    return `${prefix}-${category === 'snow' ? 'cloudy' : category}`;
  }

  function buildSceneSvg(code, isDayRaw, sizeClass = 'tw-scene-icon') {
    const { category, label } = classifyCode(code);
    const isDay = resolveIsDay(isDayRaw);
    const night = isDay === false;

    const sunMarkup = `
      <g class="tw-anim-sun">
        <circle cx="38" cy="24" r="11" fill="#FDE047"/>
        <circle cx="38" cy="24" r="15" fill="#FDE047" opacity="0.26"/>
      </g>`;
    const moonMarkup = `
      <g class="tw-anim-sun">
        <path d="M40 13a11 11 0 1 0 10 15.5A9 9 0 1 1 40 13z" fill="#FEF08A"/>
        <circle cx="22" cy="16" r="1.4" fill="#FEF9C3"/>
        <circle cx="50" cy="14" r="1.1" fill="#FEF9C3"/>
        <circle cx="16" cy="26" r="1" fill="#FEF9C3"/>
      </g>`;
    const cloudFront = `
      <g class="tw-anim-float">
        <path d="M18 46h28a9 9 0 0 0 1-17.9A13 13 0 0 0 21.8 25a10 10 0 0 0-3.8 21z" fill="#F8FAFC" opacity="0.96"/>
      </g>`;
    const cloudDark = `
      <g class="tw-anim-float">
        <path d="M16 42h31a8.5 8.5 0 0 0 1-16.9A12.5 12.5 0 0 0 23.5 22a9.5 9.5 0 0 0-7.5 20z" fill="#CBD5E1"/>
        <path d="M20 45h26a7.5 7.5 0 0 0 .5-15A10.5 10.5 0 0 0 26 27a8 8 0 0 0-6 18z" fill="#E2E8F0"/>
      </g>`;

    let inner = '';
    if (category === 'clear') {
      inner = night
        ? `<g class="tw-anim-sun"><path d="M36 14a14 14 0 1 0 13 19.5A11.5 11.5 0 1 1 36 14z" fill="#FEF08A"/><circle cx="17" cy="18" r="1.6" fill="#FEF9C3"/><circle cx="49" cy="18" r="1.3" fill="#FEF9C3"/><circle cx="22" cy="44" r="1.2" fill="#FEF9C3"/></g>`
        : `<g class="tw-anim-sun"><circle cx="32" cy="32" r="13" fill="#FDE047"/><circle cx="32" cy="32" r="18" fill="#FDE047" opacity="0.25"/><g stroke="#FDE047" stroke-width="2.4" stroke-linecap="round"><line x1="32" y1="6" x2="32" y2="11"/><line x1="32" y1="53" x2="32" y2="58"/><line x1="6" y1="32" x2="11" y2="32"/><line x1="53" y1="32" x2="58" y2="32"/><line x1="13.6" y1="13.6" x2="17.2" y2="17.2"/><line x1="46.8" y1="46.8" x2="50.4" y2="50.4"/><line x1="50.4" y1="13.6" x2="46.8" y2="17.2"/><line x1="17.2" y1="46.8" x2="13.6" y2="50.4"/></g></g>`;
    } else if (category === 'partly') {
      inner = (night ? moonMarkup : sunMarkup) + cloudFront;
    } else if (category === 'cloudy') {
      inner = cloudDark;
    } else if (category === 'fog') {
      inner = `${cloudDark}<g stroke="#E2E8F0" stroke-width="2.6" stroke-linecap="round" opacity="0.9"><line x1="14" y1="49" x2="50" y2="49"/><line x1="18" y1="55" x2="46" y2="55"/></g>`;
    } else if (category === 'rain') {
      inner = `${cloudDark}<g stroke="#7DD3FC" stroke-width="2.6" stroke-linecap="round"><line x1="22" y1="47" x2="19" y2="55"/><line x1="32" y1="47" x2="29" y2="56"/><line x1="42" y1="47" x2="39" y2="55"/></g>`;
    } else if (category === 'snow') {
      inner = `${cloudDark}<g fill="#E0F2FE"><circle cx="22" cy="51" r="2.2"/><circle cx="32" cy="53" r="2.2"/><circle cx="42" cy="51" r="2.2"/></g>`;
    } else if (category === 'storm') {
      inner = `${cloudDark}<polygon points="34,43 26,53 32,53 29,61 40,49 34,49" fill="#FDE047"/><line x1="20" y1="48" x2="18" y2="55" stroke="#7DD3FC" stroke-width="2.4" stroke-linecap="round"/><line x1="44" y1="48" x2="42" y2="55" stroke="#7DD3FC" stroke-width="2.4" stroke-linecap="round"/>`;
    } else {
      inner = `<circle cx="32" cy="32" r="20" fill="rgba(255,255,255,0.16)" stroke="#E2E8F0" stroke-width="2"/><text x="32" y="38" text-anchor="middle" font-size="22" font-weight="700" fill="#F8FAFC">?</text>`;
    }

    const wrapper = document.createElement('span');
    wrapper.className = sizeClass;
    wrapper.setAttribute('role', 'img');
    wrapper.setAttribute('aria-label', `${label}${night ? ' (ban đêm)' : ''}`);
    wrapper.innerHTML = `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">${inner}</svg>`;
    return wrapper;
  }

  function fmtTemp(val) {
    return typeof val === 'number' && Number.isFinite(val) ? `${intFmt.format(Math.round(val))}°` : '—';
  }

  function fmtTimeVN(iso, opts = { hour: '2-digit', minute: '2-digit' }) {
    if (!iso) return '—';
    const parsed = Date.parse(iso);
    if (!Number.isFinite(parsed)) {
      const m = /T(\d{2}:\d{2})/.exec(String(iso));
      return m ? m[1] : String(iso);
    }
    return new Intl.DateTimeFormat('vi-VN', { ...opts, timeZone: TIMEZONE }).format(new Date(parsed));
  }

  function fmtDateShort(isoDate) {
    if (!isoDate) return '';
    const d = new Date(`${isoDate}T00:00:00Z`);
    if (!Number.isFinite(+d)) return isoDate;
    return new Intl.DateTimeFormat('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC' }).format(d);
  }

  function fmtDateHeading(isoDate) {
    if (!isoDate) return '';
    const d = new Date(`${isoDate}T00:00:00Z`);
    if (!Number.isFinite(+d)) return isoDate;
    const weekday = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', timeZone: 'UTC' }).format(d);
    const [, mm, dd] = String(isoDate).split('-');
    const capWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);
    return `${capWeekday}, ${dd}/${mm}`;
  }

  function localTodayInTz(tz = TIMEZONE) {
    try {
      return new Intl.DateTimeFormat('sv-SE', { timeZone: tz }).format(new Date());
    } catch {
      return new Intl.DateTimeFormat('sv-SE', { timeZone: TIMEZONE }).format(new Date());
    }
  }

  function localCurrentHourInTz(tz = TIMEZONE) {
    try {
      return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', hourCycle: 'h23' }).format(new Date()) + ':00';
    } catch {
      return new Intl.DateTimeFormat('en-GB', { timeZone: TIMEZONE, hour: '2-digit', hourCycle: 'h23' }).format(new Date()) + ':00';
    }
  }

  function getHourlySlotsForDate(data, date) {
    if (!date) return [];
    if (data?.hourlyByDate && Object.prototype.hasOwnProperty.call(data.hourlyByDate, date)) {
      const list = data.hourlyByDate[date];
      if (!Array.isArray(list)) return [];
      return list.filter(slot => typeof slot?.time === 'string' && slot.time.startsWith(date));
    }
    // Legacy fallback if hourlyByDate is absent: strictly filter to matching YYYY-MM-DD (never bleed next day)
    if (Array.isArray(data?.hourly)) {
      return data.hourly.filter(slot => typeof slot?.time === 'string' && slot.time.startsWith(date));
    }
    return [];
  }

  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function hasRainAlert(data) {
    const curCode = data?.current?.weatherCode ?? data?.days?.[0]?.weatherCode;
    const { category } = classifyCode(curCode);
    const rainProb = data?.current?.rainProbability ?? data?.days?.[0]?.rainProbability;
    return category === 'rain' || category === 'storm' || (typeof rainProb === 'number' && rainProb >= 50);
  }

  function detailUrlFor(data) {
    const place = data?.place;
    const params = new URLSearchParams();
    if (place?.id) params.set('placeId', place.id);
    else if (place?.name) params.set('q', place.name);
    if (data?.startDate) params.set('startDate', data.startDate);
    params.set('days', '10');
    return `/weather.html?${params.toString()}`;
  }

  function renderCompactCard(container, data, options = {}) {
    if (!container) return;
    const { forecastDate } = options;
    const heading = [data?.place?.name, fmtDateShort(forecastDate)].filter(Boolean).join(' · ');
    if (forecastDate && data && data.status !== 'unavailable') {
      // The API includes current conditions even for requests entirely in the future.
      // Match by date because a partial forecast can start after the trip's first day.
      const day = data.days?.find(entry => entry.date === forecastDate);
      const today = localTodayInTz(data.timezone);
      const isCurrent = forecastDate === today && (data.current?.time?.slice(0, 10) || today) === forecastDate;
      data = {
        ...data,
        startDate: forecastDate,
        days: day ? [day] : [],
        current: day && isCurrent ? data.current : null,
        status: day ? 'ok' : 'unavailable',
        message: day ? '' : data.message || 'Chưa có dự báo cho ngày này.'
      };
    }
    if (!data || data.status === 'unavailable') {
      const card = el('section', null, 'tw-card tw-compact');
      card.dataset.sky = 'unknown';
      card.append(
        el('h3', data?.place?.name ? `Thời tiết tại ${heading}` : heading || 'Thời tiết điểm đến', 'tw-location-name'),
        el('p', data?.message || 'Chưa có dữ liệu dự báo thời tiết lúc này.', 'tw-location-sub')
      );
      container.replaceChildren(card);
      return;
    }

    const cur = data.current;
    const firstDay = data.days?.[0] || null;
    const activeCode = cur?.weatherCode ?? firstDay?.weatherCode ?? null;
    const activeIsDay = cur ? cur.isDay : true;
    const info = classifyCode(activeCode);
    const sky = skyThemeFor(activeCode, activeIsDay);

    const card = el('section', null, 'tw-card tw-compact');
    card.dataset.sky = sky;
    card.dataset.weatherCode = activeCode == null ? '' : String(activeCode);
    card.dataset.isDay = activeIsDay === null ? '' : String(activeIsDay ? 1 : 0);

    const top = el('div', null, 'tw-compact-top');
    const left = el('div', null, 'tw-compact-left');
    left.append(el('h3', heading || 'Điểm đến', 'tw-location-name'));
    const subParts = [];
    if (data.place?.approximate) subParts.push(data.place.coordinateLabel || 'Tọa độ đại diện khu vực');
    else if (data.place?.area) subParts.push(data.place.area);
    if (subParts.length) left.append(el('p', subParts.join(' · '), 'tw-location-sub'));
    left.append(el('p', info.label, 'tw-location-sub'));

    const right = el('div', null, 'tw-compact-right');
    right.append(buildSceneSvg(activeCode, activeIsDay, 'tw-scene-icon'));
    const tempDisplay = cur?.temperature != null
      ? fmtTemp(cur.temperature)
      : (firstDay?.high != null ? fmtTemp(firstDay.high) : '—');
    right.append(el('div', tempDisplay, 'tw-temp-main'));
    top.append(left, right);

    const meta = el('div', null, 'tw-compact-meta');
    const hi = cur?.high ?? firstDay?.high ?? null;
    const lo = cur?.low ?? firstDay?.low ?? null;
    meta.append(el('span', `Cao ${fmtTemp(hi)} · Thấp ${fmtTemp(lo)}`));
    const rainProb = cur?.rainProbability ?? firstDay?.rainProbability ?? null;
    if (rainProb != null) meta.append(el('span', `Khả năng mưa ${intFmt.format(rainProb)}%`));
    if (data.stale) meta.append(el('span', 'Dữ liệu đã lưu', 'tw-badge-warn'));
    if (data.status === 'out_of_range' || data.status === 'partial') {
      meta.append(el('span', 'Ngoài tầm dự báo 16 ngày', 'tw-badge-warn'));
    }

    const footer = el('div', null, 'tw-compact-footer');
    const updatedText = data.fetchedAt
      ? `Cập nhật ${fmtTimeVN(data.fetchedAt, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} (GMT+7) · Open-Meteo`
      : 'Nguồn: Open-Meteo';
    footer.append(el('span', updatedText));

    const footerActions = el('div', null, 'tw-compact-meta');
    if (hasRainAlert(data) && typeof options.onSuggestIndoor === 'function') {
      const indoorBtn = el('button', 'Gợi ý hoạt động trong nhà', 'tw-link-pill');
      indoorBtn.type = 'button';
      indoorBtn.addEventListener('click', () => options.onSuggestIndoor(firstDay?.date || data.startDate));
      footerActions.append(indoorBtn);
    }
    const detailLink = el('a', 'Xem chi tiết 24h & 10 ngày →', 'tw-link-pill');
    detailLink.href = detailUrlFor(data);
    footerActions.append(detailLink);
    footer.append(footerActions);

    card.append(top, meta);
    if (data.message) card.append(el('p', data.message, 'tw-location-sub'));
    card.append(footer);
    container.replaceChildren(card);
  }

  function hourlyMean(slots, field) {
    const values = slots.map(slot => slot[field]).filter(Number.isFinite);
    return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
  }

  // Open-Meteo returns sunrise and sunset in the destination's local time, without an offset.
  function solarTime(time) {
    return time?.match(/T(\d{2}:\d{2})/)?.[1] || '—';
  }

  function renderDaySummary(shell, hero, grid, { day, current, slots, tz }) {
    const code = current?.weatherCode ?? day.weatherCode;
    const isDay = current ? current.isDay : true;
    shell.dataset.sky = skyThemeFor(code, isDay);
    shell.dataset.weatherCode = code ?? '';
    shell.dataset.isDay = isDay == null ? '' : (isDay ? '1' : '0');

    const value = field => current ? current[field] : hourlyMean(slots, field);
    const feelsLike = value('apparentTemperature');
    const humidity = value('humidity');
    const wind = value('windSpeed');
    const visibility = value('visibility');
    const pressure = value('pressure');
    const temp = fmtTemp(current?.temperature ?? day.high);
    const condition = classifyCode(code).label;
    const period = current?.isDay === false ? ' · Ban đêm' : current?.isDay === true ? ' · Ban ngày' : '';
    const highlights = [];
    if (feelsLike != null) highlights.push('Cảm giác như ' + fmtTemp(feelsLike));
    if (humidity != null) highlights.push('Độ ẩm ' + intFmt.format(humidity) + '%');
    if (wind != null) highlights.push('Gió ' + numFmt.format(wind) + ' km/h');
    const average = slots.length === 24 ? 'Trung bình ngày' : 'Trung bình các giờ có dữ liệu';
    const summary = highlights.length
      ? (current ? '' : average + ' · ') + highlights.join('   ·   ')
      : `Cao ${fmtTemp(day.high)} · Thấp ${fmtTemp(day.low)}`;
    hero.replaceChildren(
      buildSceneSvg(code, isDay, 'tw-scene-icon-lg'),
      el('div', temp === '—' ? temp : temp + 'C', 'tw-hero-temp'),
      el('p', current?.temperature != null ? 'Hiện tại' : 'Cao nhất ' + fmtDateShort(day.date), 'tw-forecast-label'),
      el('p', condition + period, 'tw-hero-condition'),
      el('p', summary, 'tw-hero-hilo')
    );

    const format = (number, unit = '', formatter = numFmt) => number == null ? null : formatter.format(number) + unit;
    const sun = day.sunrise || day.sunset ? `${solarTime(day.sunrise)} / ${solarTime(day.sunset)}` : null;
    const tiles = [
      ['Cảm giác như', format(feelsLike, '°C'), current ? 'Nhiệt độ biểu kiến' : average],
      ['Độ ẩm', format(humidity, '%', intFmt), current ? 'Độ ẩm tương đối' : average],
      ['Gió', format(wind ?? day.windSpeedMax, ' km/h'), wind == null ? 'Tối đa trong ngày' : current ? 'Tốc độ gió 10 m' : average],
      ['Chỉ số UV', format(current?.uvIndex ?? day.uvIndexMax), current?.uvIndex != null ? 'Hiện tại' : 'Tối đa trong ngày'],
      ['Bình minh / Hoàng hôn', sun, tz === TIMEZONE ? 'Giờ Việt Nam (GMT+7)' : tz],
      ['Tầm nhìn', visibility == null ? null : format(visibility / 1000, ' km'), current ? 'Tầm nhìn ngang' : average],
      ['Áp suất', format(pressure, ' hPa', intFmt), current ? 'Áp suất bề mặt' : average],
      ['Lượng mưa', format(current?.precipitation ?? day.precipitationSum, ' mm'), current?.precipitation != null ? 'Hiện tại' : 'Tổng trong ngày']
    ];
    grid.setAttribute('aria-label', 'Thông số thời tiết · ' + fmtDateHeading(day.date));
    grid.replaceChildren(...tiles.map(([label, val, sub]) => {
      const tile = el('div', null, 'tw-metric-tile');
      tile.append(el('span', label, 'tw-metric-label'), el('span', val ?? '—', 'tw-metric-val'),
        el('span', val == null ? 'Chưa có dữ liệu' : sub, 'tw-metric-sub'));
      return tile;
    }));
  }

  function renderDetailedView(container, data, { onDayChange } = {}) {
    if (!container) return;
    if (!data?.days?.length || data.status === 'unavailable') {
      const card = el('section', null, 'tw-card tw-hero');
      card.dataset.sky = 'unknown';
      card.append(
        buildSceneSvg(null, null, 'tw-scene-icon-lg'),
        el('h2', data?.place?.name || 'Thời tiết du lịch', 'tw-location-name'),
        el('p', data?.message || 'Chưa lấy được dữ liệu dự báo thời tiết.', 'tw-location-sub')
      );
      container.replaceChildren(card);
      onDayChange?.(null, 'unknown');
      return;
    }

    const shell = el('div', null, 'tw-card tw-detail-shell');

    // 1. Hero
    const hero = el('header', null, 'tw-hero');
    hero.append(el('h2', data.place?.name || 'Điểm đến', 'tw-location-name'));
    if (data.place?.approximate) {
      hero.append(el('p', `Vị trí đại diện: ${data.place.coordinateLabel || data.place.area || data.place.name}`, 'tw-location-sub'));
    } else if (data.place?.area) {
      hero.append(el('p', data.place.area, 'tw-location-sub'));
    }
    const summary = el('div', null, 'tw-day-summary');
    hero.append(summary);
    if (data.stale) hero.append(el('span', 'Đang dùng dữ liệu đã lưu do mất kết nối Open-Meteo', 'tw-badge-warn'));
    if (data.message) hero.append(el('p', data.message, 'tw-location-sub'));
    shell.append(hero);

    // 2. Per-day Hourly Forecast panel (updates on hover preview / click lock of any day below)
    const tz = data.timezone || TIMEZONE;
    const todayStr = localTodayInTz(tz);
    const currentHourStr = localCurrentHourInTz(tz);
    const dailyList = data.days.slice(0, 16);
    const currentDate = data.current?.time?.slice(0, 10) || todayStr;
    const grid = el('section', null, 'tw-metrics-grid');
    let lockedDate = dailyList[0].date;
    let previewDate = null;

    const hourPanel = el('section', null, 'tw-glass-panel tw-hourly-panel');
    const hourHeader = el('div', null, 'tw-hourly-header');
    const hourTitleWrap = el('div', null, 'tw-hourly-title-wrap');
    const hourTitle = el('h3', 'Dự báo theo giờ', 'tw-panel-title tw-hourly-title');
    const hourBadge = el('span', '', 'tw-hourly-state-badge');
    const hourSub = el('p', '', 'tw-hourly-sub');
    hourTitleWrap.append(hourTitle, hourBadge);
    hourHeader.append(hourTitleWrap, hourSub);
    const hourStrip = el('div', null, 'tw-hourly-strip');
    hourStrip.setAttribute('aria-live', 'polite');
    hourPanel.append(hourHeader, hourStrip);

    const rowButtons = new Map();

    function renderActiveDay() {
      const activeDate = previewDate || lockedDate;
      const day = dailyList.find(item => item.date === activeDate);
      const slots = getHourlySlotsForDate(data, activeDate);
      const current = activeDate === todayStr && activeDate === currentDate ? data.current : null;
      renderDaySummary(shell, summary, grid, { day, current, slots, tz });
      renderHourlyForDate(activeDate, slots, activeDate !== lockedDate);
      onDayChange?.(day, shell.dataset.sky);

      for (const [date, btn] of rowButtons.entries()) {
        const isLocked = date === lockedDate;
        const isPreview = Boolean(previewDate && date === previewDate && date !== lockedDate);
        const isViewing = date === activeDate;
        btn.classList.toggle('is-selected', isLocked);
        btn.classList.toggle('is-previewing', isPreview);
        btn.classList.toggle('is-viewing', isViewing);
        btn.setAttribute('aria-pressed', isLocked ? 'true' : 'false');
      }
    }

    function renderHourlyForDate(targetDate, slots, isPreview) {
      const dayHeading = fmtDateHeading(targetDate);
      const isToday = targetDate === todayStr;
      hourTitle.textContent = `Dự báo theo giờ · ${dayHeading}`;
      hourPanel.setAttribute('aria-label', hourTitle.textContent);
      hourPanel.dataset.activeDate = targetDate;

      if (isPreview) {
        hourBadge.textContent = 'Xem trước';
        hourBadge.className = 'tw-hourly-state-badge is-preview';
        hourBadge.hidden = false;
      } else if (isToday) {
        hourBadge.textContent = 'Hôm nay';
        hourBadge.className = 'tw-hourly-state-badge is-today';
        hourBadge.hidden = false;
      } else {
        hourBadge.textContent = 'Đang chọn';
        hourBadge.className = 'tw-hourly-state-badge is-locked';
        hourBadge.hidden = false;
      }

      if (!slots.length) {
        hourSub.textContent = `Múi giờ ${tz} · Chỉ có tổng quan ngày`;
        const empty = el(
          'p',
          `Nguồn dự báo chưa cung cấp dữ liệu từng giờ cho ${dayHeading} — chỉ hiển thị tổng quan ngày bên dưới.`,
          'tw-hourly-empty'
        );
        hourStrip.replaceChildren(empty);
        return;
      }

      const firstHour = slots[0].hour || slots[0].time?.slice(11, 16) || '';
      const lastHour = slots[slots.length - 1].hour || slots[slots.length - 1].time?.slice(11, 16) || '';
      hourSub.textContent = `${slots.length} mốc giờ (${firstHour} – ${lastHour}) · Giờ địa phương (${tz})`;

      const frag = document.createDocumentFragment();
      let nowNode = null;
      slots.forEach(h => {
        const hhmm = h.hour || h.time?.slice(11, 16) || '';
        const isCurrentSlot = isToday && hhmm === currentHourStr;
        const item = el('div', null, `tw-hourly-item${isCurrentSlot ? ' is-now' : ''}`);
        item.dataset.time = h.time || '';
        const timeEl = el('span', hhmm, 'tw-hourly-time');
        if (isCurrentSlot) {
          timeEl.title = 'Giờ hiện tại';
          nowNode = item;
        }
        const rainText = h.rainProbability != null && h.rainProbability > 0
          ? `${intFmt.format(h.rainProbability)}%`
          : '';
        item.append(
          timeEl,
          buildSceneSvg(h.weatherCode, h.isDay, 'tw-scene-icon-sm'),
          el('span', rainText, 'tw-hourly-rain'),
          el('span', fmtTemp(h.temperature), 'tw-hourly-temp')
        );
        frag.append(item);
      });
      hourStrip.replaceChildren(frag);
      if (!isPreview && nowNode) {
        requestAnimationFrame(() => {
          if (nowNode.isConnected) hourStrip.scrollLeft = Math.max(0, nowNode.offsetLeft - 24);
        });
      } else {
        hourStrip.scrollLeft = 0;
      }
    }

    shell.append(hourPanel);

    // 3. Interactive forecast (hover preview, click/tap/keyboard lock)
    function buildDailyPanel() {
      const dailyPanel = el('section', null, 'tw-glass-panel tw-daily-panel');
      dailyPanel.setAttribute('aria-label', `Dự báo ${dailyList.length} ngày`);
      const dailyHeader = el('div', null, 'tw-daily-header');
      dailyHeader.append(
        el('h3', `Dự báo ${dailyList.length} ngày`, 'tw-panel-title'),
        el('span', 'Chọn ngày để xem chi tiết', 'tw-daily-hint')
      );
      dailyPanel.append(dailyHeader);

      const rows = el('div', null, 'tw-daily-list');
      rows.setAttribute('role', 'group');
      rows.setAttribute('aria-label', 'Chọn ngày để xem dự báo chi tiết');
      const allLows = dailyList.map(d => d.low).filter(v => typeof v === 'number');
      const allHighs = dailyList.map(d => d.high).filter(v => typeof v === 'number');
      const minWeek = allLows.length ? Math.min(...allLows) : 0;
      const maxWeek = allHighs.length ? Math.max(...allHighs) : 40;
      const span = Math.max(1, maxWeek - minWeek);

      dailyList.forEach((day, idx) => {
        const row = el('button', null, 'tw-daily-row');
        row.type = 'button';
        row.dataset.date = day.date;
        row.setAttribute('aria-pressed', day.date === lockedDate ? 'true' : 'false');
        const dInfo = classifyCode(day.weatherCode);
        const rainText = day.rainProbability != null ? ` · Mưa ${intFmt.format(day.rainProbability)}%` : '';
        const temps = el('div', null, 'tw-daily-temps');
        const bar = el('div', null, 'tw-temp-bar');
        const fill = el('div', null, 'tw-temp-bar-fill');
        const leftPct = day.low != null ? Math.max(0, Math.min(100, ((day.low - minWeek) / span) * 100)) : 0;
        const widthPct = day.low != null && day.high != null ? Math.max(12, Math.min(100 - leftPct, ((day.high - day.low) / span) * 100)) : 50;
        fill.style.marginLeft = `${leftPct}%`;
        fill.style.width = `${widthPct}%`;
        bar.append(fill);
        temps.append(el('span', fmtTemp(day.low)), bar, el('span', fmtTemp(day.high)));

        const dayLabel = day.date === todayStr ? `Hôm nay (${day.date.slice(8, 10)}/${day.date.slice(5, 7)})` : fmtDateShort(day.date);
        const dateCol = el('strong', dayLabel, 'tw-daily-date');
        const descWrap = el('span', `${day.description || dInfo.label}${rainText}`, 'tw-daily-desc');
        if (day.hasHourly === false) {
          descWrap.append(' ', el('span', 'Tổng quan', 'tw-day-badge'));
        }

        row.append(
          dateCol,
          buildSceneSvg(day.weatherCode, true, 'tw-scene-icon-sm'),
          descWrap,
          temps
        );

        row.addEventListener('pointerenter', (e) => {
          if (e.pointerType && e.pointerType !== 'mouse') return;
          if (previewDate === day.date) return;
          previewDate = day.date;
          renderActiveDay();
        });

        row.addEventListener('click', () => {
          lockedDate = day.date;
          previewDate = null;
          renderActiveDay();
        });

        row.addEventListener('keydown', (e) => {
          if (['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
            const nextIdx = e.key === 'ArrowDown' || e.key === 'ArrowRight'
              ? Math.min(dailyList.length - 1, idx + 1)
              : Math.max(0, idx - 1);
            const nextDate = dailyList[nextIdx]?.date;
            if (nextDate && rowButtons.has(nextDate)) {
              lockedDate = nextDate;
              previewDate = null;
              renderActiveDay();
              rowButtons.get(nextDate).focus();
            }
          }
        });

        rowButtons.set(day.date, row);
        rows.append(row);
      });

      rows.addEventListener('pointerleave', (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        if (!previewDate) return;
        previewDate = null;
        renderActiveDay();
      });

      dailyPanel.append(rows);
      return dailyPanel;
    }

    shell.append(buildDailyPanel(), grid);
    renderActiveDay();

    // 4. Attribution footer
    const footer = el('footer', null, 'tw-compact-footer');
    const fetchedStr = data.fetchedAt
      ? `Cập nhật lúc ${fmtTimeVN(data.fetchedAt, { dateStyle: 'short', timeStyle: 'short' })} (Asia/Ho_Chi_Minh)`
      : 'Chưa có thời điểm cập nhật';
    footer.append(el('span', `${fetchedStr} · Nguồn: Open-Meteo`));
    shell.append(footer);

    container.replaceChildren(shell);
  }

  const compactRequests = new WeakMap();

  async function loadAndRenderCompact(container, params, options = {}) {
    if (!container || !window.API?.request) return;
    const query = params.toString();
    const previous = compactRequests.get(container);
    if (previous?.query === query && Date.now() < previous.expiresAt) {
      if (previous.options.forecastDate !== options.forecastDate) {
        previous.options = options;
        if (previous.data) renderCompactCard(container, previous.data, options);
      }
      return;
    }
    const request = { query, options, expiresAt: Date.now() + 20 * 60_000 };
    compactRequests.set(container, request);
    container.replaceChildren(el('p', 'Đang tải thời tiết…', 'planner-muted'));
    try {
      const res = await window.API.request(`/travel-data/weather?${query}`);
      if (compactRequests.get(container) !== request) return;
      request.data = window.recoverWeather ? await window.recoverWeather(res?.data) : res?.data;
    } catch {
      request.data = { status: 'unavailable', message: 'Không tải được dữ liệu thời tiết. Vui lòng thử lại sau.' };
    }
    if (compactRequests.get(container) !== request) return;
    if (!request.data || request.data.status === 'unavailable') compactRequests.delete(container);
    renderCompactCard(container, request.data, request.options);
  }

  global.TravelWeatherWidget = {
    classifyCode,
    skyThemeFor,
    buildSceneSvg,
    renderCompactCard,
    renderDetailedView,
    loadAndRenderCompact
  };
})(typeof window !== 'undefined' ? window : globalThis);

