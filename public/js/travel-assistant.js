(function () {
  'use strict';

  if (!window.API || document.querySelector('.travel-assistant')) return;

  const LIMIT = 12;
  const POSITION = 'travel-trip:assistant-position';
  const HANDOFF = 'travel-trip:planner-handoff';
  const smallScreen = matchMedia('(max-width: 640px), (pointer: coarse)');
  const root = document.createElement('div');
  root.className = 'travel-assistant';
  root.innerHTML = `
    <button class="travel-assistant-launch" type="button" aria-label="Mở Trợ lý Travel Trip" aria-controls="travel-assistant-panel" aria-expanded="false">
      <span class="travel-mascot" aria-hidden="true"><span class="travel-mascot-face"><span class="travel-mascot-needle"></span></span></span>
    </button>
    <section class="travel-assistant-panel" id="travel-assistant-panel" role="dialog" aria-labelledby="travel-assistant-title" hidden>
      <header class="travel-assistant-header">
        <h2 id="travel-assistant-title" tabindex="-1">Trợ lý Travel Trip</h2>
        <div class="travel-assistant-header-actions">
          <button class="travel-assistant-icon" type="button" data-act="minimize" aria-label="Thu nhỏ hội thoại" title="Thu nhỏ">−</button>
          <button class="travel-assistant-icon" type="button" data-act="close" aria-label="Đóng hội thoại" title="Đóng">×</button>
        </div>
      </header>
      <div class="travel-assistant-log" role="log" aria-label="Tin nhắn" tabindex="0"></div>
      <p class="travel-assistant-status" role="status"></p>
      <form class="travel-assistant-compose">
        <input type="text" maxlength="1500" name="message" aria-label="Tin nhắn cho Trợ lý Travel Trip" placeholder="Bạn định đi đâu?" autocomplete="off">
        <button class="btn btn-primary btn-sm" type="submit">Gửi</button>
      </form>
      <div class="travel-assistant-tools">
        <button type="button" data-act="retry" hidden>Thử lại</button>
        <button type="button" data-act="reset">Đặt lại vị trí</button>
        <button type="button" data-act="clear">Xóa hội thoại</button>
      </div>
    </section>`;
  document.body.append(root);

  const launcher = root.querySelector('.travel-assistant-launch');
  const panel = root.querySelector('.travel-assistant-panel');
  const title = root.querySelector('h2');
  const log = root.querySelector('.travel-assistant-log');
  const status = root.querySelector('.travel-assistant-status');
  const compose = root.querySelector('form');
  const input = compose.elements.message;
  const sendButton = compose.querySelector('button');
  const retry = root.querySelector('[data-act=retry]');
  const viewport = window.visualViewport;
  let scope = currentScope();
  let state = readConversation();
  let position = readStorage(localStorage, POSITION);
  let gesture;
  let suppressClick = false;
  let requestController;
  let previousFocus;
  let pageDefaultsUsed = false;
  let explicitPageContext = {};
  let addPlaceSelection;
  let layoutFrame;

  function currentScope() {
    const user = API.auth.getCurrentUser();
    return user?.id != null && API.auth.getToken() ? `user:${user.id}` : 'guest';
  }

  function readStorage(storage, key) {
    try { return JSON.parse(storage.getItem(key)); } catch { return null; }
  }

  function writeStorage(storage, key, value) {
    try {
      storage.setItem(key, JSON.stringify(value));
      return true;
    } catch { return false; }
  }

  function conversationKey() { return `travel-trip:assistant:${scope}`; }

  function readConversation() {
    const saved = readStorage(sessionStorage, conversationKey());
    return saved && Array.isArray(saved.messages) ? saved : { messages: [], context: {} };
  }

  function persist() { writeStorage(sessionStorage, conversationKey(), state); }

  function refreshScope() {
    const next = currentScope();
    if (next === scope) return;
    requestController?.abort();
    requestController = undefined;
    scope = next;
    state = readConversation();
    pageDefaultsUsed = false;
    explicitPageContext = {};
    addPlaceSelection = undefined;
    input.value = '';
    render();
  }

  function pageContext() {
    const query = new URLSearchParams(location.search);
    const path = location.pathname;
    if (/(?:destination-detail|destination|diem-den|tinh-thanh)(?:\.html)?$/.test(path)) {
      const name = document.body.dataset.assistantDestination || query.get('name');
      const destinationId = Number(document.body.dataset.assistantDestinationId || query.get('id') || query.get('destId'));
      if (name || destinationId > 0) {
        return {
          destination: name || undefined, destinationId: destinationId || undefined,
          placeId: document.body.dataset.assistantPlaceId || query.get('placeId') ||
            (destinationId ? `dest:${destinationId}` : undefined)
        };
      }
    }
    if (/trip-detail(?:\.html)?$/.test(path)) {
      return window.TravelTripDetail?.getContext?.() || {};
    }
    if (/weather(?:\.html)?$/.test(path) && query.has('placeId')) return { placeId: query.get('placeId') };
    return {};
  }

  function requestContext(override) {
    const defaults = { ...pageContext(), ...explicitPageContext };
    const context = { ...state.context };
    delete context.tripId;
    if ((!pageDefaultsUsed || override) && (defaults.placeId || defaults.destinationId || defaults.destination)) {
      delete context.placeId;
      delete context.attractionId;
      delete context.destinationId;
      delete context.destination;
      delete context.preferences;
      Object.assign(context, defaults);
    }
    return { ...context, tripId: defaults.tripId, ...override };
  }

  function element(tag, content, className) {
    const item = document.createElement(tag);
    if (content != null) item.textContent = content;
    if (className) item.className = className;
    return item;
  }

  function action(label, handler, style = 'btn-secondary') {
    const button = element('button', label, `btn btn-sm ${style}`);
    button.type = 'button';
    button.addEventListener('click', handler);
    return button;
  }

  function safeLink(label, target, external = false) {
    try {
      const url = new URL(target, location.origin);
      if (external ? url.protocol !== 'https:' : url.origin !== location.origin || !target.startsWith('/')) return null;
      const anchor = element('a', label);
      anchor.href = url.href;
      if (external) {
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
      }
      return anchor;
    } catch { return null; }
  }

  function renderPlace(place, message) {
    if (!place?.name) return;
    const card = element('article', null, 'travel-assistant-card');
    card.append(element('h3', place.name));
    if (place.area) card.append(element('small', place.area));
    if (place.reason) {
      const reason = place.reason.length > 270 ? `${place.reason.slice(0, 270).trimEnd()}…` : place.reason;
      card.append(element('p', reason));
    }
    const row = element('div', null, 'travel-assistant-row');
    if (message.choice) {
      row.append(action('Dùng địa điểm này', () => {
        if (requestController || !message.question) return;
        submit(message.question, { placeId: place.id, destinationId: place.destinationId });
      }));
    } else {
      const detail = safeLink('Xem chi tiết', place.url, /^https:\/\//.test(place.url || ''));
      if (detail) row.append(detail);
      row.append(action('Thêm vào ngày…', () => addPlace(place)));
    }
    card.append(row);
    log.append(card);
  }

  function formatDay(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return date || '';
    return date.split('-').reverse().join('/');
  }

  function renderWeather(weather) {
    if (!weather) return;
    const card = element('article', null, 'travel-assistant-card');
    const place = weather.place;
    card.append(element('h3', place?.name ? `Thời tiết tại ${place.name}` : 'Dự báo thời tiết'));
    if (weather.message) card.append(element('p', weather.message));
    if (place?.approximate) card.append(element('small', `Tọa độ đại diện khu vực ${place.area || place.name}.`));
    if (weather.days?.length) {
      const list = element('ul');
      for (const day of weather.days.slice(0, 16)) {
        const temperature = day.low != null && day.high != null ? ` · ${day.low}–${day.high} °C` : '';
        const rain = day.rainProbability != null ? ` · Mưa ${day.rainProbability}%` : '';
        list.append(element('li', `${formatDay(day.date)}${temperature}${rain}${day.description ? ` · ${day.description}` : ''}`));
      }
      card.append(list);
    }
    const row = element('div', null, 'travel-assistant-row');
    const source = safeLink(weather.source?.name || 'Nguồn dự báo', weather.source?.url, true);
    if (source) row.append(source);
    if (weather.fetchedAt && Number.isFinite(Date.parse(weather.fetchedAt))) {
      row.append(element('small', `Lấy lúc ${new Date(weather.fetchedAt).toLocaleString('vi-VN', {
        timeZone: place?.timezone || 'Asia/Ho_Chi_Minh'
      })}`));
    }
    if (place?.id) {
      const query = new URLSearchParams({ placeId: place.id });
      const firstDate = weather.requestedStartDate || weather.startDate || weather.days?.[0]?.date;
      const count = weather.requestedDays || weather.days?.length;
      if (firstDate) query.set('startDate', firstDate);
      if (count) query.set('days', count);
      row.append(safeLink('Mở trang dự báo', `/weather.html?${query}`));
    }
    card.append(row);
    log.append(card);
  }

  function openPlanner({ draft, place, day } = {}) {
    const requestId = draft && state.draftRequestId;
    if (!writeStorage(sessionStorage, HANDOFF, { scope, draft, place, day, requestId })) {
      setStatus('Trình duyệt đang chặn lưu bản nháp trong phiên. Bạn vẫn có thể xem nội dung ở đây.', true);
      return;
    }
    location.href = '/planner.html?draft=assistant';
  }

  function draftCard(draft, tripId) {
    const card = element('article', null, 'travel-assistant-card');
    const revision = draft.revision;
    card.append(element('h3', revision ? 'Đề xuất chỉnh lịch' : (draft.title || 'Lịch trình đã tạo')));
    if (revision?.day) {
      const periods = { morning: 'sáng', afternoon: 'chiều', evening: 'tối' };
      const delta = Number(revision.costDelta);
      const cost = Number.isFinite(delta) && delta !== 0 ? ` · ${delta > 0 ? '+' : '−'}${window.formatVND(Math.abs(delta))}` : '';
      card.append(element('p', `Ngày ${revision.day}${periods[revision.period] ? `, buổi ${periods[revision.period]}` : ''}${cost}`));
      for (const [label, activities] of [['Trước', revision.before], ['Đề xuất', revision.after]]) {
        const names = Array.isArray(activities) ? activities.map(item => item.place || item.title).filter(Boolean) : [];
        if (names.length) card.append(element('p', `${label} — ${names.join(', ')}`));
      }
    } else if (draft.days?.length) {
      card.append(element('p', `${draft.days.length} ngày${draft.destination ? ` · ${draft.destination}` : ''}`));
    }
    if (tripId && window.TravelTripDetail?.previewRevision) {
      card.append(action('Xem và xác nhận thay đổi', () => {
        hide();
        window.TravelTripDetail.previewRevision(draft);
      }, 'btn-primary'));
    } else if (!tripId && revision && typeof window.TravelTripPlanner?.previewRevision === 'function') {
      card.append(action('Xem và áp dụng thay đổi', () => {
        hide();
        window.TravelTripPlanner.previewRevision(draft);
      }, 'btn-primary'));
    } else if (!tripId) {
      card.append(action('Xem lịch và lưu chuyến đi', () => openPlanner({ draft }), 'btn-primary'));
    }
    log.append(card);
  }

  function render() {
    log.replaceChildren();
    if (!state.messages.length) {
      log.append(element('p', 'Chào bạn! Bạn có thể hỏi mình về một điểm đến, dự báo mưa hoặc lịch trình cho chuyến đi.', 'travel-assistant-bubble'));
    }
    for (const message of state.messages) {
      const bubble = element('p', message.content, 'travel-assistant-bubble');
      bubble.dataset.role = message.role;
      log.append(bubble);
      for (const place of message.places || []) renderPlace(place, message);
      for (const place of message.choices || []) renderPlace(place, { ...message, choice: true });
      renderWeather(message.weather);
    }
    if (state.draft) draftCard(state.draft, undefined);
    if (state.tripProposal?.tripId && pageContext().tripId === state.tripProposal.tripId) {
      draftCard(state.tripProposal.draft, state.tripProposal.tripId);
    }
    if (addPlaceSelection) renderDayPicker();

    const pending = state.pending;
    if (requestController) {
      setStatus('Đang tìm thông tin và soạn câu trả lời…');
    } else {
      setStatus(pending?.error || (pending ? 'Tin nhắn đang chờ gửi lại.' : ''), Boolean(pending));
    }
    retry.hidden = !pending || Boolean(requestController);
    sendButton.disabled = Boolean(requestController);
    launcher.toggleAttribute('data-busy', Boolean(requestController));
    requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
  }

  function setStatus(message, error = false) {
    status.textContent = message;
    status.toggleAttribute('data-error', error);
  }

  function addPlace(place, day) {
    refreshScope();
    if (!place?.name) return;
    if (Number.isInteger(day) && day > 0) {
      const editor = window.TravelTripDetail || window.TravelTripPlanner;
      if (editor?.addPlace) {
        hide();
        return editor.addPlace(place, day);
      }
      openPlanner({ draft: state.draft, place, day });
      return;
    }
    addPlaceSelection = place;
    show();
    log.querySelector('.travel-assistant-day-form select')?.focus({ preventScroll: true });
  }

  function renderDayPicker() {
    const place = addPlaceSelection;
    const card = element('article', null, 'travel-assistant-card');
    card.append(element('h3', `Thêm ${place.name} vào lịch`));
    const row = element('form', null, 'travel-assistant-day-form');
    const select = element('select');
    select.setAttribute('aria-label', 'Chọn ngày trong lịch trình');
    const count = window.TravelTripDetail?.dayCount?.() || window.TravelTripPlanner?.dayCount?.() || state.draft?.days?.length || 14;
    for (let day = 1; day <= count; day++) {
      const option = element('option', `Ngày ${day}`);
      option.value = day;
      select.append(option);
    }
    const submit = element('button', 'Thêm vào lịch', 'btn btn-sm btn-primary');
    submit.type = 'submit';
    row.append(select, submit, action('Hủy', () => { addPlaceSelection = undefined; render(); }));
    row.addEventListener('submit', event => {
      event.preventDefault();
      addPlaceSelection = undefined;
      render();
      addPlace(place, Number(select.value));
    });
    card.append(row);
    log.append(card);
  }

  function trimHistory() {
    if (state.messages.length > LIMIT) state.messages.splice(0, state.messages.length - LIMIT);
  }

  function submit(question, override) {
    refreshScope();
    const message = question.trim();
    if (!message || message.length > input.maxLength || requestController) return;
    let context = requestContext(override);
    const plannerDraft = window.TravelTripPlanner?.getDraft?.();
    if (!context.tripId && plannerDraft?.destination) {
      context = { ...context, destination: plannerDraft.destination, destinationId: plannerDraft.destinationId, ...override };
      if (plannerDraft.destinationId && !override?.placeId) context.placeId = `dest:${plannerDraft.destinationId}`;
    }
    state.pending = { message, context, history: state.messages.slice(-10).map(({ role, content }) => ({ role, content })) };
    input.value = '';
    persist();
    sendPending();
  }

  async function sendPending() {
    refreshScope();
    const pending = state.pending;
    if (!pending || requestController) return;
    const controller = new AbortController();
    requestController = controller;
    const { message, context, history } = pending;
    const tripId = context.tripId;
    const draft = tripId ? (state.tripProposal?.tripId === tripId ? state.tripProposal.draft : undefined) :
      (window.TravelTripPlanner?.getDraft?.() || state.draft);
    const timeout = setTimeout(() => controller.abort(), 110_000);
    render();
    const outgoing = element('p', message, 'travel-assistant-bubble');
    outgoing.dataset.role = 'user';
    log.append(outgoing);
    try {
      const response = await API.request('/chat', {
        method: 'POST',
        body: JSON.stringify({ message, context, history, draft }),
        signal: controller.signal
      });
      if (requestController !== controller) return;
      const data = response?.data;
      if (typeof data?.reply !== 'string' || !data.reply.trim()) throw new Error('Trợ lý chưa gửi được câu trả lời. Bạn có thể thử lại.');
      const { reply, weather } = data;
      const places = data.places?.length ? data.places : (data.place && !weather ? [data.place] : []);
      state.messages.push({ role: 'user', content: message }, {
        role: 'assistant', content: reply, places: places.slice(0, 6), choices: data.choices?.slice(0, 6), weather, question: message
      });
      trimHistory();
      state.context = data.context || context;
      if (data.draft && tripId) state.tripProposal = { draft: data.draft, tripId };
      if (data.draft && !tripId) {
        state.draft = data.draft;
        if (!data.draft.revision || !state.draftRequestId) state.draftRequestId = crypto.randomUUID();
      }
      state.pending = undefined;
      pageDefaultsUsed = true;
    } catch (error) {
      if (requestController !== controller) return;
      pending.error = controller.signal.aborted ? 'Trợ lý phản hồi quá lâu. Vui lòng thử lại.' :
        (error instanceof TypeError ? 'Không kết nối được với Travel Trip. Vui lòng thử lại.' : error.message);
      if (!input.value) input.value = message;
    } finally {
      clearTimeout(timeout);
      if (requestController === controller) {
        requestController = undefined;
        persist();
        render();
      }
    }
  }

  function open(options = {}) {
    refreshScope();
    const { tripId, destination, destinationId, startDate, endDate, question = options.message, send = false } = options;
    if (tripId || destination) {
      explicitPageContext = Object.fromEntries(Object.entries({ tripId, destination, destinationId, startDate, endDate })
        .filter(([, value]) => value != null));
    }
    show();
    if (question) {
      input.value = question.slice(0, input.maxLength);
      if (send) submit(input.value);
      else input.focus({ preventScroll: true });
    }
  }

  function show() {
    if (panel.hidden) previousFocus = document.activeElement;
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    launcher.setAttribute('aria-label', 'Thu nhỏ Trợ lý Travel Trip');
    render();
    layout();
    if (!panel.contains(document.activeElement)) {
      (smallScreen.matches ? title : input).focus({ preventScroll: true });
    }
  }

  function hide() {
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.setAttribute('aria-label', 'Mở Trợ lý Travel Trip');
    if (previousFocus instanceof HTMLElement && previousFocus.isConnected && previousFocus !== document.body &&
        !panel.contains(previousFocus)) previousFocus.focus({ preventScroll: true });
    else launcher.focus({ preventScroll: true });
  }

  function getBounds() {
    return {
      x: viewport?.offsetLeft || 0,
      y: viewport?.offsetTop || 0,
      width: viewport?.width || innerWidth,
      height: viewport?.height || innerHeight
    };
  }

  function intersects(x, y, width, height, rect, gap = 0) {
    return rect && x < rect.right + gap && x + width > rect.left - gap &&
      y < rect.bottom + gap && y + height > rect.top - gap;
  }

  function clamp(value, min, max) { return Math.min(Math.max(value, min), Math.max(min, max)); }

  function layout() {
    const bounds = getBounds();
    const size = launcher.offsetWidth || 64;
    const edge = 10;
    const hotline = document.getElementById('hotline-button')?.getBoundingClientRect();
    const minX = bounds.x + edge;
    const maxX = bounds.x + bounds.width - size - edge;
    const maxY = bounds.y + bounds.height - size - edge;
    const header = smallScreen.matches ? document.querySelector('.site-header')?.getBoundingClientRect() : null;
    const minY = Math.max(bounds.y + edge, Math.min(maxY, (header?.bottom || 0) + edge));
    const x = clamp(Number.isFinite(position?.x) ? position.x : minX + 6, minX, maxX);
    const y = clamp(Number.isFinite(position?.y) ? position.y : maxY - 14, minY, maxY);
    const spots = [{ x, y }];
    if (intersects(x, y, size, size, hotline, edge)) {
      spots.unshift(
        { x: clamp(hotline.left - size - edge, minX, maxX), y },
        { x, y: clamp(hotline.top - size - edge, minY, maxY) },
        { x: clamp(hotline.right + edge, minX, maxX), y },
        { x, y: clamp(hotline.bottom + edge, minY, maxY) }
      );
    }
    const fitting = spots.filter(spot => !intersects(spot.x, spot.y, size, size, hotline, edge));
    const launcherPos = fitting.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] || { x, y };
    Object.assign(launcher.style, { left: `${launcherPos.x}px`, top: `${launcherPos.y}px`, bottom: 'auto' });
    if (panel.hidden) return;

    const right = bounds.x + bounds.width - edge;
    const bottom = bounds.y + bounds.height - edge;
    const width = Math.min(390, bounds.width - 2 * edge);
    const hotlineInView = hotline && hotline.right > bounds.x && hotline.left < right && hotline.top < bottom;
    let height = Math.min(490, Math.max(1, bounds.height - 2 * edge));
    let left;
    let top;
    if (smallScreen.matches) {
      const roomAboveHotline = hotlineInView ? hotline.top - minY - edge : height;
      const sheetBottom = roomAboveHotline >= 145 ? Math.min(bottom, minY + roomAboveHotline) : bottom;
      left = minX + (bounds.width - 2 * edge - width) / 2;
      height = Math.min(height, sheetBottom - minY);
      top = Math.max(minY, sheetBottom - height);
    } else {
      const rightRoom = right - launcherPos.x - size - edge;
      const leftRoom = launcherPos.x - minX - edge;
      if (rightRoom >= width || leftRoom >= width) {
        left = rightRoom >= leftRoom ? launcherPos.x + size + edge : launcherPos.x - width - edge;
        top = clamp(launcherPos.y + size - height, minY, bottom - height);
      } else {
        left = clamp(launcherPos.x + size / 2 - width / 2, minX, right - width);
        const above = launcherPos.y - minY;
        const below = bottom - launcherPos.y - size;
        top = above >= below ? launcherPos.y - height - edge : launcherPos.y + size + edge;
        top = clamp(top, minY, bottom - height);
      }
      if (hotlineInView && hotline.top - minY >= 145 && intersects(left, top, width, height, hotline, edge)) {
        height = Math.min(height, hotline.top - minY - edge);
        top = clamp(top, minY, hotline.top - height - edge);
      }
    }
    Object.assign(panel.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
    panel.toggleAttribute('data-compact', height < 220);
  }

  function scheduleLayout() {
    cancelAnimationFrame(layoutFrame);
    layoutFrame = requestAnimationFrame(layout);
  }

  launcher.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    const { left, top } = launcher.getBoundingClientRect();
    gesture = { id: event.pointerId, clientX: event.clientX, clientY: event.clientY, x: left, y: top, moved: false };
    launcher.setPointerCapture(event.pointerId);
  });

  launcher.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.clientX;
    const dy = event.clientY - gesture.clientY;
    if (!gesture.moved && Math.hypot(dx, dy) < 7) return;
    gesture.moved = true;
    launcher.setAttribute('data-dragging', '');
    position = { x: gesture.x + dx, y: gesture.y + dy };
    scheduleLayout();
  });

  function endGesture(event) {
    if (gesture?.id !== event.pointerId) return;
    suppressClick = gesture.moved || event.type === 'pointercancel';
    if (gesture.moved) {
      layout();
      const { left: x, top: y } = launcher.getBoundingClientRect();
      position = { x, y };
      writeStorage(localStorage, POSITION, position);
    }
    gesture = undefined;
    launcher.removeAttribute('data-dragging');
  }

  launcher.addEventListener('pointerup', endGesture);
  launcher.addEventListener('pointercancel', endGesture);
  launcher.addEventListener('lostpointercapture', endGesture);
  launcher.addEventListener('click', event => {
    if (suppressClick && event.detail > 0) {
      suppressClick = false;
      return;
    }
    if (panel.hidden) open();
    else hide();
  });

  compose.addEventListener('submit', event => {
    event.preventDefault();
    submit(input.value);
  });
  retry.addEventListener('click', () => {
    if (input.value === state.pending?.message) input.value = '';
    sendPending();
  });
  root.querySelector('[data-act=minimize]').addEventListener('click', hide);
  root.querySelector('[data-act=close]').addEventListener('click', () => {
    addPlaceSelection = undefined;
    hide();
  });
  root.querySelector('[data-act=reset]').addEventListener('click', () => {
    position = undefined;
    try { localStorage.removeItem(POSITION); } catch { /* vị trí mặc định vẫn dùng được */ }
    layout();
    setStatus('Đã đặt lại vị trí linh vật.');
  });
  root.querySelector('[data-act=clear]').addEventListener('click', () => {
    if (!window.confirm('Xóa tin nhắn và bản nháp trong cuộc hội thoại này?')) return;
    requestController?.abort();
    requestController = undefined;
    state = { messages: [], context: {} };
    addPlaceSelection = undefined;
    pageDefaultsUsed = false;
    input.value = '';
    persist();
    render();
    input.focus({ preventScroll: true });
  });
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      hide();
    }
  });
  window.addEventListener('resize', scheduleLayout);
  window.addEventListener('storage', refreshScope);
  window.addEventListener('pageshow', refreshScope);
  viewport?.addEventListener('resize', scheduleLayout);
  viewport?.addEventListener('scroll', scheduleLayout);
  document.addEventListener('travel-hotline:ready', scheduleLayout);
  function onOpen(event) { open(event.detail); }
  document.addEventListener('travel-assistant:open', onOpen);
  window.addEventListener('travel-assistant:open', event => {
    if (event.target === window) onOpen(event);
  });
  window.TravelAssistant = { open, addPlace };
  if (state.pending) input.value = state.pending.message;
  layout();
})();
