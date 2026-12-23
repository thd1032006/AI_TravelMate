(function () {
  'use strict';

  if (!window.API || document.querySelector('.travel-assistant')) return;
  const AI_STATE_VERSION = window.API.AI_STATE_VERSION || 'v2.0-fresh';
  if (typeof window.API.ensureFreshAiClientState === 'function') {
    window.API.ensureFreshAiClientState();
  }

  const LIMIT = 12;
  const POSITION = 'travel-trip:assistant-position';
  const smallScreen = matchMedia('(max-width: 640px), (pointer: coarse)');
  const root = document.createElement('div');
  root.className = 'travel-assistant';
  root.innerHTML = `
    <button class="travel-assistant-launch" type="button" aria-label="Mở Trợ lý Travel Trip" aria-controls="travel-assistant-panel" aria-expanded="false">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><path d="M10 3q1.5 8.5 9 10-7.5 1.5-9 9-1.5-7.5-9-9 7.5-1.5 9-10Z"/><path d="M19 1v7M15.5 4.5h7"/></svg>
    </button>
    <section class="travel-assistant-panel" id="travel-assistant-panel" role="dialog" aria-labelledby="travel-assistant-title" hidden>
      <header class="travel-assistant-header">
        <h2 id="travel-assistant-title" tabindex="-1">Trợ lý Travel Trip</h2>
        <div class="travel-assistant-header-actions">
          <button class="travel-assistant-icon" type="button" data-act="minimize" aria-label="Thu nhỏ hội thoại" title="Thu nhỏ">−</button>
          <button class="travel-assistant-icon" type="button" data-act="close" aria-label="Đóng hội thoại" title="Đóng">×</button>
        </div>
      </header>
      <div class="travel-assistant-log" role="log" aria-label="Tin nhắn Trợ lý Travel Trip" tabindex="0"></div>
      <p class="travel-assistant-status" role="status"></p>
      <form class="travel-assistant-compose">
        <input type="text" maxlength="1500" name="message" aria-label="Tin nhắn cho Trợ lý Travel Trip" placeholder="Hỏi tư vấn du lịch hoặc cách dùng Travel Trip…" autocomplete="off">
        <button class="btn btn-primary btn-sm" type="submit">Gửi</button>
      </form>
      <div class="travel-assistant-tools">
        <button type="button" data-act="plan">Lập kế hoạch</button>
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
  let position = readStorage('localStorage', POSITION);
  let gesture;
  let suppressClick = false;
  let requestController;
  let navigating = false;
  let previousFocus;
  let layoutFrame;

  function currentScope() {
    const user = API.auth.getCurrentUser();
    return user?.id != null && API.auth.getToken() ? `user:${user.id}` : 'guest';
  }

  function readStorage(storage, key) {
    try { return JSON.parse(globalThis[storage].getItem(key)); } catch { return null; }
  }

  function writeStorage(storage, key, value) {
    try {
      globalThis[storage].setItem(key, JSON.stringify(value));
      return true;
    } catch { return false; }
  }

  // Strictly independent storage key for the floating assistant — NEVER varies by /planner.html or ?id=
  function conversationKey() {
    return `travel-trip:floating-assistant:${scope}`;
  }

  function readConversation() {
    const saved = readStorage('sessionStorage', conversationKey());
    return saved && Array.isArray(saved.messages) ? saved : { messages: [], context: {} };
  }

  function persist() {
    writeStorage('sessionStorage', conversationKey(), state);
  }

  function refreshScope() {
    const next = currentScope();
    if (next === scope) return;
    requestController?.abort();
    requestController = undefined;
    scope = next;
    state = readConversation();
    input.value = '';
    render();
  }

  // Floating assistant NEVER reads planner/trip state so opening it on /planner.html keeps its exact role.
  function requestContext(override) {
    const base = { ...(state.context || {}) };
    delete base.tripId;
    return { ...base, ...(override || {}), tripId: undefined };
  }

  function element(tag, content, className) {
    const item = document.createElement(tag);
    if (content != null) item.textContent = content;
    if (className) item.className = className;
    return item;
  }

  function actionButton(label, handler, style = 'btn-secondary') {
    const button = element('button', label, `btn btn-sm ${style}`);
    button.type = 'button';
    button.addEventListener('click', handler);
    return button;
  }

  function safeLink(label, target, external = false, className = '') {
    try {
      const url = new URL(target, location.origin);
      if (external ? url.protocol !== 'https:' : url.origin !== location.origin || !target.startsWith('/')) return null;
      const anchor = element('a', label, className);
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
    const displayAddr = place.display_address || place.specific_address || place.address || place.area || 'Chưa xác minh địa chỉ cụ thể';
    const addrEl = element('small');
    addrEl.innerHTML = '<i class="fa-solid fa-location-dot" aria-hidden="true"></i> ';
    addrEl.append(document.createTextNode(displayAddr));
    card.append(addrEl);
    if (place.reason) {
      const reason = place.reason.length > 270 ? `${place.reason.slice(0, 270).trimEnd()}…` : place.reason;
      card.append(element('p', reason));
    }
    const row = element('div', null, 'travel-assistant-row');
    if (message.choice) {
      row.append(actionButton('Dùng địa điểm này', () => {
        if (requestController || !message.question) return;
        submit(message.question, { placeId: place.id, destinationId: place.destinationId });
      }));
    } else {
      const detail = safeLink('Xem chi tiết', place.url, /^https:\/\//.test(place.url || ''));
      if (detail) row.append(detail);
      const dirUrl = place.google_maps_directions_url || place.googleMapsDirectionsUrl;
      const dirLink = safeLink('Chỉ đường Google Maps ↗', dirUrl, true);
      if (dirLink) row.append(dirLink);
      const viewUrl = place.google_maps_url || place.googleMapsUrl;
      const gLink = safeLink(dirLink ? 'Xem trên Google Maps ↗' : 'Mở Google Maps ↗', viewUrl, true);
      if (gLink && (!dirLink || viewUrl !== dirUrl)) row.append(gLink);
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
        const rain = day.rainProbability != null ? ` · Xác suất mưa ${day.rainProbability}%` : '';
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

  // Passive navigation buttons only — navigates ONLY when the user clicks, NEVER transfers chat history/context into planner.
  function renderNavigationActions(actions) {
    if (!Array.isArray(actions) || !actions.length) return;
    const valid = actions.filter(a => a && typeof a.url === 'string' && a.url.startsWith('/') && a.label);
    if (!valid.length) return;
    const row = element('div', null, 'travel-assistant-row');
    for (const act of valid.slice(0, 2)) {
      const link = safeLink(act.label, act.url, false, 'btn btn-sm btn-primary');
      if (link) row.append(link);
    }
    if (row.childElementCount) log.append(row);
  }

  function render() {
    log.replaceChildren();
    if (!state.messages.length) {
      log.append(element(
        'p',
        'Bạn muốn đi đâu? Mình có thể gợi ý điểm đến, chỗ ăn, nơi ở và thời tiết cho chuyến đi.',
        'travel-assistant-bubble'
      ));
      const example = location.pathname.includes('weather') ? 'Cuối tuần này thời tiết Đà Lạt thế nào?'
        : location.pathname.includes('map') ? 'Làm sao đánh dấu nơi mình đã đến?'
        : location.pathname.includes('planner') ? 'Nên ăn gì khi đến Ninh Bình?'
        : 'Gợi ý điểm săn mây ở miền Bắc';
      const suggestion = element('button',example,'tt-suggestion');
      suggestion.onclick = () => { input.value = example; input.focus(); };
      log.append(suggestion);
    }
    for (const message of state.messages) {
      const bubble = element('p', message.content, 'travel-assistant-bubble');
      bubble.dataset.role = message.role;
      bubble.style.whiteSpace = 'pre-line';
      log.append(bubble);
      if (message.showPlaceCards === true && message.responseType !== 'clarify') {
        for (const place of message.places || []) renderPlace(place, message);
      }
      for (const place of message.choices || []) renderPlace(place, { ...message, choice: true });
      renderWeather(message.weather);
      renderNavigationActions(message.actions);
    }

    const pending = state.pending;
    if (requestController && pending?.message) {
      const outgoing = element('p', pending.message, 'travel-assistant-bubble');
      outgoing.dataset.role = 'user';
      outgoing.style.whiteSpace = 'pre-line';
      log.append(outgoing);
    }
    if (requestController) {
      setStatus('Đang tìm thông tin và soạn câu trả lời…');
    } else {
      setStatus(pending?.error || (pending ? 'Tin nhắn đang chờ gửi lại.' : ''), Boolean(pending));
    }
    retry.hidden = !pending || Boolean(requestController);
    sendButton.disabled = Boolean(requestController);
    launcher.toggleAttribute('data-busy', Boolean(requestController));
    requestAnimationFrame(() => {
      const replies = log.querySelectorAll('[data-role=assistant]');
      const last = replies[replies.length - 1];
      if (last && !state.pending && !panel.hidden) {
        log.scrollTop += last.getBoundingClientRect().top - log.getBoundingClientRect().top - 10;
      } else {
        log.scrollTop = log.scrollHeight;
      }
    });
  }

  function setStatus(message, error = false) {
    status.textContent = message;
    status.toggleAttribute('data-error', error);
  }

  function trimHistory() {
    if (state.messages.length > LIMIT) state.messages.splice(0, state.messages.length - LIMIT);
  }

  function submit(question, override) {
    refreshScope();
    const message = question.trim();
    if (!message || message.length > input.maxLength || requestController || navigating) return;
    if (!override && message === state.pending?.message) {
      input.value = '';
      sendPending();
      return;
    }
    const context = requestContext(override);
    const history = state.messages.slice(-10).map(({ role, content, places }) => ({
      role,
      content,
      ...(role === 'assistant' && places?.length ? { cards: places.map(p => p.id).slice(0, 6) } : {})
    }));
    state.pending = { requestId: crypto.randomUUID(), message, context, history };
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
    const timeout = setTimeout(() => controller.abort(), 35_000);
    render();
    try {
      const response = await API.request('/chat', {
        method: 'POST',
        body: JSON.stringify({
          message,
          role: 'assistant',
          surface: 'floating',
          context,
          history,
          requestId: pending.requestId
        }),
        signal: controller.signal
      });
      if (requestController !== controller) return;
      const data = response?.data;
      if (typeof data?.reply !== 'string' || !data.reply.trim()) {
        throw new Error('Trợ lý chưa gửi được câu trả lời. Bạn có thể thử lại.');
      }
      const { reply, weather, responseType } = data;
      const places = Array.isArray(data.places) ? data.places : [];
      const actions = Array.isArray(data.actions) ? data.actions : [];
      state.messages.push({ role: 'user', content: message }, {
        role: 'assistant',
        content: reply,
        responseType: responseType || 'text',
        showPlaceCards: data.showPlaceCards === true,
        places: places.slice(0, 6),
        choices: data.choices?.slice(0, 6),
        weather,
        actions,
        question: message
      });
      trimHistory();
      const nextCtx = data.context && typeof data.context === 'object' ? { ...data.context } : { ...context };
      delete nextCtx.tripId;
      state.context = nextCtx;
      state.pending = undefined;
    } catch (error) {
      if (requestController !== controller) return;
      pending.error = controller.signal.aborted
        ? 'Trợ lý phản hồi quá lâu. Vui lòng thử lại.'
        : (error instanceof TypeError ? 'Không kết nối được với Travel Trip. Vui lòng thử lại.' : error.message);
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
    if (scope === 'guest') {
      if (document.body.classList.contains('tt-auth')) {
        window.toast.info('Đăng nhập để trò chuyện với trợ lý du lịch.');
        document.querySelector('#login-email,#reg-name')?.focus();
        return;
      }
      let target = location.pathname + location.search;
      // Only an explicit home-page request survives sign-in. Never put the text in the URL.
      if (document.querySelector('#voyage-prompt')) {
        try {
          const id = crypto.randomUUID();
          sessionStorage.setItem('traveltrip:advice-draft', JSON.stringify({
            id, text: String(options.question || '').slice(0,500), expires: Date.now()+600000
          }));
          target += '#advice-' + id;
        } catch { /* Login still works if tab storage is disabled. */ }
      }
      navigating = true;
      location.href = `/login.html?redirect=${encodeURIComponent(target)}`;
      return;
    }
    const { question = options.message, send = false } = options;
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
    const defaultX = document.querySelector('.atlas') && bounds.width > 880
      ? maxX - size - 22 : minX + 6;
    const x = clamp(Number.isFinite(position?.x) ? position.x : defaultX, minX, maxX);
    const y = clamp(Number.isFinite(position?.y) ? position.y : maxY - 14, minY, maxY);
    const controls = smallScreen.matches ? [...document.querySelectorAll(
      '[data-assistant-avoid], .leaflet-control-container .leaflet-control'
    )].map(control => control.getBoundingClientRect()).filter(rect => rect.width && rect.height) : [];
    const obstacles = [hotline, ...controls].filter(Boolean);
    const columns = [x, minX, maxX];
    const rows = [y, minY, maxY];
    for (const obstacle of obstacles) {
      columns.push(clamp(obstacle.left - size - edge, minX, maxX), clamp(obstacle.right + edge, minX, maxX));
      rows.push(clamp(obstacle.top - size - edge, minY, maxY), clamp(obstacle.bottom + edge, minY, maxY));
    }
    const spots = columns.flatMap(left => rows.map(top => ({ x: left, y: top })));
    const fitting = spots.filter(spot => obstacles.every(rect => !intersects(spot.x, spot.y, size, size, rect, edge)));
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
    if (smallScreen.matches && bounds.width <= 640) {
      const roomAboveHotline = hotlineInView ? hotline.top - minY - edge : height;
      const sheetBottom = roomAboveHotline >= 145 ? Math.min(bottom, minY + roomAboveHotline) : bottom;
      const maxMobileSheet = Math.max(220, Math.round(bounds.height * 0.58));
      left = minX + (bounds.width - 2 * edge - width) / 2;
      height = Math.min(height, maxMobileSheet, sheetBottom - minY);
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

  // Keep the launcher away from form fields and Leaflet controls on phones.
  const narrow = matchMedia('(max-width:1024px)');
  function dockMobile() {
    const search = document.getElementById('site-search');
    if (!search || document.querySelector('.profile-help-dock')) return;
    if (narrow.matches) search.before(launcher);
    else root.prepend(launcher);
    scheduleLayout();
  }
  narrow.addEventListener('change',dockMobile);
  dockMobile();

  launcher.addEventListener('pointerdown', event => {
    if (launcher.closest('.header-auth')) return;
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
      writeStorage('localStorage', POSITION, position);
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

  // Only transfer the explicitly selected draft. Never copy conversation history.
  root.querySelector('[data-act=plan]').onclick = () => {
    if (input.value.trim().length>500) { setStatus('Hãy rút gọn yêu cầu xuống 500 ký tự trước khi chuyển sang Lập kế hoạch.'); return; }
    try {
      if (input.value.trim()) sessionStorage.setItem('traveltrip:planner-prompt', input.value.trim());
      else sessionStorage.removeItem('traveltrip:planner-prompt');
    } catch { setStatus('Trình duyệt đang chặn lưu bản nháp. Hãy sao chép nội dung trước khi chuyển trang.'); return; }
    location.assign('/planner.html?new=1');
  };
  compose.addEventListener('submit', event => {
    event.preventDefault();
    submit(input.value);
  });
  retry.addEventListener('click', () => {
    if (input.value === state.pending?.message) input.value = '';
    sendPending();
  });
  root.querySelector('[data-act=minimize]').addEventListener('click', hide);
  root.querySelector('[data-act=close]').addEventListener('click', hide);
  root.querySelector('[data-act=reset]').addEventListener('click', () => {
    position = undefined;
    try { localStorage.removeItem(POSITION); } catch { /* vị trí mặc định vẫn dùng được */ }
    layout();
    setStatus('Đã đặt lại vị trí trợ lý.');
  });
  root.querySelector('[data-act=clear]').addEventListener('click', async () => {
    if (typeof window.appConfirm === 'function') {
      const ok = await window.appConfirm('Xóa lịch sử trò chuyện với Trợ lý Travel Trip?', { title: 'Xóa lịch sử trò chuyện', confirmText: 'Xóa lịch sử', danger: true });
      if (!ok) return;
    }
    requestController?.abort();
    requestController = undefined;
    state = { messages: [], context: {} };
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
  window.addEventListener('scroll', scheduleLayout, { passive: true, capture: true });
  window.addEventListener('storage', refreshScope);
  window.addEventListener('pageshow', () => { navigating = false; refreshScope(); });
  viewport?.addEventListener('resize', scheduleLayout);
  viewport?.addEventListener('scroll', scheduleLayout);
  document.addEventListener('travel-hotline:ready', scheduleLayout);
  document.addEventListener('travel-planner:layout', scheduleLayout);
  function onOpen(event) { open(event.detail); }
  document.addEventListener('travel-assistant:open', onOpen);
  window.addEventListener('travel-assistant:open', event => {
    if (event.target === window) onOpen(event);
  });

  // Expose ONLY open() — no shared planner state or inline sync hooks!
  window.TravelAssistant = { open };

  if (state.pending) input.value = state.pending.message;
  if (document.querySelector('#voyage-prompt') && location.hash.startsWith('#advice-') && scope !== 'guest') {
    try {
      const draft = JSON.parse(sessionStorage.getItem('traveltrip:advice-draft'));
      sessionStorage.removeItem('traveltrip:advice-draft');
      if (draft && draft.expires > Date.now() && location.hash === '#advice-' + draft.id) {
        history.replaceState(history.state,'',location.pathname + location.search);
        open({question:draft.text});
      }
    } catch { /* Never send draft text automatically. */ }
  }
  layout();
})();
