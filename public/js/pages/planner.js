/* global API */

document.addEventListener('DOMContentLoaded', () => {
  const { element, feedback, estimatedTotal, newRequestId, withPlace, renderPlan, attachRevision } = window.TravelItinerary;
  const get = id => document.getElementById(id);
  const form = get('trip-planner-form');
  const preview = get('planner-preview');
  const saveButton = get('planner-save');
  const generateButton = get('generate-ai-btn');
  const formStatus = get('planner-form-status');
  const previewStatus = get('planner-preview-status');
  const stepItems = [...document.querySelectorAll('.step-item')];
  const paceCards = [...form.querySelectorAll('.pace-card')];
  const interestChips = [...form.querySelectorAll('.style-chip')];
  const extraInterests = new Set();
  const fields = {
    title: get('trip-name'),
    startingLocation: get('start-location'),
    destination: get('destination'),
    startDate: get('start-date'),
    endDate: get('end-date'),
    participants: get('travelers-count'),
    budget: get('budget-total'),
    budgetUnit: get('budget-unit'),
    transport: get('trip-transport'),
    mustVisit: get('must-visit'),
    avoid: get('avoid-constraints'),
    notes: get('additional-notes')
  };

  const dayMs = 86400000;
  const dateFormatter = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
  const dateAt = (date, offset) => new Date(Date.parse(date + 'T00:00:00Z') + offset * dayMs).toISOString().slice(0, 10);
  const duration = (start, end) => Math.round((Date.parse(end) - Date.parse(start)) / dayMs) + 1;
  const today = dateFormatter.format(new Date());
  fields.startDate.min = today;
  fields.startDate.value = dateAt(today, 7);
  fields.endDate.value = dateAt(today, 9);
  const scopeNow = () => {
    const id = API.auth.getCurrentUser()?.id;
    return API.auth.getToken() && id ? `user:${id}` : 'guest';
  };
  const scope = scopeNow();
  const stateKey = `travel-trip:planner:${scope}`;
  const handoffKey = 'travel-trip:planner-handoff';
  const loginKey = 'travel-trip:planner-login';
  const url = new URL(window.location.href);
  let mode = url.searchParams.get('mode');
  let currentStep = 1;
  let draft;
  let queuedPlace;
  let busy = false;
  let revisionBusy = false;
  let requestId = newRequestId();
  let chosenPlace;

  function read(key) {
    try { return JSON.parse(sessionStorage.getItem(key)); }
    catch { return null; }
  }

  function readFields() {
    const information = Object.fromEntries(Object.entries(fields).map(([key, input]) => [key, input.value.trim()]));
    const participants = Number(information.participants);
    const budget = Number(information.budget.replace(/\D/g, ''));
    return {
      ...information, participants, budget,
      ...(chosenPlace?.name === information.destination
        ? { placeId: chosenPlace.id, destinationId: chosenPlace.destinationId } : {}),
      duration: duration(information.startDate, information.endDate),
      totalBudget: information.budgetUnit === 'per_person' ? budget * participants : budget,
      travelStyle: form.querySelector('input[name="budget-tier"]:checked')?.value || 'Tiêu chuẩn',
      travelPace: form.querySelector('.pace-card.selected')?.dataset.pace || 'Cân bằng',
      interests: [...interestChips.filter(chip => chip.classList.contains('selected')).map(chip => chip.dataset.val), ...extraInterests]
    };
  }

  function mark(button, selected) {
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  }

  function setFields(values) {
    if (!values) return;
    for (const [key, input] of Object.entries(fields)) {
      const value = values[key];
      if (value == null) continue;
      if (key === 'budget') input.value = formatBudget(value);
      else if (Array.isArray(value)) input.value = value.join(', ');
      else {
        if (key === 'transport' && ![...input.options].some(option => option.value === value)) {
          const option = element('option', value);
          option.value = value;
          input.add(option);
        }
        input.value = value;
      }
    }
    chosenPlace = values.placeId ? { name: values.destination, id: values.placeId, destinationId: values.destinationId } : null;
    const tiers = [...form.querySelectorAll('input[name="budget-tier"]')];
    const tier = tiers.find(input => input.value === values.travelStyle);
    if (tier) tier.checked = true;
    if (paceCards.some(card => card.dataset.pace === values.travelPace)) {
      paceCards.forEach(card => mark(card, card.dataset.pace === values.travelPace));
    }
    if (Array.isArray(values.interests)) {
      interestChips.forEach(chip => mark(chip, values.interests.includes(chip.dataset.val)));
      const knownInterests = new Set(interestChips.map(chip => chip.dataset.val));
      extraInterests.clear();
      values.interests.filter(value => !knownInterests.has(value)).forEach(value => extraInterests.add(value));
    }
  }

  function persist() {
    sessionStorage.setItem(stateKey, JSON.stringify({
      form: readFields(), draft, queuedPlace, currentStep, requestId,
      showingPreview: !preview.hidden
    }));
  }

  function formatBudget(value) {
    return String(value).replace(/\D/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function budgetLabel(info) {
    return info.budgetUnit === 'per_person'
      ? `${window.formatVND(info.budget)}/người · ${window.formatVND(info.totalBudget)}/đoàn`
      : `${window.formatVND(info.totalBudget)} cả đoàn`;
  }

  function updateSummary() {
    fields.endDate.min = fields.startDate.value || today;
    const info = readFields();
    const dateRange = info.startDate && info.endDate
      ? `${window.formatDateVN(info.startDate)} – ${window.formatDateVN(info.endDate)}` : 'Chưa chọn';
    get('sum-dest').textContent = info.destination || 'Chưa chọn';
    get('sum-duration').textContent = info.duration > 0 ? `${info.duration} ngày ${info.duration - 1} đêm` : 'Chưa chọn';
    get('sum-dates').textContent = dateRange;
    get('sum-travelers').textContent = `${info.participants} người`;
    get('sum-budget').textContent = budgetLabel(info);
    get('sum-pace').textContent = info.travelPace;
    get('review-dest').textContent = `${info.startingLocation} → ${info.destination}`;
    get('review-dates').textContent = dateRange;
    get('review-budget').textContent = `${info.participants} người · ${budgetLabel(info)}`;
    get('review-pace').textContent = [info.travelPace, info.transport].filter(Boolean).join(' · ');
    get('budget-words-hint').textContent = info.budgetUnit === 'per_person' ? `Cả đoàn: ${window.formatVND(info.totalBudget)}` : '';
    for (const [id, className] of [['sum-interests-chips', 'summary-badge'], ['review-interests', 'badge badge-primary']]) {
      get(id).replaceChildren(...info.interests.map(interest => element('span', interest, className)));
    }
  }

  function validateStep(step, data) {
    if (step === 1) {
      if (!data.startingLocation) return [fields.startingLocation, 'Vui lòng nhập điểm khởi hành.'];
      if (!data.destination) return [fields.destination, 'Vui lòng nhập điểm đến.'];
      if (!data.startDate || !data.endDate) return [fields.startDate, 'Vui lòng chọn ngày đi và ngày về.'];
      if (data.startDate < today) return [fields.startDate, 'Ngày đi phải từ hôm nay trở đi.'];
      if (data.duration < 1 || data.duration > 14) return [fields.endDate, 'Chọn ngày về sao cho chuyến đi kéo dài từ 1 đến 14 ngày.'];
    }
    if (step === 2) {
      if (!Number.isInteger(data.participants) || data.participants < 1 || data.participants > 100) {
        return [fields.participants, 'Số người tham gia phải từ 1 đến 100.'];
      }
      if (!Number.isSafeInteger(data.totalBudget) || data.totalBudget <= 0 || data.totalBudget > 100000000000) {
        return [fields.budget, 'Vui lòng nhập ngân sách lớn hơn 0 và trong phạm vi hợp lệ.'];
      }
    }
    return null;
  }

  function showStep(step) {
    currentStep = step;
    for (const [index, item] of stepItems.entries()) {
      const number = index + 1;
      item.classList.toggle('active', number === step);
      item.classList.toggle('completed', number < step);
      if (number === step) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
      get(`step-${number}`).classList.toggle('active', number === step);
    }
    get('stepper-progress-fill').style.width = `${((step - 1) / (stepItems.length - 1)) * 100}%`;
    get('prev-step-btn').style.visibility = step === 1 ? 'hidden' : 'visible';
    get('next-step-btn').style.display = step === stepItems.length ? 'none' : 'inline-flex';
    generateButton.style.display = step === stepItems.length ? 'inline-flex' : 'none';
    updateSummary();
  }

  function checkThrough(lastStep, data) {
    for (let index = 1; index <= lastStep; index += 1) {
      const error = validateStep(index, data);
      if (!error) continue;
      showStep(index);
      feedback(formStatus, error[1], true);
      error[0].focus();
      return false;
    }
    return true;
  }

  function navigate(step) {
    if (busy || step < 1 || step > stepItems.length) return;
    if (step > currentStep && !checkThrough(step - 1, readFields())) return;
    feedback(formStatus);
    showStep(step);
    persist();
    get(`step-${step}`).querySelector('h2').scrollIntoView({ block: 'nearest' });
  }

  function showPreview({ focus = true } = {}) {
    form.hidden = true;
    preview.hidden = false;
    renderPlan(get('planner-preview-content'), draft);
    revision.setDay();
    if (focus) get('planner-preview-title').focus();
  }

  function showForm() {
    form.hidden = false;
    preview.hidden = true;
    revision.cancelChange();
    showStep(currentStep);
  }

  function setBusy(value) {
    busy = value;
    form.querySelectorAll('input, select, textarea, button').forEach(input => { input.disabled = value; });
    stepItems.forEach(item => { item.disabled = value || revisionBusy; });
    saveButton.disabled = value || revisionBusy;
    get('planner-edit-details').disabled = value || revisionBusy;
  }

  const revision = attachRevision(get('planner-revision'), {
    getPlan: () => draft,
    apply(updated) {
      if (scope !== scopeNow()) throw new Error('Tài khoản đã thay đổi. Vui lòng tải lại trang.');
      draft = updated;
      showPreview();
      feedback(previewStatus, 'Đã cập nhật bản nháp.');
      persist();
    },
    onBusy(value) {
      revisionBusy = value;
      stepItems.forEach(item => { item.disabled = value || busy; });
      saveButton.disabled = value || busy;
      get('planner-edit-details').disabled = value || busy;
    }
  });

  function addPlace(place, day = 1) {
    if (scope !== scopeNow() || busy || revisionBusy) return false;
    if (!place?.name) return false;
    if (!draft) {
      queuedPlace = { place, day };
      if (!fields.destination.value) {
        fields.destination.value = place.name;
        chosenPlace = place;
      }
      feedback(formStatus, `Đã chọn ${place.name} cho ngày ${day}. Nhập thông tin chuyến đi để tạo lịch.`);
      updateSummary();
      persist();
      return true;
    }
    try {
      const days = withPlace(draft.days, place, day);
      const total = estimatedTotal(days);
      draft = { ...draft, days, estimatedTotal: total, overBudgetBy: Math.max(0, total - draft.totalBudget) };
      revision.cancelChange();
      showPreview();
      feedback(previewStatus, `${place.name} có trong lịch ngày ${day}.`);
      persist();
      return true;
    } catch (error) {
      feedback(previewStatus, error.message, true);
      return false;
    }
  }

  function installAutocomplete(input, dropdown, candidates) {
    const normalize = text => String(text || '').toLowerCase().normalize('NFD').replace(/\p{Mark}/gu, '').replace(/đ/g, 'd');
    function render() {
      const query = normalize(input.value);
      const matches = candidates.filter(item => query
        ? normalize(item.name).includes(query) || normalize(item.province).includes(query)
        : item.hot).slice(0, 6);
      dropdown.replaceChildren(...matches.map(item => {
        const option = element('button', null, 'autocomplete-item');
        option.type = 'button';
        const label = element('span', item.name);
        if (item.province && item.province !== item.name) label.append(element('small', item.province));
        option.append(element('span', '📍'), label);
        option.addEventListener('click', () => {
          input.value = item.name;
          dropdown.style.display = 'none';
          updateSummary();
          persist();
          input.focus();
        });
        return option;
      }));
      dropdown.style.display = matches.length ? 'block' : 'none';
    }
    input.addEventListener('focus', render);
    input.addEventListener('input', render);
    dropdown.parentElement.addEventListener('focusout', event => {
      if (!dropdown.parentElement.contains(event.relatedTarget)) dropdown.style.display = 'none';
    });
    dropdown.parentElement.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || dropdown.style.display !== 'block') return;
      event.stopPropagation();
      input.focus();
      dropdown.style.display = 'none';
    });
  }

  function setupStartingState() {
    const saved = read(stateKey);
    if (saved?.form) {
      setFields(saved.form);
      if (Array.isArray(saved.draft?.days)) draft = saved.draft;
      requestId = saved.requestId || requestId;
      queuedPlace = saved.queuedPlace;
      currentStep = Math.max(1, Math.min(stepItems.length, Number(saved.currentStep) || 1));
    }
    const quick = read('travelmate_quick_draft');
    if (quick || url.searchParams.has('destination')) {
      const destination = url.searchParams.get('destination') || quick?.destination;
      setFields({
        destination, title: destination ? `Khám phá ${destination}` : '',
        startingLocation: quick?.startingLocation || quick?.origin,
        startDate: quick?.startDate, endDate: quick?.endDate, participants: quick?.travelers, budget: quick?.budget
      });
      sessionStorage.removeItem('travelmate_quick_draft');
      url.searchParams.delete('destination');
      mode ||= quick?.mode;
      draft = null;
      queuedPlace = null;
      requestId = newRequestId();
      currentStep = 1;
    }
    interestChips.forEach(chip => mark(chip, chip.classList.contains('selected')));
    showStep(currentStep);
    if (draft && saved.showingPreview) showPreview({ focus: false });

    const incoming = url.searchParams.get('draft') === 'assistant' ? read(handoffKey) : null;
    if (incoming?.scope === scope) {
      sessionStorage.removeItem(handoffKey);
      url.searchParams.delete('draft');
      if (Array.isArray(incoming.draft?.days) && incoming.draft.days.length) {
        draft = incoming.draft;
        setFields(draft);
        requestId = incoming.requestId || newRequestId();
        showStep(stepItems.length);
        showPreview();
      }
      if (incoming.place) addPlace(incoming.place, Number(incoming.day) || 1);
    }

    const resume = url.searchParams.get('resume');
    const loginDraft = resume && scope !== 'guest' ? read(loginKey) : null;
    if (loginDraft?.requestId === resume && Array.isArray(loginDraft.draft?.days)) {
      draft = loginDraft.draft;
      requestId = loginDraft.requestId;
      queuedPlace = null;
      setFields(draft);
      showStep(stepItems.length);
      showPreview();
      feedback(previewStatus, 'Đã khôi phục bản nháp. Chọn Lưu chuyến đi để xác nhận.');
      sessionStorage.removeItem(loginKey);
      sessionStorage.removeItem('travel-trip:planner:guest');
      url.searchParams.delete('resume');
    }
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    persist();
  }

  const destinations = (window.VIETNAM_DESTINATIONS || []).filter(item => item?.name);
  const popularDepartures = ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ']
    .map(name => ({ name, hot: true }));
  installAutocomplete(fields.destination, get('planner-dest-dropdown'), destinations);
  installAutocomplete(fields.startingLocation, get('planner-start-dropdown'),
    [...popularDepartures, ...destinations.filter(item => !popularDepartures.some(city => city.name === item.name))]);
  setupStartingState();

  window.TravelTripPlanner = {
    addPlace,
    dayCount: () => draft?.days?.length || Math.max(0, Math.min(14, readFields().duration || 0)),
    getDraft: () => scope === scopeNow() ? draft : undefined,
    previewRevision(updated) {
      if (scope !== scopeNow() || busy || revisionBusy || !draft || !updated?.revision || !Array.isArray(updated.days)) return false;
      showPreview();
      revision.preview(updated);
      return true;
    }
  };
  paceCards.forEach(card => card.addEventListener('click', () => {
    paceCards.forEach(item => mark(item, item === card));
    updateSummary();
    persist();
  }));
  interestChips.forEach(chip => chip.addEventListener('click', () => {
    mark(chip, !chip.classList.contains('selected'));
    updateSummary();
    persist();
  }));
  form.addEventListener('input', event => {
    if (event.target === fields.budget) fields.budget.value = formatBudget(fields.budget.value);
    updateSummary();
    persist();
  });
  get('prev-step-btn').addEventListener('click', () => navigate(currentStep - 1));
  get('next-step-btn').addEventListener('click', () => navigate(currentStep + 1));
  stepItems.forEach((item, index) => item.addEventListener('click', () => {
    if (busy || revisionBusy) return;
    if (!preview.hidden) showForm();
    navigate(index + 1);
  }));
  get('planner-edit-details').addEventListener('click', () => {
    showForm();
    showStep(1);
    fields.startingLocation.focus();
    persist();
  });

  function startManual(data) {
    return {
      ...data, travelStyle: 'Tự do',
      days: Array.from({ length: data.duration }, (_, index) => ({
        day: index + 1, date: dateAt(data.startDate, index), title: `Khám phá ${data.destination}`, activities: []
      }))
    };
  }

  function preparePlan(data) {
    return { ...data, title: data.title || `Chuyến đi ${data.destination}` };
  }

  function handleManualCreate() {
    const data = readFields();
    if (!checkThrough(1, data)) return;
    draft = startManual(preparePlan(data));
    showPreview();
    if (queuedPlace && addPlace(queuedPlace.place, queuedPlace.day)) queuedPlace = null;
    feedback(previewStatus, 'Đã tạo khung lịch trình tự do. Bạn có thể thêm các địa điểm mong muốn hoặc lưu chuyến đi.');
    persist();
  }

  const topManual = get('top-manual-btn');
  const bottomManual = get('bottom-manual-btn');
  const topAi = get('top-ai-btn');

  if (topManual) topManual.addEventListener('click', handleManualCreate);
  if (bottomManual) bottomManual.addEventListener('click', handleManualCreate);
  if (topAi) topAi.addEventListener('click', () => {
    navigate(stepItems.length);
  });

  if (mode === 'manual' || mode === 'self') {
    const manual = element('button', 'Tạo lịch tự do', 'btn btn-secondary');
    manual.type = 'button';
    get('step-1').prepend(manual);
    manual.addEventListener('click', handleManualCreate);
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || scope !== scopeNow() || currentStep !== stepItems.length) return;
    const data = preparePlan(readFields());
    if (!checkThrough(stepItems.length, data)) return;
    const payload = { ...data };
    if (queuedPlace) {
      payload.notes = [data.notes, `Muốn ghé ${queuedPlace.place.name} vào ngày ${queuedPlace.day}.`].filter(Boolean).join('\n');
    }
    setBusy(true);
    feedback(formStatus, 'Đã gửi thông tin. Đang chờ lịch trình từ trợ lý…');
    try {
      const response = await API.trips.generateItinerary(payload);
      if (!response.success || !Array.isArray(response.data?.days) || !response.data.days.length) {
        throw new Error('Chưa nhận được lịch trình hợp lệ. Vui lòng thử lại.');
      }
      draft = { ...data, ...response.data };
      revision.cancelChange();
      showPreview();
      feedback(formStatus);
      feedback(previewStatus, 'Đã nhận lịch trình.');
      if (queuedPlace) {
        const pendingPlace = queuedPlace;
        queuedPlace = null;
        // Cho phép xếp điểm vừa chọn khi yêu cầu tạo lịch đã hoàn tất.
        setBusy(false);
        if (!addPlace(pendingPlace.place, pendingPlace.day)) queuedPlace = pendingPlace;
      }
      persist();
    } catch (error) {
      feedback(formStatus, error.message || 'Chưa tạo được lịch trình. Vui lòng thử lại.', true);
    } finally {
      setBusy(false);
    }
  });

  saveButton.addEventListener('click', async () => {
    if (!draft || busy || revisionBusy) return;
    if (scope !== scopeNow()) {
      feedback(previewStatus, 'Tài khoản đã thay đổi. Vui lòng tải lại trang để tiếp tục.', true);
      return;
    }
    if (scope === 'guest') {
      sessionStorage.setItem(loginKey, JSON.stringify({ requestId, draft }));
      window.location.assign(`/login.html?redirect=${encodeURIComponent(`/planner.html?resume=${requestId}`)}`);
      return;
    }
    setBusy(true);
    feedback(previewStatus, 'Đang lưu chuyến đi…');
    persist();
    try {
      const response = await API.trips.create({ ...draft, requestId });
      const rawId = response.data?.id;
      const id = typeof rawId === 'number' || (typeof rawId === 'string' && /^\d+$/.test(rawId)) ? Number(rawId) : NaN;
      if (!response.success || !Number.isSafeInteger(id) || id < 1) {
        throw new Error('Máy chủ chưa trả mã chuyến đi hợp lệ. Bạn có thể thử lưu lại.');
      }
      sessionStorage.removeItem(stateKey);
      window.location.assign(`/trip-detail.html?id=${id}`);
    } catch (error) {
      feedback(previewStatus, error.message || 'Chưa lưu được. Bản nháp vẫn còn để bạn thử lại.', true);
      setBusy(false);
    }
  });
});
