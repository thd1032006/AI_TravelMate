'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);
  const M = PlannerModel;
  const { element, attachRevision } = window.TravelItinerary;
  const url = new URL(location.href);
  const idParam = url.searchParams.get('id') || url.searchParams.get('tripId');
  const tripId = /^\d+$/.test(idParam || '') ? Number(idParam) : null;
  const localPrefix = 'travel-trip:editor:';
  const userId = API.auth.getCurrentUser()?.id;
  const scope = userId ? 'user:' + userId : 'guest';
  const formKey = 'travel-trip:planner-form:' + scope;
  const loginKey = 'travel-trip:planner-login';
  const pendingKey = () => localPrefix + scope + ':pending:' + activeTripId;
  const localKey = (id = requestId, forScope = scope) => localPrefix + forScope + ':local:' + id;
  const form = $('trip-planner-form');
  const dateDisplay = new Intl.DateTimeFormat('vi-VN', { timeZone: 'UTC', year: 'numeric', month: '2-digit', day: '2-digit' });
  const money = number => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(number);
  const date = value => value ? dateDisplay.format(new Date(value + 'T00:00:00Z')) : '';
  const statusLabels = { planning: 'Bản nháp', completed: 'Đã hoàn tất', upcoming: 'Sắp khởi hành',
    ongoing: 'Đang diễn ra', cancelled: 'Đã hủy' };
  const nameKey = value => String(value || '').normalize('NFD').replace(/\p{Mark}/gu, '').replace(/đ/gi, 'd').toLowerCase().trim();
  const nav = (tag, label, className) => element(tag, label, className);
  let catalogue = [];
  let activeTripId = tripId;
  let requestId = url.searchParams.get('local') || M.id();
  let current = null;
  let proposal = null;
  let activeDay = 'overview';
  let selected = null;
  let mode = 'create';
  let dirty = false;
  let saving = false;
  let fault = null;
  let savedStatus = null;
  let loginScope = null;
  let revisionPanel;
  let creating = null;
  let retryGeneration = null;
  let generating = false;
  let generationController = null;
  let localRevision = 0;
  let storageNotice = '';
  let queuedPlace = null;
  let activityEditor = null;
  let revision;
  let map;
  const uploaded = new Map();

  function read(storage, key) {
    try { return JSON.parse(storage.getItem(key)); } catch { return null; }
  }

  function write(storage, key, data) {
    try {
      if (data == null) storage.removeItem(key);
      else storage.setItem(key, JSON.stringify(data));
      return true;
    } catch { return false; }
  }

  function setUrl(parameters) {
    history.replaceState(null, '', '/planner.html' + (parameters ? '?' + parameters : ''));
  }

  function button(label, action, className = 'btn btn-secondary btn-sm') {
    const control = nav('button', label, className);
    control.type = 'button';
    control.addEventListener('click', action);
    return control;
  }

  function label(title, control) {
    const wrapper = nav('label', title);
    wrapper.append(control);
    return wrapper;
  }

  function input(type = 'text', value = '') {
    const node = nav('input', null, 'form-input');
    node.type = type;
    node.value = value ?? '';
    return node;
  }

  function select(options, value) {
    const node = nav('select', null, 'form-select');
    for (const [key, title] of options) node.add(new Option(title, key));
    if (value != null) node.value = value;
    return node;
  }

  function feedback(id, message, error = false) {
    const target = $(id);
    target.textContent = message;
    target.toggleAttribute('data-error', error);
  }

  function imageUrl(value) {
    if (!value) return '';
    if (/^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(value)) return value;
    try {
      const parsed = new URL(value, location.origin);
      return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : '';
    } catch { return ''; }
  }

  function durationLabel(plan) { return plan.duration + ' ngày ' + (plan.duration - 1) + ' đêm'; }

  function routeLabel(plan) {
    const stops = plan.destinations.map(stop => stop.name);
    if (plan.endingLocation && plan.endingLocation !== stops.at(-1)) stops.push(plan.endingLocation);
    return [plan.startingLocation, ...stops].filter(Boolean).join(' → ');
  }

  function costLabel(days) {
    const { known, unknown, total } = M.costs(days);
    return (known ? money(total) : 'Chưa nhập') + (unknown ? ' · ' + unknown + ' hoạt động chưa có chi phí' : '');
  }

  function refreshDestinationLabels() {
    const rows = [...$('destination-fields').children];
    rows.forEach((row, index) => {
      row.querySelector('span').textContent = 'Điểm đến ' + (index + 1);
      row.querySelector('input').required = true;
      row.querySelectorAll('button')[0].disabled = index === 0;
      row.querySelectorAll('button')[1].disabled = index === rows.length - 1;
      row.querySelectorAll('button')[2].disabled = rows.length === 1;
    });
    $('add-destination').disabled = rows.length >= 14;
  }

  function addDestination(value = '') {
    const list = $('destination-fields');
    const row = nav('div', null, 'planner-destination');
    const field = input('text', value);
    field.setAttribute('list', 'planner-catalogue');
    field.maxLength = 160;
    const wrapper = nav('label');
    wrapper.append(nav('span'), field);
    function change(action) {
      action();
      refreshDestinationLabels();
      rememberForm();
    }
    const up = button('↑', () => change(() => list.insertBefore(row, row.previousElementSibling)));
    const down = button('↓', () => change(() => list.insertBefore(row.nextElementSibling, row)));
    const remove = button('Xóa', () => change(() => row.remove()));
    up.setAttribute('aria-label', 'Đưa điểm đến lên');
    down.setAttribute('aria-label', 'Đưa điểm đến xuống');
    row.append(wrapper, up, down, remove);
    list.append(row);
    refreshDestinationLabels();
    return field;
  }

  function readForm(validate = false) {
    const stopFields = [...$('destination-fields').querySelectorAll('input')];
    const stopNames = stopFields.map(node => node.value.trim());
    const stops = stopNames.map(name => {
      const matches = catalogue.filter(place => nameKey(place.name) === nameKey(name));
      return { name, id: matches.length === 1 ? matches[0].id : null };
    });
    const startingLocation = $('start-location').value.trim();
    const endMode = $('end-mode').value;
    const endingText = $('ending-location').value.trim();
    const endingLocation = endMode === 'return' ? startingLocation : endMode === 'other' ? endingText : stopNames.at(-1);
    const flexible = $('undecided-dates').checked;
    const startDate = flexible ? null : $('start-date').value;
    const endDate = flexible ? null : $('end-date').value;
    const count = flexible ? Number($('trip-duration').value) : M.duration(startDate, endDate);
    const participants = Number($('trip-participants').value || 2);
    const budget = $('trip-budget').value === '' ? null : Number($('trip-budget').value);
    const budgetUnit = $('budget-unit').value;
    const interests = [...$('trip-interests').querySelectorAll('[aria-pressed="true"]')].map(node => node.textContent);
    if (validate) {
      const error = (field, message) => {
        field.closest('details')?.setAttribute('open', '');
        field.setCustomValidity(message);
        field.reportValidity();
        feedback('planner-form-status', message, true);
        return null;
      };
      if (!startingLocation) return error($('start-location'), 'Nhập nơi xuất phát.');
      const empty = stopNames.findIndex(name => !name);
      if (empty >= 0) return error(stopFields[empty], 'Nhập điểm đến này hoặc xóa ô trống.');
      if (!endingLocation) return error($('ending-location'), 'Nhập nơi kết thúc.');
      if (!flexible && !startDate) return error($('start-date'), 'Chọn ngày đi hoặc chọn Chưa xác định ngày đi.');
      if (!flexible && !endDate) return error($('end-date'), 'Chọn ngày về.');
      if (!Number.isInteger(count) || count < 1 || count > M.maxDays) {
        return error($(flexible ? 'trip-duration' : 'end-date'), 'Chuyến đi cần từ 1 đến ' + M.maxDays + ' ngày. Ngày về phải từ ngày đi trở đi.');
      }
      if (!Number.isInteger(participants) || participants < 1 || participants > 100) {
        return error($('trip-participants'), 'Nhập số người từ 1 đến 100.');
      }
      if (budget != null && (!Number.isSafeInteger(budget) || budget < 0 || budget > 1e12)) {
        return error($('trip-budget'), 'Nhập ngân sách bằng số nguyên từ 0 đến 1.000.000.000.000 đồng.');
      }
      if (budgetUnit === 'per_person' && budget * participants > 1e12) {
        return error($('trip-budget'), 'Ngân sách cả đoàn vượt 1.000.000.000.000 đồng.');
      }
    }
    const first = catalogue.find(place => place.id === stops[0]?.id);
    const fullRoute = stopNames.filter(Boolean).join(' → ');
    const destination = fullRoute.length > 500 ? stopNames[0] + ' và ' + (stops.length - 1) + ' điểm đến' : fullRoute;
    return {
      startingLocation, destination, destinationId: stops[0]?.id ?? null, destinations: stops, endingLocation,
      returnToOrigin: endMode === 'return', endMode, endingText, startDate, endDate, duration: count,
      formStart: $('start-date').value, formEnd: $('end-date').value, flexCount: $('trip-duration').value, flexible,
      participants, budget, budgetUnit, totalBudget: budget == null ? null : budget * (budgetUnit === 'per_person' ? participants : 1),
      travelStyle: $('trip-style').value, travelPace: $('trip-pace').value, transport: $('trip-transport').value.trim(),
      interests, mustVisit: $('must-visit-input').value.trim(), avoid: $('trip-avoid').value.trim(), notes: $('trip-notes').value.trim(),
      coverImage: first?.imageUrl || first?.image_url || '',
      generatedTitle: M.defaultTitle(destination, count), title: M.defaultTitle(destination, count)
    };
  }

  function formDisplay() {
    const flexible = $('undecided-dates').checked;
    $('date-fields').hidden = flexible;
    $('duration-field').hidden = !flexible;
    $('ending-field').hidden = $('end-mode').value !== 'other';
    const { duration: count } = readForm();
    $('duration-summary').textContent = count >= 1 && count <= M.maxDays ? durationLabel({ duration: count }) : '';
  }

  function rememberForm() {
    formDisplay();
    write(sessionStorage, formKey, { form: readForm(), retryGeneration });
  }

  function fillForm(saved = {}) {
    const inputs = {
      'start-location': saved.startingLocation, 'ending-location': saved.endingText ?? saved.endingLocation,
      'start-date': saved.formStart ?? saved.startDate, 'end-date': saved.formEnd ?? saved.endDate,
      'trip-duration': saved.flexCount || saved.duration || 3, 'trip-participants': saved.participants || saved.travelers || 2,
      'trip-budget': saved.budget ?? saved.settings?.budget, 'budget-unit': saved.budgetUnit || 'total',
      'trip-style': saved.travelStyle || 'Tiêu chuẩn', 'trip-pace': saved.travelPace || 'Cân bằng',
      'trip-transport': saved.transport, 'must-visit-input': [].concat(saved.mustVisit || []).join(', '),
      'trip-avoid': [].concat(saved.avoid || []).join(', '), 'trip-notes': saved.notes
    };
    for (const [key, value] of Object.entries(inputs)) $(key).value = value ?? '';
    for (const [key, fallback] of [['trip-style', 'Tiêu chuẩn'], ['trip-pace', 'Cân bằng'], ['budget-unit', 'total']]) {
      if (!$(key).value) $(key).value = fallback;
    }
    $('end-mode').value = saved.endMode ?? (saved.returnToOrigin ? 'return' :
      saved.endingLocation && saved.endingLocation !== M.destinations(saved).at(-1)?.name ? 'other' : 'last');
    $('undecided-dates').checked = saved.flexible ?? (!!saved.duration && !saved.startDate);
    $('destination-fields').replaceChildren();
    const destinations = Array.isArray(saved.destinations) && saved.destinations.length
      ? saved.destinations.map(stop => typeof stop === 'string' ? stop : stop.name)
      : [saved.destination || ''];
    destinations.forEach(addDestination);
    $('trip-interests').querySelectorAll('button').forEach(control => {
      control.setAttribute('aria-pressed', String((saved.interests || []).includes(control.textContent)));
    });
    formDisplay();
  }

  function localDrafts() {
    const list = $('planner-local-list');
    const drafts = [];
    try {
      for (let index = 0; index < localStorage.length; index++) {
        const key = localStorage.key(index);
        if (!key?.startsWith(localKey(''))) continue;
        const saved = read(localStorage, key);
        if (saved?.plan) drafts.push({ ...saved, key, id: key.slice(localKey('').length) });
      }
    } catch { /* Storage may be blocked. */ }
    list.replaceChildren();
    for (const draft of drafts.sort((a, b) => b.updated - a.updated)) {
      const row = nav('div', null, 'planner-local-row');
      const link = nav('a', draft.plan.title);
      link.href = '/planner.html?local=' + encodeURIComponent(draft.id);
      row.append(link, button('Xóa', () => {
        if (confirm('Xóa bản nháp này trên thiết bị?')) {
          write(localStorage, draft.key, null);
          localDrafts();
        }
      }));
      list.append(row);
    }
    $('planner-local-drafts').hidden = !drafts.length;
  }

  function keepWork() {
    if (!current) return false;
    if (activeTripId) return write(sessionStorage, pendingKey(), { plan: current, version: current.version });
    const stored = read(localStorage, localKey());
    if (!creating && (stored?.revision ?? 0) !== localRevision) {
      requestId = M.id();
      localRevision = 0;
      setUrl('local=' + encodeURIComponent(requestId));
      storageNotice = 'Bản nháp đã thay đổi ở tab khác. Phần chỉnh sửa trong tab này được lưu thành bản nháp riêng.';
    }
    const revision = localRevision + 1;
    if (!write(localStorage, localKey(), { plan: current, updated: Date.now(), creating, revision })) return false;
    localRevision = revision;
    return true;
  }

  function status(message) {
    $('planner-load-remote').hidden = fault?.code !== 'TRIP_EDIT_CONFLICT';
    const text = message || (saving ? 'Đang lưu…'
      : fault ? 'Lưu thất bại · ' + fault.message
      : dirty ? 'Có thay đổi chưa đồng bộ'
      : activeTripId ? 'Đã lưu vào tài khoản'
      : storageNotice || 'Bản nháp chỉ lưu trên thiết bị này');
    feedback('planner-save-status', text, !message && !!fault);
  }

  function canEdit() { return !!current && mode === 'edit' && current.isOwner !== false; }
  function shown() { return mode === 'proposal' ? proposal : current; }

  function update(next) {
    current = next;
    dirty = !!activeTripId;
    const kept = keepWork();
    render();
    if (!kept) status('Trình duyệt chưa lưu được bản nháp trên thiết bị. Hãy lưu trước khi đóng trang.');
  }

  function openForm() {
    if (current) fillForm(current);
    $('manual-create-btn').hidden = !!current;
    mode = 'create';
    proposal = null;
    $('planner-workspace').hidden = true;
    $('planner-create').hidden = false;
    $('planner-return').hidden = !current;
    feedback('planner-form-status', '');
    localDrafts();
  }

  function workspace(nextMode, day = activeDay) {
    mode = nextMode;
    activeDay = day;
    selected = null;
    $('planner-create').hidden = true;
    $('planner-workspace').hidden = false;
    setMobile('timeline');
    render();
  }

  function setMobile(view) {
    $('planner-columns').dataset.mobileView = view;
    $('planner-timeline-tab').setAttribute('aria-pressed', String(view === 'timeline'));
    $('planner-map-tab').setAttribute('aria-pressed', String(view === 'map'));
    requestAnimationFrame(() => {
      if (view === 'map') map?.invalidateSize();
      document.dispatchEvent(new Event('travel-planner:layout'));
    });
  }

  function render() {
    const plan = shown();
    if (!plan) return;
    if (activeDay !== 'overview' && activeDay !== 'all' && !plan.days.some(day => String(day.id) === activeDay)) activeDay = 'all';
    const editing = canEdit();
    const hero = $('planner-hero');
    const cover = imageUrl(plan.coverImage);
    hero.style.setProperty('--planner-cover', cover ? 'url(' + JSON.stringify(cover) + ')' : 'none');
    const tripStatus = activeTripId ? (savedStatus ?? plan.status) : 'planning';
    $('planner-trip-state').textContent = mode === 'proposal' ? 'Đề xuất AI' : statusLabels[tripStatus] || statusLabels.planning;
    $('planner-title').textContent = plan.title || plan.destination;
    $('planner-route').textContent = routeLabel(plan);
    $('planner-meta').textContent = [
      durationLabel(plan), plan.startDate ? [...new Set([plan.startDate, plan.endDate])].map(date).join(' – ') : 'Chưa xác định ngày đi',
      plan.participants ? plan.participants + ' người' : ''
    ].filter(Boolean).join(' · ');
    const summary = $('planner-proposal-summary');
    summary.hidden = mode !== 'proposal' || activeDay === 'overview';
    summary.textContent = [plan.summary, 'Chi phí dự kiến · ' + costLabel(plan.days)].filter(Boolean).join(' · ');
    $('planner-save').hidden = !editing;
    $('planner-complete').hidden = !editing || savedStatus === 'completed';
    $('planner-save').disabled = saving;
    $('planner-save').textContent = activeTripId || userId ? 'Lưu' : 'Đăng nhập để lưu';
    $('planner-complete').disabled = saving;
    $('planner-apply').hidden = mode !== 'proposal';
    $('planner-back').hidden = mode !== 'proposal';
    $('planner-preview-toggle').hidden = mode === 'proposal' || plan.isOwner === false;
    $('planner-preview-toggle').textContent = mode === 'preview' ? 'Tiếp tục chỉnh sửa' : 'Xem trước';
    $('planner-save-status').hidden = mode === 'proposal' || plan.isOwner === false;
    $('planner-overview').hidden = activeDay !== 'overview';
    $('planner-days').hidden = activeDay === 'overview';
    if (activeDay === 'overview') renderOverview(plan, editing);
    else renderDays(plan, editing);
    renderTabs(plan);
    if (!map && window.TravelPlannerMap) {
      map = window.TravelPlannerMap.create({
        container: $('planner-map-canvas'), routes: $('planner-map-routes'),
        onSelect: (activityId, dayId) => {
          if (activeDay === 'overview') {
            activeDay = String(dayId);
            render();
          }
          selected = String(activityId);
          setMobile('timeline');
          highlight(true);
        }
      });
    }
    const filtered = activeDay === 'overview' ? 'all' : activeDay;
    $('planner-map-filter').textContent = filtered === 'all' ? 'Tất cả ngày' :
      'Ngày ' + plan.days.find(day => String(day.id) === filtered)?.day;
    map?.update(plan.days, filtered);
    if (!map) $('planner-map-routes').textContent = 'Bản đồ hiện chưa tải được.';
    highlight();
    if (mode !== 'proposal') status();
    document.dispatchEvent(new Event('travel-planner:layout'));
  }

  function renderTabs(plan) {
    const choices = [['overview', 'Tổng quan'], ['all', 'Tất cả'], ...plan.days.map(day => [String(day.id), 'Ngày ' + day.day])];
    const bar = $('planner-day-tabs');
    const focus = document.activeElement?.dataset?.plannerDay;
    bar.replaceChildren(...choices.map(([key, text]) => {
      const control = button(text, () => { activeDay = key; selected = null; render(); }, 'planner-day-tab');
      control.dataset.plannerDay = key;
      control.setAttribute('aria-pressed', String(activeDay === key));
      return control;
    }));
    const active = [...bar.children].find(control => control.dataset.plannerDay === activeDay);
    if (focus) active?.focus({ preventScroll: true });
    if (active) {
      const left = active.offsetLeft - bar.offsetLeft;
      if (left < bar.scrollLeft || left + active.offsetWidth > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = left;
    }
  }

  function highlight(scroll = false) {
    for (const row of $('planner-days').querySelectorAll('[data-activity-id]')) {
      const match = row.dataset.activityId === selected;
      row.toggleAttribute('data-selected', match);
      if (match && scroll) {
        row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        row.querySelector('.planner-activity-link')?.focus({ preventScroll: true });
      }
    }
  }

  function renderDays(plan, editing) {
    const days = activeDay === 'all' ? plan.days : plan.days.filter(day => String(day.id) === activeDay);
    $('planner-days').replaceChildren(...days.map(day => {
      const section = nav('section', null, 'planner-panel planner-day');
      const header = nav('header', null, 'planner-day-head');
      const details = nav('div');
      details.append(nav('h2', ['Ngày ' + day.day, date(day.date)].filter(Boolean).join(' · ')));
      const places = [...new Set(day.activities.map(item => item.destination_name || item.area || item.place).filter(Boolean))];
      const planned = (Array.isArray(day.destinations) && day.destinations.join(' · ')) || day.destination || day.title;
      const destinations = places.join(' · ') || planned || (plan.destinations.length === 1 && plan.destinations[0].name);
      details.append(nav('p', destinations || 'Chưa chọn điểm đến trong ngày', 'planner-muted'));
      details.append(nav('p', 'Dự kiến ' + costLabel([day]), 'planner-muted'));
      header.append(details);
      if (editing) header.append(button('+ Thêm hoạt động', () => openActivity(day.id), 'btn btn-primary btn-sm'));
      section.append(header);
      if (!day.activities.length) section.append(nav('p', 'Chưa có hoạt động trong ngày này.', 'planner-empty'));
      const warnings = M.conflicts(day.activities);
      const timeline = nav('ol', null, 'planner-activities');
      day.activities.forEach((activity, index) => timeline.append(renderActivity(plan, day, activity, index, editing, warnings.get(activity.id))));
      section.append(timeline);
      return section;
    }));
  }

  function renderActivity(plan, day, activity, index, editing, warning) {
    const row = nav('li', null, 'planner-activity');
    row.dataset.activityId = String(activity.id);
    const [from, to] = M.times(activity);
    const left = nav('div', null, 'planner-activity-time');
    left.append(nav('span', index + 1, 'planner-stop-number'), nav('span', from ? [from, to].filter(Boolean).join(' – ') : 'Chưa đặt giờ'));
    const body = nav('div', null, 'planner-activity-body');
    const title = button(activity.title || activity.place || 'Hoạt động', () => {
      selected = String(activity.id);
      highlight();
      map?.select(selected);
    }, 'planner-activity-link');
    body.append(title, nav('p', M.activityTypes[M.activityType(activity.type)], 'planner-muted'));
    const locationLabel = [activity.place !== activity.title ? activity.place : '', activity.address].filter(Boolean).join(' · ');
    if (locationLabel) body.append(nav('p', locationLabel, 'planner-muted'));
    if (!M.coordinates(activity)) {
      const text = nav('span', 'Chưa định vị', 'planner-unlocated');
      if (editing) text.append(button('Chọn vị trí', () => openActivity(day.id, activity), 'btn btn-ghost btn-sm'));
      body.append(text);
    }
    if (activity.description || activity.notes) body.append(nav('p', activity.notes || activity.description, 'planner-activity-notes'));
    const cost = M.amount(activity);
    body.append(nav('p', cost == null ? 'Chi phí chưa nhập' : 'Dự kiến ' + money(cost), 'planner-muted'));
    if (activity.costNote) body.append(nav('p', activity.costNote, 'planner-muted'));
    if (activity.placeMatch === 'ambiguous' || activity.locationStatus === 'ambiguous') {
      body.append(nav('p', 'Có nhiều địa điểm trùng tên. Hãy chọn đúng địa điểm trong danh mục.', 'planner-warning'));
    }
    const src = imageUrl(activity.imageUrl || activity.image_url);
    if (src) {
      const img = nav('img', null, 'planner-activity-image');
      img.src = src;
      img.alt = 'Ảnh ' + (activity.title || activity.place || 'hoạt động');
      img.loading = 'lazy';
      body.append(img);
    }
    if (warning) body.append(nav('p', warning, 'planner-warning'));
    if (editing) {
      const actions = nav('div', null, 'planner-activity-actions');
      const up = button('↑', () => moveItem(day, activity, day.id, index - 1));
      const down = button('↓', () => moveItem(day, activity, day.id, index + 1));
      up.disabled = index === 0;
      down.disabled = index === day.activities.length - 1;
      up.setAttribute('aria-label', 'Đưa ' + title.textContent + ' lên');
      down.setAttribute('aria-label', 'Đưa ' + title.textContent + ' xuống');
      actions.append(button('Sửa', () => openActivity(day.id, activity)), up, down);
      if (plan.days.length > 1) {
        const move = select([['', 'Chuyển ngày…'], ...plan.days.filter(item => item.id !== day.id)
          .map(item => [String(item.id), 'Đầu ngày ' + item.day])]);
        move.setAttribute('aria-label', 'Chuyển ' + title.textContent + ' sang ngày khác');
        move.addEventListener('change', () => { if (move.value) moveItem(day, activity, move.value, 0); });
        actions.append(move);
      }
      actions.append(button('Xóa', () => {
        if (!confirm('Xóa hoạt động “' + title.textContent + '”?')) return;
        selected = null;
        update({ ...current, days: current.days.map(item => item.id === day.id
          ? { ...item, activities: item.activities.filter(entry => entry.id !== activity.id) } : item) });
      }, 'btn btn-ghost btn-sm'));
      body.append(actions);
    }
    row.append(left, body);
    return row;
  }

  function moveItem(day, activity, target, index) {
    const days = M.move(current.days, day.id, activity.id, target, index);
    selected = String(activity.id);
    if (activeDay !== 'all') activeDay = String(target);
    update({ ...current, days });
    highlight(true);
  }

  function renderOverview(plan, editing) {
    const target = $('planner-overview');
    const expenseOpen = $('planner-expenses')?.open;
    target.replaceChildren();
    const summary = nav('section', null, 'planner-panel planner-overview');
    summary.append(nav('h2', 'Tổng quan'));
    summary.append(nav('p', 'Chi phí dự kiến · ' + costLabel(plan.days)));
    const budget = plan.budget ?? plan.settings?.budget;
    const total = plan.totalBudget;
    summary.append(nav('p', budget != null
      ? 'Ngân sách · ' + money(budget) + (plan.budgetUnit === 'per_person' ? ' mỗi người · ' + money(total) + ' cả đoàn' : ' cả đoàn')
      : 'Ngân sách · ' + (total ? money(total) + ' cả đoàn' : 'Chưa đặt'), 'planner-muted'));
    if (plan.summary) summary.append(nav('p', plan.summary, 'planner-activity-notes'));
    if (plan.notes) summary.append(nav('p', plan.notes, 'planner-activity-notes'));
    const assumptions = plan.assumptions || plan.settings?.assumptions || [];
    const suggestions = plan.budgetSuggestions || plan.settings?.budgetSuggestions || [];
    if (assumptions.length || suggestions.length) {
      const notes = nav('ul', null, 'planner-summary-notes');
      for (const item of [...assumptions, ...suggestions]) notes.append(nav('li', item));
      summary.append(notes);
    }
    if (plan.weather?.message) summary.append(nav('p', plan.weather.message, 'planner-muted'));
    if (editing) {
      const metadata = nav('form', null, 'planner-metadata');
      const title = input('text', plan.title);
      title.maxLength = 250;
      title.required = true;
      const participants = input('number', plan.participants || 2);
      participants.min = 1;
      participants.max = 100;
      participants.required = true;
      const cover = input('file');
      cover.accept = 'image/jpeg,image/png,image/webp,image/gif';
      const remove = input('checkbox');
      const fields = nav('div', null, 'planner-fields');
      fields.append(label('Tên chuyến đi', title), label('Số người', participants), label('Đổi ảnh bìa', cover));
      const removeLabel = label('Bỏ ảnh bìa', remove);
      removeLabel.className = 'planner-check planner-check-reverse';
      if (plan.coverImage) fields.append(removeLabel);
      const submit = nav('button', 'Cập nhật tổng quan', 'btn btn-primary btn-sm');
      submit.type = 'submit';
      const actions = nav('div', null, 'planner-actions');
      actions.append(submit, button('Đổi ngày đi', () => openResize()), button('+ Thêm ngày', () => {
        if (current.days.length < M.maxDays) update(M.resize(current, current.startDate, current.days.length + 1));
      }));
      actions.lastElementChild.disabled = plan.days.length >= M.maxDays;
      const problem = nav('p', '', 'planner-feedback');
      problem.setAttribute('role', 'status');
      metadata.append(fields, problem, actions);
      metadata.addEventListener('submit', async event => {
        event.preventDefault();
        if (!title.value.trim()) { title.focus(); return; }
        submit.disabled = true;
        try {
          const participantsCount = Number(participants.value);
          const nextTotal = current.budgetUnit === 'per_person' && budget != null ? budget * participantsCount : current.totalBudget;
          if (nextTotal > 1e12) throw new Error('Ngân sách cả đoàn vượt 1.000.000.000.000 đồng.');
          const uploadedCover = cover.files[0] ? await readImage(cover.files[0]) : null;
          update({ ...current, title: title.value.trim(), coverImage: uploadedCover ?? (remove.checked ? null : current.coverImage),
            participants: participantsCount, totalBudget: nextTotal });
        } catch (error) {
          problem.textContent = error.message;
          problem.setAttribute('data-error', '');
          submit.disabled = false;
        }
      });
      summary.append(metadata);
      const tools = nav('div', null, 'planner-actions planner-overview-tools');
      tools.append(button('Tạo đề xuất mới với AI', openForm));
      if (activeTripId) {
        tools.append(button(plan.isPublic ? 'Đặt riêng tư' : 'Chia sẻ công khai', () => share(!plan.isPublic)));
        if (plan.isPublic) {
          tools.append(button('Sao chép liên kết xem', async () => {
            try {
              await navigator.clipboard.writeText(location.origin + '/planner.html?id=' + activeTripId + '&view=1');
              status('Đã sao chép liên kết xem lịch trình.');
            } catch { status('Đường dẫn xem · ' + location.origin + '/planner.html?id=' + activeTripId + '&view=1'); }
          }));
        }
      }
      summary.append(tools);
    }
    target.append(summary);
    if (editing && activeTripId) target.append(renderExpenses(plan, expenseOpen));
    const revisions = $('planner-revision') || nav('section', null, 'planner-panel itinerary-preview');
    revisions.id = 'planner-revision';
    revisions.hidden = !editing;
    if (!revision) {
      revisions.append(nav('h2', 'Điều chỉnh với AI'));
      revision = attachRevision(revisions, {
        getPlan: () => current,
        async apply(updated) {
          if (updated.revision?.baseDaysVersion && updated.revision.baseDaysVersion !== current.daysVersion) {
            throw new Error('Lịch trình đã thay đổi. Hãy yêu cầu một phương án mới.');
          }
          update(M.normalize({ ...current, days: updated.days, assumptions: updated.assumptions ?? current.assumptions,
            budgetSuggestions: updated.budgetSuggestions ?? current.budgetSuggestions }));
        }
      });
    }
    target.append(revisions);
    revision.setDay();
  }

  function renderExpenses(plan, open) {
    const expensePanel = nav('details', null, 'planner-panel planner-expenses');
    const expenses = plan.expenses || [];
    expensePanel.open = $('planner-expenses')?.open || false;
    expensePanel.id = 'planner-expenses';
    expensePanel.append(nav('summary', 'Chi tiêu thực tế · ' + money(expenses.reduce((sum, expense) => sum + expense.amount, 0))));
    const error = nav('p', '', 'planner-feedback');
    error.setAttribute('role', 'status');
    for (const expense of expenses) {
      const entry = nav('div', null, 'planner-local-row');
      entry.append(nav('span', [expense.description || expense.category, money(expense.amount), date(expense.date)].filter(Boolean).join(' · ')),
        button('Xóa', async event => {
          if (!confirm('Xóa khoản chi này?')) return;
          event.currentTarget.disabled = true;
          try {
            await API.trips.deleteExpense(activeTripId, expense.id);
            current = { ...current, expenses: current.expenses.filter(item => item.id !== expense.id) };
            render();
          } catch (failure) { error.textContent = failure.message; }
        }));
      expensePanel.append(entry);
    }
    const expenseForm = nav('form', null, 'planner-fields');
    const description = input();
    description.required = true;
    description.maxLength = 160;
    const amount = input('number');
    amount.min = 1;
    amount.required = true;
    const when = input('date');
    const category = select([['activity', 'Tham quan'], ['food', 'Ăn uống'], ['transport', 'Di chuyển'],
      ['accommodation', 'Lưu trú'], ['other', 'Khác']]);
    const add = nav('button', 'Thêm khoản chi', 'btn btn-secondary btn-sm');
    add.type = 'submit';
    expenseForm.append(label('Mô tả khoản chi', description), label('Số tiền (₫)', amount),
      label('Ngày chi', when), label('Danh mục', category), add);
    expenseForm.addEventListener('submit', async event => {
      event.preventDefault();
      add.disabled = true;
      try {
        const response = await API.trips.addExpense(activeTripId, {
          description: description.value.trim(), amount: Number(amount.value), category: category.value,
          date: when.value || null
        });
        current = { ...current, expenses: [...(current.expenses || []), response.data] };
        render();
      } catch (failure) { error.textContent = failure.message; add.disabled = false; }
    });
    expensePanel.append(expenseForm, error);
    return expensePanel;
  }

  function readImage(file) {
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      return Promise.reject(new Error('Chọn ảnh JPEG, PNG, WebP hoặc GIF tối đa 2 MB.'));
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Không thể đọc ảnh đã chọn.'));
      reader.readAsDataURL(file);
    });
  }

  let searchTimer;
  let searchVersion = 0;
  function setPlace(place, populate = true) {
    activityEditor.place = place;
    const point = M.coordinates(place);
    $('activity-clear-place').hidden = !place;
    $('activity-location-status').textContent = place
      ? place.name + (point ? ' · Đã định vị' : ' · Chưa có tọa độ trong danh mục')
      : 'Chưa định vị. Chọn địa điểm từ danh mục để thêm ghim.';
    if (populate && place) {
      const title = $('activity-name');
      if (!title.value || title.value === activityEditor.lastPlaceName) title.value = place.name;
      $('activity-address').value = place.address || '';
      activityEditor.lastPlaceName = place.name;
      $('activity-place-search').value = place.name;
    }
  }

  function openActivity(dayId, activity, place) {
    const day = current.days.find(item => String(item.id) === String(dayId));
    if (!day || !canEdit()) return false;
    ++searchVersion;
    $('planner-activity-form').reset();
    $('activity-results').replaceChildren();
    feedback('activity-feedback', '');
    const [start, end] = M.times(activity || {});
    $('planner-activity-heading').textContent = (activity ? 'Sửa hoạt động' : 'Thêm hoạt động') + ' · Ngày ' + day.day;
    $('activity-type').value = activity ? M.activityType(activity.type) : 'sightseeing';
    $('activity-name').value = activity?.title || activity?.place || '';
    $('activity-address').value = activity?.address || '';
    $('activity-cost').value = M.amount(activity || {}) ?? '';
    $('activity-start').value = start;
    $('activity-end').value = end;
    $('activity-end').disabled = activity != null && !end;
    $('activity-end').setCustomValidity('');
    $('activity-unknown-end').checked = activity != null && !end;
    $('activity-notes').value = activity?.notes || activity?.description || '';
    $('activity-remove-image-field').hidden = !(activity?.imageUrl || activity?.image_url);
    activityEditor = { dayId: day.id, activity, lastPlaceName: activity?.place };
    if (activity?.place_id || activity?.placeId || M.coordinates(activity)) {
      setPlace({ ...activity, name: activity.place || activity.title }, false);
      $('activity-place-search').value = activity.place || activity.title;
    } else setPlace(null);
    if (place) setPlace(place);
    $('planner-activity').showModal();
    return true;
  }

  function searchPlaces() {
    const query = $('activity-place-search').value.trim();
    const results = $('activity-results');
    const version = ++searchVersion;
    clearTimeout(searchTimer);
    results.replaceChildren();
    if (query.length < 2) return;
    searchTimer = setTimeout(async () => {
      try {
        const { data } = await API.request('/places/search?' + new URLSearchParams({ q: query, limit: '15' }));
        if (version !== searchVersion || !$('planner-activity').open) return;
        for (const place of data || []) {
          const details = [place.destination_name, place.address].filter(Boolean).join(' · ');
          const option = button(place.name, () => {
            setPlace(place);
            results.replaceChildren();
            $('activity-name').focus();
          }, 'planner-place-option');
          if (details) option.append(nav('small', details));
          results.append(option);
        }
        if (!results.children.length) results.append(nav('p', 'Không tìm thấy địa điểm. Bạn có thể lưu hoạt động tự do.'));
      } catch {
        if (version === searchVersion) results.replaceChildren(nav('p', 'Chưa tìm được địa điểm. Hãy thử lại hoặc lưu hoạt động tự do.'));
      }
    }, 250);
  }

  async function saveActivity(event) {
    event.preventDefault();
    const { dayId, activity, place } = activityEditor;
    const title = $('activity-name').value.trim();
    const start = $('activity-start').value;
    const end = $('activity-unknown-end').checked ? '' : $('activity-end').value;
    if (!title) { $('activity-name').focus(); return; }
    if (end && (!start || end <= start)) {
      $('activity-end').setCustomValidity('Giờ kết thúc phải sau giờ bắt đầu.');
      $('activity-end').reportValidity();
      return;
    }
    const control = event.submitter;
    control.disabled = true;
    try {
      const file = $('activity-image').files[0];
      const image = file ? await readImage(file) : $('activity-remove-image').checked ? null : activity?.imageUrl ?? activity?.image_url ?? null;
      const cost = $('activity-cost').value === '' ? null : Number($('activity-cost').value);
      const point = M.coordinates(place);
      const placeId = place?.place_id ?? place?.placeId ?? place?.id ?? null;
      const notes = $('activity-notes').value.trim();
      const next = {
        ...activity, id: activity?.id ?? M.id(), title, place: place?.name ?? '', placeId, place_id: placeId,
        address: $('activity-address').value.trim(), lat: point?.lat ?? null, lng: point?.lng ?? null,
        latitude: point?.lat ?? null, longitude: point?.lng ?? null, locationStatus: point ? 'verified' : 'unverified',
        destination_name: place?.destination_name ?? '', area: place?.destination_name ?? place?.area ?? '',
        type: $('activity-type').value, start_time: start || null, end_time: end || null,
        time: [start, end].filter(Boolean).join(' – '), notes, description: notes,
        estimatedCost: cost, estimated_cost_vnd: cost, costUnknown: cost == null, imageUrl: image, image_url: image
      };
      const days = current.days.map(day => day.id === dayId ? {
        ...day, activities: activity ? day.activities.map(entry => entry.id === activity.id ? next : entry) : [...day.activities, next]
      } : day);
      selected = String(next.id);
      $('planner-activity').close();
      update({ ...current, days });
      highlight(true);
    } catch (error) { feedback('activity-feedback', error.message, true); }
    finally { control.disabled = false; }
  }

  function openResize() {
    $('resize-undecided').checked = !current.startDate;
    $('resize-start').value = current.startDate || '';
    $('resize-duration').value = current.duration;
    resizeImpact();
    $('planner-resize').showModal();
  }

  function resizeImpact() {
    const flexible = $('resize-undecided').checked;
    $('resize-start-field').hidden = flexible;
    $('resize-start').required = !flexible;
    const count = Number($('resize-duration').value);
    const affected = current.days.slice(count).filter(day => day.activities.length);
    const box = $('resize-impact');
    box.replaceChildren();
    if (count < 1 || count > M.maxDays || !affected.length) return;
    const title = affected.map(day => 'Ngày ' + day.day + ' (' + day.activities.length + ' hoạt động)').join(', ');
    const impact = select([['', 'Chọn cách xử lý'], ['move', 'Chuyển về cuối Ngày ' + count], ['delete', 'Xác nhận xóa các hoạt động']]);
    impact.id = 'resize-action';
    impact.required = true;
    box.append(nav('p', 'Các ngày sẽ bị bỏ · ' + title, 'planner-warning'), label('Hoạt động bị ảnh hưởng', impact));
  }

  function payload(plan) {
    const fields = ['title', 'destination', 'destinationId', 'startingLocation', 'coverImage', 'startDate', 'endDate', 'duration',
      'totalBudget', 'status', 'participants', 'travelStyle', 'travelPace', 'interests', 'notes', 'days', 'destinations',
      'endingLocation', 'returnToOrigin', 'budget', 'budgetUnit', 'transport', 'mustVisit', 'avoid', 'assumptions',
      'budgetSuggestions', 'generatedTitle', 'summary'];
    return Object.fromEntries(fields.filter(key => plan[key] !== undefined).map(key => [key, plan[key]]));
  }

  async function serverImage(src) {
    if (!src?.startsWith?.('data:image/')) return src;
    if (!uploaded.has(src)) {
      const result = await API.upload.image(src);
      if (!result.success || !result.url) throw new Error('Chưa tải được ảnh lên máy chủ.');
      uploaded.set(src, result.url);
    }
    return uploaded.get(src);
  }

  async function serverPayload(plan) {
    const data = payload(plan);
    data.coverImage = await serverImage(data.coverImage);
    const days = [];
    for (const day of data.days) {
      const activities = [];
      for (const activity of day.activities) {
        const original = activity.imageUrl || activity.image_url;
        const image = await serverImage(original);
        activities.push(image === original ? activity : { ...activity, imageUrl: image, image_url: image });
      }
      days.push({ ...day, activities });
    }
    return { ...data, days };
  }

  function login(complete) {
    if (activeTripId) {
      keepWork();
      location.assign('/login.html?redirect=' + encodeURIComponent('/planner.html?id=' + activeTripId));
      return;
    }
    if (!write(sessionStorage, loginKey, { plan: current, requestId, scope, complete, creating })) {
      status('Trình duyệt đang chặn lưu bản nháp qua bước đăng nhập.');
      return;
    }
    location.assign('/login.html?redirect=' + encodeURIComponent('/planner.html?resume=' + requestId));
  }

  async function persist(complete = false) {
    if (!current || current.isOwner === false || saving) return false;
    if (!API.auth.getToken()) { login(complete); return false; }
    if (complete && current.status !== 'completed') {
      current = { ...current, status: 'completed' };
      dirty = true;
      keepWork();
    }
    if (activeTripId && !dirty) return true;
    const requested = current;
    saving = true;
    fault = null;
    renderSaveControls();
    status();
    try {
      if (!activeTripId) {
        creating ||= { plan: requested };
        keepWork();
        creating.payload ||= await serverPayload(creating.plan);
        keepWork();
        const response = await API.trips.create({ ...creating.payload, requestId });
        const id = Number(response.data?.id);
        if (!response.success || !Number.isSafeInteger(id) || id < 1) {
          throw new Error('Máy chủ chưa trả mã chuyến đi hợp lệ.');
        }
        write(localStorage, localKey(), null);
        if (loginScope && loginScope !== scope) write(localStorage, localKey(requestId, loginScope), null);
        write(sessionStorage, loginKey, null);
        setUrl('id=' + id);
        activeTripId = id;
        const saved = response.data;
        savedStatus = creating.plan.status;
        const changedSinceCreate = JSON.stringify(payload(creating.plan)) !== JSON.stringify(payload(current));
        if (changedSinceCreate || saved.version > 1) {
          current = { ...current, id, version: saved.version, daysVersion: saved.daysVersion };
          dirty = true;
          creating = null;
          keepWork();
          if (saved.version > 1) {
            fault = { code: 'TRIP_EDIT_CONFLICT', message: 'Chuyến đã được thay đổi ở phiên khác. Bản chỉnh sửa của bạn vẫn ở đây.' };
            return false;
          }
        } else {
          current = M.normalize({ ...requested, ...creating.payload, ...saved, id, isOwner: true });
          creating = null;
          dirty = false;
          render();
          return true;
        }
      }
      const snapshot = current;
      const data = await serverPayload(snapshot);
      const response = await API.trips.update(activeTripId, { ...data, expectedVersion: snapshot.version });
      if (!response.success) throw new Error('Máy chủ chưa xác nhận lưu chuyến đi.');
      const saved = response.data;
      savedStatus = snapshot.status;
      if (current !== snapshot) {
        current = { ...current, version: saved.version, daysVersion: saved.daysVersion };
        dirty = true;
        keepWork();
      } else {
        current = M.normalize({ ...current, ...data, ...saved, isOwner: true });
        dirty = false;
        write(sessionStorage, pendingKey(), null);
      }
      render();
      return !dirty;
    } catch (error) {
      if (error.status === 401) login(complete);
      fault = error;
      keepWork();
      return false;
    } finally {
      saving = false;
      renderSaveControls();
      status();
    }
  }

  function renderSaveControls() {
    $('planner-save').disabled = saving;
    $('planner-complete').disabled = saving;
  }

  async function share(isPublic) {
    if (saving || (dirty && !await persist())) return;
    saving = true;
    renderSaveControls();
    status();
    try {
      const response = await API.trips.share(activeTripId, isPublic, current.version);
      current = { ...current, isPublic: response.isPublic ?? isPublic,
        version: response.data?.version ?? current.version, daysVersion: response.data?.daysVersion ?? current.daysVersion };
      if (dirty) keepWork();
      render();
    } catch (error) { fault = error; }
    finally { saving = false; renderSaveControls(); status(); }
  }

  async function loadTrip({ discard = false } = {}) {
    $('planner-create').hidden = true;
    $('planner-loading').hidden = false;
    feedback('planner-loading', 'Đang tải chuyến đi…');
    try {
      const { data } = await API.request('/trips/' + activeTripId);
      if (!data) throw new Error('Không tìm thấy chuyến đi.');
      savedStatus = data.status;
      const pending = data.isOwner && !discard ? read(sessionStorage, pendingKey()) : null;
      current = M.normalize(pending?.plan || data);
      dirty = !!pending;
      fault = pending && pending.version !== data.version
        ? { code: 'TRIP_EDIT_CONFLICT', message: 'Chuyến trên tài khoản đã thay đổi. Bản chỉnh sửa của bạn vẫn ở đây.' } : null;
      if (discard) write(sessionStorage, pendingKey(), null);
      const viewer = url.searchParams.get('view') === '1' || !data.isOwner;
      $('planner-loading').hidden = true;
      workspace(viewer ? 'preview' : 'edit', viewer || url.searchParams.get('day') === 'all' ? 'all' : 'overview');
      if (!viewer && url.searchParams.get('mode') === 'ai') openForm();
      else if (idParam && !url.searchParams.has('id')) setUrl('id=' + activeTripId);
    } catch (error) {
      if (error.status === 401) {
        const link = nav('a', 'Đăng nhập để mở chuyến đi');
        const viewer = url.searchParams.get('view') === '1' ? '&view=1' : '';
        link.href = '/login.html?redirect=' + encodeURIComponent('/planner.html?id=' + activeTripId + viewer);
        $('planner-loading').replaceChildren(link);
      } else feedback('planner-loading', error.message || 'Không thể mở chuyến đi.', true);
    }
  }

  function startManual() {
    const values = readForm(true);
    if (!values) return;
    generationController?.abort();
    if (current) { workspace('edit'); return; }
    current = M.normalize({ ...values, isOwner: true });
    if (queuedPlace) current = M.normalize({ ...current, days: window.TravelItinerary.withPlace(current.days, queuedPlace.place, queuedPlace.day) });
    queuedPlace = null;
    setUrl('local=' + encodeURIComponent(requestId));
    const kept = keepWork();
    workspace('edit', String(current.days[0].id));
    if (!kept) status('Trình duyệt chưa lưu được bản nháp trên thiết bị. Hãy lưu trước khi đóng trang.');
  }

  async function generate(event) {
    event.preventDefault();
    if (generating) return;
    const values = readForm(true);
    if (!values) return;
    if (values.duration > 14) {
      feedback('planner-form-status', 'AI hỗ trợ tối đa 14 ngày. Bạn có thể tự tạo và chỉnh sửa chuyến dài hơn.', true);
      $(values.flexible ? 'trip-duration' : 'end-date').focus();
      return;
    }
    generating = true;
    generationController = new AbortController();
    const { signal } = generationController;
    const fingerprint = JSON.stringify({ ...values, coverImage: undefined, destinationId: undefined,
      destinations: values.destinations.map(stop => stop.name) });
    if (!retryGeneration?.input || retryGeneration.fingerprint !== fingerprint) {
      retryGeneration = { fingerprint, input: { ...values, requestId: M.id() } };
    }
    rememberForm();
    feedback('planner-form-status', 'Trợ lý đang tạo đề xuất…');
    $('generate-ai-btn').disabled = true;
    try {
      const response = await API.trips.generateItinerary(retryGeneration.input, { signal });
      if (signal.aborted) return;
      if (!response.data || !Array.isArray(response.data.days) || response.data.days.length !== values.duration) {
        throw new Error('Đề xuất chưa có đủ số ngày yêu cầu. Hãy thử lại.');
      }
      proposal = M.normalize({ ...values, ...response.data,
        generatedTitle: response.data.generatedTitle ?? response.data.title ?? values.generatedTitle });
      if (queuedPlace) proposal = M.normalize({ ...proposal, days: window.TravelItinerary.withPlace(proposal.days, queuedPlace.place, queuedPlace.day) });
      retryGeneration = null;
      rememberForm();
      workspace('proposal', 'all');
      $('planner-title').focus();
    } catch (error) {
      if (!signal.aborted) feedback('planner-form-status', error.message || 'Chưa tạo được đề xuất. Hãy thử lại.', true);
    }
    finally {
      generating = false;
      generationController = null;
      $('generate-ai-btn').disabled = false;
    }
  }

  function acceptProposal() {
    if (!proposal || mode !== 'proposal') return;
    const accepted = proposal;
    proposal = null;
    queuedPlace = null;
    if (current) {
      const { version, daysVersion, status, isPublic, expenses, id, isOwner } = current;
      current = { ...accepted, version, daysVersion, status, isPublic, expenses, id, isOwner };
      dirty = !!activeTripId;
    } else {
      current = { ...accepted, isOwner: true };
      setUrl('local=' + encodeURIComponent(requestId));
    }
    const kept = keepWork();
    workspace('edit', 'all');
    if (API.auth.getToken()) void persist();
    else if (!kept) status('Trình duyệt chưa lưu được bản nháp trên thiết bị.');
  }

  function restore() {
    if (activeTripId) { void loadTrip(); return; }
    const resume = url.searchParams.get('resume');
    const approved = resume && resume !== 'assistant' ? read(sessionStorage, loginKey) : null;
    if (approved?.requestId === resume && userId && (approved.scope === 'guest' || approved.scope === scope)) {
      requestId = approved.requestId;
      creating = approved.creating;
      loginScope = approved.scope;
      current = M.normalize(approved.plan);
      workspace('edit', 'all');
      void persist(approved.complete);
      return;
    }
    const saved = url.searchParams.has('local') ? read(localStorage, localKey()) : null;
    if (saved) {
      current = M.normalize(saved.plan);
      creating = saved.creating;
      localRevision = saved.revision ?? 0;
      workspace('edit', 'all');
      return;
    }
    const remembered = read(sessionStorage, formKey);
    const legacy = read(sessionStorage, 'travel-trip:planner:' + scope);
    const quick = read(sessionStorage, 'travelmate_quick_draft');
    const incoming = url.searchParams.get('draft') === 'assistant'
      ? read(sessionStorage, 'travel-trip:planner-handoff') : null;
    const destination = url.searchParams.get('destination') || quick?.destination || incoming?.place?.province || incoming?.place?.name;
    retryGeneration = remembered?.retryGeneration ?? null;
    fillForm({ ...(remembered?.form || legacy?.form), ...quick, ...(destination ? { destination, destinations: [] } : {}) });
    if (quick) write(sessionStorage, 'travelmate_quick_draft', null);
    if (incoming?.scope === scope) {
      queuedPlace = incoming.place ? { place: incoming.place, day: incoming.day || 1 } : null;
      if (incoming.draft) {
        current = M.normalize(incoming.draft);
        requestId = incoming.requestId || requestId;
        keepWork();
        workspace('edit', 'all');
      }
      write(sessionStorage, 'travel-trip:planner-handoff', null);
    } else if (!destination && legacy?.draft && legacy.showingPreview) {
      current = M.normalize(legacy.draft);
      requestId = legacy.requestId || requestId;
      keepWork();
      workspace('edit', 'all');
    }
    if (legacy?.draft && current) write(sessionStorage, 'travel-trip:planner:' + scope, null);
    if (current) setUrl('local=' + encodeURIComponent(requestId));
    localDrafts();
  }

  $('add-destination').addEventListener('click', () => { addDestination().focus(); rememberForm(); });
  form.addEventListener('input', event => { event.target.setCustomValidity?.(''); rememberForm(); });
  form.addEventListener('change', rememberForm);
  form.addEventListener('submit', generate);
  $('manual-create-btn').addEventListener('click', startManual);
  $('planner-return').addEventListener('click', () => workspace('edit'));
  $('trip-interests').addEventListener('click', event => {
    if (event.target.tagName !== 'BUTTON') return;
    event.target.setAttribute('aria-pressed', String(event.target.getAttribute('aria-pressed') !== 'true'));
    rememberForm();
  });
  $('planner-map-tab').addEventListener('click', () => setMobile('map'));
  $('planner-timeline-tab').addEventListener('click', () => setMobile('timeline'));
  $('planner-preview-toggle').addEventListener('click', () => workspace(mode === 'preview' ? 'edit' : 'preview', mode === 'preview' ? activeDay : 'all'));
  $('planner-back').addEventListener('click', () => {
    proposal = null;
    mode = 'create';
    $('planner-workspace').hidden = true;
    $('planner-create').hidden = false;
    feedback('planner-form-status', '');
  });
  $('planner-apply').addEventListener('click', acceptProposal);
  $('planner-save').addEventListener('click', () => persist());
  $('planner-complete').addEventListener('click', () => persist(true));
  $('planner-load-remote').addEventListener('click', () => {
    if (confirm('Bỏ thay đổi trong tab này và tải lịch trình đã lưu?')) void loadTrip({ discard: true });
  });
  $('activity-place-search').addEventListener('input', searchPlaces);
  $('activity-clear-place').addEventListener('click', () => { setPlace(null); $('activity-place-search').value = ''; $('activity-address').value = ''; });
  $('activity-unknown-end').addEventListener('change', () => {
    $('activity-end').disabled = $('activity-unknown-end').checked;
    $('activity-end').setCustomValidity('');
  });
  for (const id of ['activity-start', 'activity-end']) $(id).addEventListener('input', () => $('activity-end').setCustomValidity(''));
  $('planner-activity-form').addEventListener('submit', saveActivity);
  $('planner-resize-form').addEventListener('input', event => { if (event.target.id !== 'resize-action') resizeImpact(); });
  $('planner-resize-form').addEventListener('submit', event => {
    event.preventDefault();
    const start = $('resize-undecided').checked ? null : $('resize-start').value;
    const count = Number($('resize-duration').value);
    const action = $('resize-action')?.value;
    $('planner-resize').close();
    update(M.resize(current, start, count, action));
  });
  document.querySelectorAll('[data-close-dialog]').forEach(control => control.addEventListener('click', () => control.closest('dialog').close()));

  const hooks = {
    dayCount: () => current?.days.length || proposal?.days.length || 1,
    getDraft: () => canEdit() ? current : null,
    getContext: () => current ? { tripId: current.isOwner === false ? undefined : activeTripId,
      destination: current.destination, destinationId: current.destinationId, startDate: current.startDate, endDate: current.endDate } : {},
    addPlace(place, day = 1) {
      if (!canEdit()) {
        if (!current && mode === 'create') {
          queuedPlace = { place, day };
          feedback('planner-form-status', 'Đã chọn ' + place.name + '. Tạo lịch trình để thêm địa điểm.');
          return true;
        }
        return false;
      }
      const target = current.days[Number(day) - 1];
      if (!target) return false;
      activeDay = String(target.id);
      render();
      return openActivity(target.id, null, place);
    },
    previewRevision(updated) {
      if (!canEdit() || (updated?.revision?.baseDaysVersion && (dirty || updated.revision.baseDaysVersion !== current.daysVersion))) return false;
      activeDay = 'overview';
      render();
      revision.preview(updated);
      return true;
    }
  };
  window.TravelTripPlanner = hooks;
  if (activeTripId) window.TravelTripDetail = hooks;
  restore();
  API.request('/destinations').then(({ data }) => {
    catalogue = Array.isArray(data) ? data : [];
    $('planner-catalogue').replaceChildren(...catalogue.map(place => new Option(place.name, place.name)));
  }).catch(() => {});
});
