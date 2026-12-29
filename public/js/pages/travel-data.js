(function () {
  'use strict';

  const page = document.querySelector('[data-travel-data-page]');
  if (!page) return;

  const weatherPage = page.dataset.travelDataPage === 'weather';
  const form = document.getElementById('travel-data-form');
  const locationInput = document.getElementById('travel-data-location');
  const startInput = document.getElementById('travel-data-start');
  const daysInput = document.getElementById('travel-data-days');
  const interestsInput = document.getElementById('travel-data-interests');
  const status = document.getElementById('travel-data-status');
  const options = document.getElementById('travel-data-choices');
  const results = document.getElementById('travel-data-results');
  const heading = document.getElementById('travel-data-heading');
  const summary = document.getElementById('travel-data-summary');
  const list = document.getElementById('travel-data-list');
  const submitButton = form.querySelector('[type="submit"]');
  const dateFormat = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const valueFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
  const url = new URL(location.href);
  let placeId = url.searchParams.get('placeId')?.trim() || '';
  let requestCount = 0;
  const weatherCache = new Map();
  const WEATHER_CACHE_TTL_MS = 10 * 60_000;
  let activeAbortController = null;

  function element(tag, content, className) {
    const node = document.createElement(tag);
    if (content) node.textContent = content;
    if (className) node.className = className;
    return node;
  }

  function safeUrl(value) {
    if (!value) return null;
    try {
      const parsed = new URL(value, location.origin);
      return ['https:', 'http:'].includes(parsed.protocol) ? parsed : null;
    } catch {
      return null;
    }
  }

  function link(text, address, className) {
    const parsed = safeUrl(address);
    if (!parsed) return element('span', text);
    const anchor = element('a', text, className);
    anchor.href = parsed.href;
    if (parsed.origin !== location.origin) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
    }
    return anchor;
  }

  function showChoices(data) {
    const multiple = data.status === 'ambiguous';
    if (!data.choices?.length) {
      status.textContent = 'Chưa tìm thấy địa điểm. Thử nhập tên đầy đủ hoặc kèm tỉnh, thành phố.';
      return;
    }
    status.textContent = multiple ? 'Có nhiều địa điểm cùng tên. Chọn đúng nơi bạn muốn đến.' : 'Chọn một địa điểm gợi ý để tiếp tục.';
    const buttons = data.choices.map(place => {
      const button = element('button', `${place.name} · ${place.area}`, 'btn btn-secondary');
      button.type = 'button';
      button.addEventListener('click', () => {
        locationInput.value = place.name;
        placeId = place.id;
        update();
      });
      return button;
    });
    options.replaceChildren(...buttons);
    options.hidden = false;
    buttons[0]?.focus();
  }

  function weatherCard(day) {
    const card = element('article', '', 'weather-day');
    const date = element('time', dateFormat.format(new Date(`${day.date}T00:00:00Z`)), 'weather-day-date');
    date.dateTime = day.date;
    const temperatures = [day.low, day.high].map(value => value == null ? '—' : `${valueFormat.format(value)}°`);
    const title = element('h3', `${temperatures.join(' / ')}C`, 'weather-day-temperature');
    title.setAttribute('aria-label', `Thấp ${day.low == null ? 'chưa có dữ liệu' : `${day.low} độ C`}, cao ${day.high == null ? 'chưa có dữ liệu' : `${day.high} độ C`}`);
    const description = element('p', day.description || 'Chưa có mô tả', 'weather-day-description');
    const rain = element('p', day.rainProbability == null ? 'Chưa có xác suất mưa' : `Xác suất mưa tối đa ${valueFormat.format(day.rainProbability)}%`, 'weather-day-rain');
    card.append(date, title, description, rain);
    return card;
  }

  function updateLandscape(data) {
    const name = [data.place?.name, data.place?.area].join(' ').normalize('NFD')
      .replace(/\p{M}/gu, '').toLowerCase().replaceAll('đ', 'd');
    const landscapes = [
      [/ha giang|dong van|ma pi leng/, 'ha-giang'], [/sa pa|sapa|lao cai/, 'sa-pa'],
      [/ha long|quang ninh/, 'ha-long'], [/hoi an/, 'hoi-an'], [/phu quoc/, 'phu-quoc'],
      [/ninh binh|trang an|tam coc/, 'ninh-binh']
    ];
    const image = landscapes.find(([match]) => match.test(name))?.[1] || 'da-lat';
    const variant = matchMedia('(max-width: 640px)').matches ? '-sm' : '';
    page.style.setProperty('--weather-landscape', 'url("/images/2027/' + image + variant + '.webp")');
  }

  function updateWeatherDay(day, sky) {
    page.dataset.sky = sky;
    const tip = document.getElementById('weather-tip');
    if (!tip) return;
    tip.textContent = '';
    if (day) {
      const category = window.TravelWeatherWidget?.classifyCode(day.weatherCode)?.category;
      const suggestion = category === 'storm' ? 'Cân nhắc lịch trình trong nhà vì có dự báo dông.'
        : category === 'rain' || day.rainProbability >= 50 ? 'Đừng quên áo mưa và một điểm tham quan trong nhà.'
        : category === 'fog' ? 'Có thể gặp sương mù. Hãy ưu tiên hoạt động gần nơi lưu trú.'
        : day.high >= 32 ? 'Ngày nóng, hãy dành buổi sáng cho các hoạt động ngoài trời.'
        : category === 'clear' ? 'Trời quang, bạn có thể lên lịch dạo bộ hoặc chụp ảnh.' : '';
      if (suggestion) tip.textContent = dateFormat.format(new Date(day.date + 'T00:00:00Z')) + ' · ' + suggestion;
    }
    tip.hidden = !tip.textContent;
  }

  function renderWeather(data) {
    const place = data.place;
    heading.textContent = `Dự báo tại ${place.name}`;
    summary.textContent = place.approximate ? `Vị trí gần đúng. Dự báo dùng ${place.coordinateLabel.toLowerCase()}.` : place.area;
    if (window.TravelWeatherWidget?.renderDetailedView) {
      list.className = 'weather-detail-host';
      window.TravelWeatherWidget.renderDetailedView(list, data, { onDayChange: updateWeatherDay });
    } else {
      list.replaceChildren(...data.days.map(weatherCard));
      updateWeatherDay(data.days[0], 'unknown');
    }
    updateLandscape(data);
    status.textContent = data.message || '';
    results.hidden = false;
  }

  function addPlace(place) {
    if (window.TravelAssistant?.addPlace) {
      window.TravelAssistant.addPlace(place);
      return;
    }
    const user = API.auth.getCurrentUser();
    const scope = user?.id ? `user:${user.id}` : 'guest';
    try {
      sessionStorage.setItem('travel-trip:planner-handoff', JSON.stringify({ place, requestId: crypto.randomUUID(), scope }));
      location.assign('/planner.html?draft=assistant');
    } catch {
      status.textContent = 'Chưa thể chuyển địa điểm sang lịch trình. Vui lòng thử lại.';
    }
  }

  function placeCard(place) {
    const card = element('article', '', 'travel-place');
    const rawImg = place.image && !/images\.unsplash\.com/i.test(place.image) ? place.image : '';
    const imageAddress = safeUrl(rawImg);
    const placeholder = window.ImageHandler?.PLACEHOLDER_SVG ||
      'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#E2E8F0"/><text x="320" y="190" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#64748B">Chưa có ảnh xác minh</text></svg>');
    const figure = element('div', '', 'travel-place-image');
    const image = element('img');
    image.src = imageAddress ? imageAddress.href : placeholder;
    image.alt = imageAddress ? `Ảnh thực tế ${place.name}` : `Chưa có ảnh xác minh cho ${place.name}`;
    image.loading = 'lazy';
    image.addEventListener('error', () => { image.src = placeholder; }, { once: true });
    figure.append(image);
    card.append(figure);
    const body = element('div', '', 'travel-place-body');
    const area = element('p', place.area, 'travel-place-area');
    const details = element('p', place.reason, 'travel-place-description');
    const actions = element('div', '', 'travel-place-actions');
    const addButton = element('button', 'Thêm vào ngày…', 'btn btn-primary btn-sm');
    addButton.type = 'button';
    addButton.addEventListener('click', () => addPlace(place));
    actions.append(link('Xem chi tiết', place.url, 'btn btn-secondary btn-sm'), addButton);
    body.append(area, element('h3', place.name), details);
    if (place.weeklyInteractions) {
      body.append(element('p', `${place.weeklyInteractions} thành viên đã lưu hoặc đánh giá tuần này`, 'travel-place-area'));
    }
    body.append(actions);
    card.append(body);
    return card;
  }

  function renderRecommendations(data) {
    heading.textContent = data.heading;
    summary.textContent = data.place ? `Khu vực ${data.place.name}` : '';
    list.replaceChildren(...data.places.map(placeCard));
    status.textContent = data.places.length ? '' : 'Chưa có điểm đến khớp với bộ lọc này. Thử đổi sở thích hoặc mở rộng khu vực.';
    results.hidden = !data.places.length;
  }

  async function update() {
    const params = new URLSearchParams();
    const query = locationInput.value.trim();
    if (placeId) params.set('placeId', placeId);
    else if (query) params.set('q', query);
    if (weatherPage) {
      if (!query && !placeId) {
        status.textContent = guide;
        locationInput.focus();
        return;
      }
      if (startInput.value) params.set('startDate', startInput.value);
      params.set('days', daysInput.value);
      history.replaceState(null, '', location.pathname + '?' + params);
    } else if (interestsInput.value) {
      params.set('interests', interestsInput.value);
    }

    const cacheKey = weatherPage
      ? `${placeId ? 'id:' + placeId : 'q:' + query.toLowerCase()}|${startInput.value || ''}|${daysInput.value || ''}|${Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Ho_Chi_Minh'}`
      : null;

    if (weatherPage && cacheKey && weatherCache.has(cacheKey)) {
      const cached = weatherCache.get(cacheKey);
      if (Date.now() - cached.ts < WEATHER_CACHE_TTL_MS) {
        if (activeAbortController) {
          activeAbortController.abort();
          activeAbortController = null;
        }
        submitButton.disabled = false;
        requestCount++;
        options.hidden = true;
        const data = cached.data;
        locationInput.value = data.place?.name || query;
        placeId = data.place?.id || '';
        if (placeId) {
          params.set('placeId', placeId);
          params.delete('q');
        }
        history.replaceState(null, '', `${location.pathname}${params.size ? `?${params}` : ''}`);
        renderWeather(data);
        return;
      }
      weatherCache.delete(cacheKey);
    }

    if (activeAbortController) activeAbortController.abort();
    activeAbortController = typeof AbortController === 'function' ? new AbortController() : null;

    const request = ++requestCount;
    options.hidden = true;
    results.hidden = true;
    status.textContent = weatherPage ? 'Đang lấy dự báo…' : 'Đang tìm địa điểm…';
    submitButton.disabled = true;
    try {
      const response = await API.request(
        `/travel-data/${page.dataset.travelDataPage}?${params}`,
        activeAbortController ? { signal: activeAbortController.signal } : {}
      );
      if (request !== requestCount) return;
      const data = weatherPage && window.recoverWeather ? await window.recoverWeather(response.data) : response.data;
      if (request !== requestCount) return;
      if (['ambiguous', 'suggestions', 'not_found'].includes(data.status)) {
        showChoices(data);
        return;
      }
      locationInput.value = data.place?.name || query;
      placeId = data.place?.id || '';
      if (weatherPage && data.status !== 'unavailable') {
        const resolvedKey = `${placeId ? 'id:' + placeId : 'q:' + (data.place?.name || query).toLowerCase()}|${startInput.value || ''}|${daysInput.value || ''}|${Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Ho_Chi_Minh'}`;
        weatherCache.set(cacheKey, { ts: Date.now(), data });
        weatherCache.set(resolvedKey, { ts: Date.now(), data });
        if (weatherCache.size > 40) weatherCache.delete(weatherCache.keys().next().value);
      }
      if (placeId) {
        params.set('placeId', placeId);
        params.delete('q');
      }
      history.replaceState(null, '', `${location.pathname}${params.size ? `?${params}` : ''}`);
      if (weatherPage) renderWeather(data);
      else renderRecommendations(data);
    } catch (error) {
      if (error?.name === 'AbortError' || request !== requestCount) return;
      status.textContent = error.message || 'Không tải được dữ liệu. Vui lòng thử lại.';
    } finally {
      if (request === requestCount) submitButton.disabled = false;
    }
  }

  locationInput.value = url.searchParams.get('q')?.trim() || '';
  const guide = 'Nhập tỉnh thành để xem dự báo.';
  locationInput.addEventListener('input', () => {
    placeId = '';
    if (!weatherPage) return;
    ++requestCount;
    activeAbortController?.abort();
    submitButton.disabled = false;
    results.hidden = options.hidden = true;
    options.replaceChildren();
    list.replaceChildren();
    heading.textContent = summary.textContent = '';
    document.getElementById('weather-tip').textContent = '';
    delete page.dataset.sky;
    page.style.removeProperty('--weather-landscape');
    status.textContent = locationInput.value.trim() ? '' : guide;
    const params = new URLSearchParams(location.search);
    params.delete('placeId');
    params.delete('q');
    if (startInput.value) params.set('startDate', startInput.value);
    params.set('days', daysInput.value);
    history.replaceState(null, '', location.pathname + '?' + params);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    update();
  });
  if (weatherPage) {
    startInput.value = url.searchParams.get('startDate') || new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
    const days = url.searchParams.get('days');
    if (/^\d{1,2}$/.test(days || '') && Number(days) > 0) {
      if (![...daysInput.options].some(option => option.value === days)) daysInput.add(new Option(`${days} ngày`, days));
      daysInput.value = days;
    }
    if (placeId || locationInput.value) update();
    else status.textContent = guide;
  } else {
    interestsInput.value = url.searchParams.get('interests') || '';
    update();
  }
})();
