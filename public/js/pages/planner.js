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
  let currentStep = stepItems.length || 5;
  let draft;
  let queuedPlace;
  let busy = false;
  let revisionBusy = false;
  let requestId = newRequestId();
  let chosenPlace;

  // ── 6 Loại hình du lịch & Nhu cầu (sở thích) mapping ──
  const TOURISM_TYPES = [
    { code: 'ALL', name: 'Tất cả loại hình', icon: '✨' },
    { code: 'SEA', name: 'Biển & Hải đảo', icon: '🪂' },
    { code: 'MOU', name: 'Núi & Cao nguyên', icon: '🏔️' },
    { code: 'ECO', name: 'Khám phá & Sinh thái', icon: '🌿' },
    { code: 'HER', name: 'Di sản & Văn hóa', icon: '🏛️' },
    { code: 'RIV', name: 'Sông nước & Miệt vườn', icon: '🚤' },
    { code: 'URB', name: 'Đô thị & Giải trí', icon: '🏙️' }
  ];

  const INTERESTS_BY_TYPE = {
    ALL: ['Cà phê', 'Ẩm thực', 'Chụp ảnh', 'Thiên nhiên', 'Mua sắm', 'Chợ đêm', 'Trekking', 'Tắm biển', 'Lặn san hô', 'Check-in', 'Cắm trại', 'Di tích', 'Làng nghề', 'Săn mây', 'Nghỉ dưỡng', 'Du thuyền'],
    SEA: ['Tắm biển', 'Lặn ngắm san hô', 'Hải sản tươi sống', 'Hoàng hôn biển', 'Thể thao nước', 'Du thuyền biển', 'Check-in bãi biển', 'Khám phá đảo'],
    MOU: ['Săn mây', 'Trekking leo núi', 'Cắm trại glamping', 'Cà phê view đồi', 'Ruộng bậc thang', 'Khí hậu mát mẻ', 'Check-in đèo dốc', 'Đốt lửa trại'],
    ECO: ['Vườn quốc gia', 'Khám phá hang động', 'Thác nước thiên nhiên', 'Chèo kayak/SUP', 'Du lịch cộng đồng', 'Đạp xe sinh thái', 'Tắm suối khoáng'],
    HER: ['Di tích lịch sử', 'Đền chùa cổ kính', 'Làng nghề truyền thống', 'Lễ hội dân gian', 'Ẩm thực truyền thống', 'Bảo tàng văn hóa', 'Áo dài check-in'],
    RIV: ['Chợ nổi trên sông', 'Vườn trái cây ăn quả', 'Chèo xuồng ba lá', 'Đờn ca tài tử', 'Ẩm thực miền Tây', 'Trải nghiệm nông dân', 'Nghỉ dưỡng ven sông'],
    URB: ['Phố đi bộ', 'Chợ đêm náo nhiệt', 'Cà phê acoustic & chill', 'Mua sắm & TTTM', 'Bar/Pub giải trí', 'Công viên chủ đề', 'Ẩm thực đường phố', 'Bảo tàng nghệ thuật']
  };

  const selectedInterests = new Set(['Cà phê', 'Ẩm thực', 'Chụp ảnh', 'Thiên nhiên']);
  let currentTourismType = 'ALL';

  function read(key) {
    try { return JSON.parse(sessionStorage.getItem(key)); }
    catch { return null; }
  }

  function readFields() {
    const information = Object.fromEntries(Object.entries(fields).map(([key, input]) => [key, input.value.trim()]));
    const participants = Number(information.participants) || 2;
    const budget = Number(information.budget.replace(/\D/g, '')) || 5000000;
    const activeStyleBtn = document.querySelector('.style-toggle-btn.active');
    const chosenStyle = activeStyleBtn ? activeStyleBtn.dataset.style : (form.querySelector('input[name="budget-tier"]:checked')?.value || 'Tiêu chuẩn');
    const allInterests = selectedInterests.size > 0 
      ? Array.from(selectedInterests)
      : [...interestChips.filter(chip => chip.classList.contains('selected')).map(chip => chip.dataset.val), ...extraInterests];

    return {
      ...information,
      participants,
      budget,
      ...(chosenPlace?.name === information.destination
        ? { placeId: chosenPlace.id, destinationId: chosenPlace.destinationId } : {}),
      duration: duration(information.startDate, information.endDate),
      totalBudget: information.budgetUnit === 'per_person' ? budget * participants : budget,
      travelStyle: chosenStyle,
      travelPace: form.querySelector('.pace-card.selected')?.dataset.pace || 'Cân bằng',
      interests: allInterests.length > 0 ? allInterests : ['Thiên nhiên', 'Ẩm thực']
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

    // Sync with style toggle buttons
    const styleBtns = [...document.querySelectorAll('.style-toggle-btn')];
    const matchedStyle = styleBtns.find(b => b.dataset.style === values.travelStyle);
    if (matchedStyle) {
      styleBtns.forEach(b => b.classList.remove('active'));
      matchedStyle.classList.add('active');
    }

    if (paceCards.some(card => card.dataset.pace === values.travelPace)) {
      paceCards.forEach(card => mark(card, card.dataset.pace === values.travelPace));
    }
    if (Array.isArray(values.interests)) {
      selectedInterests.clear();
      values.interests.forEach(i => selectedInterests.add(i));
      renderInterestChips(currentTourismType);
      interestChips.forEach(chip => mark(chip, values.interests.includes(chip.dataset.val)));
      const knownInterests = new Set(interestChips.map(chip => chip.dataset.val));
      extraInterests.clear();
      values.interests.filter(value => !knownInterests.has(value)).forEach(value => extraInterests.add(value));
    }
    const mustVisitInput = get('must-visit-input');
    if (mustVisitInput && values.mustVisit) {
      mustVisitInput.value = values.mustVisit;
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
    const sumDest = get('sum-dest'); if (sumDest) sumDest.textContent = info.destination || 'Chưa chọn';
    const sumDur = get('sum-duration'); if (sumDur) sumDur.textContent = info.duration > 0 ? `${info.duration} ngày ${info.duration - 1} đêm` : 'Chưa chọn';
    const sumDates = get('sum-dates'); if (sumDates) sumDates.textContent = dateRange;
    const sumTrav = get('sum-travelers'); if (sumTrav) sumTrav.textContent = `${info.participants} người`;
    const sumBudg = get('sum-budget'); if (sumBudg) sumBudg.textContent = budgetLabel(info);
    const sumPace = get('sum-pace'); if (sumPace) sumPace.textContent = info.travelPace;
    const revDest = get('review-dest'); if (revDest) revDest.textContent = `${info.startingLocation} → ${info.destination}`;
    const revDates = get('review-dates'); if (revDates) revDates.textContent = dateRange;
    const revBudg = get('review-budget'); if (revBudg) revBudg.textContent = `${info.participants} người · ${budgetLabel(info)}`;
    const revPace = get('review-pace'); if (revPace) revPace.textContent = [info.travelPace, info.transport].filter(Boolean).join(' · ');
    const hint = get('budget-words-hint'); if (hint) hint.textContent = info.budgetUnit === 'per_person' ? `Cả đoàn: ${window.formatVND(info.totalBudget)}` : '';
    
    for (const [id, className] of [['sum-interests-chips', 'summary-badge'], ['review-interests', 'badge badge-primary']]) {
      const el = get(id);
      if (el) el.replaceChildren(...info.interests.map(interest => element('span', interest, className)));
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
      const stepEl = get(`step-${number}`);
      if (stepEl) stepEl.classList.toggle('active', number === step);
    }
    const fill = get('stepper-progress-fill');
    if (fill && stepItems.length > 1) {
      fill.style.width = `${((step - 1) / (stepItems.length - 1)) * 100}%`;
    }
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
    if (busy || step < 1 || step > (stepItems.length || 5)) return;
    if (step > currentStep && !checkThrough(step - 1, readFields())) return;
    feedback(formStatus);
    showStep(step);
    persist();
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

  function installAutocomplete(input, dropdown, candidateProvider, defaultHeader = '🔥 Gợi ý điểm đến phổ biến') {
    if (!input || !dropdown) return;
    const normalize = text => String(text || '').toLowerCase().normalize('NFD').replace(/\p{Mark}/gu, '').replace(/đ/g, 'd');
    let activeIdx = -1;

    function render() {
      const candidates = typeof candidateProvider === 'function' ? candidateProvider() : candidateProvider;
      const query = normalize(input.value.trim());
      const isSearching = query.length > 0;
      
      const matches = isSearching
        ? candidates.filter(item =>
            normalize(item.name).includes(query) ||
            normalize(item.province || '').includes(query) ||
            normalize(item.region || '').includes(query)
          ).slice(0, 10)
        : candidates.filter(item => item.hot).slice(0, 10);

      activeIdx = -1;
      dropdown.replaceChildren();

      // Header label
      const header = element('div', isSearching ? '🔍 Gợi ý tìm kiếm' : defaultHeader, 'autocomplete-header');
      dropdown.appendChild(header);

      if (matches.length === 0) {
        dropdown.appendChild(element('div', 'Không tìm thấy địa điểm phù hợp', 'autocomplete-empty'));
      } else {
        matches.forEach((item, idx) => {
          const option = element('button', null, 'autocomplete-item');
          option.type = 'button';
          option.dataset.index = idx;

          const iconSpan = element('span', item.icon || '📍', 'item-icon');
          const contentDiv = element('div', null, 'item-content');
          const nameSpan = element('span', item.name, 'item-name');
          contentDiv.appendChild(nameSpan);

          const subText = item.province && item.province !== item.name ? item.province : '';
          if (subText) {
            contentDiv.appendChild(element('span', subText, 'item-sub'));
          }

          option.appendChild(iconSpan);
          option.appendChild(contentDiv);

          if (item.region) {
            option.appendChild(element('span', item.region, 'item-badge'));
          }

          option.addEventListener('click', () => {
            input.value = item.name;
            dropdown.style.display = 'none';
            updateSummary();
            persist();
            input.dispatchEvent(new Event('change', { bubbles: true }));
          });

          dropdown.appendChild(option);
        });
      }

      dropdown.style.display = 'block';
    }

    // Prevent input blur when clicking items inside the dropdown
    dropdown.addEventListener('mousedown', event => {
      event.preventDefault();
    });

    input.addEventListener('focus', render);
    input.addEventListener('click', render);
    input.addEventListener('input', render);

    document.addEventListener('click', event => {
      if (dropdown.parentElement && !dropdown.parentElement.contains(event.target)) {
        dropdown.style.display = 'none';
      }
    });

    input.addEventListener('keydown', event => {
      if (dropdown.style.display !== 'block') return;

      const items = dropdown.querySelectorAll('.autocomplete-item');
      if (items.length === 0) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        activeIdx = (activeIdx + 1) % items.length;
        items.forEach((it, i) => it.classList.toggle('active', i === activeIdx));
        items[activeIdx]?.scrollIntoView({ block: 'nearest' });
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        activeIdx = (activeIdx - 1 + items.length) % items.length;
        items.forEach((it, i) => it.classList.toggle('active', i === activeIdx));
        items[activeIdx]?.scrollIntoView({ block: 'nearest' });
      } else if (event.key === 'Enter') {
        if (activeIdx >= 0 && items[activeIdx]) {
          event.preventDefault();
          items[activeIdx].click();
        }
      } else if (event.key === 'Escape') {
        event.stopPropagation();
        dropdown.style.display = 'none';
      }
    });
  }

  // ── Render Nhu cầu (sở thích) Chips dynamically ──
  const chipsWrapper = get('interests-chips-wrapper');
  function renderInterestChips(typeCode) {
    if (!chipsWrapper) return;
    const items = INTERESTS_BY_TYPE[typeCode] || INTERESTS_BY_TYPE.ALL;
    chipsWrapper.replaceChildren(...items.map(item => {
      const btn = element('button', item, `interest-pill-btn ${selectedInterests.has(item) ? 'selected' : ''}`);
      btn.type = 'button';
      btn.dataset.val = item;
      btn.addEventListener('click', () => {
        if (selectedInterests.has(item)) {
          selectedInterests.delete(item);
          btn.classList.remove('selected');
        } else {
          selectedInterests.add(item);
          btn.classList.add('selected');
        }
        updateSummary();
        persist();
      });
      return btn;
    }));
  }

  // ── Setup Tourism Types Filtering (Image 3) ──
  const typeButtons = [...document.querySelectorAll('.type-filter-btn')];
  typeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      typeButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentTourismType = btn.dataset.type || 'ALL';
      renderInterestChips(currentTourismType);
    });
  });

  // ── Setup Swap Locations Button ──
  const swapBtn = get('swap-locations-btn');
  if (swapBtn) {
    swapBtn.addEventListener('click', () => {
      const tmp = fields.startingLocation.value;
      fields.startingLocation.value = fields.destination.value;
      fields.destination.value = tmp;
      updateSummary();
      persist();
    });
  }

  // ── Setup Undecided Dates Checkbox ──
  const undecidedCheck = get('undecided-dates');
  const datesInputsRow = get('dates-inputs-row');
  const flexibleDatesMsg = get('flexible-dates-msg');
  if (undecidedCheck) {
    undecidedCheck.addEventListener('change', () => {
      if (undecidedCheck.checked) {
        if (!fields.startDate.value) fields.startDate.value = dateAt(today, 7);
        if (!fields.endDate.value) fields.endDate.value = dateAt(today, 9);
        if (datesInputsRow) datesInputsRow.style.opacity = '0.5';
        if (flexibleDatesMsg) flexibleDatesMsg.style.display = 'block';
      } else {
        if (datesInputsRow) datesInputsRow.style.opacity = '1';
        if (flexibleDatesMsg) flexibleDatesMsg.style.display = 'none';
      }
      updateSummary();
      persist();
    });
  }

  // ── Setup Budget Level Select ──
  const budgetLevelSelect = get('budget-level-select');
  if (budgetLevelSelect) {
    budgetLevelSelect.addEventListener('change', () => {
      const level = budgetLevelSelect.value;
      if (level === 'Tiết kiệm') {
        fields.budget.value = formatBudget(3000000);
      } else if (level === 'Cao cấp') {
        fields.budget.value = formatBudget(15000000);
      } else {
        fields.budget.value = formatBudget(5000000);
      }
      updateSummary();
      persist();
    });
  }

  // ── Setup Collapsible "Yêu cầu thêm" Accordion ──
  const extraAccordion = get('extra-accordion');
  const extraToggleBtn = get('extra-toggle-btn');
  if (extraToggleBtn && extraAccordion) {
    extraToggleBtn.addEventListener('click', () => {
      const isCollapsed = extraAccordion.classList.toggle('collapsed');
      extraToggleBtn.setAttribute('aria-expanded', String(!isCollapsed));
    });
  }

  // ── Setup Travel Style Toggle Buttons (6 phong cách) ──
  const styleToggleBtns = [...document.querySelectorAll('.style-toggle-btn')];
  styleToggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      styleToggleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      updateSummary();
      persist();
    });
  });

  // ── Setup Must-Visit Search Sync ──
  const mustVisitInput = get('must-visit-input');
  if (mustVisitInput) {
    mustVisitInput.addEventListener('input', () => {
      fields.mustVisit.value = mustVisitInput.value;
      persist();
    });
  }

  function setupStartingState() {
    const saved = read(stateKey);
    if (saved?.form) {
      setFields(saved.form);
      if (Array.isArray(saved.draft?.days)) draft = saved.draft;
      requestId = saved.requestId || requestId;
      queuedPlace = saved.queuedPlace;
      currentStep = stepItems.length || 5;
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
      currentStep = stepItems.length || 5;
    }
    
    renderInterestChips(currentTourismType);
    showStep(currentStep);
    if (draft && saved?.showingPreview) showPreview({ focus: false });

    const incoming = url.searchParams.get('draft') === 'assistant' ? read(handoffKey) : null;
    if (incoming?.scope === scope) {
      sessionStorage.removeItem(handoffKey);
      url.searchParams.delete('draft');
      if (Array.isArray(incoming.draft?.days) && incoming.draft.days.length) {
        draft = incoming.draft;
        setFields(draft);
        requestId = incoming.requestId || newRequestId();
        showStep(stepItems.length || 5);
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
      showStep(stepItems.length || 5);
      showPreview();
      feedback(previewStatus, 'Đã khôi phục bản nháp. Chọn Lưu chuyến đi để xác nhận.');
      sessionStorage.removeItem(loginKey);
      sessionStorage.removeItem('travel-trip:planner:guest');
      url.searchParams.delete('resume');
    }
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    persist();
  }

  function getAllDestinations() {
    const raw = (Array.isArray(window.VIETNAM_DESTINATIONS) && window.VIETNAM_DESTINATIONS.length > 0)
      ? window.VIETNAM_DESTINATIONS
      : [
          { name: 'Đà Lạt', province: 'Lâm Đồng', region: 'Tây Nguyên', icon: '🌲', hot: true },
          { name: 'Phú Quốc', province: 'Kiên Giang', region: 'Miền Nam', icon: '🏖️', hot: true },
          { name: 'Đà Nẵng', province: 'Đà Nẵng', region: 'Miền Trung', icon: '🌉', hot: true },
          { name: 'Hội An', province: 'Quảng Nam', region: 'Miền Trung', icon: '🏮', hot: true },
          { name: 'Sa Pa', province: 'Lào Cai', region: 'Tây Bắc', icon: '⛰️', hot: true },
          { name: 'Hạ Long', province: 'Quảng Ninh', region: 'Đông Bắc', icon: '⛵', hot: true },
          { name: 'Nha Trang', province: 'Khánh Hòa', region: 'Nam Trung Bộ', icon: '🌊', hot: true },
          { name: 'Hà Nội', province: 'Hà Nội', region: 'Miền Bắc', icon: '🏛️', hot: true },
          { name: 'TP. Hồ Chí Minh', province: 'TP. Hồ Chí Minh', region: 'Miền Nam', icon: '🏙️', hot: true },
          { name: 'Huế', province: 'Huế', region: 'Miền Trung', icon: '👑', hot: true },
          { name: 'Ninh Bình', province: 'Ninh Bình', region: 'Đồng bằng sông Hồng', icon: '🚣', hot: true },
          { name: 'Quy Nhơn', province: 'Bình Định', region: 'Nam Trung Bộ', icon: '🏖️', hot: true },
          { name: 'Vũng Tàu', province: 'Bà Rịa - Vũng Tàu', region: 'Đông Nam Bộ', icon: '🏖️', hot: true },
          { name: 'Cần Thơ', province: 'Cần Thơ', region: 'Tây Nam Bộ', icon: '🚤', hot: true }
        ];

    const seen = new Set();
    const result = [];
    for (const item of raw) {
      if (!item?.name) continue;
      const key = item.name.trim().toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        result.push(item);
      }
    }
    return result;
  }

  function getDepartureCandidates() {
    const all = getAllDestinations();
    const topDepartures = [
      { name: 'Hà Nội', province: 'Hà Nội', region: 'Miền Bắc', icon: '🏛️', hot: true },
      { name: 'TP. Hồ Chí Minh', province: 'TP. Hồ Chí Minh', region: 'Miền Nam', icon: '🏙️', hot: true },
      { name: 'Đà Nẵng', province: 'Đà Nẵng', region: 'Miền Trung', icon: '🌉', hot: true },
      { name: 'Hải Phòng', province: 'Hải Phòng', region: 'Miền Bắc', icon: '⚓', hot: true },
      { name: 'Cần Thơ', province: 'Cần Thơ', region: 'Miền Nam', icon: '🚤', hot: true },
      { name: 'Nha Trang', province: 'Khánh Hòa', region: 'Nam Trung Bộ', icon: '🌊', hot: true },
      { name: 'Huế', province: 'Huế', region: 'Miền Trung', icon: '👑', hot: true },
      { name: 'Vũng Tàu', province: 'TP. Hồ Chí Minh', region: 'Đông Nam Bộ', icon: '🏖️', hot: true }
    ];
    const topNames = new Set(topDepartures.map(d => d.name.toLowerCase()));
    return [...topDepartures, ...all.filter(item => !topNames.has(item.name.toLowerCase()))];
  }

  installAutocomplete(fields.destination, get('planner-dest-dropdown'), getAllDestinations, '🔥 Điểm đến & Tỉnh thành phổ biến');
  installAutocomplete(fields.startingLocation, get('planner-start-dropdown'), getDepartureCandidates, '🔥 Điểm khởi hành phổ biến');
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

  form.addEventListener('input', event => {
    if (event.target === fields.budget) fields.budget.value = formatBudget(fields.budget.value);
    updateSummary();
    persist();
  });

  const prevBtn = get('prev-step-btn');
  if (prevBtn) prevBtn.addEventListener('click', () => navigate(currentStep - 1));
  const nextBtn = get('next-step-btn');
  if (nextBtn) nextBtn.addEventListener('click', () => navigate(currentStep + 1));
  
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

  const manualCreateBtn = get('manual-create-btn');
  if (manualCreateBtn) manualCreateBtn.addEventListener('click', handleManualCreate);

  const topManual = get('top-manual-btn');
  const bottomManual = get('bottom-manual-btn');
  const topAi = get('top-ai-btn');

  if (topManual) topManual.addEventListener('click', handleManualCreate);
  if (bottomManual) bottomManual.addEventListener('click', handleManualCreate);
  if (topAi) topAi.addEventListener('click', () => navigate(stepItems.length || 5));

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || scope !== scopeNow()) return;
    currentStep = stepItems.length || 5;
    const data = preparePlan(readFields());
    if (!checkThrough(1, data) || !checkThrough(2, data)) return;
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
